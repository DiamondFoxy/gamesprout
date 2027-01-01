using UnityEngine;
using UnityEngine.AI;

public class Guard : MonoBehaviour
{
    public Transform prey;
    public float sight = 6;
    NavMeshAgent feet;
    Vector3 home;

    void Awake()
    {
        feet = GetComponent<NavMeshAgent>();
        home = transform.position;
    }

    void Update()
    {
        bool near = Vector3.Distance(transform.position, prey.position) < sight;
        feet.SetDestination(near ? prey.position : home);
    }

    void OnTriggerEnter(Collider other)
    {
        if (other.TryGetComponent(out BoltLife life)) life.Return();
    }
}
