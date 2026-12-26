// Reads and writes the files of draw.io (diagrams.net). They are XML: a list of cells,
// where each cell is a shape or a line. Explanations are the tooltips of draw.io.
import { inflateSync, strFromU8 } from "fflate";
import { appConfig } from "../../app.config";
import { msg } from "../../i18n";
import {
  box,
  colors,
  ends,
  ink,
  most,
  pairOf,
  shapes,
  type Color,
  type Diagram,
  type Link,
  type Part,
  type Shape,
  type End,
} from "./model";
import { escapeXml, lineColor } from "./picture";

const styles: Record<Shape, string> = {
  step: "rounded=1;whiteSpace=wrap;html=1;",
  start: "rounded=1;arcSize=50;whiteSpace=wrap;html=1;",
  choice: "rhombus;whiteSpace=wrap;html=1;",
  data: "shape=cylinder3;whiteSpace=wrap;html=1;boundedLbl=1;size=12;",
  screen:
    "shape=parallelogram;perimeter=parallelogramPerimeter;whiteSpace=wrap;html=1;fixedSize=1;size=16;",
  service:
    "shape=hexagon;perimeter=hexagonPerimeter2;whiteSpace=wrap;html=1;fixedSize=1;size=16;",
  note: "shape=note;whiteSpace=wrap;html=1;size=14;",
  title:
    "text;whiteSpace=wrap;html=1;align=center;verticalAlign=middle;fontStyle=1;",
};
/** The place of a line's end in the words of draw.io: from 0 to 1 in both directions. */
const place = (name: "exit" | "entry", { side, at }: End) => {
  const x = side === "left" ? 0 : side === "right" ? 1 : at;
  const y = side === "top" ? 0 : side === "bottom" ? 1 : at;
  const short = (value: number) => Math.round(value * 1000) / 1000;
  return `${name}X=${short(x)};${name}Y=${short(y)};`;
};
/** draw.io reads the label as HTML. */
const label = (text: string) =>
  escapeXml(escapeXml(text).replaceAll("\n", "<br>"));

/** One file. Each diagram is a page of it. */
export const toDrawio = (...diagrams: Diagram[]) =>
  `<mxfile host="${escapeXml(appConfig.name)}" version="1">` +
  diagrams.map(page).join("") +
  "</mxfile>\n";
function page(diagram: Diagram, index: number) {
  const parts = new Map(diagram.parts.map((part) => [part.id, part]));
  const id = (kind: string, id: string) => escapeXml(kind + "-" + id);
  const cells = [
    ...diagram.parts.map((part) => {
      const { w, h } = box(part);
      const [fill, border] = colors[part.color];
      const style =
        styles[part.shape] +
        (part.shape === "title"
          ? `strokeColor=none;fillColor=none;fontSize=15;fontColor=${ink};`
          : `fillColor=${fill};strokeColor=${border};fontColor=${ink};fontSize=13;`);
      return (
        `<object label="${label(part.text)}"${part.about ? ` tooltip="${label(part.about)}"` : ""} gsColor="${part.color}"${part.done ? ' gsDone="1"' : ""} id="${id("part", part.id)}">` +
        `<mxCell style="${style}" vertex="1" parent="1"><mxGeometry x="${part.x}" y="${part.y}" width="${w}" height="${h}" as="geometry"/></mxCell></object>`
      );
    }),
    ...diagram.links.map((link) => {
      const [start, end] = ends(
        link,
        parts.get(link.from)!,
        parts.get(link.to)!,
        pairOf(link, diagram.links),
      );
      const style =
        `edgeStyle=orthogonalEdgeStyle;rounded=1;html=1;endArrow=block;endFill=1;strokeColor=${lineColor(link)};fontSize=11;` +
        place("exit", start) +
        place("entry", end) +
        (link.dashed ? "dashed=1;" : "");
      const turns = link.via?.length
        ? `<Array as="points">${link.via.map(([x, y]) => `<mxPoint x="${x}" y="${y}"/>`).join("")}</Array>`
        : "";
      return `<mxCell id="${id("line", link.id)}" value="${label(link.text ?? "")}" style="${style}" edge="1" parent="1" source="${id("part", link.from)}" target="${id("part", link.to)}"><mxGeometry relative="1" as="geometry">${turns}</mxGeometry></mxCell>`;
    }),
  ];
  return (
    `<diagram id="page-${index + 1}" name="${escapeXml(diagram.name)}">` +
    `<mxGraphModel dx="1000" dy="700" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="0" pageScale="1" math="0" shadow="0"><root><mxCell id="0"/><mxCell id="1" parent="0"/>` +
    cells.join("") +
    "</root></mxGraphModel></diagram>"
  );
}

