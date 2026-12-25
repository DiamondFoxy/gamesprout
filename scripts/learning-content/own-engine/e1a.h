#pragma once
#define NOMINMAX
#include <windows.h>
#pragma comment(lib, "user32.lib")

HWND window;
bool running = true;

LRESULT CALLBACK OnMessage(HWND hwnd, UINT message, WPARAM w, LPARAM l) {
    if (message == WM_DESTROY) running = false;
    return DefWindowProcW(hwnd, message, w, l);
}
