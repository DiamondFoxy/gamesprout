// Tutorials: the second half of Enemy AI & Behavior Trees.
// Every Unity and Godot script here was run in Unity 6.3 (AI Navigation 2.0.9)
// and Godot 4.8 with a test scene before it was added. The Unreal steps follow
// Epic's 5.4 documentation and were not run.
import { G, noVisual, UE } from "./tutorials-c.mjs";

const NAV =
  "https://docs.unity3d.com/Packages/com.unity.ai.navigation@2.0/manual/";
const addSurface = [
  "Inspector",
  "Add Component",
  "Navigation",
  "NavMesh Surface",
];
const addAgent = ["Inspector", "Add Component", "Navigation", "Nav Mesh Agent"];
const unityBake = [
  "Add a Plane for the floor. Add a NavMesh Surface to it and press Bake.",
  "Inspector ▸ Add Component ▸ Navigation ▸ NavMesh Surface ▸ Bake",
  { see: "A blue area on the floor. The enemy can walk there." },
];
const godotBake = [
  "Add a NavigationRegion3D with a new NavigationMesh. Put the floor inside it and bake.",
  "3D toolbar ▸ Bake NavigationMesh",
  { see: "A blue-green area on the floor. The enemy can walk there." },
];
const unrealNav = [
  "Drag a Nav Mesh Bounds Volume into the level and scale it over the floor. Press P to see the walkable area.",
  "Place Actors ▸ search “Nav Mesh Bounds Volume”",
  { see: "A green area on the floor." },
];
const noPackage = [
  "There is no Navigation group in Add Component.",
  "Install AI Navigation in Window ▸ Package Manager ▸ Unity Registry.",
];

