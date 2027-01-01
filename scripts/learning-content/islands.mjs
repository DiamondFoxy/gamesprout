// The scripts of the course Unity 3D Third-Person Game, as they are at the end of each task.
// The videos write exactly these texts, and the written steps show parts of them.
function swap(text, ...pairs) {
  for (const [old, fresh] of pairs) {
    if (text.split(old).length !== 2) throw Error(`Not once: ${old}`);
    text = text.replace(old, () => fresh);
  }
  return text;
}

const walk1 = `using UnityEngine;
using UnityEngine.InputSystem;

public class BoltWalk : MonoBehaviour
{
    public float speed = 5;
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

        fall += Physics.gravity.y * Time.deltaTime;
        if (body.isGrounded && fall < 0) fall = -2;
        body.Move((way * speed + Vector3.up * fall) * Time.deltaTime);
    }
}
`;
const walk2 = swap(
  walk1,
  [
    "    public float speed = 5;\n",
    "    public float speed = 5;\n    public float turn = 720; // Degrees in a second\n",
  ],
  [
    "        Vector3 way = new(keys.x, 0, keys.y);\n",
    `        Vector3 way = new(keys.x, 0, keys.y);

        if (way != Vector3.zero)
            transform.rotation = Quaternion.RotateTowards(
                transform.rotation, Quaternion.LookRotation(way), turn * Time.deltaTime);
`,
  ],
);
const orbit1 = `using UnityEngine;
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
`;
const orbit2 = swap(orbit1, [
  "        transform.position = middle + turn * Vector3.back * distance;\n",
  `        Vector3 back = turn * Vector3.back;
        float free = distance;
        // A ball flies back from Bolt. Where it hits a wall, the camera stops.
        if (Physics.SphereCast(middle, 0.3f, back, out RaycastHit wall, distance))
            free = wall.distance;
        transform.position = middle + back * free;
`,
]);
const walk3 = swap(
  walk2,
  [
    "    public float speed = 5;\n",
    "    public Transform view;\n    public float speed = 5;\n",
  ],
  [
    "        Vector3 way = new(keys.x, 0, keys.y);\n",
    `        // Forward is where the camera looks.
        Vector3 way = Quaternion.Euler(0, view.eulerAngles.y, 0) * new Vector3(keys.x, 0, keys.y);
`,
  ],
);
const walk4 = swap(
  walk3,
  [
    "    public float speed = 5;\n",
    "    public float speed = 5;\n    public float jump = 8;\n",
  ],
  ["    InputAction move;\n", "    InputAction move, leap;\n"],
  [
    `        move = InputSystem.actions.FindAction("Move");
`,
    `        move = InputSystem.actions.FindAction("Move");
        leap = InputSystem.actions.FindAction("Jump");
`,
  ],
  [
    "        if (body.isGrounded && fall < 0) fall = -2;\n",
    `        if (body.isGrounded && fall < 0) fall = -2;
        if (leap.WasPressedThisFrame() && body.isGrounded) fall = jump;
`,
  ],
);
const walk5 = swap(
  walk4,
  [
    "    float fall; // The speed up and down\n",
    `    float fall; // The speed up and down
    float floorTime = -1, pressTime = -1;
`,
  ],
  [
    "        if (leap.WasPressedThisFrame() && body.isGrounded) fall = jump;\n",
    `        // A little too late, or a little too early? Both are fine.
        if (body.isGrounded) floorTime = Time.time;
        if (leap.WasPressedThisFrame()) pressTime = Time.time;
        if (Time.time - floorTime < 0.15f && Time.time - pressTime < 0.15f)
        {
            fall = jump;
            floorTime = pressTime = -1;
        }
`,
  ],
);
const platform = `using UnityEngine;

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
`;
const walk6 = swap(walk5, [
  "        body.Move((way * speed + Vector3.up * fall) * Time.deltaTime);\n",
  `        body.Move((way * speed + Vector3.up * fall) * Time.deltaTime);

        // Whoever stands on a platform goes along with it.
        if (Physics.Raycast(transform.position + Vector3.up * 0.2f, Vector3.down, out RaycastHit below, 0.6f)
            && below.collider.TryGetComponent(out MovingPlatform ride))
            body.Move(ride.Step);
`,
]);
const life = `using UnityEngine;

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
`;
const checkpoint = `using UnityEngine;

public class Checkpoint : MonoBehaviour
{
    void OnTriggerEnter(Collider other)
    {
        if (other.TryGetComponent(out BoltLife life))
            life.Remember(transform.position + Vector3.up);
    }
}
`;
const battery = `using UnityEngine;

public class Battery : MonoBehaviour
{
    void Update() => transform.Rotate(0, 120 * Time.deltaTime, 0);

    void OnTriggerEnter(Collider other)
    {
        if (!other.TryGetComponent(out BoltLife _)) return;
        Score.Instance.Add();
        Destroy(gameObject);
    }
}
`;
const score = `using TMPro;
using UnityEngine;

public class Score : MonoBehaviour
{
    public static Score Instance { get; private set; }
    TMP_Text label;
    int count, all;

    public bool Complete => count == all;

    void Awake()
    {
        Instance = this;
        label = GetComponent<TMP_Text>();
        all = FindObjectsByType<Battery>(FindObjectsSortMode.None).Length;
        Show();
    }

    public void Add()
    {
        count++;
        Show();
    }

    void Show() => label.text = $"{count} / {all}";
}
`;
const guard = `using UnityEngine;
using UnityEngine.AI;

public class Guard : MonoBehaviour
{
    public Transform prey;
    public float sight = 6;
    NavMeshAgent feet;
    Vector3 home;

    void Awake()
    {
        feet = GetComponent<NavMeshAgent>();
        home = transform.position;
    }

    void Update()
    {
        bool near = Vector3.Distance(transform.position, prey.position) < sight;
        feet.SetDestination(near ? prey.position : home);
    }

    void OnTriggerEnter(Collider other)
    {
        if (other.TryGetComponent(out BoltLife life)) life.Return();
    }
}
`;
const steps1 = `using UnityEngine;

public class BoltSteps : MonoBehaviour
{
    CharacterController body;
    Transform legL, legR, armL, armR;
    float way;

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

        legL.localEulerAngles = new Vector3(swing, 0, 0);
        legR.localEulerAngles = new Vector3(-swing, 0, 0);
        armL.localEulerAngles = new Vector3(-swing, 0, 0);
        armR.localEulerAngles = new Vector3(swing, 0, 0);
    }
}
`;
const steps2 = swap(
  steps1,
  [
    "    CharacterController body;\n",
    "    public ParticleSystem dust;\n    CharacterController body;\n",
  ],
  ["    float way;\n", "    float way, airTime;\n"],
  [
    "        if (!body.isGrounded) swing = 35;\n",
    `        if (!body.isGrounded) swing = 35;

        // Dust only after a real jump, and not after each small bump
        if (body.isGrounded && airTime > 0.3f) dust.Emit(16);
        airTime = body.isGrounded ? 0 : airTime + Time.deltaTime;
`,
  ],
);
const goal = `using TMPro;
using UnityEngine;

public class Goal : MonoBehaviour
{
    public TMP_Text message;
    float time;
    bool won;

    void Update()
    {
        if (won) return;
        time += Time.deltaTime;
        message.text = $"{time:0.0}";
    }

    void OnTriggerEnter(Collider other)
    {
        if (won || !Score.Instance.Complete) return;
        if (!other.TryGetComponent(out BoltLife _)) return;
        won = true;
        message.text = $"You made it in {time:0.0} seconds!";
    }
}
`;
const pause = `using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.SceneManagement;

public class Pause : MonoBehaviour
{
    public GameObject message;

    void Update()
    {
        if (Keyboard.current.pKey.wasPressedThisFrame) Stop(!message.activeSelf);

        if (message.activeSelf && Keyboard.current.rKey.wasPressedThisFrame)
        {
            Stop(false);
            SceneManager.LoadScene(0);
        }
    }

    void Stop(bool stop)
    {
        message.SetActive(stop);
        Time.timeScale = stop ? 0 : 1;
    }
}
`;

export const scripts = {
  "2-s1": { "BoltWalk.cs": walk1 },
  "2-s2": { "BoltWalk.cs": walk2 },
  "3-s1": { "OrbitCamera.cs": orbit1 },
  "3-s2": { "BoltWalk.cs": walk3, "OrbitCamera.cs": orbit2 },
  "4-s1": { "BoltWalk.cs": walk4 },
  "4-s2": { "BoltWalk.cs": walk5 },
  "5-s1": { "MovingPlatform.cs": platform, "BoltWalk.cs": walk6 },
  "5-s2": { "BoltLife.cs": life, "Checkpoint.cs": checkpoint },
  "6-s1": { "Score.cs": score, "Battery.cs": battery },
  "6-s2": { "Guard.cs": guard },
  "7-s1": { "BoltSteps.cs": steps1 },
  "7-s2": { "BoltSteps.cs": steps2 },
  "8-s1": { "Goal.cs": goal },
  "8-s2": { "Pause.cs": pause },
};
