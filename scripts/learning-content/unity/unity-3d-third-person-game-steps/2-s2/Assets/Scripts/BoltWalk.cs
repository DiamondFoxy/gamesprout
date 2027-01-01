using UnityEngine;
using UnityEngine.InputSystem;

public class BoltWalk : MonoBehaviour
{
    public float speed = 5;
    public float turn = 720; // Degrees in a second
    CharacterController body;
    InputAction move;
    float fall; // The speed up and down

    void Awake()
    {
        body = GetComponent<CharacterController>();
        move = InputSystem.actions.FindAction("Move");
    }

    void Update()
    {
        Vector2 keys = move.ReadValue<Vector2>();
        Vector3 way = new(keys.x, 0, keys.y);

        if (way != Vector3.zero)
            transform.rotation = Quaternion.RotateTowards(
                transform.rotation, Quaternion.LookRotation(way), turn * Time.deltaTime);

        fall += Physics.gravity.y * Time.deltaTime;
        if (body.isGrounded && fall < 0) fall = -2;
        body.Move((way * speed + Vector3.up * fall) * Time.deltaTime);
    }
}
