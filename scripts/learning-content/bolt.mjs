// The scripts of the course Unity 2D Starter Path, as they are at the end of each task.
// The videos write exactly these texts, and the written steps show parts of them.
function swap(text, ...pairs) {
  for (const [old, fresh] of pairs) {
    if (text.split(old).length !== 2) throw Error(`Not once: ${old}`);
    text = text.replace(old, () => fresh);
  }
  return text;
}

const mover1 = `using UnityEngine;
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
`;
const mover2 = swap(
  mover1,
  [
    `    public float speed = 5;
`,
    `    public float speed = 5;
    public float jump = 9;
`,
  ],
  [
    `    InputAction move;
`,
    `    InputAction move;
    InputAction leap;
    // Only what is below Bolt is a floor. A wall is none.
    ContactFilter2D floor;
`,
  ],
  [
    `        move = InputSystem.actions.FindAction("Move");
`,
    `        move = InputSystem.actions.FindAction("Move");
        leap = InputSystem.actions.FindAction("Jump");
        floor.SetNormalAngle(45, 135);
`,
  ],
  [
    `    void FixedUpdate()
`,
    `    void Update()
    {
        if (leap.WasPressedThisFrame() && body.IsTouching(floor))
            body.linearVelocityY = jump;
    }

    void FixedUpdate()
`,
  ],
);

const camera = `using UnityEngine;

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
`;
const battery1 = `using UnityEngine;

public class Battery : MonoBehaviour
{
    void OnTriggerEnter2D(Collider2D other)
    {
        if (!other.CompareTag("Player")) return;
        Destroy(gameObject);
    }
}
`;

const battery2 = swap(battery1, [
  "        Destroy(gameObject);\n",
  "        BatteryCounter.Instance.Add();\n        Destroy(gameObject);\n",
]);
const counter = `using TMPro;
using UnityEngine;

public class BatteryCounter : MonoBehaviour
{
    public static BatteryCounter Instance { get; private set; }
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
const look1 = `using UnityEngine;

public class BoltLook : MonoBehaviour
{
    public Sprite[] idle;
    public Sprite[] run;
    SpriteRenderer look;
    Rigidbody2D body;

    void Awake()
    {
        look = GetComponent<SpriteRenderer>();
        body = GetComponent<Rigidbody2D>();
    }

    void Update()
    {
        bool runs = Mathf.Abs(body.linearVelocityX) > 0.1f;
        Sprite[] book = runs ? run : idle;
        float speed = runs ? 12 : 5; // Pictures in a second
        look.sprite = book[(int)(Time.time * speed) % book.Length];
    }
}
`;
const look2 = swap(
  look1,
  [
    "    public Sprite[] run;\n",
    "    public Sprite[] run;\n    public Sprite[] air; // Up, and down\n",
  ],
  [
    "        look.sprite = book[(int)(Time.time * speed) % book.Length];\n",
    `        look.sprite = book[(int)(Time.time * speed) % book.Length];

        // In the air there are only two pictures.
        if (Mathf.Abs(body.linearVelocityY) > 0.5f)
            look.sprite = air[body.linearVelocityY > 0 ? 0 : 1];
        // Bolt looks to the side where it goes, and keeps looking there.
        if (runs) look.flipX = body.linearVelocityX < 0;
`,
  ],
);
const roller1 = `using UnityEngine;

public class Roller : MonoBehaviour
{
    public float way = 2;
    public float speed = 2;
    Vector3 start;

    void Start() => start = transform.position;

    void Update()
    {
        float before = transform.position.x;
        // There and back again, between -way and way
        float side = Mathf.PingPong(Time.time * speed, way * 2) - way;
        transform.position = start + Vector3.right * side;
        transform.Rotate(0, 0, (before - transform.position.x) * 115);
    }
}
`;
const roller2 = swap(roller1, [
  "        transform.Rotate(0, 0, (before - transform.position.x) * 115);\n    }\n",
  `        transform.Rotate(0, 0, (before - transform.position.x) * 115);
    }

    void OnTriggerStay2D(Collider2D other)
    {
        if (other.CompareTag("Player")) other.GetComponent<BoltLife>().Hurt();
    }
`,
]);
const life = `using UnityEngine;

public class BoltLife : MonoBehaviour
{
    SpriteRenderer look;
    Rigidbody2D body;
    Vector3 start;
    float safeUntil;

    void Awake()
    {
        look = GetComponent<SpriteRenderer>();
        body = GetComponent<Rigidbody2D>();
        start = transform.position;
    }

    public void Hurt()
    {
        if (Time.time < safeUntil) return;
        safeUntil = Time.time + 1.5f;
        transform.position = start;
        body.linearVelocity = Vector2.zero;
    }

    void Update()
    {
        // Whoever falls out of the world comes back, too.
        if (transform.position.y < -8) Hurt();
        // Bolt blinks while nothing can hurt it.
        look.enabled = Time.time > safeUntil || (int)(Time.time * 12) % 2 == 0;
    }
}
`;
const battery3 = swap(
  battery2,
  [
    "public class Battery : MonoBehaviour\n{\n",
    "public class Battery : MonoBehaviour\n{\n    public ParticleSystem sparks;\n\n",
  ],
  [
    "        Destroy(gameObject);\n",
    "        Instantiate(sparks, transform.position, sparks.transform.rotation).Emit(14);\n        Destroy(gameObject);\n",
  ],
);
const door = `using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.SceneManagement;

public class Door : MonoBehaviour
{
    public GameObject message;
    bool won;

    void OnTriggerEnter2D(Collider2D other)
    {
        if (!other.CompareTag("Player")) return;
        if (!BatteryCounter.Instance.Complete) return;
        won = true;
        message.SetActive(true);
        Time.timeScale = 0;
    }

    void Update()
    {
        if (!won || !Keyboard.current.enterKey.wasPressedThisFrame) return;
        Time.timeScale = 1;
        SceneManager.LoadScene(0);
    }
}
`;
const build = `#if UNITY_EDITOR
using UnityEditor;
using UnityEngine;

public static class BuildBolt
{
    [MenuItem("Bolt/Build for Windows")]
    static void Build()
    {
        var report = BuildPipeline.BuildPlayer(
            EditorBuildSettings.scenes,
            "Builds/Bolt.exe",
            BuildTarget.StandaloneWindows64,
            BuildOptions.None
        );
        Debug.Log("Build: " + report.summary.result);
    }
}
#endif
`;

export const scripts = {
  "2-s1": { "BoltMover.cs": mover1 },
  "2-s2": { "BoltMover.cs": mover2 },
  "3-s2": { "CameraFollow.cs": camera },
  "4-s1": { "Battery.cs": battery1 },
  "4-s2": { "BatteryCounter.cs": counter, "Battery.cs": battery2 },
  "5-s1": { "BoltLook.cs": look1 },
  "5-s2": { "BoltLook.cs": look2 },
  "6-s1": { "Roller.cs": roller1 },
  "6-s2": { "BoltLife.cs": life, "Roller.cs": roller2 },
  "7-s2": { "Battery.cs": battery3 },
  "8-s1": { "Door.cs": door },
  "8-s2": { "BuildBolt.cs": build },
};
