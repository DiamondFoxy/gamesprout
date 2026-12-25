#include "engine.h"

int main() {
    OpenWindow(L"My engine", 800, 450);
    MakeCanvas(800, 450);
    Box player = { 100, 200, 40, 40 };
    while (running) {
        ReadMessages();
        while (NextStep()) {
            player.x += 2;
            if (player.x > 800) player.x = -40;
        }
        Clear(RGB(24, 26, 48));
        DrawBox(player, RGB(80, 220, 140));
        Show();
        Sleep(1);
    }
}
