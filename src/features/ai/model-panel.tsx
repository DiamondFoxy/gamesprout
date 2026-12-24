import { useState } from "react";
import { useQueryClient, type UseQueryResult } from "@tanstack/react-query";
import { Button, Card, Progress, Status } from "../../components/ui";
import {
  cancelDownload,
  downloadModel,
  localAi,
  recommend,
  removeModel,
  startAi,
  stopAi,
  useAssistantSettings,
  type AiStatus,
  type LocalModel,
  type Mode,
} from "./service";

const size = (bytes: number) =>
  bytes >= 1e9
    ? (bytes / 1e9).toFixed(1) + " GB"
    : Math.round(bytes / 1e6) + " MB";

export function ModelPanel({ status }: { status: UseQueryResult<AiStatus> }) {
  const client = useQueryClient();
  const { mode, set } = useAssistantSettings();
  const [chosen, setChosen] = useState("");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [progress, setProgress] = useState<{
    file: string;
    received: number;
    total: number;
  }>();
  if (!localAi)
    return (
      <Card>
        <h2>Answers from your lessons</h2>
        <p>
          This version searches the built-in lessons and error guide. The
          Windows, Linux and Mac desktop apps can also run a free AI model on
          the computer itself.
        </p>
      </Card>
    );
  const data = status.data;
  if (!data)
    return (
      <Status error={status.isError}>
        {status.isError
          ? "The local AI could not be checked."
          : "Checking this computer…"}
      </Status>
    );
  if (!data.supported)
    return (
      <Card>
        <h2>Answers from your lessons</h2>
        <p>The local AI does not support this type of computer yet.</p>
      </Card>
    );
  const best = recommend(data.models, data.ramTotal);
  const model: LocalModel =
    data.models.find((m) => m.id === (chosen || data.running || best?.id)) ??
    data.models[0];
  const running = data.running === model.id;
  async function run(label: string, task: () => Promise<unknown>) {
    setBusy(label);
    setError("");
    try {
      await task();
    } catch (reason) {
      setError(String(reason instanceof Error ? reason.message : reason));
    } finally {
      setBusy("");
      setProgress(undefined);
      await client.invalidateQueries({ queryKey: ["ai-status"] });
    }
  }
  const total = model.size + (data.runtimeInstalled ? 0 : data.runtimeSize);
  return (
    <Card className="stack ai-model">
      <div className="row">
        <h2>Local AI</h2>
        <span className={"badge " + (data.running ? "free" : "pro")}>
          {data.running ? "On · " + data.device : "Off"}
        </span>
      </div>
      <p className="small">
        Runs on this computer. Your questions and files are not sent anywhere.
        This computer has {Math.round(data.ramTotal / 1024 ** 3)} GB of memory
        and {data.cores} processor cores.
      </p>
      <label>
        Model
        <select
          value={model.id}
          disabled={Boolean(busy)}
          onChange={(event) => setChosen(event.target.value)}
        >
          {data.models.map((m) => (
            <option key={m.id} value={m.id}>
              {m.profile} ({m.ram} GB)
              {m.id === best?.id ? " · recommended" : ""}
              {m.installed ? " · downloaded" : ""}
            </option>
          ))}
        </select>
      </label>
      <p className="small">
        {model.name}, made for computers with {model.ram} GB of memory or more.
      </p>
      <label>
        Run on
        <select
          value={mode}
          disabled={Boolean(busy)}
          onChange={(event) => set({ mode: event.target.value as Mode })}
        >
          <option value="auto">Automatic</option>
          <option value="cpu">Processor (CPU)</option>
          <option value="gpu">Graphics card (GPU)</option>
        </select>
      </label>
      {progress && (
        <div>
          <p className="small" role="status">
            Downloading {progress.file}: {size(progress.received)} of{" "}
            {size(progress.total)}
          </p>
          <Progress
            value={(100 * progress.received) / progress.total}
            label={"Downloading " + progress.file}
          />
        </div>
      )}
      <div className="actions">
        {busy === "download" ? (
          <Button onClick={() => void cancelDownload()}>Cancel download</Button>
        ) : !model.installed || !data.runtimeInstalled ? (
          <Button
            variant="primary"
            disabled={Boolean(busy)}
            onClick={() =>
              void run("download", () => downloadModel(model.id, setProgress))
            }
          >
            Download {size(model.installed ? data.runtimeSize : total)}
          </Button>
        ) : running && data.mode === mode ? (
          <Button
            disabled={Boolean(busy)}
            onClick={() => void run("stop", stopAi)}
          >
            Turn off
          </Button>
        ) : (
          <Button
            variant="primary"
            disabled={Boolean(busy)}
            onClick={() => void run("start", () => startAi(model.id, mode))}
          >
            {busy === "start"
              ? "Loading the model…"
              : data.running
                ? "Switch to these settings"
                : "Turn on"}
          </Button>
        )}
        {model.installed && busy !== "download" && (
          <Button
            variant="quiet"
            disabled={Boolean(busy)}
            onClick={() => {
              if (
                window.confirm(
                  `Remove ${model.name} from this computer? You can download it again later.`,
                )
              )
                void run("remove", () => removeModel(model.id));
            }}
          >
            Remove model
          </Button>
        )}
      </div>
      {!model.installed && (
        <p className="small">
          Files come from GitHub (llama.cpp, MIT licence) and Hugging Face (
          {model.name}, Apache 2.0). The app checks each one before using it.
        </p>
      )}
      {error && <Status error>{error}</Status>}
    </Card>
  );
}
