import { isNumber } from "../workspace/saved-work";

/** The parts that a diagram can have. */
export const shapes = {
  step: { w: 170, h: 56, line: 21 },
  start: { w: 170, h: 52, line: 19 },
  choice: { w: 180, h: 100, line: 14 },
  data: { w: 150, h: 76, line: 18 },
  screen: { w: 170, h: 56, line: 17 },
  service: { w: 170, h: 60, line: 17 },
  note: { w: 190, h: 60, line: 24 },
  title: { w: 190, h: 34, line: 20 },
} as const;
export type Shape = keyof typeof shapes;

/** Fill and border. The text is always dark, so it can be read on each of them. */
export const colors = {
  blue: ["#dae8fc", "#6c8ebf"],
  green: ["#d5e8d4", "#82b366"],
  orange: ["#ffe6cc", "#d79b00"],
  yellow: ["#fff2cc", "#d6b656"],
  red: ["#f8cecc", "#b85450"],
  purple: ["#e1d5e7", "#9673a6"],
  gray: ["#f5f5f5", "#666666"],
} as const;
export type Color = keyof typeof colors;
export const ink = "#1f2430";

export type Part = {
  id: string;
  shape: Shape;
  color: Color;
  text: string;
  /** The upper left corner. */
  x: number;
  y: number;
  /** Only for parts of a file that had a size of their own. */
  w?: number;
  h?: number;
  /** Explains the part. draw.io shows it when the mouse rests on it. */
  about?: string;
  done?: boolean;
};
export type Link = {
  id: string;
  from: string;
  to: string;
  text?: string;
  dashed?: boolean;
  /** Corners of the line. Without them, the line finds its own way. */
  via?: [x: number, y: number][];
  color?: Color;
};
export type Diagram = { name: string; parts: Part[]; links: Link[] };

export const most = {
  parts: 300,
  links: 600,
  text: 200,
  about: 1500,
  name: 60,
};
const reach = 20000;

/** Breaks a text into lines, also in a very long word. */
export function wrap(text: string, length: number) {
  return text.split("\n").flatMap((line) => {
    const lines = [""];
    for (let word of line.split(" ")) {
      while (word.length > length) {
        if (lines[lines.length - 1]) lines.push("");
        lines[lines.length - 1] = word.slice(0, length);
        lines.push("");
        word = word.slice(length);
      }
      const last = lines[lines.length - 1];
      if (!last) lines[lines.length - 1] = word;
      else if (last.length + 1 + word.length <= length)
        lines[lines.length - 1] = last + " " + word;
      else lines.push(word);
    }
    return lines.length > 1 && !lines[lines.length - 1]
      ? lines.slice(0, -1)
      : lines;
  });
}
export const lineHeight = 17;
/** The size and the lines of a part. Every picture and file uses this one. */
export function box(part: Part) {
  const { w: wide, h: high, line } = shapes[part.shape];
  const w = part.w ?? wide;
  const lines = wrap(part.text, Math.max(4, Math.floor((line * w) / wide)));
  const room = part.shape === "choice" ? 56 : part.shape === "data" ? 42 : 22;
  return {
    w,
    h: Math.max(part.h ?? high, lines.length * lineHeight + room),
    lines,
  };
}

export type Side = "top" | "right" | "bottom" | "left";
export type End = { side: Side; at: number; x: number; y: number };
/** A place on the edge of a part. `at` goes from 0 to 1 along the side. */
export function port(part: Part, side: Side, at = 0.5): End {
  const { w, h } = box(part);
  const off = Math.abs(at - 0.5) * 2;
  const across = side === "left" || side === "right";
  // How far the edge is behind the frame of the part at this place.
  const behind = {
    choice: ((across ? w : h) / 2) * off,
    service: across ? 16 * off : 0,
    screen: across ? 16 * (side === "left" ? 1 - at : at) : 0,
    start: across ? (h / 2) * (1 - Math.sqrt(1 - Math.min(1, off) ** 2)) : 0,
  }[part.shape as string];
  const inset = behind ?? 0;
  return {
    side,
    at,
    x:
      part.x +
      (side === "left" ? inset : side === "right" ? w - inset : w * at),
    y:
      part.y +
      (side === "top" ? inset : side === "bottom" ? h - inset : h * at),
  };
}
/** Where a line leaves one part and reaches the other. `pair` is 1 or -1 when a second
 *  line goes the other way, so the two are drawn beside each other. */
