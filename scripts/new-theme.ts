// SPDX-License-Identifier: MIT

// Starts a theme: themes/<id>/theme.json with the default colors of the contract to edit, and meta.json.
//
//   bun scripts/new-theme.ts <id> ["Name"]

import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { colorTokens } from "../lib/contract.ts";
import { themesDir } from "../lib/load.ts";
import { themeIdPattern } from "../lib/theme.ts";

const [id, name] = process.argv.slice(2);
if (id === undefined || !themeIdPattern.test(id)) {
  console.error("usage: bun run new <id> [name]   (id: lowercase words joined by -)");
  process.exit(2);
}
const dir = resolve(themesDir, id);
if (await Bun.file(resolve(dir, "theme.json")).exists()) {
  console.error(`new: ${dir} exists`);
  process.exit(1);
}
await mkdir(dir, { recursive: true });
const tokens = colorTokens.map((t) => ({ token: t.name, light: t.light, dark: t.dark }));
await Bun.write(resolve(dir, "theme.json"), `${JSON.stringify({ tokens }, null, 2)}\n`);
const meta = {
  $schema: "../../contract/meta.schema.json",
  name: name ?? id,
  description: "",
  author: { name: "" },
  tags: [],
};
await Bun.write(resolve(dir, "meta.json"), `${JSON.stringify(meta, null, 2)}\n`);
console.log(`new: ${dir}: edit theme.json and meta.json, then \`bun run validate ${id}\` and \`bun run dev\``);
