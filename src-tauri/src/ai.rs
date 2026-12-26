//! Runs a small language model on this computer with llama.cpp's server.
//! Nothing is bundled: the learner starts each download, the files come from
//! the fixed list below, and each one must match its SHA-256 before use.
use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};
use std::{
    fs,
    io::{Read, Seek, Write},
    path::{Path, PathBuf},
    process::{Child, Command, Stdio},
    sync::{
        atomic::{AtomicBool, AtomicU64, Ordering},
        Mutex,
    },
    time::{Duration, Instant},
};
use tauri::{ipc::Channel, Manager, State};

const MB: u64 = 1024 * 1024;

pub struct Model {
    id: &'static str,
    name: &'static str,
    profile: &'static str,
    /// Computer memory this profile is meant for, in GB.
    ram: u64,
    context: u32,
    file: &'static str,
    url: &'static str,
    size: u64,
    sha256: &'static str,
}
#[cfg(test)]
impl Model {
    pub fn id(&self) -> &'static str { self.id }
}
pub const MODELS: &[Model] = &[
    Model { id: "ultra-lite", name: "Qwen3.5 0.8B", profile: "Ultra Lite", ram: 4, context: 3072,
        file: "Qwen3.5-0.8B-Q4_K_M.gguf", size: 532_517_120,
        url: "https://huggingface.co/unsloth/Qwen3.5-0.8B-GGUF/resolve/6ab461498e2023f6e3c1baea90a8f0fe38ab64d0/Qwen3.5-0.8B-Q4_K_M.gguf",
        sha256: "bd258782e35f7f458f8aced1adc053e6e92e89bc735ba3be89d38a06121dc517" },
    Model { id: "lite", name: "Qwen2.5 Coder 1.5B", profile: "Lite", ram: 6, context: 4096,
        file: "qwen2.5-coder-1.5b-instruct-q4_k_m.gguf", size: 1_117_320_768,
        url: "https://huggingface.co/Qwen/Qwen2.5-Coder-1.5B-Instruct-GGUF/resolve/f86cb2c1fa58255f8052cc32aeede1b7482d4361/qwen2.5-coder-1.5b-instruct-q4_k_m.gguf",
        sha256: "cc324af070c2ecbfd324a30884d2f951a7ff756aba85cb811a6ec436933bb046" },
    Model { id: "standard", name: "Qwen3.5 2B", profile: "Standard", ram: 8, context: 4096,
        file: "Qwen3.5-2B-Q4_K_M.gguf", size: 1_280_835_840,
        url: "https://huggingface.co/unsloth/Qwen3.5-2B-GGUF/resolve/f6d5376be1edb4d416d56da11e5397a961aca8ae/Qwen3.5-2B-Q4_K_M.gguf",
        sha256: "aaf42c8b7c3cab2bf3d69c355048d4a0ee9973d48f16c731c0520ee914699223" },
    Model { id: "advanced", name: "Qwen3.5 4B", profile: "Advanced", ram: 12, context: 8192,
        file: "Qwen3.5-4B-Q4_K_M.gguf", size: 2_740_937_888,
        url: "https://huggingface.co/unsloth/Qwen3.5-4B-GGUF/resolve/e87f176479d0855a907a41277aca2f8ee7a09523/Qwen3.5-4B-Q4_K_M.gguf",
        sha256: "00fe7986ff5f6b463e62455821146049db6f9313603938a70800d1fb69ef11a4" },
];

/// The llama.cpp build for this computer: file, size and SHA-256.
const RUNTIME: Option<(&str, u64, &str)> = if cfg!(all(windows, target_arch = "x86_64")) {
    Some(("llama-b13700-bin-win-vulkan-x64.zip", 31_190_404, "8004d6a1a3ae38f1ba6476d230965b4ef464e8e18d901c743ac8286d7beafde5"))
} else if cfg!(all(target_os = "linux", target_arch = "x86_64")) {
    Some(("llama-b13700-bin-ubuntu-vulkan-x64.tar.gz", 29_522_252, "15ca5ab034e930d88d908b77a014cbb8932a18077efafeaaec78aacb98af3684"))
} else if cfg!(all(target_os = "linux", target_arch = "aarch64")) {
    Some(("llama-b13700-bin-ubuntu-vulkan-arm64.tar.gz", 24_957_593, "06af2df274b48646769974d4150e7e2195662580ba0e34f36b730ca7a616e418"))
} else if cfg!(all(target_os = "macos", target_arch = "aarch64")) {
    Some(("llama-b13700-bin-macos-arm64.tar.gz", 17_924_682, "3806168381cf1b43b253ef84e493fffa4bbc8476b0ce82b947f19e2a38639677"))
} else {
    None
};
const RUNTIME_BASE: &str = "https://github.com/ggml-org/llama.cpp/releases/download/b13700/";

