import { msg } from "../../i18n";
import type { Engine, Setting } from "../workspace/parts";
import { isNumber } from "../workspace/saved-work";
import {
  blendOf,
  blendStart,
  blends,
  cameraAt,
  lengths,
  letters,
  lineStart,
  maxShots,
  total,
  type Join,
  type Move,
  type Pace,
  type Shot,
  type Size,
  type Subject,
} from "./model";
import { cuesOf, tooShort } from "./subtitles";

type Choice<T> = readonly (readonly [T, string, string])[];
export const subjects: readonly (readonly [Subject, string])[] = [
  ["hero", msg("Hero")],
  ["monster", msg("Monster")],
  ["tower", msg("Tower")],
];
export const sizes: Choice<Size> = [
  [
    "wide",
    msg("Wide"),
    msg("Shows the place around the subject. Good for the first shot."),
  ],
  [
    "medium",
    msg("Medium"),
    msg("Shows most of the subject. Good for actions and talking."),
  ],
  [
    "close",
    msg("Close-up"),
    msg("Fills the picture. Good for feelings and small details."),
  ],
];
export const moves: Choice<Move> = [
  ["still", msg("Still"), msg("The camera does not move.")],
  [
    "pan",
    msg("Pan"),
    msg("The camera turns to the side but stays in its place."),
  ],
  [
    "dolly",
    msg("Dolly"),
    msg("The camera moves closer. Near things grow more than the mountains."),
  ],
  [
    "zoom",
    msg("Zoom"),
    msg("The lens changes and the camera stays. Everything grows equally."),
  ],
];
export const joins: Choice<Join> = [
  ["cut", msg("Cut"), msg("Changes at once. Most shots change this way.")],
  [
    "fade",
    msg("Fade"),
    msg(
      "Goes dark, then shows the next shot. Good when time or place changes.",
    ),
  ],
  [
    "blend",
    msg("Blend"),
    msg(
      "The camera moves smoothly to the next shot. Good when both shots are close together.",
    ),
  ],
];

export const paces: Choice<Pace> = [
  [
    "both",
    msg("Ease in and out"),
    msg("Starts and ends slowly, like a real camera."),
  ],
  [
    "linear",
    msg("Linear"),
    msg("The same speed all the way. Good for machines."),
  ],
];

export const words: readonly (readonly [string, string])[] = [
  [
    msg("Shot"),
    msg("What one camera shows, from its start until the next change."),
  ],
  [msg("Sequence"), msg("Shots in order that tell one small part of a story.")],
  [
    msg("Storyboard"),
    msg("One small picture for each shot. It helps you plan before you build."),
  ],
  [
    msg("Blend"),
    msg(
      "One camera turns into the next, so nobody sees a cut. A fade mixes with black instead.",
    ),
  ],
  [
    msg("Dolly or zoom"),
    msg(
      "A dolly moves the camera and a zoom changes the lens. Watch the mountains to see the difference.",
    ),
  ],
  [
    msg("Subtitle"),
    msg("What is said, written on the screen while it is said."),
  ],
  [
    msg("Reading time"),
    msg("One second to find the text, and one more for every 15 letters."),
  ],
];

export const engines: readonly (readonly [Engine, string])[] = [
  ["unity", "Unity 6 + Cinemachine 3"],
  ["unreal", "Unreal Engine 5"],
  ["godot", "Godot 4 (3D)"],
];
/**
 * Setting names were checked on 25 December 2026: Unity in the Timeline 1.8
 * and Cinemachine 3.1 manuals, Unreal in Epic's 5.9 documentation, and Godot
 * in the class list of 4.8. The row about subtitles was checked on 27 December
 * 2026, and the way in Godot was tried and filmed for the course about them.
 */
