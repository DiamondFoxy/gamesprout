// The helper of the recorder inside of Clickteam Fusion and its games. launch.c puts it there,
// and only into the Fusion that the recorder has started. No file of Fusion is changed. It gives
// Fusion the mouse and the keys of the lesson, so the real ones stay free, and tells the names
// and places of its windows. It listens on this computer only.
#include <winsock2.h>
#include <windows.h>
#include <commctrl.h>
#include <stdio.h>
#include <string.h>

static POINT at = {300, 300};
static BYTE held[256];
static HINSTANCE me;
static DWORD gui;
static UINT work;
static int game;
static CRITICAL_SECTION making;

// ---- What Fusion asks Windows, and what it hears instead ----
static BOOL WINAPI ourCursor(POINT *p) { if (p) *p = at; return TRUE; }
static BOOL WINAPI ourSetCursor(int x, int y) { at.x = x; at.y = y; return TRUE; }
static SHORT WINAPI ourKey(int k) { return held[k & 255] ? (SHORT)0x8001 : 0; }
static BOOL WINAPI ourKeys(BYTE *all) { int i; for (i = 0; i < 256; i++) all[i] = held[i] ? 0x81 : 0; return TRUE; }
static HWND WINAPI ourFront(void)
{
  GUITHREADINFO g = {sizeof g};
  return GetGUIThreadInfo(gui, &g) && g.hwndActive ? g.hwndActive : NULL;
}
static BOOL WINAPI ourSetFront(HWND w) { if (GetWindowThreadProcessId(w, NULL) == GetCurrentThreadId()) SetActiveWindow(w); return TRUE; }
static BOOL CALLBACK firstAt(HWND w, LPARAM l)
{
  DWORD pid; RECT r; HWND *found = (HWND *)l;
  GetWindowThreadProcessId(w, &pid);
  if (pid != GetCurrentProcessId() || !IsWindowVisible(w) || !GetWindowRect(w, &r) || !PtInRect(&r, at)) return TRUE;
  if (GetWindowLongA(w, GWL_EXSTYLE) & WS_EX_TRANSPARENT) return TRUE;
  *found = w;
  return FALSE;
}
static HWND top(void) { HWND w = NULL; EnumWindows(firstAt, (LPARAM)&w); return w; }
static HWND under(POINT p)
{
  POINT old = at; HWND w, c; at = p; w = top(); at = old;
  while (w)
  {
    POINT q = p; HWND best = NULL;
    ScreenToClient(w, &q);
    c = ChildWindowFromPointEx(w, q, CWP_SKIPINVISIBLE | CWP_SKIPDISABLED | CWP_SKIPTRANSPARENT);
    if (!c || c == w) break;
    // A frame around other parts lies in front of them, but lets the mouse through.
    while (c && SendMessageA(c, WM_NCHITTEST, 0, MAKELPARAM(p.x, p.y)) == HTTRANSPARENT)
    {
      RECT r;
      for (c = GetWindow(c, GW_HWNDNEXT); c; c = GetWindow(c, GW_HWNDNEXT))
        if (IsWindowVisible(c) && IsWindowEnabled(c) && GetWindowRect(c, &r) && PtInRect(&r, p)) break;
    }
    best = c;
    if (!best) break;
    w = best;
  }
  return w;
}
static HWND WINAPI ourWindowAt(POINT p) { return under(p); }