pub struct Server {
    child: Child,
    port: u16,
    key: String,
    model: &'static str,
    context: u32,
    mode: Mode,
    device: String,
    /// Ends the thread that the AI process is tied to, once it has stopped.
    #[cfg(target_os = "linux")]
    _keeper: std::sync::mpsc::Sender<()>,
}
impl Drop for Server {
    fn drop(&mut self) {
        let _ = self.child.kill();
        let _ = self.child.wait();
    }
}
#[derive(Default)]
pub struct Ai {
    server: Mutex<Option<Server>>,
    /// Raised by each new answer or a Stop press, so older answers end.
    turn: AtomicU64,
    downloading: AtomicBool,
    cancel_download: AtomicBool,
    starting: AtomicBool,
}
impl Ai {
    pub fn stop(&self) {
        self.turn.fetch_add(1, Ordering::SeqCst);
        self.cancel_download.store(true, Ordering::SeqCst);
        if let Ok(mut server) = self.server.lock() { server.take(); }
    }
}
/// Clears a busy flag however the command ends.
struct Busy<'a>(&'a AtomicBool);
impl<'a> Busy<'a> {
    fn begin(flag: &'a AtomicBool, message: &str) -> Result<Self, String> {
        if flag.swap(true, Ordering::SeqCst) { Err(message.into()) } else { Ok(Self(flag)) }
    }
}
impl Drop for Busy<'_> {
    fn drop(&mut self) { self.0.store(false, Ordering::SeqCst); }
}

#[derive(Clone, Copy, Serialize, Deserialize, PartialEq, Debug)]
#[serde(rename_all = "lowercase")]
pub enum Mode { Auto, Cpu, Gpu }

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct ModelInfo {
    id: &'static str,
    name: &'static str,
    profile: &'static str,
    ram: u64,
    context: u32,
    size: u64,
    installed: bool,
    /// Bytes of an unfinished download that can continue.
    partial: u64,
}
#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Status {
    supported: bool,
    runtime_installed: bool,
    runtime_size: u64,
    ram_total: u64,
    ram_free: u64,
    cores: usize,
    models: Vec<ModelInfo>,
    running: Option<&'static str>,
    context: Option<u32>,
    mode: Option<Mode>,
    device: Option<String>,
}
#[derive(Serialize, Clone)]
pub struct Progress { file: String, received: u64, total: u64 }
#[derive(Serialize, Deserialize, Clone)]
pub struct Message { role: String, content: String }
#[derive(Serialize, Default, Debug)]
#[serde(rename_all = "camelCase")]
pub struct Answer {
    pub text: String,
    pub stopped: bool,
    pub first_token_ms: u64,
    pub total_ms: u64,
    pub tokens_per_second: f64,
}

fn folder(app: &tauri::AppHandle) -> Result<PathBuf, String> {
    app.path().app_local_data_dir().map(|path| path.join("ai")).map_err(|_| "Could not find the app data folder.".into())
}
fn model(id: &str) -> Result<&'static Model, String> {
    MODELS.iter().find(|model| model.id == id).ok_or_else(|| "Unknown AI model.".into())
}
fn installed(dir: &Path, model: &Model) -> bool {
    // Only files that passed the checksum are ever given this name.
    fs::metadata(dir.join("models").join(model.file)).is_ok_and(|file| file.len() == model.size)
}
fn server_program(dir: &Path) -> Option<PathBuf> {
    let name = if cfg!(windows) { "llama-server.exe" } else { "llama-server" };
    let root = dir.join("runtime");
    let nested = fs::read_dir(&root).ok()?.flatten().map(|entry| entry.path().join(name));
    std::iter::once(root.join(name)).chain(nested).find(|path| path.is_file())
}
fn memory() -> (u64, u64) {
    let mut system = sysinfo::System::new();
    system.refresh_memory();
    (system.total_memory(), system.available_memory())
}
fn hidden(command: &mut Command) -> &mut Command {
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        command.creation_flags(0x0800_0000); // CREATE_NO_WINDOW
    }
    crate::host_env::apply(command)
}

/// Ends the AI process if the app crashes or is killed, so it can't stay
/// behind holding gigabytes of memory. A normal exit stops it in `Drop`.
#[cfg(windows)]
fn tie_to_app(child: &Child) {
    use std::os::windows::io::AsRawHandle;
    use windows_sys::Win32::System::JobObjects::*;
    // SAFETY: the job handle is deliberately kept open for the life of the app.
    // Windows closes it when the app ends, which ends the processes inside.
    unsafe {
        let job = CreateJobObjectW(std::ptr::null(), std::ptr::null());
        if job.is_null() { return; }
        let mut limits: JOBOBJECT_EXTENDED_LIMIT_INFORMATION = std::mem::zeroed();
        limits.BasicLimitInformation.LimitFlags = JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE;
        SetInformationJobObject(job, JobObjectExtendedLimitInformation, (&raw const limits).cast(),
            std::mem::size_of::<JOBOBJECT_EXTENDED_LIMIT_INFORMATION>() as u32);
        AssignProcessToJobObject(job, child.as_raw_handle() as _);
    }
}
/// Starts the AI process so that Linux ends it when the app crashes or is
/// killed. Linux watches the thread that starts a process, not the whole app,
/// so that thread has to stay for as long as the server is used.
#[cfg(target_os = "linux")]
fn spawn_tied(mut command: Command) -> std::io::Result<(Child, std::sync::mpsc::Sender<()>)> {
    use std::os::unix::process::CommandExt;
    let app = std::process::id();
    // SAFETY: only calls that are allowed between fork and exec.
    unsafe {
        command.pre_exec(move || {
            if libc::prctl(libc::PR_SET_PDEATHSIG, libc::SIGKILL) != 0 {
                return Err(std::io::Error::last_os_error());
            }
            // The app may have ended before the line above.
            if libc::getppid() as u32 != app {
                return Err(std::io::Error::from_raw_os_error(libc::ESRCH));
            }
            Ok(())
        });
    }
    let (started, child) = std::sync::mpsc::channel();
    let (keeper, end) = std::sync::mpsc::channel();
    std::thread::Builder::new().name("ai-keeper".into()).spawn(move || {
        if started.send(command.spawn()).is_ok() {
            let _ = end.recv();
        }
    })?;
    let child = child.recv().map_err(std::io::Error::other)??;
    Ok((child, keeper))
}

