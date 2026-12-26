# AI benchmarks

Measured on 24 December 2026 with llama.cpp b13700 on Windows 11, Ryzen 9 7900X, 127 GB of memory and an RTX 5070 Ti. All models are Q4_K_M.

An answer counts as right when it contains the words a correct answer needs. This is a rough check on very few questions, so a difference of one or two answers means little. Speeds are the middle value.

## Graphics card, 12 questions

Eight questions are covered by the guides and four are not.

| Model                    | Right answers | Tokens per second | First word | Most memory used | Load time |
| ------------------------ | ------------- | ----------------- | ---------- | ---------------- | --------- |
| Ultra Lite, Qwen3.5 0.8B | 8 of 12       | 409               | 0.04 s     | 1.0 GB           | 1.4 s     |
| Lite, Qwen2.5 Coder 1.5B | 10 of 12      | 365               | 0.03 s     | 1.7 GB           | 1.4 s     |
| Standard, Qwen3.5 2B     | 10 of 12      | 272               | 0.05 s     | 2.0 GB           | 1.8 s     |
| Advanced, Qwen3.5 4B     | 10 of 12      | 163               | 0.11 s     | 3.3 GB           | 2.5 s     |

## Graphics card, "Ask the AI too"

The same 12 questions with the current instructions: when a guide is already on screen, the model is asked for a short explanation. This is what the app does now.

| Model                    | Right answers | Tokens per second | First word | Most memory used | Load time |
| ------------------------ | ------------- | ----------------- | ---------- | ---------------- | --------- |
| Ultra Lite, Qwen3.5 0.8B | 7 of 12       | 456               | 0.04 s     | 1.1 GB           | 1.4 s     |
| Lite, Qwen2.5 Coder 1.5B | 11 of 12      | 411               | 0.03 s     | 1.7 GB           | 1.5 s     |
| Standard, Qwen3.5 2B     | 9 of 12       | 302               | 0.05 s     | 1.9 GB           | 1.8 s     |
| Advanced, Qwen3.5 4B     | 10 of 12      | 171               | 0.11 s     | 3.3 GB           | 2.6 s     |

## Processor only, 4 threads, 3 questions

| Model                    | Right answers | Tokens per second | First word | Most memory used | Load time |
| ------------------------ | ------------- | ----------------- | ---------- | ---------------- | --------- |
| Ultra Lite, Qwen3.5 0.8B | 1 of 3        | 78                | 0.53 s     | 1.0 GB           | 1 s       |
| Lite, Qwen2.5 Coder 1.5B | 2 of 3        | 51                | 0.89 s     | 1.9 GB           | 1.1 s     |
| Standard, Qwen3.5 2B     | 3 of 3        | 38                | 1.21 s     | 2.1 GB           | 1.4 s     |
| Advanced, Qwen3.5 4B     | 2 of 3        | 18                | 3.04 s     | 4.6 GB           | 2.3 s     |

## Fixing a broken script

Eight short scripts with one mistake each: four for Unity, two for Godot, one for Roblox and one for JavaScript. "Not used" means the app rejected the answer because code was missing or nothing had changed.

| Model      | Fixed | Wrong | Not used |
| ---------- | ----- | ----- | -------- |
| Ultra Lite | 3     | 1     | 4        |
| Lite       | 2     | 1     | 5        |
| Standard   | 6     | 1     | 1        |
| Advanced   | 8     | 0     | 0        |

Only Standard and Advanced can suggest fixes in the app. Each fix took one second or less on this graphics card. Run it again with `node scripts/benchmark-fixes.mjs`.

## Understanding an idea for a game

`content/ai/idea-cases.json` has 54 ideas. 24 were used to write the rules, 16 are new, and 14 have hardly any usual words for a kind of game. The numbers say how often the kind of game was right.

| Reader               | Rules made with these (24) | New (16) | Without usual words (14) |
| -------------------- | -------------------------- | -------- | ------------------------ |
| Rules, without model | 24                         | 15       | 1                        |
| Ultra Lite           | 18                         | 9        | 5                        |
| Lite                 | 9                          | 5        | 2                        |
| Standard             | 21                         | 13       | 11                       |
| Advanced             | 24                         | 14       | 12                       |

- So the rules decide when an idea has a clear word. Otherwise the Standard or Advanced model is asked, and the two small ones never.
- The models named two to four times as many systems as the ideas did. The app only shows them as proposals.
- Every answer had the right form, because the AI engine allows no other.
- One idea took about 0.4 s (Standard) and 0.6 s (Advanced) on the graphics card, and 2.5 s and 5.7 s on the processor with 4 threads and a memory of 2048 tokens. The first question takes longer.

Changing a diagram with words, 10 simple and 10 free sentences of `content/ai/edit-cases.json`:

| Reader               | Simple | Free |
| -------------------- | ------ | ---- |
| Rules, without model | 10     | 0    |
| Standard             | 7      | 8    |
| Advanced             | 7      | 7    |

The free sentences were right 3 and 5 times at first. Then the question got examples and a limit of three steps. The same sentences were measured again, so new ones may give a lower result.

Run it again with `node scripts/benchmark-plans.mjs <AI folder> <model file> <context> <device> [set]`.

## What this means

- Ultra Lite is the least accurate, so it only answers when a guide or lesson covers the question.
- Advanced was not more accurate than Lite or Standard here, and it was the slowest. It is better at deciding if an unclear question is about games.
- Reading the answers showed mistakes that the word check misses, such as wrong menu names and old Unity input code. The app therefore shows the checked guide first.

## Not measured

- Computers that really have 4, 6, 8 or 12 GB of memory.
- Built-in graphics, Linux, macOS and battery use.
- Arabic answers.

Run it again with `node scripts/benchmark-ai.mjs <AI folder> <model file> <context> <device>`.