typedef struct { BYTE old[5], code[5]; BYTE *to; } Lead;
static void put(BYTE *to, BYTE *code) { DWORD o; VirtualProtect(to, 5, PAGE_EXECUTE_READWRITE, &o); memcpy(to, code, 5); VirtualProtect(to, 5, o, &o); FlushInstructionCache(GetCurrentProcess(), to, 5); }
static void lead(Lead *l, const char *dll, const char *name, void *ours)
{
  LONG far_;
  l->to = (BYTE *)GetProcAddress(GetModuleHandleA(dll), name);
  if (!l->to) return;
  memcpy(l->old, l->to, 5);
  far_ = (LONG)((BYTE *)ours - l->to - 5);
  l->code[0] = 0xE9; memcpy(l->code + 1, &far_, 4);
  put(l->to, l->code);
}
static Lead procA, procW;
void inject(HANDLE process)
{
  char path[MAX_PATH]; void *far_; HANDLE t;
  GetModuleFileNameA(me, path, MAX_PATH);
  far_ = VirtualAllocEx(process, NULL, MAX_PATH, MEM_COMMIT, PAGE_READWRITE);
  WriteProcessMemory(process, far_, path, strlen(path) + 1, NULL);
  t = CreateRemoteThread(process, NULL, 0, (LPTHREAD_START_ROUTINE)GetProcAddress(GetModuleHandleA("kernel32"), "LoadLibraryA"), far_, 0, NULL);
  if (t) { WaitForSingleObject(t, 8000); CloseHandle(t); }
}
// The game that Fusion starts gets the helper, too.
#define START(NAME, TEXT, INFO, LEAD) \
static BOOL WINAPI NAME(const TEXT *app, TEXT *line, SECURITY_ATTRIBUTES *a, SECURITY_ATTRIBUTES *b, BOOL h, DWORD flags, void *env, const TEXT *dir, INFO *s, PROCESS_INFORMATION *p) \
{ \
  BOOL ok, wow = FALSE; \
  EnterCriticalSection(&making); put(LEAD.to, LEAD.old); \
  ok = LEAD##_(app, line, a, b, h, flags | CREATE_SUSPENDED, env, dir, s, p); \
  put(LEAD.to, LEAD.code); LeaveCriticalSection(&making); \
  if (ok) { IsWow64Process(p->hProcess, &wow); if (wow) inject(p->hProcess); if (!(flags & CREATE_SUSPENDED)) ResumeThread(p->hThread); } \
  return ok; \
}
#define procA_ CreateProcessA
#define procW_ CreateProcessW
START(ourProcA, char, STARTUPINFOA, procA)
START(ourProcW, WCHAR, STARTUPINFOW, procW)

// ---- The texts that Fusion paints itself: rows of settings, menus and events ----
typedef struct { HWND w; RECT r; char t[160]; } Text;
static Text texts[3000];
static volatile LONG painted, reading;
static HWND painting;
static Lead begin, textA, textW, extA, extW, outA, outW;
static void note(HDC dc, int x, int y, int align, const char *t, int n)
{
  Text *e; SIZE s = {0, 0}; POINT p, org; LONG i;
  if (!reading || n <= 0) return;
  i = InterlockedIncrement(&painted) - 1;
  if (i >= 3000) return;
  e = texts + i; if (n > 159) n = 159;
  memcpy(e->t, t, n); e->t[n] = 0;
  GetTextExtentPoint32A(dc, t, n, &s);
  p.x = x; p.y = y; LPtoDP(dc, &p, 1); GetDCOrgEx(dc, &org);
  if ((align & 6) == 2) p.x -= s.cx; if ((align & 6) == 6) p.x -= s.cx / 2;
  e->w = WindowFromDC(dc);
  // Most windows paint into a picture of their own first.
  if (e->w) { p.x += org.x; p.y += org.y; }
  else if ((e->w = painting) != NULL) ClientToScreen(painting, &p);
  e->r.left = p.x; e->r.top = p.y; e->r.right = s.cx; e->r.bottom = s.cy;
}
static void noteW(HDC dc, int x, int y, int align, const WCHAR *t, int n)
{
  char a[200]; int k = WideCharToMultiByte(CP_ACP, 0, t, n > 190 ? 190 : n, a, 199, NULL, NULL);
  note(dc, x, y, align, a, k);
}
static void noteBox(HDC dc, const RECT *r, UINT f, const char *t, int n)
{
  SIZE s = {0, 0}; int x = r->left, y = r->top;
  if (f & DT_CALCRECT) return;
  GetTextExtentPoint32A(dc, t, n, &s);
  if (f & DT_CENTER) x = (r->left + r->right - s.cx) / 2; if (f & DT_RIGHT) x = r->right - s.cx;
  if (f & DT_VCENTER) y = (r->top + r->bottom - s.cy) / 2;
  note(dc, x, y, 0, t, n);
}
#define THROUGH(L, CALL) EnterCriticalSection(&making); put(L.to, L.old); k = CALL; put(L.to, L.code); LeaveCriticalSection(&making); return k
static int WINAPI ourTextA(HDC dc, LPCSTR t, int n, LPRECT r, UINT f)
{ int k; if (t && r) noteBox(dc, r, f, t, n < 0 ? (int)strlen(t) : n); k = InterlockedExchange(&reading, 0); { int old = k; EnterCriticalSection(&making); put(textA.to, textA.old); k = DrawTextA(dc, t, n, r, f); put(textA.to, textA.code); LeaveCriticalSection(&making); InterlockedExchange(&reading, old); } return k; }
static int WINAPI ourTextW(HDC dc, LPCWSTR t, int n, LPRECT r, UINT f)
{ int k, old; if (t && r) { char a[200]; int m = WideCharToMultiByte(CP_ACP, 0, t, n < 0 ? (int)wcslen(t) : n, a, 199, NULL, NULL); noteBox(dc, r, f, a, m); } old = InterlockedExchange(&reading, 0); EnterCriticalSection(&making); put(textW.to, textW.old); k = DrawTextW(dc, t, n, r, f); put(textW.to, textW.code); LeaveCriticalSection(&making); InterlockedExchange(&reading, old); return k; }
static HDC WINAPI ourBegin(HWND w, PAINTSTRUCT *p) { HDC k; painting = w; THROUGH(begin, BeginPaint(w, p)); }
static BOOL WINAPI ourOutA(HDC dc, int x, int y, LPCSTR t, int n) { BOOL k; note(dc, x, y, GetTextAlign(dc), t, n); THROUGH(outA, TextOutA(dc, x, y, t, n)); }
static BOOL WINAPI ourOutW(HDC dc, int x, int y, LPCWSTR t, int n) { BOOL k; noteW(dc, x, y, GetTextAlign(dc), t, n); THROUGH(outW, TextOutW(dc, x, y, t, n)); }
static BOOL WINAPI ourExtA(HDC dc, int x, int y, UINT f, const RECT *r, LPCSTR t, UINT n, const INT *d) { BOOL k; if (t) note(dc, x, y, GetTextAlign(dc), t, n); THROUGH(extA, ExtTextOutA(dc, x, y, f, r, t, n, d)); }
static BOOL WINAPI ourExtW(HDC dc, int x, int y, UINT f, const RECT *r, LPCWSTR t, UINT n, const INT *d) { BOOL k; if (t && !(f & ETO_GLYPH_INDEX)) noteW(dc, x, y, GetTextAlign(dc), t, n); THROUGH(extW, ExtTextOutW(dc, x, y, f, r, t, n, d)); }

