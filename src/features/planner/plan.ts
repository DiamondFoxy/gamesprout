// Everything that follows from a choice of systems: diagrams, checklist and size.
import { msg } from "../../i18n";
import { engineNames, guide, systemsDiagram, type Guide } from "./games";
import { complete, styleOf, type Choice } from "./idea";
import { box, type Color, type Diagram, type Part, type Shape } from "./model";
import { systems, type System, type SystemId } from "./systems";

/** How much work a system is, from 1 to 5, for one person who does it the first time. */
const weights: Partial<Record<SystemId, number>> = {
  ...{ input: 1, camera: 1, hud: 1, score: 1, undo: 1, chat: 2, tutorial: 1 },
  ...{ menus: 2, audio: 2, save: 2, health: 1, movement: 2, animation: 3 },
  ...{ melee: 3, shooting: 3, combos: 4, abilities: 3, vehicle: 3, stamina: 2 },
  ...{ stealth: 3, grid: 2, rounds: 2, quests: 3, dialogue: 2, inventory: 3 },
  ...{ crafting: 2, economy: 3, levels: 2, loot: 2, building: 4, crops: 2 },
  ...{
    waves: 2,
    towers: 2,
    units: 4,
    tech: 3,
    simulation: 4,
    beat: 3,
    story: 3,
  },
  ...{ enemies: 3, navigation: 2, npcs: 3, map: 3, track: 3, generator: 4 },
  ...{ streaming: 4, daytime: 2, zone: 2, physics: 2, secrets: 2, fear: 2 },
  ...{
    server: 5,
    sync: 5,
    rollback: 5,
    matchmaking: 3,
    accounts: 3,
    database: 4,
  },
};
export const weightOf = (id: SystemId) => weights[id] ?? 2;

const phaseNames = {
  prototype: msg("Prototype"),
  online: msg("Online test"),
  playable: msg("First level"),
  content: msg("More systems"),
  polish: msg("Finish"),
} as const;
export type Phase = keyof typeof phaseNames;
export const phaseLabel = (phase: Phase) => phaseNames[phase];
/** Why the work has this order. Lesson text, in English. */
export const phaseWhy: Record<Phase, string> = {
  prototype:
    "Only simple boxes and the main action. Go on when it is fun for five minutes.",
  online:
    "Connect two players before you build more. Adding a network later changes nearly every script.",
  playable: "One short level from start to end, with a way to win and to lose.",
  content: "Add one system at a time, and play after each one.",
  polish:
    "Everything that players expect but do not talk about. Test with people who have never seen the game.",
};
const first: SystemId[] = [
  ...(["input", "movement", "camera", "vehicle", "grid", "beat"] as const),
  ...(["towers", "units", "combos", "shooting", "building", "crops"] as const),
];
const second: SystemId[] = [
  ...(["health", "melee", "enemies", "navigation", "map", "track"] as const),
  ...([
    "waves",
    "rounds",
    "score",
    "hud",
    "physics",
    "stealth",
    "npcs",
  ] as const),
  ...(["dialogue", "economy", "simulation"] as const),
];
const last: SystemId[] = ["animation", "menus", "audio", "save", "tutorial"];

export function phaseOf(id: SystemId): Phase {
  if (systems[id].group === "online")
    return ["server", "sync", "rollback"].includes(id) ? "online" : "content";
  if (first.includes(id)) return "prototype";
  if (second.includes(id)) return "playable";
  return last.includes(id) ? "polish" : "content";
}
export function phases({ parts }: Choice): [Phase, SystemId[]][] {
  return (Object.keys(phaseNames) as Phase[])
    .map((phase): [Phase, SystemId[]] => [
      phase,
      parts.filter((id) => phaseOf(id) === phase),
    ])
    .filter(([, own]) => own.length);
}

export const sizes = {
  small: msg("Small"),
  medium: msg("Medium"),
  large: msg("Large"),
  huge: msg("Very large"),
} as const;
export type Size = keyof typeof sizes;
/** A rough size. It counts work, and promises no time. */
export function estimate(choice: Choice) {
  const sum = choice.parts.reduce((all, id) => all + weightOf(id), 0);
  // Models, rigs and light take longer than flat pictures.
  const points = Math.round(sum * (choice.view === "3d" ? 1.3 : 1));
  const size: Size =
    points < 25
      ? "small"
      : points < 45
        ? "medium"
        : points < 75
          ? "large"
          : "huge";
  const hardest = [...choice.parts]
    .sort((a, b) => weightOf(b) - weightOf(a))
    .filter((id) => weightOf(id) >= 3)
    .slice(0, 5);
  /** Parts that can wait for a second version: not named, and not needed by a named one. */
  const named = new Set(
    complete(
      (Object.keys(choice.because) as SystemId[]).filter((id) =>
        choice.parts.includes(id),
      ),
    ),
  );
  const later =
    size === "small"
      ? []
      : choice.parts.filter(
          (id) =>
            !named.has(id) && phaseOf(id) === "content" && weightOf(id) >= 2,
        );
  return { points, size, hardest, later };
}

