#include "engine.h"

int main() {
    OpenWindow(L"My engine", 800, 450);
    MakeCanvas(800, 450);
    Box player = { 100, 200, 40, 40 };
    const float speed = 240;
    std::vector<Box> walls = {
        { 0, 0, 800, 20 }, { 0, 430, 800, 20 },
        { 0, 0, 20, 450 }, { 780, 0, 20, 450 },
        { 300, 120, 40, 210 }, { 500, 20, 40, 200 },
    };
    while (running) {
        ReadMessages();
        while (NextStep()) {
            float move = speed * float(stepTime);
            float dx = 0, dy = 0;
            if (KeyDown(VK_LEFT)) dx -= move;
            if (KeyDown(VK_RIGHT)) dx += move;
            if (KeyDown(VK_UP)) dy -= move;
            if (KeyDown(VK_DOWN)) dy += move;
            MoveBox(player, dx, dy, walls);
        }
        Clear(RGB(24, 26, 48));
        for (const Box& wall : walls) DrawBox(wall, RGB(90, 96, 150));
        DrawBox(player, RGB(80, 220, 140));
        Show();
        Sleep(1);
    }
}
