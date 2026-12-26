import { msg } from "../../i18n";
import type tours from "./tours.json";

/** The sentence that starts each part of a video, and the name of the part. */
export const chapters: Record<keyof typeof tours, [number, string][]> = {
  physics: [
    [0, msg("The first throw")],
    [1, msg("Change the values")],
    [4, msg("Compare and practise")],
  ],
  joints: [
    [0, msg("Rope")],
    [3, msg("Spring")],
    [5, msg("Rod")],
  ],
  animation: [
    [0, msg("Keyframes")],
    [3, msg("Easing")],
    [4, msg("Frame rate")],
  ],
  sprites: [
    [0, msg("Find the grid")],
    [3, msg("Play the walk")],
    [5, msg("Your own picture")],
  ],
  bones: [
    [0, msg("Turn each bone")],
    [3, msg("Pull the hand")],
  ],
  "3d": [
    [0, msg("Look around")],
    [2, msg("Move, turn and stretch")],
    [5, msg("Other engines")],
  ],
  cinematics: [
    [0, msg("Shots and sizes")],
    [3, msg("Camera movement")],
    [4, msg("From shot to shot")],
  ],
  planner: [
    [0, msg("Open and read")],
    [2, msg("Change a diagram")],
    [6, msg("Save it")],
  ],
  assistant: [
    [0, msg("Ask a question")],
    [3, msg("Errors and ideas")],
  ],
};
