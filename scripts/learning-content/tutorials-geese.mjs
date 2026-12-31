// Tutorials: Enemy AI & Behavior Trees. Shorthand is documented in common.mjs, and `second`
// is the other task of a lesson. Every step was done in Godot 4.8 on 31 December 2026 and
// filmed (scripts/videos/godot). The videos show the same steps in the same order.
import * as c from "./geese.mjs";

const D = "https://docs.godotengine.org/en/stable/";
const RUN = "Run bar ▸ Run Current Scene (F6)";
const script = (name, more) => `Script ▸ ${name}${more ? " ▸ " + more : ""}`;
const inspector = (more) => "Inspector ▸ " + more;
const game = (more) => "Game window ▸ " + more;
const pre = [
  "Godot 4.3 or newer, with the project of this task. You can download it above the steps",
  "You can open a scene and run it, for example from Godot 4 Fundamentals",
  "You can change a line in a script. GDScript for Beginners teaches it",
];
/** Lines of a finished file, from one text to another one, below the line `after`. */
const code = (task, name, first, last = first, after = "") => {
  const rows = c.projects[task].end[name].trimEnd().split("\n");
  const top = rows.findIndex((row) => row.includes(after));
  const a = rows.findIndex((row, n) => n >= top && row.includes(first));
  const b = rows.findIndex((row, n) => n >= a && row.includes(last));
  if (a < 0 || b < 0)
    throw Error(`${task}: not in ${name}: ${first} … ${last}`);
  return { code: ["gdscript", rows.slice(a, b + 1).join("\n")] };
};
const goose = (task, ...lines) => code(task, "goose.gd", ...lines);
const godot = (name, at, docs, steps, check, mistakes, notes) => ({
  ...{ name, at: [at], panel: at[0], docs: D + docs, steps, check, mistakes },
  ...(notes ? { notes } : {}),
});
const quiz = (question, right, wrong, why, place = 2) => [
  "choice",
  question,
  [right, ...wrong],
  0,
  why,
  place,
];
const task = ([title, goal, why, result], guide, q) => ({
  ...{ task: title, goal, why, result, engines: ["godot"] },
  pre,
  godot: guide,
  q,
});

