import { getSmoothStepPath, Position } from "@xyflow/react";
import { msg } from "../../i18n";
import {
  bounds,
  box,
  colors,
  ends,
  ink,
  lineHeight,
  outline,
  pairOf,
  type Diagram,
  type Link,
  type Part,
} from "./model";

const places = {
  top: Position.Top,
  right: Position.Right,
  bottom: Position.Bottom,
  left: Position.Left,
};
/** A line with corners, slightly rounded. */
function corners(points: { x: number; y: number }[]) {
  let path = `M${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length - 1; i++) {
    const [a, b, c] = [points[i - 1], points[i], points[i + 1]];
    const step = (to: { x: number; y: number }) => {
      const long = Math.hypot(to.x - b.x, to.y - b.y);
      const part = long ? Math.min(8, long / 2) / long : 0;
      return `${b.x + (to.x - b.x) * part} ${b.y + (to.y - b.y) * part}`;
    };
    path += `L${step(a)}Q${b.x} ${b.y} ${step(c)}`;
  }
  const last = points[points.length - 1];
  return path + `L${last.x} ${last.y}`;
}
/** The way of a line, and the place of its text. The editor draws the same one. */
export function route(link: Link, from: Part, to: Part, pair = 0) {
  const [start, end] = ends(link, from, to, pair);
  if (link.via?.length) {
    const points = [start, ...link.via.map(([x, y]) => ({ x, y })), end];
    // The text sits on the longest piece.
    let best = 1;
    const long = (i: number) =>
      Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
    for (let i = 2; i < points.length; i++) if (long(i) > long(best)) best = i;
    return {
      path: corners(points),
      x: (points[best].x + points[best - 1].x) / 2,
      y: (points[best].y + points[best - 1].y) / 2,
    };
  }
  const [path, x, y] = getSmoothStepPath({
    sourceX: start.x,
    sourceY: start.y,
    sourcePosition: places[start.side],
    targetX: end.x,
    targetY: end.y,
    targetPosition: places[end.side],
    borderRadius: 10,
  });
  return { path, x, y };
}
export const lineColor = (link: Link) =>
  link.color ? colors[link.color][1] : "#4a5568";

const escape = (text: string) =>
  text
    // Signs that XML does not allow.
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
export { escape as escapeXml };

const fonts = "Inter, 'Segoe UI', Tahoma, Arial, sans-serif";
const margin = 24;

function drawPart(part: Part) {
  const { w, h, lines } = box(part);
  const [fill, border] = colors[part.color];
  const [shape, extra] = outline(part.shape, w, h);
  const title = part.shape === "title";
  const top =
    h / 2 -
    ((lines.length - 1) * lineHeight) / 2 +
    (part.shape === "data" ? 6 : 0);
  return (
    `<g transform="translate(${part.x} ${part.y})">` +
    (part.about ? `<title>${escape(part.about)}</title>` : "") +
    (shape &&
      `<path d="${shape}" fill="${fill}" stroke="${border}" stroke-width="1.5"/>`) +
    (extra
      ? `<path d="${extra}" fill="none" stroke="${border}" stroke-width="1.5"/>`
      : "") +
    lines
      .map(
        (line, i) =>
          `<text x="${w / 2}" y="${top + i * lineHeight}" dominant-baseline="central" text-anchor="middle" font-size="${title ? 15 : 13}"${title ? ' font-weight="700"' : ""} fill="${ink}">${escape(line)}</text>`,
      )
      .join("") +
    (part.done
      ? `<circle cx="${w - 4}" cy="4" r="9" fill="#1f7a3d"/><path d="M${w - 8} 4l3 3l6 -6" fill="none" stroke="#fff" stroke-width="2"/>`
      : "") +
    "</g>"
  );
}
function drawLink(link: Link, parts: Map<string, Part>, links: Link[]) {
  const { path, x, y } = route(
    link,
    parts.get(link.from)!,
    parts.get(link.to)!,
    pairOf(link, links),
  );
  const color = lineColor(link);
  const wide = (link.text?.length ?? 0) * 6.4 + 10;
  return {
    line: `<path d="${path}" fill="none" stroke="${color}" stroke-width="1.5"${link.dashed ? ' stroke-dasharray="6 4"' : ""} marker-end="url(#arrow-${color.slice(1)})"/>`,
    text: link.text
      ? `<g><rect x="${x - wide / 2}" y="${y - 9}" width="${wide}" height="18" rx="4" fill="#fff"/><text x="${x}" y="${y}" dominant-baseline="central" text-anchor="middle" font-size="11" fill="${ink}">${escape(link.text)}</text></g>`
      : "",
  };
}

/** The whole diagram as a picture on white, so it can be printed. */
export function toSvg(diagram: Diagram) {
  const parts = new Map(diagram.parts.map((part) => [part.id, part]));
  const { x, y, w, h } = bounds(diagram);
  // Lines can go around parts on the right side.
  const view = [x - margin, y - margin, w + margin * 2 + 20, h + margin * 2];
  const links = diagram.links.map((link) =>
    drawLink(link, parts, diagram.links),
  );
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view.join(" ")}" width="${view[2]}" height="${view[3]}" font-family="${fonts}">` +
    `<title>${escape(diagram.name)}</title>` +
    `<defs>${[...new Set(diagram.links.map(lineColor))].map((color) => `<marker id="arrow-${color.slice(1)}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${color}"/></marker>`).join("")}</defs>` +
    `<rect x="${view[0]}" y="${view[1]}" width="${view[2]}" height="${view[3]}" fill="#fff"/>` +
    links.map(({ line }) => line).join("") +
    diagram.parts.map(drawPart).join("") +
    links.map(({ text }) => text).join("") +
    "</svg>"
  );
}
export const svgAddress = (svg: string) =>
  "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);

const biggest = 8000;
/** A PNG picture, twice as sharp as the screen where the size allows it. */
export async function toPng(diagram: Diagram) {
  const { w, h } = bounds(diagram);
  const wide = w + margin * 2 + 20;
  const high = h + margin * 2;
  const scale = Math.min(2, biggest / wide, biggest / high);
  const image = new Image();
  image.src = svgAddress(toSvg(diagram));
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(wide * scale);
  canvas.height = Math.round(high * scale);
  canvas.getContext("2d")!.drawImage(image, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((done) =>
    canvas.toBlob(done, "image/png"),
  );
  if (!blob)
    throw Error(msg("The picture could not be made. Try a smaller diagram."));
  return new Uint8Array(await blob.arrayBuffer());
}
/** One page as large as the diagram. It holds the picture, so every script is shown. */
export async function toPdf(diagram: Diagram) {
  const { PDFDocument } = await import("pdf-lib");
  const pdf = await PDFDocument.create();
  pdf.setTitle(diagram.name);
  const image = await pdf.embedPng(await toPng(diagram));
  const scale = Math.min(1, 1600 / image.width, 1600 / image.height);
  const [w, h] = [image.width * scale, image.height * scale];
  pdf.addPage([w, h]).drawImage(image, { x: 0, y: 0, width: w, height: h });
  return new Uint8Array(await pdf.save());
}
