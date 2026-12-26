import { msg } from "../../i18n";
import { layLines, type Cells } from "./lines";
import { box, type Diagram, type Part } from "./model";
import {
  groups,
  systems,
  uses,
  type Group,
  type System,
  type SystemId,
} from "./systems";

export type View = "2d" | "3d";
export const engineNames = {
  unity: "Unity",
  unreal: "Unreal Engine",
  godot: "Godot",
  roblox: "Roblox Studio",
  gamemaker: "GameMaker",
} as const;
export type EngineId = keyof typeof engineNames;
const languages: Record<EngineId, string> = {
  unity: "C# in Unity",
  unreal: "Blueprints or C++ in Unreal Engine",
  godot: "GDScript in Godot",
  roblox: "Luau in Roblox Studio",
  gamemaker: "GML in GameMaker",
};
/** One text for both kinds, or one for 2D and one for 3D. */
type Both = string | Record<View, string>;
export type Style = {
  id: string;
  name: string;
  about: string;
  views: readonly [View, ...View[]];
  engines: [EngineId, string][];
  parts: SystemId[];
  mechanics: string[];
  player: string[];
  models: Both;
  animation: Both;
  light: Both;
  audio: string;
  world: Both;
  ui: string;
  online: string;
  speed: Both;
  test: string;
  publish: string;
};
const base = ["input", "camera", "hud", "menus", "audio", "save"] as const;