const tasks = [
  task(
    [
      "A goose on its round",
      "Let a goose walk from point to point around the garden.",
      "A guard that stands still is only a wall. A guard with a round can be watched and understood, and a player can plan a way past it.",
      "A goose that walks around the hedge, again and again.",
    ],
    godot(
      "Patrol route",
      ["Script", "goose.gd", "patrol"],
      "tutorials/2d/2d_movement.html",
      [
        [
          "Press F6. You are the raccoon. The arrow keys run, and Shift sneaks. Take a pear and bring it into your hole. The goose does not care at all.",
          RUN,
        ],
        [
          "Look at the node Route. It has four markers, and the goose shall walk from one to the next. So it needs a speed, the number of its next point, and the list of all points.",
          script("goose.gd"),
          goose("1-s1", "@export var walk", "@onready var points"),
        ],
        [
          "Walk to the point. When it is near, take the next number. After the last point, the % makes it begin at 0 again.",
          script("goose.gd", "patrol"),
          goose("1-s1", "func _physics_process", "next = (next + 1)"),
        ],
        [
          "To walk, take the direction to the place, and turn the goose that way.",
          script("goose.gd", "walk_to"),
          goose("1-s1", "func walk_to", "rotation ="),
        ],
        [
          "Press F6, and only watch.",
          RUN,
          {
            see: "The goose walks its round, but it gets stuck at the hedge on the way to the last point.",
          },
        ],
        [
          "Select Point4, and set its Position to 600 and 430. Now no hedge is between two points.",
          inspector("Node2D ▸ Transform ▸ Position"),
        ],
        [
          "Press F6 again.",
          RUN,
          { see: "The goose walks around the hedge, and never gets stuck." },
        ],
      ],
      "Move the four points, or add a fifth one with Ctrl+D. The goose uses all children of Route, without a new line of code.",
      [
        [
          "The goose shakes at a point and does not go on.",
          "It never comes near enough. Take a larger number than 10.",
        ],
        [
          "The goose walks into the hedge.",
          "Two points have a hedge between them. The goose walks straight. In lesson 5, it learns to walk around.",
        ],
      ],
      "The enemy in this course is a goose, but the same script works for robots, guards and ghosts.",
    ),
    quiz(
      "What does the % do in (next + 1) % points.size()?",
      "After the last point, it begins with the first one again",
      ["It makes the goose faster", "It chooses a point by chance"],
      "It is the rest of a division. With 4 points, the numbers are 0, 1, 2, 3, and then 0 again.",
      1,
    ),
  ),
  task(
    [
      "Stop, look, go on",
      "Let the goose rest at each point and look to the left and right.",
      "A guard that never stops leaves no good moment to sneak past. A rest gives the player a rhythm: wait, watch, run.",
      "A goose that seems to think, although it only waits.",
    ],
    godot(
      "Timer in the patrol",
      ["Script", "goose.gd", "look_around"],
      "tutorials/scripting/idle_and_physics_processing.html",
      [
        [
          "Press F6. The goose walks like a toy train.",
          RUN,
          { see: "It never stops at a point." },
        ],
        [
          "Give it a time to rest, and two clocks: pause counts down, and clock counts up.",
          script("goose.gd"),
          goose("1-s2", "@export var rest", "var clock"),
        ],
        [
          "While it has a pause, it only looks around. The word return leaves the function before the goose walks.",
          script("goose.gd", "patrol"),
          goose("1-s2", "	if pause > 0", "		return"),
        ],
        [
          "At each point, a pause begins.",
          script("goose.gd", "patrol"),
          goose("1-s2", "		next = (next + 1)", "		pause = rest"),
        ],
        [
          "To look around, turn a little to one side and then to the other one. The cosine swings by itself between 1 and -1.",
          script("goose.gd", "look_around"),
          goose("1-s2", "func look_around", "rotation +="),
        ],
        [
          "Press F6, and watch the goose at a point.",
          RUN,
          { see: "It stops, looks left and right, and goes on." },
        ],
      ],
      "Set Rest to 0.3 in the Inspector, and then to 5. Which goose looks nervous, and which one looks bored?",
      [
        [
          "The goose slides while it looks around.",
          "Set velocity to zero in look_around. move_and_slide goes on with the last speed otherwise.",
        ],
        [
          "It turns more and more to one side.",
          "The clock has to count up. If it stays at 0, the cosine is always 1.",
        ],
      ],
      "Two seconds of rest are very long for a goose, and just right for a player who wants to run past.",
    ),
    quiz(
      "Why is a resting guard good for the player?",
      "The player gets a moment to plan and to run",
      ["The computer can rest", "The goose saves its strength"],
      "Good enemies give players something to understand and to use.",
      2,
    ),
  ),
  task(
    [
      "A cone of sight",
      "Give the goose eyes that see far in front and nothing behind.",
      "Real eyes do not see everything. When players know where an enemy looks, being seen is their mistake, and not bad luck.",
      "A yellow cone in front of the goose that turns red when it sees you.",
    ],
    godot(
      "Field of view",
      ["Script", "goose.gd", "sees"],
      "tutorials/math/vector_math.html",
      [
        ["Press F6, and dance in front of the goose. It is blind.", RUN],
        [
          "Write down how far it can see, and how many degrees to each side. It also has to know the raccoon.",
          script("goose.gd"),
          goose("2-s1", "@export var far", "@export var wide"),
        ],
        [
          "Ask two questions. Is the raccoon near enough? And is its direction close to the direction of the beak?",
          script("goose.gd", "sees"),
          goose("2-s1", "func sees", "return absf"),
        ],
        [
          "Look at every step, and keep the answer. Then ask Godot to draw again.",
          script("goose.gd", "_physics_process"),
          goose("2-s1", "func _physics_process", "queue_redraw"),
        ],
        [
          "Draw what the goose sees: twelve triangles that look like a cone. It is red while the raccoon is inside.",
          script("goose.gd", "_draw"),
          goose("2-s1", "func _draw", "return Vector2.from_angle"),
        ],
        [
          "Press F6, and walk into the cone.",
          RUN,
          { see: "The cone turns red, and yellow again behind the goose." },
        ],
      ],
      "Set Wide to 90, and then to 15. Can you still sneak past? Find the number that feels fair.",
      [
        [
          "The goose sees me only when it looks to the right.",
          "Compare with rotation, and use angle_difference. It also works where 180 and -180 degrees meet.",
        ],
        [
          "Nothing is drawn.",
          "queue_redraw is missing. Without it, Godot draws only once.",
        ],
      ],
      "In the finished game, you can hide the cone. While you build, always show what an enemy knows.",
    ),
    quiz(
      "What do you need to know if the raccoon is inside the cone?",
      "The distance and the angle to it",
      ["Only the distance", "The speed of the raccoon"],
      "The distance alone makes a circle. The angle cuts the cone out of it.",
      1,
    ),
  ),
  task(
    [
      "Hedges hide you",
      "Let the sight of the goose end at the first hedge.",
      "Hiding is the heart of every stealth game. If enemies look through walls, players feel cheated, and they are right.",
      "A cone that is cut off by hedges, and a raccoon that is safe behind them.",
    ],
    godot(
      "Line of sight with a ray",
      ["Script", "goose.gd", "look_along"],
      "tutorials/physics/ray-casting.html",
      [
        [
          "Press F6, and hide behind the hedge on the left. The goose looks right through it.",
          RUN,
          { see: "The cone goes through the hedge, and turns red." },
        ],
        [
          "Send a ray from the goose in one direction. It ends at the first thing on layer 1, where the hedges are. If nothing is hit, it goes on to its end.",
          script("goose.gd", "look_along"),
          goose("2-s2", "## How far one can look", "return hit.position"),
        ],
        [
          "Add a third question to sees: does the ray reach the raccoon?",
          script("goose.gd", "sees"),
          goose("2-s2", "	if absf(angle", "return look_along"),
        ],
        [
          "Use the same ray for the edge of the cone. to_local is needed because the ray works with places in the world, and _draw with places on the goose.",
          script("goose.gd", "edge"),
          goose("2-s2", "return to_local"),
        ],
        [
          "Press F6, and hide at the same place.",
          RUN,
          { see: "The cone ends at the hedge, and stays yellow." },
        ],
      ],
      "Walk slowly out of your hiding place. At which moment does the cone turn red? It is when the middle of the raccoon can be seen.",
      [
        [
          "The goose never sees me any more.",
          "The ray hits the raccoon or the goose itself. Both are on layer 2, and the ray may only ask for layer 1.",
        ],
        [
          "The cone looks as if it had steps.",
          "It has only twelve triangles. Take 24 in both functions, and it gets smoother.",
        ],
      ],
      "Also your hole is safe. It has a body on layer 1, so nobody can look inside.",
    ),
    quiz(
      "Why does the ray ask only for layer 1?",
      "So that only hedges stop it, and not the raccoon",
      ["Layer 1 is the fastest", "A ray can only use one layer"],
      "The ray shall find what is in the way, and the raccoon is the goal.",
      2,
    ),
  ),
  task(
    [
      "Patrol or chase",
      "Give the goose two states, and let it chase you when it sees you.",
      "With each new skill, the code of an enemy gets harder to follow. States bring order: the goose does exactly one thing, and it has a name.",
      "A goose with a word above its head, and it runs after you.",
    ],
    godot(
      "State machine",
      ["Script", "goose.gd", "match state"],
      "tutorials/scripting/gdscript/gdscript_basics.html#match",
      [
        [
          "Press F6, and stand in front of the goose. It sees you, and does nothing.",
          RUN,
        ],
        [
          "Write the names of all states. An enum is a list of words that the script knows.",
          script("goose.gd"),
          goose("3-s1", "enum State"),
        ],
        [
          "Add a speed for running, and the state at the beginning.",
          script("goose.gd"),
          goose("3-s1", "var state :="),
        ],
        [
          "Let match choose what to do. In each state, write first what the goose does, and then what brings it into another state.",
          script("goose.gd", "_physics_process"),
          goose("3-s1", "	match state", "				state = State.PATROL"),
        ],
        [
          "Press F6, let the goose see you, and run into your hole.",
          RUN,
          {
            see: "PATROL becomes CHASE. As soon as you are out of sight, it is PATROL again.",
          },
        ],
      ],
      "Draw the two states as circles on paper, and the changes as arrows. Next to each arrow, write what has to happen.",
      [
        [
          "The goose does two things at the same time.",
          "The call of patrol is still above match. It belongs into the state PATROL.",
        ],
        [
          "It cannot catch me.",
          "It runs with 140, and the raccoon with 150. That is on purpose: whoever runs in time gets away.",
        ],
      ],
      "The label above the goose is ready in this project. It shows the name of the state.",
    ),
    quiz(
      "What belongs to a state?",
      "What the enemy does, and when it changes to another state",
      ["Only the picture of the enemy", "The points of the player"],
      "Behavior and exits: with these two, a state is complete.",
      1,
    ),
  ),
  task(
    [
      "Search, then give up",
      "Let the goose remember where it saw you last, and look for you there.",
      "An enemy that forgets you at once seems silly. One that always finds you is no fun either. Between them is the best moment of a stealth game: it knows that you are near.",
      "A goose that comes to your last place, looks around and gives up after four seconds.",
    ],
    godot(
      "Last known position",
      ["Script", "goose.gd", "search_at"],
      "tutorials/scripting/gdscript/gdscript_basics.html#match",
      [
        [
          "Press F6, let the goose chase you, and jump into your hole. It turns around at once.",
          RUN,
        ],
        [
          "Add a third state, and the number of seconds that the goose is patient.",
          script("goose.gd"),
          goose("3-s2", "enum State"),
        ],
        [
          "The goose needs a memory: the clue is the last place, and hope says how long it will still search.",
          script("goose.gd"),
          goose("3-s2", "var clue", "var hope"),
        ],
        [
          "While it sees you, it keeps your place. When it loses you, it begins to search at the last one.",
          script("goose.gd", "State.CHASE"),
          goose("3-s2", "		State.CHASE:", "search_at(clue)"),
        ],
        [
          "In the new state, it runs to the clue and looks around, until it sees you or has no hope left.",
          script("goose.gd", "State.SEARCH"),
          goose("3-s2", "		State.SEARCH:", "				state = State.PATROL"),
        ],
        [
          "Write what happens when a search begins.",
          script("goose.gd", "search_at"),
          goose("3-s2", "func search_at", "state = State.SEARCH"),
        ],
        [
          "Press F6, and hide in the hole again.",
          RUN,
          {
            see: "CHASE, then SEARCH in front of your hole, and then PATROL.",
          },
        ],
      ],
      "Set Patience to 1, and then to 10. How does your heart feel in the hole?",
      [
        [
          "The goose always runs to where I am now.",
          "It takes hero.position while it searches. It may only know the clue.",
        ],
        [
          "It never gives up.",
          "hope has to become smaller in SEARCH, and nowhere else may it be filled again.",
        ],
      ],
      "The goose is not allowed to cheat. It uses only what it has seen itself, and that is why players can trick it.",
    ),
    quiz(
      "Where does the goose search?",
      "Where it saw the raccoon last",
      ["Where the raccoon is now", "At a point that chance chooses"],
      "The computer always knows where you are. A fair enemy pretends that it does not.",
      2,
    ),
  ),
  task(
    [
      "Steps can be heard",
      "Let the goose hear you when you run close to it.",
      "With eyes only, you are safe behind every goose, and there is nothing to think about. Ears make every step a decision: fast and loud, or slow and quiet?",
      "A goose that turns around when you run, and stays calm when you sneak.",
    ],
    godot(
      "Hearing by distance",
      ["Script", "goose.gd", "hears"],
      "classes/class_vector2.html#class-vector2-method-distance-to",
      [
        [
          "Press F6, and run behind the goose. The ring shows how far your steps can be heard. The goose hears nothing.",
          RUN,
        ],
        [
          "Open raccoon.gd. Its noise is 130 while it runs, 25 while it sneaks, and 0 when it stands.",
          script("raccoon.gd"),
          code("4-s1", "raccoon.gd", "	noise = 0.0"),
        ],
        [
          "The goose hears you when it stands inside the ring.",
          script("goose.gd", "hears"),
          goose("4-s1", "func hears", "return position"),
        ],
        [
          "A sound is a reason to look, and not to chase. So in PATROL, the goose searches at the place of the sound.",
          script("goose.gd", "State.PATROL"),
          goose("4-s1", "			elif hears", "search_at(hero.position)"),
        ],
        [
          "Do the same in SEARCH. Each new sound gives the goose a new clue.",
          script("goose.gd", "State.SEARCH"),
          goose(
            "4-s1",
            "			elif hears",
            "search_at(hero.position)",
            "State.SEARCH:",
          ),
        ],
        [
          "Press F6. Run behind the goose first, and hide. Then sneak behind it with Shift.",
          RUN,
          { see: "It comes when you run, and it stays calm when you sneak." },
        ],
      ],
      "Can you take the pear behind the first hedge while the goose stands next to it?",
      [
        [
          "The goose hears me through a hedge.",
          "That is right. Sounds go around things. If you do not want it, make the ring smaller behind hedges.",
        ],
        [
          "It chases me at once when I run.",
          "A sound has to begin a search. Use search_at, and not the state CHASE.",
        ],
      ],
      "Seeing and hearing have different answers. Because of that, players understand what gave them away.",
    ),
    quiz(
      "Why does a sound begin a search, and not a chase?",
      "The goose knows the place, but not who was there",
      ["Searching is faster", "Geese do not like to run"],
      "The less an enemy knows, the more careful its answer is. That feels natural.",
      1,
    ),
  ),
  task(
    [
      "Time to notice",
      "Give the goose a moment in which it becomes sure, and show it.",
      "Now one step into the cone is enough, and everything is lost. People need a moment to understand what they see. A goose with the same moment feels alive, and you can still jump back.",
      "A cone that slowly turns from yellow to red, faster when you are near.",
    ],
    godot(
      "Awareness meter",
      ["Script", "goose.gd", "notice"],
      "classes/class_@globalscope.html#class-globalscope-method-clampf",
      [
        [
          "Press F6, and touch the edge of the cone for a moment. The goose is sure at once.",
          RUN,
        ],
        [
          "Add how slowly it understands, and its alarm. 0 is calm, and 1 is sure.",
          script("goose.gd"),
          goose("4-s2", "var alarm"),
        ],
        [
          "While it sees you, the alarm goes up. Near the goose, the part of the distance is small, so the alarm goes up quickly. Out of sight, it slowly goes down.",
          script("goose.gd", "notice"),
          goose("4-s2", "## Being close", "clampf(alarm"),
        ],
        [
          "Call notice at every step. Then change both questions: not if it sees you, but if it is sure.",
          script("goose.gd", "_physics_process"),
          goose("4-s2", "			if alarm >= 1"),
        ],
        [
          "Mix the color of the cone from the alarm. So everybody can see how sure the goose is.",
          script("goose.gd", "_draw"),
          goose("4-s2", "	var color"),
        ],
        [
          "Press F6. Step into the cone and out again, and then stay inside.",
          RUN,
          {
            see: "The cone gets orange and calm again. The second time, it gets red, and the chase begins.",
          },
        ],
      ],
      "Set Reaction to 1.5, and then to 0.1. The same goose is now sleepy or a hunter.",
      [
        [
          "The goose never becomes sure.",
          "The alarm goes down as fast as it goes up. Look at the numbers in both parts.",
        ],
        [
          "The alarm goes on growing, and it stays red for a long time.",
          "clampf is missing. It keeps the number between 0 and 1.",
        ],
      ],
      "One number makes an enemy easy or hard here. That is good for levels, and for an option that helps beginners.",
    ),
    quiz(
      "What does a slow alarm give to the player?",
      "A chance to correct a mistake",
      ["More points", "A faster raccoon"],
      "Players accept to be caught when they saw it coming.",
      2,
    ),
  ),
  task(
    [
      "A way around the hedge",
      "Bake a map of the ground, and let the goose find its way on it.",
      "Until now, the goose walks straight at you. One hedge is enough, and it runs against the leaves. That is funny once.",
      "A goose that walks around every hedge, wherever you are.",
    ],
    godot(
      "NavigationAgent2D",
      ["Scene", "Ground", "Bake NavigationPolygon"],
      "tutorials/navigation/navigation_introduction_2d.html",
      [
        [
          "Press F6. Wait behind the hedge on the left, and make a sound when the goose is on the other side.",
          RUN,
          { see: "It runs against the hedge, and gets stuck." },
        ],
        [
          "Select Ground. This node knows where one can walk, but its map is still empty. Click Bake NavigationPolygon.",
          "Toolbar ▸ Bake NavigationPolygon",
          {
            see: "The free ground is filled with color, and there is a gap around each hedge.",
          },
        ],
        [
          "The goose already has a child with the name Guide. It is a NavigationAgent2D and finds ways on this map.",
          script("goose.gd"),
          goose("5-s1", "var guide"),
        ],
        [
          "Tell the guide where to go. It answers with the next corner, and the goose walks there.",
          script("goose.gd", "walk_to"),
          goose("5-s1", "	guide.target_position", "	var way := position"),
        ],
        [
          "The guide stops a few steps before the goal. So a point is reached at 20 pixels, and not at 10.",
          script("goose.gd", "patrol"),
          goose("5-s1", "	if position.distance_to(goal)"),
        ],
        [
          "Press F6, and make a sound behind the hedge again.",
          RUN,
          { see: "The goose walks around the hedge to you." },
        ],
      ],
      "Move a hedge, and bake again. Does the goose still find every way? Without baking, it believes in the old map.",
      [
        [
          "The goose does not move any more.",
          "The map is empty. Bake it, and save the scene.",
        ],
        [
          "It gets stuck at the corners.",
          "The Agent Radius of the map is too small. It has to be a little larger than the body of the goose.",
        ],
      ],
      "The project tells the map which things are in the way: hedges and hole are in the group navigation_polygon_source_geometry_group.",
    ),
    quiz(
      "You have moved a hedge, and geese walk against it. What did you forget?",
      "To bake the map again",
      ["To make the geese smaller", "To restart the computer"],
      "The map is made once, and not while the game runs. Baking updates it.",
      1,
    ),
  ),
  task(
    [
      "Mud costs more",
      "Tell the goose that a way through mud is slow, and draw the way that it plans.",
      "The shortest way is not always the fastest. A goose that walks through deep mud, while there is grass beside it, does not look clever.",
      "A goose that walks around the mud, with its plan as a blue line.",
    ],
    godot(
      "Travel cost",
      ["Inspector", "NavigationRegion2D", "Travel Cost"],
      "tutorials/navigation/navigation_using_navigationregions.html",
      [
        [
          "Press F6. Today, the round of the goose leads past the mud.",
          RUN,
          { see: "It walks straight through the mud, very slowly." },
        ],
        [
          "Draw the plan of the guide. It is a list of corners, and lines between them show the way.",
          script("goose.gd", "_draw"),
          goose("5-s2", "	# The way that", "		draw_line"),
        ],
        [
          "Mud is a region of its own. Select it, and set Travel Cost to 4. Now each step in the mud counts like four steps on the grass.",
          inspector("Travel Cost"),
        ],
        [
          "Press F6, and look at the blue line.",
          RUN,
          { see: "The way leads around the mud, and the goose is faster." },
        ],
      ],
      "Set Travel Cost to 1.5. Is the way around still worth it? Find the number where the goose changes its mind.",
      [
        [
          "The goose still walks through the mud.",
          "The way around may cost even more. Take a larger number, or make the mud larger.",
        ],
        [
          "There is no way into the mud at all.",
          "The edges of both regions have to touch. The node Edge cuts the mud out of the ground, exactly along its border.",
        ],
      ],
      "In mud, everybody has about a third of the speed. Three or four is therefore an honest price. You can also use costs for danger, light or noise.",
    ),
    quiz(
      "What does a Travel Cost of 4 mean?",
      "One step there counts like four steps elsewhere",
      ["The goose may go there four times", "The mud is four times as large"],
      "The guide looks for the way with the smallest sum, and not for the shortest one.",
      2,
    ),
  ),
  task(
    [
      "A tree that decides",
      "Turn the states into a behavior tree with only two kinds of knots.",
      "Three states have a few arrows. With six states, you have to think about thirty. A behavior tree has no arrows: it asks its questions from top to bottom, and the first yes decides.",
      "The same goose as before, but its whole thinking fits into five lines.",
    ],
    godot(
      "Behavior tree",
      ["Script", "goose.gd", "tree"],
      "tutorials/scripting/gdscript/gdscript_basics.html#lambda-functions",
      [
        [
          "Look at match in goose.gd. The same exits are written in several states. Each new state makes it longer.",
          script("goose.gd", "_physics_process"),
        ],
        [
          "Open branch.gd. The first knot asks one part after the other, until one says yes. Many tools call it selector.",
          script("branch.gd", "first"),
          code("6-s1", "branch.gd", "## Asks one", "		return false"),
        ],
        [
          "The second knot needs a yes from all parts, or it stops. Many tools call it sequence.",
          script("branch.gd", "every"),
          code("6-s1", "branch.gd", "## All parts", "		return true"),
        ],
        [
          "Write the tree of the goose. Is it sure? Then chase. Does it have a clue? Then search. Otherwise, patrol.",
          script("goose.gd", "tree"),
          goose("6-s1", "## The first branch", "])"),
        ],
        [
          "The enum, the state and the whole match can go. One line asks the tree.",
          script("goose.gd", "_physics_process"),
          goose("6-s1", "	tree.call"),
        ],
        [
          "chase and search are ready below. patrol also has to say what it does, and answer with yes.",
          script("goose.gd", "patrol"),
          goose("6-s1", "func patrol", "		return true"),
        ],
        [
          "Eyes and ears fill the memory at one place. The function search_at is not needed any more.",
          script("goose.gd", "notice"),
          goose("6-s1", "	if hears() or", "		hope -= delta"),
        ],
        [
          "Press F6, get seen, and hide.",
          RUN,
          { see: "PATROL, CHASE, SEARCH and PATROL, as before." },
        ],
      ],
      "Read the tree aloud, like a sentence: if I am sure, I chase. If not, and I have a clue, I search. If not, I patrol.",
      [
        [
          "The goose only patrols.",
          "patrol always says yes. So it has to be the last branch, or nothing below it is ever asked.",
        ],
        [
          "An error says that a function returns no value.",
          "Every part has to answer with true or false. Look for a way through the function without return.",
        ],
      ],
      "Tools for large games know a third answer: running, for actions that take time. Here the tree is asked again at every step, so yes and no are enough.",
    ),
    quiz(
      "A selector has three parts, and the first one says yes. What happens?",
      "The other two are not asked",
      ["All three run", "The last one decides"],
      "That is how importance works in a tree: the top comes first.",
      1,
    ),
  ),
  task(
    [
      "One new branch",
      "Let geese love bread more than their duty, with one line in the tree.",
      "A new idea should be cheap. In a tree, you write one question and one action, and put them where they belong. Nothing else changes.",
      "A raccoon that drops bread with B, and a goose that forgets everything for it.",
    ],
    godot(
      "Priority of branches",
      ["Script", "goose.gd", "smells_bread"],
      "tutorials/scripting/gdscript/gdscript_basics.html#lambda-functions",
      [
        [
          "Press F6. B drops a piece of bread. The goose walks past it.",
          game("B"),
        ],
        [
          "Write the question: is there bread closer than 170 pixels? Keep its place.",
          script("goose.gd", "smells_bread"),
          goose("6-s2", "func smells_bread", "	return false"),
        ],
        [
          "Write the action: walk to the bread, and eat it. The garden makes the piece smaller, until nothing is left.",
          script("goose.gd", "eat"),
          goose("6-s2", "func eat", "	return true"),
        ],
        [
          "Add the branch at the top. Bread is now more important than you.",
          script("goose.gd", "tree"),
          goose("6-s2", "	Branch.every([smells", "	Branch.every([is_sure"),
        ],
        [
          "Press F6. Let the goose chase you, press B, and run.",
          game("B"),
          {
            see: "It stops at the bread and eats for three seconds. You are home by then.",
          },
        ],
      ],
      "Move the new line below the one with chase. Now the goose eats only when it does not see you. Same parts, another order, another character.",
      [
        [
          "The goose ignores the bread.",
          "Is its branch below patrol? Everything after patrol is never asked.",
        ],
        [
          "The goose stands beside the bread and does nothing.",
          "It has to come closer than 25 pixels before it eats. Compare the numbers in eat.",
        ],
      ],
      "You have three pieces at the same time. A helper without a limit takes the fun out of the game.",
    ),
    quiz(
      "The bread shall only work when the goose does not chase. Where does its branch go?",
      "Below the chase and above the patrol",
      ["To the very top", "To the very end"],
      "The chase is asked first. Only if it says no, the bread gets its turn.",
      2,
    ),
  ),
  task(
    [
      "Call the others",
      "Let three geese share what they know on one common board.",
      "Three geese that do not know of each other are three times the same riddle. When one calls, the whole garden is awake, and your plan has to change.",
      "One goose sees you, and the others come running to help.",
    ],
    godot(
      "Shared blackboard",
      ["Script", "flock.gd", "tell"],
      "classes/class_node.html",
      [
        [
          "Press F6, and get seen. One goose chases, and the others go on with their round.",
          RUN,
        ],
        [
          "Open flock.gd. It is the board of all geese: one place, and for how many seconds this news is still fresh.",
          script("flock.gd"),
          code("7-s1", "flock.gd", "var place", "	fresh -= delta"),
        ],
        [
          "Every goose needs the board. While it chases, it writes your place there.",
          script("goose.gd", "chase"),
          goose("7-s1", "	flock.tell"),
        ],
        [
          "Write a question and an action again. News only counts when it is fresh, and closer than 450 pixels.",
          script("goose.gd", "help"),
          goose("7-s1", "func has_news", "	return true"),
        ],
        [
          "Put the branch below the chase. Whoever sees you does not have to ask others.",
          script("goose.gd", "tree"),
          goose("7-s1", "	Branch.every([is_sure", "	Branch.every([has_news"),
        ],
        [
          "Press F6, and get seen again.",
          RUN,
          {
            see: "One goose shows CHASE, and geese that are near show HELP.",
          },
        ],
      ],
      "Let fresh begin with 10 instead of 3. How long do you have to wait in your hole now?",
      [
        [
          "All geese come, even from the other end of the garden.",
          "The question for the distance is missing in has_news.",
        ],
        [
          "The geese never calm down.",
          "fresh has to become smaller in flock.gd, and only a goose that really sees you may call tell.",
        ],
      ],
      "Such a common board is called blackboard. The geese never talk to each other. So a goose can come or go, and nothing breaks.",
    ),
    quiz(
      "What is a blackboard in a game?",
      "A place where enemies write and read what they know",
      ["A picture in the background", "The list of the best players"],
      "Everybody uses the same board, and nobody has to know who else is there.",
      1,
    ),
  ),
  task(
    [
      "Everybody gets a place",
      "Let the geese come from different sides, and not on one heap.",
      "Three geese at the same place look like one goose with six wings. When each one has its own place, they look clever and cut off your way, although nobody planned it.",
      "A ring of geese in front of your hole.",
    ],
    godot(
      "Places in a circle",
      ["Script", "flock.gd", "place_for"],
      "tutorials/math/vector_math.html",
      [
        [
          "Press F6, get seen, and hide in your hole. All geese want to stand on the same place.",
          RUN,
          { see: "The geese push together on one heap." },
        ],
        [
          "Sort the geese by their distance. The nearest one keeps its side, and the others get the next parts of the circle.",
          script("flock.gd", "place_for"),
          code("7-s2", "flock.gd", "## Everybody gets", "* 80"),
        ],
        [
          "Push every goose away from others that are closer than 60 pixels. The closer they are, the stronger it is.",
          script("flock.gd", "keep_apart"),
          code("7-s2", "flock.gd", "## Away from", "	return push"),
        ],
        [
          "In help, ask for the own place, and not for the place of the raccoon.",
          script("goose.gd", "help"),
          goose("7-s2", "	var goal: Vector2 = flock.place_for"),
        ],
        [
          "Mix the push into every step. limit_length takes care that nobody gets faster by it.",
          script("goose.gd", "walk_to"),
          goose("7-s2", "	way = (way"),
        ],
        [
          "Press F6, get seen, and hide.",
          RUN,
          { see: "The geese stand around your hole, each at its own place." },
        ],
      ],
      "Change 80 to 160. The circle gets wider, and now there are gaps to run through. Which one is more fun?",
      [
        [
          "Two geese change places all the time.",
          "Their distance is nearly the same. Give each goose a fixed number instead of sorting.",
        ],
        [
          "The geese tremble when they are close.",
          "The push is too strong. Multiply it by 0.5.",
        ],
      ],
      "Swarms of birds and fish work with the same idea: keep a distance to your neighbors, and follow a common goal.",
    ),
    quiz(
      "Why does the nearest goose keep its side?",
      "So that nobody has to run through the others",
      ["It is the leader", "The others cannot see"],
      "Each goose gets a place on its own side, and the ring closes quickly.",
      2,
    ),
  ),
  task(
    [
      "Signs that explain",
      "Show players what a goose thinks, and give them half a second before it runs.",
      "The cleverest enemy is worth nothing when nobody understands it. Players only see that they lost. A sign and a short warning turn that into: I knew it!",
      "Small signs for players, and all thoughts of the geese for you with F1.",
    ],
    godot(
      "Signs and a debug view",
      ["Script", "sign.gd", "SIGNS"],
      "tutorials/2d/custom_drawing_in_2d.html",
      [
        [
          "Press F6, and get seen. Words, cones and lines are everywhere. That is good for you, but not for players.",
          RUN,
        ],
        [
          "Open sign.gd. Write one sign for each thing that players have to know. Patrol gets none, because nothing is special about it.",
          script("sign.gd"),
          code("8-s1", "sign.gd", "const SIGNS"),
        ],
        [
          "If the thoughts are shown, write the word. If not, write the sign.",
          script("sign.gd", "_process"),
          code("8-s1", "sign.gd", "	if goose.garden", "SIGNS.get"),
        ],
        [
          "Hide the cone and the line, too, when the thoughts are off. The garden already knows F1.",
          script("goose.gd", "_draw"),
          goose("8-s1", "	if not garden.shows", "		return"),
        ],
        [
          "When a chase begins, the goose first stands still for half a second. In your game, a loud honk belongs here.",
          script("goose.gd", "chase"),
          goose("8-s1", "	# First a loud", "	walk_to(clue, 0.0"),
        ],
        [
          "Press F6, then F1, and get seen.",
          game("F1"),
          {
            see: "Above the goose is a !, then it runs. Its helpers show ?!, and before they give up, you see a ?.",
          },
        ],
      ],
      "Let somebody play who has never seen the game, with the thoughts turned off. Can they tell you why they were caught?",
      [
        [
          "The goose never begins to run.",
          "honk is filled again at every step. It may only be filled when doing was not CHASE before.",
        ],
        [
          "I see no signs at all.",
          "You are still in patrol, or the word in SIGNS is written differently than in the script of the goose.",
        ],
      ],
      "The warning is called telegraph. Boss Battle Design has a whole lesson about it.",
    ),
    quiz(
      "Why does the goose wait before it runs?",
      "The player can see what happens and react",
      ["The path has to be loaded", "It is tired"],
      "Half a second is short for the goose, and long enough for a decision.",
      1,
    ),
  ),
  task(
    [
      "Fair or unfair?",
      "Let a test player play thirty nights, and count how often it is caught.",
      "You know your garden by heart. For you, everything is easy. Numbers from many games tell you more than your own feeling.",
      "Three lines in the Output: how hard easy, normal and hard really are.",
    ],
    godot(
      "Automatic playtest",
      ["Script", "fair.gd", "is_caught"],
      "classes/class_engine.html#class-engine-property-time-scale",
      [
        [
          "Look at bot.gd. It is a simple test player that is ready for you: it takes the next pear, keeps away from geese, and runs home when one chases it.",
          script("bot.gd"),
        ],
        [
          "Open fair.gd. Write three levels. Only three numbers of the goose change: how far it sees, how fast it runs, and how slowly it understands.",
          script("fair.gd"),
          code("8-s2", "fair.gd", "const NIGHTS", "var bot"),
        ],
        [
          "T starts the test. The game runs twenty times as fast, and each level gets ten nights.",
          script("fair.gd", "test"),
          code(
            "8-s2",
            "fair.gd",
            "func _unhandled",
            "max_physics_steps_per_frame = 8",
          ),
        ],
        [
          "Play one night. The geese start at a random point, so no two nights are the same. After 90 seconds, the sun comes up.",
          script("fair.gd", "is_caught"),
          code("8-s2", "fair.gd", "## Plays one", "return garden.caught"),
        ],
        [
          "Press F6, and then T. The test takes about a minute.",
          game("T"),
          { see: "The raccoon races through the garden by itself." },
        ],
        [
          "Read the Output. The numbers are a little different each time, but hard should catch more often than easy.",
          "Output",
          { see: "Three lines, such as easy: caught in 2 of 10 nights." },
        ],
      ],
      "Set the run of hard to 175, which is faster than the raccoon. What does the test say, and would you still like to play it?",
      [
        [
          "All levels have the same result.",
          "Look at the names in LEVELS. They have to be exactly the names of the variables of the goose.",
        ],
        [
          "The geese run through hedges during the test.",
          "Only time_scale was changed. Without more physics steps, each step gets twenty times as long.",
        ],
      ],
      "The test player is not a person. It tells you if one level is harder than another one. If it is fun, only people can tell you.",
    ),
    quiz(
      "What can such a test not tell you?",
      "If the game is fun",
      ["Which level is harder", "If a level can be won"],
      "Numbers find mistakes and compare levels. For fun, watch real people.",
      2,
    ),
  ),
];
export default Object.fromEntries(
  Array.from({ length: 8 }, (_, n) => [
    `enemy-ai-behavior-trees-${n + 1}`,
    { ...tasks[2 * n], second: tasks[2 * n + 1] },
  ]),
);
