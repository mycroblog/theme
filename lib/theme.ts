// SPDX-License-Identifier: MIT

// A theme: the document `my instance theme set` and the admin's Theme file read ({"tokens": [...]}), and the catalog's
// metadata about it. The values here follow the published rules of mycroblog/my (docs/operations/instance-settings.md,
// "Theme"), reimplemented so that a theme in this catalog is one a server accepts.

import { contract, tokensByName, type ContrastPair, type TokenSpec } from "./contract.ts";

export type Scheme = "light" | "dark";

export type TokenOverride = { token: string; light?: string; dark?: string; value?: string };

export type ThemeDocument = { tokens: TokenOverride[] };

export type ThemeMeta = {
  name: string;
  description: string;
  author: { name: string; url?: string };
  tags: string[];
  /** The fonts a viewer needs installed for the font overrides to show; a server serves no web fonts. */
  fonts?: string[];
};

export type Theme = { id: string; document: ThemeDocument; meta: ThemeMeta };

export type Problem = { path: string; message: string };

const hexColor = /^#[0-9a-f]{6}$/;
const length = /^(?:0|(\d{1,3}(?:\.\d{1,4})?|\.\d{1,4})(rem|px))$/;
const number = /^\d{1,2}(?:\.\d{1,4})?$/;
const duration = /^(\d{1,5}(?:\.\d{1,3})?)(ms|s)$/;
// The same character classes as the server: control characters cannot appear in a family name.
// oxlint-disable-next-line no-control-regex
const quotedFamily = /^(?:"[^"\\;{}<>\x00-\x1f]{1,100}"|'[^'\\;{}<>\x00-\x1f]{1,100}')$/;
const plainFamily = /^-?[A-Za-z_][A-Za-z0-9_-]*(?: -?[A-Za-z_][A-Za-z0-9_-]*)*$/;
const genericFamilies = new Set([
  "serif",
  "sans-serif",
  "monospace",
  "cursive",
  "fantasy",
  "system-ui",
  "ui-serif",
  "ui-sans-serif",
  "ui-monospace",
  "ui-rounded",
  "math",
  "emoji",
  "fangsong",
]);
const reservedFamilyWords = new Set(["inherit", "initial", "unset", "revert", "revert-layer", "default"]);

export const themeIdPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** Whether `v` is a font-family list a server accepts: family names only, no generic family, no CSS-wide keyword. */
export function validFontFamily(v: string): boolean {
  if (v === "" || [...v].length > contract.limits.maxFontFamilyLength) return false;
  const families = v.split(",");
  if (families.length > contract.limits.maxFontFamilies) return false;
  return families.every((raw) => {
    const f = raw.trim();
    if (quotedFamily.test(f)) return true;
    if (!plainFamily.test(f) || f.length > 100 || genericFamilies.has(f.toLowerCase())) return false;
    return f.split(" ").every((w) => !reservedFamilyWords.has(w.toLowerCase()));
  });
}

/** The problem with the value `v` of a token that is not a color, or none. */
function valueProblem(t: TokenSpec, v: string): string | undefined {
  const inRange = (n: number) => n >= (t.min ?? -Infinity) && n <= (t.max ?? Infinity);
  const range = `out of range ${t.min} to ${t.max}`;
  switch (t.kind) {
    case "length": {
      const m = length.exec(v);
      if (m === null) return "not a length: 0, or rem / px";
      const n = m[1] === undefined ? 0 : Number(m[1]) / (m[2] === "px" ? 16 : 1);
      return inRange(n) ? undefined : `${range} rem`;
    }
    case "number":
      if (!number.test(v)) return "not a number";
      return inRange(Number(v)) ? undefined : range;
    case "duration": {
      const m = duration.exec(v);
      if (m === null) return "not a duration: ms or s";
      const n = Number(m[1]) * (m[2] === "s" ? 1000 : 1);
      return inRange(n) ? undefined : `${range} ms`;
    }
    case "font-family":
      return validFontFamily(v)
        ? undefined
        : "not a list of family names (no generic family such as sans-serif; quote a name with a word that starts with a digit)";
    case "color":
      return "a color takes light and dark";
  }
}

