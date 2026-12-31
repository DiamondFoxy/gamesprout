using UnityEngine;

public class BoltLife : MonoBehaviour
{
    SpriteRenderer look;
    Rigidbody2D body;
    Vector3 start;
    float safeUntil;

    void Awake()
    {
        look = GetComponent<SpriteRenderer>();
        body = GetComponent<Rigidbody2D>();
        start = transform.position;
    }

    public void Hurt()
    {
        if (Time.time < safeUntil) return;
        safeUntil = Time.time + 1.5f;
        transform.position = start;
        body.linearVelocity = Vector2.zero;
    }

    void Update()
    {
        // Whoever falls out of the world comes back, too.
        if (transform.position.y < -8) Hurt();
        // Bolt blinks while nothing can hurt it.
        look.enabled = Time.time > safeUntil || (int)(Time.time * 12) % 2 == 0;
    }
}
