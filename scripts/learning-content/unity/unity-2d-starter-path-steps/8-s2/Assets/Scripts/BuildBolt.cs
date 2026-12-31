#if UNITY_EDITOR
using UnityEditor;
using UnityEngine;

public static class BuildBolt
{
    [MenuItem("Bolt/Build for Windows")]
    static void Build()
    {
        var report = BuildPipeline.BuildPlayer(
            EditorBuildSettings.scenes,
            "Builds/Bolt.exe",
            BuildTarget.StandaloneWindows64,
            BuildOptions.None
        );
        Debug.Log("Build: " + report.summary.result);
    }
}
#endif
