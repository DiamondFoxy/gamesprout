use crate::local_accounts::{
    active, database, failure, field, merge_profile_value, verifies, STATE_KEYS,
};
use argon2::Argon2;
use base64::{engine::general_purpose::STANDARD, Engine};
use chacha20poly1305::{
    aead::{Aead, Payload},
    ChaCha20Poly1305, KeyInit,
};
use rand_core::{OsRng, RngCore};
use rusqlite::{params, Connection, OptionalExtension};
use serde_json::{json, Value};
use tauri::AppHandle;

fn validate(name: &str) -> Result<(), String> {
    if STATE_KEYS.contains(&name) {
        Ok(())
    } else {
        Err("Unrecognized local state key.".into())
    }
}
#[tauri::command]
pub async fn local_state_read(
    app: AppHandle,
    name: String,
    owner: Option<String>,
) -> Result<Option<String>, String> {
    tauri::async_runtime::spawn_blocking(move || {
        validate(&name)?;
        let db = database(&app)?;
        if active(&app, &db)? != owner {
            return Err("Account changed.".into());
        }
        if let Some(owner) = owner {
            db.query_row(
                "SELECT value FROM learner_state WHERE user_id=?1 AND name=?2",
                params![owner, name],
                |row| row.get(0),
            )
            .optional()
            .map_err(failure)
        } else {
            db.query_row("SELECT value FROM app_state WHERE name=?1", [name], |row| {
                row.get(0)
            })
            .optional()
            .map_err(failure)
        }
    })
    .await
    .map_err(failure)?
}
#[tauri::command]
pub async fn local_state_write(
    app: AppHandle,
    name: String,
    owner: Option<String>,
    value: Option<String>,
) -> Result<(), String> {
    tauri::async_runtime::spawn_blocking(move || {
        validate(&name)?;
        if value.as_ref().is_some_and(|v|v.len()>8_000_000) {return Err("Local state is too large.".into());}
        let db=database(&app)?;
        if active(&app,&db)?!=owner {return Err("Account changed.".into());}
        match (owner,value) {
            (Some(id),Some(data))=>db.execute("INSERT INTO learner_state(user_id,name,value) VALUES(?1,?2,?3) ON CONFLICT(user_id,name) DO UPDATE SET value=excluded.value",params![id,name,data]),
            (Some(id),None)=>db.execute("DELETE FROM learner_state WHERE user_id=?1 AND name=?2",params![id,name]),
            (None,Some(data))=>db.execute("INSERT INTO app_state(name,value) VALUES(?1,?2) ON CONFLICT(name) DO UPDATE SET value=excluded.value",params![name,data]),
            (None,None)=>db.execute("DELETE FROM app_state WHERE name=?1",[name]),
        }.map_err(failure)?;
        Ok(())
    }).await.map_err(failure)?
}
#[tauri::command]
pub async fn local_profile_snapshot(
    app: AppHandle, owner: Option<String>,
) -> Result<std::collections::BTreeMap<String,String>,String> {
    tauri::async_runtime::spawn_blocking(move || {
        let db=database(&app)?;
        if active(&app,&db)?!=owner {return Err("Account changed.".into());}
        let sql=if owner.is_some() {"SELECT name,value FROM learner_state WHERE user_id=?1"}
          else {"SELECT name,value FROM app_state WHERE ?1 IS NULL"};
        let mut stmt=db.prepare_cached(sql).map_err(failure)?;
        let rows=stmt.query_map([owner],|row|Ok((row.get::<_,String>(0)?,row.get::<_,String>(1)?))).map_err(failure)?;
        rows.collect::<Result<_,_>>().map_err(failure)
    }).await.map_err(failure)?
}
#[tauri::command]
pub async fn local_state_batch(app:AppHandle, owner:Option<String>, values:std::collections::BTreeMap<String,Option<String>>) -> Result<(),String> {
    tauri::async_runtime::spawn_blocking(move || {
        let mut db=database(&app)?;
        if active(&app,&db)?!=owner {return Err("Account changed.".into());}
        let tx=db.transaction_with_behavior(rusqlite::TransactionBehavior::Immediate).map_err(failure)?;
        for (name,value) in values {
            validate(&name)?;
            if value.as_ref().is_some_and(|value|value.len()>8_000_000) {return Err("Local state is too large.".into());}
            match (owner.as_deref(),value) {
                (Some(id),Some(value))=>tx.prepare_cached("INSERT INTO learner_state(user_id,name,value) VALUES(?1,?2,?3) ON CONFLICT(user_id,name) DO UPDATE SET value=excluded.value").and_then(|mut stmt|stmt.execute(params![id,name,value])),
                (Some(id),None)=>tx.prepare_cached("DELETE FROM learner_state WHERE user_id=?1 AND name=?2").and_then(|mut stmt|stmt.execute(params![id,name])),
                (None,Some(value))=>tx.prepare_cached("INSERT INTO app_state(name,value) VALUES(?1,?2) ON CONFLICT(name) DO UPDATE SET value=excluded.value").and_then(|mut stmt|stmt.execute(params![name,value])),
                (None,None)=>tx.prepare_cached("DELETE FROM app_state WHERE name=?1").and_then(|mut stmt|stmt.execute([name])),
            }.map_err(failure)?;
        }
        tx.commit().map_err(failure)
    }).await.map_err(failure)?
}
const MAGIC: &[u8] = b"GDQBACKUP-1";
fn cipher(password: &str, salt: &[u8]) -> Result<ChaCha20Poly1305, String> {
    if password.chars().count() < 8 || password.len() > 1024 {
        return Err("Enter the password that protects the backup.".into());
    }
    let mut key = [0u8; 32];
    Argon2::default()
        .hash_password_into(password.as_bytes(), salt, &mut key)
        .map_err(failure)?;
    Ok(ChaCha20Poly1305::new((&key).into()))
}
fn encrypt(password: &str, data: &[u8]) -> Result<String, String> {
    let mut salt = [0u8; 16];
    let mut nonce = [0u8; 12];
    OsRng.fill_bytes(&mut salt);
    OsRng.fill_bytes(&mut nonce);
    let encrypted = cipher(password, &salt)?
        .encrypt(
            (&nonce).into(),
            Payload {
                msg: data,
                aad: MAGIC,
            },
        )
        .map_err(|_| "Could not encrypt the backup.")?;
    let mut packaged = MAGIC.to_vec();
    packaged.extend(salt);
    packaged.extend(nonce);
    packaged.extend(encrypted);
    Ok(STANDARD.encode(packaged))
}
fn decrypt(password: &str, backup: &str) -> Result<Vec<u8>, String> {
    if backup.len() > 55_000_000 {
        return Err("Backup exceeds the supported size.".into());
    }
    let bytes = STANDARD
        .decode(backup.trim())
        .map_err(|_| "Invalid backup format.")?;
    let contents = bytes
        .strip_prefix(MAGIC)
        .ok_or("Unsupported backup version.")?;
    if contents.len() < 44 {
        return Err("Invalid backup format.".into());
    }
    let salt = &contents[..16];
    let nonce: &[u8; 12] = contents[16..28].try_into().map_err(failure)?;
    cipher(password, salt)?
        .decrypt(
            nonce.into(),
            Payload {
                msg: &contents[28..],
                aad: MAGIC,
            },
        )
        .map_err(|_| "Wrong backup password or a damaged file.".into())
}
/// The lab work of the backup, and the work that only this device has. Without
/// this, restoring an older backup would delete everything saved after it.
fn with_newer_work(backup: String, device: Option<String>) -> Result<String, String> {
    let usable = |text: &str| {
        serde_json::from_str::<Value>(text).is_ok_and(|saved| saved["state"].is_object())
    };
    if !usable(&backup) {
        return Err("Invalid backup state.".into());
    }
    match device {
        Some(device) if usable(&device) => merge_profile_value("lab-work", &backup, &device),
        _ => Ok(backup),
    }
}
/// Replaces the account's data with the backup, or changes nothing at all.
fn restore(db: &mut Connection, id: &str, bytes: &[u8]) -> Result<(), String> {
    let state: std::collections::BTreeMap<String, String> =
        serde_json::from_slice(bytes).map_err(|_| "Invalid backup contents.")?;
    if state.keys().all(|name| name == "last-route") {
        return Err("This backup has no progress in it. Versions 0.9.5 to 0.9.12 could make such files.".into());
    }
    let tx = db.transaction().map_err(failure)?;
    for (name, mut value) in state {
        validate(&name).map_err(|_| {
            "This backup is from a newer version of the app. Update the app, then try again."
        })?;
        // The last open page is plain text and not JSON, and it is not progress.
        if name == "last-route" {
            continue;
        }
        if value.len() > 8_000_000 || serde_json::from_str::<Value>(&value).is_err() {
            return Err("Invalid backup state.".into());
        }
        if name == "lab-work" {
            let device = tx
                .query_row("SELECT value FROM learner_state WHERE user_id=?1 AND name=?2", [id, &name], |row| row.get(0))
                .optional()
                .map_err(failure)?;
            value = with_newer_work(value, device)?;
        }
        tx.execute("INSERT INTO learner_state(user_id,name,value) VALUES(?1,?2,?3) ON CONFLICT(user_id,name) DO UPDATE SET value=excluded.value", params![id, name, value]).map_err(failure)?;
    }
    tx.commit().map_err(failure)
}
#[tauri::command]
pub async fn local_backup(app: AppHandle, action: String, data: Value) -> Result<Value, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let mut db=database(&app)?;
        let id=active(&app,&db)?.ok_or("Sign in to back up your progress.")?;
        let password=field(&data,"password")?;
        match action.as_str() {
            "export" => {
                let digest=db.query_row("SELECT password_hash FROM users WHERE id=?1",[&id],|row|row.get::<_,String>(0)).map_err(failure)?;
                if !verifies(password,&digest) {return Err("Wrong account password.".into());}
                let mut query=db.prepare("SELECT name,value FROM learner_state WHERE user_id=?1").map_err(failure)?;
                let rows=query.query_map([id],|r|Ok((r.get::<_,String>(0)?,r.get::<_,String>(1)?))).map_err(failure)?;
                let state=rows.collect::<Result<std::collections::BTreeMap<_,_>,_>>().map_err(failure)?;
                Ok(json!(encrypt(password,&serde_json::to_vec(&state).map_err(failure)?)?))
            }
            "restore" => {
                let bytes=decrypt(password,field(&data,"backup")?)?;
                restore(&mut db,&id,&bytes)?;
                Ok(Value::Null)
            }
            _=>Err("Unknown backup action.".into())
        }
    }).await.map_err(failure)?
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn encrypted_backup_round_trips_and_rejects_wrong_password() {
        let backup = encrypt("example-password", b"private snippets").unwrap();
        assert!(!backup.contains("private snippets"));
        assert_eq!(
            decrypt("example-password", &backup).unwrap(),
            b"private snippets"
        );
        assert!(decrypt("wrong-password", &backup).is_err());
        assert!(decrypt("example-password", &backup[..backup.len() - 8]).is_err());
        assert!(decrypt("example-password", "not a backup").is_err());
    }

    const LABS: [&str; 7] = ["physics", "joints", "animation", "sprites", "bones", "3d", "cinematics"];
    /// The stored value with one work for each lab, named after the lab.
    fn works(labs: &[&str], id: &str) -> String {
        let state: serde_json::Map<_, _> = labs
            .iter()
            .map(|lab| (lab.to_string(), json!([{"id":id,"name":format!("{lab} {id}"),"at":1,"data":{}}])))
            .collect();
        json!({"state":state,"version":0}).to_string()
    }
    fn account() -> (tempfile::TempDir, Connection) {
        let folder = tempfile::tempdir().unwrap();
        let db = Connection::open(folder.path().join("test.sqlite3")).unwrap();
        db.execute_batch("CREATE TABLE learner_state(user_id TEXT,name TEXT,value TEXT,PRIMARY KEY(user_id,name))").unwrap();
        (folder, db)
    }
    fn put(db: &Connection, name: &str, value: &str) {
        db.execute("INSERT OR REPLACE INTO learner_state VALUES('me',?1,?2)", [name, value]).unwrap();
    }
    fn get(db: &Connection, name: &str) -> String {
        db.query_row("SELECT value FROM learner_state WHERE user_id='me' AND name=?1", [name], |row| row.get(0)).unwrap()
    }
    fn names(db: &Connection, lab: &str) -> Vec<String> {
        let saved: Value = serde_json::from_str(&get(db, "lab-work")).unwrap();
        saved["state"][lab].as_array().into_iter().flatten()
            .map(|work| work["name"].as_str().unwrap().to_owned()).collect()
    }
    fn backup(entries: Value) -> Vec<u8> {
        serde_json::to_vec(&entries).unwrap()
    }

    #[test]
    fn a_backup_brings_the_work_of_every_lab_back_and_keeps_newer_work() {
        let (_folder, mut db) = account();
        put(&db, "lab-work", &works(&LABS, "new"));
        let file = backup(json!({"lab-work": works(&LABS, "old")}));
        restore(&mut db, "me", &file).unwrap();
        for lab in LABS {
            assert_eq!(names(&db, lab), [format!("{lab} old"), format!("{lab} new")]);
        }
        // A second time changes nothing.
        let once = get(&db, "lab-work");
        restore(&mut db, "me", &file).unwrap();
        assert_eq!(get(&db, "lab-work"), once);
    }
    #[test]
    fn the_last_open_page_does_not_stop_a_backup() {
        let (_folder, mut db) = account();
        put(&db, "last-route", "/settings?tab=Account");
        restore(&mut db, "me", &backup(json!({"lab-work": works(&LABS, "old"), "last-route": "/physics"}))).unwrap();
        assert_eq!(names(&db, "joints"), ["joints old"]);
        assert_eq!(get(&db, "last-route"), "/settings?tab=Account");
    }
    #[test]
    fn a_backup_without_progress_says_so() {
        let (_folder, mut db) = account();
        for entries in [json!({}), json!({"last-route": "/physics"})] {
            assert!(restore(&mut db, "me", &backup(entries)).unwrap_err().starts_with("This backup has no progress"));
        }
    }
    #[test]
    fn a_backup_puts_changed_work_back() {
        let (_folder, mut db) = account();
        put(&db, "lab-work", r#"{"state":{"bones":[{"id":"a","name":"Changed"}]}}"#);
        restore(&mut db, "me", &backup(json!({"lab-work": r#"{"state":{"bones":[{"id":"a","name":"First"}]}}"#}))).unwrap();
        assert_eq!(names(&db, "bones"), ["First"]);
    }
    #[test]
    fn older_backups_do_not_remove_lab_work() {
        let (_folder, mut db) = account();
        put(&db, "lab-work", &works(&LABS, "new"));
        restore(&mut db, "me", &backup(json!({"guest-learning": "{}"}))).unwrap();
        assert_eq!(names(&db, "bones"), ["bones new"]);
        restore(&mut db, "me", &backup(json!({"lab-work": works(&LABS[..1], "old")}))).unwrap();
        assert_eq!(names(&db, "physics"), ["physics old", "physics new"]);
        for lab in &LABS[1..] {
            assert_eq!(names(&db, lab), [format!("{lab} new")]);
        }
    }
    #[test]
    fn a_damaged_backup_changes_nothing() {
        for bad in ["5", "[]", "{}", r#"{"state":7}"#, "not json"] {
            let (_folder, mut db) = account();
            put(&db, "guest-learning", "{}");
            put(&db, "lab-work", &works(&LABS, "new"));
            // The first entry is fine, so it was already written when the second one fails.
            let file = backup(json!({"guest-learning": r#"{"state":{}}"#, "lab-work": bad}));
            assert_eq!(restore(&mut db, "me", &file).unwrap_err(), "Invalid backup state.", "{bad}");
            assert_eq!(get(&db, "guest-learning"), "{}");
            assert_eq!(names(&db, "bones"), ["bones new"]);
        }
        let (_folder, mut db) = account();
        assert!(restore(&mut db, "me", b"[1]").is_err());
        // Broken data on the device must not stop a good backup.
        put(&db, "lab-work", "5");
        restore(&mut db, "me", &backup(json!({"lab-work": works(&LABS, "old")}))).unwrap();
        assert_eq!(names(&db, "sprites"), ["sprites old"]);
    }
    #[test]
    fn a_backup_from_a_newer_app_says_what_to_do() {
        let (_folder, mut db) = account();
        let error = restore(&mut db, "me", &backup(json!({"future": "{}"}))).unwrap_err();
        assert!(error.contains("newer version"), "{error}");
    }
}
