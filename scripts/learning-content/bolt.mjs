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

export const scripts = {
  "2-s1": { "BoltMover.cs": mover1 },
  "2-s2": { "BoltMover.cs": mover2 },
};
