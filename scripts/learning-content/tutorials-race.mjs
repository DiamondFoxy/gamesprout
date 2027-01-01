// Tutorials: Racing Game in Godot. Shorthand is documented in common.mjs, and `second` is the
// other task of a lesson. Every step was done in Godot 4.8 on 2 January 2027 and filmed
// (scripts/videos/godot). The videos show the same steps in the same order.
import { lessonsOf, quiz } from "./code-lessons.mjs";
import * as c from "./race.mjs";

const D = "https://docs.godotengine.org/en/stable/";
const CLASS = "classes/class_";
const RUN = "Run bar ▸ Run Current Scene (F6)";
const script = (name, more) => `Script ▸ ${name}${more ? " ▸ " + more : ""}`;
const tree = (...names) => ["Scene", ...names].join(" ▸ ");
const pre = [
  "Godot 4.4 or newer, with the project of this task. You can download it above the steps",
  "You know variables, functions and signals, for example from GDScript for Beginners",
];
/** Lines of a finished file, from one text to another one. */
const code = (task, name, first, last = first) => {
  const rows = c.projects[task].end[name].trimEnd().split("\n");
  const a = rows.findIndex((row) => row.includes(first));
  const b = rows.findIndex((row, n) => n >= a && row.includes(last));
  if (a < 0 || b < 0)
    throw Error(`${task}: not in ${name}: ${first} … ${last}`);
  return { code: ["gdscript", rows.slice(a, b + 1).join("\n")] };
};
const guide = (name, at, docs, steps, check, mistakes, notes) => ({
  ...{ name, at: [at], panel: at[0], docs: D + docs, steps, check, mistakes },
  ...(notes ? { notes } : {}),
});
const task = ([title, goal, why, result], godot, q) => ({
  ...{ task: title, goal, why, result, engines: ["godot"], pre, godot, q },
});

