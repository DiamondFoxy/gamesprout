using UnityEngine;

public class BoltLife : MonoBehaviour
{
    CharacterController body;
    Vector3 start;

    void Awake()
    {
        body = GetComponent<CharacterController>();
        start = transform.position;
    }

    public void Remember(Vector3 place) => start = place;

    public void Return()
    {
        // The controller holds its place, so it is switched off for a moment.
        body.enabled = false;
        transform.position = start;
        body.enabled = true;
    }

    void Update()
    {
        if (transform.position.y < -10) Return();
    }
}
