# Contributing

## A new theme

1. `bun install`, then `bun run new <id> "Name"`. The id is lowercase words joined by `-`, and becomes the URL.
2. Edit `themes/<id>/theme.json`. Leave out any token you keep at its default. Colors take `light` and `dark`, both
   lowercase `#rrggbb`; other tokens take `value`. The tokens and their bounds are in `contract/tokens.json`.
3. Fill in `themes/<id>/meta.json`: `name`, a one-sentence `description`, `author` (`name`, optional https `url`), up to
   8 `tags`, and `fonts` if the theme sets `font-sans-override` or `font-mono-override` (a server serves no web fonts,
   so viewers need them installed).
4. `bun run validate <id>` until it passes, and look at it in both schemes with `bun run dev`.
5. Open a pull request. By contributing a theme you dedicate it to the public domain under CC0 1.0
   ([themes/LICENSE](themes/LICENSE)).

Contrast failures name the pair, the scheme and the ratio: `color-muted-text` on `color-surface-raised` is the usual
one to fix. The playground shows every ratio while you edit.

## Code

Open or pick an issue first; issues are the plan. Then follow [AGENTS.md](AGENTS.md): one branch per issue,
`bun run check` before each commit, Conventional Commits naming the issue.
