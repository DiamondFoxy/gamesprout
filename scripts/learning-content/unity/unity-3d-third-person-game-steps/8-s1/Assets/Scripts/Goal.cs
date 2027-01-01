using TMPro;
using UnityEngine;

public class Goal : MonoBehaviour
{
    public TMP_Text message;
    float time;
    bool won;

    void Update()
    {
        if (won) return;
        time += Time.deltaTime;
        message.text = $"{time:0.0}";
    }

    void OnTriggerEnter(Collider other)
    {
        if (won || !Score.Instance.Complete) return;
        if (!other.TryGetComponent(out BoltLife _)) return;
        won = true;
        message.text = $"You made it in {time:0.0} seconds!";
    }
}
