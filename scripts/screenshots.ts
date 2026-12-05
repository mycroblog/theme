// SPDX-License-Identifier: MIT

// Renders the preview of every theme in light and dark to screenshots/<id>/<scheme>.png, from the built site (dist/,
// `bun run build`) served by `vite preview`. The catalog site serves them from R2 (deploy/), and they make the images of
// link previews.
//
//   bun scripts/screenshots.ts [id ...]

import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { chromium } from "@playwright/test";
import { loadThemes } from "../lib/load.ts";

const root = resolve(import.meta.dir, "..");
const out = resolve(root, "screenshots");
const port = 5179;
const base = `http://localhost:${port}`;

if (!(await Bun.file(resolve(root, "dist/index.html")).exists())) {
  console.error("screenshots: no dist/; run `bun run build` first");
  process.exit(1);
}

const only = new Set(process.argv.slice(2));
const ids = (await loadThemes()).map((t) => t.id).filter((id) => only.size === 0 || only.has(id));

const server = Bun.spawn(
  [resolve(root, "node_modules/.bin/vite"), "preview", "--config", "app/vite.config.ts", "--strictPort"],
  {
    cwd: root,
    stdout: "ignore",
    stderr: "inherit",
  },
);
try {
  for (let i = 0; ; i++) {
    try {
      if ((await fetch(base)).ok) break;
    } catch {
      // Not listening yet.
    }
    if (i > 100) throw new Error(`vite preview did not answer on ${base}`);
    await Bun.sleep(100);
  }
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
  for (const id of ids) {
    await mkdir(resolve(out, id), { recursive: true });
    for (const scheme of ["light", "dark"] as const) {
      await page.goto(`${base}/shot/${id}/${scheme}`);
      await page.locator('[data-shot="ready"]').waitFor();
      // The spinner turns: stop it, so that every run gives the same picture.
      await page.addStyleTag({ content: "*, *::before, *::after { animation-play-state: paused !important; }" });
      await page.screenshot({ path: resolve(out, id, `${scheme}.png`) });
      console.log(`screenshots/${id}/${scheme}.png`);
    }
  }
  await browser.close();
} finally {
  server.kill();
}
