using UnityEngine;

public class BoltLook : MonoBehaviour
{
    public Sprite[] idle;
    public Sprite[] run;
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
    }
}
