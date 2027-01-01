using UnityEngine;

public class Checkpoint : MonoBehaviour
{
    void OnTriggerEnter(Collider other)
    {
        if (other.TryGetComponent(out BoltLife life))
            life.Remember(transform.position + Vector3.up);
    }
}