/// Picks one graphics card from llama.cpp's device list. A separate card is
/// used automatically; graphics built into the processor only on request.
fn pick_device(list: &str, mode: Mode) -> Option<(String, String)> {
    if mode == Mode::Cpu { return None; }
    let devices: Vec<(String, String)> = list.lines().filter_map(|line| {
        let (id, rest) = line.trim().split_once(": ")?;
        let gpu = ["Vulkan", "CUDA", "MTL", "Metal"].iter().any(|kind| id.starts_with(kind));
        gpu.then(|| (id.to_owned(), rest.split(" (").next().unwrap_or(rest).to_owned()))
    }).collect();
    let separate = devices.iter().find(|(id, name)| {
        id.starts_with("MTL") || id.starts_with("Metal")
            || ["NVIDIA", "GeForce", "Radeon RX", "Radeon Pro", "Arc"].iter().any(|word| name.contains(word))
    });
    match mode {
        Mode::Gpu => separate.or(devices.first()).cloned(),
        _ => separate.cloned(),
    }
}

/// Chooses the context size and the least free memory to start with.
/// Measured on the CPU, a model used up to 1.75 times its file size.
fn plan_memory(model: &Model, free: u64) -> (u32, u64) {
    let context = if free < model.size * 7 / 4 + 512 * MB { model.context.min(2048) } else { model.context };
    (context, model.size * 5 / 4 + 300 * MB)
}

pub fn start_server(dir: &Path, id: &str, mode: Mode) -> Result<Server, String> {
    let model = model(id)?;
    if !installed(dir, model) { return Err("Download this model first.".into()); }
    let program = server_program(dir).ok_or("Download the AI engine first.")?;
    let listed = hidden(Command::new(&program).arg("--list-devices").stdin(Stdio::null()))
        .output().map_err(|_| "The AI engine could not start. Remove it and download it again.")?;
    let device = pick_device(&String::from_utf8_lossy(&listed.stdout), mode);
    if mode == Mode::Gpu && device.is_none() {
        return Err("No supported graphics card was found. Choose Automatic or CPU.".into());
    }
    let (_, free) = memory();
    let (context, needed) = plan_memory(model, free);
    if free < needed {
        return Err(format!("{} needs about {:.1} GB of free memory and {:.1} GB is free. Close other apps or choose a smaller model.",
            model.name, needed as f64 / 1e9, free as f64 / 1e9));
    }
    let port = std::net::TcpListener::bind(("127.0.0.1", 0)).and_then(|socket| socket.local_addr())
        .map_err(|_| "Could not open a local port for the AI.")?.port();
    let key = uuid::Uuid::new_v4().to_string();
    let threads = sysinfo::System::physical_core_count().unwrap_or(4).clamp(1, 8);
    let mut command = Command::new(&program);
    command.args(["--host", "127.0.0.1", "--port", &port.to_string(), "--ctx-size", &context.to_string(),
            "--threads", &threads.to_string(), "--parallel", "1", "--cache-ram", "0", "--no-ui",
            "--reasoning", "off", "--sleep-idle-seconds", "300"])
        .arg("--model").arg(dir.join("models").join(model.file))
        .args(match &device {
            Some((id, _)) => ["--device", id, "--gpu-layers", if mode == Mode::Gpu { "all" } else { "auto" }],
            None => ["--device", "none", "--gpu-layers", "0"],
        })
        // The key travels in the environment so other users can't read it.
        .env("LLAMA_API_KEY", &key)
        .stdin(Stdio::null()).stdout(Stdio::null()).stderr(Stdio::null());
    #[cfg(target_os = "linux")]
    let (child, _keeper) = { hidden(&mut command); spawn_tied(command) }.map_err(|_| "The AI engine could not start.")?;
    #[cfg(not(target_os = "linux"))]
    let child = hidden(&mut command).spawn().map_err(|_| "The AI engine could not start.")?;
    #[cfg(windows)]
    tie_to_app(&child);
    Ok(Server {
        #[cfg(target_os = "linux")]
        _keeper,
        child, port, key, model: model.id, context, mode, device: device.map_or("CPU".into(), |(_, name)| name) })
}

pub async fn wait_ready(server: &mut Server) -> Result<(), String> {
    let client = reqwest::Client::builder().timeout(Duration::from_secs(2)).no_proxy().build().map_err(|error| error.to_string())?;
    let started = Instant::now();
    while started.elapsed() < Duration::from_secs(120) {
        if server.child.try_wait().ok().flatten().is_some() {
            return Err("The AI stopped while loading. Try a smaller model or CPU mode.".into());
        }
        let health = client.get(format!("http://127.0.0.1:{}/health", server.port)).send().await;
        if health.is_ok_and(|response| response.status().is_success()) { return Ok(()); }
        tokio::time::sleep(Duration::from_millis(150)).await;
    }
    Err("The AI took too long to load. Try a smaller model.".into())
}

/// Reads one server-sent event line: the new text, or None for other lines.
fn delta(line: &[u8]) -> Option<String> {
    let data = std::str::from_utf8(line).ok()?.trim().strip_prefix("data: ")?;
    let event: serde_json::Value = serde_json::from_str(data).ok()?;
    event["choices"][0]["delta"]["content"].as_str().map(str::to_owned)
}

