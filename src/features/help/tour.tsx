import { msg, tr } from "../../i18n";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { create } from "zustand";
import { Button, Card } from "../../components/ui";
const stops = [
  [
    "/",
    msg("Home"),
    msg("Check your progress and return to the lesson you last opened."),
  ],
  [
    "/paths",
    msg("Tutorials"),
    msg("Pick a path by engine or browse Free beginner lessons."),
  ],
  [
    "/",
    msg("Search"),
    msg("Press Ctrl+K to search tutorials, steps and glossary terms."),
  ],
  [
    "/create",
    msg("Create"),
    msg(
      "Choose the Platformer template and press Play to run your first game.",
    ),
  ],
  [
    "/lesson/unity-2d-starter-path-1",
    msg("Glossary tooltips"),
    msg("Hover or focus an underlined glossary word to see its definition."),
  ],
  [
    "/code-lab",
    msg("Code Lab"),
    msg("Choose a track, edit an exercise, and run its checks."),
  ],
  [
    "/rewards",
    msg("Rewards"),
    msg("Claim a check-in, finish quests, and spend your gems."),
  ],
  ["/pro", msg("Creator Tier"), msg("Compare the Free and Creator tiers.")],
  [
    "/help",
    msg("Help & Support"),
    msg("Find an answer, save a support ticket, or replay this tour."),
  ],
] as const;
export const useTour = create<{
  step: number | null;
  destination?: "/create" | "/create/tutorials";
  set: (
    step: number | null,
    destination?: "/create" | "/create/tutorials",
  ) => void;
}>((set) => ({
  step: null,
  set: (step, destination) =>
    set((state) => ({
      step,
      destination:
        step === 0
          ? destination
          : step === null
            ? undefined
            : state.destination,
    })),
}));
export function HelpTour({ configured }: { configured?: unknown }) {
  const configuredStops = Array.isArray(configured)
    ? configured.filter(
        (entry): entry is [string, string, string] =>
          Array.isArray(entry) &&
          entry.length === 3 &&
          entry.every((value) => typeof value === "string" && value.trim()) &&
          entry[0].startsWith("/") &&
          !entry[0].startsWith("//") &&
          !entry[0].includes("\\"),
      )
    : [];
  const routeStops = configuredStops.length ? configuredStops : stops;

  const { step, set, destination } = useTour();
  const navigate = useNavigate();
  const [position, setPosition] = useState<{
    top: number;
    left: number;
    width: number;
    height: number;
  }>();
  const stop = step === null ? undefined : routeStops[step];
  useEffect(() => {
    if (!stop) return;
    navigate(stop[0]);
    const delay = window.setTimeout(() => {
      const heading =
        document.querySelector(
          stop[1] === "Search"
            ? `[aria-label="${tr("Search the app")}"]`
            : stop[1] === "Home"
              ? `[aria-label="${tr("Main navigation")}"]`
              : "main h1",
        ) ?? document.querySelector("main");
      if (!heading) return;
      const { top, left, width, height } = heading.getBoundingClientRect();
      setPosition({
        top: Math.max(0, top - 6),
        left: Math.max(0, left - 6),
        width: width + 12,
        height: height + 12,
      });
    }, 180);
    const cancel = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setPosition(undefined);
        set(null);
        navigate("/help");
      }
    };
    window.addEventListener("keydown", cancel);
    return () => {
      window.clearTimeout(delay);
      window.removeEventListener("keydown", cancel);
    };
  }, [stop, navigate, set]);
  if (step === null || !stop) return null;
  function end() {
    setPosition(undefined);
    set(null);
    navigate("/help");
  }
  return (
    <>
      {position && (
        <div className="help-tour-highlight" aria-hidden style={position} />
      )}
      <aside className="help-tour" aria-label={tr("Guided tour")}>
        <Card className="stack">
          <p className="small">
            {tr("Step {step} of {count}", {
              step: step + 1,
              count: routeStops.length,
            })}
          </p>
          <h2>{tr(stop[1])}</h2>
          <p>{tr(stop[2])}</p>
          <div className="actions">
            <Button
              disabled={step === 0}
              onClick={() => {
                setPosition(undefined);
                set(step - 1);
              }}
            >
              {tr("Back")}
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                if (step + 1 === routeStops.length) {
                  end();
                  if (destination) navigate(destination);
                } else {
                  setPosition(undefined);
                  set(step + 1);
                }
              }}
            >
              {step + 1 === routeStops.length
                ? destination === "/create"
                  ? tr("Start your first project")
                  : destination
                    ? tr("Start the first tutorial")
                    : tr("Finish")
                : tr("Next")}
            </Button>
            <Button onClick={end}>{tr("Exit tour")}</Button>
          </div>
        </Card>
      </aside>
    </>
  );
}
