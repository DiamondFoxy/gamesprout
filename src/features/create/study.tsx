import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { msg, tr } from "../../i18n";
import { Card, Heading, Status } from "../../components/ui";
import { InstructionLines } from "./instructions";
import { useSession } from "../account/session";
import { countTesters, reportDocx, reportLines } from "./study-report";
import {
  downloadStudyFile,
  feedbackFields,
  loadStudyRecords,
  saveStudyRecords,
  scoreSus,
  studyLanguage,
  studyEvent,
  susItems,
  tasks,
  taskDirections,
  validStudyRecord,
  type StudyRecord,
  type StudyTask,
} from "./study-model";

const levels = [
  msg("New to game development"),
  msg("Some experience"),
  msg("Experienced"),
];
const scale = [1, 2, 3, 4, 5];

export function StudyPanel() {
  const [started, setStarted] = useState(false);
  const [tester, setTester] = useState("");
  const [experience, setExperience] = useState<string>(levels[0]);
  const [demo, setDemo] = useState(false);
  const [measurements, setMeasurements] = useState<StudyTask[]>([]);
  const [complete, setComplete] = useState(false);
  const [difficulty, setDifficulty] = useState(3);
  const [comment, setComment] = useState("");
  const [saved, setSaved] = useState<StudyRecord>();
  const [finished, setFinished] = useState(false);
  const [error, setError] = useState("");
  const clock = useRef({ start: 0, clicks: 0, seconds: 0, finished: false });
  const observed = useRef(new Set<string>());
  const platformer = useRef<string>();
  const usedShowMe = useRef(false);
  const step = measurements.length;
  useEffect(() => {
    if (!started || step >= tasks.length) return;
    clock.current = {
      start: performance.now(),
      clicks: 0,
      seconds: 0,
      finished: false,
    };
    observed.current.clear();
    const countClick = () => {
      if (!clock.current.finished) clock.current.clicks++;
    };
    const track = (event: Event) => {
      if (clock.current.finished) return;
      const { action, project } = (
        event as CustomEvent<{ action: string; project?: string }>
      ).detail;
      if (step === 0 && action === "create") platformer.current = project;
      if (step <= 2 && (!project || project !== platformer.current)) return;
      observed.current.add(action);
      const required = [
        ["create", "play"],
        ["jump"],
        ["coin", "wire"],
        ["diagnosis"],
        ["export"],
        ["pricing"],
      ][step];
      if (!required.every((item) => observed.current.has(item))) return;
      clock.current.seconds = Math.round(
        (performance.now() - clock.current.start) / 1000,
      );
      clock.current.finished = true;
      setComplete(true);
    };
    document.addEventListener("click", countClick, true);
    window.addEventListener(studyEvent, track);
    return () => {
      document.removeEventListener("click", countClick, true);
      window.removeEventListener(studyEvent, track);
    };
  }, [started, step]);

  const next = (success: boolean) => {
    setMeasurements((current) => [
      ...current,
      {
        seconds: clock.current.finished
          ? clock.current.seconds
          : Math.round((performance.now() - clock.current.start) / 1000),
        clicks: Math.max(
          0,
          clock.current.clicks - Number(!clock.current.finished),
        ),
        success,
        difficulty,
        comment,
        ...(!demo ? { usedShowMe: usedShowMe.current } : {}),
      },
    ]);
    setComplete(false);
    setDifficulty(3);
    setComment("");
    usedShowMe.current = false;
  };
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    if (demo) {
      setFinished(true);
      return;
    }
    const record: StudyRecord = {
      id: crypto.randomUUID(),
      demo: false,
      consent: true,
      language: studyLanguage(),
      tester,
      experience,
      tasks: measurements,
      sus: susItems.map((_, index) => Number(data.get("sus" + index))),
      nps: Number(data.get("nps")),
      feedback: feedbackFields.map((_, index) =>
        String(data.get("feedback" + index) ?? ""),
      ),
    };
    if (!validStudyRecord(record)) {
      setError(msg("Review the required questionnaire answers."));
      return;
    }
    try {
      saveStudyRecords([record]);
      setSaved(record);
      setFinished(true);
    } catch {
      setError(msg("The browser could not save your responses."));
    }
  };
  return (
    <Card className="stack study-panel">
      <h2>{tr("MVP user testing")}</h2>
      {!started ? (
        <form
          className="stack"
          onSubmit={(event) => {
            event.preventDefault();
            setStarted(true);
          }}
        >
          <p>
            {tr(
              "The project team can review the task measurements and answers you choose to share. Use a tester code and avoid personal details in comments.",
            )}
          </p>
          <label className="bar">
            <input type="checkbox" required /> {tr("I consent to take part.")}
          </label>
          <label>
            {tr("Tester code")}{" "}
            <input
              value={tester}
              onChange={(event) => setTester(event.target.value)}
              required
              pattern="[A-Za-z0-9_\-]{1,24}"
              maxLength={24}
            />
          </label>
          <label>
            {tr("Experience")}{" "}
            <select
              value={experience}
              onChange={(event) => setExperience(event.target.value)}
            >
              {levels.map((level) => (
                <option key={level} value={level}>
                  {tr(level)}
                </option>
              ))}
            </select>
          </label>
          <label className="bar">
            <input
              type="checkbox"
              checked={demo}
              onChange={(event) => setDemo(event.target.checked)}
            />{" "}
            {tr("Demo mode (excluded from reports)")}
          </label>
          <button className="button primary">{tr("Start testing")}</button>
        </form>
      ) : finished ? (
        <>
          <Status>
            {demo
              ? tr("Demo complete. No results were stored.")
              : tr("Your session is saved on this device.")}
          </Status>
          {saved && (
            <button
              className="button"
              onClick={() =>
                downloadStudyFile(
                  "tester-results.json",
                  JSON.stringify([saved], null, 2),
                  "application/json",
                )
              }
            >
              {tr("Send results (download JSON to share)")}
            </button>
          )}
        </>
      ) : step < tasks.length ? (
        <>
          <p>
            {demo && tr("Demo") + " · "}
            {tr("Task {number} of {count}", {
              number: step + 1,
              count: tasks.length,
            })}
          </p>
          <InstructionLines
            instruction={{
              what: tr(tasks[step]),
              where: tr(taskDirections[step][0]),
              target: taskDirections[step][1],
              route: step === 5 ? "/pro" : "/create",
            }}
            onHelp={() => {
              if (!demo) usedShowMe.current = true;
            }}
          />
          {step === 0 && <Link to="/create">{tr("Open Create")}</Link>}
          {step === 5 && <Link to="/pro">{tr("Open plan comparison")}</Link>}
          {complete && <Status>{tr("Task detected.")}</Status>}
          <label>
            {tr("Difficulty (1 easy, 5 hard)")}{" "}
            <select
              value={difficulty}
              onChange={(event) => setDifficulty(Number(event.target.value))}
            >
              {scale.map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>
          </label>
          <label>
            {tr("Comment")}{" "}
            <textarea
              value={comment}
              maxLength={2000}
              onChange={(event) => setComment(event.target.value)}
            />
          </label>
          <button className="button" onClick={() => next(complete)}>
            {complete ? tr("Next task") : tr("Continue without completing")}
          </button>
        </>
      ) : (
        <form className="stack" onSubmit={submit}>
          <h3>{tr("Final questionnaire")}</h3>
          <p>
            {tr(
              "For each statement, 1 means strongly disagree and 5 means strongly agree.",
            )}
          </p>
          {susItems.map((item, index) => (
            <label key={item}>
              {tr(item)}
              <select name={"sus" + index} required defaultValue="">
                <option value="">{tr("Choose")}</option>
                {scale.map((value) => (
                  <option key={value}>{value}</option>
                ))}
              </select>
            </label>
          ))}
          <label>
            {tr("How likely are you to recommend this app? (0–10)")}{" "}
            <input name="nps" type="number" min={0} max={10} required />
          </label>
          {feedbackFields.map((field, index) => (
            <label key={field}>
              {tr(field)}
              <textarea name={"feedback" + index} maxLength={2000} />
            </label>
          ))}
          <button className="button primary">{tr("Finish session")}</button>
        </form>
      )}
      {error && <Status error>{error}</Status>}
    </Card>
  );
}

