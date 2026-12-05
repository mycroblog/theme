// SPDX-License-Identifier: MIT

// A mock of a microblog's screens, drawn only from the token names a mycroblog theme overrides (preview.css), so that
// it shows what a theme changes: surfaces and their hover and pressed states, text and muted text, the accent and the
// text on it, links, quotes, controls and overlays, the type scale, the fonts and the spinner. It is not the client of
// mycroblog and holds none of its code; the layout is the catalog's own.

const posts = [
  {
    name: "Mika",
    handle: "@mika@example.social",
    time: "3m",
    hue: 12,
    body: "Baked a loaf of shokupan this morning. The crumb came out so soft that I could not stop at one slice.",
    reactions: [
      ["🍞", 12],
      ["✨", 4],
    ],
    reacted: 0,
  },
  {
    name: "Ren",
    handle: "@ren@mycroblog.example",
    time: "18m",
    hue: 200,
    body: "夜の湖、風がなくて水面が鏡みたいだった。",
    quote: { name: "Aoi", text: "Anyone up for a walk around the lake tonight? Meet at the north pier at nine." },
    reactions: [["🌙", 7]],
    reacted: -1,
  },
  {
    name: "Sam",
    handle: "@sam@example.net",
    time: "1h",
    hue: 140,
    body: "Upgraded our server to the new release. Run this before you restart:",
    code: "my migrate up && my serve",
    link: "Release notes",
    reactions: [
      ["👍", 21],
      ["🎉", 9],
      ["👀", 2],
    ],
    reacted: 1,
  },
] as const;

function Avatar({ name, hue }: { name: string; hue: number }) {
  return (
    <span className="m-avatar" style={{ background: `hsl(${hue} 55% 55%)` }} aria-hidden="true">
      {name.slice(0, 1)}
    </span>
  );
}

