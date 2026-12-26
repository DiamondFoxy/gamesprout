// The planner uses the model that already runs for the assistant. It never starts one,
// so there is only one model in the memory.
import { useQuery } from "@tanstack/react-query";
import { useAppSettings } from "../account/settings-data";
import type { Message } from "../ai/prompt";
import { aiStatus, canPlan, chat, localAi } from "../ai/service";
import { countUse } from "../ai/settings";

export type Helper =
  /** There is no local AI here, or an admin turned it off. */
  | { state: "none" }
  /** It could help, but it is not running, or the running model is too small. */
  | { state: "off" }
  | { state: "small" }
  | { state: "ready"; id: string };
export function useHelper(): Helper {
  const { enabled, blockedModels } = useAppSettings().data.assistant;
  const { data } = useQuery({
    queryKey: ["ai-status", blockedModels.join()],
    queryFn: aiStatus,
    enabled: localAi && enabled,
    networkMode: "always",
  });
  if (!localAi || !enabled || !data?.supported) return { state: "none" };
  const { running } = data;
  if (!running || blockedModels.includes(running)) return { state: "off" };
  return canPlan(running)
    ? { state: "ready", id: running }
    : { state: "small" };
}
/** Asks for JSON of one form. Gives nothing when the learner stopped it. */
export async function askHelper(
  id: string,
  messages: Message[],
  schema: object,
): Promise<string | undefined> {
  try {
    const answer = await chat(messages, 300, () => undefined, schema);
    if (answer.stopped) {
      countUse("stopped");
      return;
    }
    countUse("model", id);
    return answer.text;
  } catch (error) {
    countUse("error");
    throw error;
  }
}
