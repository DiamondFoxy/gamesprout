// Makes the models of the course Unity 3D Third-Person Game from simple shapes. It ran once in
// Unity, in the folder Assets/Editor of the start project:
//   Unity -batchmode -quit -projectPath <project> -executeMethod IslandModels.Make
using System.IO;
using UnityEditor;
using UnityEngine;

public static class IslandModels
{
    static Material Color(string name, string hex, float glow = 0, float smooth = 0.25f)
    {
        var path = $"Assets/Materials/{name}.mat";
        var made = AssetDatabase.LoadAssetAtPath<Material>(path);
        if (made) return made;
        ColorUtility.TryParseHtmlString("#" + hex, out var color);
        made = new Material(Shader.Find("Universal Render Pipeline/Lit"));
        made.SetColor("_BaseColor", color);
        made.SetFloat("_Smoothness", smooth);
        if (glow > 0)
        {
            made.EnableKeyword("_EMISSION");
            made.globalIlluminationFlags = MaterialGlobalIlluminationFlags.None;
            made.SetColor("_EmissionColor", color * glow);
        }
        AssetDatabase.CreateAsset(made, path);
        return made;
    }
    static Transform Empty(string name, Transform parent, float x, float y, float z)
    {
        var made = new GameObject(name).transform;
        made.SetParent(parent, false);
        made.localPosition = new Vector3(x, y, z);
        return made;
    }
    static Transform Shape(PrimitiveType type, string name, Transform parent, Vector3 at, Vector3 size, Material material, Vector3 turn = default)
    {
        var made = GameObject.CreatePrimitive(type);
        Object.DestroyImmediate(made.GetComponent<Collider>());
        made.name = name;
        made.transform.SetParent(parent, false);
        made.transform.localPosition = at;
        made.transform.localScale = size;
        made.transform.localEulerAngles = turn;
        made.GetComponent<Renderer>().sharedMaterial = material;
        return made.transform;
    }
    static void Keep(Transform root)
    {
        PrefabUtility.SaveAsPrefabAsset(root.gameObject, $"Assets/Models/{root.name}.prefab");
        Object.DestroyImmediate(root.gameObject);
    }
    static Vector3 V(float x, float y, float z) => new(x, y, z);

