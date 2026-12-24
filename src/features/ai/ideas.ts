/** Offline idea generator: original combinations, repeatable from a seed. */
const genres = [
  "platformer",
  "puzzle game",
  "top-down shooter",
  "farming game",
  "racing game",
  "tower defense game",
  "rhythm game",
  "survival game",
  "stealth game",
  "card battler",
  "fishing game",
  "delivery game",
];
const twists = [
  "the level is built from the last run's mistakes",
  "every jump costs a memory",
  "sound is the only way to see",
  "you play the final boss's assistant",
  "gravity follows the camera",
  "enemies become your crew when you feed them",
  "time only moves while you are in the air",
  "the map shrinks each time you save",
  "you can only move by throwing things",
  "each tool works twice, then becomes a pet",
  "shadows are solid and lights are doors",
  "you swap bodies with whatever you touch",
];
const places = [
  "a lighthouse at the bottom of the sea",
  "a market that opens only during storms",
  "a library that rewrites itself",
  "a tiny town on a whale's back",
  "an abandoned space station garden",
  "a clock tower with a forest inside",
  "a desert where the sand remembers footprints",
  "a train that never reaches the last stop",
  "a paper city that fears rain",
  "a mountain made of old game consoles",
];
const heroes = [
  "a retired map maker",
  "a nervous repair robot",
  "a baker with a borrowed sword",
  "a lost radio signal",
  "twin foxes who share one shadow",
  "a trainee ghost",
  "a courier who can't read maps",
  "a gardener of glowing moss",
];
const goals = [
  "bring the lights back on, one room at a time",
  "deliver seven letters before sunrise",
  "win back the town's stolen colours",
  "find out who keeps resetting the world",
  "build a home out of what the storm leaves",
  "teach the last machine to play",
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
  "Build one room with only the main rule. Is it fun for one minute?",
  "Ask a friend to play without help. Where do they get stuck?",
  "Make the first level with squares and circles only.",
  "Write the three things the player does most, then prototype only those.",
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
  return {
    name: `${pick(starts)} ${pick(ends).replace(/^./, (c) => c.toUpperCase())}`,
    genre: kind,
    pitch: `A ${kind} where ${mechanic}.`,
    mechanic: mechanic.replace(/^./, (c) => c.toUpperCase()) + ".",
    character: hero.replace(/^./, (c) => c.toUpperCase()) + ".",
    level: `Start in ${place}.`,
    goal: goal.replace(/^./, (c) => c.toUpperCase()) + ".",
    firstTest: pick(tests),
  };
}
