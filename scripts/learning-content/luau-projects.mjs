// The place at the start and at the end of each task of Luau for Beginners.
import * as c from "./luau-code.mjs";
import {
  ball,
  gui,
  item,
  label,
  part,
  placeFile,
  script,
  tagged,
} from "./luau-places.mjs";

const main = (source) => ({ ServerScriptService: [script("Main", source)] });
const orange = [240, 120, 80];
const pad = (source) =>
  part(
    "Pad",
    [0, 0.25, -16],
    [10, 0.5, 10],
    orange,
    {},
    ...(source === undefined ? [] : [script("Script", source)]),
  );
const door = (source) =>
  part(
    "Door",
    [0, 5, -20],
    [8, 10, 1],
    [120, 85, 60],
    {},
    item(
      "ProximityPrompt",
      "ProximityPrompt",
      // Far enough for the open door, which is beside the way.
      '<string name="ActionText">Open</string><float name="MaxActivationDistance">18</float>',
    ),
    ...(source === undefined ? [] : [script("Script", source)]),
  );
const lamp = part("Lamp", [0, 4, -16], [3, 3, 3], [255, 220, 120]);
const coin = (position, ...children) =>
  part(
    "Coin",
    position,
    [2, 2, 2],
    [255, 210, 64],
    { extra: ball + tagged("Coin"), solid: false },
    ...children,
  );
const board = script("Leaderboard", c.board);
const module = (name, source) => script(name, source, "ModuleScript");
const button = (name, words, y, ...children) =>
  label(
    "TextButton",
    name,
    words,
    [0, 20, 0.5, y],
    [0, 320, 0, 56],
    ...children,
  );
const spots = [
  [-12, 3, -10],
  [0, 3, -20],
  [12, 3, -10],
  [20, 3, 6],
  [-20, 3, 6],
];
const message = item("StringValue", "Message");
const messageGui = (source) =>
  gui(
    "Messages",
    label(
      "TextLabel",
      "Message",
      "",
      [0.5, -200, 0, 20],
      [0, 400, 0, 50],
      ...(source === undefined
        ? []
        : [script("LocalScript", source, "LocalScript")]),
    ),
  );

const tasks = {
  "1-s1": [{}, main(c.hello)],
  "1-s2": [main(c.hello), main(c.rules)],
  "2-s1": [main(""), main(c.score)],
  "2-s2": [main(""), main(c.types)],
  "3-s1": [main(""), main(c.health)],
  "3-s2": [main(""), main(c.loops)],
  "4-s1": [main(""), main(c.damage)],
  "4-s2": [main(""), main(c.armor)],
  "5-s1": [main(""), main(c.items)],
  "5-s2": [main(""), main(c.prices)],
  "6-s1": [main(""), main(c.stairs)],
  "6-s2": [
    { Workspace: [lamp], ...main("") },
    { Workspace: [lamp], ...main(c.day) },
  ],
  "7-s1": [{ Workspace: [pad("")] }, { Workspace: [pad(c.pad)] }],
  "7-s2": [{ Workspace: [door("")] }, { Workspace: [door(c.door)] }],
  "8-s1": [
    { ServerScriptService: [script("Leaderboard", "")] },
    { ServerScriptService: [board] },
  ],
  "8-s2": [{ Workspace: [pad("")] }, { Workspace: [pad(c.boost)] }],
  "9-s1": [
    { ReplicatedStorage: [module("Prices", "")], ...main("") },
    {
      ReplicatedStorage: [module("Prices", c.priceModule)],
      ...main(c.usePrices),
    },
  ],
  "9-s2": [
    { ReplicatedStorage: [module("Pet", "")], ...main("") },
    { ReplicatedStorage: [module("Pet", c.petModule)], ...main(c.usePets) },
  ],
  "10-s1": [
    { StarterGui: [gui("Shop", button("Buy", "Press me", -28))] },
    {
      StarterGui: [
        gui(
          "Shop",
          button(
            "Buy",
            "Press me",
            -28,
            script("LocalScript", c.button, "LocalScript"),
          ),
        ),
      ],
    },
  ],
  "10-s2": [
    {
      ServerScriptService: [board, script("Shop", "")],
      StarterGui: [
        gui(
          "Shop",
          button(
            "Buy",
            "Press me",
            -28,
            script("LocalScript", c.button, "LocalScript"),
          ),
        ),
      ],
    },
    {
      ServerScriptService: [board, script("Shop", c.buyServer)],
      ReplicatedStorage: [item("RemoteEvent", "BuyPotion")],
      StarterGui: [
        gui(
          "Shop",
          button(
            "Buy",
            "Press me",
            -28,
            script("LocalScript", c.buyClient, "LocalScript"),
          ),
        ),
      ],
    },
  ],
  "11-s1": [
    {
      ServerScriptService: [board, script("Shop", "")],
      ReplicatedStorage: [item("RemoteFunction", "BuyItem")],
      StarterGui: [
        gui(
          "Shop",
          script("LocalScript", "", "LocalScript"),
          button("Potion", "Potion (5)", -98),
          button("Shield", "Shield (50)", -28),
          button("Dragon", "Dragon", 42),
        ),
      ],
    },
    {
      ServerScriptService: [board, script("Shop", c.shopServer)],
      ReplicatedStorage: [item("RemoteFunction", "BuyItem")],
      StarterGui: [
        gui(
          "Shop",
          script("LocalScript", c.shopClient, "LocalScript"),
          button("Potion", "Potion (5)", -98),
          button("Shield", "Shield (50)", -28),
          button("Dragon", "Dragon", 42),
        ),
      ],
    },
  ],
  "11-s2": [
    { ServerScriptService: [board, script("Saving", "")] },
    { ServerScriptService: [board, script("Saving", c.saving)] },
  ],
  "12-s1": [
    {
      Workspace: spots.map((spot) => coin(spot, script("Turn", c.manyCoins))),
      ServerScriptService: [board, script("Coins", "")],
    },
    {
      Workspace: spots.map((spot) => coin(spot)),
      ServerScriptService: [board, script("Coins", c.taggedCoins)],
    },
  ],
  "12-s2": [
    {
      ServerScriptService: [
        board,
        script("Coins", c.taggedCoins),
        script("Round", ""),
      ],
      ServerStorage: [coin([0, 3, 0])],
      ReplicatedStorage: [message],
      StarterGui: [messageGui("")],
    },
    {
      ServerScriptService: [
        board,
        script("Coins", c.taggedCoins),
        script("Round", c.round),
      ],
      ServerStorage: [coin([0, 3, 0])],
      ReplicatedStorage: [message],
      StarterGui: [messageGui(c.messageClient)],
    },
  ],
};
export const luauPlaces = Object.fromEntries(
  Object.entries(tasks).map(([task, [start, finished]]) => [
    task,
    { start: placeFile(start), finished: placeFile(finished) },
  ]),
);
