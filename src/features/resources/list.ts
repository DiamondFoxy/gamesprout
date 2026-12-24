import data from "../../../content/resources.json";
import { msg } from "../../i18n";

export type Resource = {
  id: string;
  name: string;
  types: string[];
  /** The kind of licence, for the filter. `licence` is its exact name. */
  family: string;
  licence: string;
  credit: string;
  commercial: string;
  url: string;
  licenceUrl: string;
  about: string;
  note?: string;
  checked: string;
};
export const resources: Resource[] = data;

export const types = [
  ["2d", msg("2D art")],
  ["3d", msg("3D models")],
  ["textures", msg("Textures")],
  ["icons", msg("Icons")],
  ["fonts", msg("Fonts")],
  ["sound", msg("Sounds")],
  ["music", msg("Music")],
  ["tools", msg("Tools")],
  ["engines", msg("Game engines")],
] as const;

export const rules = [
  ["any", msg("Any licence"), () => true],
  ["cc0", msg("CC0 (free for any use)"), (r) => r.family === "cc0"],
  ["no-credit", msg("No credit needed"), (r) => r.credit === "no"],
  ["sell", msg("Allowed in paid games"), (r) => r.commercial === "yes"],
  ["open", msg("Open source"), (r) => r.family === "open"],
] as const satisfies readonly (readonly [
  string,
  string,
  (r: Resource) => boolean,
])[];

export const credit: Record<string, string> = {
  no: msg("Not needed"),
  yes: msg("Needed"),
  notice: msg("Keep the licence text"),
  varies: msg("Check the licence"),
};
export const paid: Record<string, string> = {
  yes: msg("Allowed"),
  no: msg("Not allowed"),
  varies: msg("Check the licence"),
};

/** `translate` lets the search match the words shown on the page too. */
export function findResources(
  query: string,
  type: string,
  rule: string,
  translate: (text: string) => string = (text) => text,
) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const allowed = rules.find(([id]) => id === rule)?.[2] ?? (() => true);
  return resources.filter((item) => {
    if (type !== "all" && !item.types.includes(type)) return false;
    if (!allowed(item)) return false;
    const names = types
      .filter(([id]) => item.types.includes(id))
      .map(([, name]) => name);
    const shown = [item.about, item.note ?? "", ...names];
    const text = [item.name, item.licence, ...shown, ...shown.map(translate)]
      .join(" ")
      .toLowerCase();
    return words.every((word) => text.includes(word));
  });
}
