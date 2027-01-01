// The projects of the course Card Game in Godot: an owl defends her nest against night thieves with
// a deck of cards. The rules of a fight are a class of their own, without any picture, so that a
// program can play many fights in a moment. Each task adds one part of the game.
// The lessons, the videos and the downloads all use these files.
import { svg } from "./hitboxes.mjs";
import { text, TASKS } from "./mobile.mjs";

export { TASKS };
const dark =
  'stroke="#1b2140" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';
let seed = 41;
const chance = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const art = (body, sky = "#33406b") =>
  svg(120, 84, `<rect width="120" height="84" fill="${sky}"/>${body}`);
export const pictures = {
  "night.svg": svg(
    960,
    540,
    `<rect width="960" height="540" fill="#1d2547"/>` +
      Array.from({ length: 46 }, () => {
        const [x, y] = [(chance() * 950) | 0, (chance() * 300) | 0];
        return `<circle cx="${x}" cy="${y}" r="${(1 + chance() * 1.8).toFixed(1)}" fill="#dfe6ff"/>`;
      }).join("") +
      `<circle cx="470" cy="84" r="46" fill="#f6ecc2"/><circle cx="486" cy="72" r="40" fill="#1d2547"/><path d="M0 330q160-60 330-20t320-10 310 10v230H0z" fill="#27315a"/><path d="M0 380q240-40 480-10t480-10v180H0z" fill="#2f3b66"/>`,
  ),
  "owl.svg": svg(
    130,
    140,
    `<path d="M30 40l-8-26 24 12M100 40l8-26-24 12" fill="#8a5f3d" ${dark}/><ellipse cx="65" cy="80" rx="46" ry="54" fill="#a87549" ${dark}/><path d="M21 74q-12 26 6 46 12-10 8-42zM109 74q12 26-6 46-12-10-8-42z" fill="#8a5f3d" ${dark}/><ellipse cx="65" cy="94" rx="27" ry="34" fill="#e7cfa4"/><circle cx="46" cy="52" r="18" fill="#fff" ${dark}/><circle cx="84" cy="52" r="18" fill="#fff" ${dark}/><circle cx="48" cy="53" r="8" fill="#1b2140"/><circle cx="82" cy="53" r="8" fill="#1b2140"/><path d="M65 58l-8 10 8 10 8-10z" fill="#f0a63a" ${dark}/>`,
  ),
  "marten.svg": svg(
    150,
    120,
    `<path d="M112 84q34 4 30-34 -4-14-16-10 6 20-22 24" fill="#7d4b2f" ${dark}/><ellipse cx="76" cy="82" rx="46" ry="26" fill="#96603c" ${dark}/><circle cx="36" cy="56" r="26" fill="#96603c" ${dark}/><path d="M18 38l-4-18 18 8M50 34l8-16 6 20" fill="#7d4b2f" ${dark}/><path d="M12 62q20 20 44 4-10 24-26 20-14-4-18-24z" fill="#f0e0c0"/><circle cx="28" cy="52" r="4" fill="#1b2140"/><circle cx="46" cy="52" r="4" fill="#1b2140"/><circle cx="14" cy="62" r="4" fill="#1b2140"/><path d="M50 104v12M68 106v10M92 104v12" ${dark}/>`,
  ),
  "fox.svg": svg(
    150,
    130,
    `<path d="M108 92q46 0 36-46-4-10-14-2-4 22-34 24" fill="#d8692f" ${dark}/><path d="M136 46q8-6 8 6l-4 16-12-10z" fill="#fff"/><ellipse cx="80" cy="92" rx="42" ry="28" fill="#e07a38" ${dark}/><path d="M8 62l8-44 22 20h20l22-20 8 44-38 36z" fill="#e07a38" ${dark}/><path d="M8 62l40 36 40-36-26 8-14 12-14-12z" fill="#fff" ${dark}/><circle cx="32" cy="56" r="5" fill="#1b2140"/><circle cx="64" cy="56" r="5" fill="#1b2140"/><circle cx="48" cy="92" r="6" fill="#1b2140"/>`,
  ),
  "badger.svg": svg(
    160,
    130,
    `<ellipse cx="96" cy="84" rx="56" ry="38" fill="#6d7488" ${dark}/><path d="M60 118v8M84 120v8M118 118v8M138 108v12" stroke-width="10" ${dark}/><circle cx="44" cy="62" r="34" fill="#f4f2ea" ${dark}/><path d="M24 34q4 30 0 50M64 34q-4 30 0 50" stroke="#1b2140" stroke-width="14" stroke-linecap="round"/><circle cx="20" cy="34" r="8" fill="#6d7488" ${dark}/><circle cx="68" cy="34" r="8" fill="#6d7488" ${dark}/><circle cx="26" cy="58" r="4" fill="#fff"/><circle cx="62" cy="58" r="4" fill="#fff"/><ellipse cx="44" cy="86" rx="8" ry="6" fill="#1b2140"/>`,
  ),
  "peck.svg": art(
    `<path d="M20 20l60 18-60 20 16-19z" fill="#f0a63a" ${dark}/><path d="M88 22l12-10M92 40h18M88 56l12 10" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,
  ),
  "feathers.svg": art(
    `<path d="M30 72q-8-44 24-62 10 40-24 62zM60 74q-2-46 30-58 4 42-30 58z" fill="#c79a66" ${dark}/><path d="M32 70q4-30 18-50M62 72q6-32 24-48" fill="none" ${dark}/>`,
    "#3c5a63",
  ),
  "storm.svg": art(
    `<path d="M66 6L36 46h22L48 80l38-46H62z" fill="#ffe06b" ${dark}/><path d="M8 24q16-10 28 0M84 62q14-10 28 0" fill="none" stroke="#dfe6ff" stroke-width="5" stroke-linecap="round"/>`,
    "#45315f",
  ),
  "hoot.svg": art(
    `<circle cx="34" cy="42" r="14" fill="#f6ecc2" ${dark}/><path d="M58 26q12 16 0 32M74 16q20 26 0 52M90 8q28 34 0 68" fill="none" stroke="#f6ecc2" stroke-width="5" stroke-linecap="round"/>`,
    "#2f5a4f",
  ),
  "lullaby.svg": art(
    `<path d="M26 62V24l30-8v38" fill="none" stroke="#dfe6ff" stroke-width="6"/><circle cx="18" cy="62" r="9" fill="#dfe6ff"/><circle cx="48" cy="54" r="9" fill="#dfe6ff"/><path d="M74 20h16L74 38h16M94 44h12L94 58h12" fill="none" stroke="#f6ecc2" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`,
    "#4a3b73",
  ),
  "nest.svg": art(
    `<path d="M14 46q46 44 92 0-6 32-46 32T14 46z" fill="#8a5f3d" ${dark}/><ellipse cx="44" cy="40" rx="12" ry="16" fill="#e8f1f5" ${dark}/><ellipse cx="72" cy="40" rx="12" ry="16" fill="#e8f1f5" ${dark}/>`,
    "#5b4636",
  ),
  "dive.svg": art(
    `<path d="M18 12q36 4 50 30l26-12-8 34-34-4 12-8Q46 30 18 12z" fill="#a87549" ${dark}/><path d="M12 34l18 12M10 54l22 6" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,
    "#6b3340",
  ),
};
/** Any node. Its children follow as further arguments. */
const node = (name, type, props = [], ...kids) => ({
  ...{ name, type, props: [props].flat(Infinity).filter(Boolean) },
  kids: kids.flat(Infinity).filter(Boolean),
});
const ref = (file) => `ExtResource("${file}")`;
const script = (file) => `script = ${ref(file)}`;
const TYPES = { gd: "Script", svg: "Texture2D", tscn: "PackedScene" };
/** Writes a scene. The files that it uses are found by themselves. */
function scene(root, ...subs) {
  const files = new Set();
  const lines = [];
  const walk = (one, parent) => {
    const body = one.props.join("\n");
    for (const found of body.matchAll(/ExtResource\("(.+?)"\)/g))
      files.add(found[1]);
    lines.push(
      `[node name="${one.name}" type="${one.type}"${parent === null ? "" : ` parent="${parent}"`}]` +
        (body ? "\n" + body : ""),
    );
    const here =
      parent === null
        ? "."
        : parent === "."
          ? one.name
          : `${parent}/${one.name}`;
    for (const kid of one.kids) walk(kid, here);
  };
  walk(root, null);
  return (
    [
      "[gd_scene format=3]",
      ...[...files].map(
        (file) =>
          `[ext_resource type="${TYPES[file.split(".").at(-1)]}" path="res://${file}" id="${file}"]`,
      ),
      ...subs,
      ...lines,
    ].join("\n\n") + "\n"
  );
}
const box = (x, y, w, h) =>
  `offset_left = ${x}.0\noffset_top = ${y}.0\noffset_right = ${x + w}.0\noffset_bottom = ${y + h}.0`;
