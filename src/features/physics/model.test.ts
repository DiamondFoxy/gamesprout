import { describe, expect, it } from "vitest";
import { frameRate, push, room, start, throwCrate, type Values } from "./model";

const run = (change: Partial<Values> = {}) =>
  throwCrate({ ...start, ...change });
const landing = (change: Partial<Values>) =>
  run(change).frames.findIndex((frame) => frame.y === 0) / frameRate;

describe("gravity", () => {
  it("takes the time that the falling formula gives", () => {
    for (const gravity of [1.62, 9.81, 24.79])
      expect(landing({ gravity, bounce: 0 })).toBeCloseTo(
        Math.sqrt((2 * room.height) / gravity),
        1,
      );
  });
  it("lets the crate float when there is none", () => {
    const floating = run({ gravity: 0 });
    expect(floating.highest).toBeNull();
    expect(floating.frames.every((frame) => frame.y === room.height)).toBe(
      true,
    );
  });
});

describe("mass", () => {
  it("does not change how fast the crate falls", () => {
    expect(landing({ mass: 10, bounce: 0 })).toBe(
      landing({ mass: 0.5, bounce: 0 }),
    );
  });
  it("makes the same push weaker", () => {
    const speed = (mass: number) =>
      (run({ mass }).frames[1].x - room.left) * frameRate;
    expect(speed(1)).toBeCloseTo(push);
    expect(speed(10)).toBeCloseTo(push / 10);
    expect(run({ mass: 10 }).distance).toBeLessThan(run().distance);
  });
});

describe("bounce", () => {
  it("returns the square of the bounce value as height", () => {
    expect(run({ bounce: 0 }).highest).toBe(0);
    expect(run({ bounce: 0.5 }).highest).toBeCloseTo(room.height / 4, 1);
  });
  it("never loses or gains height at 1", () => {
    const { frames, stopped } = run({ bounce: 1, friction: 0 });
    const late = Math.max(...frames.slice(-120).map((frame) => frame.y));
    expect(late).toBeCloseTo(room.height, 1);
    expect(Math.max(...frames.map((frame) => frame.y))).toBeLessThanOrEqual(
      room.height + 0.001,
    );
    expect(stopped).toBeNull();
  });
});

describe("friction", () => {
  it("stops the crate sooner", () => {
    const low = run({ friction: 0.1, bounce: 0 });
    const high = run({ friction: 0.8, bounce: 0 });
    expect(high.stopped).toBeLessThan(low.stopped!);
    expect(high.distance).toBeLessThan(low.distance);
  });
  it("keeps the crate sliding when there is none", () => {
    expect(run({ friction: 0 }).stopped).toBeNull();
  });
});

it("keeps the crate in the room for every mix of end values", () => {
  for (const gravity of [0, 1.62, 25])
    for (const mass of [0.5, 10])
      for (const bounce of [0, 1])
        for (const friction of [0, 1])
          for (const { x, y } of run({ gravity, mass, bounce, friction })
            .frames) {
            expect(x).toBeGreaterThanOrEqual(room.crate / 2);
            expect(x).toBeLessThanOrEqual(room.width - room.crate / 2);
            expect(y).toBeGreaterThanOrEqual(0);
            expect(y).toBeLessThanOrEqual(room.height + 0.001);
          }
});