const tasks = [
  task(
    [
      "A car with real wheels",
      "Tell Godot which wheels steer and which ones push, and drive.",
      "You could move a box over the meadow. But only springs, grip and weight make a car that leans, slides and feels heavy.",
      "A red car that leans in the curves.",
    ],
    guide(
      "VehicleWheel3D",
      ["Scene", "Car", "FrontLeft"],
      CLASS + "vehiclewheel3d.html",
      [
        [
          "Open car.tscn. Its root is a VehicleBody3D, with four VehicleWheel3D below it.",
          "FileSystem ▸ car.tscn",
        ],
        [
          "Select FrontLeft, open VehicleBody3D Motion, and switch on Use as Steering. Do the same with FrontRight.",
          "Inspector ▸ VehicleBody3D Motion ▸ Use as Steering",
        ],
        [
          "Switch on Use as Traction for BackLeft and BackRight. These two push the car.",
          "Inspector ▸ VehicleBody3D Motion ▸ Use as Traction",
        ],
        [
          "Attach a script to Car. The arrow keys give two numbers between -1 and 1.",
          script("car.gd"),
          code("1-s1", "car.gd", "func _physics_process", "drive(turn"),
        ],
        [
          "Write drive. It steers softly, pushes until the top speed, and brakes without gas.",
          script("car.gd", "drive"),
          code("1-s1", "car.gd", "func drive", "brake ="),
        ],
        [
          "Run main.tscn, and drive with the arrow keys.",
          RUN,
          { see: "The body leans, and the wheels turn." },
        ],
      ],
      "Set POWER to 4000, and then to 400. Which car would you give to a beginner?",
      [
        [
          "The car does not move.",
          "No wheel has Use as Traction. At least one wheel has to push.",
        ],
        [
          "The car falls over in every curve.",
          "Its center of mass is too high. Look at Center of Mass of the Car: y is -0.1.",
        ],
      ],
      "A car in Godot drives towards plus z. So the front wheels have a positive z.",
    ),
    quiz(
      "Why does the car have a center of mass below its body?",
      "So that it does not fall over in curves",
      ["So that it is faster on grass", "So that the wheels can be seen"],
      "Real racing cars have their weight far down for the same reason.",
      5,
    ),
  ),
  task(
    [
      "A camera that runs behind",
      "Let the camera follow the car softly, and show the speed.",
      "Nobody can feel meters per second on a screen. A camera that is a little late, and a view that gets wider, make speed out of numbers.",
      "A view from behind that makes fast feel fast.",
    ],
    guide(
      "lerp",
      ["Script", "camera.gd", "_physics_process"],
      CLASS + "camera3d.html",
      [
        [
          "Select Camera, and attach a script with the name camera.gd.",
          tree("Main", "Camera", "Attach Script"),
        ],
        [
          "Find the place behind the car, and go a part of the way in each step. Then look at the car.",
          script("camera.gd", "_physics_process"),
          code("1-s2", "camera.gd", "var place", "look_at"),
        ],
        [
          "Let the view get wider with the speed.",
          script("camera.gd", "_physics_process"),
          code("1-s2", "camera.gd", "fov ="),
        ],
        [
          "Run the scene.",
          RUN,
          { see: "The car pulls away a little when it starts." },
        ],
      ],
      "Write 1.0 and then 20.0 instead of 5.0. Where does it get sick, and where stiff?",
      [
        [
          "The camera trembles.",
          "The car moves in _physics_process. The camera has to use the same function.",
        ],
        [
          "The camera stands in front of the car.",
          "It needs minus global_basis.z, because the car drives towards plus z.",
        ],
      ],
    ),
    quiz(
      "What does the line with fov do?",
      "It makes the view wider when the car is fast",
      ["It makes the motor stronger", "It brings the camera nearer"],
      "Things at the sides rush past, and this is how we see speed.",
      3,
    ),
  ),
  task(
    [
      "A road from a curve",
      "Pull a flat shape along a curve, and get a road.",
      "Building a road from single pieces takes days, and changing it takes days again. With a curve, you pull one point.",
      "A road around the lake.",
    ],
    guide(
      "CSGPolygon3D",
      ["Scene", "Road", "Shape"],
      CLASS + "csgpolygon3d.html",
      [
        [
          "Select Road, a Path3D. Its curve leads around the lake.",
          tree("Main", "Road"),
        ],
        [
          "Select Shape below it. Set Mode to Path, press the field of Path Node, and choose Road.",
          "Inspector ▸ Mode and Path Node",
        ],
        [
          "Switch on Path Joined, and set Path Rotation to PathFollow.",
          "Inspector ▸ Path Joined",
          { see: "A closed, flat road." },
        ],
        ["Run the scene, and drive one curve.", RUN],
      ],
      "Select Road, and pull one point of the curve in the 3D view. The road follows at once.",
      [
        [
          "The road stands on its edge.",
          "Set Path Rotation to PathFollow, so that the shape turns with the curve.",
        ],
        ["There is a gap at the line.", "Path Joined is off."],
      ],
      "CSG shapes are made for trying things out. For a large game, turn the finished road into a mesh: Mesh ▸ Bake Mesh Instance.",
    ),
    quiz(
      "You want to make a curve of the road tighter. What do you change?",
      "A point of the curve in Road",
      ["The size of the car", "Each piece of the road"],
      "The shape is pulled along the curve again, by itself.",
      1,
    ),
  ),
  task(
    [
      "Grass is slow",
      "Make the car slow when it leaves the road.",
      "A road is only a road when it is better than everything beside it. So players stay on it, and no wall is needed.",
      "A meadow that nobody likes to cross.",
    ],
    guide(
      "get_closest_point",
      ["Script", "car.gd", "off_road"],
      CLASS + "curve3d.html",
      [
        [
          "In car.gd, get the road.",
          script("car.gd"),
          code("2-s2", "car.gd", "@onready var road"),
        ],
        [
          "In drive, lower the top speed on grass.",
          script("car.gd", "drive"),
          code("2-s2", "car.gd", "var top := TOP", "top = TOP * 0.45"),
        ],
        [
          "Write off_road. It asks the curve for its nearest point, and measures how far away it is.",
          script("car.gd", "off_road"),
          code("2-s2", "car.gd", "func off_road", "> 4.0"),
        ],
        [
          "Run the scene. First stay on the road, and then cross the meadow.",
          RUN,
          { see: "The car brakes by itself on grass." },
        ],
      ],
      "Try to win time by cutting a curve. Change 0.45 until it is not worth it any more.",
      [
        [
          "The car is slow everywhere.",
          "Is the 4.0 half the width of your road? Ours is 8 meters wide.",
        ],
        [
          "Error: null instance in _ready.",
          "The path to Road is wrong. The car lies below Cars, so it goes up two times.",
        ],
      ],
    ),
    quiz(
      "Why does off_road compare only x and z?",
      "The height does not tell whether the car is on the road",
      ["y does not exist in 3D", "It makes the car faster"],
      "A car that jumps is still above the road.",
      3,
    ),
  ),
  task(
    [
      "Laps that nobody can steal",
      "Cut the road into six parts, and count them in the right order.",
      "As soon as a game counts something, somebody looks for a shortcut. This is not mean, it is playing. So count in a way that only real laps help.",
      "Lap 2 of 3, after a whole lap.",
    ],
    guide(
      "GATES",
      ["Script", "race.gd", "look_for_gate"],
      CLASS + "curve3d.html",
      [
        [
          "In car.gd, add lap and gate. Each car remembers its own.",
          script("car.gd"),
          code("3-s1", "car.gd", "var lap", "var gate"),
        ],
        [
          "Attach a script to Main, and call it race.gd. It knows the road and the cars, and shows the numbers.",
          script("race.gd"),
          code("3-s1", "race.gd", "const LAPS", "Speed.text"),
        ],
        [
          "Write look_for_gate. Only the next part counts, and after six parts, it is a lap.",
          script("race.gd", "look_for_gate"),
          code("3-s1", "race.gd", "func look_for_gate", "car.lap += 1"),
        ],
        ["Run the scene, and drive a whole lap.", RUN, { see: "Lap 2 of 3" }],
      ],
      "Turn around at the line, and cross it ten times. No lap may be counted.",
      [
        [
          "The lap never counts.",
          "You left out a part, perhaps across the meadow. Go back to it, or make GATES smaller.",
        ],
        [
          "It counts after half a lap.",
          "Look at the % GATES: after the last part, the part 0 has to come.",
        ],
      ],
    ),
    quiz(
      "A car is in part 4, and its gate is 2. What happens?",
      "Nothing, because part 3 is missing",
      ["It gets a lap", "Its gate becomes 4"],
      "Parts count only one after the other.",
      3,
    ),
  ),
  task(
    [
      "The clock and the best lap",
      "Measure each lap, and keep the best one.",
      "A time turns a drive into a goal. And a best time that is still there tomorrow brings people back.",
      "Best: 11.32, also after the next start.",
    ],
    guide(
      "finish_lap",
      ["Script", "race.gd", "finish_lap"],
      "tutorials/io/saving_games.html",
      [
        [
          "In race.gd, let time grow, and show it with two digits after the point.",
          script("race.gd", "_physics_process"),
          code("3-s2", "race.gd", "time += delta", "Time.text"),
        ],
        [
          "Write finish_lap. A better time is kept, and written into a file.",
          script("race.gd", "finish_lap"),
          code("3-s2", "race.gd", "func finish_lap", "time = 0.0"),
        ],
        [
          "In _ready, read the file, if there is one.",
          script("race.gd", "_ready"),
          code("3-s2", "race.gd", "if FileAccess", "Best.text"),
        ],
        [
          "Run the scene, and drive a lap. Close it, and run it again.",
          RUN,
          { see: "Your best time is still there." },
        ],
      ],
      "Drive five laps. Which curve costs you the most time?",
      [
        [
          "The best time is always 0.",
          "best == 0.0 means: there is none yet. This question has to come first.",
        ],
        [
          "The time jumps.",
          "Count in _physics_process, which has equal steps, and not in _process.",
        ],
      ],
    ),
    quiz(
      "What does %.2f do with 11.3166?",
      "It shows 11.32",
      ["It shows 11", "It shows 1131"],
      "Two digits after the point are enough to compare laps.",
      1,
    ),
  ),
  task(
    [
      "Three, two, one",
      "Let all cars wait, and start at the same moment.",
      "The countdown costs four seconds, and is often the most exciting part. Everybody has time to put their fingers on the keys.",
      "Go!",
    ],
    guide(
      "count_down",
      ["Script", "race.gd", "count_down"],
      "tutorials/scripting/gdscript/gdscript_basics.html",
      [
        [
          "In car.gd, stand on the brake until ready_to_go is true.",
          script("car.gd", "_physics_process"),
          code("4-s1", "car.gd", "if not ready_to_go", "return"),
        ],
        [
          "In race.gd, write count_down, and call it in _ready. The clock runs only when running is true.",
          script("race.gd", "count_down"),
          code("4-s1", "race.gd", "func count_down", 'Count.text = ""'),
        ],
        [
          "Run the scene, and keep the key pressed.",
          RUN,
          { see: "Nobody moves before Go!" },
        ],
      ],
      "Make the pause before Go! a little longer or shorter by chance. Does it get fairer, or only more exciting?",
      [
        [
          "The cars roll away during the countdown.",
          "The brake has to be set before return.",
        ],
        [
          "The time does not begin at 0.",
          "_physics_process of race.gd has to end early while running is false.",
        ],
      ],
    ),
    quiz(
      "Why does the script of the race start all cars, and not each car itself?",
      "So that all of them start at the same moment",
      ["Cars cannot count", "It saves a label"],
      "One place decides, and everybody follows.",
      2,
    ),
  ),
  task(
    [
      "Back to the road",
      "Help a car that lies on its roof, or stands still.",
      "An accident is funny when it costs three seconds. It is the end of the evening when it costs the whole race.",
      "A car that gets up again.",
    ],
    guide(
      "global_basis",
      ["Script", "car.gd", "look_for_trouble"],
      "tutorials/3d/using_transforms.html",
      [
        [
          "In car.gd, count how long the car has been stuck, and call look_for_trouble in each step.",
          script("car.gd"),
          code("4-s2", "car.gd", "var stuck"),
        ],
        [
          "Write look_for_trouble. A car that is upside down, or does not move, needs help.",
          script("car.gd", "look_for_trouble"),
          code("4-s2", "car.gd", "func look_for_trouble", "back_to_road()"),
        ],
        [
          "Write back_to_road. Take away the speed, put the car onto the nearest place of the road, and turn it into the right direction. R does it by hand.",
          script("car.gd", "back_to_road"),
          code("4-s2", "car.gd", "func back_to_road", "look_at"),
        ],
        [
          "Run the scene, drive into the meadow, and press R.",
          RUN,
          { see: "The car stands on the road, and looks ahead." },
        ],
      ],
      "Drive against a tree, and take your hands off the keys. How many seconds does it take, and is this fair?",
      [
        [
          "The car flies away after R.",
          "Set linear_velocity and angular_velocity to zero first.",
        ],
        [
          "The car looks backwards.",
          "look_at needs true as its third value, because the front of a VehicleBody3D is plus z.",
        ],
      ],
    ),
    quiz(
      "global_basis.y.y is -1. How does the car lie?",
      "On its roof",
      ["On its wheels", "On its left side"],
      "1 means upright, 0 means on the side, and -1 upside down.",
      2,
    ),
  ),
  task(
    [
      "Opponents",
      "Let the computer drive the same car.",
      "An opponent that cheats is noticed at once. One with the same motor, the same wheels and the same rules makes a real race.",
      "Three cars, and the first overtaking.",
    ],
    guide(
      "ask_computer",
      ["Script", "car.gd", "ask_computer"],
      CLASS + "curve3d.html",
      [
        [
          "In car.gd, add human and paint. The wish to steer and to give gas comes from the player or the computer.",
          script("car.gd", "_physics_process"),
          code("5-s1", "car.gd", "var wish", "drive(wish.x"),
        ],
        [
          "Write ask_computer. It looks at a point ahead on the road, and steers towards it.",
          script("car.gd", "ask_computer"),
          code("5-s1", "car.gd", "func ask_computer", "return Vector2(side"),
        ],
        [
          "In race.gd, let all children of Cars take part.",
          script("race.gd"),
          code("5-s1", "race.gd", "@onready var cars"),
        ],
        [
          "Select Car, and press Ctrl+D two times. Call the copies Blue and Yellow, switch Human off, choose a Paint, and put them behind your car.",
          "Inspector ▸ Human",
        ],
        ["Run the scene.", RUN, { see: "Blue and Yellow follow the road." }],
      ],
      "Switch Human off for your own car, too, and lean back. Three computers race, and you can watch how they take the curves.",
      [
        [
          "The opponents drive in circles.",
          "side has the wrong sign. The front of the car is plus z, so a point with positive x lies on the left.",
        ],
        [
          "All cars have the same color.",
          "Paint is set in _ready with a material of its own for each car.",
        ],
      ],
    ),
    quiz(
      "Why does the computer look farther ahead when it is fast?",
      "It needs to steer earlier",
      ["It sees better then", "The road gets longer"],
      "You do the same: the faster you drive, the farther you look.",
      2,
    ),
  ),
  task(
    [
      "Different drivers",
      "Give each opponent a skill and a side of the road.",
      "Two equal opponents are one opponent. A fast one and a slow one tell a story: I have passed Yellow, and now I hunt Blue.",
      "A race with room to overtake.",
    ],
    guide(
      "skill",
      ["Inspector", "Blue", "Skill"],
      "tutorials/scripting/gdscript/gdscript_exports.html",
      [
        [
          "In car.gd, add skill and lane.",
          script("car.gd"),
          code("5-s2", "car.gd", "@export var skill", "@export var lane"),
        ],
        [
          "Move the goal to the side with lane, and multiply the gas with skill.",
          script("car.gd", "ask_computer"),
          code("5-s2", "car.gd", "goal +=", "gas * skill"),
        ],
        [
          "Set Skill of Blue to 0.9, and Lane to -1.8. Yellow gets 0.8 and 1.8.",
          "Inspector ▸ Skill and Lane",
        ],
        [
          "Run the scene, and overtake.",
          RUN,
          { see: "Each car keeps to its own side." },
        ],
      ],
      "Find the numbers with which you win every second race. This is where most people have fun.",
      [
        [
          "The cars still push each other.",
          "Are both lanes different? One needs a minus.",
        ],
        [
          "Blue is always faster than me.",
          "A skill of 1 drives a nearly perfect line. Begin with 0.8.",
        ],
      ],
    ),
    quiz(
      "You win every race by ten seconds. What do you change?",
      "The skill of the opponents, a little upwards",
      ["Your own car, downwards", "The number of laps"],
      "A race is exciting when it is close.",
      3,
    ),
  ),
  task(
    [
      "First, second or third",
      "Work out the place of each car.",
      "A time tells how good you are. A place tells it in one word, and changes at the moment when you overtake.",
      "Place 2, and a second later Place 1.",
    ],
    guide(
      "place_of",
      ["Script", "race.gd", "place_of"],
      CLASS + "array.html",
      [
        [
          "In race.gd, show the place of the player.",
          script("race.gd", "_physics_process"),
          code("6-s1", "race.gd", "Place.text"),
        ],
        [
          "Write way_of: whole laps, and the way in this lap.",
          script("race.gd", "way_of"),
          code("6-s1", "race.gd", "func way_of", "return car.lap"),
        ],
        [
          "Write place_of. Count the cars that have come farther, and add 1.",
          script("race.gd", "place_of"),
          code("6-s1", "race.gd", "func place_of", "return 1"),
        ],
        [
          "Run the scene, and watch the place.",
          RUN,
          { see: "Place 1, 2 or 3 at the bottom right." },
        ],
      ],
      "Stand still, and let everybody pass. Then drive one lap less than they do. Is the place still right?",
      [
        [
          "I am first for a moment at the line.",
          "The last part counts a little before the line. This is why one length is taken off.",
        ],
        [
          "I am always first.",
          "way_of(other) > way_of(car): look at which car stands on which side.",
        ],
      ],
    ),
    quiz(
      "Two cars have come farther than you. What does place_of give?",
      "3",
      ["2", "1"],
      "Two cars in front of you, and 1 for yourself.",
      3,
    ),
  ),
  task(
    [
      "A small map",
      "Draw the road and all cars into a corner.",
      "Players look at the road, and have half a second for everything else. A map with three dots answers many questions in this time.",
      "A white line with three colored dots.",
    ],
    guide(
      "draw_polyline",
      ["Script", "map.gd", "_draw"],
      "tutorials/2d/custom_drawing_in_2d.html",
      [
        [
          "Select Map below Screen, and attach a script. It gets the curve and the cars.",
          script("map.gd"),
          code("6-s2", "map.gd", "@onready var road", "@onready var cars"),
        ],
        [
          "Write on_map. It makes a place on the screen out of a place in the world.",
          script("map.gd", "on_map"),
          code("6-s2", "map.gd", "func on_map", "return size"),
        ],
        [
          "Draw the line, and a dot for each car in its own color.",
          script("map.gd", "_draw"),
          code("6-s2", "map.gd", "func _draw", "draw_circle"),
        ],
        ["Run the scene.", RUN, { see: "Three dots that go around the lake." }],
      ],
      "Make your own dot larger than the others. Do you find yourself faster now?",
      [
        ["The map stands still.", "queue_redraw has to be called in _process."],
        [
          "The map is upside down.",
          "z grows towards us, and y on the screen grows downwards. So no minus is needed.",
        ],
      ],
    ),
    quiz(
      "Which part of a place in the world becomes y on the map?",
      "z",
      ["y", "x"],
      "From above, we cannot see the height.",
      2,
    ),
  ),
  task(
    [
      "Slide through the curve",
      "Take away the grip of the back wheels with Space.",
      "It is not the fastest way around a curve, and everybody does it all the same. Feeling good is a reason, too.",
      "Smoke, and a car that comes around.",
    ],
    guide(
      "wheel_friction_slip",
      ["Script", "car.gd", "slide"],
      CLASS + "vehiclewheel3d.html",
      [
        [
          "In car.gd, call slide in each step, and tell it whether Space is pressed.",
          script("car.gd", "_physics_process"),
          code("7-s1", "car.gd", "slide(human"),
        ],
        [
          "Write slide. Both back wheels lose grip, and the smoke begins.",
          script("car.gd", "slide"),
          code("7-s1", "car.gd", "func slide", "Smoke.emitting"),
        ],
        [
          "Run the scene, and hold Space in the curves.",
          RUN,
          { see: "The back of the car swings out." },
        ],
      ],
      "Try 1.0 and 2.5 instead of 1.7. Between spinning around and nothing at all lies your number.",
      [
        [
          "The car turns around itself.",
          "The number is too low for your speed. Or let go of Space earlier. In our tests, 1.1 turned the car around completely.",
        ],
        [
          "There is no smoke.",
          "It needs a speed of more than 6 meters per second.",
        ],
      ],
    ),
    quiz(
      "Why do only the back wheels lose grip?",
      "The front still steers while the back slides",
      ["The front wheels have no grip anyway", "It makes less smoke"],
      "Without grip in front, the car would only go straight on.",
      2,
    ),
  ),
  task(
    [
      "Turbo on the road",
      "Build a pad that makes cars faster for a moment.",
      "A pad is a small promise on the road: if you drive here, you get something. So the best line is not always the shortest one.",
      "Two bright pads that everybody wants.",
    ],
    guide(
      "boost",
      ["Script", "car.gd", "drive"],
      "tutorials/physics/using_area_2d.html",
      [
        [
          "Open pad.tscn, and attach a script to Pad.",
          script("pad.gd"),
          code("7-s2", "pad.gd", "func _ready", "body.boost"),
        ],
        [
          "In car.gd, let boost run down. As long as it lasts, the top speed is higher, and the gas is full.",
          script("car.gd", "drive"),
          code("7-s2", "car.gd", "boost -= delta", "gas = 2.0"),
        ],
        [
          "Run the scene, and drive over both pads.",
          RUN,
          { see: "More than 100 km/h." },
        ],
      ],
      "Put a pad directly before the tightest curve. Is it still a present?",
      [
        [
          "Nothing happens on the pad.",
          "Only a VehicleBody3D counts. And the shape of the Pad has to reach up to the car.",
        ],
        ["The turbo never ends.", "boost -= delta is missing in drive."],
      ],
    ),
    quiz(
      "The opponents use the pads, too. Is this good?",
      "Yes, the same rules for everybody make a fair race",
      ["No, they are for players only", "It makes no difference"],
      "And you can take a pad away from them by driving there first.",
      1,
    ),
  ),
  task(
    [
      "Against yourself",
      "Record your best lap, and let a ghost drive it.",
      "No opponent fits as well as you from five minutes ago: exactly as good as you, and never unfair.",
      "A pale blue car in the second lap.",
    ],
    guide(
      "best_trail",
      ["Script", "race.gd", "follow_trail"],
      CLASS + "transform3d.html",
      [
        [
          "In race.gd, add two lists: where you were in this lap, and in the best one.",
          script("race.gd"),
          code("8-s1", "race.gd", "var trail", "var best_trail"),
        ],
        [
          "Write follow_trail. It writes down the place of your car, and shows the ghost at the same step of the best lap.",
          script("race.gd", "follow_trail"),
          code("8-s1", "race.gd", "func follow_trail", "best_trail[trail"),
        ],
        [
          "Run the scene, and drive two laps.",
          RUN,
          { see: "The ghost appears in the second lap." },
        ],
      ],
      "Save best_trail in a file, as you did with the best time. Then you can race against yourself from yesterday.",
      [
        [
          "The ghost is faster or slower than I was.",
          "Record in _physics_process, which has the same number of steps in each second.",
        ],
        [
          "The ghost pushes me off the road.",
          "It must have no body and no shape. It is only a picture.",
        ],
      ],
    ),
    quiz(
      "Why does finish_lap use trail.duplicate()?",
      "Otherwise trail.clear() would empty the ghost, too",
      ["To make two ghosts", "To save memory"],
      "Without a copy, both names mean the same list.",
      2,
    ),
  ),
  task(
    [
      "The finish",
      "End the race after three laps, and begin again with Enter.",
      "The last thing that players see is what they tell others. So give them a place, a best time, and one key for the next race.",
      "Around the Lake, a whole racing game.",
    ],
    guide(
      "finish_race",
      ["Script", "race.gd", "finish_race"],
      "tutorials/scripting/change_scenes_manually.html",
      [
        [
          "In race.gd, write finish_race, and call it after the last lap. The computer drives your car on.",
          script("race.gd", "finish_race"),
          code("8-s2", "race.gd", "func finish_race", "Count.text"),
        ],
        [
          "Let Enter load the scene again.",
          script("race.gd", "_unhandled_input"),
          code(
            "8-s2",
            "race.gd",
            "func _unhandled_input",
            "reload_current_scene",
          ),
        ],
        [
          "Run your whole game, and drive all three laps.",
          RUN,
          { see: "Place 1, 2 or 3 in large letters." },
        ],
      ],
      "Let two people race one after the other, and say nothing. Which key do they look for?",
      [
        [
          "The race ends after two laps.",
          "car.lap grows at the line. The third lap is over when it is 3.",
        ],
        [
          "Enter starts a new race while I am driving.",
          "player.lap >= LAPS has to be part of the question.",
        ],
      ],
    ),
    quiz(
      "Why does the computer drive your car after the finish?",
      "It looks better than a car that suddenly stands still",
      ["Otherwise the time would go on", "It can win for you"],
      "You have time to read your place, and the picture still moves.",
      1,
    ),
  ),
];

export default lessonsOf("racing-game-in-godot", tasks);
