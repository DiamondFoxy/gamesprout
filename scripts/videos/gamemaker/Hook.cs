// The helper of the recorder inside of GameMaker. .NET loads it with DOTNET_STARTUP_HOOKS, and
// only into the GameMaker that the recorder has started. No file of GameMaker is changed.
// GameMaker asks SDL where the mouse is. Here it gets the place of the mouse in the lesson, so
// the real mouse stays free. It listens on this computer only, and only for the recorder.
using System;
using System.Collections.Generic;
using System.IO;
using System.Net;
using System.Net.Sockets;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;

internal class StartupHook
{
    static IntPtr sdl, window;
    static uint id;
    static volatile int x = 400, y = 20, buttons;
    static int left, top;

    [UnmanagedFunctionPointer(CallingConvention.Cdecl)] delegate uint Where(IntPtr x, IntPtr y);
    [UnmanagedFunctionPointer(CallingConvention.Cdecl)] delegate int Push(IntPtr e);
    [UnmanagedFunctionPointer(CallingConvention.Cdecl)] delegate IntPtr FromId(uint id);
    [UnmanagedFunctionPointer(CallingConvention.Cdecl)] delegate void Place(IntPtr w, out int x, out int y);
    [UnmanagedFunctionPointer(CallingConvention.Cdecl)] delegate IntPtr Focus();
    [DllImport("kernel32.dll")] static extern bool VirtualProtect(IntPtr a, nuint n, uint p, out uint old);
    static readonly Where global = (a, b) => { Put(a, left + x); Put(b, top + y); return (uint)buttons; };
    static readonly Where local = (a, b) => { Put(a, x); Put(b, y); return (uint)buttons; };
    static readonly Focus focus = () => window;
    static volatile int mods;
    [UnmanagedFunctionPointer(CallingConvention.Cdecl)] delegate int Mods();
    static readonly Mods modState = () => mods;
    static void Put(IntPtr to, int value) { if (to != IntPtr.Zero) Marshal.WriteInt32(to, value); }
    static T Of<T>(string name) where T : Delegate => Marshal.GetDelegateForFunctionPointer<T>(NativeLibrary.GetExport(sdl, name));

    /** From now on, whoever calls this function of SDL in this program gets to ours. */
    static void Lead(string name, Delegate to)
    {
        var at = NativeLibrary.GetExport(sdl, name);
        var code = new byte[] { 0x48, 0xB8, 0, 0, 0, 0, 0, 0, 0, 0, 0xFF, 0xE0 };
        BitConverter.GetBytes(Marshal.GetFunctionPointerForDelegate(to).ToInt64()).CopyTo(code, 2);
        VirtualProtect(at, (nuint)code.Length, 0x40, out var old);
        Marshal.Copy(code, 0, at, code.Length);
        VirtualProtect(at, (nuint)code.Length, old, out _);
    }
    public static void Initialize()
    {
        if (Environment.GetEnvironmentVariable("GSREC_PORT") is not { } port) return;
        new Thread(() => { try { Run(int.Parse(port)); } catch (Exception e) { Note(e.ToString()); } }) { IsBackground = true }.Start();
    }
    static void Note(string text) => File.AppendAllText(Environment.GetEnvironmentVariable("GSREC_LOG") ?? "hook.log", text + "\n");