/** The color of token `name` in `scheme`, overridden or the default. */
export function colorOf(overrides: readonly TokenOverride[], name: string, scheme: Scheme): string {
  const o = overrides.find((v) => v.token === name);
  const spec = tokensByName.get(name);
  return (o?.[scheme] ?? spec?.[scheme] ?? "#000000").toLowerCase();
}

const channel = (s: string, i: number) => {
  const c = Number.parseInt(s.slice(i, i + 2), 16) / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};

/** The relative luminance of #rrggbb (WCAG 2.2). */
export const luminance = (hex: string) =>
  0.2126 * channel(hex, 1) + 0.7152 * channel(hex, 3) + 0.0722 * channel(hex, 5);

/** The WCAG 2.2 contrast ratio of two opaque #rrggbb colors, from 1 to 21. */
export function contrastRatio(fg: string, bg: string): number {
  const a = luminance(fg);
  const b = luminance(bg);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

export type ContrastResult = ContrastPair & { scheme: Scheme; fgColor: string; bgColor: string; ratio: number };

/** Every contrast pair in both schemes with the overrides and the defaults of the tokens not overridden. */
export function contrastResults(overrides: readonly TokenOverride[]): ContrastResult[] {
  const out: ContrastResult[] = [];
  for (const scheme of ["light", "dark"] as const) {
    for (const p of contract.contrastPairs) {
      const fgColor = colorOf(overrides, p.fg, scheme);
      const bgColor = colorOf(overrides, p.bg, scheme);
      out.push({ ...p, scheme, fgColor, bgColor, ratio: contrastRatio(fgColor, bgColor) });
    }
  }
  return out;
}

/**
 * The problems a server would refuse the theme document `doc` for, as `my instance theme set` reads it: a shape other
 * than {"tokens": [...]}, unknown members, too many overrides, unknown or repeated tokens, values without the shape or
 * out of the bounds of their kind, and contrast pairs below their minimum. Colors must also be lowercase, the form a
 * server stores, so that the catalog's files are canonical.
 */
export function validateDocument(doc: unknown): Problem[] {
  if (!isRecord(doc)) return [{ path: "", message: 'not a JSON object {"tokens": [...]}' }];
  const problems: Problem[] = [];
  for (const key of Object.keys(doc)) {
    if (key !== "tokens") problems.push({ path: key, message: "unknown member: the CLI refuses it" });
  }
  const tokens = doc["tokens"];
  if (!Array.isArray(tokens)) return [...problems, { path: "tokens", message: "not an array" }];
  if (tokens.length > contract.limits.maxOverrides) {
    problems.push({ path: "tokens", message: `more than ${contract.limits.maxOverrides} overrides` });
  }
  const seen = new Set<string>();
  const parsed: TokenOverride[] = [];
  tokens.forEach((entry: unknown, i) => {
    const path = `tokens[${i}]`;
    if (!isRecord(entry) || typeof entry["token"] !== "string") {
      problems.push({ path, message: 'not an object with a string "token"' });
      return;
    }
    const name = entry["token"];
    const at = `${path} ${name}`;
    for (const key of Object.keys(entry)) {
      if (!["token", "light", "dark", "value"].includes(key)) {
        problems.push({ path: at, message: `unknown member "${key}": the CLI refuses it` });
      } else if (typeof entry[key] !== "string") {
        problems.push({ path: at, message: `"${key}" is not a string` });
      }
    }
    const spec = tokensByName.get(name);
    if (spec === undefined) {
      problems.push({ path: at, message: "not a token a theme can override" });
      return;
    }
    if (seen.has(name)) {
      problems.push({ path: at, message: "repeated" });
      return;
    }
    seen.add(name);
    const { light, dark, value } = entry as TokenOverride;
    if (spec.kind === "color") {
      if (value !== undefined) problems.push({ path: at, message: 'a color takes "light" and "dark", not "value"' });
      let ok = true;
      for (const [scheme, v] of [
        ["light", light],
        ["dark", dark],
      ] as const) {
        if (typeof v !== "string" || !hexColor.test(v)) {
          problems.push({ path: `${at}.${scheme}`, message: "not a lowercase #rrggbb color" });
          ok = false;
        }
      }
      if (ok) parsed.push({ token: name, light: light!, dark: dark! });
    } else {
      if (light !== undefined || dark !== undefined) {
        problems.push({ path: at, message: `a ${spec.kind} takes "value", not "light" / "dark"` });
      }
      const v = typeof value === "string" ? value : "";
      const problem = valueProblem(spec, v);
      if (problem !== undefined) problems.push({ path: `${at}.value`, message: problem });
      else if (v !== v.trim().split(/\s+/).join(" ")) {
        problems.push({ path: `${at}.value`, message: "not in canonical form (single spaces, no padding)" });
      }
    }
  });
  // Contrast is checked only when every value parsed, as the server does, so that a malformed color is reported once.
  if (problems.length === 0) {
    for (const r of contrastResults(parsed)) {
      if (r.ratio < r.minimum) {
        problems.push({
          path: `contrast ${r.scheme}`,
          message: `${r.fg} ${r.fgColor} on ${r.bg} ${r.bgColor} is ${(Math.floor(r.ratio * 100) / 100).toFixed(2)}:1, below ${r.minimum}:1`,
        });
      }
    }
  }
  return problems;
}

/** The problems with the catalog metadata `meta`. */
export function validateMeta(meta: unknown): Problem[] {
  if (!isRecord(meta)) return [{ path: "", message: "not a JSON object" }];
  const problems: Problem[] = [];
  const allowed = ["$schema", "name", "description", "author", "tags", "fonts"];
  for (const key of Object.keys(meta)) {
    if (!allowed.includes(key)) problems.push({ path: key, message: "unknown member" });
  }
  const str = (v: unknown, path: string, max: number, required = true) => {
    if (v === undefined && !required) return;
    if (typeof v !== "string" || v.trim() === "" || [...v].length > max) {
      problems.push({ path, message: `a string of 1 to ${max} characters` });
    }
  };
  str(meta["name"], "name", 60);
  str(meta["description"], "description", 280);
  const author = meta["author"];
  if (!isRecord(author)) problems.push({ path: "author", message: 'an object {"name", "url"?}' });
  else {
    str(author["name"], "author.name", 100);
    str(author["url"], "author.url", 300, false);
    if (typeof author["url"] === "string" && !/^https:\/\/\S+$/.test(author["url"])) {
      problems.push({ path: "author.url", message: "an https URL" });
    }
    for (const key of Object.keys(author)) {
      if (key !== "name" && key !== "url") problems.push({ path: `author.${key}`, message: "unknown member" });
    }
  }
  const tags = meta["tags"];
  if (!Array.isArray(tags) || tags.length > 8 || tags.some((t) => typeof t !== "string" || !themeIdPattern.test(t))) {
    problems.push({ path: "tags", message: "up to 8 tags, each lowercase words joined by -" });
  }
  const fonts = meta["fonts"];
  if (fonts !== undefined && (!Array.isArray(fonts) || fonts.some((f) => typeof f !== "string" || f === ""))) {
    problems.push({ path: "fonts", message: "a list of font names" });
  }
  return problems;
}

/** The stylesheet a server serves for the overrides: a :root rule, colors as light-dark(), in the contract's order. */
export function stylesheet(doc: ThemeDocument, selector = ":root"): string {
  const decls = cssDeclarations(doc.tokens);
  if (decls.length === 0) return "";
  return `${selector} {\n${decls.map(([k, v]) => `  ${k}: ${v};`).join("\n")}\n}\n`;
}

/** The custom properties of the overrides, in the contract's order. */
export function cssDeclarations(overrides: readonly TokenOverride[]): [string, string][] {
  const out: [string, string][] = [];
  for (const spec of contract.tokens) {
    const o = overrides.find((v) => v.token === spec.name);
    if (o === undefined) continue;
    out.push([`--${spec.name}`, spec.kind === "color" ? `light-dark(${o.light}, ${o.dark})` : (o.value ?? "")]);
  }
  return out;
}

/** The custom properties of every token: the overrides, and the defaults of the rest. */
export function allDeclarations(overrides: readonly TokenOverride[]): [string, string][] {
  return contract.tokens.map((spec) => {
    const o = overrides.find((v) => v.token === spec.name);
    if (spec.kind === "color")
      return [`--${spec.name}`, `light-dark(${o?.light ?? spec.light}, ${o?.dark ?? spec.dark})`];
    return [`--${spec.name}`, o?.value ?? spec.default ?? ""];
  });
}
