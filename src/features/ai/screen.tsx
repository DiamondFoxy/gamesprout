import { language, msg, tr } from "../../i18n";
import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Button, Card, Heading, Status } from "../../components/ui";
import { openExternal } from "../pro/platform";
import { indexEntry } from "../learning/structured-content";
import { AnswerText } from "./answer";
import {
  agentById,
  agents,
  assistantEngines,
  documentedEngines,
  levels,
  namedEngine,
  type Level,
} from "./agents";
import { excerpt, findPlaces, knownErrors } from "./errors";
import { ideaGenres, makeIdea } from "./ideas";
import { startIdea } from "../planner/idea-store";
import { toEnglish } from "./arabic";
import { loadKnowledge, type Hit } from "./knowledge";
import { ModelPanel } from "./model-panel";
import { ProjectFix } from "./project-fix";
import { buildMessages, type Message } from "./prompt";
import { classify, refusal } from "./scope";
import {
  aiStatus,
  cancelAnswer,
  canJudgeScope,
  chat,
  localAi,
  modelSaysGaming,
  needsSource,
  useAssistantSettings,
} from "./service";
import { isTauri } from "@tauri-apps/api/core";
import { useAppSettings } from "../account/settings-data";
import { useSession } from "../account/session";
import { fromSaved, toSaved, chatAction, type Entry } from "./chats";
import { SavedChats, useChats } from "./saved-chats";
import { countUse } from "./settings";
import { Tour } from "../workspace/tour";
import "./assistant.css";

const tabs = [
  ["ask", msg("Ask a question")],
  ["fix", msg("Fix an error")],
  ["ideas", msg("Game ideas")],
] as const;
const maxFile = 200 * 1024;

export default function Assistant() {
  const { enabled } = useAppSettings().data.assistant;
  const user = useSession((state) => state.user);
  const admin = user?.role === "admin";
  // A new key empties the page, so the next account never sees this chat.
  if (enabled)
    return <AssistantWorkspace key={user?.id ?? "guest"} owner={user?.id} />;
  return (
    <>
      <Heading title={tr("AI Assistant")} />
      <Card className="stack">
        <h2>{tr("The AI Assistant is turned off")}</h2>
        <p>
          {tr(
            "An admin turned it off on this device. Lessons, the glossary and search still work.",
          )}
        </p>
        <div className="actions">
          <Link className="button" to="/paths">
            {tr("Open the lessons")}
          </Link>
          {admin && (
            <Link className="button" to="/admin?section=AI%20Assistant">
              {tr("Change the setting")}
            </Link>
          )}
        </div>
      </Card>
    </>
  );
}

