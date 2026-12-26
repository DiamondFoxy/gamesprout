import { globSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";

const read = (file: string) => readFileSync(file, "utf8");

it("saves every store in the database of the desktop app", () => {
  // One unknown name stops the whole save, also of the other stores.
  const allowed = [
    .../STATE_KEYS: &\[&str\] = &\[([^\]]*)\]/
      .exec(read("src-tauri/src/local_accounts.rs"))![1]
      .matchAll(/"([^"]+)"/g),
  ].map(([, name]) => name);
  const used = globSync("src/**/*.{ts,tsx}")
    .filter((file) => !file.includes(".test."))
    .flatMap((file) => {
      const text = read(file);
      return [
        ...text.matchAll(
          /name: "([^"]+)",\s*storage: createJSONStorage\(\(\) => deviceStorage\)/g,
        ),
        ...text.matchAll(/deviceStorage\.setItem\(\s*"([^"]+)"/g),
      ].map(([, name]) => name);
    })
    // Only for online accounts, which the desktop app does not have.
    .filter((name) => name !== "account-sync");
  expect(used).toContain("learning-results");
  expect(allowed.sort()).toEqual([...new Set(used)].sort());
});
