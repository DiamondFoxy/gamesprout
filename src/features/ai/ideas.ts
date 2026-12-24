import { msg, tr } from "../../i18n";
/** Offline idea generator: original combinations, repeatable from a seed. */
const genres = [
  msg("platformer"),
  msg("puzzle game"),
  msg("top-down shooter"),
  msg("farming game"),
  msg("racing game"),
  msg("tower defense game"),
  msg("rhythm game"),
  msg("survival game"),
  msg("stealth game"),
  msg("card battler"),
  msg("fishing game"),
  msg("delivery game"),
];
const twists = [
  msg("the level is built from the last run's mistakes"),
  msg("every jump costs a memory"),
  msg("sound is the only way to see"),
  msg("you play the final boss's assistant"),
  msg("gravity follows the camera"),
  msg("enemies become your crew when you feed them"),
  msg("time only moves while you are in the air"),
  msg("the map shrinks each time you save"),
  msg("you can only move by throwing things"),
  msg("each tool works twice, then becomes a pet"),
  msg("shadows are solid and lights are doors"),
  msg("you swap bodies with whatever you touch"),
];
const places = [
  msg("a lighthouse at the bottom of the sea"),
  msg("a market that opens only during storms"),
  msg("a library that rewrites itself"),
  msg("a tiny town on a whale's back"),
  msg("an abandoned space station garden"),
  msg("a clock tower with a forest inside"),
  msg("a desert where the sand remembers footprints"),
  msg("a train that never reaches the last stop"),
  msg("a paper city that fears rain"),
  msg("a mountain made of old game consoles"),
];
const heroes = [
  msg("a retired map maker"),
  msg("a nervous repair robot"),
  msg("a baker with a borrowed sword"),
  msg("a lost radio signal"),
  msg("twin foxes who share one shadow"),
  msg("a trainee ghost"),
  msg("a courier who can't read maps"),
  msg("a gardener of glowing moss"),
];
const goals = [
  msg("bring the lights back on, one room at a time"),
  msg("deliver seven letters before sunrise"),
  msg("win back the town's stolen colours"),
  msg("find out who keeps resetting the world"),
  msg("build a home out of what the storm leaves"),
  msg("teach the last machine to play"),
];
const starts = [
  "Lantern",
  "Paper",
  "Echo",
  "Moss",
  "Copper",
  "Tide",
  "Ember",
  "Hollow",
  "Velvet",
  "Static",
  "Juniper",
  "Marrow",
];
const ends = [
  "drift",
  "keeper",
  "circuit",
  "burrow",
  "parade",
  "signal",
  "orchard",
  "fall",
  "harbor",
  "relay",
  "thief",
  "bloom",
];
const tests = [
  msg("Build one room with only the main rule. Is it fun for one minute?"),
  msg("Ask a friend to play without help. Where do they get stuck?"),
  msg("Make the first level with squares and circles only."),
  msg(
    "Write the three things the player does most, then prototype only those.",
  ),
];

export interface Idea {
  name: string;
  genre: string;
  pitch: string;
  mechanic: string;
  character: string;
  level: string;
  goal: string;
  firstTest: string;
}
export const ideaGenres = genres;
export function makeIdea(seed: number, genre = ""): Idea {
  // A small seeded generator (mulberry32), so an idea can be shown again.
  let state = seed >>> 0;
  const pick = (list: string[]) => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return list[((t ^ (t >>> 14)) >>> 0) % list.length];
  };
  const kind = genre || pick(genres);
  const mechanic = pick(twists);
  const place = pick(places);
  const hero = pick(heroes);
  const goal = pick(goals);
  const upper = (text: string) =>
    text.replace(/^./, (c) => c.toUpperCase()) + ".";
  return {
    name: `${pick(starts)} ${pick(ends).replace(/^./, (c) => c.toUpperCase())}`,
    genre: kind,
    pitch: tr("A {genre} where {twist}.", {
      genre: tr(kind),
      twist: tr(mechanic),
    }),
    mechanic: upper(tr(mechanic)),
    character: upper(tr(hero)),
    level: tr("Start in {place}.", { place: tr(place) }),
    goal: upper(tr(goal)),
    firstTest: tr(pick(tests)),
  };
}
