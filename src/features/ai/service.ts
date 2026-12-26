import { Channel, invoke } from "@tauri-apps/api/core";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { msg } from "../../i18n";
import { platform } from "../pro/platform";
import type { Level } from "./agents";
import type { Message } from "./prompt";

export type Mode = "auto" | "cpu" | "gpu";
export interface LocalModel {
  id: string;
  name: string;
  profile: string;
  /** Computer memory the profile is meant for, in GB. */
  ram: number;
  context: number;
  size: number;
  installed: boolean;
  /** Bytes of an unfinished download that can continue. */
  partial: number;
}
export interface AiStatus {
  supported: boolean;
  runtimeInstalled: boolean;
  runtimeSize: number;
  ramTotal: number;
  ramFree: number;
  cores: number;
  models: LocalModel[];
  running: string | null;
  /** Smaller than the model's own context when memory is short. */
  context: number | null;
  mode: Mode | null;
  device: string | null;
}
export interface Answer {
  text: string;
  stopped: boolean;
  firstTokenMs: number;
  totalMs: number;
  tokensPerSecond: number;
}
/** The app answers this when the learner pauses, so it is not a problem. */
export const downloadPaused = msg(
  "Download paused. The part that is done is kept.",
);
/** What the desktop app answers when a download ends early. */
void [
  msg(
    "The download was interrupted. The part that is done is kept, so you can continue.",
  ),
  msg("The download is unavailable. Check your internet connection."),
  msg("There is not enough free disk space for this download."),
  msg("Could not save the download. Check your free disk space."),
  msg("The download did not match its checksum, so it was deleted. Try again."),
];
/** Only the desktop app can run a model. Other versions use lesson search. */
export const localAi = platform === "desktop";

/** The largest profile that fits this computer, leaving room for an editor. */
export function recommend(models: LocalModel[], ramTotal: number) {
  // Computers report slightly less than their advertised memory.
  const ram = Math.round(ramTotal / 1024 ** 3 + 0.4);
  return (
    [...models].sort((a, b) => b.ram - a.ram).find((m) => m.ram <= ram) ?? null
  );
}

export const useAssistantSettings = create<{
  agent: string;
  engine: string;
  level: Level;
  language: string;
  mode: Mode;
  set: (
    values: Partial<{
      agent: string;
      engine: string;
      level: Level;
      language: string;
      mode: Mode;
    }>,
  ) => void;
}>()(
  persist(
    (set) => ({
      agent: "tutor",
      engine: "",
      level: "Beginner",
      language: "English",
      mode: "auto",
      set: (values) => set(values),
    }),
    { name: "ai-assistant" },
  ),
);

export const aiStatus = () => invoke<AiStatus>("ai_status");
export const startAi = (id: string, mode: Mode) =>
  invoke("ai_start", { id, mode });
export const stopAi = () => invoke("ai_stop");
export const cancelAnswer = () => invoke("ai_cancel");
export const cancelDownload = () => invoke("ai_cancel_download");
export const removeModel = (id: string) => invoke("ai_remove", { id });
export function downloadModel(
  id: string,
  onProgress: (p: { file: string; received: number; total: number }) => void,
) {
  const channel = new Channel<{
    file: string;
    received: number;
    total: number;
  }>();
  channel.onmessage = onProgress;
  return invoke("ai_download", { id, onProgress: channel });
}
export function chat(
  messages: Message[],
  maxTokens: number,
  onText: (text: string) => void,
  /** The answer is then JSON of this form. */
  schema?: object,
) {
  const channel = new Channel<string>();
  channel.onmessage = onText;
  return invoke<Answer>("ai_chat", {
    messages,
    maxTokens,
    schema,
    onText: channel,
  });
}

/** The 0.8B model invents answers unless a lesson or guide covers them. */
export const needsSource = (model: string | null | undefined) =>
  model === "ultra-lite";
/** In testing only the 4B model could sort unclear questions reliably. */
export const canJudgeScope = (model: string | null | undefined) =>
  model === "advanced";
/** Without a clear word in the idea, the kind of game was right in 11 and 12 of 14 tests
 *  with the two larger models, but only in 5 and 2 with the smaller ones. */
export const canPlan = (model: string | null | undefined) =>
  model === "standard" || model === "advanced";
/** The two smaller models repaired at most 3 of 8 test scripts. */
export const canFixCode = (model: string | null | undefined) =>
  model === "standard" || model === "advanced";
export async function modelSaysGaming(question: string) {
  const examples = [
    ["How do I make a door open?", "GAME"],
    ["How do I bake a cake?", "OTHER"],
    ["Why is my text blurry?", "GAME"],
    ["Who is the king of Spain?", "OTHER"],
    ["How do I make rain?", "GAME"],
    ["How do I treat a cold?", "OTHER"],
  ];
  const answer = await chat(
    [
      {
        role: "system",
        content:
          "You sort questions for an app where people learn to make video games. Learners often ask short questions and leave out the word game. Answer GAME if the question could come up while making or playing a video game. Answer OTHER if it is about everyday life, school subjects, health, money, travel or news.",
      },
      ...examples.flatMap(([content, label]): Message[] => [
        { role: "user", content },
        { role: "assistant", content: label },
      ]),
      { role: "user", content: question.slice(0, 500) },
    ],
    3,
    () => undefined,
  );
  return /game/i.test(answer.text);
}
