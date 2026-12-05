// SPDX-License-Identifier: MIT

// Applies a theme the way a server does: every token as a custom property, colors as light-dark(), on an element
// whose color-scheme picks the light or the dark value. Tokens not overridden keep the contract's defaults.

import type { CSSProperties, ReactNode } from "react";
import { allDeclarations, type Scheme, type TokenOverride } from "../../../lib/theme.ts";

export function ThemeScope({
  tokens,
  scheme,
  className,
  children,
}: {
  tokens: readonly TokenOverride[];
  scheme: Scheme;
  className?: string;
  children: ReactNode;
}) {
  const style = Object.fromEntries(allDeclarations(tokens)) as CSSProperties;
  return (
    <div className={`theme-scope ${className ?? ""}`} data-scheme={scheme} style={{ ...style, colorScheme: scheme }}>
      {children}
    </div>
  );
}
