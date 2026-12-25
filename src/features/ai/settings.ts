import { invoke, isTauri } from "@tauri-apps/api/core";
import { msg } from "../../i18n";

/** The models in src-tauri/src/ai.rs, for screens that cannot ask the app. */
export const assistantModels = [
  { id: "ultra-lite", name: "Qwen3.5 0.8B", profile: msg("Ultra Lite") },
  { id: "lite", name: "Qwen2.5 Coder 1.5B", profile: msg("Lite") },
  { id: "standard", name: "Qwen3.5 2B", profile: msg("Standard") },
  { id: "advanced", name: "Qwen3.5 4B", profile: msg("Advanced") },
] as const;

/** Admins edit these in Admin → AI Assistant. Blocked models are listed, not
 * allowed ones, so a model added by an update is available. */
export type AssistantRules = { enabled: boolean; blockedModels: string[] };
export function assistantRules(
  saved: Record<string, unknown> = {},
): AssistantRules {
  const blocked = saved.blockedModels;
  return {
    enabled: saved.enabled !== false,
    blockedModels: Array.isArray(blocked)
      ? blocked.filter((id) => typeof id === "string")
      : [],
  };
}

/** What the desktop app answers when these rules stop a request. */
void [
  msg("An admin turned off the AI Assistant."),
  msg("An admin turned off this model."),
  msg("Check the AI Assistant settings."),
];

export type UsageRow = { day: string; kind: string; count: number };
/** Adds one to today's count. Only a fixed label is sent, never any text. */
export function countUse(
  kind: "lessons" | "missing" | "unclear" | "refused" | "stopped" | "error",
): void;
export function countUse(kind: "model", model: string): void;
export function countUse(kind: string, model?: string) {
  if (isTauri())
    void invoke("ai_usage", { action: "record", kind: model ?? kind }).catch(
      () => undefined,
    );
}

const models = new Set<string>(assistantModels.map(({ id }) => id));
/** Groups the labels for the admin page. */
export function usageTotals(rows: UsageRow[]) {
  const total = {
    questions: 0,
    lessons: 0,
    ai: 0,
    missing: 0,
    refused: 0,
    other: 0,
    error: 0,
  };
  for (const { kind, count } of rows) {
    total.questions += count;
    if (models.has(kind)) total.ai += count;
    else if (
      kind === "lessons" ||
      kind === "missing" ||
      kind === "refused" ||
      kind === "error"
    )
      total[kind] += count;
    else total.other += count;
  }
  return total;
}
