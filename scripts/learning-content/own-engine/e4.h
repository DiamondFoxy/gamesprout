// True while the key is held down and our window is in front.
bool KeyDown(int key) {
    if (GetForegroundWindow() != window) return false;
    return (GetAsyncKeyState(key) & 0x8000) != 0;
}