    static void Run(int port)
    {
        TcpListener listener;
        // GameMaker starts itself again. The first one has to let go of the port.
        while (true)
            try { listener = new TcpListener(IPAddress.Loopback, port); listener.Start(); break; }
            catch (SocketException) { Thread.Sleep(200); }
        while (true)
        {
            using var client = listener.AcceptTcpClient();
            using var stream = client.GetStream();
            var line = new StreamReader(stream).ReadLine();
            string answer;
            try { answer = line == null ? "" : Answer(line.Split('\t')); } catch (Exception e) { answer = "error " + e.ToString().Replace("\r", "").Replace("\n", " / "); }
            stream.Write(Encoding.UTF8.GetBytes(answer + "\n"));
        }
    }
    static bool Find()
    {
        if (sdl == IntPtr.Zero)
            foreach (System.Diagnostics.ProcessModule m in System.Diagnostics.Process.GetCurrentProcess().Modules)
                if (m.ModuleName.Equals("SDL2.dll", StringComparison.OrdinalIgnoreCase)) sdl = m.BaseAddress;
        if (sdl == IntPtr.Zero) return false;
        if (window == IntPtr.Zero)
        {
            for (id = 1; id < 40 && window == IntPtr.Zero; id++) window = Of<FromId>("SDL_GetWindowFromID")(id);
            id--;
            if (window == IntPtr.Zero) return false;
            Lead("SDL_GetGlobalMouseState", global);
            Lead("SDL_GetMouseState", local);
            Lead("SDL_GetModState", modState);
            Lead("SDL_GetMouseFocus", focus);
            Lead("SDL_GetKeyboardFocus", focus);
        }
        Of<Place>("SDL_GetWindowPosition")(window, out left, out top);
        return true;
    }
    static void Send(Action<IntPtr> fill)
    {
        var e = Marshal.AllocHGlobal(64);
        for (var i = 0; i < 64; i += 8) Marshal.WriteInt64(e, i, 0);
        Marshal.WriteInt32(e, 4, Environment.TickCount);
        Marshal.WriteInt32(e, 8, (int)id);
        fill(e);
        Of<Push>("SDL_PushEvent")(e);
        Marshal.FreeHGlobal(e);
    }
    static void Move(int nx, int ny)
    {
        int dx = nx - x, dy = ny - y; x = nx; y = ny;
        Send(e => { Marshal.WriteInt32(e, 0, 0x400); Marshal.WriteInt32(e, 16, buttons); Marshal.WriteInt32(e, 20, x); Marshal.WriteInt32(e, 24, y); Marshal.WriteInt32(e, 28, dx); Marshal.WriteInt32(e, 32, dy); });
    }
    static void Button(int button, bool down, int clicks)
    {
        var bit = 1 << (button - 1); buttons = down ? buttons | bit : buttons & ~bit;
        Send(e => { Marshal.WriteInt32(e, 0, down ? 0x401 : 0x402); Marshal.WriteByte(e, 16, (byte)button); Marshal.WriteByte(e, 17, (byte)(down ? 1 : 0)); Marshal.WriteByte(e, 18, (byte)clicks); Marshal.WriteInt32(e, 20, x); Marshal.WriteInt32(e, 24, y); });
    }
    static string Answer(string[] a)
    {
        int N(int i) => int.Parse(a[i]);
        if (a[0] == "pid") return Environment.ProcessId.ToString();
        if (a[0] == "tree") return Parts.Tree();
        if (!Find()) return "not ready";
        switch (a[0])
        {
            case "ready": return $"ready {id} {left} {top}";
            case "move": Move(N(1), N(2)); return "ok";
            case "down": Button(a.Length > 1 ? N(1) : 1, true, a.Length > 2 ? N(2) : 1); return "ok";
            case "up": Button(a.Length > 1 ? N(1) : 1, false, a.Length > 2 ? N(2) : 1); return "ok";
            // The number of the key, its place on the keyboard, and Ctrl, Shift or Alt
            case "key":
                foreach (var down in new[] { true, false })
                {
                    Send(e => { Marshal.WriteInt32(e, 0, down ? 0x300 : 0x301); Marshal.WriteByte(e, 12, (byte)(down ? 1 : 0)); Marshal.WriteInt32(e, 16, N(2)); Marshal.WriteInt32(e, 20, N(1)); Marshal.WriteInt16(e, 24, (short)(a.Length > 3 ? N(3) : 0)); });
                    Thread.Sleep(50);
                }
                return "ok";
            // Holds a key: 1 is down, and 0 is up
            case "hold":
                Send(e => { Marshal.WriteInt32(e, 0, a[3] == "1" ? 0x300 : 0x301); Marshal.WriteByte(e, 12, (byte)N(3)); Marshal.WriteInt32(e, 16, N(2)); Marshal.WriteInt32(e, 20, N(1)); Marshal.WriteInt16(e, 24, (short)(a[3] == "1" ? N(4) : 0)); });
                mods = a[3] == "1" ? N(4) : 0;
                return "ok";
            case "text":
                foreach (var rune in a[1].EnumerateRunes())
                {
                    Send(e => { Marshal.WriteInt32(e, 0, 0x303); var b = Encoding.UTF8.GetBytes(rune.ToString()); Marshal.Copy(b, 0, e + 12, b.Length); });
                    Thread.Sleep(a.Length > 2 ? N(2) : 20);
                }
                return "ok";
            case "wheel": Send(e => { Marshal.WriteInt32(e, 0, 0x403); Marshal.WriteInt32(e, 20, N(1)); Marshal.WriteInt32(e, 32, BitConverter.SingleToInt32Bits(N(1))); }); return "ok";
        }
        return "unknown";
    }
}

