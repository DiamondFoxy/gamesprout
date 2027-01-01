// The helper of the recorder inside of Unity. It finds parts of the editor, and sends clicks
// and keys to its windows. It listens on this computer only, and only for the recorder.
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Net;
using System.Net.Sockets;
using System.Reflection;
using System.Text;
using System.Threading;
using UnityEditor;
using UnityEditorInternal;
using UnityEngine;
using UnityEngine.UIElements;

[InitializeOnLoad]
public static class Rec
{
    class Job { public string text; public string answer; public ManualResetEventSlim done = new(false); }
    static readonly Queue<Job> jobs = new();
    static TcpListener listener;
    static volatile bool over;
    static readonly List<string> errors = new();
    const BindingFlags All = BindingFlags.Instance | BindingFlags.Static | BindingFlags.Public | BindingFlags.NonPublic;

    static Rec()
    {
        if (Application.isBatchMode || Environment.GetEnvironmentVariable("GSREC_PORT") is not { } port) return;
        listener = new TcpListener(IPAddress.Loopback, int.Parse(port));
        listener.Server.ExclusiveAddressUse = false;
        listener.Server.SetSocketOption(SocketOptionLevel.Socket, SocketOptionName.ReuseAddress, true);
        listener.Start();
        new Thread(Listen) { IsBackground = true }.Start();
        new Thread(() => { while (!over) { Input.StayBehind(); Thread.Sleep(15); } }) { IsBackground = true }.Start();
        AssemblyReloadEvents.beforeAssemblyReload += () => { over = true; listener.Stop(); };
        EditorApplication.update += Update;
        Application.logMessageReceived += (text, trace, type) =>
        {
            if (type is not (LogType.Error or LogType.Exception or LogType.Assert)) return;
            // The search of Unity itself stumbles now and then while it starts. This is not from the lesson.
            if (trace.Contains("UnityEditor.Search.SearchInit")) EditorApplication.delayCall += Forget;
            else errors.Add(text.Replace("\n", " / "));
        };
        // The thread must end, or Unity cannot close.
        EditorApplication.quitting += () => { over = true; listener.Stop(); };
        // In the background, Unity fills the Inspector late.
        Selection.selectionChanged += () => EditorApplication.delayCall += Fresh;
        EditorApplication.hierarchyChanged += () => EditorApplication.delayCall += Fresh;
    }
    static void Listen()
    {
        while (!over)
        {
            try { var client = listener.AcceptTcpClient(); new Thread(() => Talk(client)) { IsBackground = true }.Start(); }
            catch (Exception) { return; }
        }
    }
    static void Talk(TcpClient client)
    {
        try
        {
            using var owned = client; using var stream = client.GetStream();
            var line = new StreamReader(stream).ReadLine();
            if (line == null) return;
            string answer;
            try { answer = Input.Answer(line.Split('\t')); } catch (Exception error) { answer = "error " + error.ToString().Replace("\r", "").Replace("\n", " / "); }
            if (answer == null)
            {
                var job = new Job { text = line };
                lock (jobs) jobs.Enqueue(job);
                for (var i = 0; i < 400 && !over && !job.done.Wait(50); i++) { }
                answer = job.answer ?? "late";
            }
            var bytes = Encoding.UTF8.GetBytes(answer + "\n");
            stream.Write(bytes, 0, bytes.Length);
        }
        catch (Exception) { }
    }
    static Job naming;
    static Vector2 mouse;
    static string name;
    static DateTime end;
    /** Something new waits for its name in a field. It is written there, without any keys. */
    static void Name()
    {
        string answer = null;
        try
        {
            foreach (var w in Resources.FindObjectsOfTypeAll<EditorWindow>().Where(w => w.GetType().Name is "ProjectBrowser" or "SceneHierarchyWindow"))
                foreach (var field in Fields(w, 0, new HashSet<object>()))
                {
                    bool Waits() => (bool)field.GetType().GetMethod("IsRenaming", All).Invoke(field, null);
                    if (!Waits()) continue;
                    field.GetType().GetField("m_Name", All).SetValue(field, name);
                    for (var i = 0; i < 4 && Waits(); i++)
                        w.SendEvent(new Event { type = EventType.KeyDown, keyCode = i % 2 == 0 ? KeyCode.Return : KeyCode.None, character = i % 2 == 0 ? '\0' : '\n' });
                    answer = "named in " + w.GetType().Name + ", still waiting: " + Waits();
                }
        }
        catch (Exception error) { answer = "error " + error.ToString().Replace("\r", "").Replace("\n", " / "); }
        if (answer == null && DateTime.Now < end) return;
        Input.pause = false;
        naming.answer = answer ?? "error no field for the name";
        naming.done.Set(); naming = null;
    }
    static void Update()
    {
        if (mouse != Vector2.zero && EditorApplication.isPlaying)
            UnityEngine.InputSystem.InputSystem.QueueStateEvent(UnityEngine.InputSystem.Mouse.current, new UnityEngine.InputSystem.LowLevel.MouseState { delta = mouse }.WithButton(UnityEngine.InputSystem.LowLevel.MouseButton.Right));
        if (naming != null) { Name(); return; }
        while (true)
        {
            Job job;
            lock (jobs) { if (jobs.Count == 0) return; job = jobs.Dequeue(); }
            var words = job.text.Split('\t');
            if (words[0] == "new")
            {
                // The answer comes when the new thing has its name.
                Input.pause = true; naming = job; name = words[2]; end = DateTime.Now.AddSeconds(4);
                if (!EditorApplication.ExecuteMenuItem(words[1])) end = DateTime.Now;
                return;
            }
            try { job.answer = Answer(words); }
            catch (Exception error) { job.answer = "error " + (error.InnerException ?? error).ToString().Replace("\n", " / ").Replace("\r", ""); }
            job.done.Set();
        }
    }
    static UnityEngine.Object[] Pictures(string name)
    {
        var parts = name.Split('#');
        return AssetDatabase.LoadAllAssetsAtPath(parts[0]).Where(x => x is Sprite && x.name.StartsWith(parts[1])).OrderBy(x => x.name).ToArray();
    }
    /** The fields for renaming that a window has somewhere inside */
    static IEnumerable<object> Fields(object it, int depth, HashSet<object> seen)
    {
        if (it == null || depth > 5 || it is string || it.GetType().IsPrimitive || !seen.Add(it)) yield break;
        if (it.GetType().Name.StartsWith("RenameOverlay")) { yield return it; yield break; }
        for (var t = it.GetType(); t != null && t != typeof(object); t = t.BaseType)
            foreach (var f in t.GetFields(BindingFlags.Instance | BindingFlags.Public | BindingFlags.NonPublic | BindingFlags.DeclaredOnly))
            {
                if (f.FieldType.IsPrimitive || f.FieldType.IsEnum || f.FieldType.Namespace?.StartsWith("UnityEditor") != true) continue;
                foreach (var found in Fields(f.GetValue(it), depth + 1, seen)) yield return found;
            }
    }
    static void Forget() => typeof(EditorWindow).Assembly.GetType("UnityEditor.LogEntries").GetMethod("Clear", All).Invoke(null, null);
    static void Fresh()
    {
        ActiveEditorTracker.sharedTracker.ForceRebuild();
        foreach (var w in Resources.FindObjectsOfTypeAll<EditorWindow>())
            if (w.GetType().Name == "SceneHierarchyWindow")
            {
                var list = w.GetType().GetProperty("sceneHierarchy", All)?.GetValue(w);
                list?.GetType().GetMethod("ReloadData", All, null, Type.EmptyTypes, null)?.Invoke(list, null);
            }
        InternalEditorUtility.RepaintAllViews();
    }
    static string Box(Rect r) => $"{r.x:0.#}\t{r.y:0.#}\t{r.width:0.#}\t{r.height:0.#}";
    static EditorWindow Window(string title) =>
        Resources.FindObjectsOfTypeAll<EditorWindow>().FirstOrDefault(w => w.titleContent.text == title);
    static string Answer(string[] a)
    {
        switch (a[0])
        {
            // What a game object has: its name, then Component.member.member
            case "value":
            {
                var thing = Resources.FindObjectsOfTypeAll<GameObject>().FirstOrDefault(g => g.name == a[1] && g.scene.IsValid());
                if (thing == null) return "null";
                if (a.Length < 3) return thing.activeInHierarchy.ToString();
                var way = a[2].Split('.'); object it = thing.GetComponent(way[0]);
                foreach (var name in way.Skip(1))
                {
                    if (it == null) return "null";
                    MemberInfo member = null;
                    for (var t = it.GetType(); t != null && member == null; t = t.BaseType) member = t.GetMember(name, All | BindingFlags.DeclaredOnly).FirstOrDefault(m => m is FieldInfo or PropertyInfo);
                    it = member is FieldInfo f ? f.GetValue(it) : member is PropertyInfo p ? p.GetValue(it) : throw new Exception("no " + name);
                }
                return it is UnityEngine.Object o && !o ? "null" : it?.ToString() ?? "null";
            }
            // In the background, Unity draws its lists late.
            case "fresh": Fresh(); return "ok";
            // Rolls the Inspector by some points.
            case "roll":
            {
                var list = Window(a[1]).rootVisualElement.Query<ScrollView>().Where(v => v.name != "").ToList().Concat(Window(a[1]).rootVisualElement.Query<ScrollView>().ToList()).First();
                list.scrollOffset += new Vector2(0, float.Parse(a[2], System.Globalization.CultureInfo.InvariantCulture));
                Window(a[1]).Repaint();
                return list.scrollOffset.y.ToString();
            }
            case "select": Selection.objects = Pictures(a[1]); return Selection.objects.Length.ToString();
            case "import": AssetDatabase.ImportPackage(a[1], false); return "ok";
            case "errors": { var all = string.Join("\n", errors); errors.Clear(); return all; }
            // What the recording needs of the editor. Nothing of it is kept in the project.
            case "calm":
            {
                Application.runInBackground = true;
                var settings = UnityEngine.InputSystem.InputSystem.settings;
                settings.backgroundBehavior = UnityEngine.InputSystem.InputSettings.BackgroundBehavior.IgnoreFocus;
                settings.editorInputBehaviorInPlayMode = UnityEngine.InputSystem.InputSettings.EditorInputBehaviorInPlayMode.AllDeviceInputAlwaysGoesToGameView;
                foreach (var w in Resources.FindObjectsOfTypeAll<EditorWindow>())
                {
                    if (w.GetType().Name == "GameView")
                    {
                        var p = w.GetType().GetProperty("enterPlayModeBehavior", All);
                        p?.SetValue(w, Enum.Parse(p.PropertyType, "PlayFocused"));
                    }
                    if (w is SceneView && !EditorApplication.isPlayingOrWillChangePlaymode) w.ShowTab();
                    // Rows with whole names instead of large pictures
                    if (w.GetType().Name == "ProjectBrowser")
                    {
                        var list = w.GetType().GetField("m_ListArea", All)?.GetValue(w);
                        list?.GetType().GetProperty("gridSize", All)?.SetValue(list, 16);
                    }
                    w.Repaint();
                }
                return "ok";
            }
            case "ready": return EditorApplication.isCompiling || EditorApplication.isUpdating ? "busy" : "ready " + EditorGUIUtility.pixelsPerPoint;
            case "windows":
                return string.Join("\n", Resources.FindObjectsOfTypeAll<EditorWindow>().Select(w => w.titleContent.text + "\t" + w.GetType().Name + "\t" + Box(w.position) + "\t" + w.docked));
            case "packages": return string.Join("\n", UnityEditor.PackageManager.PackageInfo.GetAllRegisteredPackages().Select(p => p.name + " " + p.version + " " + string.Join(", ", p.errors.Select(e => e.errorCode + " " + e.message))));
            // Drops something on a place of a window, as dragging does. Windows would need the real mouse for it.
            case "drop":
            {
                // Sheet.png#Run means all its pictures whose names begin with Run.
                if (a[1].Contains("#"))
                {
                    var target = Window(a[2]);
                    var many = Pictures(a[1]);
                    var here = new Vector2(float.Parse(a[3], System.Globalization.CultureInfo.InvariantCulture), float.Parse(a[4], System.Globalization.CultureInfo.InvariantCulture)) - target.position.position;
                    DragAndDrop.PrepareStartDrag(); DragAndDrop.objectReferences = many;
                    foreach (var type in new[] { EventType.DragUpdated, EventType.DragUpdated, EventType.DragPerform, EventType.DragExited }) target.SendEvent(new Event { type = type, mousePosition = here });
                    Fresh();
                    return DragAndDrop.visualMode + " " + many.Length;
                }
                UnityEngine.Object thing = a[1].StartsWith("Assets/") ? (AssetDatabase.LoadAllAssetsAtPath(a[1]).FirstOrDefault(x => x is Sprite) ?? AssetDatabase.LoadMainAssetAtPath(a[1])) : Resources.FindObjectsOfTypeAll<GameObject>().FirstOrDefault(g => g.name == a[1] && g.scene.IsValid());
                if (thing == null) return "error no " + a[1];
                if (thing is GameObject made && made.scene.IsValid() && a[2] == "Project")
                {
                    // From the scene into a folder: this makes a prefab, and keeps the connection.
                    var folder = typeof(ProjectWindowUtil).GetMethod("GetActiveFolderPath", All).Invoke(null, null);
                    PrefabUtility.SaveAsPrefabAssetAndConnect(made, folder + "/" + made.name + ".prefab", InteractionMode.UserAction);
                    Fresh();
                    return "Copy " + folder;
                }
                var w = Window(a[2]); var spot = new Vector2(float.Parse(a[3], System.Globalization.CultureInfo.InvariantCulture), float.Parse(a[4], System.Globalization.CultureInfo.InvariantCulture)) - w.position.position;
                DragAndDrop.PrepareStartDrag(); DragAndDrop.objectReferences = new[] { a[1].StartsWith("Assets/") && thing is Sprite && w is SceneView ? AssetDatabase.LoadMainAssetAtPath(a[1]) : thing };
                DragAndDrop.paths = a[1].StartsWith("Assets/") ? new[] { a[1] } : new string[0];
                var last = a.Length > 5 ? a[5] : "drop";
                var view = typeof(EditorWindow).GetField("m_Parent", All).GetValue(w); var send = view.GetType().GetMethods(All).First(m => m.Name == "SendEvent" && m.GetParameters().Length == 1);
                var shift = new Vector2(0, 0);
                void Fire(EventType type) => w.SendEvent(new Event { type = type, mousePosition = spot + shift });
                Fire(EventType.DragUpdated); Fire(EventType.DragUpdated);
                if (last == "drop") { DragAndDrop.AcceptDrag(); Fire(EventType.DragPerform); Fire(EventType.DragExited); }
                Fresh();
                return DragAndDrop.visualMode + " " + Selection.activeObject;
            }
            // Keys for the running game: all that are down now.
            // The mouse in the running game: so many pixels in each picture, with the right button
            case "mouse":
            {
                mouse = new Vector2(float.Parse(a[1], System.Globalization.CultureInfo.InvariantCulture), float.Parse(a[2], System.Globalization.CultureInfo.InvariantCulture));
                if (mouse == Vector2.zero) UnityEngine.InputSystem.InputSystem.QueueStateEvent(UnityEngine.InputSystem.Mouse.current, new UnityEngine.InputSystem.LowLevel.MouseState());
                return "ok";
            }
            // Where the Scene window looks: a place, two angles and the size
            case "eye":
            {
                var n = a.Skip(1).Select(x => float.Parse(x, System.Globalization.CultureInfo.InvariantCulture)).ToArray();
                var scene = (SceneView)Window("Scene");
                scene.LookAtDirect(new Vector3(n[0], n[1], n[2]), Quaternion.Euler(n[3], n[4], 0), n[5]);
                scene.Repaint();
                return "ok";
            }
            case "hold":
            {
                var keys = a.Skip(1).Where(k => k != "").Select(k => (UnityEngine.InputSystem.Key)Enum.Parse(typeof(UnityEngine.InputSystem.Key), k)).ToArray();
                UnityEngine.InputSystem.InputSystem.QueueStateEvent(UnityEngine.InputSystem.Keyboard.current, new UnityEngine.InputSystem.LowLevel.KeyboardState(keys));
                return "ok " + keys.Length;
            }
            case "open": return Input.Bar((IntPtr)long.Parse(a[1]), a[2]);
            case "menu": return EditorApplication.ExecuteMenuItem(a[1]).ToString();
            // Unity's own marker finds a text in a window that it draws itself.
            case "find":
            {
                var mode = a.Length > 3 ? (HighlightSearchMode)Enum.Parse(typeof(HighlightSearchMode), a[3]) : HighlightSearchMode.Auto;
                // A text that is not there must not write into the Console.
                Debug.unityLogger.logEnabled = false;
                var ok = Highlighter.Highlight(a[1], a[2], mode);
                Debug.unityLogger.logEnabled = true;
                var r = Highlighter.activeRect; var visible = Highlighter.activeVisible;
                Highlighter.Stop();
                // Lists are made with UI Toolkit, and that marker does not know them.
                if (!ok && Window(a[1])?.rootVisualElement?.panel?.visualTree is { } root)
                {
                    var words = root.Query<TextElement>().Where(e => e.text == a[2] && e.worldBound.width > 0).First();
                    if (words != null)
                    {
                        var at = words.worldBound; var line = words.parent.worldBound;
                        return "True\tTrue\t" + Box(new Rect(Window(a[1]).position.position + new Vector2(at.x, at.y), new Vector2(Mathf.Max(at.width, line.width), at.height)));
                    }
                }
                return ok + "\t" + visible + "\t" + Box(r);
            }
            // Every named or written part of the windows that use UI Toolkit.
            case "tree":
            {
                var w = Window(a[1]); var s = new StringBuilder();
                void Walk(VisualElement e, int d)
                {
                    var text = e is TextElement t ? t.text : "";
                    if (e.name != "" && e.name != null || text != "") s.Append(d).Append('\t').Append(e.GetType().Name).Append('\t').Append(e.name).Append('\t').Append(text?.Replace("\n", " ")).Append('\t').Append(Box(e.worldBound)).Append('\n');
                    foreach (var c in e.hierarchy.Children()) Walk(c, d + 1);
                }
                Walk(w.rootVisualElement.panel.visualTree, 0);
                return s.ToString();
            }
            // Reads or calls a member: Type.member.member, then the values for the last one.
            case "call":
            {
                Type type = null; object it = null; var rest = a[1].Split('.').ToList(); var name = "";
                while (type == null && rest.Count > 0) { name = name == "" ? rest[0] : name + "." + rest[0]; rest.RemoveAt(0); type = AppDomain.CurrentDomain.GetAssemblies().Select(x => x.GetType(name)).FirstOrDefault(x => x != null); }
                for (var i = 0; i < rest.Count; i++)
                {
                    var t = it?.GetType() ?? type; var last = i == rest.Count - 1; var given = last ? a.Skip(2).ToArray() : new string[0];
                    MemberInfo Get() { for (var u = t; u != null; u = u.BaseType) { var found = u.GetMember(rest[i], All | BindingFlags.DeclaredOnly).FirstOrDefault(m => m is not MethodInfo n || n.GetParameters().Length == given.Length); if (found != null) return found; } return null; }
                    var member = Get();
                    object To(string v, Type w) => w.IsEnum ? Enum.Parse(w, v) : w == typeof(object) ? v : Convert.ChangeType(v, w, System.Globalization.CultureInfo.InvariantCulture);
                    if (member is MethodInfo m1) it = m1.Invoke(it, m1.GetParameters().Select((p, k) => To(given[k], p.ParameterType)).ToArray());
                    else if (member is PropertyInfo p1) { if (given.Length > 0) p1.SetValue(it, To(given[0], p1.PropertyType)); else it = p1.GetValue(it); }
                    else if (member is FieldInfo f1) { if (given.Length > 0) f1.SetValue(it, To(given[0], f1.FieldType)); else it = f1.GetValue(it); }
                    else return "no " + rest[i];
                }
                return it?.ToString() ?? "null";
            }
        }
        return "unknown";
    }
}

