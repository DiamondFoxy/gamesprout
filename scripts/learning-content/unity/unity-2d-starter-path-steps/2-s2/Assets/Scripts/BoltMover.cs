using UnityEngine;
using UnityEngine.InputSystem;

public class BoltMover : MonoBehaviour
{
    public float speed = 5;
    public float jump = 9;
    Rigidbody2D body;
    InputAction move;
    InputAction leap;
    // Only what is below Bolt is a floor. A wall is none.
    ContactFilter2D floor;

    void Awake()
    {
        body = GetComponent<Rigidbody2D>();
        move = InputSystem.actions.FindAction("Move");
        leap = InputSystem.actions.FindAction("Jump");
        floor.SetNormalAngle(45, 135);
    }

    void Update()
    {
        if (leap.WasPressedThisFrame() && body.IsTouching(floor))
            body.linearVelocityY = jump;
    }

    void FixedUpdate()
    {
        float side = move.ReadValue<Vector2>().x;
        body.linearVelocityX = side * speed;
    }
}
