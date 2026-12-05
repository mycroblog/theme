// SPDX-License-Identifier: MIT

// Writes the files the site serves beside the SPA, under app/public/ (ignored by git): t/<id>.json, each theme's
// document as `my instance theme set` reads it, t/<id>.css, the stylesheet a server would serve for it, t/<id>/icon.svg,
// logo.svg and logo-dark.svg, the mycroblog mark in its colors (lib/brand.ts; not for Default, whose server keeps the
// built-in images), and t/index.json, the catalog. It refuses to write while any theme fails validation.
//
//   bun scripts/gen-public.ts

import { mkdir, rm } from "node:fs/promises";
import { resolve } from "node:path";
import { contract } from "../lib/contract.ts";
import { loadThemes } from "../lib/load.ts";
import { brandFile, brandKinds, brandSvg } from "../lib/brand.ts";
import { stylesheet } from "../lib/theme.ts";

const out = resolve(import.meta.dir, "../app/public/t");
const themes = await loadThemes();
const failed = themes.filter((t) => t.problems.length > 0);
if (failed.length > 0) {
  console.error(`gen-public: ${failed.map((t) => t.id).join(", ")} fail validation; run \`bun run validate\``);
  process.exit(1);
}
await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
const index = [];
for (const { theme } of themes) {
  if (theme === undefined) continue;
  await Bun.write(resolve(out, `${theme.id}.json`), `${JSON.stringify(theme.document, null, 2)}\n`);
  await Bun.write(
    resolve(out, `${theme.id}.css`),
    `/* ${theme.meta.name}: https://themes.mycroblog.dev/themes/${theme.id} (CC0-1.0) */\n${stylesheet(theme.document)}`,
  );
  if (theme.document.tokens.length > 0) {
    for (const kind of brandKinds) {
      await Bun.write(resolve(out, theme.id, brandFile(kind)), brandSvg(theme.document.tokens, kind, theme.meta.name));
    }
  }
  index.push({
    id: theme.id,
    ...theme.meta,
    $schema: undefined,
    json: `/t/${theme.id}.json`,
    css: `/t/${theme.id}.css`,
  });
}
await Bun.write(
  resolve(out, "index.json"),
  `${JSON.stringify({ contract: contract.source, themes: index }, null, 2)}\n`,
);
console.log(`gen-public: ${index.length} themes in app/public/t/`);
