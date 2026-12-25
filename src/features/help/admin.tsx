import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { msg, tr } from "../../i18n";
import { Button, Card, Status } from "../../components/ui";
import { articles } from "./articles";
import {
  listTickets,
  nativeSupport,
  safeWebsite,
  useSupportConfig,
  validEmail,
  type SupportConfig,
} from "./service";

export function SupportAdmin() {
  const cache = useQueryClient();
  const config = useSupportConfig();
  const tickets = useQuery({
    queryKey: ["support-admin"],
    queryFn: () => listTickets(true),
    networkMode: "always",
  });
  const [fields, setFields] = useState<SupportConfig>();
  const [faq, setFaq] = useState<string>();
  const [active, setActive] = useState("");
  const [answer, setAnswer] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState(false);
  const original = config.data ?? {};
  const draft = { ...original, ...fields };
  const update = (patch: SupportConfig) => setFields({ ...fields, ...patch });
  async function run(work: () => Promise<void>) {
    setError(false);
    try {
      await work();
    } catch (error) {
      setError(true);
      setNotice(error instanceof Error ? error.message : String(error));
    }
  }
  async function save() {
    if (draft.email && !validEmail(draft.email))
      throw Error(msg("Enter a valid support email address."));
    if (
      (draft.website && !safeWebsite(draft.website)) ||
      (draft.community && !safeWebsite(draft.community))
    )
      throw Error(
        msg("Enter HTTPS links for the support website and community."),
      );
    let rows: unknown = draft.articles ?? articles;
    if (faq !== undefined)
      try {
        rows = JSON.parse(faq);
      } catch {
        throw Error(
          msg("The FAQ articles are not valid JSON. Check commas and quotes."),
        );
      }
    if (
      !Array.isArray(rows) ||
      rows.length > 200 ||
      !rows.every(
        (row) =>
          row &&
          typeof row.id === "string" &&
          /^[a-z0-9-]{1,80}$/.test(row.id) &&
          ["category", "title", "body"].every(
            (key) =>
              typeof row[key] === "string" &&
              row[key].trim() &&
              row[key].length <= 4000,
          ),
      ) ||
      new Set(rows.map((row) => row.id)).size !== rows.length
    )
      throw Error(
        msg("Every FAQ entry needs a unique ID, category, title, and body."),
      );
    await nativeSupport("configure", { ...draft, articles: rows });
    setFields(undefined);
    setFaq(undefined);
    await cache.invalidateQueries({ queryKey: ["support-config"] });
    setNotice(msg("Support settings saved."));
  }
  async function reply(resolved: boolean) {
    await nativeSupport("answer", { id: active, answer, resolved });
    setNotice(
      resolved
        ? msg("Ticket resolved on this device.")
        : msg("Reply saved on this device."),
    );
    await Promise.all([
      cache.invalidateQueries({ queryKey: ["support-admin"] }),
      cache.invalidateQueries({ queryKey: ["support-mine"] }),
    ]);
  }
  return (
    <Card className="stack">
      <h2>{tr("Support")}</h2>
      <div className="split">
        <label className="field">
          {tr("Support email")}
          <input
            type="email"
            value={draft.email ?? ""}
            onChange={(event) => update({ email: event.target.value.trim() })}
          />
        </label>
        <label className="field">
          {tr("Support website")}
          <input
            type="url"
            value={draft.website ?? ""}
            onChange={(event) => update({ website: event.target.value.trim() })}
          />
        </label>
        <label className="field">
          {tr("Discord or community link")}
          <input
            type="url"
            value={draft.community ?? ""}
            onChange={(event) =>
              update({ community: event.target.value.trim() })
            }
          />
        </label>
      </div>
      <details>
        <summary>{tr("Edit FAQ articles")}</summary>
        <label className="field">
          {tr("Article records (JSON)")}
          <textarea
            rows={12}
            dir="ltr"
            spellCheck={false}
            value={faq ?? JSON.stringify(draft.articles ?? articles, null, 2)}
            onChange={(event) => setFaq(event.target.value)}
          />
        </label>
      </details>
      <Button variant="primary" onClick={() => void run(save)}>
        {tr("Save support settings")}
      </Button>
      <h3>{tr("Local tickets")}</h3>
      {tickets.error && <Status error>{tickets.error.message}</Status>}
      {!tickets.data?.length && <p>{tr("No tickets on this device.")}</p>}
      {tickets.data?.map((ticket) => (
        <details key={ticket.id}>
          <summary>
            <bdi dir="auto">{ticket.payload.topic}</bdi> · {tr(ticket.status)}
          </summary>
          <p>
            <bdi dir="ltr">{ticket.id}</bdi> ·{" "}
            <bdi dir="auto">{ticket.payload.name}</bdi> ·{" "}
            <bdi dir="ltr">{ticket.payload.email}</bdi>
          </p>
          <p className="help-break" dir="auto">
            {ticket.payload.message}
          </p>
          {ticket.payload.diagnostics && (
            <pre className="help-break" dir="ltr">
              {ticket.payload.diagnostics}
            </pre>
          )}
          {ticket.payload.screenshot && (
            <img
              className="help-image"
              alt={tr("Ticket screenshot")}
              src={ticket.payload.screenshot}
            />
          )}
          {ticket.answer && (
            <p>
              {tr("Reply")} · <bdi dir="auto">{ticket.answer}</bdi>
            </p>
          )}
          <Button
            onClick={() => {
              setActive(ticket.id);
              setAnswer(ticket.answer);
            }}
          >
            {tr("Answer ticket")}
          </Button>
          {active === ticket.id && (
            <>
              <label className="field">
                {tr("Reply")}
                <textarea
                  rows={3}
                  maxLength={5000}
                  value={answer}
                  onChange={(event) => setAnswer(event.target.value)}
                />
              </label>
              <div className="actions">
                <Button
                  disabled={!answer.trim()}
                  onClick={() => void run(() => reply(false))}
                >
                  {tr("Save reply")}
                </Button>
                <Button onClick={() => void run(() => reply(true))}>
                  {tr("Mark resolved")}
                </Button>
              </div>
            </>
          )}
        </details>
      ))}
      {notice && <Status error={error}>{notice}</Status>}
    </Card>
  );
}