/** The game styles. Their texts are lesson text, in English. */
export const styles: Style[] = [
  {
    id: "platformer",
    name: msg("Platformer"),
    about: msg("Run, jump and reach the end of the level."),
    views: ["2d", "3d"],
    engines: [
      ["godot", "Small, fast to learn, and strong in 2D."],
      ["unity", "Many examples, and good for phones."],
      ["gamemaker", "Made for 2D games like this one."],
    ],
    parts: [
      ...base,
      "movement",
      "animation",
      "health",
      "map",
      "enemies",
      "score",
      "tutorial",
    ],
    mechanics: [
      "Exact jumps",
      "Things that move, break or disappear",
      "Checkpoints",
      "Collecting",
    ],
    player: [
      "Run with a short speed-up",
      "Jump as high as the key is held",
      "A little extra time at edges",
      "Wall jump or double jump later",
    ],
    models: {
      "2d": "One hero with a clear outline, about 32 to 64 pixels high, and three simple enemies.",
      "3d": "One hero with short legs and large feet, so that jumps can be judged.",
    },
    animation:
      "Idle, run, jump up, fall, land and hurt. Stretch the hero when jumping, and press it flat when landing.",
    light: {
      "2d": "Bright front, darker and bluer background, so the way is easy to see.",
      "3d": "One sun with soft shadows. A round shadow below the hero shows where they will land.",
    },
    audio: "A sound for jump, landing, coin and hurt. Music with a clear beat.",
    world:
      "A set of ground, walls, spikes and moving platforms that fit together on a grid.",
    ui: "Lives, coins and a short name of the level. Nothing else during the game.",
    online: "Not needed. An online list of best times is enough.",
    speed:
      "Reach 60 frames a second everywhere, because jumps need exact timing.",
    test: "Watch where players fall. More than five falls at the same place means that the jump is unfair.",
    publish: "Short levels fit phones and the web. Offer a free first world.",
  },
  {
    id: "rpg",
    name: msg("RPG"),
    about: msg("Follow a story, become stronger and make your own choices."),
    views: ["2d", "3d"],
    engines: [
      ["unity", "Good tools for data, and many packages for dialogue."],
      ["unreal", "Strong for a large 3D world with little code."],
      ["godot", "Resources make items and quests easy in 2D."],
    ],
    parts: [
      ...base,
      "movement",
      "animation",
      "health",
      "melee",
      "abilities",
      "levels",
      "inventory",
      "quests",
      "dialogue",
      "npcs",
      "enemies",
      "loot",
      "economy",
      "map",
    ],
    mechanics: [
      "Quests with choices",
      "Fights with turns or in real time",
      "Better equipment",
      "Trading",
    ],
    player: [
      "Walk, talk and open things",
      "Choose a class or a style",
      "Use abilities with a cost",
      "Compare equipment",
    ],
    models: {
      "2d": "Heroes with four walking directions, portraits for dialogue, and ten enemies in colour variants.",
      "3d": "One body for all people, with separate heads, clothes and weapons.",
    },
    animation:
      "Walk, run, talk, three attacks, magic, hurt and death. Share them between all people with the same skeleton.",
    light:
      "Warm villages, cold caves. Light leads the player to doors and to people who have something to say.",
    audio:
      "One piece of music for each region, a different one for fights, and short voices or text sounds.",
    world:
      "A village, a wild area and a dungeon as a start. Build each from one set of parts.",
    ui: "Bag, equipment, quests, map and dialogue. Test all of them with a gamepad.",
    online:
      "Leave it out of the first version. It changes nearly every system.",
    speed:
      "Load villages and dungeons separately, and keep item pictures in one large picture.",
    test: "Finish the main story with a weak, a strong and an unusual character.",
    publish:
      "Players expect many hours. Release one finished chapter early, and ask for reports.",
  },
  {
    id: "mmorpg",
    name: msg("MMORPG"),
    about: msg("Thousands of players share one world that never closes."),
    views: ["3d", "2d"],
    engines: [
      ["unreal", "Has a dedicated server and tools for large worlds."],
      ["unity", "Works with many server products."],
      [
        "roblox",
        "Servers and accounts are already there. The best way to learn it.",
      ],
    ],
    parts: [
      "input",
      "camera",
      "hud",
      "menus",
      "audio",
      "movement",
      "animation",
      "health",
      "abilities",
      "levels",
      "inventory",
      "quests",
      "npcs",
      "enemies",
      "loot",
      "economy",
      "map",
      "streaming",
      "server",
      "sync",
      "accounts",
      "database",
      "chat",
      "matchmaking",
    ],
    mechanics: [
      "Quests for groups",
      "Trade between players",
      "Guilds",
      "Events that need many players",
    ],
    player: [
      "Create a character",
      "Choose a role: protect, heal or attack",
      "Form groups",
      "Trade safely",
    ],
    models:
      "Few detailed models and many that can be coloured and combined, because a hundred players can stand in one place.",
    animation:
      "The same skeleton for all players. Far characters move with fewer frames.",
    light: "Mostly baked light. Moving light only near the player.",
    audio:
      "Music for each region. Limit how many players can be heard at the same time.",
    world:
      "Zones with their own servers, safe places to meet, and borders that can be loaded.",
    ui: "Chat, group, map, bag and trade. Players want to move and hide the windows.",
    online:
      "Everything runs on the server: movement, fights, trade and money. Plan costs for servers and for support each month.",
    speed:
      "Send only what is near a player. Test with many simulated players before you invite real ones.",
    test: "Load tests, tests against cheating, and a trade that is cut off in the middle.",
    publish:
      "Do not begin with this style. Build a game for ten players first, and grow from there.",
  },
  {
    id: "fps",
    name: msg("First-person shooter"),
    about: msg("See through the eyes of the hero and aim well."),
    views: ["3d"],
    engines: [
      [
        "unreal",
        "Was made for shooters, and has weapons and network examples.",
      ],
      ["unity", "Flexible, and good for a small style of your own."],
      ["godot", "Fine for small single-player shooters."],
    ],
    parts: [
      ...base,
      "movement",
      "animation",
      "health",
      "shooting",
      "enemies",
      "navigation",
      "map",
      "rounds",
      "server",
      "sync",
      "matchmaking",
    ],
    mechanics: [
      "Aim and shoot",
      "Reload and change weapons",
      "Cover",
      "Hit points on the body",
    ],
    player: [
      "Run, crouch and jump",
      "Look around with an adjustable speed",
      "Lean the weapon to aim",
      "Throw a grenade",
    ],
    models:
      "Arms and weapons with many details, because they are always near. Enemies need a clear outline.",
    animation:
      "Arms: idle, shoot, reload, change and run. Enemies: aim, hit left, hit right and three deaths.",
    light:
      "Bright ways and dark corners. Enemies must stand out from the wall behind them.",
    audio:
      "Steps with a direction, a different sound for each weapon, and a short tone for a hit.",
    world:
      "Rooms with cover at two heights, three ways to each important place, and no dead ends.",
    ui: "A crosshair, ammunition and health. Let players change the field of view and the colour of the crosshair.",
    online:
      "The server checks each shot, and looks back in time to where the target was. Start without it if you play alone.",
    speed:
      "Low delay matters more than beauty. Aim for 60 frames or more, and offer low settings.",
    test: "Test with a mouse and with a gamepad. Measure how long an enemy lives.",
    publish: "Check the age rating early, because weapons and blood raise it.",
  },
  {
    id: "tps",
    name: msg("Third-person shooter"),
    about: msg("See the hero from behind, use cover and shoot."),
    views: ["3d"],
    engines: [
      ["unreal", "The third-person template already runs."],
      ["unity", "Cinemachine makes the camera easy."],
      ["godot", "Good for a small game with few enemies."],
    ],
    parts: [
      ...base,
      "movement",
      "animation",
      "health",
      "shooting",
      "enemies",
      "navigation",
      "map",
      "quests",
      "story",
    ],
    mechanics: [
      "Aim over the shoulder",
      "Move from cover to cover",
      "Different weapons",
      "Short fights with pauses",
    ],
    player: [
      "Walk, run, roll and climb over low walls",
      "Aim, with a closer camera",
      "Take cover",
      "Hit enemies that are near",
    ],
    models:
      "A hero that looks good from behind, because players see the back for hours.",
    animation:
      "The upper body aims while the legs run. Add cover, roll, climb and hit reactions. Cascadeur helps with rolls and falls.",
    light:
      "A bright edge around the hero, so they stand out from the background.",
    audio:
      "Steps on different floors, weapons with a near and a far sound, and short calls of enemies.",
    world:
      "Cover as high as a table and as high as a door. The camera needs wide corridors.",
    ui: "A crosshair only when aiming, ammunition near the hero, and a mark for the next goal.",
    online:
      "Possible for two to four players. Decide it before you write the first script.",
    speed:
      "Use simpler models for far enemies, and limit how many shoot at the same time.",
    test: "Press the hero into each corner, and look whether the camera goes through the wall.",
    publish:
      "Show the first minute of the game in the trailer, without a long logo.",
  },
  {
    id: "topdown",
    name: msg("Top-down shooter"),
    about: msg("See everything from above and move all the time."),
    views: ["2d", "3d"],
    engines: [
      ["godot", "Simple scenes for bullets and enemies."],
      ["gamemaker", "Very fast for a first version."],
      ["unity", "Good when there are thousands of bullets."],
    ],
    parts: [
      ...base,
      "movement",
      "animation",
      "health",
      "shooting",
      "enemies",
      "waves",
      "loot",
      "map",
      "score",
    ],
    mechanics: [
      "Walk and aim in different directions",
      "Dodge many bullets",
      "Choose better weapons",
      "Waves that grow",
    ],
    player: [
      "Move with one hand and aim with the other",
      "Dodge with a short time of safety",
      "Pick up weapons",
      "Use a bomb in an emergency",
    ],
    models: {
      "2d": "Heroes and enemies seen from above, with different colours for friends and enemies.",
      "3d": "Simple models with a clear top, because the camera hardly sees faces.",
    },
    animation:
      "Walk in eight directions or turn the whole body. Small flashes for shots and hits.",
    light:
      "A calm, dark floor and glowing bullets. Bullets of enemies always have the same colour.",
    audio:
      "Short shots that do not hurt after an hour. Change the pitch a little each time.",
    world:
      "Open rooms with a few pillars. Players need space to run in circles.",
    ui: "Health at the hero, and points and the wave at the edge.",
    online: "Two players on one device is a good start.",
    speed: "Use bullets again from a pool, and do not create new ones.",
    test: "Fill the screen with bullets, and ask whether the hero can still be seen.",
    publish:
      "A short round fits the web and phones. Add a list of best results.",
  },
  {
    id: "racing",
    name: msg("Racing"),
    about: msg("Drive fast, take corners well and win."),
    views: ["3d", "2d"],
    engines: [
      ["unity", "Wheel Colliders and many car examples."],
      ["unreal", "Chaos Vehicles and beautiful roads."],
      ["godot", "Enough for simple arcade cars."],
    ],
    parts: [
      ...base,
      "vehicle",
      "track",
      "rounds",
      "score",
      "map",
      "economy",
      "sync",
      "server",
      "matchmaking",
    ],
    mechanics: [
      "Speed up, brake and drift",
      "Follow the best line",
      "Boost",
      "Improve cars",
    ],
    player: [
      "Steer with keys, stick or by tilting",
      "Hand brake",
      "Look back",
      "Return to the road",
    ],
    models: {
      "2d": "One picture of each car for 16 directions, or a car that is turned by the engine.",
      "3d": "Cars with separate wheels. Four cars in good colours are enough.",
    },
    animation:
      "Wheels turn and steer, the body leans, and smoke comes from the tyres.",
    light:
      "A low sun and reflections make speed visible. Bake the light of the track.",
    audio:
      "An engine sound that changes with the speed, tyres, wind and music.",
    world:
      "A closed track with wide corners, signs before each corner and things close to the road that show the speed.",
    ui: "Speed, place, lap and a small map.",
    online:
      "Send position and speed, and guess the movement in between. Races against a recorded ghost need no server.",
    speed:
      "The view is far, so hide things behind hills and use simpler models in the distance.",
    test: "Drive the wrong way, cut corners and stop in front of the finish.",
    publish: "Never use real car names or logos without a contract.",
  },
  {
    id: "survival",
    name: msg("Survival"),
    about: msg("Collect, build and stay alive in a wild world."),
    views: ["3d", "2d"],
    engines: [
      ["unity", "Flexible for building and many objects."],
      ["unreal", "Large worlds with World Partition."],
      ["godot", "Good for a small island or a 2D world."],
    ],
    parts: [
      ...base,
      "movement",
      "health",
      "stamina",
      "melee",
      "inventory",
      "crafting",
      "building",
      "enemies",
      "navigation",
      "generator",
      "map",
      "streaming",
      "daytime",
      "server",
      "sync",
    ],
    mechanics: [
      "Collect wood, stone and food",
      "Make tools",
      "Build a home",
      "Survive the night",
    ],
    player: [
      "Chop, dig and carry",
      "Eat, drink and sleep",
      "Build with a preview",
      "Fight or hide",
    ],
    models: {
      "2d": "Trees, rocks and animals in three variants each, and the hero with a tool in the hand.",
      "3d": "Trees and rocks in three variants each, building parts that snap together, and tools for the hand.",
    },
    animation:
      "Walk, swing a tool, pick up, eat, build and sleep. Animals need walk, eat, run away and attack.",
    light:
      "The night must be really dark, and a fire must feel safe. Change the light slowly.",
    audio:
      "Wind, rain and animals, different by day and night. A warning before an attack.",
    world:
      "Three regions with their own materials. Dangerous places have the best things.",
    ui: "Hunger, warmth and health as small signs that only appear when they are low. Bag and recipes on one screen.",
    online:
      "Often played with friends. The server owns the world, and saves what was built.",
    speed:
      "Join many small building parts into one mesh, and load the world in pieces.",
    test: "Start with nothing and do not read any text. Can the player survive the first night?",
    publish: "Early access fits well. Say honestly what is still missing.",
  },
  {
    id: "horror",
    name: msg("Horror"),
    about: msg("Little light, strange sounds and a good reason to be afraid."),
    views: ["3d", "2d"],
    engines: [
      ["unreal", "Very good light and shadows."],
      ["unity", "Good for a style of your own."],
      ["godot", "Fine for short games."],
    ],
    parts: [
      ...base,
      "movement",
      "animation",
      "health",
      "stealth",
      "enemies",
      "navigation",
      "inventory",
      "map",
      "fear",
      "story",
    ],
    mechanics: [
      "Hide and run away",
      "Little light and few things",
      "Find keys and notes",
      "Decide whether to look",
    ],
    player: [
      "Walk slowly, run for a short time",
      "Hold a lamp",
      "Hide in cupboards",
      "Look at things closely",
    ],
    models:
      "One enemy that is only seen in parts at first, and ordinary things that look slightly wrong.",
    animation:
      "The enemy moves unlike a person: too slow, or with sudden stops. The hands of the hero shake.",
    light:
      "Few small lamps and deep shadows. The player always needs one bright place as a goal.",
    audio:
      "The most important part. Quiet, a far noise, breathing, and then nothing.",
    world:
      "Few rooms that change when the player returns. Long corridors with a corner at the end.",
    ui: "Nearly nothing. Show health with the picture and with breathing.",
    online: "Not needed. Being alone is part of the fear.",
    speed: "Shadows cost the most. Only a few lamps may cast moving shadows.",
    test: "Watch players and do not explain anything. Write down when they laugh by mistake.",
    publish:
      "Warn about sudden shocks and flashing light, and check the age rating.",
  },
  {
    id: "puzzle",
    name: msg("Puzzle"),
    about: msg("One clear rule, and tasks that become harder."),
    views: ["2d", "3d"],
    engines: [
      ["godot", "Light and quick for small games."],
      ["unity", "Good for phones and many languages."],
      ["gamemaker", "Simple for boards in 2D."],
    ],
    parts: [
      "input",
      "hud",
      "menus",
      "audio",
      "save",
      "grid",
      "undo",
      "score",
      "map",
      "tutorial",
    ],
    mechanics: [
      "Move, turn or connect parts",
      "One new idea in each group of levels",
      "Take back moves",
      "Hints",
    ],
    player: [
      "Touch or click a part",
      "Drag it",
      "Take back a move",
      "Start again at once",
    ],
    models:
      "Shapes that differ in colour and also in form, for players who cannot tell some colours apart.",
    animation:
      "Short and clear: a part slides, clicks and glows. Never make the player wait.",
    light:
      "Even and friendly. The board is brighter than everything around it.",
    audio:
      "A soft sound for each move and a happy one for the solution. Quiet music.",
    world:
      "One board on one screen. Backgrounds change with each group of levels.",
    ui: "Take back, start again, hint and next level. All of them can be reached with a thumb.",
    online:
      "Not needed. One puzzle a day for everybody works with a simple file on a web server.",
    speed:
      "Hardly a problem. Take care of the battery, and draw only when something changes.",
    test: "Write a small program that solves each level. So you know that a solution exists.",
    publish:
      "Very good for the web and phones. Put the best idea into the first ten levels.",
  },
  {
    id: "fighting",
    name: msg("Fighting"),
    about: msg("Two fighters, exact timing and many moves."),
    views: ["2d", "3d"],
    engines: [
      ["unity", "Good control over each frame."],
      ["unreal", "Strong for 3D fighters with good light."],
      ["godot", "Enough for two fighters in 2D."],
    ],
    parts: [
      "input",
      "camera",
      "animation",
      "combos",
      "health",
      "rounds",
      "map",
      "hud",
      "menus",
      "audio",
      "save",
      "tutorial",
      "rollback",
      "matchmaking",
      "server",
    ],
    mechanics: [
      "Strike, throw and block",
      "Moves with start, hit and recovery frames",
      "Combos",
      "Best of three rounds",
    ],
    player: [
      "Four to six attack keys",
      "Block high and low",
      "Special moves",
      "Escape from a throw",
    ],
    models: {
      "2d": "Two fighters with large pictures. Each frame is drawn, so begin with few moves.",
      "3d": "Two fighters with clear outlines and different sizes.",
    },
    animation:
      "The most work of all styles. Count the frames of each move, and write them into a table.",
    light:
      "Both fighters are lit in the same way. The background is calmer and darker.",
    audio:
      "A different sound for hit and block, and short calls of the fighters.",
    world: "A flat stage with two ends. All beauty is in the background.",
    ui: "Two large bars, the time and the number of hits. Show the key history in training.",
    online:
      "Use rollback. A normal connection with a delay feels wrong to every fan of this style.",
    speed:
      "Exactly 60 steps a second, always. Rules must not depend on the picture.",
    test: "Let good players search for endless combos. A program can try all moves against each other.",
    publish:
      "Start with the people who love this style, at small tournaments and in their groups.",
  },
  {
    id: "tower-defense",
    name: msg("Tower defense"),
    about: msg("Place towers and stop the waves of enemies."),
    views: ["2d", "3d"],
    engines: [
      ["godot", "Paths and areas are ready to use."],
      ["unity", "Good for phones and many enemies."],
      ["roblox", "Loved there, also with friends."],
    ],
    parts: [
      "input",
      "camera",
      "hud",
      "menus",
      "audio",
      "save",
      "towers",
      "waves",
      "economy",
      "enemies",
      "navigation",
      "map",
      "score",
      "tutorial",
    ],
    mechanics: [
      "Choose a place",
      "Earn money for each enemy",
      "Improve or sell",
      "Enemies with strengths and weaknesses",
    ],
    player: [
      "Place and turn towers",
      "Start the next wave early",
      "Speed up the time",
      "Use an emergency help",
    ],
    models:
      "Five towers with three steps each, and six enemies. The step of a tower can be seen from far away.",
    animation:
      "Towers turn and shoot, enemies walk and fall. Short and simple is enough.",
    light: "Bright and even, so the way of the enemies is always clear.",
    audio:
      "A signal before each wave, and quiet shots, because hundreds of them can be heard.",
    world: "A way with corners, because towers are strongest there.",
    ui: "Money, lives and the next wave. Show the range of a tower before it is placed.",
    online: "Not needed. Two players on one map is a good idea for later.",
    speed:
      "Do not search for a target in each frame. Five times a second is enough.",
    test: "Try to win with only one kind of tower. When it works, that tower is too strong.",
    publish: "Fits phones and the web. New maps are good reasons for updates.",
  },
  {
    id: "strategy",
    name: msg("Strategy"),
    about: msg("Collect, build, research and lead many units."),
    views: ["3d", "2d"],
    engines: [
      ["unity", "Can move thousands of units with the Entities package."],
      ["unreal", "Beautiful battles, with more work for many units."],
      ["godot", "Good for turn-based games."],
    ],
    parts: [
      "input",
      "camera",
      "hud",
      "menus",
      "audio",
      "save",
      "units",
      "economy",
      "building",
      "tech",
      "navigation",
      "enemies",
      "map",
      "rounds",
      "tutorial",
    ],
    mechanics: [
      "Collect and spend",
      "Strengths and weaknesses of units",
      "Unknown areas of the map",
      "Different ways to win",
    ],
    player: [
      "Choose units with a frame",
      "Give several commands in a row",
      "Save groups on keys",
      "Jump on the small map",
    ],
    models:
      "Units with clear outlines from above. The colour of the owner is large and easy to see.",
    animation:
      "Walk, work, attack and die. Units far away do not need all frames.",
    light: "One sun and soft shadows. Unknown areas are dark, but not black.",
    audio:
      "A short answer when a unit is chosen, and a warning when the base is attacked.",
    world: "A fair map: each player has the same distance to important places.",
    ui: "Materials at the top, commands at the bottom, and a small map in the corner.",
    online:
      "Send only the commands and let each computer calculate the same result. Turn-based games are much easier.",
    speed:
      "Finding ways for many units is the hardest part. Let a group share one way.",
    test: "Let computer players play against each other all night, and count who wins.",
    publish:
      "Players of this style read a lot. Write a good manual, and support mods if you can.",
  },
  {
    id: "sandbox",
    name: msg("Sandbox"),
    about: msg("A world to build in, without one right way."),
    views: ["3d", "2d"],
    engines: [
      ["roblox", "Players build together, and servers are ready."],
      ["unity", "Free control over meshes and blocks."],
      ["godot", "GridMap is a quick start for blocks."],
    ],
    parts: [
      ...base,
      "movement",
      "building",
      "inventory",
      "physics",
      "generator",
      "map",
      "streaming",
      "daytime",
      "server",
      "sync",
    ],
    mechanics: [
      "Place and remove everything",
      "Connect parts to machines",
      "Share what was built",
      "A free mode without limits",
    ],
    player: [
      "Build in the first person or from above",
      "Copy and paste",
      "Fly",
      "Paint",
    ],
    models:
      "Many small parts with one style and one size, so that all of them fit together.",
    animation:
      "Few. Things wobble when they are placed, and machines move by physics.",
    light:
      "Light changes with the world, so nothing can be baked. Use few moving lamps.",
    audio: "A sound for each material, for placing and for removing.",
    world:
      "Made from a seed. Leave a lot of flat ground, because players want to build.",
    ui: "A bar with the chosen parts, and a search with pictures.",
    online: "Building together is the best part. Decide who may change what.",
    speed: "Do not draw sides that touch. Join blocks into pieces of 16 by 16.",
    test: "Build as much as possible, save, load and compare.",
    publish:
      "Let players share pictures of their worlds. Shared worlds need rules and somebody who checks reports.",
  },
  {
    id: "open-world",
    name: msg("Open world"),
    about: msg("A large world in which players choose their own way."),
    views: ["3d", "2d"],
    engines: [
      ["unreal", "World Partition loads the world in pieces."],
      ["unity", "Possible, with more tools of your own."],
      ["godot", "Better for a small open world."],
    ],
    parts: [
      ...base,
      "movement",
      "animation",
      "health",
      "melee",
      "quests",
      "npcs",
      "dialogue",
      "enemies",
      "navigation",
      "map",
      "streaming",
      "daytime",
      "inventory",
      "story",
    ],
    mechanics: [
      "Travel on foot, by horse or by car",
      "Quests in any order",
      "Discover places",
      "A world that reacts",
    ],
    player: [
      "Climb, swim and ride",
      "Set a mark on the map",
      "Travel quickly to known places",
      "Choose what to do next",
    ],
    models:
      "A few landmarks with many details, and a large set of rocks, trees and houses that is used again.",
    animation:
      "Move on slopes and stairs, climb, swim and ride. People need everyday movements.",
    light:
      "Sun, sky and fog change with the time. Fog also hides the end of the world.",
    audio: "Sounds belong to places. Music only starts at certain moments.",
    world:
      "From each place, the player sees something interesting. One small discovery each minute.",
    ui: "A map with few signs. Let players switch all of it off.",
    online: "Leave it out. The world alone is enough work for many people.",
    speed:
      "The hardest style for the computer. Use simpler models in the distance, and load in the background.",
    test: "Walk in a straight line through the whole world, and measure the memory.",
    publish:
      "Start with a small island. A small world that is full is better than a large empty one.",
  },
  {
    id: "simulation",
    name: msg("Simulation"),
    about: msg("Lead a city, a shop or a zoo and watch it grow."),
    views: ["3d", "2d"],
    engines: [
      ["unity", "Good for many moving things and complex menus."],
      ["godot", "Very good for menus and 2D."],
      ["unreal", "For detailed 3D simulations."],
    ],
    parts: [
      "input",
      "camera",
      "hud",
      "menus",
      "audio",
      "save",
      "building",
      "simulation",
      "economy",
      "npcs",
      "navigation",
      "map",
      "tech",
      "tutorial",
    ],
    mechanics: [
      "Build and connect",
      "Income and costs",
      "Wishes of guests or citizens",
      "Problems that grow slowly",
    ],
    player: [
      "Place, move and remove",
      "Pause and speed up the time",
      "Read numbers and charts",
      "Change prices and plans",
    ],
    models:
      "Buildings with a clear sign for their use, and small people in many colours.",
    animation:
      "Small loops: people walk, wheels turn, flags move. They show that something works.",
    light:
      "Friendly daylight. Lights in windows at night make the place alive.",
    audio:
      "A crowd that becomes louder with success, and quiet music for hours.",
    world:
      "An empty place with a river, a road and a hill, so that every city becomes different.",
    ui: "The most important part. Every number can be clicked, and says where it comes from.",
    online: "Not needed. Sharing a saved city is enough.",
    speed: "Calculate in steps, a part of the people in each frame.",
    test: "Let it run for ten hours. Money must not become endless, and nobody may get stuck.",
    publish: "Long videos show this style best. Talk to people who make them.",
  },
  {
    id: "farming",
    name: msg("Farming"),
    about: msg("Plant, harvest, meet people and make a home."),
    views: ["2d", "3d"],
    engines: [
      ["godot", "Tile maps and time are easy in 2D."],
      ["unity", "Good for 2D and 3D, and for phones."],
      ["gamemaker", "Good for pixel art."],
    ],
    parts: [
      ...base,
      "movement",
      "animation",
      "crops",
      "daytime",
      "inventory",
      "economy",
      "crafting",
      "npcs",
      "dialogue",
      "quests",
      "map",
    ],
    mechanics: [
      "Plant, water and harvest",
      "Seasons",
      "Friendship with people",
      "Improve tools and the farm",
    ],
    player: [
      "Use tools on the field in front",
      "Fish, mine and collect",
      "Give presents",
      "Go to bed to save",
    ],
    models: {
      "2d": "Each plant in five steps of growth, tools, animals and people with portraits.",
      "3d": "Each plant in four steps of growth, round friendly shapes, and animals.",
    },
    animation:
      "Water, dig, chop, fish and carry. Plants move a little in the wind.",
    light: "Soft morning, warm evening. Each season has its own colours.",
    audio:
      "Birds, rain and quiet music for each season. A nice sound for each harvest.",
    world: "The farm, a village, a forest and a mine, all reached in a minute.",
    ui: "A clock with the day, energy and a bar with tools.",
    online:
      "Players love farming together. Plan it at the start, or leave it out.",
    speed:
      "Hundreds of plants: calculate only in the morning, and draw them together.",
    test: "Play a whole year. Is there something new in each week?",
    publish: "Pictures of the seasons sell the game. A calm trailer fits.",
  },
  {
    id: "roguelike",
    name: msg("Roguelike"),
    about: msg("Every run is different, and defeat is a new start."),
    views: ["2d", "3d"],
    engines: [
      ["godot", "Good for tile maps and rules by turns."],
      ["unity", "Good for action and effects."],
      ["gamemaker", "Fast for 2D action."],
    ],
    parts: [
      ...base,
      "movement",
      "animation",
      "health",
      "melee",
      "abilities",
      "enemies",
      "generator",
      "map",
      "loot",
      "inventory",
      "economy",
      "score",
    ],
    mechanics: [
      "A new dungeon each time",
      "Lose everything after a defeat",
      "Things that work together",
      "Small steps that stay",
    ],
    player: [
      "Attack, dodge and use things",
      "Choose one of three rewards",
      "Take risks for better things",
      "Start again in seconds",
    ],
    models:
      "Twenty enemies in one style. Things are small pictures that can be told apart.",
    animation: "Few frames and quick. Clear signs before each attack.",
    light: "Dark rooms, bright doors, and a glow for rare things.",
    audio:
      "Music that grows with the danger. A sound that players connect with a rare thing.",
    world:
      "Rooms made by hand and connected by rules. Check that each way can be finished.",
    ui: "Health, money and the things of this run, with an explanation when they are touched.",
    online: "Not needed. One seed a day lets everybody play the same dungeon.",
    speed: "Build the next floor while the player is still on the last one.",
    test: "Let a program make ten thousand dungeons, and count those without an exit.",
    publish:
      "Good for early access, because new things can be added each month.",
  },
  {
    id: "metroidvania",
    name: msg("Metroidvania"),
    about: msg("One connected world that opens with new abilities."),
    views: ["2d", "3d"],
    engines: [
      ["unity", "Good 2D tools and many examples."],
      ["godot", "Scenes for rooms are quick to make."],
      ["gamemaker", "Good for exact 2D movement."],
    ],
    parts: [
      ...base,
      "movement",
      "animation",
      "health",
      "melee",
      "abilities",
      "secrets",
      "enemies",
      "map",
      "npcs",
      "dialogue",
      "tutorial",
    ],
    mechanics: [
      "New abilities open old doors",
      "Secret rooms",
      "Large bosses",
      "A map that fills up",
    ],
    player: [
      "Run, jump and strike",
      "Later dash, wall jump and fly",
      "Save on benches",
      "Mark places on the map",
    ],
    models:
      "A hero that can be seen at once, and enemies that belong to their region.",
    animation:
      "Very smooth movement. Each new ability needs its own animation and effect.",
    light: "Each region has its own colour, so players know where they are.",
    audio: "One piece of music for each region, and quiet before a boss.",
    world:
      "Draw the map on paper first. Each new ability opens at least three known places.",
    ui: "Health and a map. Mark doors that could not be opened.",
    online: "Not needed.",
    speed: "Load the next room behind a door or a corridor.",
    test: "Try to leave each room without the new ability. The player must never be locked in.",
    publish: "Fans look for exact movement. A free first area shows it best.",
  },
  {
    id: "battle-royale",
    name: msg("Battle royale"),
    about: msg("Many players, one map, and only one winner."),
    views: ["3d", "2d"],
    engines: [
      ["unreal", "Has been used for it, with a dedicated server."],
      ["unity", "Possible with a server product."],
      ["roblox", "Servers and players are already there."],
    ],
    parts: [
      "input",
      "camera",
      "hud",
      "menus",
      "audio",
      "movement",
      "animation",
      "health",
      "shooting",
      "inventory",
      "loot",
      "map",
      "zone",
      "rounds",
      "streaming",
      "server",
      "sync",
      "matchmaking",
      "accounts",
      "database",
      "chat",
    ],
    mechanics: [
      "Land where you like",
      "Search for weapons",
      "The safe zone becomes smaller",
      "Alone or in a team",
    ],
    player: [
      "Jump from the air and glide",
      "Loot quickly",
      "Heal behind cover",
      "Help friends up",
    ],
    models:
      "One body with many clothes. Weapons that can be told apart at a distance.",
    animation:
      "Everything of a shooter, and also glide, loot, heal and help up.",
    light:
      "The same for all players. Nobody may win because of darker settings.",
    audio:
      "Steps, shots and cars with a true direction and distance. Players depend on it.",
    world:
      "One large map with named places. Better things are in dangerous places.",
    ui: "Map, zone, living players, health and weapons.",
    online:
      "A dedicated server for each match, with 20 players at first. Checks against cheating from the first day.",
    speed:
      "The server sends far players less often. Test a full match on the slowest device.",
    test: "Fill missing places with computer players. You need them after the release too.",
    publish:
      "The style needs many players at the same time, and costs a lot each month. A small version with 20 players is a better plan.",
  },
  {
    id: "rhythm",
    name: msg("Rhythm game"),
    about: msg("Press, dance or strike exactly with the music."),
    views: ["2d", "3d"],
    engines: [
      ["unity", "Exact audio time with dspTime."],
      ["godot", "Good for 2D, with care for the delay."],
      ["unreal", "Quartz keeps exact time."],
    ],
    parts: [
      "input",
      "hud",
      "menus",
      "audio",
      "save",
      "beat",
      "score",
      "animation",
      "tutorial",
    ],
    mechanics: [
      "Notes in time with the music",
      "Perfect, good or missed",
      "Long chains",
      "Several levels of difficulty",
    ],
    player: [
      "Press, hold and slide",
      "Set the delay of the device",
      "Practise a part slowly",
      "Compare results",
    ],
    models: "Notes that differ in colour and form, and one figure that dances.",
    animation:
      "Everything moves with the beat. Work with beats and not with seconds.",
    light: "Light that follows the music. Offer a mode without flashing.",
    audio:
      "The music is the level. Use a format without a pause at the start, and the exact speed of the song.",
    world: "A simple stage behind the notes. It must never distract from them.",
    ui: "Notes, points and the chain. The judgement appears where the eyes already are.",
    online:
      "A list of best results for each song. The server should check whether a result is possible.",
    speed: "Never lose a frame. Load the whole song before it starts.",
    test: "Test with wireless headphones, because their delay is large. A setting has to correct it.",
    publish:
      "You need the rights to every song. Work with musicians, or use music with a free licence.",
  },
  {
    id: "coop",
    name: msg("Cooperative multiplayer"),
    about: msg("Friends solve tasks that one player cannot solve alone."),
    views: ["3d", "2d"],
    engines: [
      ["unity", "Good packages for small groups."],
      ["roblox", "Friends join with one click."],
      ["godot", "Simple network for two to four players."],
    ],
    parts: [
      ...base,
      "movement",
      "animation",
      "health",
      "physics",
      "map",
      "enemies",
      "rounds",
      "score",
      "tutorial",
      "sync",
      "server",
      "matchmaking",
      "chat",
    ],
    mechanics: [
      "Tasks for two hands more than one has",
      "Different roles",
      "Help each other up",
      "Funny accidents",
    ],
    player: [
      "Carry things together",
      "Give signs and point at things",
      "Join in the middle",
      "Change the role",
    ],
    models:
      "Figures in strong colours, so that everybody finds themselves at once.",
    animation: "Wave, point, laugh, carry together and fall over.",
    light: "Bright and clear. Every player must see the others.",
    audio: "Voices with a direction, and a signal when a friend needs help.",
    world: "Rooms in which players split up and meet again.",
    ui: "Where friends are and how they are, also at the edge of the screen.",
    online:
      "One player is the host. Allow two players on one device too, which is easier to build and to test.",
    speed:
      "Test with a slow connection. A delay of 150 milliseconds must still be fun.",
    test: "Test with real friends, and with one player who leaves in the middle.",
    publish: "One bought copy for two players helps friends to start.",
  },
  {
    id: "adventure",
    name: msg("Story-driven adventure"),
    about: msg("A story with people, places and decisions."),
    views: ["3d", "2d"],
    engines: [
      ["unreal", "Sequencer is very good for films in the game."],
      ["unity", "Timeline, and good packages for dialogue."],
      ["godot", "Good for 2D and for text."],
    ],
    parts: [
      ...base,
      "movement",
      "animation",
      "dialogue",
      "story",
      "quests",
      "inventory",
      "npcs",
      "map",
      "tutorial",
    ],
    mechanics: [
      "Talk and decide",
      "Look at things",
      "Small puzzles that belong to the story",
      "Results that come later",
    ],
    player: [
      "Walk and look around",
      "Choose an answer without a hurry",
      "Collect memories",
      "Read the last talks again",
    ],
    models: {
      "2d": "Few people with many faces: happy, sad, angry, surprised.",
      "3d": "Few people with good faces and hands. They are more important than large places.",
    },
    animation:
      "Faces, looks and small gestures. A person who waits is never completely still.",
    light: "Light shows the mood of each scene, as in a film.",
    audio:
      "Voices or good text sounds, quiet music, and real sounds of each place.",
    world: "A few places that change during the story.",
    ui: "Large subtitles with the name of the speaker, and a choice for the size of the text.",
    online:
      "Not needed. Show how many players chose the same answer, if you like.",
    speed: "Load the next place during a talk or a film.",
    test: "Go every way of the story. A picture of all decisions helps to find dead ends.",
    publish:
      "Never tell the end in the trailer. Plan translations from the start.",
  },
];

