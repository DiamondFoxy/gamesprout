using UnityEngine;

public class Battery : MonoBehaviour
{
    void OnTriggerEnter2D(Collider2D other)
    {
        if (!other.CompareTag("Player")) return;
        BatteryCounter.Instance.Add();
        Destroy(gameObject);
    }
}