    public static void Make()
    {
        foreach (var folder in new[] { "Materials", "Models" })
            if (!AssetDatabase.IsValidFolder("Assets/" + folder)) AssetDatabase.CreateFolder("Assets", folder);
        var shell = Color("Shell", "4FC3DC", 0, 0.5f);
        var dark = Color("Dark", "18213C", 0, 0.6f);
        var glow = Color("Glow", "FFD54A", 1.6f);
        var shoe = Color("Shoe", "FF9F43");
        var steel = Color("Steel", "8FA3C7", 0, 0.5f);
        Color("Grass", "6FBF5A", 0, 0.05f);
        Color("Stone", "9AA3B8", 0, 0.1f);
        var wood = Color("Wood", "8A5A3C", 0, 0.05f);
        var leaf = Color("Leaf", "3F9E57", 0, 0.05f);
        var red = Color("Red", "E4575F", 0, 0.4f);
        var green = Color("Power", "7BE07B", 0.7f);

        // Bolt: the origin is between the feet, and the face looks along Z.
        var bolt = new GameObject("BoltModel").transform;
        var body = Empty("Body", bolt, 0, 0.9f, 0);
        Shape(PrimitiveType.Sphere, "Shell", body, V(0, 0, 0), V(0.95f, 0.85f, 0.8f), shell);
        Shape(PrimitiveType.Sphere, "Face", body, V(0, 0.07f, 0.27f), V(0.72f, 0.42f, 0.32f), dark);
        foreach (var side in new[] { -1, 1 })
            Shape(PrimitiveType.Sphere, side < 0 ? "EyeL" : "EyeR", body, V(side * 0.15f, 0.08f, 0.4f), V(0.11f, 0.15f, 0.08f), glow);
        Shape(PrimitiveType.Cylinder, "Antenna", body, V(0, 0.5f, 0), V(0.04f, 0.12f, 0.04f), steel);
        Shape(PrimitiveType.Sphere, "Lamp", body, V(0, 0.65f, 0), V(0.13f, 0.13f, 0.13f), glow);
        foreach (var side in new[] { -1, 1 })
        {
            var arm = Empty(side < 0 ? "ArmL" : "ArmR", body, side * 0.47f, 0.02f, 0);
            Shape(PrimitiveType.Capsule, "Shape", arm, V(side * 0.05f, -0.16f, 0), V(0.12f, 0.17f, 0.12f), steel, V(0, 0, side * 14));
            var leg = Empty(side < 0 ? "LegL" : "LegR", bolt, side * 0.2f, 0.55f, 0);
            Shape(PrimitiveType.Cylinder, "Shape", leg, V(0, -0.22f, 0), V(0.11f, 0.2f, 0.11f), steel);
            Shape(PrimitiveType.Sphere, "Foot", leg, V(0, -0.46f, 0.05f), V(0.24f, 0.18f, 0.38f), shoe);
        }
        Keep(bolt);

        var battery = new GameObject("BatteryModel").transform;
        Shape(PrimitiveType.Cylinder, "Cell", battery, V(0, 0, 0), V(0.4f, 0.3f, 0.4f), green);
        Shape(PrimitiveType.Cylinder, "Top", battery, V(0, 0.34f, 0), V(0.18f, 0.05f, 0.18f), steel);
        Shape(PrimitiveType.Cylinder, "Band", battery, V(0, 0.2f, 0), V(0.42f, 0.03f, 0.42f), dark);
        Shape(PrimitiveType.Cylinder, "Band", battery, V(0, -0.2f, 0), V(0.42f, 0.03f, 0.42f), dark);
        Keep(battery);

        var guard = new GameObject("GuardModel").transform;
        Shape(PrimitiveType.Sphere, "Shell", guard, V(0, 0.7f, 0), V(1.1f, 1.0f, 1.1f), red);
        Shape(PrimitiveType.Sphere, "Eye", guard, V(0, 0.8f, 0.42f), V(0.5f, 0.34f, 0.3f), dark);
        Shape(PrimitiveType.Sphere, "Light", guard, V(0, 0.8f, 0.55f), V(0.2f, 0.16f, 0.1f), glow);
        Shape(PrimitiveType.Cylinder, "Ring", guard, V(0, 0.32f, 0), V(1.0f, 0.08f, 1.0f), steel);
        Keep(guard);

        var tree = new GameObject("Tree").transform;
        Shape(PrimitiveType.Cylinder, "Trunk", tree, V(0, 0.7f, 0), V(0.3f, 0.7f, 0.3f), wood);
        Shape(PrimitiveType.Sphere, "Crown", tree, V(0, 1.9f, 0), V(1.7f, 1.5f, 1.7f), leaf);
        Shape(PrimitiveType.Sphere, "Crown", tree, V(0.35f, 2.5f, 0.1f), V(1.1f, 1.0f, 1.1f), leaf);
        Keep(tree);

        var flag = new GameObject("FlagModel").transform;
        Shape(PrimitiveType.Cylinder, "Foot", flag, V(0, 0.06f, 0), V(0.9f, 0.06f, 0.9f), steel);
        Shape(PrimitiveType.Cylinder, "Pole", flag, V(0, 1.2f, 0), V(0.08f, 1.2f, 0.08f), steel);
        Shape(PrimitiveType.Cube, "Cloth", flag, V(0.45f, 2.05f, 0), V(0.85f, 0.5f, 0.04f), shoe);
        Keep(flag);
        AssetDatabase.SaveAssets();
    }

    /** Pictures of all models, to look at them */
    public static void Photo()
    {
        UnityEditor.SceneManagement.EditorSceneManager.OpenScene("Assets/Scenes/SampleScene.unity");
        var x = -4f;
        foreach (var name in new[] { "BoltModel", "BatteryModel", "GuardModel", "Tree", "FlagModel" })
        {
            var made = (GameObject)PrefabUtility.InstantiatePrefab(AssetDatabase.LoadAssetAtPath<GameObject>($"Assets/Models/{name}.prefab"));
            made.transform.position = new Vector3(x, name == "BatteryModel" ? 0.6f : 0, 0);
            made.transform.Rotate(0, 205, 0);
            x += 2;
        }
        var floor = GameObject.CreatePrimitive(PrimitiveType.Plane);
        floor.GetComponent<Renderer>().sharedMaterial = AssetDatabase.LoadAssetAtPath<Material>("Assets/Materials/Grass.mat");
        var camera = Camera.main;
        camera.transform.SetPositionAndRotation(new Vector3(0, 2.2f, -8), Quaternion.Euler(8, 0, 0));
        var target = new RenderTexture(1280, 600, 24);
        camera.targetTexture = target;
        camera.Render();
        RenderTexture.active = target;
        var picture = new Texture2D(1280, 600);
        picture.ReadPixels(new Rect(0, 0, 1280, 600), 0, 0);
        File.WriteAllBytes("models.png", picture.EncodeToPNG());
    }
}