/** Mouse and keys as messages to the windows of this Unity, so the real mouse stays free.
 *  It runs beside the main thread, which waits while a menu is open. */
static class Input
{
    struct R { public int L, T, X, B; }
    struct P { public int X, Y; }
    delegate bool E(IntPtr h, IntPtr l);
    [System.Runtime.InteropServices.DllImport("user32.dll")] static extern bool EnumWindows(E e, IntPtr l);
    [System.Runtime.InteropServices.DllImport("user32.dll")] static extern bool EnumChildWindows(IntPtr h, E e, IntPtr l);
    [System.Runtime.InteropServices.DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr h, out uint p);
    [System.Runtime.InteropServices.DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr h);
    [System.Runtime.InteropServices.DllImport("user32.dll")] static extern bool GetWindowRect(IntPtr h, out R r);
    [System.Runtime.InteropServices.DllImport("user32.dll")] static extern bool ScreenToClient(IntPtr h, ref P p);
    [System.Runtime.InteropServices.DllImport("user32.dll")] static extern bool PostMessage(IntPtr h, uint m, IntPtr w, IntPtr l);
    [System.Runtime.InteropServices.DllImport("user32.dll", CharSet = System.Runtime.InteropServices.CharSet.Unicode)] static extern int GetClassName(IntPtr h, StringBuilder s, int n);
    [System.Runtime.InteropServices.DllImport("user32.dll", CharSet = System.Runtime.InteropServices.CharSet.Unicode)] static extern int GetWindowText(IntPtr h, StringBuilder s, int n);
    static readonly uint own = (uint)System.Diagnostics.Process.GetCurrentProcess().Id;
    static List<IntPtr> Tops()
    {
        var list = new List<IntPtr>();
        EnumWindows((h, l) => { GetWindowThreadProcessId(h, out var p); if (p == own && IsWindowVisible(h)) list.Add(h); return true; }, IntPtr.Zero);
        return list;
    }
    static string Name(IntPtr h) { var s = new StringBuilder(200); GetClassName(h, s, 200); var t = new StringBuilder(300); GetWindowText(h, t, 300); return s + "\t" + t; }
    static bool Has(IntPtr h, int x, int y) { GetWindowRect(h, out var r); return x >= r.L && x < r.X && y >= r.T && y < r.B; }
    static IntPtr At(int x, int y)
    {
        var top = Tops().FirstOrDefault(h => Has(h, x, y));
        var found = top; var size = long.MaxValue;
        EnumChildWindows(top, (h, l) => { if (IsWindowVisible(h) && Has(h, x, y)) { GetWindowRect(h, out var r); var area = (long)(r.X - r.L) * (r.B - r.T); if (area < size) { size = area; found = h; } } return true; }, IntPtr.Zero);
        return found;
    }
    static void Post(IntPtr h, uint message, int keys, int x, int y)
    {
        var p = new P { X = x, Y = y };
        ScreenToClient(h, ref p);
        PostMessage(h, message, (IntPtr)keys, (IntPtr)((p.Y << 16) | (p.X & 0xffff)));
    }
    [System.Runtime.InteropServices.DllImport("user32.dll")] static extern IntPtr SendMessageTimeout(IntPtr h, uint m, IntPtr w, IntPtr l, uint f, uint t, out IntPtr r);
    [System.Runtime.InteropServices.DllImport("user32.dll")] static extern int GetMenuItemCount(IntPtr m);
    [System.Runtime.InteropServices.DllImport("user32.dll", CharSet = System.Runtime.InteropServices.CharSet.Unicode)] static extern int GetMenuString(IntPtr m, uint i, StringBuilder s, int n, uint f);
    [System.Runtime.InteropServices.DllImport("user32.dll")] static extern bool GetMenuItemRect(IntPtr h, IntPtr m, uint i, out R r);
    [System.Runtime.InteropServices.DllImport("user32.dll")] static extern IntPtr GetMenu(IntPtr h);
    [System.Runtime.InteropServices.DllImport("user32.dll")] static extern IntPtr GetForegroundWindow();
    [System.Runtime.InteropServices.DllImport("user32.dll")] static extern bool PrintWindow(IntPtr h, IntPtr dc, uint f);
    [System.Runtime.InteropServices.DllImport("user32.dll")] static extern IntPtr GetDC(IntPtr h);
    [System.Runtime.InteropServices.DllImport("user32.dll")] static extern int ReleaseDC(IntPtr h, IntPtr dc);
    [System.Runtime.InteropServices.DllImport("gdi32.dll")] static extern IntPtr CreateCompatibleDC(IntPtr dc);
    [System.Runtime.InteropServices.DllImport("gdi32.dll")] static extern IntPtr CreateCompatibleBitmap(IntPtr dc, int w, int h);
    [System.Runtime.InteropServices.DllImport("gdi32.dll")] static extern IntPtr SelectObject(IntPtr dc, IntPtr o);
    [System.Runtime.InteropServices.DllImport("gdi32.dll")] static extern bool DeleteObject(IntPtr o);
    [System.Runtime.InteropServices.DllImport("gdi32.dll")] static extern bool DeleteDC(IntPtr o);
    [System.Runtime.InteropServices.DllImport("gdi32.dll")] static extern int GetDIBits(IntPtr dc, IntPtr b, uint a, uint n, byte[] to, byte[] info, uint use);
    /** Keeps a picture of one window, also when others lie on top. */
    static void Snap(IntPtr h, string file)
    {
        GetWindowRect(h, out var r); int w = r.X - r.L, t = r.B - r.T;
        var screen = GetDC(IntPtr.Zero); var dc = CreateCompatibleDC(screen); var map = CreateCompatibleBitmap(screen, w, t); var old = SelectObject(dc, map);
        PrintWindow(h, dc, 2);
        SelectObject(dc, old);
        var info = new byte[40]; void Put(byte[] to, int at, int v) => BitConverter.GetBytes(v).CopyTo(to, at);
        Put(info, 0, 40); Put(info, 4, w); Put(info, 8, -t); info[12] = 1; info[14] = 32;
        var bits = new byte[w * t * 4]; GetDIBits(dc, map, 0, (uint)t, bits, info, 0);
        DeleteObject(map); DeleteDC(dc); ReleaseDC(IntPtr.Zero, screen);
        for (var i = 3; i < bits.Length; i += 4) bits[i] = 255;
        var head = new byte[14]; head[0] = 66; head[1] = 77; Put(head, 2, 54 + bits.Length); Put(head, 10, 54);
        using var stream = File.Create(file); stream.Write(head, 0, 14); stream.Write(info, 0, 40); stream.Write(bits, 0, bits.Length);
    }
    static IntPtr Send(IntPtr h, uint m, int w) { SendMessageTimeout(h, m, (IntPtr)w, IntPtr.Zero, 2, 1500, out var result); return result; }
    static bool Menu(IntPtr h) { var s = new StringBuilder(50); GetClassName(h, s, 50); return s.ToString() == "#32768"; }
    static int Entry(IntPtr menu, string name)
    {
        for (var i = 0; i < GetMenuItemCount(menu); i++) { var s = new StringBuilder(300); GetMenuString(menu, (uint)i, s, 300, 0x400); if (s.ToString().Split('\t')[0].Replace("&", "").TrimEnd('.') == name.TrimEnd('.')) return i; }
        return -1;
    }
    static IntPtr other;
    static int times;
    public static volatile bool pause;
    /** Somebody is working at this computer. When Unity comes to the front, it goes back at once. */
    public static void StayBehind()
    {
        var front = GetForegroundWindow();
        if (front == IntPtr.Zero || pause) return;
        GetWindowThreadProcessId(front, out var p);
        if (p != own) other = front;
        else if (other != IntPtr.Zero && !Menu(front)) { SetForegroundWindow(other); times++; }
    }
    static T Until<T>(Func<T> check) where T : class { for (var i = 0; i < 100; i++) { if (check() is { } found) return found; Thread.Sleep(10); } return null; }
    [System.Runtime.InteropServices.DllImport("user32.dll")] static extern bool SetForegroundWindow(IntPtr h);
    [System.Runtime.InteropServices.DllImport("user32.dll")] static extern bool SetWindowPos(IntPtr h, IntPtr a, int x, int y, int w, int t, uint f);
    static IntPtr held;
    [System.Runtime.InteropServices.DllImport("user32.dll")] static extern IntPtr GetSubMenu(IntPtr m, int i);
    [System.Runtime.InteropServices.DllImport("user32.dll")] static extern bool TrackPopupMenuEx(IntPtr m, uint f, int x, int y, IntPtr h, IntPtr p);
    /** Opens the real menu below its name. Runs in the main thread, and ends with the menu. */
    public static string Bar(IntPtr h, string name)
    {
        var menu = GetMenu(h); var at = Entry(menu, name); GetMenuItemRect(h, menu, (uint)at, out var r);
        return TrackPopupMenuEx(GetSubMenu(menu, at), 0x40, r.L, r.B, h, IntPtr.Zero).ToString();
    }
    static void Open(IntPtr h)
    {
        PostMessage(h, 0x100, (IntPtr)0x27, (IntPtr)0x014D0001);
    }
    /** Closes all menus. Esc is not enough for them in the background. */
    static void Close(int times)
    {
        for (var i = 0; i < 20 && Tops().Any(Menu); i++) { foreach (var h in Tops().Where(x => !Menu(x))) Send(h, 0x1F, 0); Thread.Sleep(25); }
    }
    public static string Answer(string[] a)
    {
        int N(int i) => int.Parse(a[i]);
        switch (a[0])
        {
            case "wins":
                return string.Join("\n", Tops().SelectMany(h =>
                {
                    var list = new List<string>(); GetWindowRect(h, out var r);
                    list.Add($"{h}\t{r.L}\t{r.T}\t{r.X - r.L}\t{r.B - r.T}\t{Name(h)}");
                    if (a.Length > 1) EnumChildWindows(h, (c, l) => { GetWindowRect(c, out var q); list.Add($"  {c}\t{q.L}\t{q.T}\t{q.X - q.L}\t{q.B - q.T}\t{Name(c)}\t{IsWindowVisible(c)}"); return true; }, IntPtr.Zero);
                    return list;
                }));
            case "front" when a.Length > 1: return SetForegroundWindow((IntPtr)long.Parse(a[1])).ToString();
            case "front": return GetForegroundWindow() + "\t" + Name(GetForegroundWindow());
            // Behind the windows of all other programs, without taking the keyboard
            case "behind": return times.ToString();
            case "sink": return SetWindowPos((IntPtr)long.Parse(a[1]), (IntPtr)1, 0, 0, 0, 0, 0x13).ToString();
            // The part of the main window that shows a panel, for example ProjectBrowser
            case "view":
            {
                var found = IntPtr.Zero;
                foreach (var top in Tops()) EnumChildWindows(top, (c, l) => { if (Name(c).EndsWith(a[1])) found = c; return true; }, IntPtr.Zero);
                return found.ToString();
            }
            case "close": Close(0); return Tops().Count(Menu).ToString();
            case "items": return string.Join("\n", Tops().Where(Menu).Select(h => { var m = Send(h, 0x1E1, 0); return h + " " + m + " " + GetMenuItemCount(m); }));
            case "snap": Snap((IntPtr)long.Parse(a[1]), a[2]); return "ok";
            // Walks through an open menu: pick, folder for pictures or "-", go or stay, names …
            case "pick":
            {
                var known = new List<IntPtr>(); var o = new List<string>();
                for (var i = 3; i < a.Length; i++)
                {
                    var box = Until(() => Tops().Where(Menu).Where(h => !known.Contains(h) && GetMenuItemCount(Send(h, 0x1E1, 0)) > 0).Select(h => (object)h).FirstOrDefault());
                    if (box == null) return "error no menu for " + a[i];
                    var h = (IntPtr)box; known.Add(h);
                    var menu = Send(h, 0x1E1, 0); var at = Entry(menu, a[i]);
                    if (at < 0) { Close(known.Count); return "error no entry " + a[i] + " in " + string.Join(", ", Enumerable.Range(0, Math.Max(0, GetMenuItemCount(menu))).Select(n => { var s = new StringBuilder(300); GetMenuString(menu, (uint)n, s, 300, 0x400); return s.ToString(); })); }
                    Send(h, 0x1E5, at); Thread.Sleep(60);
                    GetWindowRect(h, out var w); GetMenuItemRect(IntPtr.Zero, menu, (uint)at, out var q);
                    var file = a[1] + "-" + (i - 3) + ".bmp"; if (a[1] != "-") Snap(h, file);
                    o.Add($"{file}\t{w.L}\t{w.T}\t{w.X - w.L}\t{w.B - w.T}\t{q.L}\t{q.T}\t{q.X - q.L}\t{q.B - q.T}");
                    if (i < a.Length - 1) Open(h);
                    else if (a[2] == "go") PostMessage(h, 0x100, (IntPtr)13, (IntPtr)1);
                    else Close(known.Count);
                }
                return string.Join("\n", o);
            }
            // The place of a name in the menu bar.
            case "bar":
            {
                var h = (IntPtr)long.Parse(a[1]); var menu = GetMenu(h); var at = Entry(menu, a[2]); GetMenuItemRect(h, menu, (uint)at, out var r);
                return $"{r.L}\t{r.T}\t{r.X - r.L}\t{r.B - r.T}";
            }
            case "move": { var h = held != IntPtr.Zero ? held : At(N(1), N(2)); Post(h, 0x200, held != IntPtr.Zero ? 1 : 0, N(1), N(2)); return "ok " + h; }
            case "down": { held = At(N(1), N(2)); Post(held, 0x201, 1, N(1), N(2)); return "ok " + held; }
            case "up": { Post(held, 0x202, 0, N(1), N(2)); held = IntPtr.Zero; return "ok"; }
            case "right": { var h = At(N(1), N(2)); Post(h, 0x204, 2, N(1), N(2)); Thread.Sleep(50); Post(h, 0x205, 0, N(1), N(2)); return "ok " + h; }
            case "key": { var h = (IntPtr)long.Parse(a[1]); PostMessage(h, 0x100, (IntPtr)N(2), (IntPtr)(1 | (N(3) << 16))); Thread.Sleep(40); PostMessage(h, 0x101, (IntPtr)N(2), (IntPtr)unchecked((int)(0xC0000001u | ((uint)N(3) << 16)))); return "ok"; }
            case "char": { var h = (IntPtr)long.Parse(a[1]); foreach (var c in a[2]) { PostMessage(h, 0x102, (IntPtr)c, (IntPtr)1); Thread.Sleep(30); } return "ok"; }
        }
        return null;
    }
}