const csvValue = (value: unknown) => {
  const text = String(value);
  return (
    '"' +
    (/^[\s]*[=+\-@]/.test(text) ? "'" : "") +
    text.replaceAll('"', '""') +
    '"'
  );
};

export function StudyResults() {
  const role = useSession((state) => state.user?.role);
  const [query, setQuery] = useSearchParams();
  const [records, setRecords] = useState(loadStudyRecords);
  const [message, setMessage] = useState("");
  if (role !== "admin")
    return (
      <Heading
        title={tr("User testing")}
        subtitle={tr("Administrator access required.")}
      />
    );
  return (
    <Card className="stack study-results">
      <Heading title={tr("User testing results")} />
      <button
        className="button"
        aria-pressed={query.get("demo") === "1"}
        onClick={() => setQuery(query.get("demo") === "1" ? {} : { demo: "1" })}
      >
        {query.get("demo") === "1"
          ? tr("Hide demo data")
          : tr("Show demo data")}
      </button>
      {query.get("demo") === "1" && (
        <section className="stack" aria-label={tr("Demo data")}>
          <h3>{tr("Demo data")}</h3>
          <p>
            {tr(
              "Illustrative dashboard preview. Excluded from exports, reports and participant counts.",
            )}
          </p>
          <table>
            <thead>
              <tr>
                <th scope="col">{tr("Example metric")}</th>
                <th scope="col">{tr("Sample display")}</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">{tr("Task completion")}</th>
                <td>{tr("{done} of {count}", { done: 4, count: 6 })}</td>
              </tr>
              <tr>
                <th scope="row">{tr("Usability score")}</th>
                <td>
                  <bdi dir="ltr">75 / 100</bdi>
                </td>
              </tr>
            </tbody>
          </table>
        </section>
      )}
      <p>
        {tr(
          "{count} consented sessions. A report needs five distinct tester codes.",
          { count: records.length },
        )}
      </p>
      <div className="studio-tools">
        <button
          className="button"
          disabled={countTesters(records) < 5}
          onClick={() =>
            downloadStudyFile(
              "MVP_User_Testing_Report.md",
              reportLines(records).join("\n"),
              "text/markdown",
            )
          }
        >
          {tr("Download report (Markdown)")}
        </button>
        <button
          className="button"
          disabled={countTesters(records) < 5}
          onClick={() =>
            downloadStudyFile(
              "MVP_User_Testing_Report.docx",
              new Uint8Array(reportDocx(reportLines(records))),
              "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            )
          }
        >
          {tr("Download report (Word)")}
        </button>
      </div>
      <ul>
        {records.map((record) => (
          <li key={record.id}>
            <bdi dir="ltr">{record.tester}</bdi> ·{" "}
            <bdi dir="ltr">SUS {scoreSus(record.sus)}</bdi> ·{" "}
            {tr("{done}/{count} tasks", {
              done: record.tasks.filter((task) => task.success).length,
              count: tasks.length,
            })}
          </li>
        ))}
      </ul>
      <button
        className="button"
        onClick={() =>
          downloadStudyFile(
            "tester-results.json",
            JSON.stringify(records, null, 2),
            "application/json",
          )
        }
      >
        {tr("Export JSON")}
      </button>
      <button
        className="button"
        onClick={() => {
          const rows = [
            [
              "Tester",
              "Experience",
              "Task",
              "Seconds",
              "Clicks",
              "Success",
              "Difficulty",
              "Comment",
              "SUS",
              "NPS rating",
              ...feedbackFields,
              "Language",
            ],
            ...records.flatMap((record) =>
              record.tasks.map((task, index) => [
                record.tester,
                record.experience,
                index + 1,
                task.seconds,
                task.clicks,
                task.success,
                task.difficulty,
                task.comment,
                scoreSus(record.sus),
                record.nps,
                ...record.feedback,
                record.language ?? "en",
              ]),
            ),
          ];
          downloadStudyFile(
            "tester-results.csv",
            rows.map((row) => row.map(csvValue).join(",")).join("\r\n"),
            "text/csv",
          );
        }}
      >
        {tr("Export CSV")}
      </button>
      <label>
        {tr("Import results")}{" "}
        <input
          type="file"
          accept=".json,application/json"
          onChange={async (event) => {
            const file = event.target.files?.[0];
            if (!file) return;
            try {
              if (file.size > 2_000_000) throw new Error();
              const data: unknown = JSON.parse(await file.text());
              if (
                !Array.isArray(data) ||
                !data.length ||
                !data.every(validStudyRecord)
              )
                throw new Error();
              setRecords(saveStudyRecords(data));
              setMessage(msg("Imported consented sessions."));
            } catch {
              setMessage(
                msg(
                  "Choose a valid JSON export of consented sessions under 2 MB.",
                ),
              );
            }
            event.target.value = "";
          }}
        />
      </label>
      {message && <Status>{message}</Status>}
    </Card>
  );
}