export function ends(link: Link, from: Part, to: Part, pair = 0): [End, End] {
  const [a, b] = [box(from), box(to)];
  const { via } = link;
  if (via?.length) {
    const facing = (part: Part, [x, y]: [number, number]) => {
      const { w, h } = box(part);
      const clamp = (value: number) => Math.min(0.95, Math.max(0.05, value));
      if (y > part.y && y < part.y + h)
        return port(
          part,
          x < part.x + w / 2 ? "left" : "right",
          clamp((y - part.y) / h),
        );
      return port(
        part,
        y < part.y + h / 2 ? "top" : "bottom",
        clamp((x - part.x) / w),
      );
    };
    return [facing(from, via[0]), facing(to, via[via.length - 1])];
  }
  const x = to.x + b.w / 2 - (from.x + a.w / 2);
  const y = to.y + b.h / 2 - (from.y + a.h / 2);
  const overX = Math.abs(x) - (a.w + b.w) / 2;
  const overY = Math.abs(y) - (a.h + b.h) / 2;
  const at = 0.5 + pair * 0.22;
  const between = (one: Side, other: Side): [End, End] => {
    const down = one === "top" || one === "bottom";
    const off = down ? x : y;
    // Parts that are nearly in one row get a straight line without a small step in it.
    const straight = one !== other && !pair && Math.abs(off) < 12;
    return [
      port(from, one, at),
      port(to, other, straight ? at - off / (down ? b.w : b.h) : at),
    ];
  };
  // Parts below each other with others in between: go around on the right.
  if (Math.abs(x) < 20 && overY > 90) return between("right", "right");
  if (overY >= 0 && (overX < 0 || overY > overX))
    return y > 0 ? between("bottom", "top") : between("top", "bottom");
  return x > 0 ? between("right", "left") : between("left", "right");
}
/** 1 or -1 for two lines in opposite directions, and 0 for a single one. */
export function pairOf(link: Link, links: readonly Link[]) {
  const back = links.findIndex(
    ({ from, to }) => from === link.to && to === link.from,
  );
  return back < 0 ? 0 : links.indexOf(link) < back ? -1 : 1;
}
export function bounds({ parts, links }: Diagram) {
  if (!parts.length) return { x: 0, y: 0, w: 400, h: 200 };
  const turns = links.flatMap(({ via = [] }) => via);
  const across = turns.map(([x]) => x);
  const down = turns.map(([, y]) => y);
  const x = Math.min(...parts.map((part) => part.x), ...across);
  const y = Math.min(...parts.map((part) => part.y), ...down);
  return {
    x,
    y,
    w: Math.max(...parts.map((part) => part.x + box(part).w), ...across) - x,
    h: Math.max(...parts.map((part) => part.y + box(part).h), ...down) - y,
  };
}

/** The outline of a shape. The second path is only drawn as a line. */
export function outline(shape: Shape, w: number, h: number): [string, string?] {
  const round = (r: number) =>
    `M${r} 0H${w - r}A${r} ${r} 0 0 1 ${w} ${r}V${h - r}A${r} ${r} 0 0 1 ${w - r} ${h}H${r}A${r} ${r} 0 0 1 0 ${h - r}V${r}A${r} ${r} 0 0 1 ${r} 0Z`;
  switch (shape) {
    case "start":
      return [round(Math.min(w, h) / 2)];
    case "choice":
      return [`M${w / 2} 0L${w} ${h / 2}L${w / 2} ${h}L0 ${h / 2}Z`];
    case "data":
      return [
        `M0 12A${w / 2} 12 0 0 1 ${w} 12V${h - 12}A${w / 2} 12 0 0 1 0 ${h - 12}Z`,
        `M0 12A${w / 2} 12 0 0 0 ${w} 12`,
      ];
    case "screen":
      return [`M16 0H${w}L${w - 16} ${h}H0Z`];
    case "service":
      return [`M16 0H${w - 16}L${w} ${h / 2}L${w - 16} ${h}H16L0 ${h / 2}Z`];
    case "note":
      return [`M0 0H${w - 14}L${w} 14V${h}H0Z`, `M${w - 14} 0V14H${w}`];
    case "title":
      return [""];
    default:
      return [round(8)];
  }
}

