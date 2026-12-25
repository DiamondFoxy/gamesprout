import { msg, tr } from "../../i18n";
import type { Block, Game } from "./game";

export const nodeHelp: Record<Block, string> = {
  "On Start": msg("Runs its connected actions once when the game starts."),
  "On Key Pressed": msg(
    "Runs connected actions when a key is pressed. Move also reads held arrow keys.",
  ),
  "On Collision": msg(
    "Runs when the player touches a collectible. Connect it to Add Score to award points.",
  ),
  "Every X Seconds": msg(
    "Runs its wires on a repeating schedule. Set the value in seconds.",
  ),
  "On Click": msg("Runs its actions when the scene is clicked or tapped."),
  Move: msg(
    "Moves the player with the arrow keys. Set the value in pixels per second.",
  ),
  Jump: msg(
    "Pushes the grounded player upward. Connect it to On Key Pressed, then use Space.",
  ),
  "Add Score": msg(
    "Adds the value to the current score whenever the node runs.",
  ),
  Gravity: msg("Applies downward acceleration. Use zero to turn gravity off."),
  Collider: msg(
    "Use 1 to detect collectible collisions or 0 to turn detection off.",
  ),
  "Show Text": msg("Shows the text from the inspector on screen."),
  "Set Velocity": msg("Sets vertical speed. Negative values move up."),
  Spawn: msg(
    "Places a collectible at the horizontal position specified by the value.",
  ),
  Destroy: msg("Removes the first remaining collectible."),
  "Play Sound": msg(
    "Plays a short synthesized square-wave sound. The value is its pitch in hertz.",
  ),
  "Change Scene": msg(
    "Loads the scene selected in the inspector. Each scene has its own objects and node graph.",
  ),
  If: msg("Runs the next node only when the incoming value is nonzero."),
  Compare: msg(
    "Outputs 1 when the incoming value is at least the inspector value, otherwise 0.",
  ),
  "And / Or": msg(
    "Combines the incoming value with the inspector value. Enter OR to use either input; the default is AND.",
  ),
  Random: msg(
    "Outputs a random whole number from zero up to the value, exclusive.",
  ),
  "Get Variable": msg(
    "Reads the named variable. An unset variable returns zero.",
  ),
  "Set Variable": msg(
    "Stores the inspector value under the name in the text field.",
  ),
  Timer: msg("Waits the specified seconds once, then runs the next node."),
  Bounce: msg("Sets ground rebound strength. Use a value from 0 to 1."),
  "Score Label": msg(
    "Shows the score for a nonzero value, or hides it for zero.",
  ),
  "Health Bar": msg("Draws a health bar, with a value from 0 to 100."),
  Button: msg(
    "Shows an Action button in the scene. Its output runs when the button is clicked.",
  ),
  "Game Over Screen": msg(
    "Stops player movement and displays the game-over message.",
  ),
};

export function diagnose(game: Game) {
  const findings: string[] = [];
  if (!game.nodes.some((node) => node.block === "On Start"))
    findings.push(
      tr("There is no On Start node. Add one to configure starting values."),
    );
  if (
    game.nodes.some(
      (node) =>
        node.block === "Move" &&
        !game.wires.some((wire) => wire.target === node.id),
    )
  )
    findings.push(tr("Connect the Move node to On Key Pressed."));
  if (
    game.nodes.some((node) => node.block === "On Collision") &&
    !game.coins.some((asset) => asset.kind !== "Tile")
  )
    findings.push(
      tr(
        "Place a coin or gem in the scene to trigger On Collision. Also check that any Collider node is enabled.",
      ),
    );
  return (
    findings.join(" ") ||
    tr(
      "The graph has no obvious wiring problems. Press Play and focus the scene to test input.",
    )
  );
}

export function generateSprite(random = Math.random) {
  const colors = ["#00cec9", "#c3f36b", "#fdcb6e", "#ff7675"];
  const tint = colors[Math.floor(random() * colors.length)];
  return Array.from({ length: 8 }, (_, y) => {
    const half = Array.from({ length: 4 }, (_, x) =>
      (x === 3 && y > 0 && y < 7) || random() > 0.55 ? tint : "",
    );
    return [...half, ...half.slice().reverse()];
  }).flat();
}
