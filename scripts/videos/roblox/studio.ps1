# The windows of the Roblox Studio that record.mjs started. It reads one command per
# line and answers with lines, then a line with a dot. Clicks are sent to a window as
# messages, so the mouse of this computer stays free.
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
 public static List<string> All(uint id) {
  var o = new List<string>();
  EnumWindows((h, l) => { uint p; GetWindowThreadProcessId(h, out p); R r;
   if (p == id && IsWindowVisible(h)) { var s = new StringBuilder(300); GetWindowText(h, s, 300); GetWindowRect(h, out r);
    o.Add(h + "|" + r.L + "|" + r.T + "|" + (r.X - r.L) + "|" + (r.B - r.T) + "|" + s); } return true; }, IntPtr.Zero);
  return o; }
}
'@
Add-Type -AssemblyName UIAutomationClient,UIAutomationTypes
[void][W]::SetProcessDPIAware()
$Element = [Windows.Automation.AutomationElement]
while ($null -ne ($command = [Console]::In.ReadLine())) {
  $c = $command.Split(' ')
  switch ($c[0]) {
    'windows' { [W]::All([uint32]$c[1]) }
    # Behind all other windows, and without taking the keyboard.
    'place' { $h = [IntPtr][int64]$c[1]; [void][W]::ShowWindow($h, 4); [void][W]::SetWindowPos($h, [IntPtr]1, $c[2], $c[3], $c[4], $c[5], 0x10) }
    'click' {
      $h = [IntPtr][int64]$c[1]; $l = [IntPtr](([int]$c[3] -shl 16) -bor [int]$c[2])
      1..4 | ForEach-Object { [void][W]::PostMessage($h, 0x200, [IntPtr]0, $l); Start-Sleep -Milliseconds 8 }
      Start-Sleep -Milliseconds 30
      [void][W]::PostMessage($h, 0x200, [IntPtr]0, $l); [void][W]::PostMessage($h, 0x201, [IntPtr]1, $l)
      Start-Sleep -Milliseconds 40
      [void][W]::PostMessage($h, 0x202, [IntPtr]0, $l)
    }
    # Pulls something from one place of the window to another one.
    'drag' {
      $h = [IntPtr][int64]$c[1]; $from = @([int]$c[2], [int]$c[3]); $to = @([int]$c[4], [int]$c[5])
      $at = { param($x, $y) [IntPtr](($y -shl 16) -bor $x) }
      1..4 | ForEach-Object { [void][W]::PostMessage($h, 0x200, [IntPtr]0, (& $at $from[0] $from[1])); Start-Sleep -Milliseconds 20 }
      [void][W]::PostMessage($h, 0x201, [IntPtr]1, (& $at $from[0] $from[1])); Start-Sleep -Milliseconds 60
      foreach ($i in 1..12) { $x = [int]($from[0] + ($to[0] - $from[0]) * $i / 12); $y = [int]($from[1] + ($to[1] - $from[1]) * $i / 12); [void][W]::PostMessage($h, 0x200, [IntPtr]1, (& $at $x $y)); Start-Sleep -Milliseconds 25 }
      [void][W]::PostMessage($h, 0x202, [IntPtr]0, (& $at $to[0] $to[1]))
    }
    # Turns the wheel down over a place in the window, which is at 60, 40.
    'wheel' {
      $l = [IntPtr]((([int]$c[3] + 40) -shl 16) -bor ([int]$c[2] + 60))
      1..[int]$c[4] | ForEach-Object { [void][W]::PostMessage([IntPtr][int64]$c[1], 0x20A, [IntPtr](-120 -shl 16), $l); Start-Sleep -Milliseconds 25 }
    }
    # Presses a key in the window, by its number.
    'key' {
      $h = [IntPtr][int64]$c[1]; $scan = [int]$c[3] -shl 16
      [void][W]::PostMessage($h, 0x100, [IntPtr][int]$c[2], [IntPtr](1 -bor $scan)); Start-Sleep -Milliseconds 60
      [void][W]::PostMessage($h, 0x101, [IntPtr][int]$c[2], [IntPtr]([int64]0xC0000001 -bor $scan))
    }
    # Names and places of parts of a window, from its accessibility tree.
    'parts' {
      $q = New-Object Windows.Automation.CacheRequest
      foreach ($p in 'NameProperty', 'BoundingRectangleProperty', 'ControlTypeProperty', 'AutomationIdProperty') { $q.Add($Element::$p) }
      $active = $q.Activate()
      $found = @()
      # The parts can change while they are read. Then the list is empty.
      $all = @()
      try { $all = $Element::FromHandle([IntPtr][int64]$c[1]).FindAll('Descendants', [Windows.Automation.Condition]::TrueCondition) } catch { }
      foreach ($e in $all) {
        $i = $e.Cached; $b = $i.BoundingRectangle
        if (-not $b.IsEmpty) { $found += $e; "$($i.ControlType.ProgrammaticName.Substring(12))|$($i.Name)|$($i.AutomationId.Split('.')[-1])|$($b.X)|$($b.Y)|$($b.Width)|$($b.Height)" }
      }
      $active.Dispose()
    }
    # Presses a button of the last list, by its number.
    'invoke' {
      $pattern = $null
      if ($found[[int]$c[1]].TryGetCurrentPattern([Windows.Automation.InvokePattern]::Pattern, [ref]$pattern)) { $pattern.Invoke(); 'yes' }
    }
  }
  '.'
}
