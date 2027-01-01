if (!surface_exists(night))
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

draw_set_colour(c_white);
draw_text_transformed(24, 24, $"{apples}/{total}", 3, 3, 0);
if (won)
{
    var _text = "Home! Press Enter";
    draw_text_transformed(420, 300, _text, 3, 3, 0);
}
var _times = $"{time} s, best {best}";
draw_text_transformed(860, 24, _times, 2, 2, 0);