export const settings: readonly Setting[] = [
  {
    name: msg("Order and cuts"),
    where: {
      unity:
        "Window > Sequencing > Timeline > Cinemachine Track > Cinemachine Shot clips",
      unreal: "Sequencer > Add Track (+) > Camera Cut Track > Add Camera (+)",
      godot: "Camera3D > Current, with a keyframe in an AnimationPlayer",
    },
  },
  {
    name: msg("Blend"),
    where: {
      unity: "Cinemachine Track > overlap two Cinemachine Shot clips",
      unreal:
        "Right-click the Camera Cut Track > Can Blend, then overlap two sections",
      godot:
        "One Camera3D > Position, Rotation and Fov, with keyframes in an AnimationPlayer",
    },
  },
  {
    name: msg("Blend time"),
    where: {
      unity: "Timeline window > length of the overlap",
      unreal: "Camera Cut Track > length of the overlap",
      godot: "Animation panel > time between the two keyframes",
    },
  },
  {
    name: msg("Shot length"),
    where: {
      unity: "Timeline window > select a clip > Inspector > Duration",
      unreal: "Camera Cut Track > drag the edge of a section",
      godot: "Animation panel > move the keyframes of Current",
    },
  },
  {
    name: msg("Zoom"),
    where: {
      unity: "Cinemachine Camera > Lens > Field Of View",
      unreal: "Cine Camera Actor > Current Focal Length",
      godot: "Camera3D > Fov",
    },
  },
  {
    name: msg("Dolly"),
    where: {
      unity: "Cinemachine Spline Dolly component",
      unreal:
        "Place Actors > Cinematic > Camera Rig Rail > Current Position on Rail",
      godot: "Camera3D > Position, with keyframes in an AnimationPlayer",
    },
  },
  {
    name: msg("Fade"),
    where: {
      unity: "Black UI image > Canvas Group > Alpha, with keyframes",
      unreal: "Sequencer > Add Track (+) > Fade Track",
      godot: "Black ColorRect > Color, with keyframes",
    },
  },
  {
    name: msg("Subtitles"),
    where: {
      unity: "Text (TMP) on a Canvas, shown by an Activation Track",
      unreal:
        "Edit > Plugins > Subtitles and Closed Captions, then right-click a Sound Wave > Scripted Actions > Sound > Add Blank Subtitle",
      godot: "Label > Text, with keyframes in an AnimationPlayer",
    },
  },
];

export const goals: readonly {
  name: string;
  hint: string;
  done: (shots: readonly Shot[]) => boolean;
}[] = [
  {
    name: msg("Start with a wide shot and end with a close-up."),
    hint: msg("Choose the last shot, then change its size."),
    done: (shots) =>
      shots.length > 1 &&
      shots[0].size === "wide" &&
      shots[shots.length - 1].size === "close",
  },
  {
    name: msg("Use four shots or more in 8 seconds or less."),
    hint: msg("Short shots feel faster. Add a shot, then make some shorter."),
    done: (shots) => shots.length >= 4 && total(shots) <= 8,
  },
  {
    name: msg("Show the same subject with a dolly and with a zoom."),
    hint: msg("Then play both and watch the mountains."),
    done: (shots) =>
      shots.some(
        (one) =>
          one.move === "dolly" &&
          shots.some(
            (two) => two.move === "zoom" && two.subject === one.subject,
          ),
      ),
  },
  {
    name: msg("Blend from one shot to a different one in 1.5 seconds or more."),
    hint: msg("Choose Blend for the change to the next shot, then its time."),
    done: (shots) =>
      shots.some(
        (shot, i) =>
          blendOf(shots, i) >= 1.5 &&
          JSON.stringify(cameraAt(shot, 1)) !==
            JSON.stringify(cameraAt(shots[i + 1], 0)),
      ),
  },
  {
    name: msg("Write a line for two shots, with enough time to read both."),
    hint: msg("Choose a shot and write what is said."),
    done: (shots) => {
      const cues = cuesOf(shots);
      return cues.length >= 2 && !cues.some(tooShort);
    },
  },
];

export function readShots(data: unknown): readonly Shot[] | undefined {
  if (!Array.isArray(data) || !data.length || data.length > maxShots) return;
  const has = (list: readonly (readonly string[])[], id: string) =>
    list.some((item) => item[0] === id);
  // Older cutscenes have no blends or no words.
  const shots = (data as (Shot | null)[]).map(
    (shot) => shot && { ...blendStart, ...lineStart, ...shot },
  );
  const good = shots.every(
    (shot) =>
      shot &&
      has(subjects, shot.subject) &&
      has(sizes, shot.size) &&
      has(moves, shot.move) &&
      has(joins, shot.join) &&
      has(paces, shot.pace) &&
      isNumber(shot.length, lengths.min, lengths.max) &&
      isNumber(shot.blend, blends.min, blends.max) &&
      isNumber(shot.wait, 0, lengths.max) &&
      ([shot.who, shot.say] as unknown[]).every(
        (words, i) =>
          typeof words === "string" &&
          words.length <= [letters.who, letters.say][i],
      ),
  );
  if (!good) return;
  return (shots as Shot[]).map(
    (
      { subject, size, move, length, join, blend, pace, who, say, wait },
      i,
    ) => ({
      id: i + 1,
      subject,
      size,
      move,
      length,
      join,
      blend,
      pace,
      // A line break could end a subtitle too early.
      who: who.replace(/\s+/g, " "),
      say: say.replace(/\s+/g, " "),
      wait,
    }),
  );
}