pub async fn stream_answer(
    port: u16, key: &str, messages: &[Message], max_tokens: u32, schema: Option<&serde_json::Value>,
    keep_going: impl Fn() -> bool, mut on_text: impl FnMut(&str),
) -> Result<Answer, String> {
    let client = reqwest::Client::builder().no_proxy().build().map_err(|error| error.to_string())?;
    let started = Instant::now();
    let mut body = serde_json::json!({
        "messages": messages, "stream": true, "max_tokens": max_tokens,
        "temperature": 0.3, "top_p": 0.9, "repeat_penalty": 1.05,
    });
    // The model can then only write JSON of this form. Repeating a key is no mistake there.
    if let Some(schema) = schema {
        body["response_format"] = serde_json::json!({
            "type": "json_schema", "json_schema": { "name": "answer", "strict": true, "schema": schema },
        });
        body["temperature"] = 0.into();
        body["repeat_penalty"] = 1.into();
    }
    let send = client.post(format!("http://127.0.0.1:{port}/v1/chat/completions")).bearer_auth(key).json(&body).send();
    tokio::pin!(send);
    let mut response = loop {
        tokio::select! {
            result = &mut send => break result.map_err(|_| "The AI is not responding. Start it again.")?,
            _ = tokio::time::sleep(Duration::from_millis(100)) => if !keep_going() {
                return Ok(Answer { stopped: true, ..Default::default() });
            },
        }
    };
    if !response.status().is_success() {
        return Err("The question was too long for this model. Start a new chat or attach a smaller file.".into());
    }
    let mut answer = Answer::default();
    let mut pieces = 0u32;
    let mut waiting = Vec::new();
    loop {
        // Dropping the response closes the connection, which stops the model.
        if !keep_going() { answer.stopped = true; break; }
        let bytes = match tokio::time::timeout(Duration::from_millis(200), response.chunk()).await {
            Err(_) => continue,
            Ok(Ok(Some(bytes))) => bytes,
            Ok(Ok(None)) => break,
            Ok(Err(_)) => return Err("The AI stopped before it finished.".into()),
        };
        waiting.extend_from_slice(&bytes);
        while let Some(end) = waiting.iter().position(|byte| *byte == b'\n') {
            let line: Vec<u8> = waiting.drain(..=end).collect();
            let Some(text) = delta(&line).filter(|text| !text.is_empty()) else { continue };
            if pieces == 0 { answer.first_token_ms = started.elapsed().as_millis() as u64; }
            pieces += 1;
            answer.text.push_str(&text);
            on_text(&text);
        }
    }
    answer.total_ms = started.elapsed().as_millis() as u64;
    let writing = answer.total_ms.saturating_sub(answer.first_token_ms).max(1);
    answer.tokens_per_second = f64::from(pieces.saturating_sub(1)) * 1000.0 / writing as f64;
    Ok(answer)
}

