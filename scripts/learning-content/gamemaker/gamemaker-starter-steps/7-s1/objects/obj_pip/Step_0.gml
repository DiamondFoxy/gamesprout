var _x = keyboard_check(vk_right) - keyboard_check(vk_left);
var _y = keyboard_check(vk_down) - keyboard_check(vk_up);

if (_x != 0 || _y != 0)
{
    var _way = point_direction(0, 0, _x, _y);
    var _dx = lengthdir_x(move_speed, _way);
    var _dy = lengthdir_y(move_speed, _way);
    move_and_collide(_dx, _dy, obj_hedge);
}
else image_index = 0;
x = clamp(x, 40, room_width - 40);
y = clamp(y, 32, room_height - 32);
if (_x != 0) image_xscale = _x;

// Pip blinks while nothing can hurt it.
if (safe > 0) safe -= 1;
visible = (safe div 6) mod 2 == 0;
depth = -bbox_bottom;