const styleOf = (text: string) =>
  Object.fromEntries(
    text
      .split(";")
      .filter(Boolean)
      .map((item) => {
        const at = item.indexOf("=");
        return at < 0 ? [item, "1"] : [item.slice(0, at), item.slice(at + 1)];
      }),
  ) as Record<string, string | undefined>;
function shapeOf(style: Record<string, string | undefined>): Shape {
  const name = style.shape ?? "";
  if (style.rhombus || name === "rhombus" || name.includes("decision"))
    return "choice";
  if (/cylinder|datastore|database/.test(name) || style.cylinder) return "data";
  if (/parallelogram/.test(name)) return "screen";
  if (/hexagon|cloud/.test(name) || style.hexagon) return "service";
  if (/note|document/.test(name)) return "note";
  if (style.text || style.swimlane || name === "swimlane") return "title";
  if (style.ellipse || Number(style.arcSize) >= 40 || /terminator/.test(name))
    return "start";
  return "step";
}
/** The nearest of our colours. */
function colorOf(fill: string | undefined): Color {
  const hex = /^#([0-9a-f]{6})$/i.exec(fill ?? "")?.[1];
  if (!hex) return "gray";
  const read = (text: string) =>
    [0, 2, 4].map((at) => parseInt(text.slice(at, at + 2), 16));
  const [r, g, b] = read(hex);
  const away = (color: Color) =>
    Math.min(
      ...colors[color].map((other) => {
        const [x, y, z] = read(other.slice(1));
        return (x - r) ** 2 + (y - g) ** 2 + (z - b) ** 2;
      }),
    );
  return (Object.keys(colors) as Color[]).reduce((best, color) =>
    away(color) < away(best) ? color : best,
  );
}
/** The text of a label. draw.io can keep it as HTML, which is never put on a page. */
function plain(html: string, longest: number) {
  const text = /[<&]/.test(html)
    ? (new DOMParser().parseFromString(
        html
          .replace(/<br\s*\/?>/gi, "\n")
          .replace(/<\/?(div|p|li|h\d)\b[^>]*>/gi, "\n"),
        "text/html",
      ).body.textContent ?? "")
    : html;
  return text
    .replaceAll("\u00a0", " ")
    .split("\n")
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .join("\n")
    .slice(0, longest)
    .trim();
}
function readXml(text: string) {
  const xml = new DOMParser().parseFromString(text, "text/xml");
  return xml.getElementsByTagName("parsererror").length ? undefined : xml;
}
/** Older files keep each page packed: deflate, then base64. */
function unpack(text: string) {
  const bytes = Uint8Array.from(atob(text.trim()), (sign) =>
    sign.charCodeAt(0),
  );
  // The size is known before it is unpacked, so a small file cannot grow without end.
  const room = new Uint8Array(20_000_000);
  return decodeURIComponent(strFromU8(inflateSync(bytes, { out: room })));
}

const wrong = msg("This is not a draw.io file that the app can read.");
export type Opened =
  | {
      pages: Diagram[];
      /** Lines that were not connected at both ends, and pictures. */
      left: number;
      problem?: undefined;
    }
  | { problem: string };

export function fromDrawio(text: string, file = "Diagram"): Opened {
  if (text.length > 10_000_000)
    return { problem: msg("This file is too large.") };
  const xml = readXml(text);
  const root = xml?.documentElement;
  if (!root) return { problem: wrong };
  let left = 0;
  const pages: Diagram[] = [];
  try {
    const models =
      root.nodeName === "mxGraphModel"
        ? [{ name: file, model: root }]
        : root.nodeName === "mxfile"
          ? [...root.children]
              .filter((item) => item.nodeName === "diagram")
              .map((item) => {
                const open = [...item.children].find(
                  (child) => child.nodeName === "mxGraphModel",
                );
                return {
                  name: item.getAttribute("name") || file,
                  model:
                    open ??
                    (item.textContent?.trim()
                      ? readXml(unpack(item.textContent))?.documentElement
                      : undefined),
                };
              })
          : [];
    for (const { name, model } of models) {
      if (model?.nodeName !== "mxGraphModel") continue;
      const page = readPage(model);
      left += page.left;
      if (page.parts.length > most.parts || page.links.length > most.links)
        return { problem: msg("This diagram has too many parts for the app.") };
      pages.push({
        name: name.trim().slice(0, most.name) || "Diagram",
        parts: page.parts,
        links: page.links,
      });
    }
  } catch {
    return { problem: wrong };
  }
  const full = pages.filter(({ parts }) => parts.length);
  return full.length ? { pages: full, left } : { problem: wrong };
}