/** Reads the names and places of everything in the window: nothing is changed by it. */
static class Parts
{
    const BindingFlags All = BindingFlags.Instance | BindingFlags.Static | BindingFlags.Public | BindingFlags.NonPublic;
    static readonly Dictionary<(Type, string), Func<object, object>> known = new();
    static object Get(object it, string name, Type of = null)
    {
        var type = of ?? it.GetType();
        if (!known.TryGetValue((type, name), out var read))
        {
            for (var t = type; t != null && read == null; t = t.BaseType)
            {
                var p = t.GetProperty(name, All | BindingFlags.DeclaredOnly); var f = t.GetField(name, All | BindingFlags.DeclaredOnly);
                if (p != null && p.CanRead && p.GetIndexParameters().Length == 0) read = o => p.GetValue(o); else if (f != null) read = o => f.GetValue(o);
            }
            known[(type, name)] = read ??= _ => null;
        }
        try { return read(it); } catch { return null; }
    }
    public static string Tree()
    {
        Type ide = null; foreach (var m in AppDomain.CurrentDomain.GetAssemblies()) ide ??= m.GetType("YoYoStudio.IDE");
        var manager = ide == null ? null : Get(null, "WindowManager", ide);
        if (manager == null) return "not ready";
        var o = new StringBuilder(); var seen = new HashSet<object>(ReferenceEqualityComparer.Instance);
        foreach (var list in new[] { "CurrentWindowList", "CurrentOnTopWindowList" })
            if (Get(manager, list) is System.Collections.IEnumerable windows)
                foreach (var window in Copy(windows)) Walk(window, 0, o, seen);
        return o.ToString();
    }
    static List<object> Copy(System.Collections.IEnumerable all) { var c = new List<object>(); try { foreach (var x in all) if (x != null) c.Add(x); } catch (InvalidOperationException) { } return c; }
    static void Walk(object it, int depth, StringBuilder o, HashSet<object> seen)
    {
        if (depth > 60 || !seen.Add(it) || Get(it, "Visible") is false) return;
        var r = Get(it, "AbsoluteContentRect"); var text = "";
        foreach (var name in new[] { "Caption", "Label", "Text", "Title" }) if (text == "" && Get(it, name) is string s) text = s;
        string N(string n) => r == null ? "0" : Convert.ToSingle(Get(r, n)).ToString("0", System.Globalization.CultureInfo.InvariantCulture);
        o.Append(depth).Append('|').Append(it.GetType().Name).Append('|').Append(Get(it, "Type")).Append('|').Append(text.Replace("\n", "\\n").Replace("\r", "").Replace("|", "/")).Append('|').Append(N("x")).Append('|').Append(N("y")).Append('|').Append(N("w")).Append('|').Append(N("h")).Append('|').Append((Get(it, "ToolTipCaption") as string ?? "").Replace("\n", " ")).Append('\n');
        foreach (var c in Children(it)) Walk(c, depth + 1, o, seen);
    }
    static Type gui;
    static readonly Dictionary<Type, FieldInfo[]> fields = new();
    static FieldInfo[] FieldsOf(Type type)
    {
        if (fields.TryGetValue(type, out var all)) return all;
        var list = new List<FieldInfo>();
        for (var t = type; t != null && t != typeof(object); t = t.BaseType)
            foreach (var f in t.GetFields(BindingFlags.Instance | BindingFlags.Public | BindingFlags.NonPublic | BindingFlags.DeclaredOnly))
                if (!f.FieldType.IsPrimitive && !f.FieldType.IsEnum && f.FieldType != typeof(string) && !typeof(Delegate).IsAssignableFrom(f.FieldType)) list.Add(f);
        return fields[type] = list.ToArray();
    }
    /** What lies inside: every part that names this one as its parent. */
    static List<object> Children(object it)
    {
        for (var t = it.GetType(); gui == null && t != null; t = t.BaseType) if (t.Name == "GUIBase") gui = t;
        var found = new List<object>();
        void Add(object x, int deep)
        {
            if (x == null) return;
            if (gui.IsInstanceOfType(x)) { if (ReferenceEquals(Get(x, "m_parent"), it) && !found.Contains(x)) found.Add(x); return; }
            if (x is string || deep > 2) return;
            if (x is System.Collections.IEnumerable all) { if (x is not Array { Length: > 5000 }) foreach (var y in Copy(all)) Add(y, deep + 1); return; }
            if (deep > 0 && x.GetType().Namespace?.StartsWith("YoYoStudio.GUI") == true) foreach (var f in FieldsOf(x.GetType())) { object v; try { v = f.GetValue(x); } catch { continue; } if (v != null && (gui.IsInstanceOfType(v) || v is System.Collections.IEnumerable)) Add(v, deep + 1); }
        }
        foreach (var f in FieldsOf(it.GetType())) { object v; try { v = f.GetValue(it); } catch { continue; } Add(v, 0); }
        return found;
    }
}