const size = (number) => `theme_override_font_sizes/font_size = ${number}`;
const center = "horizontal_alignment = 1\nvertical_alignment = 1";
const ink = "theme_override_colors/font_color = Color(0.11, 0.13, 0.25, 1)";
const through = "mouse_filter = 2";
const label = (name, [x, y, w, h], font, content, ...more) =>
  node(name, "Label", [
    box(x, y, w, h),
    size(font),
    `text = "${content}"`,
    through,
    ...more,
  ]);
const paper = (id, color, border) =>
  `[sub_resource type="StyleBoxFlat" id="${id}"]\nbg_color = Color(${color}, 1)\nborder_width_left = 3\nborder_width_top = 3\nborder_width_right = 3\nborder_width_bottom = 3\nborder_color = Color(${border}, 1)\ncorner_radius_top_left = 10\ncorner_radius_top_right = 10\ncorner_radius_bottom_right = 10\ncorner_radius_bottom_left = 10`;

function files(task, finished) {
  const t = TASKS.indexOf(task);
  const from = (other) => {
    const n = TASKS.indexOf(other);
    return t > n || (t === n && finished);
  };
  const given = (other) => t >= TASKS.indexOf(other);

  const costs = from("3-s2");
  const battle = from("4-s1");
  const turns = from("4-s2");
  const plan = from("5-s1");
  const moves = from("5-s2");
  const effects = from("6-s1");
  const sleepy = from("6-s2");
  const reward = from("7-s1");
  const foes = from("7-s2");
  const juice = from("8-s1");

  const entry = (id, title, cost, words, data) =>
    `	"${id}": {"title": "${title}", "cost": ${cost}, "text": "${words}"${data ? `, ${data}` : ""}},`;
  const does = (...list) => (battle || effects) && list.join(", ");
  const cards = text(
    "class_name Cards",
    "# All cards of the game, as data.",
    "",
    "const ALL := {",
    entry("peck", "Peck", 1, "6 damage", does('"damage": 6')),
    entry("feathers", "Feathers", 1, "5 block", does('"block": 5')),
    entry("storm", "Storm", 2, "16 damage", does('"damage": 16')),
    from("6-s1") && [
      entry(
        "hoot",
        "Hoot",
        1,
        "7 damage, draw 1",
        does('"damage": 7, "draw": 1'),
      ),
      entry(
        "nest",
        "Nest",
        2,
        "10 block, draw 2",
        does('"block": 10, "draw": 2'),
      ),
      entry(
        "dive",
        "Dive",
        1,
        "15 damage, lose 2",
        does('"damage": 15, "hurt": 2'),
      ),
    ],
    from("6-s2") &&
      entry("lullaby", "Lullaby", 1, "3 sleep", does('"sleep": 3')),
    "}",
  );
  const over = from("2-s2");
  const drag = from("3-s1");
  const card = text(
    "extends Panel",
    "# One card on the screen.",
    "",
    drag && ["signal played(card)", ""],
    'var id := "peck"',
    from("1-s2") && "var home := Vector2.ZERO # Its place in the hand",
    from("1-s2") && "var tilt := 0.0",
    drag && "var held := false",
    "",
    over && [
      "func _ready():",
      "	mouse_entered.connect(rise)",
      "	mouse_exited.connect(go_home)",
      "",
    ],
    "func show_card(new_id: String):",
    "	id = new_id",
    "	var data: Dictionary = Cards.ALL[id]",
    "	$Title.text = data.title",
    "	$Cost.text = str(data.cost)",
    "	$Text.text = data.text",
    '	$Art.texture = load("res://%s.svg" % id)',
    from("1-s2") && [
      "",
      "func go_home():",
      drag && "	if held: # The mouse can leave a card that is pulled quickly.",
      drag && "		return",
      over && "	z_index = 0",
      "	var tween := create_tween().set_parallel().set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)",
      '	tween.tween_property(self, "position", home, 0.25)',
      '	tween.tween_property(self, "rotation", tilt, 0.25)',
      over && '	tween.tween_property(self, "scale", Vector2.ONE, 0.25)',
    ],
    over && [
      "",
      "func rise():",
      drag && "	if held:",
      drag && "		return",
      "	z_index = 1",
      "	var tween := create_tween().set_parallel().set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)",
      '	tween.tween_property(self, "position", home + Vector2(0, -60), 0.15)',
      '	tween.tween_property(self, "rotation", 0.0, 0.15)',
      '	tween.tween_property(self, "scale", Vector2.ONE * 1.15, 0.15)',
    ],
    drag && [
      "",
      "func _gui_input(event):",
      "	if event is InputEventMouseButton and event.button_index == MOUSE_BUTTON_LEFT:",
      "		held = event.pressed",
      "		if not held:",
      "			if position.y < 190:",
      "				played.emit(self)",
      "			else:",
      "				go_home()",
      "	elif event is InputEventMouseMotion and held:",
      "		position += event.relative",
    ],
  );
  const cardScene = scene(
    node(
      "Card",
      "Panel",
      [
        from("1-s1") && script("card.gd"),
        box(0, 0, 130, 176),
        "pivot_offset = Vector2(65, 176)",
        'theme_override_styles/panel = SubResource("paper")',
      ],
      node("Art", "TextureRect", [
        box(8, 38, 114, 80),
        through,
        "expand_mode = 1",
        `texture = ${ref("peck.svg")}`,
      ]),
      label("Title", [30, 6, 94, 28], 18, "Peck", ink, center),
      node("Stone", "Panel", [
        box(-8, -8, 36, 36),
        through,
        'theme_override_styles/panel = SubResource("stone")',
      ]),
      label("Cost", [-8, -8, 36, 36], 22, "1", ink, center),
      label(
        "Text",
        [6, 122, 118, 48],
        15,
        "6 damage",
        ink,
        center,
        "autowrap_mode = 2",
      ),
    ),
    paper("paper", "0.96, 0.93, 0.84", "0.11, 0.13, 0.25"),
    `[sub_resource type="StyleBoxFlat" id="stone"]\nbg_color = Color(1, 0.8, 0.35, 1)\nborder_width_left = 3\nborder_width_top = 3\nborder_width_right = 3\nborder_width_bottom = 3\nborder_color = Color(0.11, 0.13, 0.25, 1)\ncorner_radius_top_left = 18\ncorner_radius_top_right = 18\ncorner_radius_bottom_right = 18\ncorner_radius_bottom_left = 18`,
  );

  const fight = text(
    "class_name Fight",
    "extends RefCounted",
    "# The rules of one fight. Nothing here knows about pictures.",
    "",
    turns && "const HAND := 5",
    turns && "",
    "var draw_pile: Array",
    "var hand := []",
    "var discard_pile := []",
    costs && "var energy := 3",
    battle && [
      reward ? "var health: int" : "var health := 40",
      "var block := 0",
      foes ? "var foe_health: int" : "var foe_health := 45",
    ],
    plan && "var foe_block := 0",
    moves && ["var moves: Array", "var turn := 0"],
    sleepy && "var sleep := 0 # Makes the attacks of the thief weaker",
    "",
    foes
      ? "func _init(deck: Array, own_health: int, foe: Dictionary):"
      : reward
        ? "func _init(deck: Array, own_health: int):"
        : "func _init(deck: Array):",
    "	draw_pile = deck.duplicate()",
    "	draw_pile.shuffle()",
    reward && "	health = own_health",
    foes && ["	foe_health = foe.health", "	moves = foe.moves"],
    moves &&
      !foes &&
      '	moves = [["attack", 7], ["attack", 9], ["block", 8], ["attack", 13]]',
    turns && "	draw(HAND)",
    "",
    "func draw(count: int):",
    "	for i in count:",
    "		if draw_pile.is_empty():",
    "			# The discard pile becomes the new draw pile.",
    "			draw_pile = discard_pile",
    "			discard_pile = []",
    "			draw_pile.shuffle()",
    "		if draw_pile.is_empty():",
    "			return",
    "		hand.append(draw_pile.pop_back())",
    (drag || costs) && [
      "",
      "func play(id: String) -> bool:",
      costs && [
        "	var data: Dictionary = Cards.ALL[id]",
        "	if data.cost > energy:",
        "		return false",
        "	energy -= data.cost",
      ],
      "	hand.erase(id)",
      "	discard_pile.append(id)",
      battle &&
        (effects
          ? [
              plan
                ? '	hit_foe(data.get("damage", 0))'
                : '	foe_health -= data.get("damage", 0)',
              '	block += data.get("block", 0)',
              '	health -= data.get("hurt", 0)',
              sleepy && '	sleep += data.get("sleep", 0)',
              '	draw(data.get("draw", 0))',
            ]
          : [
              plan
                ? '	hit_foe(data.get("damage", 0))'
                : '	foe_health -= data.get("damage", 0)',
              '	block += data.get("block", 0)',
            ]),
      "	return true",
    ],
    plan && [
      "",
      "func hit_foe(damage: int):",
      "	var through := maxi(damage - foe_block, 0)",
      "	foe_block = maxi(foe_block - damage, 0)",
      "	foe_health -= through",
    ],
    turns && [
      "",
      "func end_turn():",
      "	discard_pile.append_array(hand)",
      "	hand.clear()",
      "	if foe_health > 0:",
      "		foe_acts()",
      "	block = 0",
      "	energy = 3",
      "	draw(HAND)",
      "",
      moves
        ? [
            "func next_move() -> Array:",
            "	var move: Array = moves[turn % moves.size()]",
            sleepy
              ? [
                  '	if move[0] == "attack":',
                  '		return ["attack", maxi(move[1] - sleep, 0)]',
                ]
              : false,
            "	return move",
            "",
            "func foe_acts():",
            "	var move := next_move()",
            "	foe_block = 0",
            '	if move[0] == "attack":',
            "		health -= maxi(move[1] - block, 0)",
            "	else:",
            "		foe_block = move[1]",
            sleepy && "	sleep = maxi(sleep - 1, 0)",
            "	turn += 1",
          ]
        : [
            "func foe_acts():",
            "	var damage := 8",
            "	# Block takes the damage first.",
            "	health -= maxi(damage - block, 0)",
          ],
    ],
  );

  const main = text(
    "extends Control",
    "# Shows a fight, and tells it what the player does.",
    "",
    'const CARD := preload("res://card.tscn")',
    foes && [
      "const FOES := [",
      '	{"name": "marten", "health": 30, "moves": [["attack", 6], ["attack", 9], ["block", 6]]},',
      '	{"name": "fox", "health": 48, "moves": [["attack", 7], ["attack", 11], ["block", 9], ["attack", 14]]},',
      '	{"name": "badger", "health": 84, "moves": [["block", 10], ["attack", 12], ["attack", 9], ["attack", 18]]},',
      "]",
    ],
    "",
    from("2-s1") &&
      (from("7-s1")
        ? 'var deck := ["peck", "peck", "peck", "peck", "feathers", "feathers", "feathers", "feathers", "storm"]'
        : sleepy
          ? 'var deck := ["peck", "peck", "feathers", "feathers", "storm", "hoot", "nest", "dive", "lullaby"]'
          : effects
            ? 'var deck := ["peck", "peck", "feathers", "feathers", "storm", "hoot", "nest", "dive"]'
            : 'var deck := ["peck", "peck", "peck", "peck", "feathers", "feathers", "feathers", "feathers", "storm"]'),
    from("2-s1") && "var fight: Fight",
    reward && "var health := 40",
    foes && "var night := 0 # Which thief comes",
    from("2-s1") && "",
    "func _ready():",
    !from("1-s2") && ['	$Hand/Card.show_card("storm")'],
    from("1-s2") &&
      !from("2-s1") && [
        '	for id in ["peck", "feathers", "peck", "storm", "feathers"]:',
        "		add_card(id)",
        "	lay_out()",
      ],
    from("2-s1") &&
      (reward
        ? ["	$EndTurn.pressed.connect(end_turn)", "	begin()"]
        : [
            turns && "	$EndTurn.pressed.connect(end_turn)",
            "	fight = Fight.new(deck)",
            !turns && "	fight.draw(5)",
            "	show_fight()",
          ]),
    reward && [
      "",
      "func begin():",
      foes
        ? "	fight = Fight.new(deck, health, FOES[night])"
        : "	fight = Fight.new(deck, health)",
      foes && '	$Foe.texture = load("res://%s.svg" % FOES[night].name)',
      foes && "	$FoeBar.max_value = FOES[night].health",
      "	$Choice.hide()",
      "	$EndTurn.show()",
      "	show_fight()",
    ],
    from("1-s2") && [
      "",
      "func add_card(id: String):",
      "	var card := CARD.instantiate()",
      "	$Hand.add_child(card)",
      "	card.show_card(id)",
      from("2-s1") &&
        "	card.position = Vector2(40, 420) # Every card comes from the draw pile.",
      drag && "	card.played.connect(play)",
      "",
      "func lay_out():",
      "	var cards := $Hand.get_children()",
      "	for i in cards.size():",
      "		var side := i - (cards.size() - 1) / 2.0 # 0 is the middle of the hand.",
      "		cards[i].home = Vector2(415 + side * 105, 340 + side * side * 7)",
      "		cards[i].tilt = side * 0.07",
      "		cards[i].go_home()",
    ],
    from("2-s1") && [
      "",
      "func show_fight():",
      "	# Cards that are still in the hand stay, and the others go or come.",
      "	var wanted := fight.hand.duplicate()",
      "	for card in $Hand.get_children():",
      "		if card.id in wanted:",
      "			wanted.erase(card.id)",
      "		else:",
      "			$Hand.remove_child(card)",
      "			card.queue_free()",
      "	for id in wanted:",
      "		add_card(id)",
      "	lay_out()",
      "	$Draw.text = str(fight.draw_pile.size())",
      "	$Discard.text = str(fight.discard_pile.size())",
      costs && '	$Energy.text = "%d of 3" % fight.energy',
      battle && [
        "	$Bar.value = fight.health",
        '	$Bar/Number.text = "%d" % fight.health',
        "	$FoeBar.value = fight.foe_health",
        '	$FoeBar/Number.text = "%d" % fight.foe_health',
        '	$Block.text = "Block %d" % fight.block if fight.block else ""',
      ],
      plan &&
        "	$Intent.text = tell(fight.next_move())".replace(
          "tell(fight.next_move())",
          moves ? "tell(fight.next_move())" : '"Attacks for 8"',
        ),
      plan &&
        '	$FoeBlock.text = "Block %d" % fight.foe_block if fight.foe_block else ""',
      sleepy && '	$Sleep.text = "Sleep %d" % fight.sleep if fight.sleep else ""',
    ],
    moves && [
      "",
      "func tell(move: Array) -> String:",
      '	return "Attacks for %d" % move[1] if move[0] == "attack" else "Blocks %d" % move[1]',
    ],
    drag && [
      "",
      "func play(card):",
      juice && "	var before := fight.foe_health",
      costs
        ? ["	if not fight.play(card.id):", "		card.go_home()", "		return"]
        : "	fight.play(card.id)",
      '	card.id = "" # This one has to go, and not another one with the same name.',
      juice && "	if fight.foe_health < before:",
      juice && "		hurt($Foe, before - fight.foe_health)",
      "	show_fight()",
      battle && "	look_for_end()",
    ],
    turns && [
      "",
      "func end_turn():",
      juice && "	var before := fight.health",
      "	fight.end_turn()",
      "	for card in $Hand.get_children():",
      '		card.id = ""',
      juice && "	if fight.health < before:",
      juice && "		hurt($Owl, before - fight.health)",
      "	show_fight()",
      "	look_for_end()",
    ],
    battle && [
      "",
      "func look_for_end():",
      "	if fight.foe_health <= 0:",
      foes
        ? [
            "		health = fight.health",
            "		night += 1",
            "		if night == FOES.size():",
            '			finish("The nest is safe!")',
            "		else:",
            "			offer()",
          ]
        : reward
          ? ["		health = fight.health", "		offer()"]
          : '		finish("The thief runs away!")',
      "	elif fight.health <= 0:",
      '		finish("The eggs are gone")',
      "",
      "func finish(words: String):",
      foes ? '	$End.text = words + "\\nEnter: once more"' : "	$End.text = words",
      "	$End.show()",
      "	for card in $Hand.get_children():",
      "		card.hide()",
      turns && "	$EndTurn.hide()",
    ],
    foes && [
      "",
      "func _unhandled_input(event):",
      '	if $End.visible and event.is_action_pressed("ui_accept"):',
      "		get_tree().reload_current_scene()",
    ],
    reward && [
      "",
      "func offer():",
      "	# Three cards to choose from. One of them goes into the deck.",
      "	$Choice.show()",
      "	$EndTurn.hide()",
      "	for card in $Hand.get_children():",
      '		card.id = "" # All of them are new in the next fight.',
      "		card.hide()",
      "	var ids := Cards.ALL.keys()",
      "	ids.shuffle()",
      "	for i in 3:",
      "		var button: Button = $Choice.get_child(i)",
      "		var data: Dictionary = Cards.ALL[ids[i]]",
      '		button.text = "%s\\n\\n%s" % [data.title, data.text]',
      '		button.icon = load("res://%s.svg" % ids[i])',
      "		for old in button.pressed.get_connections():",
      "			button.pressed.disconnect(old.callable)",
      "		button.pressed.connect(take.bind(ids[i]))",
      "",
      "func take(id: String):",
      "	deck.append(id)",
      "	begin()",
    ],
    juice && [
      "",
      "func hurt(who: TextureRect, damage: int):",
      "	var number := Label.new()",
      '	number.text = "-%d" % damage',
      '	number.add_theme_font_size_override("font_size", 40)',
      "	number.position = who.position + Vector2(50, -10)",
      "	add_child(number)",
      "	var tween := create_tween().set_parallel()",
      '	tween.tween_property(number, "position:y", number.position.y - 60, 0.7)',
      '	tween.tween_property(number, "modulate:a", 0.0, 0.7)',
      "	tween.chain().tween_callback(number.queue_free)",
      "	var place := who.position",
      "	var shake := create_tween()",
      "	for i in 5:",
      '		shake.tween_property(who, "position", place + Vector2(randf_range(-9, 9), 0), 0.04)',
      '	shake.tween_property(who, "position", place, 0.04)',
      "	who.modulate = Color(1, 0.5, 0.5)",
      '	create_tween().tween_property(who, "modulate", Color.WHITE, 0.3)',
    ],
  );
  const tester = text(
    "extends Node",
    "# Plays many nights without any picture, and counts how many are won.",
    "",
    "const NIGHTS := 500",
    "",
    "func _ready():",
    '	for reward in ["none", "hoot", "nest", "dive", "lullaby", "storm"]:',
    "		var won := 0",
    "		for i in NIGHTS:",
    "			if play_night(reward):",
    "				won += 1",
    '		print("%-8s %d%%" % [reward, won * 100 / NIGHTS])',
    "	get_tree().quit()",
    "",
    "func play_night(reward: String) -> bool:",
    '	var main := preload("res://main.gd")',
    '	var deck := ["peck", "peck", "peck", "peck", "feathers", "feathers", "feathers", "feathers", "storm"]',
    "	var health := 40",
    "	for foe in main.FOES:",
    "		var fight := Fight.new(deck, health, foe)",
    "		while fight.health > 0 and fight.foe_health > 0:",
    "			play_turn(fight)",
    "			fight.end_turn()",
    "		if fight.health <= 0:",
    "			return false",
    "		health = fight.health",
    '		if reward != "none":',
    "			deck.append(reward)",
    "	return true",
    "",
    "func play_turn(fight: Fight):",
    "	# First the block that is needed, then everything else, the expensive cards first.",
    "	for i in 20:",
    "		var move := fight.next_move()",
    '		var danger: int = move[1] - fight.block if move[0] == "attack" else 0',
    '		var best := ""',
    "		var most := -1",
    "		for id in fight.hand:",
    "			var data: Dictionary = Cards.ALL[id]",
    "			if data.cost > fight.energy or fight.foe_health <= 0:",
    "				continue",
    '			var worth: int = data.get("damage", 0) + data.get("draw", 0) * 4 - data.get("hurt", 0)',
    '			worth += mini(data.get("block", 0) + data.get("sleep", 0) * 2, maxi(danger, 0)) * 3',
    "			if worth > most:",
    "				most = worth",
    "				best = id",
    "		if most <= 0:",
    "			return",
    "		fight.play(best)",
  );
  const bar = (name, x, value, color) =>
    node(
      name,
      "ProgressBar",
      [
        box(x, 292, 170, 24),
        `max_value = ${value}.0`,
        `value = ${value}.0`,
        "show_percentage = false",
        'theme_override_styles/background = SubResource("empty")',
        `theme_override_styles/fill = SubResource("${color}")`,
      ],
      label("Number", [0, 0, 170, 24], 17, String(value), center),
    );
  const mainScene = scene(
    node(
      "Main",
      "Control",
      [
        "layout_mode = 3",
        "anchors_preset = 15",
        "anchor_right = 1.0",
        "anchor_bottom = 1.0",
        from("1-s1") && script("main.gd"),
      ],
      node("Night", "TextureRect", [
        box(0, 0, 960, 540),
        through,
        `texture = ${ref("night.svg")}`,
      ]),
      node("Owl", "TextureRect", [
        box(150, 146, 130, 140),
        through,
        `texture = ${ref("owl.svg")}`,
      ]),
      node("Foe", "TextureRect", [
        box(660, 156, 150, 130),
        through,
        `texture = ${ref("fox.svg")}`,
      ]),
      given("4-s1") && [
        bar("Bar", 130, 40, "green"),
        bar("FoeBar", 650, 45, "red"),
        label("Block", [300, 290, 110, 28], 20, ""),
      ],
      given("4-s1") &&
        label(
          "End",
          [180, 330, 600, 150],
          44,
          "",
          center,
          "visible = false",
          "z_index = 5",
        ),
      given("5-s1") && [
        label("Intent", [620, 100, 230, 40], 22, "", center),
        label("FoeBlock", [830, 290, 110, 28], 20, ""),
      ],
      given("6-s2") && label("Sleep", [830, 316, 110, 28], 20, ""),
      given("2-s1") && [
        label("Draw", [20, 480, 60, 40], 30, "0", center),
        label("DrawName", [14, 460, 74, 24], 15, "Draw", center),
        label("Discard", [880, 480, 60, 40], 30, "0", center),
        label("DiscardName", [870, 460, 80, 24], 15, "Discard", center),
      ],
      given("3-s2") && [
        label("Energy", [14, 400, 90, 36], 26, "3 of 3", center),
        label("EnergyName", [14, 380, 90, 24], 15, "Acorns", center),
      ],
      node(
        "Hand",
        "Control",
        [box(0, 0, 960, 540), through],
        !from("1-s2") &&
          node("Card", "Panel", [
            box(415, 340, 130, 176),
            "pivot_offset = Vector2(65, 176)",
          ]),
      ),
      given("4-s2") &&
        node("EndTurn", "Button", [
          box(850, 396, 98, 44),
          "focus_mode = 0",
          size(18),
          'text = "End turn"',
        ]),
      given("7-s1") &&
        node(
          "Choice",
          "HBoxContainer",
          [
            box(210, 300, 540, 200),
            "visible = false",
            "theme_override_constants/separation = 18",
          ],
          [1, 2, 3].map((n) =>
            node("Card" + n, "Button", [
              "custom_minimum_size = Vector2(168, 200)",
              "focus_mode = 0",
              size(17),
              "icon_alignment = 1",
              "vertical_icon_alignment = 0",
              'text = "Card"',
            ]),
          ),
        ),
    ),
    `[sub_resource type="StyleBoxFlat" id="empty"]\nbg_color = Color(0.1, 0.12, 0.22, 1)\ncorner_radius_top_left = 8\ncorner_radius_top_right = 8\ncorner_radius_bottom_right = 8\ncorner_radius_bottom_left = 8`,
    `[sub_resource type="StyleBoxFlat" id="green"]\nbg_color = Color(0.32, 0.62, 0.36, 1)\ncorner_radius_top_left = 8\ncorner_radius_top_right = 8\ncorner_radius_bottom_right = 8\ncorner_radius_bottom_left = 8`,
    `[sub_resource type="StyleBoxFlat" id="red"]\nbg_color = Color(0.72, 0.26, 0.26, 1)\ncorner_radius_top_left = 8\ncorner_radius_top_right = 8\ncorner_radius_bottom_right = 8\ncorner_radius_bottom_left = 8`,
  );
  const all = {
    "main.tscn": from("1-s2")
      ? mainScene
      : mainScene
          .replace(
            /\[node name="Card" type="Panel" parent="Hand"\]/,
            '[node name="Card" parent="Hand" instance=ExtResource("card.tscn")]',
          )
          .replace(
            "[gd_scene format=3]",
            '[gd_scene format=3]\n\n[ext_resource type="PackedScene" path="res://card.tscn" id="card.tscn"]',
          ),
    "card.tscn": cardScene,
    "cards.gd": cards,
    "card.gd": from("1-s1") && card,
    "main.gd": from("1-s1") && main,
    "fight.gd":
      given("2-s1") &&
      (from("2-s1") ? fight : "class_name Fight\nextends RefCounted\n"),
    "tester.gd": from("8-s2") && tester,
    "tester.tscn":
      given("8-s2") &&
      scene(node("Tester", "Node", from("8-s2") && script("tester.gd"))),
  };
  return Object.fromEntries(Object.entries(all).filter(([, made]) => made));
}
export const projects = Object.fromEntries(
  TASKS.slice(0, 16).map((task) => [
    task,
    { start: files(task, false), end: files(task, true) },
  ]),
);
/** All files of a task, with the pictures that it uses */
export function filesOf(task, when = "start") {
  const late = TASKS.indexOf(task) >= TASKS.indexOf("6-s1");
  const last = TASKS.indexOf(task) >= TASKS.indexOf("7-s2");
  return {
    ...Object.fromEntries(
      Object.entries(pictures).filter(
        ([file]) =>
          (late || !/hoot|nest|dive|lullaby/.test(file)) &&
          (last || !/marten|badger/.test(file)),
      ),
    ),
    ...projects[task][when],
  };
}
export const renderer = () => "gl_compatibility";
export const settingsOf = () =>
  '\n[application]\n\nconfig/name="Night Watch"\nrun/main_scene="res://main.tscn"\n';