function AssistantWorkspace({ owner }: { owner?: string }) {
  const { blockedModels } = useAppSettings().data.assistant;
  const [params, setParams] = useSearchParams();
  const tab = tabs.find(([id]) => id === params.get("tab"))?.[0] ?? "ask";
  const [entries, setEntries] = useState<Entry[]>([]);
  const [busy, setBusy] = useState(false);
  const account = isTauri() ? owner : undefined;
  const chats = useChats(account);
  const saving = Boolean(chats.list?.on);
  const [chatId, setChatId] = useState<string>(() => crypto.randomUUID());
  const [saveProblem, setSaveProblem] = useState("");
  const status = useQuery({
    // The app unloads a model that an admin blocks, so ask again.
    queryKey: ["ai-status", blockedModels.join()],
    queryFn: aiStatus,
    enabled: localAi,
    networkMode: "always",
  });
  const settings = useAssistantSettings();
  const next = useRef(1);
  const stopped = useRef(false);
  const lesson = indexEntry(params.get("item") ?? "");

  useEffect(
    () => () => {
      stopped.current = true;
      if (localAi) void cancelAnswer().catch(() => undefined);
    },
    [],
  );
  const savedText = useRef("");
  const updateChats = chats.update;
  useEffect(() => {
    if (busy || !saving || !account) return;
    const kept = toSaved(entries);
    const text = chatId + JSON.stringify(kept);
    if (!kept.length || text === savedText.current) return;
    savedText.current = text;
    chatAction(account, "save", {
      id: chatId,
      title: kept[0].question.slice(0, 80),
      entries: kept,
    }).then(
      (list) => {
        setSaveProblem("");
        updateChats(list);
      },
      (error) => setSaveProblem(String(error?.message ?? error)),
    );
    // Runs after each finished answer. The list changes with every save.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entries, busy, saving, account, chatId]);
  function newChat() {
    setEntries([]);
    setChatId(crypto.randomUUID());
    setSaveProblem("");
  }
  const lessonEngine = params.get("engine");
  const setSettings = settings.set;
  useEffect(() => {
    if (lessonEngine && assistantEngines.some(([id]) => id === lessonEngine))
      setSettings({ engine: lessonEngine });
  }, [lessonEngine, setSettings]);

  async function ask(
    question: string,
    options: {
      file?: { name: string; text: string };
      agent?: string;
      /** The learner confirmed that the question is about their game. */
      confirmed?: boolean;
      /** Use the model even when a guide answers the question. */
      explain?: boolean;
      /** The question holds an error message. */
      personal?: boolean;
    } = {},
  ) {
    const id = next.current++;
    // Earlier answers go to the model too, so it can repeat what they used.
    const personal =
      Boolean(options.personal || options.file) ||
      entries
        .filter((entry) => entry.ai && entry.state === "done")
        .slice(-4)
        .some((entry) => entry.personal);
    const change = (values: Partial<Entry>) =>
      setEntries((all) =>
        all.map((entry) => (entry.id === id ? { ...entry, ...values } : entry)),
      );
    setEntries((all) => [
      ...all,
      {
        id,
        question,
        text: "",
        hits: [],
        state: "thinking",
        ai: false,
        personal,
        keep: saving,
      },
    ]);
    setBusy(true);
    stopped.current = false;
    try {
      const running = status.data?.running;
      const { search } = await loadKnowledge();
      // Follow-ups such as "why?" need the earlier question to search well.
      const topic =
        (lesson ? lesson.title + " " : "") +
        (question.length < 40 && entries.length
          ? entries.at(-1)!.question + " "
          : "") +
        question;
      const words = toEnglish(topic.slice(0, 1500));
      const engine = settings.engine || namedEngine(words);
      const hits = search(
        words,
        engine,
        3,
        knownErrors(question).map((error) => "error:" + error.id),
      );
      const listed = options.confirmed
        ? "in"
        : classify(question, entries.length > 0);
      // A close match in the lessons also shows that it is about games.
      let scope = listed === "unclear" && hits.length ? "in" : listed;
      if (scope === "unclear" && canJudgeScope(running)) {
        if (await modelSaysGaming(question)) scope = "in";
        if (stopped.current) {
          countUse("stopped");
          return change({ state: "stopped" });
        }
      }
      if (scope !== "in") {
        const state = scope === "out" ? "refused" : "unclear";
        countUse(state);
        return change({ text: tr(refusal), state });
      }
      if (stopped.current) {
        countUse("stopped");
        return change({ state: "stopped" });
      }
      change({ hits });
      if (!running) {
        countUse(hits.length ? "lessons" : "missing");
        return change({
          state: "done",
          text: hits.length
            ? ""
            : tr("The built-in lessons don't cover this.") +
              " " +
              (localAi
                ? tr(
                    "Turn on the local AI for a wider answer, or try different words.",
                  )
                : tr(
                    "Try different words, or name the engine part you are using.",
                  )),
        });
      }
      if (!hits.length && !options.file && needsSource(running)) {
        countUse("missing");
        return change({
          state: "done",
          text: tr(
            "The built-in lessons and guides don't cover this, and the Ultra Lite model is too small to answer it safely alone. Try different words or a larger model.",
          ),
        });
      }
      // Small models add menus and code that do not exist. When a checked guide
      // answers the question, show it as written and offer the model after it.
      const top = hits[0]?.chunk;
      const guide =
        !options.file && (top?.kind === "guide" || top?.kind === "error")
          ? top
          : undefined;
      if (
        guide &&
        !options.explain &&
        settings.language === "English" &&
        !entries.some((entry) => entry.guide === guide)
      ) {
        countUse("lessons");
        return change({ state: "done", guide });
      }
      const context = status.data!.context ?? 2048;
      const history: Message[] = entries
        .filter((entry) => entry.ai && entry.state === "done")
        .slice(-4)
        .flatMap((entry) => [
          { role: "user", content: entry.question },
          { role: "assistant", content: entry.text },
        ]);
      const reply = Math.min(900, Math.floor(context / 3));
      const messages = buildMessages({
        shown: Boolean(guide),
        agent: agentById(options.agent ?? settings.agent),
        engine:
          assistantEngines.find(([key]) => key === engine && key)?.[1] ?? "",
        level: settings.level,
        language: settings.language,
        hits,
        file: options.file,
        history,
        question: lesson ? `(Lesson: ${lesson.title}) ${question}` : question,
        context,
        reply,
      });
      let text = "";
      change({ state: "writing", ai: true, guide });
      const answer = await chat(messages, reply, (piece) => {
        text += piece;
        change({ text });
      });
      if (answer.stopped) countUse("stopped");
      else countUse("model", running);
      change({
        text: answer.text || text,
        state: answer.stopped ? "stopped" : "done",
      });
    } catch (error) {
      countUse("error");
      change({
        state: "error",
        text: error instanceof Error ? error.message : String(error),
      });
      if (localAi) void status.refetch();
    } finally {
      setBusy(false);
    }
  }
  function stop() {
    stopped.current = true;
    if (localAi) void cancelAnswer().catch(() => undefined);
  }

  return (
    <>
      <Heading
        title={tr("AI Assistant")}
        subtitle={tr(
          "Help with game engines, code, design, art and publishing.",
        )}
      />
      <Tour id="assistant" />
      <div className="filters" role="group" aria-label={tr("Assistant tools")}>
        {tabs.map(([id, label]) => (
          <Button
            type="button"
            className="chip"
            key={id}
            aria-pressed={tab === id}
            onClick={() => setParams(id === "ask" ? {} : { tab: id })}
          >
            {tr(label)}
          </Button>
        ))}
      </div>
      {tab === "ideas" ? (
        <Ideas />
      ) : (
        <div className="ai-layout">
          <div className="stack">
            {tab === "fix" ? (
              <FixError
                ask={ask}
                busy={busy}
                running={Boolean(status.data?.running)}
                setBusy={setBusy}
                model={{
                  id: status.data?.running ?? null,
                  context: status.data?.context ?? 2048,
                  engine: settings.engine ? engineName(settings.engine) : "",
                }}
              />
            ) : null}
            <Conversation
              entries={entries}
              saving={saving}
              again={
                busy
                  ? undefined
                  : (entry, options) => {
                      setEntries((all) => all.filter((e) => e !== entry));
                      void ask(entry.question, {
                        confirmed: true,
                        personal: entry.personal,
                        ...options,
                      });
                    }
              }
            />
            {tab === "ask" && (
              <Ask
                ask={ask}
                stop={stop}
                busy={busy}
                empty={!entries.length}
                lesson={lesson?.title}
              />
            )}
            {tab === "fix" && busy && (
              <Button onClick={stop}>{tr("Stop")}</Button>
            )}
            {saveProblem && <Status error>{saveProblem}</Status>}
            {entries.length > 0 && !busy && (
              <div className="actions">
                <Button variant="quiet" onClick={newChat}>
                  {tr("Start a new chat")}
                </Button>
                <span className="small muted">
                  {saving
                    ? tr("This chat is saved on this device.")
                    : tr("Chats are cleared when you leave this page.")}
                </span>
              </div>
            )}
          </div>
          <aside className="stack" aria-label={tr("Assistant settings")}>
            <Choices />
            {isTauri() && (
              <SavedChats
                owner={account}
                current={chatId}
                busy={busy}
                open={async (id, saved) => {
                  const { find } = await loadKnowledge();
                  const opened = fromSaved(saved, find, next.current);
                  next.current += opened.length;
                  savedText.current = id + JSON.stringify(toSaved(opened));
                  setEntries(opened);
                  setChatId(id);
                  setSaveProblem("");
                  setParams({});
                }}
                removed={(ids) => {
                  if (ids.includes(chatId)) newChat();
                }}
              />
            )}
            <ModelPanel status={status} blocked={blockedModels} />
            {isTauri() && (
              <p className="small muted">
                {tr(
                  "This device keeps daily counts of questions for its admin. The counts never include what you ask.",
                )}
              </p>
            )}
          </aside>
        </div>
      )}
    </>
  );
}

function Choices() {
  const settings = useAssistantSettings();
  return (
    <Card className="stack">
      <h2>{tr("Your setup")}</h2>
      <label>
        {tr("Specialist")}
        <select
          value={settings.agent}
          onChange={(event) => settings.set({ agent: event.target.value })}
        >
          {agents.map((agent) => (
            <option key={agent.id} value={agent.id}>
              {tr(agent.name)}
            </option>
          ))}
        </select>
      </label>
      <label>
        {tr("Engine")}
        <select
          value={settings.engine}
          onChange={(event) => settings.set({ engine: event.target.value })}
        >
          {assistantEngines.map(([id, name]) => (
            <option key={id} value={id}>
              {tr(name)}
            </option>
          ))}
        </select>
      </label>
      {settings.engine && !documentedEngines.includes(settings.engine) && (
        <p className="small">
          {tr(
            "The app has no lessons for this engine yet, so check answers against its official manual.",
          )}
        </p>
      )}
      <label>
        {tr("Your level")}
        <select
          value={settings.level}
          onChange={(event) =>
            settings.set({ level: event.target.value as Level })
          }
        >
          {levels.map((level) => (
            <option key={level} value={level}>
              {tr(level)}
            </option>
          ))}
        </select>
      </label>
      {localAi && (
        <label>
          {tr("Answer language")}
          <select
            value={settings.language}
            onChange={(event) => settings.set({ language: event.target.value })}
          >
            {[
              msg("English"),
              msg("Arabic"),
              msg("Spanish"),
              msg("French"),
              msg("German"),
              msg("Turkish"),
            ].map((name) => (
              <option key={name} value={name}>
                {tr(name)}
              </option>
            ))}
          </select>
        </label>
      )}
    </Card>
  );
}

const engineName = (id: string) =>
  assistantEngines.find(([key]) => key && key === id)?.[1] ??
  { visual: tr("Our Visual Editor"), python: "Python" }[id] ??
  id;
const sourceName = ({ title, engine, version }: Hit["chunk"]) =>
  title +
  (engine
    ? ` (${[engineName(engine), version].filter(Boolean).join(" ")})`
    : "");

function Conversation({
  entries,
  saving,
  again,
}: {
  entries: Entry[];
  saving: boolean;
  /** Replaces an entry by asking the same question with other options. */
  again?: (
    entry: Entry,
    options: { confirmed?: boolean; explain?: boolean },
  ) => void;
}) {
  if (!entries.length) return null;
  return (
    <div className="stack" role="log" aria-label={tr("Conversation")}>
      {entries.map((entry) => (
        <article key={entry.id} className="card ai-entry">
          <h3 dir="auto">{entry.question}</h3>
          {entry.guide && (
            <div className="ai-guide">
              <strong dir="auto">
                {tr("Guide: {guide}", { guide: sourceName(entry.guide) })}
              </strong>
              <AnswerText text={entry.guide.text} />
            </div>
          )}
          {entry.guide && entry.text && <h4>{tr("More from the AI")}</h4>}
          {entry.state === "thinking" && (
            <p role="status">{tr("Looking it up…")}</p>
          )}
          {entry.state === "writing" && !entry.text && (
            <p role="status">{tr("Thinking…")}</p>
          )}
          {entry.state === "error" ? (
            <Status error>{entry.text}</Status>
          ) : (
            <div dir="auto">
              <AnswerText text={entry.text} />
            </div>
          )}
          {entry.state === "unclear" && again && (
            <div className="actions">
              <Button onClick={() => again(entry, { confirmed: true })}>
                {tr("It's about my game")}
              </Button>
            </div>
          )}
          {saving &&
            (entry.personal || !entry.keep) &&
            (entry.state === "done" || entry.state === "stopped") && (
              <p className="small muted">
                {entry.personal
                  ? tr(
                      "Not saved, because it used your file or error message, or an answer about them.",
                    )
                  : tr("Not saved, because you asked it before saving was on.")}
              </p>
            )}
          {entry.state === "stopped" && (
            <p className="small">{tr("Stopped.")}</p>
          )}
          {entry.guide && !entry.ai && again && (
            <div className="actions">
              <Button onClick={() => again(entry, { explain: true })}>
                {tr("Ask the AI too")}
              </Button>
            </div>
          )}
          {!entry.ai &&
            !entry.guide &&
            entry.state === "done" &&
            entry.hits.length > 0 && (
              <div className="stack">
                <p>{tr("The closest matches in the lessons and guides:")}</p>
                {entry.hits.map(({ chunk }) => (
                  <details key={chunk.id} open={chunk === entry.hits[0].chunk}>
                    <summary dir="auto">
                      {chunk.title}
                      {chunk.engine ? " · " + engineName(chunk.engine) : ""}
                    </summary>
                    <AnswerText text={chunk.text} />
                  </details>
                ))}
              </div>
            )}
          {entry.hits.length > 0 && entry.state !== "error" && (
            <div className="ai-sources">
              <strong>{tr("Lessons and guides used")}</strong>
              {entry.hits.map(({ chunk }, index) => (
                <span key={chunk.id}>
                  [{index + 1}]{" "}
                  {chunk.to ? (
                    <Link className="text-link" to={chunk.to}>
                      <bdi dir="auto">{sourceName(chunk)}</bdi>
                    </Link>
                  ) : (
                    <bdi dir="auto">{sourceName(chunk)}</bdi>
                  )}
                  {chunk.docs && (
                    <>
                      {" · "}
                      <button
                        type="button"
                        className="text-link ai-link"
                        onClick={() => void openExternal(chunk.docs!)}
                      >
                        {tr("official manual")}
                      </button>
                    </>
                  )}
                </span>
              ))}
            </div>
          )}
          {entry.ai && entry.state === "done" && (
            <p className="small">
              {entry.hits.length
                ? tr(
                    "Written by a small AI model. Test code in a copy of your project first.",
                  )
                : tr(
                    "No lesson covers this, so this answer comes from the AI model alone. Check it in the official manual.",
                  )}
            </p>
          )}
        </article>
      ))}
    </div>
  );
}

function Ask({
  ask,
  stop,
  busy,
  empty,
  lesson,
}: {
  ask: (
    q: string,
    o?: { file?: { name: string; text: string } },
  ) => Promise<void>;
  stop: () => void;
  busy: boolean;
  empty: boolean;
  lesson?: string;
}) {
  // A lesson or a video can prepare a question. It is not sent by itself.
  const [params] = useSearchParams();
  const [question, setQuestion] = useState(
    () => params.get("q")?.slice(0, 500) ?? "",
  );
  const [file, setFile] = useState<{ name: string; text: string }>();
  const [problem, setProblem] = useState("");
  const agent = agentById(useAssistantSettings((s) => s.agent));
  function send() {
    const text = question.trim();
    if (!text || busy) return;
    setQuestion("");
    void ask(text, { file });
  }
  return (
    <form
      className="card stack ai-ask"
      onSubmit={(event) => {
        event.preventDefault();
        send();
      }}
    >
      {language() === "ar" && (
        <p className="small">
          {tr(
            "The lessons are in English. If an Arabic question finds nothing, try English game terms.",
          )}
        </p>
      )}
      {lesson && (
        <p className="small">{tr("About this lesson: {lesson}", { lesson })}</p>
      )}
      <label>
        {tr("Your question")}
        <textarea
          rows={3}
          dir={question ? "auto" : undefined}
          maxLength={4000}
          value={question}
          placeholder={tr("For example: {example}", { example: agent.example })}
          onChange={(event) => setQuestion(event.target.value)}
          onKeyDown={(event) => {
            if (
              event.key === "Enter" &&
              !event.shiftKey &&
              !event.nativeEvent.isComposing
            ) {
              event.preventDefault();
              send();
            }
          }}
        />
      </label>
      {localAi && (
        <label className="small">
          {tr("Attach a script (the assistant only reads it)")}
          <input
            type="file"
            accept=".cs,.cpp,.h,.gd,.lua,.luau,.js,.ts,.py,.gml,.rs,.java,.kt,.swift,.glsl,.hlsl,.shader,.txt,.log,.json"
            onChange={(event) => {
              const picked = event.target.files?.[0];
              setProblem("");
              setFile(undefined);
              if (!picked) return;
              if (picked.size > maxFile)
                return setProblem(tr("Choose a file smaller than 200 KB."));
              void picked
                .text()
                .then((text) => setFile({ name: picked.name, text }));
            }}
          />
        </label>
      )}
      {problem && <Status error>{problem}</Status>}
      <div className="actions">
        {busy ? (
          <Button onClick={stop}>{tr("Stop")}</Button>
        ) : (
          <Button variant="primary" type="submit" disabled={!question.trim()}>
            {tr("Ask")}
          </Button>
        )}
        {empty && (
          <Button
            type="button"
            disabled={busy}
            onClick={() => void ask(agent.example)}
          >
            {tr("Try: {example}", { example: agent.example })}
          </Button>
        )}
      </div>
    </form>
  );
}

function FixError({
  ask,
  busy,
  running,
  setBusy,
  model,
}: {
  ask: (
    q: string,
    o?: {
      file?: { name: string; text: string };
      agent?: string;
      explain?: boolean;
      personal?: boolean;
    },
  ) => Promise<void>;
  busy: boolean;
  running: boolean;
  setBusy: (busy: boolean) => void;
  model: { id: string | null; context: number; engine: string };
}) {
  const [log, setLog] = useState("");
  const [code, setCode] = useState("");
  const [checked, setChecked] = useState<{ log: string; code: string }>();
  const errors = checked ? knownErrors(checked.log) : [];
  const places = checked ? findPlaces(checked.log) : [];
  const lines =
    checked?.code && places[0] ? excerpt(checked.code, places[0].line) : [];
  return (
    <>
      <Card className="stack ai-ask">
        <label>
          {tr("Paste the error message")}
          <textarea
            rows={5}
            className="ai-mono"
            maxLength={20000}
            value={log}
            placeholder="NullReferenceException: Object reference not set to an instance of an object&#10;Player.Update () (at Assets/Player.cs:12)"
            onChange={(event) => setLog(event.target.value)}
          />
        </label>
        <label>
          {tr("Paste the script it names (optional)")}
          <textarea
            rows={5}
            className="ai-mono"
            spellCheck={false}
            maxLength={200000}
            value={code}
            onChange={(event) => setCode(event.target.value)}
          />
        </label>
        <div className="actions">
          <Button
            variant="primary"
            disabled={!log.trim()}
            onClick={() => setChecked({ log, code })}
          >
            {tr("Find the problem")}
          </Button>
        </div>
      </Card>
      {checked && (
        <Card className="stack">
          <h2>{tr("What we found")}</h2>
          {places.length > 0 && (
            <p>
              {tr("Look here first:")}{" "}
              <strong dir="ltr">
                {places[0].file}:{places[0].line}
                {places[0].column ? ":" + places[0].column : ""}
              </strong>
              {places.length > 1 && (
                <>
                  <br />
                  {tr("Also named:")}{" "}
                  <span dir="ltr">
                    {places
                      .slice(1)
                      .map((p) => p.file + ":" + p.line)
                      .join(", ")}
                  </span>
                </>
              )}
            </p>
          )}
          {lines.length > 0 && (
            <pre
              className="ai-excerpt"
              tabIndex={0}
              aria-label={tr("Code around the error")}
            >
              {lines.map((line) => (
                <span
                  key={line.number}
                  className={
                    line.number === places[0].line ? "ai-line-hit" : ""
                  }
                >
                  {String(line.number).padStart(4)}{" "}
                  {line.number === places[0].line ? "▶ " : "  "}
                  {line.text + "\n"}
                </span>
              ))}
            </pre>
          )}
          {errors.map((error) => (
            <section key={error.id} className="stack" lang="en" dir="ltr">
              <h3>{error.title}</h3>
              <p>{error.cause}</p>
              <p>
                <strong>Fix: </strong>
                {error.fix}
              </p>
              <p>
                <strong>Simpler option: </strong>
                {error.simpler}
              </p>
            </section>
          ))}
          {!errors.length && (
            <p>
              {tr("This message is not in the offline error guide. {value}", {
                value: running
                  ? tr("Ask the AI to explain it.")
                  : places.length
                    ? tr("Start with the line above.")
                    : tr(
                        "Check that you pasted the first red error, including its file and line.",
                      ),
              })}
            </p>
          )}
          {running && (
            <div className="actions">
              <Button
                disabled={busy}
                onClick={() =>
                  void ask(
                    "Explain this game script error and the smallest fix. Show only the lines that change.\n" +
                      checked.log.slice(0, 1500),
                    {
                      agent: "debugging",
                      personal: true,
                      explain: true,
                      file: checked.code
                        ? {
                            name: places[0]?.file ?? "script",
                            // Send the part around the error when it's known.
                            text: places[0]
                              ? excerpt(checked.code, places[0].line, 25)
                                  .map((l) => l.number + ": " + l.text)
                                  .join("\n") || checked.code
                              : checked.code,
                          }
                        : undefined,
                    },
                  )
                }
              >
                {tr("Explain with AI")}
              </Button>
            </div>
          )}
        </Card>
      )}
      {localAi && (
        <ProjectFix
          problem={
            checked && { log: checked.log, place: places[0], help: errors[0] }
          }
          model={model}
          busy={busy}
          setBusy={setBusy}
        />
      )}
    </>
  );
}

function Ideas() {
  const [genre, setGenre] = useState("");
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 1e9));
  const idea = makeIdea(seed, genre);
  const rows = [
    [msg("Main rule"), idea.mechanic],
    [msg("Character"), idea.character],
    [msg("First level"), idea.level],
    [msg("Player's goal"), idea.goal],
    [msg("Test it first"), idea.firstTest],
  ];
  return (
    <Card className="stack ai-ideas">
      <label>
        {tr("Type of game")}
        <select
          value={genre}
          onChange={(event) => setGenre(event.target.value)}
        >
          <option value="">{tr("Surprise me")}</option>
          {ideaGenres.map((name) => (
            <option key={name} value={name}>
              {tr(name)}
            </option>
          ))}
        </select>
      </label>
      <div aria-live="polite" className="stack">
        <h2 dir="auto">{idea.name}</h2>
        <p>{idea.pitch}</p>
        <dl>
          {rows.map(([label, text]) => (
            <div key={label}>
              <dt>{tr(label)}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="actions">
        <Button
          variant="primary"
          onClick={() => setSeed(Math.floor(Math.random() * 1e9))}
        >
          {tr("New idea")}
        </Button>
        <Link
          className="button"
          to="/planner?tab=idea"
          onClick={() => startIdea(idea.pitch)}
        >
          {tr("Plan this game")}
        </Link>
      </div>
      <p className="small">
        {tr(
          "Names are suggestions only. Search the stores and trademark lists before you use one.",
        )}
      </p>
    </Card>
  );
}
