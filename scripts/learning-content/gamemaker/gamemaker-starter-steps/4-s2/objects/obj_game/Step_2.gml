var _view = view_camera[0];
var _goal = clamp(obj_pip.x - 640, 0, room_width - 1280);
var _now = camera_get_view_x(_view);
camera_set_view_pos(_view, lerp(_now, _goal, 0.1), 0);