void OpenWindow(const wchar_t* title, int width, int height) {
    WNDCLASSW type = {};
    type.lpfnWndProc = OnMessage;
    type.hInstance = GetModuleHandleW(nullptr);
    type.hCursor = LoadCursorW(nullptr, MAKEINTRESOURCEW(32512));
    type.lpszClassName = L"MyEngine";
    RegisterClassW(&type);

    // The size is for the inside, so add room for the title bar.
    DWORD style = WS_OVERLAPPED | WS_CAPTION | WS_SYSMENU | WS_MINIMIZEBOX;
    RECT size = { 0, 0, width, height };
    AdjustWindowRect(&size, style, FALSE);
    window = CreateWindowW(L"MyEngine", title, style | WS_VISIBLE,
        CW_USEDEFAULT, CW_USEDEFAULT,
        size.right - size.left, size.bottom - size.top,
        nullptr, nullptr, type.hInstance, nullptr);
}

void ReadMessages() {
    MSG message;
    while (PeekMessageW(&message, nullptr, 0, 0, PM_REMOVE)) {
        TranslateMessage(&message);
        DispatchMessageW(&message);
    }
}
