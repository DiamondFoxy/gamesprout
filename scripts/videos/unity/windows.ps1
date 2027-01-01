# The windows of the Unity that unity.mjs started. It reads one command per line and
# answers with lines, then a line with a dot.
Add-Type @'
using System;using System.Text;using System.Collections.Generic;using System.Runtime.InteropServices;
public class W {
 public delegate bool E(IntPtr h, IntPtr l);
 public struct R { public int L, T, X, B; }
 [DllImport("user32.dll")] static extern bool EnumWindows(E e, IntPtr l);
 [DllImport("user32.dll", CharSet=CharSet.Unicode)] static extern int GetWindowText(IntPtr h, StringBuilder s, int n);
 [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr h, out uint p);
 [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr h);
 [DllImport("user32.dll")] static extern bool GetWindowRect(IntPtr h, out R r);
 [DllImport("user32.dll")] public static extern bool SetWindowPos(IntPtr h, IntPtr a, int x, int y, int w, int t, uint f);
 [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr h, int c);
 [DllImport("user32.dll")] public static extern bool SetProcessDPIAware();
 [DllImport("user32.dll")] public static extern bool PostMessage(IntPtr h, uint m, IntPtr w, IntPtr l);
 [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
 [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h);
 public static List<string> All(uint id) {
  var o = new List<string>();
  EnumWindows((h, l) => { uint p; GetWindowThreadProcessId(h, out p); R r;
   if (p == id && IsWindowVisible(h)) { var s = new StringBuilder(300); GetWindowText(h, s, 300); GetWindowRect(h, out r);
    o.Add(h + "|" + r.L + "|" + r.T + "|" + (r.X - r.L) + "|" + (r.B - r.T) + "|" + s); } return true; }, IntPtr.Zero);
  return o; }
}
'@
[void][W]::SetProcessDPIAware()
while ($null -ne ($command = [Console]::In.ReadLine())) {
  $c = $command.Split(' ')
  switch ($c[0]) {
    'windows' { [W]::All([uint32]$c[1]) }
    # Behind all other windows, and without taking the keyboard.
    'place' { $h = [IntPtr][int64]$c[1]; [void][W]::ShowWindow($h, 4); [void][W]::SetWindowPos($h, [IntPtr]1, $c[2], $c[3], $c[4], $c[5], 0x10) }
    # Which window has the keyboard, and gives it back.
    'front' { [W]::GetForegroundWindow() }
    'back' { [void][W]::SetForegroundWindow([IntPtr][int64]$c[1]) }
    # Asks a window to close, as its X does.
    'close' { [void][W]::PostMessage([IntPtr][int64]$c[1], 0x10, [IntPtr]0, [IntPtr]0) }
    # Holds keys in a window for some milliseconds: down, time, number:scan …
    'hold' {
      $h = [IntPtr][int64]$c[1]
      foreach ($k in $c[3..($c.Count - 1)]) { $n = $k.Split(':'); [void][W]::PostMessage($h, 0x100, [IntPtr][int]$n[0], [IntPtr](1 -bor ([int]$n[1] -shl 16))) }
      Start-Sleep -Milliseconds ([int]$c[2])
      foreach ($k in $c[3..($c.Count - 1)]) { $n = $k.Split(':'); [void][W]::PostMessage($h, 0x101, [IntPtr][int]$n[0], [IntPtr]([int64]0xC0000001 -bor ([int]$n[1] -shl 16))) }
    }
    # Presses a key in the window, by its number.
    'key' {
      $h = [IntPtr][int64]$c[1]; $scan = [int]$c[3] -shl 16
      [void][W]::PostMessage($h, 0x100, [IntPtr][int]$c[2], [IntPtr](1 -bor $scan)); Start-Sleep -Milliseconds 60
      [void][W]::PostMessage($h, 0x101, [IntPtr][int]$c[2], [IntPtr]([int64]0xC0000001 -bor $scan))
    }
  }
  '.'
}
