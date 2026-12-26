import { useEffect, useRef, useState } from "react";
import { Button, Card, Status } from "../../components/ui";
import { locale, msg, tr } from "../../i18n";
import { flushDeviceStorage } from "../../lib/device-storage";
import { useSession } from "../account/session";
import { saveExport } from "../admin/local-data";
import {
  checkName,
  freeName,
  longestName,
  mostWork,
  readWorkFile,
  useSavedWork,
  workFile,
  type Draft,
  type Lab,
  type Work,
} from "./saved-work";

type Props<T> = {
  lab: Lab;
  /** The setup that is on the screen now. */
  current: T;
  start: T;
  /** Checks saved data. Gives nothing when the lab cannot use it. */
  read: (data: unknown) => T | undefined;
  open: (value: T) => void;
};
/** Another account gets a new card, so nothing of the last one stays open. */
export function SavedWork<T>(props: Props<T>) {
  const id = useSession((state) => state.user?.id);
  return <SavedList key={id ?? "guest"} {...props} owner={id} />;
}

function SavedList<T>({
  lab,
  current,
  start,
  read,
  open,
  owner,
}: Props<T> & { owner?: string }) {
  const guest = !owner;
  const list = useSavedWork((state) => state[lab]);
  const ready = useSavedWork((state) => state.ready);
  const put = useSavedWork((state) => state.put);
  const [name, setName] = useState("");
  const [naming, setNaming] = useState<{ id: string; name: string }>();
  /** The work that is open, and how it looked when it was saved. */
  const [opened, setOpened] = useState<{ id: string; as: string }>();
  const [note, setNote] = useState<{ text: string; error?: boolean }>();
  const now = JSON.stringify(current);
  const active = list.find((work) => work.id === opened?.id);
  // Also after the open work was deleted, which was no accident.
  const changed = now !== (opened?.as ?? JSON.stringify(start));

  const [visit] = useState(() => crypto.randomUUID());
  const keep = useSavedWork((state) => state.keep);
  const drafts = useSavedWork((state) => state.drafts[lab]).filter(
    (draft) => draft.id !== visit,
  );
  const openId = active?.id;
  const waiting = useRef<() => void>(undefined);
  /** Keeps unsaved changes, so that closing the app does not lose them. */
  useEffect(() => {
    if (!ready) return;
    const write = () => {
      waiting.current = undefined;
      // Another account may be open by now.
      if (useSession.getState().user?.id !== owner) return;
      keep(
        lab,
        visit,
        changed
          ? { data: JSON.parse(now) as unknown, from: openId }
          : undefined,
      );
    };
    waiting.current = write;
    const timer = window.setTimeout(write, 500);
    return () => window.clearTimeout(timer);
  }, [ready, changed, now, openId, owner, lab, visit, keep]);
  useEffect(() => {
    const flush = () => waiting.current?.();
    window.addEventListener("pagehide", flush);
    return () => {
      window.removeEventListener("pagehide", flush);
      flush();
    };
  }, []);

  function resume(draft: Draft) {
    const value = read(draft.data);
    keep(lab, draft.id);
    if (value === undefined)
      return setNote({
        error: true,
        text: tr("This unsaved work is damaged and cannot be opened."),
      });
    const from = list.find((work) => work.id === draft.from);
    const saved = from && read(from.data);
    setOpened(
      from && saved !== undefined
        ? { id: from.id, as: JSON.stringify(saved) }
        : undefined,
    );
    setNote({ text: tr("Your unsaved work is open again.") });
    open(value);
  }
  async function exportWork(work: Work) {
    try {
      if (await saveExport("work", workFile(lab, work)))
        setNote({ text: tr("Exported “{name}”.", { name: work.name }) });
    } catch (error) {
      setNote({ error: true, text: tr((error as Error).message) });
    }
  }
  async function importWork(file: File) {
    const found =
      file.size > 8_000_000
        ? { problem: msg("This file does not hold saved lab work.") }
        : readWorkFile(await file.text(), lab);
    if (found.problem !== undefined)
      return setNote({ error: true, text: tr(found.problem) });
    const data = read(found.data);
    if (data === undefined)
      return setNote({
        error: true,
        text: tr("“{name}” is damaged and cannot be opened.", {
          name: found.name,
        }),
      });
    const name = freeName(list, found.name);
    await store(
      [{ id: crypto.randomUUID(), name, at: Date.now(), data }, ...list],
      tr("Imported “{name}”.", { name }),
    );
  }
  async function store(next: Work[], done: string, saved = false) {
    put(lab, next, saved ? visit : undefined);
    try {
      await flushDeviceStorage();
      setNote({ text: done });
    } catch {
      setNote({
        error: true,
        text: tr(
          "Your work could not be saved on this device. Check the free space, then try again.",
        ),
      });
    }
  }
  function saveNew() {
    const checked = checkName(list, name);
    if (checked.problem !== undefined)
      return setNote({ error: true, text: tr(checked.problem) });
    const id = crypto.randomUUID();
    setName("");
    setOpened({ id, as: now });
    void store(
      [{ id, name: checked.name, at: Date.now(), data: current }, ...list],
      tr("Saved “{name}”.", { name: checked.name }),
      true,
    );
  }
  function saveChanges(work: Work) {
    setOpened({ id: work.id, as: now });
    void store(
      list.map((item) =>
        item.id === work.id ? { ...item, at: Date.now(), data: current } : item,
      ),
      tr("Saved “{name}”.", { name: work.name }),
      true,
    );
  }
  function show(work: Work) {
    const value = read(work.data);
    if (value === undefined)
      return setNote({
        error: true,
        text: tr("“{name}” is damaged and cannot be opened.", {
          name: work.name,
        }),
      });
    if (
      changed &&
      !window.confirm(
        tr("Open “{name}”? Your unsaved changes will be lost.", {
          name: work.name,
        }),
      )
    )
      return;
    setOpened({ id: work.id, as: JSON.stringify(value) });
    setNote({ text: tr("Opened “{name}”.", { name: work.name }) });
    open(value);
  }
  function rename() {
    const checked = checkName(list, naming!.name, naming!.id);
    if (checked.problem !== undefined)
      return setNote({ error: true, text: tr(checked.problem) });
    setNaming(undefined);
    void store(
      list.map((work) =>
        work.id === naming!.id ? { ...work, name: checked.name } : work,
      ),
      tr("Renamed to “{name}”.", { name: checked.name }),
    );
  }

  return (
    <Card className="stack saved-work">
      <h2>{tr("Saved work")}</h2>
      <p className="small">
        {guest
          ? tr(
              "Your work is saved on this device, and every guest here can open it. It moves to your account when you create one.",
            )
          : tr(
              "Your work is saved on this device, and only your account can open it in the app.",
            )}
      </p>
      <form
        className="saved-work-new"
        onSubmit={(event) => {
          event.preventDefault();
          saveNew();
        }}
      >
        <label className="field">
          {tr("Name of your work")}
          <input
            dir="auto"
            maxLength={longestName}
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </label>
        <Button
          type="submit"
          disabled={!ready || !name.trim() || list.length >= mostWork}
        >
          {tr("Save as new")}
        </Button>
      </form>
      {drafts.length > 0 && (
        <section className="saved-work-drafts">
          <h3>{tr("Not saved last time")}</h3>
          <ul>
            {drafts.map((draft) => {
              const time = new Date(draft.at).toLocaleString(locale(), {
                day: "numeric",
                month: "short",
                hour: "numeric",
                minute: "2-digit",
              });
              const from = list.find((work) => work.id === draft.from);
              return (
                <li key={draft.id}>
                  <span className="saved-work-name">
                    {time}
                    {from && (
                      <>
                        {" · "}
                        <bdi dir="auto">{from.name}</bdi>
                      </>
                    )}
                  </span>
                  <Button
                    variant="primary"
                    aria-label={tr("Continue the work of {time}", { time })}
                    onClick={() => resume(draft)}
                  >
                    {tr("Continue")}
                  </Button>
                  <Button
                    variant="quiet"
                    aria-label={tr("Forget the work of {time}", { time })}
                    onClick={() => keep(lab, draft.id)}
                  >
                    {tr("Forget")}
                  </Button>
                </li>
              );
            })}
          </ul>
        </section>
      )}
      {list.length >= mostWork && (
        <p className="small">
          {tr("You have saved {n} setups. Delete one to save another.", {
            n: list.length,
          })}
        </p>
      )}
      {list.length > 0 && (
        <ul>
          {list.map((work) => (
            <li key={work.id}>
              {naming?.id === work.id ? (
                <form
                  className="saved-work-new"
                  onSubmit={(event) => {
                    event.preventDefault();
                    rename();
                  }}
                >
                  <label className="field">
                    {tr("New name")}
                    <input
                      autoFocus
                      dir="auto"
                      maxLength={longestName}
                      value={naming.name}
                      onChange={(event) =>
                        setNaming({ id: work.id, name: event.target.value })
                      }
                    />
                  </label>
                  <Button type="submit" disabled={!naming.name.trim()}>
                    {tr("Save")}
                  </Button>
                  <Button
                    type="button"
                    variant="quiet"
                    onClick={() => setNaming(undefined)}
                  >
                    {tr("Cancel")}
                  </Button>
                </form>
              ) : (
                <>
                  <span className="saved-work-name">
                    <strong>
                      <bdi dir="auto">{work.name}</bdi>
                    </strong>{" "}
                    <small className="muted">
                      {new Date(work.at).toLocaleDateString(locale(), {
                        day: "numeric",
                        month: "short",
                      })}
                      {work === active &&
                        " · " +
                          (changed ? tr("Not saved yet") : tr("Open now"))}
                    </small>
                  </span>
                  {work === active && changed && (
                    <Button
                      variant="primary"
                      aria-label={tr("Save changes to {name}", {
                        name: work.name,
                      })}
                      onClick={() => saveChanges(work)}
                    >
                      {tr("Save changes")}
                    </Button>
                  )}
                  <Button
                    aria-label={tr("Open {name}", { name: work.name })}
                    onClick={() => show(work)}
                  >
                    {tr("Open")}
                  </Button>
                  <Button
                    variant="quiet"
                    aria-label={tr("Rename {name}", { name: work.name })}
                    onClick={() => setNaming(work)}
                  >
                    {tr("Rename")}
                  </Button>
                  <Button
                    variant="quiet"
                    aria-label={tr("Export {name}", { name: work.name })}
                    onClick={() => void exportWork(work)}
                  >
                    {tr("Export")}
                  </Button>
                  <Button
                    variant="quiet"
                    aria-label={tr("Delete {name}", { name: work.name })}
                    onClick={() => {
                      if (
                        window.confirm(
                          tr("Delete “{name}”? This cannot be undone.", {
                            name: work.name,
                          }),
                        )
                      )
                        void store(
                          list.filter((item) => item.id !== work.id),
                          tr("Deleted “{name}”.", { name: work.name }),
                        );
                    }}
                  >
                    {tr("Delete")}
                  </Button>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
      <label className="field">
        {tr("Import a saved work")}
        <input
          type="file"
          accept=".json"
          disabled={!ready || list.length >= mostWork}
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) void importWork(file);
          }}
        />
      </label>
      {note && <Status error={note.error}>{note.text}</Status>}
    </Card>
  );
}
