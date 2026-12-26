import { box, type Part } from "./model";

export type Cells = Map<string, { column: number; row: number; part: Part }>;
type Corner = [number, number];
type Piece = { from: number; to: number; set: (place: number) => void };

/** Gives pieces that would lie on each other different lanes, around the middle. */
function spread(pieces: Piece[], middle: number, room: number) {
  const lanes: Piece[][] = [];
  // Short pieces first, so they stay close to the parts that they connect.
  const long = (piece: Piece) => Math.abs(piece.from - piece.to);
  for (const piece of [...pieces].sort((a, b) => long(a) - long(b))) {
    const [low, high] = [piece.from, piece.to].sort((a, b) => a - b);
    const free = lanes.find((lane) =>
      lane.every(
        ({ from, to }) =>
          Math.max(from, to) < low - 8 || Math.min(from, to) > high + 8,
      ),
    );
    if (free) free.push(piece);
    else lanes.push([piece]);
  }
  const step = Math.min(14, room / Math.max(1, lanes.length - 1));
  lanes.forEach((lane, i) => {
    const place = middle + (i - (lanes.length - 1) / 2) * step;
    for (const piece of lane) piece.set(Math.round(place));
  });
}

/**
 * Finds a way for lines between parts that stand in columns and rows. The lines only
 * use the space between columns and between rows, so they never run behind a part.
 * A line without corners goes straight to the part below or above.
 */
export function layLines(
  cells: Cells,
  lines: readonly (readonly [string, string])[],
  size: { column: number; row: number; top: number },
): Corner[][] {
  const near = new Set<string>();
  const plans = lines.map(([a, b]) => {
    const [from, to] = [cells.get(a)!, cells.get(b)!];
    const straight =
      from.column === to.column && Math.abs(from.row - to.row) === 1;
    const key = [a, b].sort().join(" ");
    if (straight && !near.has(key)) {
      near.add(key);
      return undefined;
    }
    // The space on the right of column 0 has the number 1.
    const right = to.column > from.column;
    const same = to.column === from.column;
    return {
      from,
      to,
      out: same || right ? from.column + 1 : from.column,
      into: same ? to.column + 1 : right ? to.column : to.column + 1,
      start: 0,
      end: 0,
      first: 0,
      second: 0,
      between: 0,
    };
  });
  type Plan = NonNullable<(typeof plans)[number]>;
  const all = plans.filter((plan): plan is Plan => !!plan);

  // Lines at the same side of a part get places below each other.
  const sides = new Map<
    string,
    { aim: number; set: (at: number) => void; part: Part }[]
  >();
  const join = (
    cell: Plan["from"],
    gap: number,
    aim: number,
    set: (at: number) => void,
  ) => {
    const key = `${cell.column} ${cell.row} ${gap > cell.column}`;
    sides.set(key, [...(sides.get(key) ?? []), { aim, set, part: cell.part }]);
  };
  for (const plan of all) {
    join(plan.from, plan.out, plan.to.row, (at) => (plan.start = at));
    join(plan.to, plan.into, plan.from.row, (at) => (plan.end = at));
  }
  for (const list of sides.values()) {
    list.sort((a, b) => a.aim - b.aim);
    const { part } = list[0];
    const { h } = box(part);
    // Not at the round corners.
    list.forEach(({ set }, i) =>
      set(
        Math.round(part.y + h * (0.12 + (0.76 * (i + 1)) / (list.length + 1))),
      ),
    );
  }

  const far = (plan: Plan) => plan.out !== plan.into;
  /** The space below this row, or above it when the other part is higher. */
  const gapOf = ({ from, to }: Plan) =>
    to.row > from.row ? from.row : from.row - 1;
  const middle = (gap: number) => size.top + (gap + 0.5) * size.row;
  const gaps = new Map<number, Piece[]>();
  for (const plan of all)
    if (far(plan)) {
      const gap = gapOf(plan);
      gaps.set(gap, [
        ...(gaps.get(gap) ?? []),
        {
          from: plan.out * size.column,
          to: plan.into * size.column,
          set: (place) => (plan.between = place),
        },
      ]);
    }
  for (const [gap, pieces] of gaps) spread(pieces, middle(gap), 34);
  const alleys = new Map<number, Piece[]>();
  const add = (alley: number, piece: Piece) =>
    alleys.set(alley, [...(alleys.get(alley) ?? []), piece]);
  for (const plan of all) {
    add(plan.out, {
      from: plan.start,
      to: far(plan) ? plan.between : plan.end,
      set: (place) => (plan.first = place),
    });
    if (far(plan))
      add(plan.into, {
        from: plan.between,
        to: plan.end,
        set: (place) => (plan.second = place),
      });
  }
  for (const [alley, pieces] of alleys)
    spread(pieces, (alley - 0.5) * size.column, 120);

  return plans.map((plan): Corner[] => {
    if (!plan) return [];
    const { start, end, first, second, between } = plan;
    return far(plan)
      ? [
          [first, start],
          [first, between],
          [second, between],
          [second, end],
        ]
      : [
          [first, start],
          [first, end],
        ];
  });
}
