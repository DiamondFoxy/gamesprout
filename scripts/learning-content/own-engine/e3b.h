void DrawBox(Box box, COLORREF color) {
    RECT area = { int(box.x), int(box.y), int(box.x + box.w), int(box.y + box.h) };
    HBRUSH brush = CreateSolidBrush(color);
    FillRect(canvas, &area, brush);
    DeleteObject(brush);
}

void Clear(COLORREF color) {
    DrawBox({ 0, 0, float(canvasWidth), float(canvasHeight) }, color);
}

void Show() {
    HDC screen = GetDC(window);
    BitBlt(screen, 0, 0, canvasWidth, canvasHeight, canvas, 0, 0, SRCCOPY);
    ReleaseDC(window, screen);
}
