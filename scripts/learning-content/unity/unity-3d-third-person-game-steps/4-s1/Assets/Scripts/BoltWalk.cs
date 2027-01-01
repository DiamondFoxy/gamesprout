using UnityEngine;
using UnityEngine.InputSystem;

public class BoltWalk : MonoBehaviour
{
    public Transform view;
    public float speed = 5;
    public float jump = 8;
    public float turn = 720; // Degrees in a second
    CharacterController body;
    InputAction move, leap;
    float fall; // The speed up and down

    void Awake()
    {
        body = GetComponent<CharacterController>();
        move = InputSystem.actions.FindAction("Move");
        leap = InputSystem.actions.FindAction("Jump");
    }

    void Update()
    {
        Vector2 keys = move.ReadValue<Vector2>();
        // Forward is where the camera looks.
        Vector3 way = Quaternion.Euler(0, view.eulerAngles.y, 0) * new Vector3(keys.x, 0, keys.y);

        if (way != Vector3.zero)
            transform.rotation = Quaternion.RotateTowards(
                transform.rotation, Quaternion.LookRotation(way), turn * Time.deltaTime);

        fall += Physics.gravity.y * Time.deltaTime;
        if (body.isGrounded && fall < 0) fall = -2;
        if (leap.WasPressedThisFrame() && body.isGrounded) fall = jump;
        body.Move((way * speed + Vector3.up * fall) * Time.deltaTime);
    }
}
