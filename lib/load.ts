// SPDX-License-Identifier: MIT

// Reads the themes of themes/<id>/ from disk, for the scripts.

import { readdir } from "node:fs/promises";
import { resolve } from "node:path";
import {
  themeIdPattern,
  validateDocument,
  validateMeta,
  type Problem,
  type Theme,
  type ThemeDocument,
  type ThemeMeta,
} from "./theme.ts";

export const themesDir = resolve(import.meta.dir, "../themes");

export type LoadedTheme = { id: string; dir: string; theme?: Theme; problems: Problem[] };

async function readJson(path: string): Promise<{ value?: unknown; problem?: Problem }> {
  const file = Bun.file(path);
  if (!(await file.exists())) return { problem: { path, message: "missing" } };
  try {
    return { value: JSON.parse(await file.text()) as unknown };
  } catch (e) {
    return { problem: { path, message: `not JSON: ${(e as Error).message}` } };
  }
}

/** Every theme directory, sorted by id, with the problems of its files. */
export async function loadThemes(): Promise<LoadedTheme[]> {
  const entries = await readdir(themesDir, { withFileTypes: true });
  const ids = entries
    .filter((e) => e.isDirectory())
    .map((e) => e.name)
    .toSorted();
  const out: LoadedTheme[] = [];
  for (const id of ids) {
    const dir = resolve(themesDir, id);
    const problems: Problem[] = [];
    if (!themeIdPattern.test(id))
      problems.push({ path: id, message: "the directory name is not lowercase words joined by -" });
    const files = (await readdir(dir)).toSorted();
    for (const f of files) {
      if (f !== "theme.json" && f !== "meta.json") problems.push({ path: `${id}/${f}`, message: "unexpected file" });
    }
    const doc = await readJson(resolve(dir, "theme.json"));
    const meta = await readJson(resolve(dir, "meta.json"));
    if (doc.problem) problems.push(doc.problem);
    else problems.push(...validateDocument(doc.value).map((p) => ({ ...p, path: `${id}/theme.json ${p.path}` })));
    if (meta.problem) problems.push(meta.problem);
    else problems.push(...validateMeta(meta.value).map((p) => ({ ...p, path: `${id}/meta.json ${p.path}` })));
    const loaded: LoadedTheme = { id, dir, problems };
    if (problems.length === 0) {
      loaded.theme = { id, document: doc.value as ThemeDocument, meta: meta.value as ThemeMeta };
    }
    out.push(loaded);
  }
  return out;
}
