// SPDX-License-Identifier: MIT

import { describe, expect, test } from "bun:test";
import { contract } from "./contract.ts";
import {
  contrastRatio,
  contrastResults,
  stylesheet,
  validFontFamily,
  validateDocument,
  validateMeta,
} from "./theme.ts";

describe("contrastRatio", () => {
  test.each([
    ["#000000", "#ffffff", 21],
    ["#ffffff", "#ffffff", 1],
    ["#777777", "#ffffff", 4.48],
  ])("%s on %s is %d", (fg, bg, want) => {
    expect(contrastRatio(fg, bg)).toBeCloseTo(want, 2);
  });
});

describe("contract", () => {
  test("the defaults hold every contrast pair", () => {
    expect(contrastResults([]).filter((r) => r.ratio < r.minimum)).toEqual([]);
  });
  test("every pair names color tokens", () => {
    const colors = new Set(contract.tokens.filter((t) => t.kind === "color").map((t) => t.name));
    for (const p of contract.contrastPairs) {
      expect(colors.has(p.fg)).toBe(true);
      expect(colors.has(p.bg)).toBe(true);
    }
  });
});

describe("validFontFamily", () => {
  test.each([
    ['"M PLUS 1p"', true],
    ["Inter, 'Noto Serif JP'", true],
    ["-apple-system", true],
    ["sans-serif", false],
    ["Inter, serif", false],
    ['"serif"', true],
    ["M PLUS 1p", false],
    ["Noto inherit", false],
    ["Inter;", false],
    ["", false],
  ])("%s is %p", (v, want) => {
    expect(validFontFamily(v)).toBe(want);
  });
});

const messages = (doc: unknown) => validateDocument(doc).map((p) => `${p.path}: ${p.message}`);

describe("validateDocument", () => {
  test("the example of the documentation passes", () => {
    expect(
      messages({
        tokens: [
          { token: "color-accent", light: "#ff8a80", dark: "#ff8a80" },
          { token: "radius-control", value: "0.25rem" },
        ],
      }),
    ).toEqual([]);
  });
  test("no tokens is the default theme", () => {
    expect(messages({ tokens: [] })).toEqual([]);
  });
  test("refuses what the CLI refuses", () => {
    expect(messages([])).toEqual([': not a JSON object {"tokens": [...]}']);
    expect(messages({ tokens: [], name: "x" })).toEqual(["name: unknown member: the CLI refuses it"]);
    expect(messages({ tokens: [{ token: "color-accent", light: "#ff8a80", dark: "#ff8a80", note: "x" }] })).toEqual([
      'tokens[0] color-accent: unknown member "note": the CLI refuses it',
    ]);
  });
  test("refuses unknown and repeated tokens", () => {
    expect(
      messages({
        tokens: [
          { token: "color-avatar-1", light: "#000000", dark: "#000000" },
          { token: "radius-control", value: "0" },
          { token: "radius-control", value: "0" },
        ],
      }),
    ).toEqual(["tokens[0] color-avatar-1: not a token a theme can override", "tokens[2] radius-control: repeated"]);
  });
  test("checks the shape and range of each kind", () => {
    expect(
      messages({
        tokens: [
          { token: "color-accent", light: "#FF8A80", dark: "red" },
          { token: "radius-control", value: "33px" },
          { token: "text-body", value: "1em" },
          { token: "text-body--line-height", value: "3" },
          { token: "duration-spin", value: "1.5s" },
          { token: "font-sans-override", value: "sans-serif" },
        ],
      }),
    ).toEqual([
      "tokens[0] color-accent.light: not a lowercase #rrggbb color",
      "tokens[0] color-accent.dark: not a lowercase #rrggbb color",
      "tokens[1] radius-control.value: out of range 0 to 2 rem",
      "tokens[2] text-body.value: not a length: 0, or rem / px",
      "tokens[3] text-body--line-height.value: out of range 1 to 2.5",
      "tokens[4] duration-spin.value: out of range 0 to 1000 ms",
      expect.stringContaining("tokens[5] font-sans-override.value: not a list of family names") as unknown as string,
    ]);
  });
  test("checks contrast with the defaults, in both schemes", () => {
    const problems = messages({ tokens: [{ token: "color-text", light: "#eeeeee", dark: "#f2e9e7" }] });
    expect(problems.length).toBeGreaterThan(0);
    expect(problems.every((p) => p.startsWith("contrast light: color-text #eeeeee on "))).toBe(true);
  });
});

describe("validateMeta", () => {
  test("a complete meta passes", () => {
    expect(
      validateMeta({
        name: "Sea",
        description: "Blue.",
        author: { name: "a", url: "https://example.com" },
        tags: ["blue"],
      }),
    ).toEqual([]);
  });
  test("refuses missing and unknown members", () => {
    expect(validateMeta({ name: "", author: {}, tags: ["Blue"], extra: 1 }).map((p) => p.path)).toEqual([
      "extra",
      "name",
      "description",
      "author.name",
      "tags",
    ]);
  });
});

test("stylesheet writes colors as light-dark() in the contract's order", () => {
  expect(
    stylesheet({
      tokens: [
        { token: "radius-control", value: "0" },
        { token: "color-accent", light: "#ff8a80", dark: "#ff8a80" },
      ],
    }),
  ).toBe(":root {\n  --color-accent: light-dark(#ff8a80, #ff8a80);\n  --radius-control: 0;\n}\n");
});
