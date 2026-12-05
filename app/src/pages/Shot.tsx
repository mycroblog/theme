// SPDX-License-Identifier: MIT

// The bare preview of a theme in one scheme, for scripts/screenshots.ts.

import { brandUrl, themeById } from "../catalog.ts";
import { MockApp } from "../preview/MockApp.tsx";
import { ThemeScope } from "../preview/ThemeScope.tsx";

export function Shot({ id, scheme }: { id: string; scheme: "light" | "dark" }) {
  const theme = themeById.get(id);
  if (theme === undefined) return <p data-shot="missing">No theme {id}</p>;
  return (
    <ThemeScope tokens={theme.document.tokens} scheme={scheme} className="shot">
      <div data-shot="ready">
        <MockApp icon={brandUrl(theme, "icon.svg")} />
      </div>
    </ThemeScope>
  );
}
