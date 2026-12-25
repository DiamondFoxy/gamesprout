import { expect, it } from "vitest";
import { relatedLine, relatedScripts } from "./related";

const bullet = {
  path: "Assets/Bullet.cs",
  text: "class Bullet : MonoBehaviour {\r\n  ScoreManager score;\r\n  void Hit(Health health) {\r\n    health.TakeDamage(5);\r\n  }\r\n}",
};

it("finds the scripts that an error involves, best match first", () => {
  const files = [
    "Assets/Bullet.cs",
    "Assets/Door.cs",
    "Assets/Health.cs",
    "Assets/ScoreManager.cs",
    "Assets/Wave.cs",
  ];
  expect(relatedScripts(files, bullet, 4, "Wave.cs(3): error")).toEqual([
    "Assets/Wave.cs",
    "Assets/Health.cs",
    "Assets/ScoreManager.cs",
  ]);
  expect(relatedScripts(files, { ...bullet, text: "" }, 9, "")).toEqual([]);
});

it("matches Godot and Roblox file names", () => {
  const open = { path: "coin.gd", text: "ScoreManager.add()\nShop.buy()" };
  expect(
    relatedScripts(["score_manager.gd", "Shop.server.lua"], open, 1, ""),
  ).toEqual(["score_manager.gd", "Shop.server.lua"]);
});

it("points to the method that was called", () => {
  const health = "class Health {\n  int now;\n  void TakeDamage(int n) {}\n}";
  expect(relatedLine(health, "    health.TakeDamage(5);")).toBe(3);
  expect(relatedLine(health, "")).toBe(1);
});
