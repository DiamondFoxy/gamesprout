import { useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { locale, msg, tr } from "../../i18n";
import { Button, Card, Status } from "../../components/ui";
import { authNotice } from "../account/session";
import {
  assistantModels,
  assistantRules,
  usageTotals,
  type AssistantRules,
  type UsageRow,
} from "../ai/settings";
import { useInlineEditor } from "./inline";

export function AssistantAdmin() {
  return (
    <>
      <Rules />
      <Usage />
    </>
  );
}

function Rules() {
  const editor = useInlineEditor()!;
  const saved = editor.content.assistant ?? {};
  const rules = assistantRules(saved);
  const [problem, setProblem] = useState("");
  function save(next: Partial<AssistantRules>) {
    setProblem("");
    void editor
      .replace({
        ...editor.content,
        assistant: { ...saved, ...rules, ...next },
      })
      .then(() => authNotice(msg("Draft saved. Use Save Changes to publish.")))
      .catch((error) => setProblem(error.message));
  }
  return (
    <Card className="stack">
      <h2>{tr("AI Assistant")}</h2>
      <p>
        {tr(
          "These settings are for everyone who uses this device, admins too. They keep working without an internet connection.",
        )}
      </p>
      <label className="bar">
        <input
          type="checkbox"
          checked={rules.enabled}
          onChange={() => save({ enabled: !rules.enabled })}
        />
        {tr("Turn on the AI Assistant")}
      </label>
      <fieldset className="stack ai-usage-models" disabled={!rules.enabled}>
        <legend>{tr("AI models learners can download and use")}</legend>
        {assistantModels.map(({ id, name, profile }) => (
          <label className="bar" key={id}>
            <input
              type="checkbox"
              checked={!rules.blockedModels.includes(id)}
              onChange={() =>
                save({
                  blockedModels: rules.blockedModels.includes(id)
                    ? rules.blockedModels.filter((other) => other !== id)
                    : [...rules.blockedModels, id],
                })
              }
            />
            <span>
              {tr(profile)} · <bdi dir="ltr">{name}</bdi>
            </span>
          </label>
        ))}
      </fieldset>
      <p className="small">
        {tr(
          "Without a model, the assistant still searches the lessons and guides. Turning off a model does not delete files that are already downloaded.",
        )}
      </p>
      {problem && <Status error>{problem}</Status>}
    </Card>
  );
}

const columns = [
  ["questions", msg("Questions")],
  ["lessons", msg("Answered from lessons")],
  ["ai", msg("Answered by an AI model")],
  ["missing", msg("Not covered")],
  ["refused", msg("Refused")],
  ["other", msg("Stopped or unclear")],
  ["error", msg("Errors")],
] as const;

function Usage() {
  const client = useQueryClient();
  const [problem, setProblem] = useState("");
  const query = useQuery({
    queryKey: ["ai-usage"],
    networkMode: "always",
    staleTime: 0,
    queryFn: () => invoke<UsageRow[]>("ai_usage", { action: "read" }),
  });
  const rows = query.data ?? [];
  const total = usageTotals(rows);
  const days = [...new Set(rows.map((row) => row.day))];
  const number = (value: number) => value.toLocaleString(locale());
  const perModel = assistantModels.map(({ id, profile }) => ({
    id,
    label: tr(profile),
    count: rows
      .filter((row) => row.kind === id)
      .reduce((sum, row) => sum + row.count, 0),
  }));
  function clear() {
    if (
      !window.confirm(
        tr("Delete all usage counts on this device? This cannot be undone."),
      )
    )
      return;
    setProblem("");
    void invoke("ai_usage", { action: "clear" })
      .then(() => {
        void client.invalidateQueries({ queryKey: ["ai-usage"] });
        void client.invalidateQueries({ queryKey: ["admin-audit"] });
      })
      .catch((error) => setProblem(String(error?.message ?? error)));
  }
  return (
    <Card className="stack">
      <h2>{tr("Usage on this device")}</h2>
      <p>
        {tr(
          "Numbers only, for the last 90 days. The counts never include what was asked, the answers, files, or who asked. Asking again counts as a new question.",
        )}
      </p>
      {query.isError ? (
        <Status error>{String(query.error.message ?? query.error)}</Status>
      ) : query.isPending ? (
        <Status>{tr("Loading…")}</Status>
      ) : !rows.length ? (
        <p className="muted">{tr("No questions counted yet.")}</p>
      ) : (
        <>
          <div
            className="admin-scroll"
            tabIndex={0}
            role="region"
            aria-label={tr("Questions per day")}
          >
            <table className="admin-table ai-usage">
              <thead>
                <tr>
                  <th scope="col">{tr("Day")}</th>
                  {columns.map(([key, label]) => (
                    <th scope="col" key={key}>
                      {tr(label)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">{tr("All days")}</th>
                  {columns.map(([key]) => (
                    <td key={key}>
                      <strong>{number(total[key])}</strong>
                    </td>
                  ))}
                </tr>
                {days.map((day) => {
                  const count = usageTotals(
                    rows.filter((row) => row.day === day),
                  );
                  return (
                    <tr key={day}>
                      <th scope="row">
                        {new Date(day + "T00:00:00Z").toLocaleDateString(
                          locale(),
                          { day: "numeric", month: "short", timeZone: "UTC" },
                        )}
                      </th>
                      {columns.map(([key]) => (
                        <td key={key}>{number(count[key])}</td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <h3>{tr("Answers per model")}</h3>
          {perModel.map(({ id, label, count }) => (
            <div key={id} className="admin-chart-line">
              <span>{label}</span>
              <meter
                min={0}
                max={Math.max(1, total.ai)}
                value={count}
                aria-label={label}
              />
              <strong>{number(count)}</strong>
            </div>
          ))}
          <div className="actions">
            <Button onClick={clear}>{tr("Clear counts")}</Button>
          </div>
        </>
      )}
      {problem && <Status error>{problem}</Status>}
    </Card>
  );
}
