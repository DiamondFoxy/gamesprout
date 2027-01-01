using UnityEngine;
using UnityEngine.InputSystem;

public class OrbitCamera : MonoBehaviour
{
    public Transform target;
    public float distance = 6;
    public float speed = 0.15f;
    float side, up = 20;

    void LateUpdate()
    {
        if (Mouse.current.rightButton.isPressed)
        {
            Vector2 mouse = Mouse.current.delta.ReadValue();
            side += mouse.x * speed;
            up = Mathf.Clamp(up - mouse.y * speed, -10, 70);
        }

        Quaternion turn = Quaternion.Euler(up, side, 0);
        Vector3 middle = target.position + Vector3.up * 1.2f;
        transform.position = middle + turn * Vector3.back * distance;
        transform.rotation = turn;
    }
}