// ---- Work that only the thread of the windows can do ----
enum { ACTIVATE = 1, FOCUS, MENU };
static LRESULT CALLBACK got(int code, WPARAM w, LPARAM l)
{
  MSG *m = (MSG *)l;
  if (code >= 0 && w == PM_REMOVE && m->message == work)
  {
    if (m->wParam == ACTIVATE) { HWND r = GetAncestor((HWND)m->lParam, GA_ROOT); 
      // A menu says that it does not want to be the active window.
      if (GetActiveWindow() != r && IsWindowEnabled(r))
      { LRESULT way = SendMessageA((HWND)m->lParam, WM_MOUSEACTIVATE, (WPARAM)r, MAKELPARAM(HTCLIENT, WM_LBUTTONDOWN)); if (way != MA_NOACTIVATE && way != MA_NOACTIVATEANDEAT) SetActiveWindow(r); } }
    if (m->wParam == FOCUS) SetFocus((HWND)m->lParam);
    m->message = WM_NULL;
  }
  return CallNextHookEx(NULL, code, w, l);
}
// Questions stay inside of the picture. A game lies over the frame, just above Fusion.
static RECT stage_ = {64, 44, 1496, 846};
static BOOL CALLBACK fusion(HWND w, LPARAM l)
{
  char t[40]; if (!IsWindowVisible(w) || GetWindow(w, GW_OWNER) || !GetWindowTextA(w, t, 40) || strncmp(t, "Clickteam Fusion 2.5 -", 22)) return TRUE;
  *(HWND *)l = w; return FALSE;
}
static LRESULT CALLBACK about(int code, WPARAM w, LPARAM l)
{
  CWPSTRUCT *c = (CWPSTRUCT *)l;
  if (code >= 0 && c->message == WM_WINDOWPOSCHANGING && !(GetWindowLongA(c->hwnd, GWL_STYLE) & WS_CHILD))
  {
    WINDOWPOS *p = (WINDOWPOS *)c->lParam; char name[40] = ""; RECT r; int wide, high;
    GetClassNameA(c->hwnd, name, 40); GetWindowRect(c->hwnd, &r);
    wide = p->flags & SWP_NOSIZE ? r.right - r.left : p->cx; high = p->flags & SWP_NOSIZE ? r.bottom - r.top : p->cy;
    if (!strcmp(name, "#32770") && wide > 50)
    {
      int x = p->flags & SWP_NOMOVE ? r.left : p->x, y = p->flags & SWP_NOMOVE ? r.top : p->y, a = x, b = y;
      if (a + wide > stage_.right) a = stage_.right - wide; if (a < stage_.left) a = stage_.left;
      if (b + high > stage_.bottom) b = stage_.bottom - high; if (b < stage_.top) b = stage_.top;
      if (a != x || b != y) { p->x = a; p->y = b; p->flags &= ~SWP_NOMOVE; }
    }
  }
  // Some questions never move: they come with their place.
  if (code >= 0 && c->message == WM_SHOWWINDOW && c->wParam && !(GetWindowLongA(c->hwnd, GWL_STYLE) & WS_CHILD))
  {
    char name[10] = ""; RECT r;
    GetClassNameA(c->hwnd, name, 10); GetWindowRect(c->hwnd, &r);
    if (!strcmp(name, "#32770") && (r.right > stage_.right || r.bottom > stage_.bottom || r.left < stage_.left || r.top < stage_.top)) SetWindowPos(c->hwnd, NULL, r.left, r.top, r.right - r.left, r.bottom - r.top, SWP_NOZORDER | SWP_NOACTIVATE);
  }
  return CallNextHookEx(NULL, code, w, l);
}
static HWND biggest;
static BOOL CALLBACK big(HWND w, LPARAM l)
{
  DWORD pid, tid = GetWindowThreadProcessId(w, &pid); RECT r;
  if (pid == GetCurrentProcessId() && IsWindowVisible(w) && !GetWindow(w, GW_OWNER) && GetWindowRect(w, &r) && r.right - r.left > *(LONG *)l) { *(LONG *)l = r.right - r.left; biggest = w; gui = tid; }
  return TRUE;
}
static int ready(void)
{
  static DWORD hooked; LONG wide = 150;
  EnumWindows(big, (LPARAM)&wide);
  if (!gui) return 0;
  if (hooked != gui) { SetWindowsHookExA(WH_GETMESSAGE, got, NULL, gui); if (!game) SetWindowsHookExA(WH_CALLWNDPROC, about, NULL, gui); hooked = gui; }
  return 1;
}
static void thread_(int what, HWND w) { PostThreadMessageA(gui, work, what, (LPARAM)w); }
static HWND popup(void)
{
  // The menu in front: each one that opens lies above the one before.
  HWND w = NULL;
  while ((w = FindWindowExA(NULL, w, "#32768", NULL)) != NULL)
  { DWORD pid; GetWindowThreadProcessId(w, &pid); if (pid == GetCurrentProcessId() && IsWindowVisible(w)) return w; }
  return NULL;
}
static WPARAM buttons(void)
{
  return (held[VK_LBUTTON] ? MK_LBUTTON : 0) | (held[VK_RBUTTON] ? MK_RBUTTON : 0) | (held[VK_SHIFT] ? MK_SHIFT : 0) | (held[VK_CONTROL] ? MK_CONTROL : 0);
}
/** Gives the mouse to the window under it. 0 means that nothing could hear it. */
static int mouse(UINT msg)
{
  GUITHREADINFO g = {sizeof g}; POINT p = at; HWND w; LRESULT hit = HTCLIENT;
  GetGUIThreadInfo(gui, &g);
  if (popup())
  {
    // A menu reads places on the screen.
    HWND m = top(); char name[20] = "";
    if (m) GetClassNameA(m, name, 20);
    PostMessageA(strcmp(name, "#32768") ? (g.hwndCapture ? g.hwndCapture : popup()) : m, msg, buttons(), MAKELPARAM(p.x, p.y));
    return 1;
  }
  w = g.hwndCapture ? g.hwndCapture : under(at);
  // Behind a question, nothing hears the mouse.
  if (!w || !IsWindowEnabled(GetAncestor(w, GA_ROOT))) return 0;
  if (!g.hwndCapture)
  {
    hit = SendMessageA(w, WM_NCHITTEST, 0, MAKELPARAM(p.x, p.y));
    if (msg != WM_MOUSEMOVE && msg != WM_LBUTTONUP && msg != WM_RBUTTONUP) thread_(ACTIVATE, w);
  }
  // Windows waits for the real mouse at the X, so the window gets its answer.
  if (hit == HTCLOSE && msg != WM_MOUSEMOVE) { if (msg == WM_LBUTTONUP) PostMessageA(w, WM_SYSCOMMAND, SC_CLOSE, 0); return 1; }
  if (hit != HTCLIENT) { PostMessageA(w, msg - WM_MOUSEMOVE + WM_NCMOUSEMOVE, hit, MAKELPARAM(p.x, p.y)); return 1; }
  ScreenToClient(w, &p);
  if (msg == WM_MOUSEMOVE) PostMessageA(w, WM_SETCURSOR, (WPARAM)w, MAKELPARAM(HTCLIENT, msg));
  PostMessageA(w, msg, buttons(), MAKELPARAM(p.x, p.y));
  return 1;
}
static HWND focus(void)
{
  GUITHREADINFO g = {sizeof g};
  GetGUIThreadInfo(gui, &g);
  if (g.hwndMenuOwner) return g.hwndMenuOwner;
  return g.hwndFocus ? g.hwndFocus : g.hwndActive ? g.hwndActive : biggest;
}
static void key(int k, int down)
{
  HWND w = focus(); UINT scan = MapVirtualKeyA(k, 0); LPARAM l = 1 | scan << 16;
  if (k >= VK_PRIOR && k <= VK_DELETE) l |= 1 << 24;
  if (!down) l |= 0xC0000000;
  held[k] = (BYTE)down;
  PostMessageA(w, down ? WM_KEYDOWN : WM_KEYUP, k, l);
}

