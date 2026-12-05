// SPDX-License-Identifier: MIT

// The themes of themes/<id>/, bundled at build time.

import type { Theme, ThemeDocument, ThemeMeta } from "../../lib/theme.ts";

const documents = import.meta.glob<ThemeDocument>("../../themes/*/theme.json", { eager: true, import: "default" });
const metas = import.meta.glob<ThemeMeta>("../../themes/*/meta.json", { eager: true, import: "default" });

const idOf = (path: string) => path.split("/").at(-2) ?? "";

/** Every theme, Default first and then by name. */
export const themes: Theme[] = Object.entries(documents)
  .map(([path, document]) => {
    const id = idOf(path);
    const meta = metas[path.replace(/theme\.json$/, "meta.json")];
    if (meta === undefined) throw new Error(`${id}: no meta.json`);
    return { id, document, meta };
  })
  .toSorted((a, b) => (a.id === "default" ? -1 : b.id === "default" ? 1 : a.meta.name.localeCompare(b.meta.name)));

export const themeById = new Map(themes.map((t) => [t.id, t]));

export const allTags = [...new Set(themes.flatMap((t) => t.meta.tags))].toSorted();

/** The URL of a theme's file of the mark (lib/brand.ts), written by scripts/gen-public.ts; none for Default. */
export const brandUrl = (theme: Theme, file: string) =>
  theme.document.tokens.length === 0 ? undefined : `/t/${theme.id}/${file}`;

/** Where the site is served, for the commands it shows. */
export const siteOrigin = "https://themes.mycroblog.dev";
