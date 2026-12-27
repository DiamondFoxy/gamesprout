// The hands and eyes of the Audacity recorder. It works only with the windows of one
// process: clicks and keys are sent to them as messages, so the mouse and the keyboard
// of this computer stay free. It reads one command per line, and answers with lines and
// then a line with a dot.
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.Drawing.Imaging;
using System.Globalization;
using System.IO;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;

static class Hands
{
    delegate bool Each(IntPtr h, IntPtr l);
    [StructLayout(LayoutKind.Sequential)] struct Box { public int L, T, R, B; }
    [StructLayout(LayoutKind.Sequential)] struct Spot { public int X, Y; }
    [DllImport("user32.dll")] static extern bool EnumWindows(Each e, IntPtr l);
    [DllImport("user32.dll")] static extern bool EnumChildWindows(IntPtr h, Each e, IntPtr l);
    [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int GetClassName(IntPtr h, StringBuilder s, int n);
    [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr h, out uint p);
    [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr h);
    [DllImport("user32.dll")] static extern bool IsWindowEnabled(IntPtr h);
    [DllImport("user32.dll")] static extern bool GetWindowRect(IntPtr h, out Box r);
    [DllImport("user32.dll")] static extern bool SetWindowPos(IntPtr h, IntPtr a, int x, int y, int w, int t, uint f);
    [DllImport("user32.dll")] static extern bool ShowWindow(IntPtr h, int c);
    [DllImport("user32.dll")] static extern bool SetProcessDPIAware();
    [DllImport("user32.dll")] static extern bool PostMessage(IntPtr h, uint m, IntPtr w, IntPtr l);
    [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern IntPtr SendMessage(IntPtr h, uint m, IntPtr w, string l);
    [DllImport("user32.dll")] static extern bool PrintWindow(IntPtr h, IntPtr dc, uint f);
    [DllImport("user32.dll")] static extern bool ScreenToClient(IntPtr h, ref Spot p);
    [DllImport("user32.dll")] static extern IntPtr GetMenu(IntPtr h);
    [DllImport("user32.dll")] static extern int GetMenuItemCount(IntPtr m);
    [DllImport("user32.dll")] static extern IntPtr GetSubMenu(IntPtr m, int n);
    [DllImport("user32.dll")] static extern uint GetMenuItemID(IntPtr m, int n);
    [DllImport("user32.dll")] static extern uint GetMenuState(IntPtr m, uint n, uint f);
    [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int GetMenuString(IntPtr m, uint n, StringBuilder s, int c, uint f);


    delegate void Seen(IntPtr hook, uint what, IntPtr h, int thing, int child, uint thread, uint time);
    [StructLayout(LayoutKind.Sequential)] struct Message { public IntPtr H; public uint What; public IntPtr W, L; public uint Time; public Spot At; }
    [DllImport("user32.dll")] static extern IntPtr SetWinEventHook(uint from, uint to, IntPtr module, Seen seen, uint process, uint thread, uint flags);
    [DllImport("user32.dll")] static extern int GetMessage(out Message m, IntPtr h, uint a, uint b);
    [DllImport("user32.dll")] static extern IntPtr GetAncestor(IntPtr h, uint f);
    static Seen keeper;

    /// Every window of the process belongs into the stage, from its first moment on.
    static void Keep(IntPtr h)
    {
        if (h == IntPtr.Zero || GetAncestor(h, 2) != h || stage.Width == 0) return;
        var a = Area(h);
        if (a.Width < 5) return;
        if (a.X < stage.Right && a.Right > stage.X)
        {
            // A window that grows stays inside of the picture.
            if (a.Height < stage.Height && a.Bottom > stage.Bottom)
                SetWindowPos(h, IntPtr.Zero, a.X, stage.Bottom - a.Height, 0, 0, 0x15);
            return;
        }
        SetWindowPos(h, IntPtr.Zero, stage.X + (stage.Width - a.Width) / 2, stage.Y + (stage.Height - a.Height) / 2, 0, 0, 0x15);
    }
    static void Watch()
    {
        var watcher = new Thread(() =>
        {
            keeper = (hook, what, h, thing, child, thread, time) => { if (thing == 0) Keep(h); };
            SetWinEventHook(0x8000, 0x8002, IntPtr.Zero, keeper, pid, 0, 0);
            SetWinEventHook(0x800B, 0x800B, IntPtr.Zero, keeper, pid, 0, 0);
            Message m;
            while (GetMessage(out m, IntPtr.Zero, 0, 0) > 0) { }
        });
        watcher.IsBackground = true;
        watcher.Start();
    }

    [DllImport("dwmapi.dll")] static extern int DwmGetWindowAttribute(IntPtr h, int what, out Box r, int size);

    static uint pid;
    static Rectangle stage;
    static volatile bool filming;
    static Thread film;
    static readonly ManualResetEvent rolling = new ManualResetEvent(false);

    [DllImport("user32.dll", CharSet = CharSet.Unicode, EntryPoint = "SendMessageW")] static extern IntPtr Read(IntPtr h, uint m, IntPtr w, StringBuilder l);
    // GetWindowText cannot read the fields of another process.
    static string Text(IntPtr h) { var s = new StringBuilder(400); Read(h, 0xD, (IntPtr)400, s); return s.ToString().Replace("\n", " ").Replace("\r", ""); }
    static string Kind(IntPtr h) { var s = new StringBuilder(200); GetClassName(h, s, 200); return s.ToString(); }
    static Rectangle Area(IntPtr h) { Box r; GetWindowRect(h, out r); return Rectangle.FromLTRB(r.L, r.T, r.R, r.B); }

    /// The visible windows of the process, the front one first.
    static List<IntPtr> Windows()
    {
        var all = new List<IntPtr>();
        EnumWindows((h, l) =>
        {
            uint p; GetWindowThreadProcessId(h, out p);
            var area = Area(h);
            if (p == pid && IsWindowVisible(h) && area.Width > 4 && area.Height > 4) all.Add(h);
            return true;
        }, IntPtr.Zero);
        return all;
    }
    static void Menus(IntPtr menu, string path, List<string> all)
    {
        for (int i = 0; i < GetMenuItemCount(menu); i++)
        {
            var s = new StringBuilder(300);
            GetMenuString(menu, (uint)i, s, 300, 0x400);
            var name = path + s.ToString().Split('\t')[0].Replace("&", "");
            var sub = GetSubMenu(menu, i);
            if (sub != IntPtr.Zero) Menus(sub, name + " > ", all);
            else if (s.Length > 0)
                all.Add(GetMenuItemID(menu, i) + "|" + ((GetMenuState(menu, (uint)i, 0x400) & 3) == 0 ? "on" : "off") + "|" + name + "|" + (s.ToString().Contains("\t") ? s.ToString().Split('\t')[1] : ""));
        }
    }
    static IntPtr Pack(int x, int y) { return (IntPtr)((y << 16) | (x & 0xffff)); }
    /// The deepest visible window under a place of the screen, inside of the given one.
    static IntPtr Under(IntPtr top, int x, int y)
    {
        var best = top; long small = long.MaxValue;
        EnumChildWindows(top, (h, l) =>
        {
            var a = Area(h);
            if (IsWindowVisible(h) && a.Contains(x, y) && (long)a.Width * a.Height <= small) { small = (long)a.Width * a.Height; best = h; }
            return true;
        }, IntPtr.Zero);
        return best;
    }
    static IntPtr TopAt(int x, int y)
    {
        foreach (var h in Windows()) if (Area(h).Contains(x, y)) return h;
        throw new Exception("Nothing of Audacity is at " + x + ", " + y);
    }
    static void Mouse(IntPtr h, uint message, int buttons, int x, int y)
    {
        var p = new Spot { X = x, Y = y };
        ScreenToClient(h, ref p);
        PostMessage(h, message, (IntPtr)buttons, Pack(p.X, p.Y));
    }
    static Bitmap Picture()
    {
        var whole = new Bitmap(stage.Width, stage.Height, PixelFormat.Format32bppRgb);
        using (var g = Graphics.FromImage(whole))
        {
            g.Clear(Color.FromArgb(30, 30, 34));
            var all = Windows();
            for (int i = all.Count - 1; i >= 0; i--)
            {
                var a = Area(all[i]);
                if (!a.IntersectsWith(stage)) continue;
                using (var one = new Bitmap(a.Width, a.Height, PixelFormat.Format32bppRgb))
                {
                    using (var inner = Graphics.FromImage(one))
                    {
                        var dc = inner.GetHdc();
                        PrintWindow(all[i], dc, 2);
                        inner.ReleaseHdc(dc);
                    }
                    // Windows leaves an invisible edge around its frames.
                    Box seen;
                    var inside = DwmGetWindowAttribute(all[i], 9, out seen, 16) == 0
                        ? Rectangle.Intersect(a, Rectangle.FromLTRB(seen.L, seen.T, seen.R, seen.B)) : a;
                    g.DrawImage(one, new Rectangle(inside.X - stage.X, inside.Y - stage.Y, inside.Width, inside.Height),
                        inside.X - a.X, inside.Y - a.Y, inside.Width, inside.Height, GraphicsUnit.Pixel);
                }
            }
        }
        return whole;
    }
    static void Film(string file, int rate)
    {
        var start = new ProcessStartInfo("ffmpeg", string.Format(
            "-loglevel error -y -f rawvideo -pix_fmt bgr0 -s {0}x{1} -r {2} -i - -c:v libx264 -preset ultrafast -qp 8 -pix_fmt yuv444p \"{3}\"",
            stage.Width, stage.Height, rate, file))
        { UseShellExecute = false, RedirectStandardInput = true };
        using (var ffmpeg = Process.Start(start))
        {
            var clock = Stopwatch.StartNew();
            rolling.Set();
            long sent = 0;
            var bytes = new byte[stage.Width * stage.Height * 4];
            while (filming)
            {
                using (var now = Picture())
                {
                    var data = now.LockBits(new Rectangle(0, 0, now.Width, now.Height), ImageLockMode.ReadOnly, PixelFormat.Format32bppRgb);
                    Marshal.Copy(data.Scan0, bytes, 0, bytes.Length);
                    now.UnlockBits(data);
                }
                // As many pictures as the clock asks for, so that the film keeps the time.
                for (; sent <= clock.ElapsedMilliseconds * rate / 1000; sent++) ffmpeg.StandardInput.BaseStream.Write(bytes, 0, bytes.Length);
                var early = sent * 1000 / rate - clock.ElapsedMilliseconds;
                if (early > 0) Thread.Sleep((int)early);
            }
            ffmpeg.StandardInput.Close();
            ffmpeg.WaitForExit();
        }
    }

    // ---------- The volume of this process, in the mixer of Windows ----------
    [ComImport, Guid("BCDE0395-E52F-467C-8E3D-C4579291692E")] class Devices { }
    [Guid("A95664D2-9614-4F35-A746-DE8DB63617E6"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    interface IDevices { int Skip(); int Default(int flow, int role, out IDevice device); }
    [Guid("D666063F-1587-4E43-81F1-B948E807363F"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    interface IDevice { int Activate(ref Guid id, int context, IntPtr p, [MarshalAs(UnmanagedType.IUnknown)] out object o); }
    [Guid("77AA99A0-1BD6-484F-8BC7-2C654C9A9B6F"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    interface IManager { int A(); int B(); int Sessions(out ISessions s); }
    [Guid("E2F5BB11-0570-40CA-ACDD-3AA01277DEE8"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    interface ISessions { int Count(out int n); int Get(int n, out ISession s); }
    [Guid("bfb7ff88-7239-4fc9-8fa2-07c950be9c6d"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    interface ISession { int A(); int B(); int C(); int D(); int E(); int F(); int G(); int H(); int I(); int J(); int K(); int Id(out uint p); }
    [Guid("87CE5498-68D6-44E5-9215-6DA47EF883D8"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    interface IVolume { int Set(float v, ref Guid g); int Get(out float v); int SetMute(bool m, ref Guid g); int GetMute(out bool m); }
    static int Mute()
    {
        IDevice device; object made; ISessions all; int n, muted = 0;
        ((IDevices)new Devices()).Default(0, 1, out device);
        var id = typeof(IManager).GUID;
        device.Activate(ref id, 23, IntPtr.Zero, out made);
        ((IManager)made).Sessions(out all);
        all.Count(out n);
        for (int i = 0; i < n; i++)
        {
            ISession one; uint owner; var none = Guid.Empty;
            all.Get(i, out one); one.Id(out owner);
            if (owner == pid) { ((IVolume)one).SetMute(true, ref none); muted++; }
        }
        return muted;
    }

    static int N(string s) { return int.Parse(s, CultureInfo.InvariantCulture); }
    static void Do(string[] c)
    {
        switch (c[0])
        {
            case "process": pid = uint.Parse(c[1]); Watch(); break;
            case "stage": stage = new Rectangle(N(c[1]), N(c[2]), N(c[3]), N(c[4])); break;
            case "windows":
                foreach (var h in Windows()) { var a = Area(h); Console.WriteLine(string.Join("|", h, a.X, a.Y, a.Width, a.Height, IsWindowEnabled(h) ? "on" : "off", Kind(h), Text(h))); }
                break;
            case "parts":
                EnumChildWindows((IntPtr)long.Parse(c[1]), (h, l) => { var a = Area(h); if (IsWindowVisible(h)) Console.WriteLine(string.Join("|", h, a.X, a.Y, a.Width, a.Height, IsWindowEnabled(h) ? "on" : "off", Kind(h), Text(h))); return true; }, IntPtr.Zero);
                break;
            case "menus": var list = new List<string>(); Menus(GetMenu((IntPtr)long.Parse(c[1])), "", list); foreach (var line in list) Console.WriteLine(line); break;
            // Behind all other windows, and without taking the keyboard.
            case "place": ShowWindow((IntPtr)long.Parse(c[1]), 4); SetWindowPos((IntPtr)long.Parse(c[1]), (IntPtr)1, N(c[2]), N(c[3]), N(c[4]), N(c[5]), 0x10); break;
            case "command": PostMessage((IntPtr)long.Parse(c[1]), 0x111, (IntPtr)N(c[2]), IntPtr.Zero); break;
            case "close": PostMessage((IntPtr)long.Parse(c[1]), 0x10, IntPtr.Zero, IntPtr.Zero); break;
            case "press": PostMessage((IntPtr)long.Parse(c[1]), 0xF5, IntPtr.Zero, IntPtr.Zero); break; // BM_CLICK
            case "text": SendMessage((IntPtr)long.Parse(c[1]), 0xC, IntPtr.Zero, string.Join(" ", c, 2, c.Length - 2)); break;
            case "type": foreach (var letter in string.Join(" ", c, 2, c.Length - 2)) { PostMessage((IntPtr)long.Parse(c[1]), 0x102, (IntPtr)letter, (IntPtr)1); Thread.Sleep(40); } break;
            // Chooses a line of a list, and tells its dialog.
            case "combo":
                {
                    var h = (IntPtr)long.Parse(c[1]);
                    var line = (long)SendMessage(h, 0x14C, (IntPtr)(-1), string.Join(" ", c, 2, c.Length - 2)); // CB_FINDSTRING
                    if (line < 0) throw new Exception("Not in the list: " + string.Join(" ", c, 2, c.Length - 2));
                    // With arrow keys, as a person would. Then the window notices every change.
                    for (int i = 0; i < 40; i++)
                    {
                        var at = (long)SendMessage(h, 0x147, IntPtr.Zero, null); // CB_GETCURSEL
                        if (at == line) return;
                        var key = (IntPtr)(at < line ? 0x28 : 0x26);
                        PostMessage(h, 0x100, key, (IntPtr)1); PostMessage(h, 0x101, key, (IntPtr)unchecked((int)0xC0000001));
                        Thread.Sleep(60);
                    }
                    throw new Exception("The list did not change");
                }
            case "select": PostMessage((IntPtr)long.Parse(c[1]), 0xB1, IntPtr.Zero, (IntPtr)(-1)); break; // EM_SETSEL
            case "key": PostMessage((IntPtr)long.Parse(c[1]), 0x100, (IntPtr)N(c[2]), (IntPtr)1); Thread.Sleep(50); PostMessage((IntPtr)long.Parse(c[1]), 0x101, (IntPtr)N(c[2]), (IntPtr)unchecked((int)0xC0000001)); break;
            // click x y [buttons held: 4 shift, 8 ctrl] [times]
            case "click":
                {
                    int x = N(c[1]), y = N(c[2]), held = c.Length > 3 ? N(c[3]) : 0, times = c.Length > 4 ? N(c[4]) : 1;
                    var h = Under(TopAt(x, y), x, y);
                    Mouse(h, 0x200, held, x, y); Thread.Sleep(40);
                    for (int i = 0; i < times; i++)
                    {
                        Mouse(h, i == 1 ? 0x203u : 0x201u, 1 | held, x, y); Thread.Sleep(50);
                        Mouse(h, 0x202, held, x, y); Thread.Sleep(50);
                    }
                    break;
                }
            case "drag":
                {
                    int x = N(c[1]), y = N(c[2]), u = N(c[3]), v = N(c[4]), long_ = N(c[5]), held = c.Length > 6 ? N(c[6]) : 0;
                    var h = Under(TopAt(x, y), x, y);
                    Mouse(h, 0x200, held, x, y); Thread.Sleep(40);
                    Mouse(h, 0x201, 1 | held, x, y); Thread.Sleep(60);
                    int parts = Math.Max(4, long_ / 25);
                    for (int i = 1; i <= parts; i++) { Mouse(h, 0x200, 1 | held, x + (u - x) * i / parts, y + (v - y) * i / parts); Thread.Sleep(25); }
                    Thread.Sleep(60);
                    Mouse(h, 0x202, held, u, v);
                    break;
                }
            case "mute": Console.WriteLine(Mute()); break;
            case "shot": using (var now = Picture()) now.Save(string.Join(" ", c, 1, c.Length - 1), ImageFormat.Png); break;
            case "film": filming = true; { var file = string.Join(" ", c, 1, c.Length - 1); film = new Thread(() => Film(file, 30)); film.Start(); rolling.WaitOne(); } break;
            case "cut": filming = false; if (film != null) film.Join(); break;
            default: throw new Exception("Unknown: " + c[0]);
        }
    }
    static void Main()
    {
        SetProcessDPIAware();
        Console.OutputEncoding = new UTF8Encoding(false);
        Console.InputEncoding = new UTF8Encoding(false);
        string line;
        while ((line = Console.ReadLine()) != null)
        {
            try { Do(line.Split(' ')); }
            catch (Exception e) { Console.WriteLine("! " + e.Message); }
            Console.WriteLine(".");
        }
        filming = false;
        if (film != null) film.Join();
    }
}
