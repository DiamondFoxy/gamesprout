import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { locale, tr } from "../../i18n";
import { Button, Card, Status } from "../../components/ui";
import { chatAction, type ChatList, type SavedEntry } from "./chats";

const key = (owner?: string) => ["ai-chats", owner];
export function useChats(owner?: string) {
  const client = useQueryClient();
  const query = useQuery({
    queryKey: key(owner),
    networkMode: "always",
    enabled: Boolean(owner),
    queryFn: () => chatAction(owner!, "list"),
  });
  return {
    list: query.data,
    error: query.error,
    update: (list: ChatList) => client.setQueryData(key(owner), list),
  };
}

export function SavedChats({
  owner,
  current,
  busy,
  open,
  removed,
}: {
  /** Undefined for a guest. */
  owner?: string;
  current: string;
  busy: boolean;
  open: (id: string, entries: SavedEntry[]) => Promise<void>;
  /** The chats with these ids are gone. */
  removed: (ids: string[]) => void;
}) {
  const { list, error, update } = useChats(owner);
  const [problem, setProblem] = useState("");
  const [turningOff, setTurningOff] = useState(false);
  const [naming, setNaming] = useState<{ id: string; title: string }>();
  if (!owner)
    return (
      <Card className="stack">
        <h2>{tr("Saved chats")}</h2>
        <p className="small">
          {tr("Sign in to keep your chats. Guest chats are never saved.")}
        </p>
        <Link className="button" to="/signin?returnTo=%2Fassistant">
          {tr("Sign in")}
        </Link>
      </Card>
    );
  const attempt = async (work: () => Promise<void>) => {
    setProblem("");
    try {
      await work();
      return true;
    } catch (reason) {
      setProblem(String(reason instanceof Error ? reason.message : reason));
      return false;
    }
  };
  const act = (action: Parameters<typeof chatAction>[1], data?: object) =>
    attempt(async () => {
      update(await chatAction(owner, action, data));
    });
  const chats = list?.chats ?? [];
  async function off(deleteToo: boolean) {
    setTurningOff(false);
    if ((await act("off")) && deleteToo && (await act("deleteAll")))
      removed(chats.map(({ id }) => id));
  }
  return (
    <Card className="stack ai-chats">
      <h2>{tr("Saved chats")}</h2>
      {list && (
        <label className="bar">
          <input
            type="checkbox"
            checked={list.on && !turningOff}
            onChange={() => {
              if (!list.on || turningOff) {
                setTurningOff(false);
                if (!list.on) void act("on");
              } else if (chats.length) setTurningOff(true);
              else void off(false);
            }}
          />
          {tr("Save my chats on this device")}
        </label>
      )}
      {turningOff && (
        <div
          className="stack"
          role="group"
          aria-label={tr("Delete your saved chats too?")}
        >
          <p>{tr("Delete your saved chats too?")}</p>
          <div className="actions">
            <Button onClick={() => void off(false)}>{tr("Keep them")}</Button>
            <Button onClick={() => void off(true)}>
              {tr("Delete them all")}
            </Button>
          </div>
        </div>
      )}
      <p className="small">
        {tr(
          "Only your account can open them in the app. Up to 50 chats are kept, then the oldest is deleted. Attached files, error messages and answers about them are not saved. Do not write passwords in a chat.",
        )}
      </p>
      {chats.length > 0 && (
        <ul>
          {chats.map((chat) => (
            <li key={chat.id}>
              {naming?.id === chat.id ? (
                <form
                  className="stack"
                  onSubmit={(event) => {
                    event.preventDefault();
                    void act("rename", naming).then(
                      (done) => done && setNaming(undefined),
                    );
                  }}
                >
                  <label>
                    {tr("Name of the chat")}
                    <input
                      autoFocus
                      dir="auto"
                      maxLength={80}
                      value={naming.title}
                      onChange={(event) =>
                        setNaming({ id: chat.id, title: event.target.value })
                      }
                    />
                  </label>
                  <div className="actions">
                    <Button type="submit" disabled={!naming.title.trim()}>
                      {tr("Save")}
                    </Button>
                    <Button
                      type="button"
                      variant="quiet"
                      onClick={() => setNaming(undefined)}
                    >
                      {tr("Cancel")}
                    </Button>
                  </div>
                </form>
              ) : (
                <>
                  <button
                    type="button"
                    className="text-link ai-link"
                    disabled={busy}
                    aria-current={chat.id === current || undefined}
                    onClick={() =>
                      void attempt(async () =>
                        open(
                          chat.id,
                          await chatAction<SavedEntry[]>(owner, "open", {
                            id: chat.id,
                          }),
                        ),
                      )
                    }
                  >
                    <bdi dir="auto">{chat.title}</bdi>
                  </button>
                  <div className="bar">
                    <small className="muted">
                      {new Date(chat.at * 1000).toLocaleDateString(locale(), {
                        day: "numeric",
                        month: "short",
                      })}
                    </small>
                    <Button
                      variant="quiet"
                      aria-label={tr("Rename {name}", { name: chat.title })}
                      onClick={() => setNaming(chat)}
                    >
                      {tr("Rename")}
                    </Button>
                    <Button
                      variant="quiet"
                      disabled={busy}
                      aria-label={tr("Delete {name}", { name: chat.title })}
                      onClick={() => {
                        if (
                          window.confirm(
                            tr(
                              "Delete the chat “{name}”? This cannot be undone.",
                              { name: chat.title },
                            ),
                          )
                        )
                          void act("delete", { id: chat.id }).then(
                            (done) => done && removed([chat.id]),
                          );
                      }}
                    >
                      {tr("Delete")}
                    </Button>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
      {chats.length > 1 && !turningOff && (
        <div className="actions">
          <Button
            variant="quiet"
            disabled={busy}
            onClick={() => {
              if (
                window.confirm(
                  tr("Delete all your saved chats? This cannot be undone."),
                )
              )
                void act("deleteAll").then(
                  (done) => done && removed(chats.map(({ id }) => id)),
                );
            }}
          >
            {tr("Delete all chats")}
          </Button>
        </div>
      )}
      {(problem || error) && (
        <Status error>{problem || String(error?.message ?? error)}</Status>
      )}
    </Card>
  );
}
