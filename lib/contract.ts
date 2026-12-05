// SPDX-License-Identifier: MIT

// The contract of a theme with mycroblog/my: which tokens a server lets a theme override, their kinds, defaults and
// bounds, and the contrast pairs it checks. contract/tokens.json is a snapshot of it (scripts/sync-contract.ts).

import data from "../contract/tokens.json" with { type: "json" };

export type TokenKind = "color" | "length" | "number" | "font-family" | "duration";

export type TokenSpec = {
  /** The token's name without the leading `--` (`color-accent`). */
  name: string;
  kind: TokenKind;
  /** A color's default in each scheme, #rrggbb. */
  light?: string;
  dark?: string;
  /** Another kind's default, as the stylesheet writes it. */
  default?: string;
  /** The bounds of a length (rem), a number, or a duration (ms). */
  min?: number;
  max?: number;
};

export type ContrastPair = { fg: string; bg: string; minimum: number };

export type Contract = {
  source: { repository: string; commit: string };
  limits: { maxOverrides: number; maxFontFamilies: number; maxFontFamilyLength: number };
  tokens: TokenSpec[];
  contrastPairs: ContrastPair[];
};

export const contract = data as Contract;

export const tokensByName: ReadonlyMap<string, TokenSpec> = new Map(contract.tokens.map((t) => [t.name, t]));

export const colorTokens = contract.tokens.filter((t) => t.kind === "color");
