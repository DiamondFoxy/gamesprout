using UnityEngine;

public class BoltSteps : MonoBehaviour
{
    public ParticleSystem dust;
    CharacterController body;
    Transform legL, legR, armL, armR;
    float way, airTime;

    void Awake()
    {
        body = GetComponentInParent<CharacterController>();
        legL = transform.Find("LegL");
        legR = transform.Find("LegR");
        armL = transform.Find("Body/ArmL");
        armR = transform.Find("Body/ArmR");
    }

    void Update()
    {
        Vector3 speed = body.velocity;
        speed.y = 0;
        // The legs follow the way on the floor, and not the clock.
        way += speed.magnitude * Time.deltaTime;
        float swing = Mathf.Sin(way * 4) * 8 * speed.magnitude;
        if (!body.isGrounded) swing = 35;

        // Dust only after a real jump, and not after each small bump
        if (body.isGrounded && airTime > 0.3f) dust.Emit(16);
        airTime = body.isGrounded ? 0 : airTime + Time.deltaTime;

        legL.localEulerAngles = new Vector3(swing, 0, 0);
        legR.localEulerAngles = new Vector3(-swing, 0, 0);
        armL.localEulerAngles = new Vector3(-swing, 0, 0);
        armR.localEulerAngles = new Vector3(swing, 0, 0);
    }
}