const at = (
  id: string,
  shape: Shape,
  color: Color,
  text: string,
  x: number,
  y: number,
  about?: string,
): Part => {
  const part: Part = {
    ...{ id, shape, color, text, x: 0, y: 0 },
    ...(about ? { about } : {}),
  };
  const { w, h } = box(part);
  return { ...part, x: Math.round(x - w / 2), y: Math.round(y - h / 2) };
};
const line = (from: string, to: string, text?: string, dashed?: boolean) => ({
  ...{ id: `${from}-${to}`, from, to },
  ...(text ? { text } : {}),
  ...(dashed ? { dashed } : {}),
});

/** The order of the work: one column for each phase. */
export function roadmap(choice: Choice): Diagram {
  const all = phases(choice);
  const parts: Part[] = [];
  const links: Diagram["links"] = [];
  const colors: Record<Phase, Color> = {
    ...{ prototype: "green", online: "purple", playable: "blue" },
    ...{ content: "orange", polish: "yellow" },
  };
  all.forEach(([phase, own], column) => {
    const x = column * 270;
    const color = colors[phase];
    parts.push(
      at(phase, "start", color, phaseNames[phase], x, 0, phaseWhy[phase]),
    );
    if (column) links.push(line(all[column - 1][0], phase));
    own.forEach((id, row) => {
      parts.push(
        at(
          "r-" + id,
          "step",
          color,
          systems[id].name,
          x,
          100 + row * 80,
          "Finished when: " + systems[id].what,
        ),
      );
      links.push(line(row ? "r-" + own[row - 1] : phase, "r-" + id));
    });
  });
  const x = all.length * 270;
  parts.push(
    at(
      "test",
      "choice",
      "red",
      "Do new players enjoy it?",
      x,
      0,
      "Watch at least five people who do not know the game. Do not help them.",
    ),
    at(
      "release",
      "start",
      "green",
      "Release",
      x,
      145,
      "Make a release build, check it on a clean computer, and prepare the store page weeks before.",
    ),
  );
  links.push(
    line(all[all.length - 1][0], "test"),
    line("test", "release", "yes"),
  );
  return { name: `${choice.name}: roadmap`.slice(0, 60), parts, links };
}

/** What the player does again and again. */
export function flow(choice: Choice): Diagram {
  const style = styleOf(choice.style);
  const has = (id: SystemId) => choice.parts.includes(id);
  const reward = has("loot")
    ? "Find something better"
    : has("levels")
      ? "Get experience"
      : has("economy")
        ? "Earn money"
        : has("score")
          ? "Get points"
          : "See what changed";
  const stronger = has("abilities")
    ? "Unlock an ability"
    : has("economy")
      ? "Buy or improve something"
      : has("crafting")
        ? "Make something new"
        : "Try something harder";
  const steps: [string, Shape, Color, string][] = [
    [
      "Start",
      "start",
      "green",
      "The first screen. A new player should be here after a few seconds.",
    ],
    [
      style.player[0],
      "screen",
      "green",
      "What the player does most of the time. It has to feel good without any reward.",
    ],
    [
      style.mechanics[0],
      "step",
      "blue",
      "The main mechanic of this kind of game.",
    ],
    [
      style.mechanics[1],
      "step",
      "blue",
      "The second mechanic. It should change how the first one is used.",
    ],
  ];
  const [a, b, c, d] = steps.map(([text, shape, color, about], i) =>
    at("f" + i, shape, color, text, i * 270, 0, about),
  );
  const parts = [
    ...[a, b, c, d],
    at(
      "won",
      "choice",
      "orange",
      "Did it work?",
      810,
      140,
      "The game answers at once, with a picture and a sound.",
    ),
    at(
      "reward",
      "step",
      "yellow",
      reward,
      540,
      140,
      "A reason to do it again. Change the size of the reward from time to time.",
    ),
    at(
      "stronger",
      "step",
      "purple",
      stronger,
      270,
      140,
      "The player chooses what comes next.",
    ),
    at(
      "again",
      "step",
      "red",
      "Learn why and try again",
      810,
      280,
      "Show what went wrong. Starting again must take less than three seconds.",
    ),
  ];
  return {
    name: `${choice.name}: gameplay`.slice(0, 60),
    parts,
    links: [
      line("f0", "f1"),
      line("f1", "f2"),
      line("f2", "f3"),
      line("f3", "won"),
      line("won", "reward", "yes"),
      line("won", "again", "no"),
      line("reward", "stronger"),
      line("stronger", "f1", "again"),
      {
        ...line("again", "f1"),
        via: [
          [135, 280],
          [135, 0],
        ],
      },
    ],
  };
}

