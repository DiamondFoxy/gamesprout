var _x = keyboard_check(vk_right) - keyboard_check(vk_left);
var _y = keyboard_check(vk_down) - keyboard_check(vk_up);

x += _x * move_speed;
y += _y * move_speed;