export default {
  "enemy-ai-behavior-trees-5": {
    task: "Patrol between points",
    goal: "Make an enemy walk between four points in order and wait one second at each.",
    why: "A route gives the player something to watch and learn. That is what makes sneaking past an enemy possible.",
    result:
      "An enemy that walks the same route again and again, with a short stop at each point.",
    visual: noVisual(
      "enemy routes",
      "place four coins where the patrol points would be and collect them in order yourself. Check that the route is easy to read.",
    ),
    unity: {
      name: "Nav Mesh Agent",
      at: [addAgent],
      panel: "Inspector and Code editor",
      docs: NAV + "NavAgentPatrol.html",
      steps: [
        unityBake,
        [
          "Add a Capsule named Enemy and give it a Nav Mesh Agent.",
          "Inspector ▸ Add Component ▸ Navigation ▸ Nav Mesh Agent",
        ],
        [
          "Create four empty objects named Point1 to Point4 near the corners.",
          "Hierarchy ▸ Right-click ▸ Create Empty",
        ],
        [
          "Create a script named Patrol and add it to the enemy.",
          "Code editor",
          {
            code: [
              "csharp",
              "using UnityEngine;\nusing UnityEngine.AI;\n\npublic class Patrol : MonoBehaviour\n{\n    [SerializeField] Transform[] points;\n    [SerializeField] float waitSeconds = 1;\n    NavMeshAgent agent;\n    int next;\n    float waited;\n\n    void Start()\n    {\n        agent = GetComponent<NavMeshAgent>();\n        GoToNext();\n    }\n\n    void Update()\n    {\n        if (agent.pathPending || agent.remainingDistance > 0.5f) return;\n        waited += Time.deltaTime;\n        if (waited >= waitSeconds) GoToNext();\n    }\n\n    public void GoToNext()\n    {\n        waited = 0;\n        agent.destination = points[next].position;\n        next = (next + 1) % points.Length;\n    }\n}",
            ],
          },
        ],
        [
          "Drag the four points into the Points list of the Patrol script.",
          "Inspector ▸ Patrol ▸ Points",
        ],
        ["Play and watch two full rounds.", "Toolbar ▸ Play"],
      ],
      check:
        "The enemy visits points 1, 2, 3 and 4, waits one second at each, then starts again.",
      mistakes: [
        [
          "“Index was outside the bounds of the array” appears.",
          "The Points list is empty. Drag the four points into it.",
        ],
        noPackage,
      ],
    },
    unreal: {
      name: "Move To task",
      at: [
        ["Behavior Tree editor", "Right-click", "Tasks", "Move To"],
        ["Behavior Tree editor", "New Task"],
      ],
      panel: "Behavior Tree editor",
      docs: UE("behavior-tree-in-unreal-engine-quick-start-guide"),
      steps: [
        unrealNav,
        [
          "Place four Target Points. Give the enemy Blueprint an Instance Editable array of Target Points named PatrolPoints and an Integer named Next. Fill the array in the level.",
          "Place Actors ▸ search “Target Point”",
        ],
        [
          "Add a Vector key named PatrolLocation.",
          "Blackboard editor ▸ New Key ▸ Vector",
        ],
        [
          "Make a task that stores the next point.",
          "Behavior Tree editor ▸ New Task",
          {
            code: [
              "blueprint",
              "Event Receive Execute AI\n  → Cast Controlled Pawn to BP_Enemy\n  → Set Blackboard Value as Vector (PatrolLocation, PatrolPoints[Next] → Get Actor Location)\n  → Set Next = (Next + 1) % Length of PatrolPoints\n  → Finish Execute (Success ✓)",
            ],
          },
        ],
        [
          "Add a Sequence with your task, Move To (PatrolLocation) and Wait (1.0), from left to right.",
          "Behavior Tree editor",
        ],
        ["Play and watch two full rounds.", "Level Editor toolbar ▸ Play"],
      ],
      check:
        "The enemy visits the four points in order and waits one second at each.",
      mistakes: [
        [
          "The tree stays on your own task.",
          "Every path in the task must end with Finish Execute.",
        ],
        ["The enemy stands still.", "Press P. The floor must be green."],
      ],
      v: false,
    },
    godot: {
      name: "NavigationAgent3D",
      at: [["Scene dock", "+", "NavigationAgent3D"]],
      panel: "Scene dock and Script editor",
      docs: G + "tutorials/navigation/navigation_using_navigationagents.html",
      steps: [
        godotBake,
        [
          "Add a CharacterBody3D named Enemy. Give it a CollisionShape3D, a MeshInstance3D, a NavigationAgent3D and a Timer. Move the shape and the mesh up so the enemy’s feet are at 0.",
          "Scene dock ▸ +",
        ],
        ["Turn on One Shot for the Timer.", "Inspector ▸ Timer ▸ One Shot"],
        [
          "Add four Marker3D nodes near the corners.",
          "Scene dock ▸ + ▸ Marker3D",
        ],
        [
          "Attach this script to the enemy.",
          "Script editor",
          {
            code: [
              "gdscript",
              "extends CharacterBody3D\n\n@export var points: Array[Marker3D]\n@export var speed := 3.0\nvar next := 0\n@onready var agent: NavigationAgent3D = $NavigationAgent3D\n@onready var wait: Timer = $Timer\n\nfunc _ready():\n\twait.timeout.connect(go_to_next)\n\nfunc go_to_next():\n\tagent.target_position = points[next].global_position\n\tnext = (next + 1) % points.size()\n\nfunc _physics_process(_delta):\n\tif agent.is_navigation_finished():\n\t\tif wait.is_stopped(): wait.start()\n\t\treturn\n\tvar way := agent.get_next_path_position() - global_position\n\tway.y = 0\n\tvelocity = way.normalized() * speed\n\tmove_and_slide()",
            ],
          },
        ],
        ["Add the four markers to Points.", "Inspector ▸ Points"],
        ["Run and watch two full rounds.", "Run bar ▸ Run Current Scene (F6)"],
      ],
      check:
        "The enemy visits the four markers in order and waits one second at each.",
      mistakes: [
        [
          "The enemy circles a point and never stops.",
          "Its feet must be at height 0, or the point is never close enough.",
        ],
        [
          "“Out of bounds get index” appears.",
          "The Points list is empty. Add the four markers.",
        ],
      ],
    },
    q: [
      "choice",
      "The enemy is at the last of four points. Why does the code use % (remainder)?",
      [
        "It takes the enemy back to the first point",
        "It makes the enemy walk faster",
        "It picks a random point",
      ],
      0,
      "Points are counted 0, 1, 2, 3. (3 + 1) % 4 is 0, so the route starts again.",
      3,
    ],
  },

  "enemy-ai-behavior-trees-6": {
    task: "Walk around a wall",
    goal: "Send an enemy to a goal behind a wall, and find out when there is no way through.",
    why: "Walking straight at a goal gets an enemy stuck on the first wall. A navigation mesh is a map of where it can walk, so the engine can find a way around.",
    result:
      "An enemy that walks around the wall, and a message when the goal is closed off.",
    visual: noVisual(
      "path finding",
      "build a wall of platforms between the player and a coin. Draw the shortest way around it on paper, then walk it.",
    ),
    unity: {
      name: "NavMesh Surface",
      at: [addSurface],
      panel: "Inspector and Scene view",
      docs: NAV + "CreateNavMesh.html",
      steps: [
        [
          "Add a Plane for the floor and a tall Cube as a wall in the middle. Leave a gap at both ends.",
          "Hierarchy ▸ Right-click ▸ 3D Object",
        ],
        [
          "Add a NavMesh Surface to the floor and press Bake.",
          "Inspector ▸ Add Component ▸ Navigation ▸ NavMesh Surface ▸ Bake",
          { see: "The blue area has a hole around the wall." },
        ],
        [
          "Put a Capsule with a Nav Mesh Agent on one side and an empty object named Goal on the other.",
          "Inspector ▸ Add Component ▸ Navigation ▸ Nav Mesh Agent",
        ],
        [
          "Create a script named GoToGoal, add it to the enemy and drag Goal into it.",
          "Code editor",
          {
            code: [
              "csharp",
              'using UnityEngine;\nusing UnityEngine.AI;\n\npublic class GoToGoal : MonoBehaviour\n{\n    [SerializeField] Transform goal;\n\n    void Start()\n    {\n        var path = new NavMeshPath();\n        NavMesh.CalculatePath(transform.position, goal.position, NavMesh.AllAreas, path);\n        if (path.status == NavMeshPathStatus.PathComplete)\n            GetComponent<NavMeshAgent>().SetPath(path);\n        else\n            Debug.Log("No way to the goal");\n    }\n}',
            ],
          },
        ],
        [
          "Play.",
          "Toolbar ▸ Play",
          { see: "The enemy walks around the end of the wall." },
        ],
        [
          "Stop. Make the wall longer than the floor, press Bake again and play.",
          "Inspector ▸ NavMesh Surface ▸ Bake",
          { see: "The Console says “No way to the goal”." },
        ],
      ],
      check:
        "The enemy walks around the wall. With the way closed, it stays and the Console says so.",
      mistakes: [
        [
          "The enemy walks through the wall.",
          "You moved the wall after baking. Press Bake again.",
        ],
        noPackage,
      ],
    },
    unreal: {
      name: "Nav Mesh Bounds Volume",
      at: [
        ["Place Actors", "Search", "Nav Mesh Bounds Volume"],
        ["Event Graph", "Right-click", "AI Move To"],
      ],
      panel: "Place Actors and Level viewport",
      docs: UE("basic-navigation-in-unreal-engine"),
      steps: [
        [
          "Add a tall Cube as a wall in the middle of the floor. Leave a gap at both ends.",
          "Place Actors ▸ Shapes ▸ Cube",
        ],
        unrealNav,
        [
          "Place a Target Point behind the wall. Give the enemy Blueprint an Instance Editable Target Point variable named Goal and set it in the level.",
          "Place Actors ▸ search “Target Point”",
        ],
        [
          "Move to the goal and print the result.",
          "Event Graph ▸ Right-click ▸ AI Move To",
          {
            code: [
              "blueprint",
              'Event BeginPlay\n  → AI Move To (Pawn: Self, Destination: Goal → Get Actor Location)\n      On Success → Print String "Arrived"\n      On Fail → Print String "No way to the goal"',
            ],
          },
        ],
        [
          "Play. Then close both gaps with cubes and play again.",
          "Level Editor toolbar ▸ Play",
        ],
      ],
      check:
        "The enemy walks around the wall and prints “Arrived”. With the gaps closed it does not reach the goal.",
      mistakes: [
        [
          "The enemy does not move.",
          "Press P. The floor under the enemy and the goal must be green.",
        ],
        [
          "The enemy walks up to the closed wall first.",
          "A path that only goes part of the way was allowed. In a Behavior Tree, turn off Allow Partial Path in Move To.",
        ],
      ],
    },
    godot: {
      name: "NavigationRegion3D",
      at: [
        ["Scene dock", "+", "NavigationRegion3D"],
        ["3D toolbar", "Bake NavigationMesh"],
      ],
      panel: "3D toolbar and Scene dock",
      docs: G + "tutorials/navigation/navigation_introduction_3d.html",
      notes:
        "Godot 4.8 shows “Bake NavigationMesh” above the 3D view when the region is selected. The name can differ slightly in older versions.",
      steps: [
        [
          "Add a NavigationRegion3D with a new NavigationMesh. Put a floor and a tall wall inside it, with a gap at both ends of the wall.",
          "Scene dock ▸ + ▸ NavigationRegion3D",
        ],
        [
          "Select the region and bake.",
          "3D toolbar ▸ Bake NavigationMesh",
          { see: "The blue-green area has a hole around the wall." },
        ],
        [
          "Put an enemy on one side, with a NavigationAgent3D and a One Shot Timer, and a Marker3D named Goal on the other.",
          "Scene dock ▸ +",
        ],
        [
          "Attach this script to the enemy and choose Goal in the Inspector. The Timer gives the map a moment to get ready.",
          "Script editor",
          {
            code: [
              "gdscript",
              'extends CharacterBody3D\n\n@export var goal: Marker3D\n@export var speed := 3.0\n@onready var agent: NavigationAgent3D = $NavigationAgent3D\n\nfunc _ready():\n\tagent.navigation_finished.connect(report)\n\t$Timer.timeout.connect(start)\n\t$Timer.start()\n\nfunc start():\n\tagent.target_position = goal.global_position\n\nfunc report():\n\tif agent.is_target_reachable():\n\t\tprint("Arrived")\n\telse:\n\t\tprint("No way to the goal")\n\nfunc _physics_process(_delta):\n\tif agent.is_navigation_finished(): return\n\tvar way := agent.get_next_path_position() - global_position\n\tway.y = 0\n\tvelocity = way.normalized() * speed\n\tmove_and_slide()',
            ],
          },
        ],
        [
          "Run.",
          "Run bar ▸ Run Current Scene (F6)",
          { see: "The enemy walks around the wall and Output says “Arrived”." },
        ],
        [
          "Stop. Make the wall longer than the floor, bake again and run.",
          "3D toolbar ▸ Bake NavigationMesh",
          {
            see: "The enemy stops at the wall and Output says “No way to the goal”.",
          },
        ],
      ],
      check:
        "The enemy walks around the wall and Output says “Arrived”. With the way closed, Output says “No way to the goal”.",
      mistakes: [
        [
          "The enemy walks into the wall.",
          "Put the wall inside the NavigationRegion3D and bake again.",
        ],
        [
          "Nothing moves.",
          "Select the region and check that the floor has a blue-green area.",
        ],
      ],
    },
    q: [
      "choice",
      "You move a wall after baking. What must you do?",
      [
        "Bake the navigation mesh again",
        "Restart the engine",
        "Make the enemy faster",
      ],
      0,
      "The baked map still shows the old wall until you bake again.",
      1,
    ],
  },

  "enemy-ai-behavior-trees-7": {
    task: "Chase, then give up",
    goal: "Chase the player while the enemy can see them. Give up three seconds after losing them and go back to the route.",
    why: "An enemy that never gives up makes hiding pointless. A short delay before giving up keeps the player nervous, but gives them a way out.",
    result:
      "An enemy that chases you, runs to the place where it last saw you, waits, and goes back to its route.",
    pre: ["Patrol a route", "Store blackboard clues"],
    visual: noVisual(
      "enemy sight",
      "add a Timer node set to 3 that shows a message, so you can feel how long three seconds is in a chase.",
    ),
    unity: {
      name: "Chase script",
      at: [
        [
          "Project",
          "Right-click",
          "Create",
          "Scripting",
          "MonoBehaviour Script",
        ],
      ],
      panel: "Code editor",
      docs: "https://docs.unity3d.com/6000.0/Documentation/ScriptReference/Physics.Linecast.html",
      steps: [
        [
          "Open your patrol scene. Add a wall and a Capsule named Player, then bake again.",
          "Inspector ▸ NavMesh Surface ▸ Bake",
        ],
        [
          "Add a layer named Walls and give it to the wall.",
          "Inspector ▸ Layer ▸ Add Layer",
        ],
        [
          "Create a script named Chase and add it to the enemy, next to Patrol.",
          "Code editor",
          {
            code: [
              "csharp",
              "using UnityEngine;\nusing UnityEngine.AI;\n\npublic class Chase : MonoBehaviour\n{\n    [SerializeField] Transform player;\n    [SerializeField] LayerMask walls;\n    [SerializeField] float sight = 8;\n    [SerializeField] float giveUpSeconds = 3;\n    NavMeshAgent agent;\n    Patrol patrol;\n    float unseen = Mathf.Infinity;\n\n    void Start()\n    {\n        agent = GetComponent<NavMeshAgent>();\n        patrol = GetComponent<Patrol>();\n    }\n\n    void Update()\n    {\n        unseen = CanSee(player) ? 0 : unseen + Time.deltaTime;\n        bool chasing = unseen < giveUpSeconds;\n        if (unseen == 0) agent.destination = player.position;\n        else if (!chasing && !patrol.enabled) patrol.GoToNext();\n        patrol.enabled = !chasing;\n    }\n\n    bool CanSee(Transform target)\n    {\n        return Vector3.Distance(transform.position, target.position) < sight\n            && !Physics.Linecast(transform.position, target.position, walls);\n    }\n}",
            ],
          },
        ],
        [
          "Drag Player into the script and set Walls to your Walls layer.",
          "Inspector ▸ Chase ▸ Player and Walls",
        ],
        [
          "Play. Drag Player close to the enemy in the Scene view, then behind the wall.",
          "Scene view",
        ],
      ],
      check:
        "The enemy chases the player, goes to the last place it saw them, and is back on its route three seconds after losing them.",
      mistakes: [
        [
          "The enemy sees through the wall.",
          "Set the wall’s layer to Walls, and Walls in the Chase script to the same layer.",
        ],
        [
          "The enemy never chases.",
          "Do not put the player or the enemy on the Walls layer.",
        ],
      ],
    },
    unreal: {
      name: "Blackboard decorator",
      at: [
        [
          "Behavior Tree editor",
          "Right-click node",
          "Add Decorator",
          "Blackboard",
        ],
      ],
      panel: "Behavior Tree editor",
      docs: UE("unreal-engine-behavior-tree-node-reference-decorators"),
      steps: [
        [
          "Add a Bool key named HasLineOfSight.",
          "Blackboard editor ▸ New Key ▸ Bool",
        ],
        [
          "Set it when the enemy sees the player, and clear it three seconds after losing them.",
          "AI Controller ▸ Event Graph",
          {
            code: [
              "blueprint",
              "On Target Perception Updated → Branch (Successfully Sensed)\n  True → Clear and Invalidate Timer by Handle (SightTimer)\n       → Set Value as Bool (HasLineOfSight, true)\n  False → Set Timer by Event (LoseSight, Time 3.0) → save as SightTimer\n\nLoseSight (Custom Event) → Set Value as Bool (HasLineOfSight, false)",
            ],
          },
        ],
        [
          "Put Chase to the left of Patrol under the Selector. Add a Blackboard decorator to Chase with the key HasLineOfSight.",
          "Behavior Tree editor ▸ Right-click node ▸ Add Decorator ▸ Blackboard",
        ],
        [
          "Set Observer aborts to Both, so the tree switches at once.",
          "Behavior Tree editor ▸ Details ▸ Flow Control",
        ],
        ["Play, get seen, then hide.", "Level Editor toolbar ▸ Play"],
      ],
      check:
        "The enemy chases as soon as it sees you and is back on patrol about three seconds after you hide.",
      mistakes: [
        [
          "The enemy finishes its patrol walk before it chases.",
          "Set Observer aborts to Both.",
        ],
        [
          "The enemy gives up while it can see you.",
          "Clear the timer when the player is sensed again.",
        ],
      ],
    },
    godot: {
      name: "Ray query",
      at: [["Script editor"]],
      panel: "Script editor",
      docs: G + "tutorials/physics/ray-casting.html",
      steps: [
        [
          "Open your patrol scene. Put a wall inside the region, bake again, and add a CharacterBody3D named Player with a CollisionShape3D.",
          "3D toolbar ▸ Bake NavigationMesh",
        ],
        [
          "Replace the enemy’s script with this one. It is the patrol script plus sight and a chase.",
          "Script editor",
          {
            code: [
              "gdscript",
              'extends CharacterBody3D\n\n@export var points: Array[Marker3D]\n@export var player: Node3D\n@export var speed := 3.0\n@export var sight := 8.0\n@export var give_up_seconds := 3.0\nvar next := 0\nvar unseen := INF\nvar chasing := false\n@onready var agent: NavigationAgent3D = $NavigationAgent3D\n@onready var wait: Timer = $Timer\n\nfunc _ready():\n\twait.timeout.connect(go_to_next)\n\nfunc go_to_next():\n\tagent.target_position = points[next].global_position\n\tnext = (next + 1) % points.size()\n\nfunc can_see(target: Node3D) -> bool:\n\tif global_position.distance_to(target.global_position) > sight: return false\n\tvar ray := PhysicsRayQueryParameters3D.create(\n\t\tglobal_position + Vector3.UP, target.global_position + Vector3.UP)\n\tray.exclude = [get_rid()]\n\tvar hit := get_world_3d().direct_space_state.intersect_ray(ray)\n\treturn hit.get("collider") == target\n\nfunc _physics_process(delta):\n\tunseen = 0.0 if can_see(player) else unseen + delta\n\tvar was_chasing := chasing\n\tchasing = unseen < give_up_seconds\n\tif unseen == 0.0:\n\t\twait.stop()\n\t\tagent.target_position = player.global_position\n\telif was_chasing and not chasing:\n\t\tgo_to_next()\n\tif agent.is_navigation_finished():\n\t\tif not chasing and wait.is_stopped(): wait.start()\n\t\treturn\n\tvar way := agent.get_next_path_position() - global_position\n\tway.y = 0\n\tvelocity = way.normalized() * speed\n\tmove_and_slide()',
            ],
          },
        ],
        [
          "Fill Points again and choose Player.",
          "Inspector ▸ Points and Player",
        ],
        [
          "Run with the player near the enemy, then run with the player behind the wall.",
          "Run bar ▸ Run Current Scene (F6)",
        ],
      ],
      check:
        "The enemy chases a player it can see. When it loses them, it goes to the last place it saw them and is back on its route after three seconds.",
      mistakes: [
        [
          "The enemy never sees the player.",
          "The player needs a CollisionShape3D, or the ray has nothing to hit.",
        ],
        [
          "The enemy sees through the wall.",
          "The wall needs a StaticBody3D with a CollisionShape3D.",
        ],
      ],
    },
    q: [
      "choice",
      "The player hides. Where should the enemy go for the next three seconds?",
      [
        "To the last place it saw the player",
        "To the player’s real position",
        "Straight back to its route",
      ],
      0,
      "Going to the real position would be cheating, because the enemy cannot see it.",
      1,
    ],
  },

  "enemy-ai-behavior-trees-8": {
    task: "Surround a target",
    goal: "Send four enemies to one target. Give each its own place around it, so they do not push each other.",
    why: "If every enemy walks to the same spot, they pile up and look like one enemy. Their own places and some space between them make a group look like a team.",
    result: "Four enemies that spread out in a circle around the target.",
    pre: ["Find a path around walls"],
    visual: noVisual(
      "groups of enemies",
      "place four coins in a circle around the player and check that each has enough space.",
    ),
    unity: {
      name: "Obstacle Avoidance",
      at: [["Inspector", "Nav Mesh Agent", "Obstacle Avoidance"]],
      panel: "Inspector and Code editor",
      docs: NAV + "NavMeshAgent.html",
      steps: [
        unityBake,
        [
          "Add a Capsule with a Nav Mesh Agent. Check that Radius is 0.5 and Quality is High Quality.",
          "Inspector ▸ Nav Mesh Agent ▸ Obstacle Avoidance",
        ],
        [
          "Duplicate it three times (Ctrl+D) and move the copies apart.",
          "Hierarchy ▸ Enemy ▸ Duplicate",
        ],
        [
          "Create an empty object named Squad with this script.",
          "Code editor",
          {
            code: [
              "csharp",
              "using UnityEngine;\nusing UnityEngine.AI;\n\npublic class Squad : MonoBehaviour\n{\n    [SerializeField] NavMeshAgent[] members;\n    [SerializeField] Transform target;\n    [SerializeField] float ring = 2;\n\n    void Update()\n    {\n        for (int i = 0; i < members.Length; i++)\n        {\n            float angle = Mathf.PI * 2 * i / members.Length;\n            var place = new Vector3(Mathf.Cos(angle), 0, Mathf.Sin(angle)) * ring;\n            members[i].destination = target.position + place;\n        }\n    }\n}",
            ],
          },
        ],
        [
          "Drag the four enemies into Members and the player into Target.",
          "Inspector ▸ Squad ▸ Members and Target",
        ],
        ["Play. Move the target in the Scene view.", "Scene view"],
      ],
      check:
        "The four enemies stand in a circle around the target and follow it without overlapping.",
      mistakes: [
        [
          "All enemies stop in a crowd.",
          "Make Ring bigger, or check that every enemy is in Members.",
        ],
        ["Enemies bump into each other.", "Quality must not be None."],
      ],
    },
    unreal: {
      name: "Use RVOAvoidance",
      at: [
        [
          "Enemy Blueprint",
          "Components",
          "Character Movement",
          "Details",
          "Character Movement: Avoidance",
          "Use RVOAvoidance",
        ],
      ],
      panel: "Components and Details",
      docs: UE("using-avoidance-with-the-navigation-system-in-unreal-engine"),
      steps: [
        [
          "Select Character Movement in the enemy Blueprint.",
          "Components ▸ Character Movement",
        ],
        [
          "Tick Use RVOAvoidance and set Avoidance Consideration Radius to 100.",
          "Details ▸ Character Movement: Avoidance",
        ],
        [
          "Give the enemy an Instance Editable Integer named Place, and a Target variable. Move to its own place around the target.",
          "Event Graph ▸ Right-click ▸ AI Move To",
          {
            code: [
              "blueprint",
              "Event BeginPlay\n  → Offset = Rotate Vector Around Axis (In Vect: (200, 0, 0), Angle: Place × 90, Axis: (0, 0, 1))\n  → AI Move To (Pawn: Self, Destination: Target → Get Actor Location + Offset)",
            ],
          },
        ],
        [
          "Place four enemies and set Place to 0, 1, 2 and 3.",
          "Level viewport ▸ Details",
        ],
        ["Play.", "Level Editor toolbar ▸ Play"],
      ],
      check: "The four enemies stand on four sides of the target.",
      mistakes: [
        [
          "Two enemies go to the same side.",
          "Give every enemy a different Place.",
        ],
        ["Enemies do not move.", "Press P. The floor must be green."],
      ],
    },
    godot: {
      name: "Avoidance",
      at: [["Inspector", "NavigationAgent3D", "Avoidance"]],
      panel: "Inspector and Script editor",
      docs: G + "tutorials/navigation/navigation_using_navigationagents.html",
      steps: [
        godotBake,
        [
          "Add an enemy with a NavigationAgent3D and turn on Avoidance.",
          "Inspector ▸ NavigationAgent3D ▸ Avoidance",
        ],
        [
          "Attach this script to the enemy. The agent answers with a safe speed that keeps clear of the others.",
          "Script editor ▸ member.gd",
          {
            code: [
              "gdscript",
              "extends CharacterBody3D\n\n@export var speed := 3.0\n@onready var agent: NavigationAgent3D = $NavigationAgent3D\n\nfunc _ready():\n\tagent.velocity_computed.connect(_on_velocity_computed)\n\nfunc move_to(place: Vector3):\n\tagent.target_position = place\n\tif agent.is_navigation_finished():\n\t\tagent.velocity = Vector3.ZERO\n\t\treturn\n\tvar way := agent.get_next_path_position() - global_position\n\tway.y = 0\n\tagent.velocity = way.normalized() * speed\n\nfunc _on_velocity_computed(safe_velocity: Vector3):\n\tvelocity = safe_velocity\n\tmove_and_slide()",
            ],
          },
        ],
        [
          "Add a Node3D named Squad. Put the enemy inside it, duplicate it three times (Ctrl+D) and move the copies apart.",
          "Scene dock ▸ Squad",
        ],
        [
          "Attach this script to Squad and choose the target.",
          "Script editor ▸ squad.gd",
          {
            code: [
              "gdscript",
              "extends Node3D\n\n@export var target: Node3D\n@export var ring := 2.0\n\nfunc _physics_process(_delta):\n\tvar members := get_children()\n\tfor i in members.size():\n\t\tvar angle := TAU * i / members.size()\n\t\tvar place := Vector3(cos(angle), 0, sin(angle)) * ring\n\t\tmembers[i].move_to(target.global_position + place)",
            ],
          },
        ],
        ["Run.", "Run bar ▸ Run Current Scene (F6)"],
      ],
      check:
        "The four enemies walk without overlapping and stop around the target.",
      mistakes: [
        [
          "The enemies never move.",
          "Turn on Avoidance. Without it, velocity_computed is never sent.",
        ],
        [
          "“Nonexistent function move_to” appears.",
          "Only enemies with member.gd may be inside Squad.",
        ],
      ],
    },
    q: [
      "choice",
      "Four enemies share one target. How do you stop them from piling up?",
      [
        "Give each its own place around the target",
        "Send them all to exactly the same point",
        "Make them all faster",
      ],
      0,
      "Avoidance keeps space between them while they walk. Their own places keep it when they arrive.",
      0,
    ],
  },
};
