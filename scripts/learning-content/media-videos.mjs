// Pictures of courses whose tasks all have a video. They come from the videos:
// the recorder keeps each marked moment in scripts/videos/<program>/pictures.json.
import { readFileSync } from "node:fs";

const taken = (engine) =>
  JSON.parse(
    readFileSync(
      new URL(`../videos/${engine}/pictures.json`, import.meta.url),
      "utf8",
    ),
  );
/** The best picture of a place that has no button of its own: a label, or a step. */
const shows = {
  "Go to Definition": "starIsCaught",
  "Start Debugging": "Paused here",
  "Edit Breakpoint": "Edit Breakpoint...",
  Problems: "Message, line and column",
  "Format Document": "Tidy",
  "Copy Line Down": "Copied line",
  for: "Eight rounds",
  return: "The answer",
  instantiate: "A new copy",
  body_entered: "Listen",
  move_and_slide: "Move and stop",
  "Input.get_vector": "Read the keys",
  "$ and @onready": "Find the nodes",
  "Typed variables": "Four types",
  "and, or and match": "Both must be true",
  "Resource and @export": "Item",
  // Shaders & VFX
  "Pixel by pixel": 3,
  "Evening sky": "Top",
  Wind: 4,
  "Wind wave": 3,
  "Hit flash": 2,
  "Own material": 2,
  Outline: 3,
  Dissolve: 3,
  Mirror: 3,
  Ripples: 2,
  Burst: "Spread",
  Fire: "Color Ramp",
  "Shock wave": 2,
  "Order in time": 3,
  "Effect budget": 3,
  "Calm look": 3,
  // Tilemaps & World Building
  "Your first TileSet": 4,
  "Tools for painting": 2,
  "Auto-tiling with terrains": 3,
  "A terrain of your own": 4,
  "A second layer": 3,
  "Y Sort": "Y Sort Enabled",
  "Shapes for tiles": 4,
  "Custom data": 3,
  "Scene tiles": 4,
  "Marks on a map": 2,
  "Animated tiles": 3,
  Parallax2D: 3,
  "Island from noise": 3,
  "Rules for planting": 3,
  "Change the map": 2,
  "Number and changes": 3,
  // Game Audio Basics
  "Sound list": 5,
  "Polyphonic player": 3,
  "Levels in decibels": 3,
  "Peak meter": 4,
  "Pitch from half steps": 3,
  "Pentatonic scale": 2,
  "Spectrum analyzer": 5,
  "Low-pass filter": 4,
  "Layers in time": 3,
  "Fade and wait": 4,
  "Step sequencer": 2,
  "Generated music": 5,
  "Sound as a display": 4,
  "Captions for sounds": 5,
  "High-pass filter": 1,
  "Sound check": 5,
  // Enemy AI & Behavior Trees
  "Patrol route": 5,
  "Timer in the patrol": 5,
  "Field of view": 5,
  "Line of sight with a ray": 2,
  "State machine": 4,
  "Last known position": 5,
  "Hearing by distance": 3,
  "Awareness meter": 3,
  NavigationAgent2D: 2,
  "Travel cost": 3,
  "Behavior tree": 4,
  "Priority of branches": 4,
  "Shared blackboard": 2,
  "Places in a circle": 2,
  "Signs and a debug view": 2,
  "Automatic playtest": 4,
  // Mobile Game Development
  "Portrait screen": 2,
  "Screen touches": 2,
  Swipes: 3,
  "Drags and fingers": 4,
  "Safe area": 4,
  "Every screen": 3,
  "Thumb zone": 2,
  "Rings and vibration": 3,
  "Short rounds": 3,
  "Teach by playing": 3,
  "Leave and return": 3,
  "Save and go on": 3,
  "Fewer pictures": 2,
  "Lower the quality": 4,
  "Check every phone": 2,
  "Export for Android": 4,
  // UI/UX for Games
  "Your first menu": 4,
  "Pages and the way back": 4,
  Anchors: 2,
  "Margins and wrapping": 2,
  Themes: 2,
  "Type variations": 3,
  "Signals for the HUD": 3,
  "Feedback with tweens": 3,
  "Pause the tree": 2,
  "Questions and endings": 3,
  Focus: 2,
  "Three devices": 3,
  "A settings file": 3,
  InputMap: 3,
  "Contrast and shape": 3,
  "Text size and calm": 2,
  // Boss Battle Design
  Warning: 3,
  "Danger zone": 3,
  "Health bar": 3,
  Opening: 3,
  "Second attack": 3,
  Gaps: 3,
  Pattern: 3,
  "Answer to the player": 3,
  Phases: 3,
  Roar: 3,
  "Safe time": 3,
  "Fair or not": "Fair",
  "Hit stop and shake": 3,
  "Sounds of a fight": 3,
  Retry: 3,
  "Test player": "Just right",
  // Puzzle Game Design
  push: 3,
  is_solved: 3,
  Undo: 4,
  is_stuck: 4,
  Levels: 3,
  is_open: 3,
  "Order of learning": 3,
  Ice: 3,
  Solver: "One state",
  Shortcut: "28 steps",
  measure: "The table",
  "Difficulty curve of levels": "A good curve",
  Hint: 3,
  "Two hints": 3,
  Stars: 2,
  Maker: 3,
  // Roguelike Dungeons
  Seed: 3,
  "Try and check": 3,
  Corridor: 3,
  step: "One step",
  Distances: 3,
  "The farthest cell": 3,
  "Weighted chance": "Six, two, one",
  "A fair dungeon": "Fair for everybody",
  Turns: 3,
  "Follow the numbers": 2,
  Budget: "The costs",
  Gifts: 4,
  "Line of sight": 3,
  "Fog of war": 3,
  "Daily seed": 2,
  Bot: "A better curve",
  // Inventory & Crafting
  Resource: "Item",
  "@export": "Item",
  "Slots and stacks": "Only empty slots",
  "Return value": "What did not fit",
  GridContainer: "Columns",
  "Pause and Process Mode": "Mode",
  "Drag and drop": 2,
  "Join and split": 2,
  Hotbar: "Four slots",
  "func use(hero)": "Every item",
  Recipe: "Needs",
  "Buttons from data": "Recipes",
  Chest: "What lies in it",
  Outside: "Outside",
  "Save file": 3,
  "The finished camp": "Needs",
  // Level Design 101
  MAP: "The letters",
  Landmark: "The first coin",
  "Coin arc": "The arc",
  "One idea": "Show, repeat, change, finish",
  "Moving platform": "A gap, and then spikes",
  "Quiet place": "A quiet place",
  Checkpoint: "Two checkpoints",
  "Secret wall": "The hint",
  Enemy: "Three jobs",
  "Enemy and ground": "The same enemy",
  "Heat map": 3,
  Compare: "Two gaps of four",
  Finale: "The tower and the goal",
  // Game Design Basics
  connect: 2,
  "2D view": "cat.tscn",
  "Risk and reward": 3,
  "Game feel": 3,
  Telegraph: 3,
  Radius: "Radius",
  shuffle: 4,
  print: 3,
  "Difficulty curve": "Easy, hard, easier, hardest",
  "First level": 4,
  Pacing: "Asleep",
  Choice: 3,
  ConfigFile: 3,
  Title: 1,
  // Multiplayer in Godot
  "Customize Run Instances": "Enable Multiple Instances",
  ENetMultiplayerPeer: 2,
  MultiplayerSpawner: "Create",
  set_multiplayer_authority: 2,
  Replication: "Add from path",
  "@rpc": 3,
  rpc_id: 1,
  is_server: "Only on the server",
  any_peer: "Only the server",
  "Time.get_ticks_msec": 2,
  Prediction: 4,
  peer_disconnected: "Four ways to say goodbye",
  "Late joining": 2,
  Lobby: 2,
  "Round clock": 1,
  // Plan Your Game
  Step: 2,
  Data: 4,
  "Start or end": 1,
  Note: 3,
  // Cutscenes in Godot
  make_current: 3,
  "set_trans and set_ease": 4,
  "await with your own function": 5,
  angle_difference: 2,
  visible_ratio: 2,
  "180-degree rule": 5,
  "CanvasLayer with ColorRects": 1,
  "Tween on light_energy": 2,
  "AudioStreamPlayer.play": 2,
  "h_offset and time_scale": 1,
  "body_entered of an Area3D": 2,
  "Engine.time_scale": 3,
  // Physics in Godot
  apply_central_impulse: 3,
  apply_central_force: 2,
  call_deferred: 4,
  PinJoint2D: 2,
  "node_a and node_b": 4,
  get_slide_collision: 3,
  sleeping: 2,
  "transform.x": 4,
  // Blender for Games
  "3D Viewport": 2,
  "Move, Rotate, Scale": 3,
  "Edit Mode": "The top",
  "Bevel Edges": 3,
  "Material slots": "Second slot",
  "Stroke Method": 4,
  "Insert Keyframe": 3,
  "Action Editor": "Frame 30",
  Exporters: "glTF 2.0",
  "Imported scene": "Instantiate Child Scene",
};
const percent = ([x, y, w, h]) =>
  [
    [Math.max(0, x), 1280],
    [Math.max(0, y), 720],
    [w, 1280],
    [h, 720],
  ].map(([value, whole]) => Math.round((value / whole) * 10000) / 100);
