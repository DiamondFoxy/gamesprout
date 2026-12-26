import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type Dispatch,
  type DragEvent,
  type SetStateAction,
} from "react";
import {
  Background,
  ConnectionMode,
  Controls,
  getViewportForBounds,
  Handle,
  MarkerType,
  Position,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  type Edge,
  type EdgeProps,
  type Node,
  type NodeChange,
  type NodeProps,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { Check, Redo2, Trash2, Undo2 } from "lucide-react";
import { Wish } from "./wish";
import { flowLabels } from "../../components/flow-labels";
import { Button, Card, inEnglish, Status } from "../../components/ui";
import { tr } from "../../i18n";
import { openExternal, platform } from "../pro/platform";
import { SavedWork } from "../workspace/saved-work-card";
import { starters } from "./diagrams";
import { fromDrawio } from "./drawio";
import { formats, saveDiagram, type Format } from "./files";
import { colorNames, shapeWords } from "./lessons";
import {
  bounds,
  box,
  canLink,
  colors,
  freePlace,
  ink,
  lineHeight,
  most,
  moved,
  newId,
  outline,
  pairOf,
  progress,
  readDiagram,
  shapes,
  without,
  type Color,
  type Diagram,
  type Link,
  type Part,
  type Shape,
} from "./model";
import { lineColor, route } from "./picture";
import { change, openDiagram, redo, settle, undo, usePlan } from "./store";

const allShapes = Object.keys(shapes) as Shape[];
const allColors = Object.keys(colors) as Color[];

/** The drawing of one part. The files show the same one. */
export function Drawing({ part }: { part: Part }) {
  const { w, h, lines } = box(part);
  const [fill, border] = colors[part.color];
  const [shape, extra] = outline(part.shape, w, h);
  const title = part.shape === "title";
  const top =
    h / 2 -
    ((lines.length - 1) * lineHeight) / 2 +
    (part.shape === "data" ? 6 : 0);
  return (
    <svg width={w} height={h} aria-hidden>
      {shape && (
        <path d={shape} fill={fill} stroke={border} strokeWidth={1.5} />
      )}
      {extra && (
        <path d={extra} fill="none" stroke={border} strokeWidth={1.5} />
      )}
      {lines.map((line, i) => (
        <text
          key={i}
          x={w / 2}
          y={top + i * lineHeight}
          dominantBaseline="central"
          textAnchor="middle"
          fontSize={title ? 15 : 13}
          fontWeight={title ? 700 : undefined}
          fill={ink}
        >
          {line}
        </text>
      ))}
    </svg>
  );
}

type PartNode = Node<{ part: Part }, "part">;
type LineEdge = Edge<
  { link: Link; from: Part; to: Part; pair: number; near: boolean },
  "line"
>;

function PartView({ data: { part }, selected }: NodeProps<PartNode>) {
  return (
    <div className={"plan-part" + (selected ? " chosen" : "")}>
      <Drawing part={part} />
      {part.done && (
        <span className="plan-done">
          <Check size={13} strokeWidth={3} aria-hidden />
        </span>
      )}
      {Object.values(Position).map((side) => (
        <Handle key={side} id={side} type="source" position={side} />
      ))}
    </div>
  );
}
function LineView({ data, markerEnd, selected }: EdgeProps<LineEdge>) {
  const { link, from, to, pair, near } = data!;
  const { path, x, y } = route(link, from, to, pair);
  const wide = (link.text?.length ?? 0) * 6.4 + 10;
  return (
    <>
      <path
        className="react-flow__edge-interaction"
        d={path}
        fill="none"
        strokeOpacity={0}
        strokeWidth={18}
      />
      <path
        className="plan-line"
        d={path}
        fill="none"
        stroke={lineColor(link)}
        strokeWidth={selected || near ? 3 : 1.5}
        strokeDasharray={link.dashed ? "6 4" : undefined}
        markerEnd={markerEnd}
      />
      {link.text && (
        <g>
          <rect
            x={x - wide / 2}
            y={y - 9}
            width={wide}
            height={18}
            rx={4}
            fill="#fff"
          />
          <text
            x={x}
            y={y}
            dominantBaseline="central"
            textAnchor="middle"
            fontSize={11}
            fill={ink}
          >
            {link.text}
          </text>
        </g>
      )}
    </>
  );
}
const nodeTypes = { part: PartView };
const edgeTypes = { line: LineView };
const dragged = "application/x-plan-shape";

type Chosen = { parts: string[]; links: string[] };
const nothing: Chosen = { parts: [], links: [] };

function Canvas({
  shown,
  chosen,
  choose,
  add,
}: {
  shown: boolean;
  chosen: Chosen;
  choose: Dispatch<SetStateAction<Chosen>>;
  add: (shape: Shape, place?: { x: number; y: number }) => void;
}) {
  const diagram = usePlan((state) => state.diagram);
  const opened = usePlan((state) => state.opened);
  const flow = useReactFlow();
  const paper = useRef<HTMLDivElement>(null);
  const parts = useMemo(
    () => new Map(diagram.parts.map((part) => [part.id, part])),
    [diagram.parts],
  );
  const nodes = useMemo(
    () =>
      diagram.parts.map((part): PartNode => {
        const { w, h } = box(part);
        return {
          id: part.id,
          type: "part",
          position: { x: part.x, y: part.y },
          data: { part },
          width: w,
          height: h,
          measured: { width: w, height: h },
          selected: chosen.parts.includes(part.id),
          ariaLabel: `${tr(shapeWords[part.shape][0])}: ${part.text}`,
        };
      }),
    [diagram.parts, chosen.parts],
  );
  const edges = useMemo(
    () =>
      diagram.links.map((link): LineEdge => {
        const [from, to] = [parts.get(link.from)!, parts.get(link.to)!];
        const near =
          chosen.parts.includes(link.from) || chosen.parts.includes(link.to);
        return {
          id: link.id,
          type: "line",
          source: link.from,
          target: link.to,
          sourceHandle: Position.Right,
          targetHandle: Position.Left,
          data: { link, from, to, near, pair: pairOf(link, diagram.links) },
          selected: chosen.links.includes(link.id),
          markerEnd: {
            type: MarkerType.ArrowClosed,
            color: lineColor(link),
            width: 18,
            height: 18,
            markerUnits: "userSpaceOnUse",
          },
          ariaLabel: tr("Line from {from} to {to}", {
            from: from.text,
            to: to.text,
          }),
        };
      }),
    [diagram.links, parts, chosen],
  );
  // Shows all of a diagram that was just opened.
  useEffect(() => {
    if (!shown) return;
    // Without parts, the view would wait and jump with the first one.
    if (!usePlan.getState().diagram.parts.length)
      return void flow.setViewport({ x: 0, y: 0, zoom: 1 });
    const wait = window.setTimeout(() => {
      // flow.fitView would wait for its parts. When the diagram was emptied
      // meanwhile, it made the view jump with the first new part.
      const all = bounds(usePlan.getState().diagram);
      const { clientWidth, clientHeight } = paper.current!;
      void flow.setViewport(
        getViewportForBounds(
          { x: all.x, y: all.y, width: all.w, height: all.h },
          ...([clientWidth, clientHeight, 0.1, 1.1, 0.08] as const),
        ),
      );
    }, 60);
    return () => window.clearTimeout(wait);
  }, [flow, opened, shown]);

  function onNodesChange(changes: NodeChange<PartNode>[]) {
    const places = new Map<string, { x: number; y: number }>();
    const marks = new Map<string, boolean>();
    let ended = false;
    for (const item of changes) {
      if (item.type === "position" && item.position) {
        places.set(item.id, {
          x: Math.round(item.position.x),
          y: Math.round(item.position.y),
        });
        if (item.dragging === false) ended = true;
      }
      if (item.type === "select") marks.set(item.id, item.selected);
    }
    if (marks.size)
      choose((last) => {
        const chosen = last.parts.filter((id) => marks.get(id) !== false);
        for (const [id, on] of marks)
          if (on && !chosen.includes(id)) chosen.push(id);
        // A line that was chosen at the same moment stays chosen.
        return { parts: chosen, links: chosen.length ? [] : last.links };
      });
    const now = usePlan.getState().diagram;
    for (const [id, place] of places) {
      const part = parts.get(id);
      if (part?.x === place.x && part.y === place.y) places.delete(id);
    }
    if (places.size) change(moved(now, places), "move");
    if (ended) settle();
  }
  function drop(event: DragEvent) {
    event.preventDefault();
    const shape = event.dataTransfer.getData(dragged) as Shape;
    if (!allShapes.includes(shape)) return;
    const at = flow.screenToFlowPosition({
      x: event.clientX,
      y: event.clientY,
    });
    add(shape, {
      x: at.x - shapes[shape].w / 2,
      y: at.y - shapes[shape].h / 2,
    });
  }
  return (
    <div
      ref={paper}
      className="plan-paper"
      dir="ltr"
      lang="en"
      role="group"
      aria-label={tr("Diagram")}
      onDragOver={(event) => event.preventDefault()}
      onDrop={drop}
    >
      <ReactFlow
        colorMode="light"
        ariaLabelConfig={flowLabels()}
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={(changes) => {
          const own = changes.filter((item) => item.type === "select");
          const last = own.find((item) => item.selected);
          if (last) choose({ parts: [], links: [last.id] });
        }}
        onPaneClick={() => choose(nothing)}
        onConnect={({ source, target }) => {
          const now = usePlan.getState().diagram;
          if (!canLink(now, source, target)) return;
          const link = { id: newId(), from: source, to: target };
          change({ ...now, links: [...now.links, link] });
          choose({ parts: [], links: [link.id] });
        }}
        onDelete={({ nodes, edges }) => {
          change(
            without(
              usePlan.getState().diagram,
              nodes.map(({ id }) => id),
              edges.map(({ id }) => id),
            ),
          );
          choose(nothing);
        }}
        connectionMode={ConnectionMode.Loose}
        deleteKeyCode={["Delete", "Backspace"]}
        minZoom={0.1}
        maxZoom={2}
        snapToGrid
        snapGrid={[5, 5]}
        zoomOnScroll={false}
        preventScrolling={false}
        panOnScroll={false}
      >
        <Background />
        <Controls showInteractive={false} />
      </ReactFlow>
    </div>
  );
}

function Inspector({
  chosen,
  choose,
}: {
  chosen: Chosen;
  choose: (chosen: Chosen) => void;
}) {
  const diagram = usePlan((state) => state.diagram);
  const [target, setTarget] = useState("");
  const part =
    chosen.parts.length === 1
      ? diagram.parts.find(({ id }) => id === chosen.parts[0])
      : undefined;
  const link = diagram.links.find(({ id }) => id === chosen.links[0]);
  const named = (id: string) =>
    diagram.parts.find((item) => item.id === id)?.text ?? "";
  function edit(next: Partial<Part>, key?: string) {
    change(
      {
        ...diagram,
        parts: diagram.parts.map((item) =>
          item.id === part!.id ? { ...item, ...next } : item,
        ),
        // Corners were made for the old size.
        links: diagram.links,
      },
      key && key + part!.id,
    );
  }
  function editLink(next: Partial<Link>, key?: string) {
    change(
      {
        ...diagram,
        links: diagram.links.map((item) =>
          item.id === link!.id ? { ...item, ...next } : item,
        ),
      },
      key && key + link!.id,
    );
  }
  if (part) {
    const free = diagram.parts.filter(({ id }) =>
      canLink(diagram, part.id, id),
    );
    return (
      <Card className="stack plan-inspector">
        <h2>{tr("Chosen part")}</h2>
        <label className="field">
          {tr("Text")}
          <textarea
            dir="auto"
            rows={2}
            maxLength={most.text}
            value={part.text}
            onChange={(event) => edit({ text: event.target.value }, "text")}
            onBlur={settle}
          />
        </label>
        <label className="field">
          {tr("Explanation")}
          <textarea
            {...inEnglish}
            rows={5}
            maxLength={most.about}
            value={part.about ?? ""}
            onChange={(event) =>
              edit({ about: event.target.value || undefined }, "about")
            }
            onBlur={settle}
          />
        </label>
        <label className="check">
          <input
            type="checkbox"
            checked={!!part.done}
            onChange={(event) =>
              edit({ done: event.target.checked || undefined })
            }
          />
          {tr("This part is finished in my game")}
        </label>
        {free.length > 0 && (
          <form
            className="plan-connect"
            onSubmit={(event) => {
              event.preventDefault();
              const to = target || free[0].id;
              if (!canLink(diagram, part.id, to)) return;
              const next = { id: newId(), from: part.id, to };
              change({ ...diagram, links: [...diagram.links, next] });
              setTarget("");
            }}
          >
            <label className="field">
              {tr("Draw a line to")}
              <select
                value={
                  free.some(({ id }) => id === target) ? target : free[0].id
                }
                onChange={(event) => setTarget(event.target.value)}
              >
                {free.map(({ id, text }) => (
                  <option key={id} value={id}>
                    {text}
                  </option>
                ))}
              </select>
            </label>
            <Button type="submit">{tr("Connect")}</Button>
          </form>
        )}
        <label className="field">
          {tr("Shape")}
          <select
            value={part.shape}
            onChange={(event) =>
              edit({
                shape: event.target.value as Shape,
                w: undefined,
                h: undefined,
              })
            }
          >
            {allShapes.map((shape) => (
              <option key={shape} value={shape}>
                {tr(shapeWords[shape][0])}
              </option>
            ))}
          </select>
        </label>
        <p className="small">{tr(shapeWords[part.shape][1])}</p>
        <div className="actions" role="group" aria-label={tr("Color")}>
          {allColors.map((color) => (
            <button
              key={color}
              type="button"
              className="plan-color"
              aria-label={tr(colorNames[color])}
              title={tr(colorNames[color])}
              aria-pressed={part.color === color}
              style={{
                background: colors[color][0],
                borderColor: colors[color][1],
              }}
              onClick={() => edit({ color })}
            />
          ))}
        </div>
        <Button
          onClick={() => {
            change(without(diagram, [part.id]));
            choose(nothing);
          }}
        >
          <Trash2 size={16} aria-hidden /> {tr("Delete this part")}
        </Button>
      </Card>
    );
  }
  if (link)
    return (
      <Card className="stack plan-inspector">
        <h2>{tr("Chosen line")}</h2>
        <p>
          <bdi>{named(link.from)}</bdi> → <bdi>{named(link.to)}</bdi>
        </p>
        <label className="field">
          {tr("Text on the line")}
          <input
            dir="auto"
            maxLength={60}
            value={link.text ?? ""}
            onChange={(event) =>
              editLink({ text: event.target.value || undefined }, "line")
            }
            onBlur={settle}
          />
        </label>
        <label className="check">
          <input
            type="checkbox"
            checked={!!link.dashed}
            onChange={(event) =>
              editLink({ dashed: event.target.checked || undefined })
            }
          />
          {tr("Dashed line, for a weak or later connection")}
        </label>
        <div className="actions">
          <Button
            disabled={!canLink(diagram, link.to, link.from)}
            onClick={() =>
              editLink({ from: link.to, to: link.from, via: undefined })
            }
          >
            {tr("Turn the arrow")}
          </Button>
          <Button
            onClick={() => {
              change(without(diagram, [], [link.id]));
              choose(nothing);
            }}
          >
            <Trash2 size={16} aria-hidden /> {tr("Delete this line")}
          </Button>
        </div>
      </Card>
    );
  return (
    <Card className="stack plan-inspector">
      <h2>{tr("How it works")}</h2>
      <ol className="plan-help">
        <li>{tr("Choose a part to read what it means and to change it.")}</li>
        <li>{tr("Drag a part to move it. Hold Shift to choose several.")}</li>
        <li>
          {tr(
            "Drag from a dot at the edge of a part to another part to connect them.",
          )}
        </li>
        <li>{tr("Press Delete to remove what is chosen.")}</li>
      </ol>
      <h3>{tr("What the shapes mean")}</h3>
      <dl className="work-words">
        {allShapes.map((shape) => (
          <div key={shape}>
            <dt>
              <strong>{tr(shapeWords[shape][0])}</strong>
            </dt>
            <dd>{tr(shapeWords[shape][1])}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}

function Files() {
  const diagram = usePlan((state) => state.diagram);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ text: string; error?: boolean }>();
  const [pages, setPages] = useState<Diagram[]>([]);
  async function save(format: Format, open = false) {
    setBusy(true);
    setNote(undefined);
    try {
      if (await saveDiagram(diagram, format, open))
        setNote({
          text: open
            ? tr("Saved and opened in draw.io.")
            : tr("Saved as {format}.", { format: formats[format][0] }),
        });
    } catch (error) {
      setNote({ error: true, text: tr((error as Error).message) });
    } finally {
      setBusy(false);
    }
  }
  async function read(file: File) {
    setPages([]);
    const found = fromDrawio(
      await file.text(),
      file.name.replace(/\.[^.]+$/, ""),
    );
    if (found.problem !== undefined)
      return setNote({ error: true, text: tr(found.problem) });
    openDiagram(found.pages[0]);
    if (found.pages.length > 1) setPages(found.pages);
    setNote({
      text:
        tr("Opened “{name}”.", { name: found.pages[0].name }) +
        (found.left
          ? " " +
            tr(
              "{n} things were left out, such as pictures and lines without two ends.",
              { n: found.left },
            )
          : ""),
    });
  }
  return (
    <Card className="stack plan-files">
      <h2>{tr("Files and draw.io")}</h2>
      <p className="small">
        {tr(
          "draw.io, also called diagrams.net, is a free program for diagrams. Files with the ending .drawio can be changed there and opened here again.",
        )}
      </p>
      <div className="actions" role="group" aria-label={tr("Save as a file")}>
        {(Object.keys(formats) as Format[]).map((format) => (
          <Button
            key={format}
            disabled={busy || !diagram.parts.length}
            onClick={() => void save(format)}
          >
            {tr("Save as {format}", { format: formats[format][0] })}
          </Button>
        ))}
        {platform === "desktop" && (
          <Button
            variant="primary"
            disabled={busy || !diagram.parts.length}
            onClick={() => void save("drawio", true)}
          >
            {tr("Save and open in draw.io")}
          </Button>
        )}
      </div>
      <label className="field">
        {tr("Open a draw.io file")}
        <input
          type="file"
          accept=".drawio,.xml"
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) void read(file);
          }}
        />
      </label>
      {pages.length > 1 && (
        <div className="actions" role="group" aria-label={tr("Pages")}>
          {pages.map((page, i) => (
            <Button key={i} onClick={() => openDiagram(page)}>
              <bdi>{page.name}</bdi>
            </Button>
          ))}
        </div>
      )}
      {note && <Status error={note.error}>{note.text}</Status>}
      <Button
        variant="quiet"
        className="plan-get"
        onClick={() => void openExternal("https://www.drawio.com/")}
      >
        {tr("Get draw.io for your computer")}
      </Button>
    </Card>
  );
}

export function Editor({ shown }: { shown: boolean }) {
  const { diagram, past, future, fresh, base, starter } = usePlan();
  const [chosen, choose] = useState<Chosen>(nothing);
  const room = useRef<HTMLDivElement>(null);
  const { done, all } = progress(diagram);
  const tips = starters.find(({ id }) => id === starter)?.tips;
  const add = useCallback((shape: Shape, place?: { x: number; y: number }) => {
    const now = usePlan.getState().diagram;
    if (now.parts.length >= most.parts) return;
    const size = bounds(now);
    // Without a place, a new part goes below the others.
    const at = freePlace(
      now,
      place?.x ?? size.x,
      place?.y ?? (now.parts.length ? size.y + size.h + 40 : 0),
    );
    const part: Part = {
      ...{ id: newId(), shape, ...at },
      color:
        shape === "note" ? "yellow" : shape === "choice" ? "orange" : "blue",
      text: tr(shapeWords[shape][0]),
    };
    change({ ...now, parts: [...now.parts, part] });
    choose({ parts: [part.id], links: [] });
  }, []);
  return (
    <div
      ref={room}
      onKeyDown={(event) => {
        // A text field has an undo of its own.
        if (
          !(event.ctrlKey || event.metaKey) ||
          (event.target as HTMLElement).closest("input, textarea, select")
        )
          return;
        const letter = event.key.toLowerCase();
        if (letter === "z" && !event.shiftKey) undo();
        else if (letter === "y" || letter === "z") redo();
        else return;
        event.preventDefault();
      }}
    >
      <div className="plan-bar">
        <label className="field">
          {tr("Name of the diagram")}
          <input
            dir="auto"
            maxLength={most.name}
            value={diagram.name}
            onChange={(event) =>
              change({ ...diagram, name: event.target.value }, "name")
            }
            onBlur={settle}
          />
        </label>
        <div className="actions">
          <Button disabled={!past.length} onClick={undo}>
            <Undo2 size={16} aria-hidden /> {tr("Undo")}
          </Button>
          <Button disabled={!future.length} onClick={redo}>
            <Redo2 size={16} aria-hidden /> {tr("Redo")}
          </Button>
          <Button
            onClick={() => {
              openDiagram({ name: tr("New diagram"), parts: [], links: [] });
              choose(nothing);
            }}
          >
            {tr("Empty diagram")}
          </Button>
        </div>
        <p role="status">
          {tr("{done} of {all} parts finished", { done, all })}
        </p>
      </div>
      <div className="plan-palette" role="group" aria-label={tr("Add a part")}>
        <span aria-hidden>{tr("Add a part")}</span>
        {allShapes.map((shape) => (
          <Button
            key={shape}
            draggable
            title={tr(shapeWords[shape][1])}
            onDragStart={(event) => {
              event.dataTransfer.setData(dragged, shape);
              event.dataTransfer.effectAllowed = "copy";
            }}
            onClick={() => add(shape)}
          >
            {tr(shapeWords[shape][0])}
          </Button>
        ))}
      </div>
      <div className="plan-layout">
        <ReactFlowProvider>
          <Canvas shown={shown} chosen={chosen} choose={choose} add={add} />
        </ReactFlowProvider>
        <Inspector chosen={chosen} choose={choose} />
      </div>
      <Wish choose={() => choose(nothing)} />
      {tips && (
        <Card className="stack plan-tips">
          <h2>{tr("Understand and change this diagram")}</h2>
          <p {...inEnglish}>{tips[0]}</p>
          <p {...inEnglish}>{tips[1]}</p>
        </Card>
      )}
      <Files />
      <SavedWork
        key={fresh}
        lab="planner"
        current={diagram}
        start={base}
        read={readDiagram}
        open={(value) => openDiagram(value, "saved")}
      />
    </div>
  );
}
