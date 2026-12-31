# Ends only the Unity that works in the recording project.
Add-Type @'
using System;using System.Runtime.InteropServices;
public class K {
 [DllImport("kernel32.dll")] public static extern IntPtr OpenThread(uint a, bool i, uint t);
 [DllImport("kernel32.dll")] public static extern bool TerminateThread(IntPtr h, uint c);
}
'@
$own = @(Get-CimInstance Win32_Process -Filter "Name='Unity.exe'" | Where-Object { $_.CommandLine -like '*unity-rec*' } | ForEach-Object ProcessId) + $args
foreach ($id in $own) { $p = Get-Process -Id $id -EA SilentlyContinue; if (-not $p -or $p.Name -ne 'Unity') { continue }
 Stop-Process -Id $id -Force -EA SilentlyContinue; Start-Sleep -Milliseconds 800
 $p = Get-Process -Id $id -EA SilentlyContinue; if ($p) { foreach ($t in $p.Threads) { [void][K]::TerminateThread([K]::OpenThread(1,$false,$t.Id),1) }; Start-Sleep 2 }
 "$id " + $(if (Get-Process -Id $id -EA SilentlyContinue) { 'still there' } else { 'closed' }) }
