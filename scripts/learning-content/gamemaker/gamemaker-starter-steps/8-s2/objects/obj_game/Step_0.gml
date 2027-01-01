if (!won) time += delta_time / 1000000;
if (won && keyboard_check_pressed(vk_enter)) room_restart();