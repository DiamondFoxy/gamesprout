apples = 0;
total = instance_number(obj_apple);
night = -1;
won = false;
time = 0;
ini_open("best.ini");
best = ini_read_real("garden", "time", 0);
ini_close();