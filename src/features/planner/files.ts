import { invoke, isTauri } from "@tauri-apps/api/core";
import { msg } from "../../i18n";
import { downloadBlob } from "../pro/downloads";
import type { Diagram } from "./model";
import { toDrawio } from "./drawio";
import { toPdf, toPng, toSvg } from "./picture";

export const formats = {
  drawio: [".drawio", "application/xml"],
  xml: ["XML", "application/xml"],
  svg: ["SVG", "image/svg+xml"],
  png: ["PNG", "image/png"],
  pdf: ["PDF", "application/pdf"],
} as const;
export type Format = keyof typeof formats;

export async function make(diagram: Diagram, format: Format) {
  if (format === "png") return toPng(diagram);
  if (format === "pdf") return toPdf(diagram);
  return new TextEncoder().encode(
    format === "svg" ? toSvg(diagram) : toDrawio(diagram),
  );
}
function base64(bytes: Uint8Array) {
  let text = "";
  for (let i = 0; i < bytes.length; i += 0x8000)
    text += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(text);
}
/** Saves the diagram. Gives false when the learner closes the file window. */
export async function saveDiagram(
  diagram: Diagram,
  format: Format,
  open = false,
) {
  return save(diagram.name, format, await make(diagram, format), open);
}
/** Several diagrams as the pages of one draw.io file. */
export const saveAll = (name: string, diagrams: Diagram[], open = false) =>
  save(name, "drawio", new TextEncoder().encode(toDrawio(...diagrams)), open);
export const saveText = (name: string, text: string) =>
  save(name, "md", new TextEncoder().encode(text));
async function save(
  title: string,
  kind: Format | "md",
  bytes: Uint8Array<ArrayBuffer>,
  open = false,
) {
  if (isTauri())
    try {
      return await invoke<boolean>("save_diagram", {
        name: title,
        kind,
        body: base64(bytes),
        open,
      });
    } catch (error) {
      throw Error(
        typeof error === "string" ? error : msg("Could not save the file."),
      );
    }
  const name = title.replace(/[^\p{L}\p{N} _-]+/gu, " ").trim() || "Diagram";
  downloadBlob(
    new Blob([bytes], {
      type: kind === "md" ? "text/markdown" : formats[kind][1],
    }),
    `${name}.${kind}`,
  );
  return true;
}
