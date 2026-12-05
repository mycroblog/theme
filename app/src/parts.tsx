// SPDX-License-Identifier: MIT

// Parts shared by the pages: copying, the token and contrast tables, how to apply a theme, the small preview.

import { useState } from "react";
import { brandColors, brandFile, brandKinds, type BrandKind } from "../../lib/brand.ts";
import { contract } from "../../lib/contract.ts";
import { contrastResults, type Scheme, type Theme, type ThemeDocument, type TokenOverride } from "../../lib/theme.ts";
import { brandUrl, siteOrigin } from "./catalog.ts";
import { ThemeScope } from "./preview/ThemeScope.tsx";

export function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className="button"
      onClick={() => {
        void navigator.clipboard.writeText(text).then(() => {
          setDone(true);
          setTimeout(() => setDone(false), 1500);
        });
      }}
    >
      {done ? "Copied" : label}
    </button>
  );
}

export function documentText(doc: ThemeDocument): string {
  return `${JSON.stringify(doc, null, 2)}\n`;
}

export function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

function Swatch({ color }: { color: string }) {
  return <span className="swatch" style={{ background: color }} title={color} />;
}

/** Every token with its value in the theme, marking the overridden ones. */
export function TokenTable({ tokens }: { tokens: readonly TokenOverride[] }) {
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>Token</th>
            <th>Kind</th>
            <th>Light</th>
            <th>Dark</th>
          </tr>
        </thead>
        <tbody>
          {contract.tokens.map((spec) => {
            const o = tokens.find((t) => t.token === spec.name);
            const cls = o === undefined ? "is-default" : "";
            if (spec.kind === "color") {
              const light = o?.light ?? spec.light ?? "";
              const dark = o?.dark ?? spec.dark ?? "";
              return (
                <tr key={spec.name} className={cls}>
                  <td>
                    <code>{spec.name}</code>
                  </td>
                  <td>{spec.kind}</td>
                  <td>
                    <Swatch color={light} /> <code>{light}</code>
                  </td>
                  <td>
                    <Swatch color={dark} /> <code>{dark}</code>
                  </td>
                </tr>
              );
            }
            return (
              <tr key={spec.name} className={cls}>
                <td>
                  <code>{spec.name}</code>
                </td>
                <td>{spec.kind}</td>
                <td colSpan={2}>
                  <code>{o?.value ?? spec.default}</code>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="note">Dimmed rows keep the default of mycroblog.</p>
    </div>
  );
}

/** The ratio of every pair a server checks, in both schemes. */
export function ContrastTable({ tokens }: { tokens: readonly TokenOverride[] }) {
  const results = contrastResults(tokens);
  const schemes: Scheme[] = ["light", "dark"];
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>Text / mark</th>
            <th>On</th>
            <th>Minimum</th>
            {schemes.map((s) => (
              <th key={s}>{s === "light" ? "Light" : "Dark"}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {contract.contrastPairs.map((p) => (
            <tr key={`${p.fg} ${p.bg}`}>
              <td>
                <code>{p.fg}</code>
              </td>
              <td>
                <code>{p.bg}</code>
              </td>
              <td>{p.minimum}:1</td>
              {schemes.map((s) => {
                const r = results.find((x) => x.scheme === s && x.fg === p.fg && x.bg === p.bg)!;
                const ok = r.ratio >= r.minimum;
                return (
                  <td key={s} className={ok ? "pass" : "fail"}>
                    <span className="sample" style={{ color: r.fgColor, background: r.bgColor }}>
                      Aa
                    </span>{" "}
                    {r.ratio.toFixed(2)}
                    {ok ? "" : " ✕"}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** How to apply the theme to a server: the CLI, or the admin's Theme file. */
export function ApplySection({ id, doc }: { id?: string; doc: ThemeDocument }) {
  const json = documentText(doc);
  const command =
    id === undefined
      ? "my instance theme set < theme.json && my instance theme publish"
      : `curl -fsSL ${siteOrigin}/t/${id}.json | my instance theme set && my instance theme publish`;
  return (
    <div className="apply">
      <h3>With the CLI</h3>
      <p>On the server, as the user that runs mycroblog. It saves the draft and publishes it.</p>
      <div className="command">
        <code>{command}</code>
        <CopyButton text={command} />
      </div>
      <h3>In the web client</h3>
      <ol>
        <li>Download the theme file.</li>
        <li>
          Open <strong>Administration › Theme › Edit the draft</strong> and load it with <strong>Theme file</strong>.
        </li>
        <li>Save, preview, and publish.</li>
      </ol>
      <div className="row">
        <button type="button" className="button primary" onClick={() => download(`${id ?? "theme"}.json`, json)}>
          Download theme.json
        </button>
        <CopyButton text={json} label="Copy JSON" />
      </div>
      <details>
        <summary>theme.json</summary>
        <pre className="code">{json}</pre>
      </details>
    </div>
  );
}

/** A post and a button in light and in dark, for the gallery. */
export function MiniPreview({ tokens }: { tokens: readonly TokenOverride[] }) {
  return (
    <div className="mini">
      {(["light", "dark"] as const).map((scheme) => (
        <ThemeScope key={scheme} tokens={tokens} scheme={scheme} className="mini-half">
          <div className="mini-post">
            <span className="m-avatar mini-avatar" style={{ background: "hsl(12 55% 55%)" }} aria-hidden="true" />
            <div className="mini-body">
              <div>
                <span className="m-name">Mika</span> <span className="m-muted">3m</span>
              </div>
              <div className="mini-text">
                Fresh bread <span className="m-accent-text">#baking</span>
              </div>
              <div className="mini-quote">A walk by the lake</div>
              <div className="m-row">
                <span className="m-chip mini-chip">🍞 12</span>
                <span className="m-button m-primary mini-button">Post</span>
              </div>
            </div>
          </div>
        </ThemeScope>
      ))}
    </div>
  );
}

const brandLabels: Record<BrandKind, { name: string; field: string }> = {
  icon: { name: "Icon", field: "Icon" },
  logo: { name: "Logo", field: "Logo" },
  "logo-dark": { name: "Dark logo", field: "Logo for dark backgrounds" },
};

/** The mycroblog icon and logos in the theme's colors (lib/brand.ts), and how to upload them. */
export function BrandSection({ theme }: { theme: Theme }) {
  if (brandUrl(theme, "icon.svg") === undefined) {
    return (
      <p>
        Default uses the built-in mycroblog icon and logo. To go back to them, clear yours in{" "}
        <strong>Server settings › Icon and logo</strong>, or with <code>my instance brand clear icon</code> (and{" "}
        <code>logo</code>, <code>logo_dark</code>).
      </p>
    );
  }
  const iconBackground = brandColors(theme.document.tokens, "icon").background;
  return (
    <div className="brand">
      <p>
        The mycroblog mark in this theme&rsquo;s colors, so that the favicon, the installed app&rsquo;s icon, the header
        and the mail follow the theme too.
      </p>
      <ul className="brand-grid">
        {brandKinds.map((kind) => {
          const src = brandUrl(theme, brandFile(kind))!;
          const { background } = brandColors(theme.document.tokens, kind);
          return (
            <li key={kind}>
              <div className={`brand-tile brand-${kind}`} style={kind === "icon" ? undefined : { background }}>
                <img src={src} alt={`${brandLabels[kind].name} of ${theme.meta.name}`} />
                {kind === "icon" && <img className="brand-favicon" src={src} alt="" width="32" height="32" />}
              </div>
              <div className="row">
                <strong>{brandLabels[kind].name}</strong>
                <a className="button" href={src} download={`${theme.id}-${brandFile(kind)}`}>
                  Download {brandFile(kind)}
                </a>
              </div>
            </li>
          );
        })}
      </ul>
      <ol>
        <li>
          Open <strong>Server settings › Icon and logo</strong> and upload <code>icon.svg</code> as the icon,{" "}
          <code>logo.svg</code> as the logo and <code>logo-dark.svg</code> as the logo for dark backgrounds.
        </li>
        <li>
          For the icon, choose <code>{iconBackground}</code> as the background color, so that the iOS home screen icon
          and the maskable app icon are filled with the accent to their edges.
        </li>
        <li>
          Your browser draws the PNG versions (favicons, app icons, the mail logo, the link preview) from them as it
          uploads. An app installed on a desktop keeps its old icon until it is installed again.
        </li>
        <li>
          The sign-in and other pages of their own show the dark logo on dark backgrounds; the web client&rsquo;s header
          shows the logo in both schemes until{" "}
          <a href="https://github.com/mycroblog/my/issues/3753">mycroblog/my#3753</a> is fixed.
        </li>
      </ol>
      <p className="note">
        The mark is by the mycroblog project under CC BY 4.0, recolored here; each file names the license and the change
        in a comment. A server&rsquo;s sanitizer drops comments from what it stores.
      </p>
    </div>
  );
}
