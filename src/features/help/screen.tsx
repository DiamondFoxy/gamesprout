import { msg, tr } from "../../i18n";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CircleHelp } from "lucide-react";
import { Button, Card, Heading, Status } from "../../components/ui";
import { appConfig } from "../../app.config";
import { deviceStorage } from "../../lib/device-storage";
import { resizePhoto } from "../admin/local-data";
import { openExternal } from "../pro/platform";
import { articles, destinations } from "./articles";
import {
  compose,
  createTicket,
  diagnosticText,
  handoff,
  listTickets,
  nativeSupport,
  safeWebsite,
  useSupportConfig,
  validEmail,
  type DeviceInfo,
  type Ticket,
} from "./service";
import { useTour } from "./tour";
import { replayGuide } from "./first-guide";

export function HelpLink({ article }: { article: string }) {
  return (
    <Link
      className="button quiet"
      aria-label={tr("Help with this screen")}
      to={"/help/faq?article=" + encodeURIComponent(article)}
    >
      <CircleHelp size={18} aria-hidden />
    </Link>
  );
}
export function Diagnostics() {
  const query = useQuery({
    queryKey: ["device-diagnostics"],
    networkMode: "always",
    retry: false,
    queryFn: () =>
      nativeSupport<{
        details: DeviceInfo;
        path: string;
        method: string;
        databaseOk: boolean;
      }>("diagnostics"),
  });
  return (
    <Card className="stack">
      <h2>{tr("Diagnostics")}</h2>
      {query.data ? (
        <dl>
          <dt>{tr("Data folder")}</dt>
          <dd className="help-break">{query.data.path}</dd>
          <dt>{tr("Session storage")}</dt>
          <dd>{tr(query.data.method)}</dd>
          <dt>{tr("Database")}</dt>
          <dd>{query.data.databaseOk ? tr("OK") : tr("Needs attention")}</dd>
          <dt>{tr("App version")}</dt>
          <dd>{query.data.details.version}</dd>
          <dt>{tr("Operating system")}</dt>
          <dd>{query.data.details.os}</dd>
        </dl>
      ) : (
        <p>
          {query.isPending
            ? tr("Checking the device…")
            : tr("Native diagnostics are available in the installed app.")}
        </p>
      )}
      <Button onClick={() => void query.refetch()}>
        {tr("Refresh diagnostics")}
      </Button>
    </Card>
  );
}
const checklist = [
  [msg("Choose a beginner path"), "/paths"],
  [
    msg("Open a lesson and try a knowledge check"),
    "/lesson/unity-2d-starter-path-1",
  ],
  [msg("Look up a term"), "/glossary"],
  [msg("Run a Code Lab exercise"), "/code-lab?track=web"],
  [msg("Check your rewards"), "/rewards"],
] as const;
function GettingStarted() {
  const start = useTour((state) => state.set);
  const [completed, setCompleted] = useState<number[]>([]);
  useEffect(() => {
    let active = true;
    void Promise.resolve(deviceStorage.getItem("help-checklist"))
      .then((value) => {
        if (active && value) setCompleted(JSON.parse(value) as number[]);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);
  function toggle(index: number) {
    const next = completed.includes(index)
      ? completed.filter((item) => item !== index)
      : [...completed, index];
    setCompleted(next);
    void deviceStorage.setItem("help-checklist", JSON.stringify(next));
  }
  return (
    <Card className="stack">
      <h2>{tr("First 10 minutes")}</h2>
      <div className="bar">
        <Button variant="primary" onClick={() => start(0)}>
          {tr("Start guided tour")}
        </Button>
        <Button onClick={replayGuide}>{tr("Replay the guide")}</Button>
        <span>
          {tr("{count} of {total} complete", {
            count: completed.length,
            total: checklist.length,
          })}
        </span>
      </div>
      {checklist.map(([label, to], i) => (
        <div className="bar" key={label}>
          <input
            aria-label={tr("{task} completed", { task: tr(label) })}
            checked={completed.includes(i)}
            type="checkbox"
            onChange={() => toggle(i)}
          />
          <Link to={to}>{tr(label)}</Link>
        </div>
      ))}
    </Card>
  );
}
function FAQ() {
  const [params] = useSearchParams();
  const id = params.get("article");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const available = useSupportConfig().data?.articles ?? articles;
  const categories = [...new Set(available.map((article) => article.category))];
  const selected = available.find((article) => article.id === id);
  const filtered = available.filter(
    (article) =>
      (!category || article.category === category) &&
      [article.title, article.body, article.category]
        // Arabic readers can also search with the English words.
        .flatMap((text) => [text, tr(text)])
        .join(" ")
        .toLowerCase()
        .includes(search.trim().toLowerCase()),
  );
  return (
    <div className="stack">
      {selected && (
        <Card>
          <p>{tr(selected.category)}</p>
          <h2>{tr(selected.title)}</h2>
          <p>{tr(selected.body)}</p>
        </Card>
      )}
      <Card className="stack">
        <label className="field">
          {tr("Search help articles")}
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </label>
        <label className="field">
          {tr("Category")}
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          >
            <option value="">{tr("All categories")}</option>
            {categories.map((group) => (
              <option key={group} value={group}>
                {tr(group)}
              </option>
            ))}
          </select>
        </label>
        {filtered.length === 0 ? (
          <Status>{tr("No articles match your search.")}</Status>
        ) : (
          filtered.map((article) => (
            <details key={article.id}>
              <summary>{tr(article.title)}</summary>
              <p>{tr(article.body)}</p>
            </details>
          ))
        )}
      </Card>
    </div>
  );
}
function Shortcuts() {
  return (
    <Card className="stack">
      <h2>{tr("Keyboard shortcuts")}</h2>
      <dl>
        <dt>
          <kbd>F1</kbd>
        </dt>
        <dd>{tr("Open Help & Support.")}</dd>
        <dt>
          <kbd>Tab</kbd> / <kbd>Shift</kbd> + <kbd>Tab</kbd>
        </dt>
        <dd>{tr("Move between controls.")}</dd>
        <dt>
          <kbd>↑</kbd> / <kbd>↓</kbd>
        </dt>
        <dd>{tr("Move between links in an open sidebar menu.")}</dd>
        <dt>
          <kbd>Enter</kbd>
        </dt>
        <dd>{tr("Follow a focused link or activate a button.")}</dd>
        <dt>
          <kbd>Esc</kbd>
        </dt>
        <dd>{tr("Close a sidebar flyout or exit the guided tour.")}</dd>
        <dt>
          <kbd>Ctrl</kbd> + <kbd>F</kbd>
        </dt>
        <dd>{tr("Find text inside the focused Code Lab editor.")}</dd>
        <dt>
          <kbd>Ctrl</kbd> + <kbd>Z</kbd>
        </dt>
        <dd>{tr("Undo an edit in the focused Code Lab editor.")}</dd>
        <dt>
          <kbd>Tab</kbd> {tr("then")} <kbd>Enter</kbd>
        </dt>
        <dd>{tr("At the start of a page, activate Skip to content.")}</dd>
      </dl>
    </Card>
  );
}
function TicketForm({ bug }: { bug: boolean }) {
  const cache = useQueryClient();
  const config = useSupportConfig().data ?? {};
  const [params] = useSearchParams();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const task = bug ? params.get("task")?.slice(0, 120) : undefined;
  const [topic, setTopic] = useState(
    task ? tr("Mistake in learning content") : bug ? tr("Bug report") : "",
  );
  const [message, setMessage] = useState(task ? "Task: " + task + "\n\n" : "");
  const [image, setImage] = useState("");
  const [diagnostics, setDiagnostics] = useState<string>();
  const [notice, setNotice] = useState("");
  const [problem, setProblem] = useState(false);
  const [busy, setBusy] = useState(false);
  const [activeTicket, setActiveTicket] = useState<Ticket>();
  const current = useRef(0);
  const tickets = useQuery({
    queryKey: ["support-mine"],
    queryFn: () => listTickets(),
    networkMode: "always",
  });
  useEffect(() => {
    if (!bug) return;
    let mounted = true;
    void diagnosticText(appConfig.version).then(
      (text) => {
        if (mounted) setDiagnostics(text);
      },
      () => {
        if (mounted) setDiagnostics("App version: " + appConfig.version);
      },
    );
    return () => {
      mounted = false;
    };
  }, [bug]);
  async function save(event: FormEvent) {
    event.preventDefault();
    setProblem(false);
    setNotice("");
    if (
      !name.trim() ||
      !validEmail(email.trim()) ||
      !topic.trim() ||
      !message.trim()
    ) {
      setProblem(true);
      setNotice(tr("Enter a name, valid email address, topic, and message."));
      return;
    }
    setBusy(true);
    try {
      const ticket = await createTicket({
        name: name.trim(),
        email: email.trim(),
        topic: topic.trim(),
        message: message.trim(),
        screenshot: image || undefined,
        diagnostics: bug ? diagnostics : undefined,
      });
      setActiveTicket(ticket);
      setMessage("");
      setImage("");
      await cache.invalidateQueries({ queryKey: ["support-mine"] });
      setNotice(tr("Your ticket was saved on this device."));
    } catch (error) {
      setProblem(true);
      setNotice(error instanceof Error ? error.message : String(error));
    } finally {
      setBusy(false);
    }
  }
  async function run(work: () => Promise<void>) {
    setProblem(false);
    setNotice("");
    try {
      await work();
    } catch (error) {
      setProblem(true);
      setNotice(error instanceof Error ? error.message : String(error));
    }
  }
  async function send(kind: "email" | "web") {
    if (!activeTicket) return;
    const website = safeWebsite(config.website);
    const mail = config.email?.trim() ?? "";
    const url =
      kind === "web"
        ? website
        : validEmail(mail)
          ? "mailto:" +
            mail +
            "?subject=" +
            encodeURIComponent(
              activeTicket.id + " · " + activeTicket.payload.topic,
            ) +
            "&body=" +
            encodeURIComponent(compose(activeTicket))
          : "";
    if (!url)
      throw Error(
        tr("A local administrator can configure that support channel."),
      );
    await openExternal(url);
    await handoff(activeTicket.id);
    setActiveTicket({ ...activeTicket, status: "Opened support channel" });
    await cache.invalidateQueries({ queryKey: ["support-mine"] });
    setNotice(
      tr("Support channel opened. Submit the message there to send it."),
    );
  }
  const community = safeWebsite(config.community);
  return (
    <div className="stack">
      <Card className="stack">
        <form className="stack" onSubmit={(event) => void save(event)}>
          <div className="split">
            <label className="field">
              {tr("Name")}
              <input
                required
                maxLength={120}
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
            </label>
            <label className="field">
              {tr("Email")}
              <input
                required
                type="email"
                maxLength={200}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </label>
          </div>
          <label className="field">
            {tr("Topic")}
            <input
              required
              maxLength={140}
              value={topic}
              onChange={(event) => setTopic(event.target.value)}
            />
          </label>
          <label className="field">
            {bug ? tr("Describe the problem") : tr("Message")}
            <textarea
              required
              maxLength={5000}
              rows={5}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
            />
          </label>
          <label className="field">
            {tr("Screenshot (optional)")}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(event) => {
                const file = event.target.files?.[0];
                const selection = ++current.current;
                if (file)
                  void run(async () => {
                    const preview = await resizePhoto(file, "1200×900");
                    if (selection === current.current) setImage(preview);
                  });
              }}
            />
          </label>
          {image && (
            <div className="stack">
              <img
                className="help-image"
                src={image}
                alt={tr("Screenshot preview")}
              />
              <Button
                type="button"
                onClick={() => {
                  current.current++;
                  setImage("");
                }}
              >
                {tr("Remove screenshot")}
              </Button>
            </div>
          )}
          {bug && (
            <label className="field">
              {tr("Review the device details that will be included")}
              <textarea
                readOnly
                rows={6}
                lang={diagnostics ? "en" : undefined}
                dir={diagnostics ? "ltr" : undefined}
                value={diagnostics ?? tr("Collecting device details…")}
              />
            </label>
          )}
          <Button
            variant="primary"
            disabled={busy || (bug && diagnostics === undefined)}
          >
            {tr("Save ticket")}
          </Button>
        </form>
        {notice && <Status error={problem}>{notice}</Status>}
      </Card>
      {activeTicket && (
        <Card className="stack">
          <h2>{tr("Ticket {id}", { id: activeTicket.id })}</h2>
          <p>{tr("Status · {status}", { status: tr(activeTicket.status) })}</p>
          <label className="field">
            {tr("Review message")}
            <textarea
              readOnly
              dir="auto"
              rows={7}
              value={compose(activeTicket)}
            />
          </label>
          {activeTicket.payload.screenshot && (
            <a
              href={activeTicket.payload.screenshot}
              download="support-screenshot.webp"
            >
              {tr("Save screenshot to attach")}
            </a>
          )}
          <div className="actions">
            <Button
              onClick={() =>
                void run(async () => {
                  await navigator.clipboard.writeText(compose(activeTicket));
                  setNotice(tr("Message copied."));
                })
              }
            >
              {tr("Copy message")}
            </Button>
            {validEmail(config.email ?? "") && (
              <Button onClick={() => void run(() => send("email"))}>
                {tr("Open email app")}
              </Button>
            )}
            {safeWebsite(config.website) && (
              <Button onClick={() => void run(() => send("web"))}>
                {tr("Open support website")}
              </Button>
            )}
          </div>
          {!validEmail(config.email ?? "") && !safeWebsite(config.website) && (
            <p>
              {tr(
                "Copy the message to share it. A local administrator can configure an email or website.",
              )}
            </p>
          )}
          {notice && <Status error={problem}>{notice}</Status>}
        </Card>
      )}
      {community && (
        <Card>
          <Button onClick={() => void run(() => openExternal(community))}>
            {tr("Open community")}
          </Button>
        </Card>
      )}
      {Boolean(tickets.data?.length) && (
        <Card className="stack">
          <h2>{tr("Saved tickets")}</h2>
          {tickets.data?.map((ticket) => (
            <div key={ticket.id} className="row">
              <Button variant="quiet" onClick={() => setActiveTicket(ticket)}>
                {ticket.payload.topic} · {ticket.id}
              </Button>
              <span>{tr(ticket.status)}</span>
              {ticket.answer && <p>{ticket.answer}</p>}
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}
export function HelpScreen() {
  const path = useLocation().pathname;
  const title =
    destinations.find(([, url]) => url === path)?.[0] ?? "Getting Started";
  return (
    <div className="stack help-page">
      <Heading title={tr("Help & Support")} subtitle={tr(title)} />
      <nav className="bar help-nav" aria-label={tr("Help topics")}>
        {destinations.map(([label, to]) => (
          <Link
            key={to}
            className={"button " + (path === to ? "primary" : "")}
            aria-current={path === to ? "page" : undefined}
            to={to}
          >
            {tr(label)}
          </Link>
        ))}
      </nav>
      {path === "/help/faq" ? (
        <FAQ />
      ) : path === "/help/contact" ? (
        <TicketForm key="contact" bug={false} />
      ) : path === "/help/bug" ? (
        <TicketForm key="bug" bug />
      ) : path === "/help/shortcuts" ? (
        <Shortcuts />
      ) : path === "/help/about" ? (
        <Diagnostics />
      ) : (
        <GettingStarted />
      )}
    </div>
  );
}
