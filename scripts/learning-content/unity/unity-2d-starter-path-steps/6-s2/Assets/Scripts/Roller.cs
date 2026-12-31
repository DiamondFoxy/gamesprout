using UnityEngine;

public class Roller : MonoBehaviour
{
    public float way = 2;
    public float speed = 2;
    Vector3 start;

    void Start() => start = transform.position;

    void Update()
    {
        float before = transform.position.x;
        // There and back again, between -way and way
        float side = Mathf.PingPong(Time.time * speed, way * 2) - way;
        transform.position = start + Vector3.right * side;
        transform.Rotate(0, 0, (before - transform.position.x) * 115);
    }

    void OnTriggerStay2D(Collider2D other)
    {
        if (other.CompareTag("Player")) other.GetComponent<BoltLife>().Hurt();
    }
}
