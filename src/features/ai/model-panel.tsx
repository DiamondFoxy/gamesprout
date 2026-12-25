import { tr } from "../../i18n";
import { useState } from "react";
import { useQueryClient, type UseQueryResult } from "@tanstack/react-query";
import { Button, Card, Progress, Status } from "../../components/ui";
import {
  cancelDownload,
  downloadModel,
  downloadPaused,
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

export function ModelPanel({
  status,
  blocked,
}: {
  status: UseQueryResult<AiStatus>;
  /** Models an admin turned off on this device. */
  blocked: string[];
}) {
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
        <h2>{tr("Answers from your lessons")}</h2>
        <p>
          {tr(
            "This version searches the built-in lessons and error guide. The Windows, Linux and Mac desktop apps can also run a free AI model on the computer itself.",
          )}
        </p>
      </Card>
    );
  const data = status.data;
  if (!data)
    return (
      <Status error={status.isError}>
        {status.isError
          ? tr("The local AI could not be checked.")
          : tr("Checking this computer…")}
      </Status>
    );
  if (!data.supported)
    return (
      <Card>
        <h2>{tr("Answers from your lessons")}</h2>
        <p>{tr("The local AI does not support this type of computer yet.")}</p>
      </Card>
    );
  const models = data.models.filter((m) => !blocked.includes(m.id));
  const leftovers = data.models.filter(
    (m) => (m.installed || m.partial > 0) && blocked.includes(m.id),
  );
  const best = recommend(models, data.ramTotal);
  // Someone who already has a model should not be asked for another download.
  const ready = recommend(
    models.filter((m) => m.installed),
    data.ramTotal,
  );
  const model: LocalModel | undefined =
    models.find(
      (m) => m.id === (chosen || data.running || ready?.id || best?.id),
    ) ?? models[0];
  const running = data.running === model?.id;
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
  const remove = (item: LocalModel) => {
    if (
      window.confirm(
        tr(
          "Remove {name} from this computer? You can download it again later.",
          { name: item.name },
        ),
      )
    )
      void run("remove", () => removeModel(item.id));
  };
  const blockedFiles = leftovers.map((item) => (
    <div key={item.id} className="stack">
      <p className="small">
        {tr("An admin turned off the {name} model. Its files are still here.", {
          name: tr(item.profile),
        })}
      </p>
      <div className="actions">
        <Button disabled={Boolean(busy)} onClick={() => remove(item)}>
          {tr("Remove {name}", { name: item.name })}
        </Button>
      </div>
    </div>
  ));
  if (!model)
    return (
      <Card className="stack ai-model">
        <h2>{tr("Answers from your lessons")}</h2>
        <p>
          {tr(
            "An admin turned off the local AI models on this device. The assistant still searches the lessons and guides.",
          )}
        </p>
        {blockedFiles}
        {error && <Status error={error !== downloadPaused}>{error}</Status>}
      </Card>
    );
  const partial = !model.installed && model.partial > 0;
  const deletePartial = () => {
    if (
      window.confirm(
        tr("Delete the {size} that is already downloaded?", {
          size: size(model.partial),
        }),
      )
    )
      void run("remove", () => removeModel(model.id));
  };
  const total =
    model.size -
    (partial ? model.partial : 0) +
    (data.runtimeInstalled ? 0 : data.runtimeSize);
  return (
    <Card className="stack ai-model">
      <div className="row">
        <h2>{tr("Local AI")}</h2>
        <span className={"badge " + (data.running ? "free" : "pro")}>
          {data.running
            ? tr("On · {device}", { device: data.device })
            : tr("Off")}
        </span>
      </div>
      <p className="small">
        {tr(
          "Runs on this computer. Your questions and files are not sent anywhere. This computer has {memory} GB of memory and {cores} processor cores.",
          { memory: Math.round(data.ramTotal / 1024 ** 3), cores: data.cores },
        )}
      </p>
      <label>
        {tr("Model")}
        <select
          value={model.id}
          disabled={Boolean(busy)}
          onChange={(event) => setChosen(event.target.value)}
        >
          {models.map((m) => (
            <option key={m.id} value={m.id}>
              {tr("{profile} ({ram} GB) {notes}", {
                profile: tr(m.profile),
                ram: m.ram,
                notes: [
                  m.id === best?.id && tr("· recommended"),
                  m.installed && tr("· downloaded"),
                ]
                  .filter(Boolean)
                  .join(" "),
              })}
            </option>
          ))}
        </select>
      </label>
      <p className="small">
        {tr("{name}, made for computers with {ram} GB of memory or more.", {
          name: model.name,
          ram: model.ram,
        })}
      </p>
      <label>
        {tr("Run on")}
        <select
          value={mode}
          disabled={Boolean(busy)}
          onChange={(event) => set({ mode: event.target.value as Mode })}
        >
          <option value="auto">{tr("Automatic")}</option>
          <option value="cpu">{tr("Processor (CPU)")}</option>
          <option value="gpu">{tr("Graphics card (GPU)")}</option>
        </select>
      </label>
      {progress && (
        <div>
          <p className="small" role="status">
            {tr("Downloading {file}: {received} of {total}", {
              file: progress.file,
              received: size(progress.received),
              total: size(progress.total),
            })}
          </p>
          <Progress
            value={(100 * progress.received) / progress.total}
            label={tr("Downloading {file}", { file: progress.file })}
          />
        </div>
      )}
      {partial && busy !== "download" && (
        <p className="small">
          {tr("{done} of {total} is already downloaded.", {
            done: size(model.partial),
            total: size(model.size),
          })}
        </p>
      )}
      <div className="actions">
        {busy === "download" ? (
          <Button onClick={() => void cancelDownload()}>
            {tr("Pause download")}
          </Button>
        ) : !model.installed || !data.runtimeInstalled ? (
          <Button
            variant="primary"
            disabled={Boolean(busy)}
            onClick={() =>
              void run("download", () => downloadModel(model.id, setProgress))
            }
          >
            {partial
              ? tr("Continue download ({size} left)", { size: size(total) })
              : tr("Download {size}", {
                  size: size(model.installed ? data.runtimeSize : total),
                })}
          </Button>
        ) : running && data.mode === mode ? (
          <Button
            disabled={Boolean(busy)}
            onClick={() => void run("stop", stopAi)}
          >
            {tr("Turn off")}
          </Button>
        ) : (
          <Button
            variant="primary"
            disabled={Boolean(busy)}
            onClick={() => void run("start", () => startAi(model.id, mode))}
          >
            {busy === "start"
              ? tr("Loading the model…")
              : data.running
                ? tr("Switch to these settings")
                : tr("Turn on")}
          </Button>
        )}
        {partial && busy !== "download" && (
          <Button
            variant="quiet"
            disabled={Boolean(busy)}
            onClick={deletePartial}
          >
            {tr("Delete unfinished download")}
          </Button>
        )}
        {model.installed && busy !== "download" && (
          <Button
            variant="quiet"
            disabled={Boolean(busy)}
            onClick={() => remove(model)}
          >
            {tr("Remove model")}
          </Button>
        )}
      </div>
      {!model.installed && (
        <p className="small">
          {tr(
            "Files come from GitHub (llama.cpp, MIT licence) and Hugging Face ({name}, Apache 2.0). The app checks each one before using it.",
            { name: model.name },
          )}
        </p>
      )}
      {blockedFiles}
      {error && <Status error={error !== downloadPaused}>{error}</Status>}
    </Card>
  );
}
