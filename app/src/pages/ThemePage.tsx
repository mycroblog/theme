// SPDX-License-Identifier: MIT

import { useEffect, useState } from "react";
import { stylesheet } from "../../../lib/theme.ts";
import { brandUrl, themeById } from "../catalog.ts";
import { ApplySection, BrandSection, ContrastTable, CopyButton, TokenTable } from "../parts.tsx";
import { MockApp } from "../preview/MockApp.tsx";
import { ThemeScope } from "../preview/ThemeScope.tsx";
import { Link } from "../router.tsx";
import { NotFound } from "./NotFound.tsx";

type View = "both" | "light" | "dark";

export function ThemePage({ id }: { id: string }) {
  const theme = themeById.get(id);
  const [view, setView] = useState<View>("both");
  useEffect(() => {
    if (theme !== undefined) document.title = `${theme.meta.name} — mycroblog themes`;
  }, [theme]);
  if (theme === undefined) return <NotFound />;
  const { meta, document: doc } = theme;
  const css = stylesheet(doc);
  return (
    <article className="theme-page">
      <header className="theme-head">
        <div>
          <h1>{meta.name}</h1>
          <p>{meta.description}</p>
          <p className="by">
            by {meta.author.url === undefined ? meta.author.name : <a href={meta.author.url}>{meta.author.name}</a>}
            {" · "}
            {meta.tags.map((t) => (
              <span key={t} className="tag static">
                {t}
              </span>
            ))}
          </p>
          {meta.fonts !== undefined && (
            <p className="note">
              Uses fonts a server does not serve: {meta.fonts.join(", ")}. Viewers without them installed see the
              default fonts.
            </p>
          )}
        </div>
        <div className="row">
          <Link className="button" href={`/playground?from=${theme.id}`}>
            Open in playground
          </Link>
        </div>
      </header>

      <div className="segmented" role="radiogroup" aria-label="Color scheme">
        {(
          [
            ["both", "Side by side"],
            ["light", "Light"],
            ["dark", "Dark"],
          ] as const
        ).map(([v, label]) => (
          <button type="button" key={v} role="radio" aria-checked={view === v} onClick={() => setView(v)}>
            {label}
          </button>
        ))}
      </div>

      <div className={`stage stage-${view}`}>
        {(view === "both" ? (["light", "dark"] as const) : [view]).map((scheme) => (
          <ThemeScope key={scheme} tokens={doc.tokens} scheme={scheme} className="stage-pane">
            <MockApp compact={view === "both"} icon={brandUrl(theme, "icon.svg")} />
          </ThemeScope>
        ))}
      </div>

      <section>
        <h2>Apply it</h2>
        <ApplySection id={theme.id} doc={doc} />
      </section>
      <section>
        <h2>Icon and logo</h2>
        <BrandSection theme={theme} />
      </section>
      <section>
        <h2>Contrast</h2>
        <p>
          The pairs a server checks when it saves a theme (WCAG 2.2), with the defaults of the tokens not overridden.
        </p>
        <ContrastTable tokens={doc.tokens} />
      </section>
      <section>
        <h2>Tokens</h2>
        <TokenTable tokens={doc.tokens} />
      </section>
      <section>
        <h2>Stylesheet</h2>
        <p>What the server serves at /theme/&lt;revision&gt;.css once published.</p>
        {css === "" ? (
          <p className="note">No overrides: the server serves no stylesheet.</p>
        ) : (
          <>
            <pre className="code">{css}</pre>
            <CopyButton text={css} label="Copy CSS" />
          </>
        )}
      </section>
    </article>
  );
}