type Cell = {
  id: string;
  text: string;
  about: string;
  parent: string;
  style: Record<string, string | undefined>;
  kind: "part" | "line" | "";
  source: string;
  target: string;
  place: [number, number, number, number];
  color?: string;
  done: boolean;
  turns: [number, number][];
};
function readPage(model: Element) {
  const cells = new Map<string, Cell>();
  for (const cell of model.getElementsByTagName("mxCell")) {
    // Text and tooltip can be on an element around the cell.
    const around = ["object", "UserObject"].includes(
      cell.parentElement?.nodeName ?? "",
    )
      ? cell.parentElement!
      : undefined;
    const read = (name: string) => cell.getAttribute(name) ?? "";
    const geometry = [...cell.children].find(
      (child) => child.nodeName === "mxGeometry",
    );
    const size = (name: string) => {
      const value = Number(geometry?.getAttribute(name) ?? 0);
      return Number.isFinite(value) ? value : 0;
    };
    const id = around?.getAttribute("id") || read("id");
    cells.set(id, {
      id,
      text: around?.getAttribute("label") ?? read("value"),
      about: around?.getAttribute("tooltip") ?? "",
      parent: read("parent"),
      style: styleOf(read("style")),
      kind:
        read("edge") === "1" ? "line" : read("vertex") === "1" ? "part" : "",
      source: read("source"),
      target: read("target"),
      place: [size("x"), size("y"), size("width"), size("height")],
      color: around?.getAttribute("gsColor") ?? undefined,
      done: around?.getAttribute("gsDone") === "1",
      turns: [...(geometry?.getElementsByTagName("mxPoint") ?? [])]
        .filter((point) => point.parentElement?.nodeName === "Array")
        .map((point): [number, number] => [
          Number(point.getAttribute("x") ?? 0),
          Number(point.getAttribute("y") ?? 0),
        ])
        .filter((corner) => corner.every(Number.isFinite))
        .slice(0, 30),
    });
  }
  /** Parts inside a group or a lane count from its corner. */
  const offset = (cell: Cell) => {
    let [x, y] = [0, 0];
    const seen = new Set<string>();
    let up = cells.get(cell.parent);
    while (up?.kind === "part" && !seen.has(up.id)) {
      seen.add(up.id);
      x += up.place[0];
      y += up.place[1];
      up = cells.get(up.parent);
    }
    return [x, y];
  };
  const parts: Part[] = [];
  const links: Link[] = [];
  const words = new Map<string, string>();
  let left = 0;
  for (const cell of cells.values()) {
    if (cell.kind !== "part") continue;
    const parent = cells.get(cell.parent);
    const text = plain(cell.text, most.text);
    if (parent?.kind === "line") {
      if (text)
        words.set(
          parent.id,
          [words.get(parent.id), text].filter(Boolean).join(" "),
        );
      continue;
    }
    // A group without words only holds other parts.
    if (cell.style.group && !text) continue;
    if (cell.style.shape === "image" && !text) {
      left++;
      continue;
    }
    const [dx, dy] = offset(cell);
    const [x, y] = [cell.place[0] + dx, cell.place[1] + dy];
    const shape = shapeOf(cell.style);
    const about = plain(cell.about, most.about);
    const [, , w, h] = cell.place;
    const usual = shapes[shape];
    const color = Object.hasOwn(colors, cell.color ?? "")
      ? (cell.color as Color)
      : colorOf(cell.style.fillColor);
    const part: Part = { id: cell.id, shape, color, text, x, y };
    // A lane is a large box in draw.io, and only its name is kept.
    if (shape !== "title") {
      if (w >= 20 && Math.round(w) !== usual.w) part.w = Math.min(w, 4000);
      if (h >= 20 && Math.round(h) !== box(part).h) part.h = Math.min(h, 4000);
    }
    if (about) part.about = about;
    if (cell.done) part.done = true;
    parts.push(part);
  }
  // Short names of our own, so names of another program cannot be a problem.
  const names = new Map(parts.map(({ id }, i) => [id, "p" + i]));
  for (const cell of cells.values()) {
    if (cell.kind !== "line") continue;
    const from = names.get(cell.source);
    const to = names.get(cell.target);
    if (!from || !to || from === to) {
      left++;
      continue;
    }
    const text = [plain(cell.text, most.text), words.get(cell.id)]
      .filter(Boolean)
      .join(" ")
      .slice(0, most.text);
    const [dx, dy] = offset(cell);
    const via = cell.turns.map(([x, y]): [number, number] => [x + dx, y + dy]);
    const own = (Object.keys(colors) as Color[]).find(
      (color) => colors[color][1] === cell.style.strokeColor?.toLowerCase(),
    );
    links.push({
      ...{ id: "l" + links.length, from, to },
      ...(text ? { text } : {}),
      ...(cell.style.dashed === "1" ? { dashed: true } : {}),
      ...(via.length ? { via } : {}),
      ...(own ? { color: own } : {}),
    });
  }
  return {
    parts: parts.map((part) => ({ ...part, id: names.get(part.id)! })),
    links,
    left,
  };
}
