instance_destroy(other);
obj_game.apples += 1;
var _x = other.x;
var _y = other.y;
effect_create_depth(-9000, ef_star, _x, _y, 1, c_yellow);
audio_play_sound(snd_crunch, 1, false);