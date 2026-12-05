// SPDX-License-Identifier: MIT

// Edit a theme in the browser: the JSON, or the colors one by one, checked as a server checks it and previewed live.
// The theme travels in the URL's fragment, so a link shares it without any server.

import { useEffect, useMemo, useState } from "react";
import { brandSvg } from "../../../lib/brand.ts";
import { colorTokens } from "../../../lib/contract.ts";
import { validateDocument, type Scheme, type ThemeDocument, type TokenOverride } from "../../../lib/theme.ts";
import { themeById, themes } from "../catalog.ts";
import { ApplySection, ContrastTable, CopyButton, documentText } from "../parts.tsx";
import { MockApp } from "../preview/MockApp.tsx";
import { ThemeScope } from "../preview/ThemeScope.tsx";

const encode = (text: string) =>
  btoa(String.fromCodePoint(...new TextEncoder().encode(text)))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "");

const decode = (s: string) =>
  new TextDecoder().decode(
    Uint8Array.from(atob(s.replaceAll("-", "+").replaceAll("_", "/")), (c) => c.codePointAt(0) ?? 0),
  );

function initialText(): string {
  const hash = new URLSearchParams(location.hash.slice(1)).get("t");
  if (hash !== null) {
    try {
      return documentText(JSON.parse(decode(hash)) as ThemeDocument);
    } catch {
      // A broken link falls back to a theme.
    }
  }
  const from = themeById.get(new URLSearchParams(location.search).get("from") ?? "");
  if (from !== undefined && from.document.tokens.length > 0) return documentText(from.document);
  return documentText({ tokens: colorTokens.map((t) => ({ token: t.name, light: t.light!, dark: t.dark! })) });
}

function parse(text: string): { doc?: ThemeDocument; error?: string } {
  try {
    return { doc: JSON.parse(text) as ThemeDocument };
  } catch (e) {
    return { error: (e as Error).message };
  }
}

export function Playground() {
  const [text, setText] = useState(initialText);
  const [scheme, setScheme] = useState<Scheme>("light");
  const { doc, error } = useMemo(() => parse(text), [text]);
  const problems = useMemo(() => (doc === undefined ? [] : validateDocument(doc)), [doc]);
  const tokens: TokenOverride[] = useMemo(
    () => (Array.isArray(doc?.tokens) ? doc.tokens.filter((t) => typeof t === "object") : []),
    [doc],
  );

  useEffect(() => {
    document.title = "Playground — mycroblog themes";
  }, []);

  const setColor = (name: string, side: Scheme, value: string) => {
    const spec = colorTokens.find((t) => t.name === name)!;
    const next = [...tokens];
    const i = next.findIndex((t) => t.token === name);
    const base = i >= 0 ? next[i]! : { token: name, light: spec.light!, dark: spec.dark! };
    const updated = { ...base, [side]: value };
    if (i >= 0) next[i] = updated;
    else next.push(updated);
    setText(documentText({ tokens: next }));
  };

  const iconUrl = useMemo(
    () =>
      problems.length === 0 && tokens.length > 0
        ? `data:image/svg+xml,${encodeURIComponent(brandSvg(tokens, "icon", "playground"))}`
        : undefined,
    [problems, tokens],
  );

  const shareUrl = () => `${location.origin}/playground#t=${encode(JSON.stringify(doc ?? {}))}`;

  return (
    <article className="playground">
      <header className="theme-head">
        <div>
          <h1>Playground</h1>
          <p>
            Edit a theme and see it as a server would take it. Nothing leaves your browser; a share link carries the
            theme in its fragment.
          </p>
        </div>
        <div className="row">
          <label className="select">
            Start from{" "}
            <select
              value=""
              onChange={(e) => {
                const t = themeById.get(e.target.value);
                if (t !== undefined) setText(documentText(t.document));
              }}
            >
              <option value="">a theme…</option>
              {themes.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.meta.name}
                </option>
              ))}
            </select>
          </label>
          <CopyButton text={shareUrl()} label="Copy share link" />
        </div>
      </header>

      <div className="playground-grid">
        <div className="editor">
          <h2>theme.json</h2>
          <textarea
            className="code json"
            spellCheck={false}
            value={text}
            onChange={(e) => setText(e.target.value)}
            aria-label="theme.json"
            aria-invalid={error !== undefined || problems.length > 0}
          />
          <div className={`status ${error === undefined && problems.length === 0 ? "pass" : "fail"}`} role="status">
            {error !== undefined ? (
              <>Not JSON: {error}</>
            ) : problems.length === 0 ? (
              <>A server accepts this theme.</>
            ) : (
              <>
                A server refuses this theme:
                <ul>
                  {problems.map((p) => (
                    <li key={`${p.path} ${p.message}`}>
                      <code>{p.path}</code> {p.message}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
          <h2>Colors</h2>
          <table className="table colors">
            <thead>
              <tr>
                <th>Token</th>
                <th>Light</th>
                <th>Dark</th>
              </tr>
            </thead>
            <tbody>
              {colorTokens.map((spec) => {
                const o = tokens.find((t) => t.token === spec.name);
                return (
                  <tr key={spec.name}>
                    <td>
                      <code>{spec.name}</code>
                    </td>
                    {(["light", "dark"] as const).map((side) => {
                      const v = o?.[side] ?? spec[side] ?? "#000000";
                      return (
                        <td key={side}>
                          <input
                            type="color"
                            aria-label={`${spec.name} ${side}`}
                            value={/^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : "#000000"}
                            onChange={(e) => setColor(spec.name, side, e.target.value)}
                          />{" "}
                          <code>{v}</code>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="preview-col">
          <div className="segmented" role="radiogroup" aria-label="Color scheme">
            {(["light", "dark"] as const).map((s) => (
              <button type="button" key={s} role="radio" aria-checked={scheme === s} onClick={() => setScheme(s)}>
                {s === "light" ? "Light" : "Dark"}
              </button>
            ))}
          </div>
          <ThemeScope tokens={tokens} scheme={scheme} className="stage-pane">
            <MockApp compact icon={iconUrl} />
          </ThemeScope>
          <h2>Contrast</h2>
          <ContrastTable tokens={problems.some((p) => !p.path.startsWith("contrast")) ? [] : tokens} />
          {doc !== undefined && problems.length === 0 && (
            <>
              <h2>Apply it</h2>
              <ApplySection doc={doc} />
            </>
          )}
        </div>
      </div>
    </article>
  );
}
