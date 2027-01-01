// camera <x> <y> <width> <height> <frames per second> <pid>: writes pictures of this part of the
// screen, but only with the windows of this program and of the games it starts. Other windows
// are never read. It ends when a line comes in, or after one picture with 0 frames.
#include <windows.h>
#include <tlhelp32.h>
#include <dwmapi.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <fcntl.h>
#include <io.h>
static DWORD pids[40]; static int count; static HWND list[200]; static int windows; static volatile int over, rest;
static void family(void)
{
  HANDLE s = CreateToolhelp32Snapshot(TH32CS_SNAPPROCESS, 0); PROCESSENTRY32 p = {sizeof p}; int i;
  count = 1;
  if (Process32First(s, &p)) do for (i = 0; i < count && count < 40; i++) if (p.th32ParentProcessID == pids[i]) { pids[count++] = p.th32ProcessID; break; } while (Process32Next(s, &p));
  CloseHandle(s);
}
static BOOL CALLBACK each(HWND w, LPARAM l)
{
  DWORD pid; int i, hidden = 0; char name[20] = ""; GetWindowThreadProcessId(w, &pid); GetClassNameA(w, name, 20);
  if (!strcmp(name, "SysShadow")) return TRUE;
  for (i = 0; i < count; i++) if (pid == pids[i]) break;
  if (i == count || !IsWindowVisible(w) || IsIconic(w) || windows == 200) return TRUE;
  DwmGetWindowAttribute(w, DWMWA_CLOAKED, &hidden, sizeof hidden);
  if (!hidden) list[windows++] = w;
  return TRUE;
}
// p rests: the last picture stays. r goes on, and a new line ends it.
static DWORD WINAPI quit(void *x) { int c; while ((c = getchar()) == 'p' || c == 'r') rest = c == 'p'; over = 1; return 0; }
int main(int n, char **a)
{
  int x = atoi(a[1]), y = atoi(a[2]), w = atoi(a[3]), h = atoi(a[4]), fps = atoi(a[5]), i, f = 0, turn = 0, k, dark; BYTE *bits, *part, *before; HDC screen, film, one; HBITMAP big, small_; BITMAPINFO b = {0}; LARGE_INTEGER hz, t0, t;
  SetProcessDpiAwarenessContext(DPI_AWARENESS_CONTEXT_PER_MONITOR_AWARE_V2);
  _setmode(1, _O_BINARY); setvbuf(stdout, NULL, _IOFBF, 1 << 22);
  pids[0] = strtoul(a[6], NULL, 10); screen = GetDC(NULL); film = CreateCompatibleDC(screen); one = CreateCompatibleDC(screen);
  b.bmiHeader.biSize = sizeof b.bmiHeader; b.bmiHeader.biWidth = w; b.bmiHeader.biHeight = -h; b.bmiHeader.biPlanes = 1; b.bmiHeader.biBitCount = 32;
  big = CreateDIBSection(film, &b, 0, (void **)&bits, NULL, 0); SelectObject(film, big);
  b.bmiHeader.biWidth = 2600; b.bmiHeader.biHeight = -1600; small_ = CreateDIBSection(one, &b, 0, (void **)&part, NULL, 0); SelectObject(one, small_);
  before = calloc((size_t)w * h, 4);
  if (fps) CreateThread(NULL, 0, quit, NULL, 0, NULL);
  // The moment of the first picture, so the sentences fit to it
  { FILETIME now; GetSystemTimePreciseAsFileTime(&now); fprintf(stderr, "%.0f\n", ((double)(((ULONGLONG)now.dwHighDateTime << 32) | now.dwLowDateTime) - 116444736000000000.0) / 10000); }
  QueryPerformanceFrequency(&hz); QueryPerformanceCounter(&t0);
  while (!over)
  {
    if (rest) goto keep;
    if (turn++ % 4 == 0) family();
    windows = 0; EnumWindows(each, 0);
    { RECT all = {0, 0, w, h}; HBRUSH c = CreateSolidBrush(RGB(58, 64, 74)); FillRect(film, &all, c); DeleteObject(c); }
    for (i = windows - 1; i >= 0; i--)
    {
      RECT r, e; if (!GetWindowRect(list[i], &r)) continue;
      // Without the clear border that Windows keeps around a window
      if (DwmGetWindowAttribute(list[i], DWMWA_EXTENDED_FRAME_BOUNDS, &e, sizeof e)) e = r;
      if (!PrintWindow(list[i], one, PW_RENDERFULLCONTENT)) continue;
      // A window that just opens or closes gives a black picture. Then the last one stays.
      GdiFlush();
      for (k = 0, dark = 0; k < 144; k++)
        if (!(((DWORD *)part)[2600 * ((r.bottom - r.top) * (k / 12 * 2 + 1) / 24) + (r.right - r.left) * (k % 12 * 2 + 1) / 24] & 0xFFFFFF)) dark++;
      if (dark > 80 && r.right - r.left > 60 && r.bottom - r.top > 60 && r.right - r.left <= 2600 && r.bottom - r.top <= 1600) { memcpy(bits, before, (size_t)w * h * 4); goto keep; }
      BitBlt(film, e.left - x, e.top - y, e.right - e.left, e.bottom - e.top, one, e.left - r.left, e.top - r.top, SRCCOPY);
    }
    GdiFlush(); memcpy(before, bits, (size_t)w * h * 4);
    keep: fwrite(bits, 4, (size_t)w * h, stdout); fflush(stdout); f++;
    if (!fps) break;
    // Every picture belongs to its own moment, also when the computer is slow.
    for (;;) { double s; QueryPerformanceCounter(&t); s = (double)(t.QuadPart - t0.QuadPart) / hz.QuadPart; if (s * fps >= f) { while (s * fps >= f + 1) { fwrite(bits, 4, (size_t)w * h, stdout); f++; } break; } Sleep(2); }
  }
  return 0;
}