export const newId = () => crypto.randomUUID().slice(0, 8);
/** A free place for a new part, near the wanted one. */
export function freePlace({ parts }: Diagram, x: number, y: number) {
  const at = { x: Math.round(x / 10) * 10, y: Math.round(y / 10) * 10 };
  while (
    parts.some(
      (part) => Math.abs(part.x - at.x) < 30 && Math.abs(part.y - at.y) < 30,
    )
  ) {
    at.x += 30;
    at.y += 30;
  }
  return at;
}
export function canLink({ links }: Diagram, from: string, to: string) {
  return (
    from !== to &&
    links.length < most.links &&
    !links.some((link) => link.from === from && link.to === to)
  );
}
export const without = (
  diagram: Diagram,
  parts: readonly string[],
  links: readonly string[] = [],
): Diagram => ({
  ...diagram,
  parts: diagram.parts.filter(({ id }) => !parts.includes(id)),
  links: diagram.links.filter(
    ({ id, from, to }) =>
      !links.includes(id) && !parts.includes(from) && !parts.includes(to),
  ),
});
/** Moves parts. Lines with fixed corners at them find a new way. */
export const moved = (
  diagram: Diagram,
  places: ReadonlyMap<string, { x: number; y: number }>,
): Diagram => ({
  ...diagram,
  parts: diagram.parts.map((part) => {
    const place = places.get(part.id);
    return place ? { ...part, ...place } : part;
  }),
  links: diagram.links.map((link) => {
    if (!link.via || !(places.has(link.from) || places.has(link.to)))
      return link;
    const free = { ...link };
    delete free.via;
    return free;
  }),
});
export const progress = ({ parts }: Diagram) => {
  const real = parts.filter(
    ({ shape }) => shape !== "title" && shape !== "note",
  );
  return { done: real.filter(({ done }) => done).length, all: real.length };
};

const isText = (value: unknown, longest: number): value is string =>
  typeof value === "string" && value.length <= longest;
/** Checks a diagram from the storage or a file. Nothing comes back when it is broken. */
export function readDiagram(data: unknown): Diagram | undefined {
  const { name, parts, links } = (data ?? {}) as Partial<Diagram>;
  if (
    !isText(name, most.name) ||
    !Array.isArray(parts) ||
    !Array.isArray(links) ||
    parts.length > most.parts ||
    links.length > most.links
  )
    return;
  const ids = new Set<string>();
  const size = (value: unknown) =>
    value === undefined || isNumber(value, 20, 4000);
  for (const part of parts as (Part | null)[]) {
    if (
      !part ||
      !isText(part.id, 60) ||
      ids.has(part.id) ||
      !Object.hasOwn(shapes, part.shape) ||
      !Object.hasOwn(colors, part.color) ||
      !isText(part.text, most.text) ||
      !isNumber(part.x, -reach, reach) ||
      !isNumber(part.y, -reach, reach) ||
      !size(part.w) ||
      !size(part.h) ||
      (part.about !== undefined && !isText(part.about, most.about))
    )
      return;
    ids.add(part.id);
  }
  const seen = new Set<string>();
  for (const link of links as (Link | null)[]) {
    if (
      !link ||
      !isText(link.id, 60) ||
      seen.has(link.id) ||
      !ids.has(link.from) ||
      !ids.has(link.to) ||
      (link.text !== undefined && !isText(link.text, most.text)) ||
      (link.color !== undefined && !Object.hasOwn(colors, link.color)) ||
      (link.via !== undefined &&
        (!Array.isArray(link.via) ||
          link.via.length > 30 ||
          link.via.some(
            (corner) =>
              !Array.isArray(corner) ||
              corner.length !== 2 ||
              corner.some((value) => !isNumber(value, -reach, reach)),
          )))
    )
      return;
    seen.add(link.id);
  }
  // Only the known fields, so nothing else is carried along.
  return {
    name,
    parts: parts.map(({ id, shape, color, text, x, y, w, h, about, done }) => ({
      ...{ id, shape, color, text, x, y },
      ...(w === undefined ? {} : { w }),
      ...(h === undefined ? {} : { h }),
      ...(about ? { about } : {}),
      ...(done === true ? { done } : {}),
    })),
    links: links.map(({ id, from, to, text, dashed, via, color }) => ({
      ...{ id, from, to },
      ...(text ? { text } : {}),
      ...(dashed === true ? { dashed } : {}),
      ...(via?.length ? { via } : {}),
      ...(color ? { color } : {}),
    })),
  };
}

type Row = [
  id: string,
  shape: Shape,
  color: Color,
  text: string,
  column: number,
  row: number,
  about: string,
];
/** Writes a diagram in short: parts in columns and rows, and lines as "a>b:text". */
export function draw(
  name: string,
  rows: readonly Row[],
  lines: string,
): Diagram {
  return {
    name,
    parts: rows.map(([id, shape, color, text, column, row, about]) => {
      const part: Part = { id, shape, color, text, x: 0, y: 0, about };
      const { w, h } = box(part);
      return { ...part, x: column * 280 - w / 2, y: row * 120 - h / 2 };
    }),
    links: lines.split(";").map((line, i) => {
      const [, from, dashed, to, text] =
        /^\s*(\w+)(~?)>(\w+)(?::(.+))?$/.exec(line) ?? [];
      return {
        ...{ id: "l" + i, from, to },
        ...(text ? { text } : {}),
        ...(dashed ? { dashed: true } : {}),
      };
    }),
  };
}
