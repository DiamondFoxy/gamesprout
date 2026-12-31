using TMPro;
using UnityEngine;

public class BatteryCounter : MonoBehaviour
{
    public static BatteryCounter Instance { get; private set; }
    TMP_Text label;
    int count, all;

    public bool Complete => count == all;

    void Awake()
    {
        Instance = this;
        label = GetComponent<TMP_Text>();
        all = FindObjectsByType<Battery>(FindObjectsSortMode.None).Length;
        Show();
    }

    public void Add()
    {
        count++;
        Show();
    }

    void Show() => label.text = $"{count} / {all}";
}
