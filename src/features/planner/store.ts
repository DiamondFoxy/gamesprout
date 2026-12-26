import { create } from "zustand";
import { registerProfileStore } from "../../lib/device-storage";
import { starters } from "./diagrams";
import type { Diagram } from "./model";

const deepest = 100;
type State = {
  diagram: Diagram;
  past: Diagram[];
  future: Diagram[];
  /** Changes with the same key belong together, for example the letters of a name. */
  key?: string;
  /** Grows when another diagram is opened, so the editor shows all of it. */
  opened: number;
  /** Grows with a new start, so it is not saved over the work that was open. */
  fresh: number;
  /** How the diagram looked at its start. */
  base: Diagram;
  /** The start diagram that it came from. */
  starter?: string;
};
const start = (): State => ({
  diagram: starters[0].diagram,
  past: [],
  future: [],
  opened: 0,
  fresh: 0,
  base: starters[0].diagram,
  starter: starters[0].id,
});
/** The open diagram. It stays when the learner looks at other pages. */
export const usePlan = create<State>()(start);
// Another account does not see it.
registerProfileStore(
  () => usePlan.setState(start(), true),
  () => {},
);

export function change(next: Diagram, key?: string) {
  const { diagram, past, key: last } = usePlan.getState();
  if (next === diagram) return;
  usePlan.setState({
    diagram: next,
    past: key && key === last ? past : [...past, diagram].slice(-deepest),
    future: [],
    key,
  });
}
/** Ends a group of changes, so the next one can be undone alone. */
export const settle = () => usePlan.setState({ key: undefined });
/** Opens another diagram. Undo brings the last one back. `saved` is work of the list. */
export function openDiagram(
  next: Diagram,
  from: "saved" | "new" = "new",
  starter?: string,
) {
  settle();
  change(next);
  usePlan.setState(({ opened, fresh }) => ({
    opened: opened + 1,
    key: undefined,
    starter,
    ...(from === "new" ? { fresh: fresh + 1, base: next } : {}),
  }));
}
export const undo = () =>
  usePlan.setState(({ diagram, past, future }) =>
    past.length
      ? {
          diagram: past[past.length - 1],
          past: past.slice(0, -1),
          future: [diagram, ...future],
          key: undefined,
        }
      : {},
  );
export const redo = () =>
  usePlan.setState(({ diagram, past, future }) =>
    future.length
      ? {
          diagram: future[0],
          past: [...past, diagram],
          future: future.slice(1),
          key: undefined,
        }
      : {},
  );
