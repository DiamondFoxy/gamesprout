#include "engine.h"

int main() {
    OpenWindow(L"My engine", 800, 450);
    MakeCanvas(800, 450);
    Box player = { 100, 200, 40, 40 };
    const float speed = 240;
    while (running) {
        ReadMessages();
        while (NextStep()) {
            float move = speed * float(stepTime);
            if (KeyDown(VK_LEFT)) player.x -= move;
            if (KeyDown(VK_RIGHT)) player.x += move;
            if (KeyDown(VK_UP)) player.y -= move;
            if (KeyDown(VK_DOWN)) player.y += move;
        }
        Clear(RGB(24, 26, 48));
        DrawBox(player, RGB(80, 220, 140));
        Show();
        Sleep(1);
    }
}
