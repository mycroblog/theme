// SPDX-License-Identifier: MIT

import { describe, expect, test } from "bun:test";
import { brandKinds, brandSvg, builtinWordmark, strokeColors } from "./brand.ts";
import { contrastRatio } from "./theme.ts";

// What the server's sanitizer keeps (internal/domain/instance/brand_svg.go of mycroblog/my); the output must need no
// change from it, so that the upload reports nothing dropped.
const elements = new Set(["svg", "g", "defs", "path", "rect", "title", "desc"]);
const attributes = new Set([
  "xmlns",
  "viewBox",
  "d",
  "fill",
  "fill-rule",
  "transform",
  "x",
  "y",
  "width",
  "height",
  "rx",
]);

const theme = [
  { token: "color-accent", light: "#0f7aa8", dark: "#3cc3e8" },
  { token: "color-on-accent", light: "#ffffff", dark: "#04151d" },
];

describe.each(brandKinds)("%s", (kind) => {
  const svg = brandSvg(theme, kind, 'Deep <Sea> -- "x"');
  test("uses only what the server keeps", () => {
    for (const [, name, attrs] of svg.matchAll(/<([a-zA-Z]+)([^>]*)>/g)) {
      expect(elements.has(name!)).toBe(true);
      for (const [, attr] of attrs!.matchAll(/([a-zA-Z:-]+)="/g)) expect(attributes.has(attr!)).toBe(true);
    }
    expect(svg).not.toContain("<text");
    expect(svg).not.toContain("url(");
    expect(new TextEncoder().encode(svg).length).toBeLessThan(128 << 10);
  });
  test("has the shape of its kind", () => {
    const [, , w, h] = /viewBox="([^"]+)"/.exec(svg)![1]!.split(" ").map(Number) as [number, number, number, number];
    if (kind === "icon") expect(w / h).toBe(1);
    else {
      expect(w / h).toBeGreaterThanOrEqual(1);
      expect(w / h).toBeLessThanOrEqual(8);
    }
  });
  test("keeps the theme's name from ending the comment", () => {
    expect(svg.match(/--/g)?.length).toBe(2);
    expect(svg).not.toContain("<Sea>");
  });
});

test("the icon's glyph is the text on the accent, which a server holds to 4.5:1", () => {
  const svg = brandSvg(theme, "icon", "x");
  expect(svg).toContain('<rect x="0" y="0" width="1024" height="1024" rx="216" fill="#0f7aa8"/>');
  expect(svg).toContain('fill="#ffffff" fill-rule="evenodd"');
  expect(contrastRatio("#ffffff", "#0f7aa8")).toBeGreaterThanOrEqual(4.5);
});

test("strokes move toward the color they stand on, and a gray stays gray", () => {
  const [a] = strokeColors("#808080", "#ffffff");
  expect(a).toMatch(/^#([0-9a-f]{2})\1\1$/);
  expect(Number.parseInt(a.slice(1, 3), 16)).toBeGreaterThan(0x80);
  expect(Number.parseInt(strokeColors("#808080", "#000000")[0].slice(1, 3), 16)).toBeLessThan(0x80);
});

test("the built-in wordmark has the official colors", () => {
  expect(builtinWordmark("light")).toContain('fill="#ff6b6b"');
  expect(builtinWordmark("dark")).toContain('fill="#ffffff"');
  expect(builtinWordmark("dark")).toContain('fill="#ffb347"');
});
