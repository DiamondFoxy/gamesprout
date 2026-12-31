using UnityEngine;

public class Battery : MonoBehaviour
{
    public ParticleSystem sparks;

    void OnTriggerEnter2D(Collider2D other)
    {
        if (!other.CompareTag("Player")) return;
        BatteryCounter.Instance.Add();
        Instantiate(sparks, transform.position, sparks.transform.rotation).Emit(14);
        Destroy(gameObject);
    }
}
