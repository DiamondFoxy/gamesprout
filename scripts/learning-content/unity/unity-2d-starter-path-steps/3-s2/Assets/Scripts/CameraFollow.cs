using UnityEngine;

public class CameraFollow : MonoBehaviour
{
    public Transform target;
    public float time = 0.25f;
    Vector3 speed;

    // LateUpdate runs after everybody has moved.
    void LateUpdate()
    {
        Vector3 goal = new(Mathf.Max(0, target.position.x), 0, -10);
        transform.position = Vector3.SmoothDamp(transform.position, goal, ref speed, time);
    }
}
