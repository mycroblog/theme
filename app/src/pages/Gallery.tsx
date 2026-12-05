// SPDX-License-Identifier: MIT

import { useState } from "react";
import { allTags, themes } from "../catalog.ts";
import { MiniPreview } from "../parts.tsx";
import { Link } from "../router.tsx";

export function Gallery() {
  const [tag, setTag] = useState<string | undefined>();
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const shown = themes.filter(
    (t) =>
      (tag === undefined || t.meta.tags.includes(tag)) &&
      (q === "" || `${t.meta.name} ${t.meta.description} ${t.meta.author.name}`.toLowerCase().includes(q)),
  );
  return (
    <>
      <section className="hero">
        <h1>Themes for mycroblog</h1>
        <p>
          Each theme overrides the design tokens a mycroblog server lets its admins change: colors for light and dark,
          type, corners. Every one here passes the checks a server makes, contrast included. Preview one, then apply it
          with the CLI or the admin&rsquo;s <em>Theme file</em>.
        </p>
      </section>
      <div className="filters">
        <input
          className="search"
          type="search"
          placeholder="Search themes"
          aria-label="Search themes"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div className="tags" role="group" aria-label="Filter by tag">
          <button type="button" className={`tag ${tag === undefined ? "is-on" : ""}`} onClick={() => setTag(undefined)}>
            All
          </button>
          {allTags.map((t) => (
            <button
              type="button"
              key={t}
              className={`tag ${tag === t ? "is-on" : ""}`}
              aria-pressed={tag === t}
              onClick={() => setTag(tag === t ? undefined : t)}
            >
              {t}
            </button>
          ))}
        </div>
      </div>
      <ul className="grid">
        {shown.map((t) => (
          <li key={t.id}>
            <Link href={`/themes/${t.id}`} className="card">
              <MiniPreview tokens={t.document.tokens} />
              <div className="card-body">
                <h2>{t.meta.name}</h2>
                <p>{t.meta.description}</p>
                <p className="by">by {t.meta.author.name}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
      {shown.length === 0 && <p className="empty">No theme matches.</p>}
    </>
  );
}
