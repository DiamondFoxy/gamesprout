// launch <hook.dll> <program> [file]: starts Clickteam Fusion with the helper inside, and prints
// its number.
#include <windows.h>
#include <stdio.h>
#include <string.h>
int main(int n, char **a)
{
  char line[2000]; STARTUPINFOA s = {sizeof s}; PROCESS_INFORMATION p; void *far_; HANDLE t; DWORD got = 0;
  if (n < 3) return 2;
  _snprintf(line, sizeof line, n > 3 ? "\"%s\" \"%s\"" : "\"%s\"", a[2], n > 3 ? a[3] : "");
  s.dwFlags = STARTF_USESHOWWINDOW; s.wShowWindow = SW_SHOWNOACTIVATE;
  if (!CreateProcessA(a[2], line, NULL, NULL, FALSE, CREATE_SUSPENDED, NULL, NULL, &s, &p)) return 3;
  far_ = VirtualAllocEx(p.hProcess, NULL, MAX_PATH, MEM_COMMIT, PAGE_READWRITE);
  WriteProcessMemory(p.hProcess, far_, a[1], strlen(a[1]) + 1, NULL);
  t = CreateRemoteThread(p.hProcess, NULL, 0, (LPTHREAD_START_ROUTINE)GetProcAddress(GetModuleHandleA("kernel32"), "LoadLibraryA"), far_, 0, NULL);
  WaitForSingleObject(t, 10000); GetExitCodeThread(t, &got);
  if (!got) { TerminateProcess(p.hProcess, 1); return 4; }
  ResumeThread(p.hThread);
  printf("%lu\n", p.dwProcessId);
  return 0;
}
