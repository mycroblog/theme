// SPDX-License-Identifier: MIT

// Refreshes contract/tokens.json from a checkout of mycroblog/my: the overridable tokens, their kinds, defaults and
// bounds, the contrast pairs, and the limits of a theme document (ADR-0059 §2, §4, §14 of mycroblog/my). It reads the
// generated Go list and the constants of the Go domain as data; no code of mycroblog/my is copied into this repository.
//
//   bun scripts/sync-contract.ts [path to mycroblog/my]   (default: ../my)

import { resolve } from "node:path";
import type { Contract, ContrastPair, TokenKind, TokenSpec } from "../lib/contract.ts";

const myDir = resolve(process.argv[2] ?? resolve(import.meta.dir, "../../my"));
const genFile = `${myDir}/internal/domain/instance/theme_tokens.gen.go`;
const domainFile = `${myDir}/internal/domain/instance/theme.go`;

const goKinds: Record<string, TokenKind> = {
  ThemeTokenColor: "color",
  ThemeTokenLength: "length",
  ThemeTokenNumber: "number",
  ThemeTokenFontFamily: "font-family",
  ThemeTokenDuration: "duration",
};

const gen = await Bun.file(genFile).text();
const domain = await Bun.file(domainFile).text();

const tokens: TokenSpec[] = [];
for (const m of gen.matchAll(/^\t\{Name: (.+)\},$/gm)) {
  const line = `Name: ${m[1]}`;
  const field = (name: string) => {
    const f = new RegExp(`${name}: ("(?:[^"\\\\]|\\\\.)*"|[A-Za-z0-9.]+)`).exec(line);
    return f?.[1];
  };
  const name = JSON.parse(field("Name") ?? "null") as string;
  const kind = goKinds[field("Kind") ?? ""];
  if (kind === undefined) throw new Error(`${genFile}: unknown kind on ${line}`);
  const spec: TokenSpec = { name, kind };
  const light = field("Light");
  const dark = field("Dark");
  const def = field("Default");
  const min = field("Min");
  const max = field("Max");
  if (light !== undefined) spec.light = JSON.parse(light) as string;
  if (dark !== undefined) spec.dark = JSON.parse(dark) as string;
  if (def !== undefined) spec.default = JSON.parse(def) as string;
  if (min !== undefined) spec.min = Number(min);
  if (max !== undefined) spec.max = Number(max);
  tokens.push(spec);
}

const contrastPairs: ContrastPair[] = [];
for (const m of gen.matchAll(/\{FG: "([^"]+)", BG: "([^"]+)", Minimum: ([0-9.]+)\}/g)) {
  contrastPairs.push({ fg: m[1]!, bg: m[2]!, minimum: Number(m[3]) });
}

const constant = (name: string) => {
  const m = new RegExp(`\\b${name}\\s*=\\s*(\\d+)`).exec(domain);
  if (m === null) throw new Error(`${domainFile}: no constant ${name}`);
  return Number(m[1]);
};

if (tokens.length === 0 || contrastPairs.length === 0) throw new Error(`${genFile}: no tokens or no contrast pairs`);

const commit = (await Bun.$`git -C ${myDir} rev-parse HEAD`.text()).trim();

const contract: Contract = {
  source: { repository: "mycroblog/my", commit },
  limits: {
    maxOverrides: constant("MaxThemeOverrides"),
    maxFontFamilies: constant("MaxFontFamilies"),
    maxFontFamilyLength: constant("MaxFontFamilyLength"),
  },
  tokens,
  contrastPairs,
};

const out = resolve(import.meta.dir, "../contract/tokens.json");
await Bun.write(out, `${JSON.stringify(contract, null, 2)}\n`);
console.log(
  `contract: ${tokens.length} tokens, ${contrastPairs.length} pairs from mycroblog/my@${commit.slice(0, 12)}`,
);
