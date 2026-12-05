// SPDX-License-Identifier: MIT

// Checks every theme of themes/ against the contract of mycroblog/my: what `my instance theme set` would refuse, and
// the catalog's metadata. Exits 1 and lists the problems when any.
//
//   bun scripts/validate.ts [id ...]

import { loadThemes } from "../lib/load.ts";

const only = new Set(process.argv.slice(2));
const themes = (await loadThemes()).filter((t) => only.size === 0 || only.has(t.id));
if (only.size > 0 && themes.length !== only.size) {
  console.error(`validate: no theme named ${[...only].filter((id) => !themes.some((t) => t.id === id)).join(", ")}`);
  process.exit(1);
}
let failed = 0;
for (const t of themes) {
  if (t.problems.length === 0) {
    console.log(`ok   ${t.id}`);
    continue;
  }
  failed++;
  console.log(`FAIL ${t.id}`);
  for (const p of t.problems) console.log(`     ${p.path}: ${p.message}`);
}
console.log(`\n${themes.length - failed} of ${themes.length} themes pass`);
if (failed > 0) process.exit(1);
