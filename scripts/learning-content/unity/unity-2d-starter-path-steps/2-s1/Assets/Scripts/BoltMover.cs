using UnityEngine;
using UnityEngine.InputSystem;

public class BoltMover : MonoBehaviour
{
    public float speed = 5;
    Rigidbody2D body;
    InputAction move;

    void Awake()
    {
        body = GetComponent<Rigidbody2D>();
        move = InputSystem.actions.FindAction("Move");
    }

    void FixedUpdate()
    {
        float side = move.ReadValue<Vector2>().x;
        body.linearVelocityX = side * speed;
    }
}
