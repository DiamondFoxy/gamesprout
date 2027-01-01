var _x = keyboard_check(vk_right) - keyboard_check(vk_left);
var _y = keyboard_check(vk_down) - keyboard_check(vk_up);

if (_x != 0 || _y != 0)
{
    var _way = point_direction(0, 0, _x, _y);
    x += lengthdir_x(move_speed, _way);
    y += lengthdir_y(move_speed, _way);
}
if (_x != 0) image_xscale = _x;