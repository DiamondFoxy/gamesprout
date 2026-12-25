const double stepTime = 1.0 / 60.0;

double Now() {
    LARGE_INTEGER ticks, perSecond;
    QueryPerformanceCounter(&ticks);
    QueryPerformanceFrequency(&perSecond);
    return double(ticks.QuadPart) / double(perSecond.QuadPart);
}

// True each time the game must move one step: 60 times a second.
bool NextStep() {
    static double last = Now();
    static double waiting = 0;
    double now = Now();
    waiting += now - last;
    last = now;
    if (waiting > 0.25) waiting = 0.25;
    if (waiting < stepTime) return false;
    waiting -= stepTime;
    return true;
}