function Icon({ d }: { d: string }) {
  return (
    <svg className="m-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

const icons = {
  home: "M3 11 12 3l9 8v10h-6v-6H9v6H3z",
  bell: "M12 3a6 6 0 0 0-6 6v4l-2 3h16l-2-3V9a6 6 0 0 0-6-6zm-2 15a2 2 0 0 0 4 0",
  search: "M10 3a7 7 0 1 0 4.2 12.6L20 21.4 21.4 20l-5.8-5.8A7 7 0 0 0 10 3zm0 2a5 5 0 1 1 0 10 5 5 0 0 1 0-10z",
  user: "M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21a8 8 0 0 1 16 0z",
  gear: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm9 4-2-1 .4-2.3-2-2L15 7l-1-2h-4L9 7l-2.4-.3-2 2L5 11l-2 1 2 1-.4 2.3 2 2L9 17l1 2h4l1-2 2.4.3 2-2L19 13z",
  reply: "M10 6 4 12l6 6v-4c5 0 8 1 10 5-1-6-4-10-10-10z",
  boost: "M7 7h10v4l4-5-4-5v4H5v6h2zm10 10H7v-4l-4 5 4 5v-4h12v-6h-2z",
  plus: "M11 5h2v6h6v2h-6v6h-2v-6H5v-2h6z",
};

/** The mock screen: a navigation column, a timeline with a composer, and a side column with a menu and a dialog. */
/**
 * The mock screen. `logos` take the place of the mark at the top of the navigation, as a server shows its logo there
 * (the dark logo on dark backgrounds), or the built-in wordmark while it has none; the server's name is only the link's
 * label then, as on a server.
 */
export function MockApp({ compact = false, logos }: { compact?: boolean; logos: { light: string; dark: string } }) {
  return (
    <div className={`m-app ${compact ? "m-compact" : ""}`}>
      <nav className="m-nav" aria-label="Mock navigation">
        <span className="m-brand" role="img" aria-label="example.social">
          <img className="m-logo m-logo-light" src={logos.light} alt="" />
          <img className="m-logo m-logo-dark" src={logos.dark} alt="" />
        </span>
        {(
          [
            ["home", "Home", true],
            ["bell", "Notifications", false],
            ["search", "Explore", false],
            ["user", "Profile", false],
            ["gear", "Settings", false],
          ] as const
        ).map(([name, label, current]) => (
          <span key={label} className={`m-nav-item ${current ? "is-current" : ""}`}>
            <Icon d={icons[name]} />
            <span>{label}</span>
            {name === "bell" && <span className="m-badge">3</span>}
          </span>
        ))}
        <button type="button" className="m-button m-primary m-wide">
          <Icon d={icons.plus} /> New post
        </button>
      </nav>

      <main className="m-main">
        <header className="m-header">
          <h2 className="m-headline">Home</h2>
          <div className="m-tabs" role="tablist">
            <span className="m-tab is-current">Following</span>
            <span className="m-tab">This server</span>
            <span className="m-tab">Lists</span>
          </div>
        </header>

        <div className="m-composer">
          <Avatar name="You" hue={30} />
          <div className="m-composer-body">
            <div className="m-input" aria-hidden="true">
              What&rsquo;s happening?
            </div>
            <div className="m-row m-end">
              <span className="m-caption">280</span>
              <button type="button" className="m-button m-secondary">
                Draft
              </button>
              <button type="button" className="m-button m-primary">
                Post
              </button>
            </div>
          </div>
        </div>

        {posts.map((p, i) => (
          <article key={p.handle} className={`m-post ${i === 1 ? "is-hover" : ""}`}>
            <Avatar name={p.name} hue={p.hue} />
            <div className="m-post-body">
              <div className="m-post-head">
                <span className="m-name">{p.name}</span>
                <span className="m-muted">{p.handle}</span>
                <span className="m-muted m-time">{p.time}</span>
              </div>
              <p className="m-text">{p.body}</p>
              {"code" in p && <code className="m-code">{p.code}</code>}
              {"link" in p && (
                <p className="m-text">
                  <a className="m-link" href="#release-notes" onClick={(e) => e.preventDefault()}>
                    {p.link}
                  </a>
                </p>
              )}
              {"quote" in p && (
                <blockquote className="m-quote">
                  <span className="m-name">{p.quote.name}</span>
                  <span className="m-text">{p.quote.text}</span>
                </blockquote>
              )}
              <div className="m-row">
                {p.reactions.map(([emoji, n], j) => (
                  <span key={emoji} className={`m-chip ${j === p.reacted ? "is-on" : ""}`}>
                    <span aria-hidden="true">{emoji}</span> {n}
                  </span>
                ))}
                <span className="m-spacer" />
                <span className="m-icon-button" aria-label="Reply">
                  <Icon d={icons.reply} />
                </span>
                <span className="m-icon-button" aria-label="Boost">
                  <Icon d={icons.boost} />
                </span>
              </div>
            </div>
          </article>
        ))}
        <div className="m-loading">
          <span className="m-spinner" aria-hidden="true" />
          <span className="m-caption">Loading more posts</span>
        </div>
      </main>

      <aside className="m-side">
        <section className="m-card">
          <h3 className="m-title">example.social</h3>
          <p className="m-text m-muted-text">
            A small server for people who bake, walk and write. Be kind; <span className="m-accent-text">rules</span>{" "}
            apply.
          </p>
          <div className="m-row">
            <span className="m-chip">#bread</span>
            <span className="m-chip is-pressed">#lake</span>
            <span className="m-chip is-hover">#release</span>
          </div>
        </section>
        <div className="m-menu" role="menu" aria-label="Mock menu">
          <span className="m-menu-item">Copy link</span>
          <span className="m-menu-item is-hover">Quote</span>
          <span className="m-menu-item is-pressed">Mute @ren</span>
          <span className="m-menu-item m-accent-text">Report</span>
        </div>
        <div className="m-dialog" role="dialog" aria-label="Mock dialog">
          <h3 className="m-heading">Leave this page?</h3>
          <p className="m-text m-muted-text">Your draft is kept on this device.</p>
          <div className="m-row m-end">
            <button type="button" className="m-button m-secondary">
              Stay
            </button>
            <button type="button" className="m-button m-primary">
              Leave
            </button>
          </div>
        </div>
        <p className="m-tagline">Start small.</p>
      </aside>
    </div>
  );
}
