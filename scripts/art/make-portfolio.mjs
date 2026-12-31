// Films the game Lantern Moth for the course Building a Game Dev Portfolio. A simple
// player flies to each lantern. node scripts/art/make-portfolio.mjs
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { chromium } from "@playwright/test";
import { mothGame, moths } from "../learning-content/portfolio-site.mjs";

const folder = mkdtempSync(tmpdir() + "/moth-");
const browser = await chromium.launch();
const page = await browser.newPage();
// The film decides about the time, so it is the same on every computer.
await page.setContent(
  moths.replace(
    '<script src="game.js"></script>',
    () =>
      `<script>window.requestAnimationFrame = () => {}; ${mothGame}
      window.film = (i) => {
        goal = { ...lantern };
        update(1 / 30);
        draw(i * 1000 / 30);
        return field.toDataURL("image/png").split(",")[1];
      };</script>`,
  ),
);
for (let i = 0; i < 240; i++)
  writeFileSync(
    `${folder}/${String(i).padStart(3, "0")}.png`,
    Buffer.from(await page.evaluate((i) => window.film(i), i), "base64"),
  );
await browser.close();
execFileSync("ffmpeg", [
  ...["-loglevel", "error", "-y", "-framerate", "30"],
  ...["-i", folder + "/%03d.png", "-c:v", "libx264", "-crf", "24"],
  ...["-pix_fmt", "yuv420p", "-movflags", "+faststart", "-map_metadata", "-1"],
  "scripts/learning-content/portfolio/lantern-moth.mp4",
]);
rmSync(folder, { recursive: true });
