#pragma comment(lib, "gdi32.lib")

struct Box { float x, y, w, h; };

HDC canvas;
int canvasWidth, canvasHeight;

void MakeCanvas(int width, int height) {
    HDC screen = GetDC(window);
    canvas = CreateCompatibleDC(screen);
    SelectObject(canvas, CreateCompatibleBitmap(screen, width, height));
    ReleaseDC(window, screen);
    canvasWidth = width;
    canvasHeight = height;
}