/// Where an unfinished download waits. The name holds the start of the expected
/// checksum, so a part of another version is never continued.
fn part_path(target: &Path, sha256: &str) -> PathBuf {
    let name = target.file_name().unwrap_or_default().to_string_lossy();
    target.with_file_name(format!("{name}.{}.part", &sha256[..12]))
}
fn length(path: &Path) -> u64 { fs::metadata(path).map_or(0, |file| file.len()) }
/// Deletes unfinished parts of this file, except one to keep.
fn remove_parts(target: &Path, keep: Option<&Path>) -> Result<(), String> {
    let (Some(parent), Some(name)) = (target.parent(), target.file_name()) else { return Ok(()); };
    let start = format!("{}.", name.to_string_lossy());
    for path in fs::read_dir(parent).into_iter().flatten().flatten().map(|entry| entry.path()) {
        let part = path.file_name().map(|name| name.to_string_lossy()).is_some_and(|name| name.starts_with(&start) && name.ends_with(".part"));
        if part && Some(path.as_path()) != keep { fs::remove_file(&path).map_err(|_| "Could not delete the unfinished download.")?; }
    }
    Ok(())
}
/// Free space on the disk that holds a folder, when the system tells.
fn free_space(folder: &Path) -> Option<u64> {
    let folder = folder.canonicalize().ok()?;
    let plain = folder.to_string_lossy().trim_start_matches(r"\\?\").to_owned();
    let disks = sysinfo::Disks::new_with_refreshed_list();
    disks.iter().filter(|disk| Path::new(&plain).starts_with(disk.mount_point()))
        .max_by_key(|disk| disk.mount_point().as_os_str().len()).map(sysinfo::Disk::available_space)
}
/// The first byte and the full size in "bytes 100-199/200".
fn content_range(value: &str) -> Option<(u64, u64)> {
    let (range, total) = value.strip_prefix("bytes ")?.split_once('/')?;
    Some((range.split_once('-')?.0.parse().ok()?, total.parse().ok()?))
}

/// Downloads a file and continues an earlier part of it when there is one. A
/// cut or paused download keeps its part. The whole file must match its
/// checksum before it gets its real name.
async fn download(url: &str, target: &Path, size: u64, sha256: &str, cancel: &AtomicBool, mut progress: impl FnMut(u64)) -> Result<(), String> {
    const UNAVAILABLE: &str = "The download is unavailable. Check your internet connection.";
    const PAUSED: &str = "Download paused. The part that is done is kept.";
    const CUT: &str = "The download was interrupted. The part that is done is kept, so you can continue.";
    let parent = target.parent().ok_or("Invalid download folder.")?;
    fs::create_dir_all(parent).map_err(|_| "Could not create the AI folder.")?;
    let part = part_path(target, sha256);
    remove_parts(target, Some(&part))?;
    if length(&part) > size { fs::remove_file(&part).map_err(|_| "Could not delete the unfinished download.")?; }
    let mut received = length(&part);
    // Leave some room, because a full disk also stops other programs.
    if free_space(parent).is_some_and(|free| free < size - received + 200 * MB) {
        return Err("There is not enough free disk space for this download.".into());
    }
    let mut file = fs::OpenOptions::new().create(true).truncate(false).read(true).write(true).open(&part)
        .map_err(|_| "Could not create the download file.")?;
    progress(received);
    let mut hash = Sha256::new();
    let mut buffer = vec![0; MB as usize];
    loop {
        if cancel.load(Ordering::SeqCst) { return Err(PAUSED.into()); }
        let count = file.read(&mut buffer).map_err(|_| "Could not read the unfinished download.")?;
        if count == 0 { break; }
        hash.update(&buffer[..count]);
    }
    if received < size {
        let client = reqwest::Client::builder().connect_timeout(Duration::from_secs(20)).read_timeout(Duration::from_secs(60))
            .build().map_err(|_| "Could not start the download.")?;
        let mut response = None;
        if received > 0 {
            let answer = client.get(url).header("Range", format!("bytes={received}-")).send().await.map_err(|_| UNAVAILABLE)?;
            let range = answer.headers().get("content-range").and_then(|value| value.to_str().ok()).and_then(content_range);
            if answer.status().as_u16() == 206 && range == Some((received, size)) {
                response = Some(answer);
            } else {
                // Only start again when the server really sends the file. An
                // error, such as a busy server, must not cost the part.
                if !answer.status().is_success() && answer.status().as_u16() != 416 { return Err(UNAVAILABLE.into()); }
                if answer.status().as_u16() == 200 { response = Some(answer); }
                received = 0;
            }
        }
        let mut response = match response {
            Some(response) => response,
            None => client.get(url).send().await.and_then(reqwest::Response::error_for_status).map_err(|_| UNAVAILABLE)?,
        };
        if received == 0 {
            hash = Sha256::new();
            file.set_len(0).and_then(|()| file.rewind()).map_err(|_| "Could not create the download file.")?;
        }
        let mut shown = Instant::now();
        while let Some(bytes) = response.chunk().await.map_err(|_| CUT)? {
            if cancel.load(Ordering::SeqCst) { return Err(PAUSED.into()); }
            received += bytes.len() as u64;
            if received > size {
                drop(file);
                let _ = fs::remove_file(&part);
                return Err("The download was larger than expected, so it was deleted.".into());
            }
            hash.update(&bytes);
            file.write_all(&bytes).map_err(|_| "Could not save the download. Check your free disk space.")?;
            if shown.elapsed() > Duration::from_millis(250) { progress(received); shown = Instant::now(); }
        }
        if received < size { return Err(CUT.into()); }
    }
    file.sync_all().map_err(|_| "Could not save the download.")?;
    drop(file);
    if format!("{:x}", hash.finalize()) != sha256 {
        let _ = fs::remove_file(&part);
        return Err("The download did not match its checksum, so it was deleted. Try again.".into());
    }
    fs::rename(&part, target).map_err(|_| "Could not save the download.")?;
    progress(size);
    Ok(())
}

fn unpack(archive: &Path, target: &Path) -> Result<(), String> {
    let parent = target.parent().ok_or("Invalid AI folder.")?;
    let temporary = tempfile::tempdir_in(parent).map_err(|_| "Could not unpack the AI engine.")?;
    let file = fs::File::open(archive).map_err(|_| "Could not read the AI engine.")?;
    #[cfg(windows)]
    zip::ZipArchive::new(file).and_then(|mut zip| zip.extract(temporary.path())).map_err(|_| "Could not unpack the AI engine.")?;
    #[cfg(not(windows))]
    tar::Archive::new(flate2::read::GzDecoder::new(file)).unpack(temporary.path()).map_err(|_| "Could not unpack the AI engine.")?;
    let _ = fs::remove_dir_all(target);
    fs::rename(temporary.keep(), target).map_err(|_| "Could not install the AI engine.".to_owned())
}

/// An admin can turn the assistant off or block a model on this device.
fn allowed(app: &tauri::AppHandle, id: &str) -> Result<(), String> {
    let rules = crate::local_content::published_assistant_rules(app)?;
    if !rules.enabled { return Err("An admin turned off the AI Assistant.".into()); }
    if rules.blocked.iter().any(|blocked| blocked == id) { return Err("An admin turned off this model.".into()); }
    Ok(())
}
/// Unloads a running model that the published rules no longer allow.
pub fn follow_rules(app: &tauri::AppHandle) {
    let ai = app.state::<Ai>();
    let running = ai.server.lock().ok().and_then(|server| server.as_ref().map(|server| server.model));
    if running.is_some_and(|id| allowed(app, id).is_err()) { ai.stop(); }
}

#[tauri::command]
pub async fn ai_status(app: tauri::AppHandle, ai: State<'_, Ai>) -> Result<Status, String> {
    let dir = folder(&app)?;
    let mut server = ai.server.lock().map_err(|_| "The AI is unavailable.")?;
    if server.as_mut().is_some_and(|server| server.child.try_wait().ok().flatten().is_some()) { server.take(); }
    let (ram_total, ram_free) = memory();
    Ok(Status {
        supported: RUNTIME.is_some(),
        runtime_installed: server_program(&dir).is_some(),
        runtime_size: RUNTIME.map_or(0, |(_, size, _)| size),
        ram_total, ram_free,
        cores: sysinfo::System::physical_core_count().unwrap_or(0),
        models: MODELS.iter().map(|model| ModelInfo {
            id: model.id, name: model.name, profile: model.profile, ram: model.ram, context: model.context,
            size: model.size, installed: installed(&dir, model),
            partial: length(&part_path(&dir.join("models").join(model.file), model.sha256)),
        }).collect(),
        running: server.as_ref().map(|server| server.model),
        context: server.as_ref().map(|server| server.context),
        mode: server.as_ref().map(|server| server.mode),
        device: server.as_ref().map(|server| server.device.clone()),
    })
}

#[tauri::command]
pub async fn ai_download(app: tauri::AppHandle, ai: State<'_, Ai>, id: String, on_progress: Channel<Progress>) -> Result<(), String> {
    let _busy = Busy::begin(&ai.downloading, "A download is already running.")?;
    ai.cancel_download.store(false, Ordering::SeqCst);
    allowed(&app, &id)?;
    let dir = folder(&app)?;
    let model = model(&id)?;
    if server_program(&dir).is_none() {
        let (file, size, sha256) = RUNTIME.ok_or("Local AI is not available on this device.")?;
        let archive = dir.join(file);
        download(&format!("{RUNTIME_BASE}{file}"), &archive, size, sha256, &ai.cancel_download, |received| {
            let _ = on_progress.send(Progress { file: "AI engine".into(), received, total: size });
        }).await?;
        let target = dir.join("runtime");
        let result = unpack(&archive, &target);
        let _ = fs::remove_file(&archive);
        result?;
    }
    if !installed(&dir, model) {
        download(model.url, &dir.join("models").join(model.file), model.size, model.sha256, &ai.cancel_download, |received| {
            let _ = on_progress.send(Progress { file: model.name.into(), received, total: model.size });
        }).await?;
    }
    Ok(())
}

#[tauri::command]
pub fn ai_cancel_download(ai: State<'_, Ai>) { ai.cancel_download.store(true, Ordering::SeqCst); }

#[tauri::command]
pub async fn ai_start(app: tauri::AppHandle, ai: State<'_, Ai>, id: String, mode: Mode) -> Result<(), String> {
    let _busy = Busy::begin(&ai.starting, "The AI is already starting.")?;
    allowed(&app, &id)?;
    // Unload first so two models never share the memory.
    ai.server.lock().map_err(|_| "The AI is unavailable.")?.take();
    let dir = folder(&app)?;
    let mut server = tauri::async_runtime::spawn_blocking(move || start_server(&dir, &id, mode)).await.map_err(|_| "The AI could not start.")??;
    wait_ready(&mut server).await?;
    *ai.server.lock().map_err(|_| "The AI is unavailable.")? = Some(server);
    Ok(())
}

#[tauri::command]
pub fn ai_stop(ai: State<'_, Ai>) { ai.turn.fetch_add(1, Ordering::SeqCst); if let Ok(mut server) = ai.server.lock() { server.take(); } }

#[tauri::command]
pub fn ai_cancel(ai: State<'_, Ai>) { ai.turn.fetch_add(1, Ordering::SeqCst); }

#[tauri::command]
pub async fn ai_chat(app: tauri::AppHandle, ai: State<'_, Ai>, messages: Vec<Message>, max_tokens: u32, schema: Option<serde_json::Value>, on_text: Channel<String>) -> Result<Answer, String> {
    if schema.as_ref().is_some_and(|schema| schema.to_string().len() > 40_000) { return Err("The question was too long for this model. Start a new chat or attach a smaller file.".into()); }
    let turn = ai.turn.fetch_add(1, Ordering::SeqCst) + 1;
    let (port, key, id) = {
        let server = ai.server.lock().map_err(|_| "The AI is unavailable.")?;
        let server = server.as_ref().ok_or("Start the AI first.")?;
        (server.port, server.key.clone(), server.model)
    };
    allowed(&app, id)?;
    stream_answer(port, &key, &messages, max_tokens.clamp(1, 2048), schema.as_ref(), || ai.turn.load(Ordering::SeqCst) == turn, |text| {
        let _ = on_text.send(text.to_owned());
    }).await
}

#[tauri::command]
pub fn ai_remove(app: tauri::AppHandle, ai: State<'_, Ai>, id: String) -> Result<(), String> {
    // Also keeps a new download from starting while the files are deleted.
    let _busy = Busy::begin(&ai.downloading, "Pause the download first.")?;
    let model = model(&id)?;
    let mut server = ai.server.lock().map_err(|_| "The AI is unavailable.")?;
    if server.as_ref().is_some_and(|server| server.model == model.id) { server.take(); }
    let path = folder(&app)?.join("models").join(model.file);
    remove_parts(&path, None)?;
    if path.exists() { fs::remove_file(path).map_err(|_| "Could not remove the model.")?; }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;
    const LIST: &str = "Available devices:\n  Vulkan0: AMD Radeon(TM) Graphics (104388 MiB, 99168 MiB free)\n  Vulkan1: NVIDIA GeForce RTX 5070 Ti (15995 MiB, 15227 MiB free)\n";

    #[test]
    fn chooses_a_separate_card_before_built_in_graphics() {
        assert_eq!(pick_device(LIST, Mode::Auto).unwrap().0, "Vulkan1");
        assert_eq!(pick_device(LIST, Mode::Gpu).unwrap().1, "NVIDIA GeForce RTX 5070 Ti");
        assert!(pick_device(LIST, Mode::Cpu).is_none());
        let built_in = "  Vulkan0: AMD Radeon(TM) Graphics (2048 MiB, 1000 MiB free)";
        assert!(pick_device(built_in, Mode::Auto).is_none());
        assert_eq!(pick_device(built_in, Mode::Gpu).unwrap().0, "Vulkan0");
    }
    #[test]
    fn reads_only_answer_text_from_the_stream() {
        assert_eq!(delta(b"data: {\"choices\":[{\"delta\":{\"content\":\"Hi\"}}]}\n").as_deref(), Some("Hi"));
        assert!(delta(b"data: [DONE]\n").is_none());
        assert!(delta(b": keep-alive\n").is_none());
    }
    /// A thread that starts the AI and ends must not take the AI with it.
    #[cfg(target_os = "linux")]
    #[test]
    fn linux_keeps_the_ai_until_its_server_is_dropped() {
        let mut command = Command::new("sleep");
        command.arg("30");
        let (mut child, keeper) = std::thread::spawn(move || spawn_tied(command).unwrap()).join().unwrap();
        std::thread::sleep(Duration::from_millis(300));
        assert!(child.try_wait().unwrap().is_none());
        // The end of the keeper thread stands for the end of the app.
        drop(keeper);
        std::thread::sleep(Duration::from_millis(300));
        assert!(!child.wait().unwrap().success());
    }
    #[test]
    fn every_download_is_pinned_and_checked() {
        for model in MODELS {
            assert!(model.url.starts_with("https://huggingface.co/") && !model.url.contains("/main/"));
            assert!(model.url.ends_with(model.file) && model.sha256.len() == 64);
        }
        assert!(super::model("../other").is_err());
    }
    #[test]
    fn low_memory_uses_a_shorter_context_before_it_refuses() {
        let model = model("standard").unwrap();
        assert_eq!(plan_memory(model, 8_000 * MB).0, 4096);
        let (context, needed) = plan_memory(model, 2_200 * MB);
        assert_eq!(context, 2048);
        assert!(needed < 2_200 * MB && needed > model.size);
    }
    #[test]
    fn an_incomplete_model_is_not_installed() {
        let dir = tempfile::tempdir().unwrap();
        fs::create_dir_all(dir.path().join("models")).unwrap();
        fs::write(dir.path().join("models").join(MODELS[0].file), b"partial").unwrap();
        assert!(!installed(dir.path(), &MODELS[0]));
        assert!(start_server(dir.path(), "ultra-lite", Mode::Cpu).is_err());
    }
    /// Needs real files: set GAMESPROUT_AI_DIR to a folder with runtime/ and models/.
    #[tokio::test]
    #[ignore]
    async fn answers_streams_and_stops_with_a_real_model() {
        let dir = PathBuf::from(std::env::var("GAMESPROUT_AI_DIR").unwrap());
        let mut server = start_server(&dir, "ultra-lite", Mode::Cpu).unwrap();
        wait_ready(&mut server).await.unwrap();
        let ask = [Message { role: "user".into(), content: "Explain what a collider does in a game, in detail.".into() }];
        let mut pieces = 0;
        let answer = stream_answer(server.port, &server.key, &ask, 60, None, || true, |_| pieces += 1).await.unwrap();
        assert!(pieces > 5 && !answer.text.is_empty() && !answer.stopped, "{answer:?}");
        let seen = std::cell::Cell::new(0);
        let stopped = stream_answer(server.port, &server.key, &ask, 800, None, || seen.get() < 3, |_| seen.set(seen.get() + 1)).await.unwrap();
        assert!(stopped.stopped && seen.get() < 60);
        assert!(stream_answer(server.port, "wrong-key", &ask, 5, None, || true, |_| ()).await.is_err());
        let schema = serde_json::json!({"type": "object", "properties": {"kind": {"enum": ["racing", "puzzle"]}}, "required": ["kind"], "additionalProperties": false});
        let fixed = stream_answer(server.port, &server.key, &ask, 60, Some(&schema), || true, |_| ()).await.unwrap();
        let fixed: serde_json::Value = serde_json::from_str(&fixed.text).unwrap();
        assert!(["racing", "puzzle"].contains(&fixed["kind"].as_str().unwrap()), "{fixed}");
        let port = server.port;
        drop(server);
        assert!(std::net::TcpStream::connect(("127.0.0.1", port)).is_err());
    }

    /// Answers one request after another, each in its own way, and returns the
    /// Range headers it was sent.
    #[derive(Clone, Copy)]
    enum Reply { Full, Cut(usize), NoRange, WrongRange, Busy, OutOfRange }
    fn file_server(data: Vec<u8>, replies: Vec<Reply>) -> (String, std::thread::JoinHandle<Vec<Option<u64>>>) {
        use std::io::{BufRead, BufReader};
        let listener = std::net::TcpListener::bind("127.0.0.1:0").unwrap();
        let url = format!("http://{}/model", listener.local_addr().unwrap());
        let server = std::thread::spawn(move || {
            replies.into_iter().map(|reply| {
                let (mut stream, _) = listener.accept().unwrap();
                let mut from = None;
                for line in BufReader::new(stream.try_clone().unwrap()).lines() {
                    let line = line.unwrap().to_lowercase();
                    if line.is_empty() { break; }
                    if let Some(value) = line.strip_prefix("range: bytes=") { from = value.trim_end_matches('-').parse::<u64>().ok(); }
                }
                let start = if matches!(reply, Reply::NoRange) { 0 } else { from.unwrap_or(0) as usize };
                let body = &data[start.min(data.len())..];
                let status = match reply {
                    Reply::Busy => "503 Service Unavailable",
                    Reply::OutOfRange => "416 Range Not Satisfiable",
                    Reply::NoRange => "200 OK",
                    _ if from.is_some() => "206 Partial Content",
                    _ => "200 OK",
                };
                let body = if status.starts_with('2') { body } else { b"" };
                let shown = if matches!(reply, Reply::WrongRange) { start + 1 } else { start };
                let range = if status.starts_with("206") { format!("Content-Range: bytes {shown}-{}/{}\r\n", data.len() - 1, data.len()) } else { String::new() };
                let _ = write!(stream, "HTTP/1.1 {status}\r\nContent-Length: {}\r\n{range}Connection: close\r\n\r\n", body.len());
                let end = if let Reply::Cut(end) = reply { end } else { body.len() };
                let _ = stream.write_all(&body[..end]);
                from
            }).collect()
        });
        (url, server)
    }
    struct Case { _dir: tempfile::TempDir, target: PathBuf, data: Vec<u8>, sha256: String }
    impl Case {
        fn new() -> Self {
            let dir = tempfile::tempdir().unwrap();
            let data: Vec<u8> = (0..300_000u32).map(|i| (i * 7 % 251) as u8).collect();
            Self { target: dir.path().join("models").join("test.gguf"), sha256: format!("{:x}", Sha256::digest(&data)), data, _dir: dir }
        }
        fn part(&self) -> PathBuf { part_path(&self.target, &self.sha256) }
        fn leave(&self, bytes: &[u8]) {
            fs::create_dir_all(self.target.parent().unwrap()).unwrap();
            fs::write(self.part(), bytes).unwrap();
        }
        async fn get(&self, url: &str, cancel: bool) -> Result<(), String> {
            download(url, &self.target, self.data.len() as u64, &self.sha256, &AtomicBool::new(cancel), |_| ()).await
        }
        fn finished(&self) {
            assert!(fs::read(&self.target).unwrap() == self.data);
            assert!(!self.part().exists());
        }
    }
    #[tokio::test]
    async fn a_cut_download_continues_where_it_stopped() {
        let case = Case::new();
        let (url, server) = file_server(case.data.clone(), vec![Reply::Cut(100_000), Reply::Busy, Reply::Cut(50_000), Reply::Full]);
        assert!(case.get(&url, false).await.unwrap_err().contains("interrupted"));
        assert!(!case.target.exists());
        let first = length(&case.part());
        assert!(first > 0 && first <= 100_000);
        // A busy server does not cost the part that is done.
        assert!(case.get(&url, false).await.unwrap_err().contains("unavailable"));
        assert_eq!(length(&case.part()), first);
        assert!(case.get(&url, false).await.is_err());
        let second = length(&case.part());
        assert!(second > first);
        case.get(&url, false).await.unwrap();
        case.finished();
        assert_eq!(server.join().unwrap(), [None, Some(first), Some(first), Some(second)]);
    }
    #[tokio::test]
    async fn starts_again_when_the_server_cannot_continue() {
        for (replies, requests) in [
            (vec![Reply::NoRange], 1),
            (vec![Reply::WrongRange, Reply::Full], 2),
            (vec![Reply::OutOfRange, Reply::Full], 2),
        ] {
            let case = Case::new();
            case.leave(&case.data[..90_000]);
            let (url, server) = file_server(case.data.clone(), replies);
            case.get(&url, false).await.unwrap();
            case.finished();
            assert_eq!(server.join().unwrap().len(), requests);
        }
    }
    #[tokio::test]
    async fn a_changed_part_is_never_used() {
        let case = Case::new();
        let mut wrong = case.data[..90_000].to_vec();
        wrong[5] ^= 1;
        case.leave(&wrong);
        let (url, server) = file_server(case.data.clone(), vec![Reply::Full, Reply::Full]);
        assert!(case.get(&url, false).await.unwrap_err().contains("checksum"));
        assert!(!case.target.exists() && !case.part().exists());
        case.get(&url, false).await.unwrap();
        case.finished();
        server.join().unwrap();
    }
    #[tokio::test]
    async fn pausing_keeps_the_part_and_a_whole_part_needs_no_internet() {
        let case = Case::new();
        case.leave(&case.data[..90_000]);
        assert!(case.get("http://127.0.0.1:1/", true).await.unwrap_err().contains("paused"));
        assert_eq!(length(&case.part()), 90_000);
        // A part of another version is removed, the finished one is only checked.
        let old = part_path(&case.target, "0123456789abcdef");
        fs::write(&old, b"old").unwrap();
        case.leave(&case.data);
        case.get("http://127.0.0.1:1/", false).await.unwrap();
        case.finished();
        assert!(!old.exists());
        assert!(free_space(case.target.parent().unwrap()).is_some_and(|free| free > 0));
    }
}
