// Tutorials: Multiplayer, Mobile, UI/UX, Optimization.
export const UE = (page) =>
  `https://dev.epicgames.com/documentation/en-us/unreal-engine/${page}?application_version=5.4`;
export const G = "https://docs.godotengine.org/en/4.3/";
export const noVisual = (what, alt) => ({
  name: what,
  at: [["Create", "Your project", "Play"]],
  panel: "Create toolbar",
  na: `Our editor has no ${what}. Closest alternative: ${alt}`,
  steps: [
    ["Open your project.", "Create ▸ Platformer"],
    ["Apply the alternative described above.", "Inspector"],
    ["Press Play and observe.", "Create toolbar ▸ Play"],
  ],
  check: "You can describe how the idea would apply to your project.",
  mistakes: [
    [
      "Skipping the idea.",
      "Try it in Unity, Unreal or Godot using their tabs.",
    ],
  ],
});

export default {};