const markedIn =
  (engine) =>
  ({ name, label, box, caption }) => ({
    image: `/learning/photo/${engine}/${name}.jpg`,
    ...(box
      ? { highlight: [{ label, box: percent(box) }] }
      : { caption: [caption] }),
  });

export function mediaOfVideos(engine, tutorials) {
  const marked = markedIn(engine);
  return Object.fromEntries(
    Object.entries(taken(engine)).map(([id, pictures]) => {
      const lesson = tutorials[id.slice(0, -3)];
      const { steps, name } = (id.endsWith("-s2") ? lesson.second : lesson)[
        engine
      ];
      const boxed = pictures.filter(({ box }) => box);
      // The picture that shows the named button, when there is one.
      const place =
        pictures.find(({ step }) => step === shows[name]) ??
        boxed.find(({ label }) => label === (shows[name] ?? name)) ??
        boxed.find(({ label }) => label.endsWith(name)) ??
        boxed.find(({ label }) => name.includes(label)) ??
        boxed[0] ??
        // Work with keys only has no button to show.
        pictures[0];
      return [
        id,
        {
          what: `/learning/tasks/${id}.jpg`,
          where: { [engine]: marked(place) },
          how: {
            [engine]: {
              steps: steps.map((_, index) => {
                const [main, ...more] = pictures.filter(
                  ({ step }) => step === index + 1,
                );
                return {
                  ...marked(main),
                  more: more.slice(0, 2).map(({ name, label }) => ({
                    image: `/learning/photo/${engine}/${name}.jpg`,
                    caption: [label],
                  })),
                };
              }),
            },
          },
        },
      ];
    }),
  );
}
