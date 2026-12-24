import type { ReactNode } from "react";
import { cameraAt, picture, things, type Shot, type Thing } from "./model";

/** Drawn in metres, with the feet at 0 and up as negative. */
const drawings: Record<Thing, ReactNode> = {
  // Three times side by side, so they reach past the edges of every shot.
  mountains: [-850, 0, 850].map((x) => (
    <path
      key={x}
      transform={`translate(${x} 0)`}
      fill="#47557f"
      d="M-420 0 L-300 -34 L-230 -16 L-140 -58 L-60 -20 L10 -50 L90 -14 L170 -60 L260 -22 L330 -44 L430 0 Z"
    />
  )),
  tower: (
    <>
      <path fill="#8b8fa8" d="M-2.4 0 V-10 H2.4 V0 Z" />
      <path fill="#c0554f" d="M-3 -10 L0 -14 L3 -10 Z" />
      <path fill="#2a2d44" d="M-0.8 0 V-2.4 H0.8 V0 Z" />
      <path fill="#ffd977" d="M-0.6 -8.4 H0.6 V-6.8 H-0.6 Z" />
    </>
  ),
  monster: (
    <>
      <path
        fill="#4fb286"
        d="M-1 0 V-1.9 C-1 -3.3 1 -3.3 1 -1.9 V0 L0.6 -0.25 L0.2 0 L-0.2 -0.25 L-0.6 0 Z"
      />
      <path
        fill="#e8e6d8"
        d="M-0.7 -2.6 L-0.95 -3 L-0.35 -2.85 Z M0.7 -2.6 L0.95 -3 L0.35 -2.85 Z"
      />
      <circle cx={-0.35} cy={-2.1} r={0.2} fill="#fff" />
      <circle cx={0.35} cy={-2.1} r={0.2} fill="#fff" />
      <circle cx={-0.38} cy={-2.1} r={0.09} fill="#1d1d2b" />
      <circle cx={0.32} cy={-2.1} r={0.09} fill="#1d1d2b" />
      <path fill="#1d1d2b" d="M-0.45 -1.5 Q0 -1.1 0.45 -1.5 Z" />
    </>
  ),
  hero: (
    <>
      <path
        fill="#2f3b66"
        d="M-0.28 0 V-0.8 H-0.04 V0 Z M0.04 0 V-0.8 H0.28 V0 Z"
      />
      <path fill="#e07a3f" d="M-0.4 -0.7 L-0.3 -1.45 H0.3 L0.4 -0.7 Z" />
      <circle cx={0} cy={-1.7} r={0.29} fill="#f0c39a" />
      <path
        fill="#5b3a29"
        d="M-0.31 -1.68 C-0.34 -2.08 0.34 -2.08 0.31 -1.68 C0.15 -1.86 -0.15 -1.86 -0.31 -1.68 Z"
      />
      <circle cx={-0.1} cy={-1.67} r={0.035} fill="#1d1d2b" />
      <circle cx={0.1} cy={-1.67} r={0.035} fill="#1d1d2b" />
    </>
  ),
  tree: (
    <>
      <path fill="#6b4a35" d="M-0.2 0 V-2 H0.2 V0 Z" />
      <circle cx={0} cy={-3.4} r={1.6} fill="#2f7d5b" />
    </>
  ),
};

/** The picture that the camera sees, 16 wide and 9 high. */
export function Scene({
  shot,
  part,
  black = 0,
  label,
}: {
  shot: Shot;
  part: number;
  black?: number;
  label?: string;
}) {
  const placed = picture(cameraAt(shot, part)).sort(
    (a, b) => things[b.thing].z - things[a.thing].z,
  );
  return (
    <svg
      className="scene"
      viewBox="-1.778 -1 3.556 2"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <rect x={-1.8} y={-1} width={3.6} height={1.01} fill="#7fa6d6" />
      <rect x={-1.8} y={0} width={3.6} height={1} fill="#5f8f5a" />
      {placed.map(({ thing, x, y, scale }) => (
        <g
          key={thing}
          data-thing={thing}
          transform={`translate(${x.toFixed(4)} ${y.toFixed(4)}) scale(${scale.toFixed(5)})`}
        >
          {drawings[thing]}
        </g>
      ))}
      {black > 0 && (
        <rect
          className="black"
          x={-1.8}
          y={-1}
          width={3.6}
          height={2}
          opacity={black.toFixed(2)}
        />
      )}
    </svg>
  );
}