/** Which computers take part. Nothing for a game that is played alone. */
export function network(choice: Choice): Diagram | undefined {
  if (choice.online === "none") return;
  const name = `${choice.name}: network`.slice(0, 60);
  const has = (id: SystemId) => choice.parts.includes(id);
  const sent = has("vehicle")
    ? "steering"
    : has("units")
      ? "commands"
      : has("combos")
        ? "keys"
        : "input";
  if (choice.online === "friends")
    return {
      name,
      parts: [
        at(
          "host",
          "service",
          "blue",
          "Player 1 is the host",
          0,
          0,
          "This device also runs the rules. When this player leaves, the game ends, or another player takes over.",
        ),
        at(
          "two",
          "screen",
          "green",
          "Player 2",
          -280,
          140,
          "Shows the own character at once, and corrects it when the host disagrees.",
        ),
        at(
          "three",
          "screen",
          "green",
          "Player 3",
          0,
          140,
          "Joins with a code or an invitation.",
        ),
        at(
          "four",
          "screen",
          "green",
          "Player 4",
          280,
          140,
          "Begin with two players. Four are twice as much to test.",
        ),
        at(
          "relay",
          "service",
          "purple",
          "Relay service",
          280,
          0,
          "Connects players at home, whose routers block direct connections. Engines and stores offer one.",
        ),
        at(
          "save",
          "data",
          "yellow",
          "Saved game of the host",
          -280,
          0,
          "Only the host saves the world. Each player can keep the own character.",
        ),
      ],
      links: [
        line("two", "host", sent),
        line("three", "host", sent),
        line("four", "host", sent),
        line("relay", "host", "helps", true),
        line("host", "save"),
      ],
    };
  return {
    name,
    parts: [
      at(
        "players",
        "screen",
        "green",
        "Player clients",
        0,
        0,
        "Show the game and send what the player wants to do. They never decide about results.",
      ),
      at(
        "login",
        "service",
        "purple",
        "Accounts",
        300,
        -150,
        "Proves who a player is. Use a ready service.",
      ),
      at(
        "match",
        "service",
        "purple",
        "Finding a game",
        300,
        0,
        "Puts players with a similar strength and a short distance together.",
      ),
      at(
        "server",
        "service",
        "blue",
        "Game servers",
        300,
        140,
        "Run the rules and check each message. One server for each match or area.",
      ),
      at(
        "db",
        "data",
        "yellow",
        "Database",
        620,
        140,
        "Only the servers may write. Make a copy every day.",
      ),
      at(
        "watch",
        "step",
        "red",
        "Checks against cheating",
        620,
        0,
        "Looks for impossible speed, damage or money, and for reports of players.",
      ),
      ...(has("streaming")
        ? [
            at(
              "zones",
              "step",
              "orange",
              "One server for each area",
              300,
              275,
              "A large world is divided. Players change the server at the border.",
            ),
          ]
        : []),
    ],
    links: [
      line("players", "login", "sign in"),
      line("players", "match", "play"),
      line("match", "server", "starts"),
      line("players", "server", sent),
      line("server", "db", "results"),
      line("server", "watch"),
      ...(has("streaming") ? [line("server", "zones")] : []),
    ],
  };
}

const tables: [SystemId, string, string][] = [
  [
    "inventory",
    "player_items",
    "player_id, item_id, amount. One line for each kind of thing.",
  ],
  ["levels", "player_levels", "player_id, level, experience."],
  ["quests", "player_quests", "player_id, quest_id, state, counter."],
  ["building", "buildings", "id, owner_id, type, position, rotation, health."],
  [
    "economy",
    "payments",
    "id, player_id, amount, reason, time. Never change old lines, so mistakes can be found.",
  ],
  [
    "score",
    "scores",
    "player_id, value, time. The server checks whether it is possible.",
  ],
  ["rounds", "matches", "id, map, started_at, ended_at, winner_id."],
  ["chat", "reports", "id, from_id, about_id, reason, time."],
];
/** What the server keeps. Only for games with a database. */
export function database(choice: Choice): Diagram | undefined {
  if (!choice.parts.includes("database")) return;
  const own = tables.filter(([id]) => choice.parts.includes(id));
  return {
    name: `${choice.name}: database`.slice(0, 60),
    parts: [
      at(
        "players",
        "data",
        "blue",
        "players",
        0,
        0,
        "id, name, created_at, last_seen. The account service keeps mail addresses and passwords.",
      ),
      ...own.map(([, name, about], i) =>
        at(
          name,
          "data",
          "yellow",
          name,
          ((i % 3) - 1) * 260,
          145 + Math.floor(i / 3) * 145,
          about,
        ),
      ),
    ],
    // The first row hangs on the players, and each next one on the row above.
    links: own.map(([, name], i) =>
      line(
        i < 3 ? "players" : own[i - 3][1],
        name,
        i < 3 ? "1 to many" : undefined,
      ),
    ),
  };
}

