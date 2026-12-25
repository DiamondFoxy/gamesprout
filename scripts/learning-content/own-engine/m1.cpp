#include "engine.h"

int main() {
    OpenWindow(L"My engine", 800, 450);
    while (running) {
        ReadMessages();
        Sleep(1);
    }
}
