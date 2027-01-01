using UnityEngine;

// It moves first, so Bolt already knows the step.
[DefaultExecutionOrder(-10)]
public class MovingPlatform : MonoBehaviour
{
    public Vector3 way = new(0, 0, 9);
    public float seconds = 4;
    Vector3 start;

    public Vector3 Step { get; private set; }

    void Start() => start = transform.position;

    void Update()
    {
        Vector3 before = transform.position;
        float part = Mathf.PingPong(Time.time / seconds, 1);
        transform.position = start + way * Mathf.SmoothStep(0, 1, part);
        Step = transform.position - before;
    }
}
