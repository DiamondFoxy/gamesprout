// The scripts of the course GameMaker Starter, as they are at the end of each task: first the
// object, then the event. The videos write exactly these texts.
function swap(text, ...pairs) {
  for (const [old, fresh] of pairs) {
    if (text.split(old).length !== 2) throw Error(`Not once: ${old}`);
    text = text.replace(old, () => fresh);
  }
  return text;
}
const step1 = `var _x = keyboard_check(vk_right) - keyboard_check(vk_left);
var _y = keyboard_check(vk_down) - keyboard_check(vk_up);

x += _x * move_speed;
y += _y * move_speed;
`;
const step2 = swap(step1, [
  "x += _x * move_speed;\ny += _y * move_speed;\n",
  `if (_x != 0 || _y != 0)
{
    var _way = point_direction(0, 0, _x, _y);
    x += lengthdir_x(move_speed, _way);
    y += lengthdir_y(move_speed, _way);
}
if (_x != 0) image_xscale = _x;
`,
]);
const step3 = swap(step2, [
  `    x += lengthdir_x(move_speed, _way);
    y += lengthdir_y(move_speed, _way);
}
`,
  `    var _dx = lengthdir_x(move_speed, _way);
    var _dy = lengthdir_y(move_speed, _way);
    move_and_collide(_dx, _dy, obj_hedge);
}
x = clamp(x, 40, room_width - 40);
y = clamp(y, 32, room_height - 32);
`,
]);
const step4 =
  step3 +
  `
// Pip blinks while nothing can hurt it.
if (safe > 0) safe -= 1;
visible = (safe div 6) mod 2 == 0;
`;
const step5 = swap(step4, [
  "}\nx = clamp(",
  "}\nelse image_index = 0;\nx = clamp(",
]);
const step6 = step5 + "depth = -bbox_bottom;\n";
const create1 = "move_speed = 4;\n";
const create2 = create1 + "safe = 0;\n";
const apple1 = "instance_destroy(other);\n";
const apple2 = apple1 + "obj_game.apples += 1;\n";
const apple3 =
  apple2 +
  `var _x = other.x;
var _y = other.y;
effect_create_depth(-9000, ef_star, _x, _y, 1, c_yellow);
audio_play_sound(snd_crunch, 1, false);
`;
const game1 = `apples = 0;
total = instance_number(obj_apple);
`;
const gui1 = `draw_set_colour(c_white);
draw_text_transformed(24, 24, $"{apples}/{total}", 3, 3, 0);
`;
const camera = `var _view = view_camera[0];
var _goal = clamp(obj_pip.x - 640, 0, room_width - 1280);
var _now = camera_get_view_x(_view);
camera_set_view_pos(_view, lerp(_now, _goal, 0.1), 0);
`;
const mower = `var _before = x;
x = xstart + 200 * sin(current_time / 900);
image_xscale = (x > _before) ? 1 : -1;
`;
const hurt = `if (safe > 0) exit;
safe = 90;
x = xstart;
y = ystart;
`;
const game2 = game1 + "night = -1;\n";
const gui2 = `if (!surface_exists(night))
    night = surface_create(1280, 720);

// A dark picture, with a hole of light where Pip is
surface_set_target(night);
draw_clear_alpha(c_black, 0.75);
gpu_set_blendmode(bm_subtract);
var _view = camera_get_view_x(view_camera[0]);
draw_sprite(spr_light, 0, obj_pip.x - _view, obj_pip.y);
gpu_set_blendmode(bm_normal);
surface_reset_target();
draw_surface(night, 0, 0);

${gui1}`;
const game3 = game2 + "won = false;\n";
const home = `if (obj_game.apples == obj_game.total) obj_game.won = true;
`;
const restart = `if (won && keyboard_check_pressed(vk_enter)) room_restart();
`;
const gui3 =
  gui2 +
  `if (won)
{
    var _text = "Home! Press Enter";
    draw_text_transformed(420, 300, _text, 3, 3, 0);
}
`;
const game4 =
  game3 +
  `time = 0;
ini_open("best.ini");
best = ini_read_real("garden", "time", 0);
ini_close();
`;
const home2 = `if (obj_game.apples < obj_game.total || obj_game.won) exit;
obj_game.won = true;

// A new best time is written into a small file.
if (obj_game.best == 0 || obj_game.time < obj_game.best)
{
    obj_game.best = obj_game.time;
    ini_open("best.ini");
    ini_write_real("garden", "time", obj_game.best);
    ini_close();
}
`;
const clock = "if (!won) time += delta_time / 1000000;\n" + restart;
const gui4 =
  gui3 +
  `var _times = $"{time} s, best {best}";
draw_text_transformed(860, 24, _times, 2, 2, 0);
`;

/** Only what is new or different in a task */
export const scripts = {
  "2-s1": { obj_pip: { Create_0: create1, Step_0: step1 } },
  "2-s2": { obj_pip: { Step_0: step2 } },
  "3-s1": { obj_pip: { Collision_obj_apple: apple1 } },
  "3-s2": {
    obj_game: { Create_0: game1, Draw_64: gui1 },
    obj_pip: { Collision_obj_apple: apple2 },
  },
  "4-s1": { obj_pip: { Step_0: step3 } },
  "4-s2": { obj_game: { Step_2: camera } },
  "5-s1": { obj_mower: { Step_0: mower } },
  "5-s2": {
    obj_pip: { Create_0: create2, Step_0: step4, Collision_obj_mower: hurt },
  },
  "6-s1": { obj_pip: { Step_0: step5 } },
  "6-s2": { obj_pip: { Collision_obj_apple: apple3 } },
  "7-s1": {
    obj_pip: { Step_0: step6 },
    obj_tree: { Create_0: "depth = -bbox_bottom;\n" },
  },
  "7-s2": { obj_game: { Create_0: game2, Draw_64: gui2 } },
  "8-s1": {
    obj_pip: { Collision_obj_home: home },
    obj_game: { Create_0: game3, Step_0: restart, Draw_64: gui3 },
  },
  "8-s2": {
    obj_pip: { Collision_obj_home: home2 },
    obj_game: { Create_0: game4, Step_0: clock, Draw_64: gui4 },
  },
};
