import { create } from "zustand";
import { registerProfileStore } from "../../lib/device-storage";
import type { SavedIdea } from "./idea";
import type { SystemId } from "./systems";

type State = SavedIdea & {
  /** Parts that a model thinks of. The learner decides. */
  more: SystemId[];
  /** Grows with a new start, so it is not saved over the plan that was open. */
  fresh: number;
};
const start = (): State => ({ text: "", choice: null, more: [], fresh: 0 });
/** The open idea. It stays when the learner looks at other pages. */
export const useIdea = create<State>()(start);
// Another account does not see it.
registerProfileStore(
  () => useIdea.setState(start(), true),
  () => {},
);
/** Puts an idea from another page in the field. */
export const startIdea = (text: string) =>
  useIdea.setState(({ fresh }) => ({ ...start(), text, fresh: fresh + 1 }));
