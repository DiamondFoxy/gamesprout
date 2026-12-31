using UnityEngine;

public class BoltLook : MonoBehaviour
{
    public Sprite[] idle;
    public Sprite[] run;
    public Sprite[] air; // Up, and down
    SpriteRenderer look;
    Rigidbody2D body;

    void Awake()
    {
        look = GetComponent<SpriteRenderer>();
        body = GetComponent<Rigidbody2D>();
    }

    void Update()
    {
        bool runs = Mathf.Abs(body.linearVelocityX) > 0.1f;
        Sprite[] book = runs ? run : idle;
        float speed = runs ? 12 : 5; // Pictures in a second
        look.sprite = book[(int)(Time.time * speed) % book.Length];

        // In the air there are only two pictures.
        if (Mathf.Abs(body.linearVelocityY) > 0.5f)
            look.sprite = air[body.linearVelocityY > 0 ? 0 : 1];
        // Bolt looks to the side where it goes, and keeps looking there.
        if (runs) look.flipX = body.linearVelocityX < 0;
    }
}