const both = (text: Both, view: View) =>
  typeof text === "string" ? text : text[view];

export type Guide = { title: string; items: string[] }[];
/** The seventeen things to know about one style, as 2D or 3D. */
export function guide(style: Style, view: View): Guide {
  const engines = style.engines.map(([id]) => engineNames[id]);
  const flat = view === "2d";
  const online = style.parts.includes("server");
  return [
    {
      title: msg("Required software"),
      items: [
        `One engine: ${engines.join(", ")}`,
        flat
          ? "Krita for backgrounds, or a pixel editor such as Aseprite or LibreSprite"
          : "Blender for models, UV and textures",
        ...(flat ? [] : ["Cascadeur for the animation of characters"]),
        "VS Code for scripts, or the editor of your engine",
        "Audacity for sounds, draw.io for plans, and Git to keep every version",
      ],
    },
    {
      title: msg("Recommended game engines"),
      items: style.engines.map(([id, why]) => `${engineNames[id]}: ${why}`),
    },
    {
      title: msg("Programming languages"),
      items: [
        ...style.engines.map(([id]) => languages[id]),
        ...(online
          ? ["SQL for the database, when you run your own server"]
          : []),
      ],
    },
    {
      title: msg("Architecture"),
      items: (Object.keys(groups) as Group[])
        .map((group) => {
          const names = style.parts
            .map((id): System => systems[id])
            .filter((part) => part.group === group)
            .map(({ name }) => name);
          return names.length ? `${groups[group][0]}: ${names.join(", ")}` : "";
        })
        .filter(Boolean),
    },
    { title: msg("Gameplay mechanics"), items: style.mechanics },
    { title: msg("Player mechanics"), items: style.player },
    { title: msg("Character models"), items: [both(style.models, view)] },
    {
      title: msg("Animation"),
      items: [
        both(style.animation, view),
        flat
          ? "Draw frames for a sprite sheet, or move the parts of a figure with bones."
          : "Rig in Blender, animate in Cascadeur or Blender, and export FBX or glTF.",
      ],
    },
    { title: msg("Lighting"), items: [both(style.light, view)] },
    { title: msg("Audio"), items: [style.audio] },
    { title: msg("Environment"), items: [both(style.world, view)] },
    { title: msg("User interface"), items: [style.ui] },
    { title: msg("Multiplayer"), items: [style.online] },
    {
      title: msg("Performance"),
      items: [
        both(style.speed, view),
        flat
          ? "Put small pictures into one sheet, so they are drawn together."
          : "Use simpler models in the distance, and share materials.",
      ],
    },
    {
      title: msg("Making assets"),
      items: flat
        ? [
            "Sketch the outline first and look at it in small size.",
            "Choose few colours and one pixel size for the whole game.",
            "Paint in Krita or a pixel editor, and export PNG with a clear background.",
            "Import it, and set the filter to sharp for pixel art.",
          ]
        : [
            "Build everything with grey boxes first, and play with them.",
            "Model in Blender in metres, and apply the scale.",
            "Unfold, texture and rig. Animate characters in Cascadeur.",
            "Export FBX for Unity and Unreal, or glTF for Godot, and compare the size with a box of 1 metre.",
          ],
    },
    {
      title: msg("Testing"),
      items: [
        style.test,
        "Let somebody play who has never seen the game, and say nothing.",
        "Test on the slowest device that you want to support.",
        "Save, close, open and compare after each change of the save file.",
      ],
    },
    {
      title: msg("Publishing"),
      items: [
        style.publish,
        "Make a release build and test it on a computer without your tools.",
        "List the licence of each asset, and prepare text, pictures and a trailer for the store.",
        "Read the current rules of your store, and plan days for its check.",
      ],
    },
  ];
}

