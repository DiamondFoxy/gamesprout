#include "engine.h"
#include <string>

int main() {
    OpenWindow(L"My engine", 800, 450);
    int steps = 0;
    while (running) {
        ReadMessages();
        while (NextStep()) {
            steps++;
            if (steps % 60 == 0) {
                std::wstring text = L"Seconds: " + std::to_wstring(steps / 60);
                SetWindowTextW(window, text.c_str());
            }
        }
        Sleep(1);
    }
}
