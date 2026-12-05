// SPDX-License-Identifier: MIT

import { useEffect } from "react";
import { contract } from "../../lib/contract.ts";
import { Gallery } from "./pages/Gallery.tsx";
import { NotFound } from "./pages/NotFound.tsx";
import { Playground } from "./pages/Playground.tsx";
import { Shot } from "./pages/Shot.tsx";
import { ThemePage } from "./pages/ThemePage.tsx";
import { Link, useRoute } from "./router.tsx";

export function App() {
  const route = useRoute();
  useEffect(() => {
    if (route.page === "gallery") document.title = "mycroblog themes";
  }, [route]);
  if (route.page === "shot") return <Shot id={route.id} scheme={route.scheme} />;
  return (
    <div className="site">
      <header className="site-header">
        <Link href="/" className="site-name">
          <img src="/brand/wordmark.svg" alt="my" width="66" height="38" /> themes
        </Link>
        <nav>
          <Link href="/">Themes</Link>
          <Link href="/playground">Playground</Link>
          <a href="https://github.com/mycroblog/theme">GitHub</a>
        </nav>
      </header>
      <main className="site-main">
        {route.page === "gallery" && <Gallery />}
        {route.page === "theme" && <ThemePage key={route.id} id={route.id} />}
        {route.page === "playground" && <Playground />}
        {route.page === "not-found" && <NotFound />}
      </main>
      <footer className="site-footer">
        <p>
          Themes are CC0: use them anywhere, no credit needed. The site&rsquo;s code is MIT. The mycroblog wordmark and
          icon are by the mycroblog project, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>,
          recolored in a rainbow (
          <a href="https://github.com/mycroblog/theme/blob/main/app/public/brand/README.md">about the brand files</a>).
          Checked against the tokens of mycroblog/my at{" "}
          <a href={`https://github.com/${contract.source.repository}/commit/${contract.source.commit}`}>
            {contract.source.commit.slice(0, 7)}
          </a>
          .
        </p>
      </footer>
    </div>
  );
}