/** Everything that is known about one system, for the explanation of a part. */
export const explain = (part: System, works: string[] = []) =>
  [
    "To do: " + part.what,
    "Why: " + part.why,
    ...(works.length ? ["Uses: " + works.join(", ")] : []),
    "Unity: " + part.unity,
    "Unreal: " + part.unreal,
    "Godot: " + part.godot,
  ].join("\n");

export const architecture = (style: Style, view: View) =>
  systemsDiagram(`${style.name} ${view.toUpperCase()}`, style.parts);
/** Systems as a diagram: a column for each group, and lines for the use. */
export function systemsDiagram(
  name: string,
  chosen: readonly SystemId[],
): Diagram {
  const has = new Set<string>(chosen);
  const lines = uses.filter(([from, to]) => has.has(from) && has.has(to));
  const columns = (Object.keys(groups) as Group[])
    .map((group) => ({
      group,
      own: chosen.filter((id) => systems[id].group === group),
    }))
    .filter(({ own }) => own.length);
  const parts: Part[] = [];
  const cells: Cells = new Map();
  columns.forEach(({ group, own }, column) => {
    const middle = column * 330;
    const [title, color] = groups[group];
    const head: Part = {
      ...{ id: "t-" + group, shape: "title", color, text: title, x: 0, y: 0 },
    };
    parts.push({ ...head, x: middle - box(head).w / 2 });
    own.forEach((id, row) => {
      const system: System = systems[id];
      const works = lines
        .filter(([from]) => from === id)
        .map(([, to, text]) => systems[to].name + (text ? ` (${text})` : ""));
      const bare: Part = {
        ...{ id, shape: system.shape ?? "step", color, text: system.name },
        ...{ x: 0, y: 0, about: explain(system, works) },
      };
      const { w, h } = box(bare);
      const part = { ...bare, x: middle - w / 2, y: 100 + row * 120 - h / 2 };
      parts.push(part);
      cells.set(id, { column, row, part });
    });
  });
  const ways = layLines(
    cells,
    lines.map(([from, to]) => [from, to]),
    { column: 330, row: 120, top: 100 },
  );
  return {
    name,
    parts,
    links: lines.map(([from, to, , dashed], i) => ({
      ...{ id: `${from}-${to}`, from, to },
      ...(dashed ? { dashed: true } : {}),
      ...(ways[i].length ? { via: ways[i] } : {}),
      color: groups[systems[from].group][1],
    })),
  };
}
