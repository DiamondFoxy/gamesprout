import { useMemo, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { Button, Card, inEnglish } from "../../components/ui";
import { msg, tr } from "../../i18n";
import { LabTabs, type LabTab } from "../workspace/tabs";
import { Tour } from "../workspace/tour";
import { starters } from "./diagrams";
import { Editor } from "./editor";
import { architecture, guide, styles, type View } from "./games";
import { svgAddress, toSvg } from "./picture";
import type { Diagram } from "./model";
import { openDiagram } from "./store";
import { systems, type System } from "./systems";
import "./planner.css";

function Picture({ diagram, alt }: { diagram: Diagram; alt: string }) {
  const address = useMemo(() => svgAddress(toSvg(diagram)), [diagram]);
  return (
    <img className="plan-picture" src={address} alt={alt} loading="lazy" />
  );
}
/** Shows the editor with this diagram. */
function useOpen() {
  const [, setParams] = useSearchParams();
  return (diagram: Diagram, starter?: string) => {
    openDiagram(diagram, "new", starter);
    setParams({ tab: "editor" });
    window.scrollTo({ top: 0 });
  };
}

function Diagrams() {
  const open = useOpen();
  return (
    <>
      <Tour id="planner" />
      <div className="grid plan-cards">
        {starters.map(({ id, name, about, diagram }) => (
          <Card className="stack" key={id}>
            <Picture
              diagram={diagram}
              alt={tr("Picture of the diagram: {name}", { name: tr(name) })}
            />
            <h2>{tr(name)}</h2>
            <p>{tr(about)}</p>
            <Button
              aria-label={tr("Open the diagram: {name}", { name: tr(name) })}
              onClick={() => open(diagram, id)}
            >
              {tr("Open in the editor")}
            </Button>
          </Card>
        ))}
      </div>
    </>
  );
}

const engines = [
  ["unity", "Unity"],
  ["unreal", "Unreal"],
  ["godot", "Godot"],
] as const;
function Game({ style }: { style: (typeof styles)[number] }) {
  const open = useOpen();
  const [params, setParams] = useSearchParams();
  const [engine, setEngine] = useState<(typeof engines)[number][0]>("unity");
  const view =
    style.views.find((item) => item === params.get("view")) ?? style.views[0];
  const diagram = useMemo(() => architecture(style, view), [style, view]);
  return (
    <>
      <div className="plan-head">
        <Button onClick={() => setParams({ tab: "games" })}>
          <ArrowLeft size={16} aria-hidden /> {tr("All game templates")}
        </Button>
        {style.views.length > 1 && (
          <div className="actions" role="group" aria-label={tr("2D or 3D")}>
            {(["2d", "3d"] as View[]).map((item) => (
              <Button
                className="chip"
                key={item}
                aria-pressed={item === view}
                onClick={() =>
                  setParams({ tab: "games", game: style.id, view: item })
                }
              >
                <bdi>{item.toUpperCase()}</bdi>
              </Button>
            ))}
          </div>
        )}
      </div>
      <Card className="stack">
        <h2>
          {tr(style.name)} <bdi>{view.toUpperCase()}</bdi>
        </h2>
        <p>{tr(style.about)}</p>
        <Picture
          diagram={diagram}
          alt={tr("Picture of the diagram: {name}", { name: tr(style.name) })}
        />
        <p className="small">
          {tr(
            "An arrow goes from a system to one that it uses. Its color shows where it starts. In the editor, choose a system to read what to do.",
          )}
        </p>
        <Button variant="primary" onClick={() => open(diagram)}>
          {tr("Change this plan in the editor")}
        </Button>
      </Card>
      <h2>{tr("What this game needs")}</h2>
      <div className="grid plan-guide">
        {guide(style, view).map(({ title, items }) => (
          <Card key={title}>
            <h3>{tr(title)}</h3>
            <ul {...inEnglish}>
              {items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </Card>
        ))}
      </div>
      <h2>{tr("The systems, one by one")}</h2>
      <div className="actions" role="group" aria-label={tr("Engine")}>
        {engines.map(([id, name]) => (
          <Button
            className="chip"
            key={id}
            aria-pressed={engine === id}
            onClick={() => setEngine(id)}
          >
            <bdi lang="en">{name}</bdi>
          </Button>
        ))}
      </div>
      <div className="plan-systems">
        {style.parts.map((id) => {
          const system: System = systems[id];
          return (
            <Card key={id}>
              <h3 {...inEnglish}>{system.name}</h3>
              <dl>
                <dt>{tr("What to finish")}</dt>
                <dd {...inEnglish}>{system.what}</dd>
                <dt>{tr("Why")}</dt>
                <dd {...inEnglish}>{system.why}</dd>
                <dt>
                  {tr("How in {engine}", {
                    engine: engines.find((item) => item[0] === engine)![1],
                  })}
                </dt>
                <dd {...inEnglish}>{system[engine]}</dd>
              </dl>
            </Card>
          );
        })}
      </div>
    </>
  );
}
function Games() {
  const [params, setParams] = useSearchParams();
  const chosen = styles.find(({ id }) => id === params.get("game"));
  if (chosen) return <Game key={chosen.id} style={chosen} />;
  return (
    <div className="grid plan-cards">
      {styles.map(({ id, name, about, views }) => (
        <Card className="stack" key={id}>
          <h2>{tr(name)}</h2>
          <p>{tr(about)}</p>
          <p className="small">
            <bdi>{views.map((view) => view.toUpperCase()).join(" · ")}</bdi>
          </p>
          <Button
            aria-label={tr("Show the template: {name}", { name: tr(name) })}
            onClick={() => {
              setParams({ tab: "games", game: id });
              window.scrollTo({ top: 0 });
            }}
          >
            {tr("Show the template")}
          </Button>
        </Card>
      ))}
    </div>
  );
}

const tabs: readonly LabTab[] = [
  {
    id: "diagrams",
    name: msg("Start diagrams"),
    subtitle: msg("Choose a ready diagram, then make it your own."),
    Part: Diagrams,
  },
  {
    id: "games",
    name: msg("Game templates"),
    subtitle: msg(
      "See what each kind of game needs, and how its parts connect.",
    ),
    Part: Games,
  },
  {
    id: "editor",
    name: msg("Editor"),
    subtitle: msg("Move, connect and explain the parts of your game."),
    Part: Editor,
  },
];
export default function GamePlanner() {
  return (
    <LabTabs
      title={tr("Game Planner")}
      label={tr("Planner tools")}
      tabs={tabs}
    />
  );
}