// ---- What there is to see ----
static char *o, *end;
static void add(const char *f, ...) { va_list v; va_start(v, f); if (o < end - 600) o += _vsnprintf(o, 590, f, v); va_end(v); }
static void clean(char *s) { for (; *s; s++) if (*s == '|' || *s == '\n' || *s == '\r' || *s == '\t') *s = ' '; }
static void row(int depth, HWND w, const char *kind, char *text, RECT r, int id, int on)
{
  clean(text);
  add("%d|%u|%s|%s|%ld|%ld|%ld|%ld|%d|%d\n", depth, (unsigned)(UINT_PTR)w, kind, text, r.left, r.top, r.right - r.left, r.bottom - r.top, id, on);
}
static void tree(HWND w, HTREEITEM i, int depth)
{
  for (; i; i = (HTREEITEM)SendMessageA(w, TVM_GETNEXTITEM, TVGN_NEXT, (LPARAM)i))
  {
    char t[200] = ""; RECT r; TVITEMA v = {TVIF_TEXT | TVIF_STATE}; *(HTREEITEM *)&r = i; v.hItem = i; v.pszText = t; v.cchTextMax = 200; v.stateMask = 0xFF;
    SendMessageA(w, TVM_GETITEMA, 0, (LPARAM)&v);
    if (SendMessageA(w, TVM_GETITEMRECT, TRUE, (LPARAM)&r)) { MapWindowPoints(w, NULL, (POINT *)&r, 2); row(depth, w, "item", t, r, 0, v.state & TVIS_EXPANDED ? 2 : 1); }
    tree(w, (HTREEITEM)SendMessageA(w, TVM_GETNEXTITEM, TVGN_CHILD, (LPARAM)i), depth + 1);
  }
}
static void walk(HWND w, int depth)
{
  char name[80], text[256] = ""; RECT r; HWND c; int i, n;
  if (!IsWindowVisible(w)) return;
  GetClassNameA(w, name, 80); SendMessageTimeoutA(w, WM_GETTEXT, 250, (LPARAM)text, SMTO_ABORTIFHUNG, 400, NULL); GetWindowRect(w, &r);
  row(depth, w, name, text, r, GetDlgCtrlID(w), IsWindowEnabled(w) | (SendMessageA(w, WM_GETDLGCODE, 0, 0) & DLGC_BUTTON ? (int)SendMessageA(w, BM_GETCHECK, 0, 0) << 1 : 0));
  if (!strcmp(name, "#32768"))
  {
    HMENU m = (HMENU)SendMessageA(w, 0x1E1, 0, 0);
    for (i = 0, n = GetMenuItemCount(m); i < n; i++)
    { text[0] = 0; GetMenuStringA(m, i, text, 250, MF_BYPOSITION); if (GetMenuItemRect(NULL, m, i, &r)) row(depth + 1, w, "menu", text, r, i, !(GetMenuState(m, i, MF_BYPOSITION) & (MF_GRAYED | MF_DISABLED))); }
  }
  if (!strcmp(name, "SysTreeView32")) tree(w, (HTREEITEM)SendMessageA(w, TVM_GETNEXTITEM, TVGN_ROOT, 0), depth + 1);
  if (!strcmp(name, "SysListView32"))
    for (i = 0, n = (int)SendMessageA(w, LVM_GETITEMCOUNT, 0, 0); i < n && i < 300; i++)
    { LVITEMA v = {0}; v.pszText = text; v.cchTextMax = 250; text[0] = 0; SendMessageA(w, LVM_GETITEMTEXTA, i, (LPARAM)&v); r.left = LVIR_BOUNDS; if (SendMessageA(w, LVM_GETITEMRECT, i, (LPARAM)&r)) { MapWindowPoints(w, NULL, (POINT *)&r, 2); row(depth + 1, w, "item", text, r, i, 1); } }
  if (!strcmp(name, "ToolbarWindow32"))
    for (i = 0, n = (int)SendMessageA(w, TB_BUTTONCOUNT, 0, 0); i < n; i++)
    { TBBUTTON b; if (!SendMessageA(w, TB_GETBUTTON, i, (LPARAM)&b) || b.fsStyle & TBSTYLE_SEP) continue; SendMessageA(w, TB_GETITEMRECT, i, (LPARAM)&r); MapWindowPoints(w, NULL, (POINT *)&r, 2); text[0] = 0; row(depth + 1, w, "tool", text, r, b.idCommand, b.fsState & TBSTATE_ENABLED ? 1 : 0); }
  if (!strcmp(name, "SysTabControl32"))
    for (i = 0, n = (int)SendMessageA(w, TCM_GETITEMCOUNT, 0, 0); i < n; i++)
    { TCITEMA t = {TCIF_TEXT}; t.pszText = text; t.cchTextMax = 250; text[0] = 0; SendMessageA(w, TCM_GETITEMA, i, (LPARAM)&t); SendMessageA(w, TCM_GETITEMRECT, i, (LPARAM)&r); MapWindowPoints(w, NULL, (POINT *)&r, 2); row(depth + 1, w, "tab", text, r, i, SendMessageA(w, TCM_GETCURSEL, 0, 0) == i ? 2 : 1); }
  if (!strcmp(name, "ListBox") || !strcmp(name, "ComboLBox"))
    for (i = 0, n = (int)SendMessageA(w, LB_GETCOUNT, 0, 0); i < n && i < 200; i++)
    { text[0] = 0; if ((int)SendMessageA(w, LB_GETTEXTLEN, i, 0) < 250) SendMessageA(w, LB_GETTEXT, i, (LPARAM)text); SendMessageA(w, LB_GETITEMRECT, i, (LPARAM)&r); MapWindowPoints(w, NULL, (POINT *)&r, 2); row(depth + 1, w, "item", text, r, i, 1); }
  for (c = GetWindow(w, GW_CHILD); c; c = GetWindow(c, GW_HWNDNEXT)) walk(c, depth + 1);
}
static BOOL CALLBACK each(HWND w, LPARAM l) { DWORD pid; GetWindowThreadProcessId(w, &pid); if (pid == GetCurrentProcessId()) walk(w, 0); return TRUE; }

