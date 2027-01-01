using UnityEngine;

public class Battery : MonoBehaviour
{
    void Update() => transform.Rotate(0, 120 * Time.deltaTime, 0);

    void OnTriggerEnter(Collider other)
    {
        if (!other.TryGetComponent(out BoltLife _)) return;
        Score.Instance.Add();
        Destroy(gameObject);
    }
}
