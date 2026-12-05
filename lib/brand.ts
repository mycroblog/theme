// SPDX-License-Identifier: MIT

// The mycroblog icon and wordmark in a theme's colors, as the SVGs a server takes in Server settings › Icon and logo
// (ADR-0059 §8–§10 of mycroblog/my): `icon`, `logo` and `logo_dark`. They use only elements and attributes the server's
// sanitizer keeps, have the shapes it checks, and hold no text. The admin's browser draws the PNG versions (favicons,
// PWA, apple-touch, maskable, mail, link preview) from them when it uploads them.
//
// The glyph is CC BY 4.0 (lib/brand-glyph.ts), and so is every SVG made from it; this code is MIT.
//
// The colors follow the official files: the icon is the "my" in the text on the accent over the accent, the logo is
// the "my" in the accent text, the dark logo is the "my" in the dark text; the three strokes take the accent turned
// toward warmer hues, as the official oranges are to the coral.

import { body, iconRadius, iconTransform, strokes, wordmarkViewBox } from "./brand-glyph.ts";
import { colorOf, type Scheme, type TokenOverride } from "./theme.ts";

export type BrandKind = "icon" | "logo" | "logo-dark";

export const brandKinds: readonly BrandKind[] = ["icon", "logo", "logo-dark"];

type Hsl = { h: number; s: number; l: number };

function toHsl(hex: string): Hsl {
  const [r, g, b] = [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number];
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  if (d === 0) return { h: 0, s: 0, l };
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { h: (h * 60 + 360) % 360, s, l };
}

function toHex({ h, s, l }: Hsl): string {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  const [r, g, b] =
    h < 60
      ? [c, x, 0]
      : h < 120
        ? [x, c, 0]
        : h < 180
          ? [0, c, x]
          : h < 240
            ? [0, x, c]
            : h < 300
              ? [x, 0, c]
              : [c, 0, x];
  return `#${[r, g, b]
    .map((v) =>
      Math.round((v + m) * 255)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/**
 * The three strokes' colors from `accent`: its hue turned 8° to 25° (the official oranges are the coral turned so), and
 * its lightness moved by `lifts` toward `toward`, so that they stand apart from what they sit on. A gray accent stays
 * gray and only changes lightness.
 */
export function strokeColors(
  accent: string,
  toward: string,
  lifts: readonly [number, number, number] = [0.14, 0.06, 0.1],
): [string, string, string] {
  const a = toHsl(accent);
  const dir = toHsl(toward).l >= a.l ? 1 : -1;
  const turns = [20, 8, 25];
  return lifts.map((lift, i) =>
    toHex({ h: (a.h + (a.s < 0.05 ? 0 : turns[i]!)) % 360, s: a.s, l: clamp(a.l + dir * lift, 0.08, 0.92) }),
  ) as [string, string, string];
}

const glyph = (bodyColor: string, strokeFill: readonly string[]) =>
  [
    `<path d="${body}" fill="${bodyColor}" fill-rule="evenodd"/>`,
    ...strokes.map((d, i) => `<path d="${d}" fill="${strokeFill[i]}" fill-rule="evenodd"/>`),
  ].join("\n");

/** The attribution CC BY 4.0 asks for, as an XML comment; the theme's name cannot end it. */
const notice = (what: string, theme: string) =>
  `<!-- The mycroblog ${what} in the colors of the theme "${theme.replace(/[^A-Za-z0-9 ._'-]/g, "").replaceAll("--", "-")}", by the mycroblog project, CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/), recolored by the mycroblog theme catalog. -->`;

/** The colors a kind is drawn in, for the page that shows them. */
export function brandColors(
  tokens: readonly TokenOverride[],
  kind: BrandKind,
): { body: string; strokes: string[]; background: string } {
  switch (kind) {
    case "icon": {
      const background = colorOf(tokens, "color-accent", "light");
      const fg = colorOf(tokens, "color-on-accent", "light");
      return { body: fg, strokes: strokeColors(background, fg, [0.3, 0.2, 0.25]), background };
    }
    case "logo": {
      const background = colorOf(tokens, "color-surface", "light");
      return {
        body: colorOf(tokens, "color-accent-text", "light"),
        strokes: strokeColors(colorOf(tokens, "color-accent", "light"), background),
        background,
      };
    }
    case "logo-dark": {
      const background = colorOf(tokens, "color-surface", "dark");
      return {
        body: colorOf(tokens, "color-text", "dark"),
        strokes: strokeColors(colorOf(tokens, "color-accent", "dark"), background),
        background,
      };
    }
  }
}

/** The SVG of `kind` for a theme named `name` with the overrides `tokens`. */
export function brandSvg(tokens: readonly TokenOverride[], kind: BrandKind, name: string): string {
  const c = brandColors(tokens, kind);
  const comment = notice(kind === "icon" ? "app icon" : "wordmark", name);
  if (kind === "icon") {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
${comment}
<rect x="0" y="0" width="1024" height="1024" rx="${iconRadius}" fill="${c.background}"/>
<g transform="${iconTransform}">
${glyph(c.body, c.strokes)}
</g>
</svg>
`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${wordmarkViewBox}">
${comment}
${glyph(c.body, c.strokes)}
</svg>
`;
}

/** The colors of the built-in wordmark of mycroblog/my (Wordmark-Primary-Color.svg and Wordmark-DarkBg.svg). */
const builtin = { light: "#ff6b6b", dark: "#ffffff", strokes: ["#ffb347", "#ff8265", "#ffa62b"] } as const;

/**
 * The built-in wordmark a server shows while it has no logo of its own, for `scheme`: the "my" in the coral on light
 * backgrounds and in white on dark ones, with the strokes in the official oranges.
 */
export function builtinWordmark(scheme: Scheme): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${wordmarkViewBox}">
<!-- The mycroblog wordmark, by the mycroblog project, CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). -->
${glyph(builtin[scheme], builtin.strokes)}
</svg>
`;
}

/** The file name a server's admin uploads `kind` from. */
export const brandFile = (kind: BrandKind) => `${kind}.svg`;