export type Plan = {
  id: "systems" | "roadmap" | "flow" | "network" | "database";
  name: string;
  diagram: Diagram;
};
export function plans(choice: Choice): Plan[] {
  const list: [Plan["id"], string, Diagram | undefined][] = [
    [
      "systems",
      msg("Architecture"),
      systemsDiagram(choice.name.slice(0, 60), choice.parts),
    ],
    ["roadmap", msg("Development roadmap"), roadmap(choice)],
    ["flow", msg("Gameplay loop"), flow(choice)],
    ["network", msg("Multiplayer network"), network(choice)],
    ["database", msg("Database design"), database(choice)],
  ];
  return list.flatMap(([id, name, diagram]) =>
    diagram ? [{ id, name, diagram }] : [],
  );
}

/** The guide of the style, but only for the chosen engine and systems. */
export function needsOf(choice: Choice): Guide {
  const style = styleOf(choice.style);
  const engine = engineNames[choice.engine];
  const reason = style.engines.find(([id]) => id === choice.engine)?.[1];
  const other = style.engines.filter(([id]) => id !== choice.engine);
  const list = guide(style, choice.view).filter(
    ({ title }) => !["Architecture", "Multiplayer"].includes(title),
  );
  return [
    ...list.map(({ title, items }) => {
      if (title === "Required software")
        return { title, items: [engine, ...items.slice(1)] };
      if (title === "Recommended game engines")
        return {
          title,
          items: [
            reason ? `${engine}: ${reason}` : `${engine}, as you chose.`,
            ...other.map(([id, why]) => `Or ${engineNames[id]}: ${why}`),
          ],
        };
      if (title === "Programming languages")
        return {
          title,
          items: items.filter(
            (item) =>
              item.endsWith(engine) ||
              (item.startsWith("SQL") && choice.parts.includes("database")),
          ),
        };
      return { title, items };
    }),
    {
      title: msg("Making a character"),
      items: [
        "Draw the outline from the front and the side, and check it in small size.",
        ...(choice.view === "3d"
          ? [
              "Model and unfold it in Blender, then add a skeleton with clear names.",
              "Animate it in Cascadeur, beginning with idle, walk and one action.",
            ]
          : [
              "Draw idle, walk and one action as a sprite sheet with one size for all frames.",
            ]),
        "Bring it into the engine early, and replace the grey box with it.",
      ],
    },
    {
      title: msg("Making a level"),
      items: [
        "Write down the one new idea of the level.",
        "Draw the way on paper: start, goal, one danger, one place to rest.",
        "Build it with grey boxes, and let somebody play it.",
        "Add art and light only when the way is clear without them.",
      ],
    },
  ];
}

/** The whole plan as text, to print or to put beside the project. */
export function planText(choice: Choice, idea: string) {
  const style = styleOf(choice.style);
  const { size, hardest, later } = estimate(choice);
  const names = (ids: readonly SystemId[]) =>
    ids.map((id) => systems[id].name).join(", ");
  const players = {
    none: "One player, or several on one device",
    friends: "A small group over the internet",
    many: "Many players on servers",
  }[choice.online];
  return [
    `# ${choice.name}`,
    "",
    ...(idea.trim()
      ? idea
          .trim()
          .split("\n")
          .map((text) => "> " + text)
      : []),
    "",
    `- Kind of game: ${style.name}, ${choice.view.toUpperCase()}`,
    `- Players: ${players}`,
    `- Engine: ${engineNames[choice.engine]}`,
    `- Size: ${sizes[size]}. The most work: ${names(hardest) || "nothing special"}.`,
    ...(later.length ? [`- Can wait for version 2: ${names(later)}`] : []),
    "",
    "## Checklist",
    ...phases(choice).flatMap(([phase, own]) => [
      "",
      `### ${phaseNames[phase]}`,
      "",
      phaseWhy[phase],
      "",
      ...own.map((id) => {
        const system: System = systems[id];
        const how =
          choice.engine === "unity" ||
          choice.engine === "unreal" ||
          choice.engine === "godot"
            ? ` (${engineNames[choice.engine]}: ${system[choice.engine]})`
            : "";
        return `- [ ] ${system.name}: ${system.what}${how}`;
      }),
    ]),
    "",
    ...needsOf(choice).flatMap(({ title, items }) => [
      `## ${title}`,
      "",
      ...items.map((item) => "- " + item),
      "",
    ]),
  ].join("\n");
}
