if (obj_game.apples < obj_game.total || obj_game.won) exit;
obj_game.won = true;

// A new best time is written into a small file.
if (obj_game.best == 0 || obj_game.time < obj_game.best)
{
    obj_game.best = obj_game.time;
    ini_open("best.ini");
    ini_write_real("garden", "time", obj_game.best);
    ini_close();
}