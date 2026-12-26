import { msg } from "../../i18n";
import type { Color, Shape } from "./model";

export const shapeWords: Record<Shape, [name: string, meaning: string]> = {
  step: [msg("Step"), msg("Something that happens, or a system of the game.")],
  start: [msg("Start or end"), msg("Where a diagram begins or stops.")],
  choice: [
    msg("Question"),
    msg("A decision. Write the answers on the lines that leave it."),
  ],
  data: [
    msg("Data"),
    msg("Something that is kept: a file, a list or a table."),
  ],
  screen: [
    msg("Input or screen"),
    msg("What the player presses, sees or hears."),
  ],
  service: [
    msg("Service"),
    msg("Something that works for many others, like a server or events."),
  ],
  note: [msg("Note"), msg("A remark. It needs no lines.")],
  title: [msg("Heading"), msg("The name of a column or a group.")],
};
export const colorNames: Record<Color, string> = {
  blue: msg("Blue"),
  green: msg("Green"),
  orange: msg("Orange"),
  yellow: msg("Yellow"),
  red: msg("Red"),
  purple: msg("Purple"),
  gray: msg("Gray"),
};