static BOOL CALLBACK again(HWND w, LPARAM l)
{
  DWORD pid; GetWindowThreadProcessId(w, &pid);
  if (pid == GetCurrentProcessId() && IsWindowVisible(w)) RedrawWindow(w, NULL, NULL, RDW_INVALIDATE | RDW_ALLCHILDREN | RDW_UPDATENOW);
  return TRUE;
}
static void answer(char *line)
{
  char *a[12]; int n = 0; char *t;
  for (t = strtok(line, "\t\r\n"); t && n < 12; t = strtok(NULL, "\t\r\n")) a[n++] = t;
  if (!n) return;
#define N(i) ((i) < n ? atoi(a[i]) : 0)
  if (!strcmp(a[0], "pid")) { add("%lu", GetCurrentProcessId()); return; }
  if (!ready()) { add("not ready"); return; }
  if (!strcmp(a[0], "ready")) { add("ready %u %lu", (unsigned)(UINT_PTR)biggest, GetCurrentProcessId()); return; }
  if (!strcmp(a[0], "tree")) { EnumWindows(each, 0); return; }
  // Paints a window again, and tells which texts were painted, and where
  if (!strcmp(a[0], "texts"))
  {
    LONG i, j, k;
    painted = 0; reading = 1; EnumWindows(again, 0); reading = 0;
    for (i = 0, k = painted < 3000 ? painted : 3000; i < k; i++)
    {
      Text *e = texts + i; POINT p; HWND u;
      p.x = e->r.left + e->r.right / 2; p.y = e->r.top + e->r.bottom / 2; clean(e->t);
      if (strspn(e->t, " ") == strlen(e->t)) continue;
      u = under(p);
      if (!u || (u != e->w && !IsChild(e->w, u) && GetAncestor(u, GA_ROOT) != e->w)) continue;
      for (j = 0; j < i; j++) if (texts[j].w == e->w && !memcmp(&texts[j].r, &e->r, sizeof(RECT)) && !strcmp(texts[j].t, e->t)) break;
      if (j == i) add("%u|%s|%ld|%ld|%ld|%ld\n", (unsigned)(UINT_PTR)e->w, e->t, e->r.left, e->r.top, e->r.right, e->r.bottom);
    }
    return;
  }
  if (!strcmp(a[0], "move")) { at.x = N(1); at.y = N(2); mouse(WM_MOUSEMOVE); }
  else if (!strcmp(a[0], "down")) { int r = N(1) == 2; held[r ? VK_RBUTTON : VK_LBUTTON] = 1; if (!mouse((r ? WM_RBUTTONDOWN : WM_LBUTTONDOWN) + (N(2) == 2 ? 2 : 0))) { held[r ? VK_RBUTTON : VK_LBUTTON] = 0; add("nobody"); return; } }
  else if (!strcmp(a[0], "up")) { int r = N(1) == 2; held[r ? VK_RBUTTON : VK_LBUTTON] = 0; mouse(r ? WM_RBUTTONUP : WM_LBUTTONUP); }
  else if (!strcmp(a[0], "key")) { key(N(1), 1); Sleep(40); key(N(1), 0); }
  else if (!strcmp(a[0], "hold")) key(N(1), N(2));
  else if (!strcmp(a[0], "text")) { for (t = n > 1 ? a[1] : ""; *t; t++) { PostMessageA(focus(), WM_CHAR, (BYTE)*t, 1); Sleep(N(2)); } }
  // For the recorder itself: the place of a window, and questions or answers by message
  else if (!strcmp(a[0], "place")) SetWindowPos((HWND)(UINT_PTR)strtoul(a[1], NULL, 10), HWND_BOTTOM, N(2), N(3), N(4), N(5), SWP_NOACTIVATE | (N(4) ? 0 : SWP_NOSIZE) | SWP_ASYNCWINDOWPOS);
  else if (!strcmp(a[0], "post")) PostMessageA((HWND)(UINT_PTR)strtoul(a[1], NULL, 10), N(2), strtoul(a[3], NULL, 10), N(4));
  // All at once: when a path is typed, Windows opens a list of suggestions.
  else if (!strcmp(a[0], "set")) SendMessageA((HWND)(UINT_PTR)strtoul(a[1], NULL, 10), WM_SETTEXT, 0, (LPARAM)a[2]);
  else if (!strcmp(a[0], "focus")) { char c[80] = ""; HWND w = focus(); GetClassNameA(w, c, 80); add("%u %s", (unsigned)(UINT_PTR)w, c); return; }
  else { add("unknown"); return; }
  add("ok");
}
static BOOL CALLBACK own(HWND w, LPARAM l)
{
  DWORD pid; char name[40] = ""; GetWindowThreadProcessId(w, &pid); GetClassNameA(w, name, 40);
  if (pid != GetCurrentProcessId()) return TRUE;
  if (!strcmp(name, "Mf2MainClassTh")) { *(HWND *)l = w; return FALSE; }
  return TRUE;
}
/** The window of a game gets its place as soon as it exists. */
static DWORD WINAPI settle(void *x)
{
  int i; HWND w = NULL, f = NULL;
  for (i = 0; i < 9000 && !w; i++) { EnumWindows(own, (LPARAM)&w); if (!w) Sleep(1); }
  EnumWindows(fusion, (LPARAM)&f);
  for (i = 0; w && i < 60; i++)
  {
    RECT r; HWND above = f ? GetWindow(f, GW_HWNDPREV) : NULL; GetWindowRect(w, &r);
    if (r.left != 623 || r.top != 176) SetWindowPos(w, above && above != w ? above : HWND_TOP, 623, 176, 0, 0, SWP_NOSIZE | SWP_NOACTIVATE | (above == w ? SWP_NOZORDER : 0));
    Sleep(i < 20 ? 2 : 20);
  }
  return 0;
}
static DWORD WINAPI listen_(void *x)
{
  WSADATA d; SOCKET s, c; struct sockaddr_in where = {0}; char port[10] = "", self[MAX_PATH]; static char line[4000];
  GetModuleFileNameA(NULL, self, MAX_PATH);
  game = !strstr(self, "mmf2u");
  GetEnvironmentVariableA("GSREC_PORT", port, 10);
  if (game)
  {
    CloseHandle(CreateThread(NULL, 0, settle, NULL, 0, NULL));
  }
  WSAStartup(0x202, &d); s = socket(AF_INET, SOCK_STREAM, 0);
  where.sin_family = AF_INET; where.sin_port = htons((u_short)(atoi(port) + game)); where.sin_addr.s_addr = htonl(INADDR_LOOPBACK);
  while (bind(s, (struct sockaddr *)&where, sizeof where)) Sleep(200);
  listen(s, 5);
  for (;;)
  {
    static char out[1 << 20]; int n = 0, k;
    c = accept(s, NULL, NULL);
    while (n < 3998 && (k = recv(c, line + n, 3998 - n, 0)) > 0) { n += k; if (line[n - 1] == '\n') break; }
    line[n] = 0; o = out; *o = 0; end = out + sizeof out;
    answer(line);
    *o++ = '\n';
    for (n = 0; n < o - out && (k = send(c, out + n, (int)(o - out) - n, 0)) > 0;) n += k;
    shutdown(c, SD_SEND); closesocket(c);
  }
}
BOOL WINAPI DllMain(HINSTANCE dll, DWORD why, void *x)
{
  static Lead l[12]; char port[10];
  if (why != DLL_PROCESS_ATTACH) return TRUE;
  me = dll;
  if (!GetEnvironmentVariableA("GSREC_PORT", port, 10)) return TRUE;
  DisableThreadLibraryCalls(dll);
  InitializeCriticalSection(&making);
  work = RegisterWindowMessageA("GameSproutRecorder");
  lead(l, "user32", "GetCursorPos", ourCursor);
  lead(l + 1, "user32", "SetCursorPos", ourSetCursor);
  lead(l + 2, "user32", "GetKeyState", ourKey);
  lead(l + 3, "user32", "GetAsyncKeyState", ourKey);
  lead(l + 4, "user32", "GetKeyboardState", ourKeys);
  lead(l + 5, "user32", "GetForegroundWindow", ourFront);
  lead(l + 6, "user32", "SetForegroundWindow", ourSetFront);
  lead(l + 7, "user32", "WindowFromPoint", ourWindowAt);
  lead(&begin, "user32", "BeginPaint", ourBegin);
  lead(&textA, "user32", "DrawTextA", ourTextA);
  lead(&textW, "user32", "DrawTextW", ourTextW);
  lead(&outA, "gdi32", "TextOutA", ourOutA);
  lead(&outW, "gdi32", "TextOutW", ourOutW);
  lead(&extA, "gdi32", "ExtTextOutA", ourExtA);
  lead(&extW, "gdi32", "ExtTextOutW", ourExtW);
  lead(&procA, "kernel32", "CreateProcessA", ourProcA);
  lead(&procW, "kernel32", "CreateProcessW", ourProcW);
  CloseHandle(CreateThread(NULL, 0, listen_, NULL, 0, NULL));
  return TRUE;
}
