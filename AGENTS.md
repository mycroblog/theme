# AGENTS.md

For coding agents working in this repository. It holds what no check, tool, or code tells you; the rest reaches you
from the check that enforces it.

This repository is the **theme catalog of mycroblog**: themes for `my`, the mycroblog server
([mycroblog/my](https://github.com/mycroblog/my)), a validator that refuses what a server would refuse, a React SPA
that previews them, and the site at <https://themes.mycroblog.dev>.

## Where the truth is

| What                                                  | Where                                                                                                                                        |
| ----------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| The plan and the tasks                                | GitHub issues of `mycroblog/theme`; an `epic` issue lists its children in order. The issue is the single source of truth for what to do next |
| What a theme may override, and how a server checks it | ADR-0059 and `docs/operations/instance-settings.md` ("Theme") of `mycroblog/my`, snapshotted in `contract/tokens.json`                       |
| The theme document                                    | `{"tokens": [...]}` exactly as `my instance theme set` reads it (`themes/<id>/theme.json`); catalog data goes in `meta.json`                 |
| The rules of a theme, in code                         | `lib/theme.ts` (`validateDocument`, `validateMeta`)                                                                                          |
| The procedure                                         | [/work-on-issue](.claude/skills/work-on-issue/SKILL.md)                                                                                      |

## The path

1. Read the issue (`gh issue view <n>`) and the epic it belongs to. If the work is not in an issue, open one first.
2. Branch from `main`: `<type>/<n>-<slug>` (`feat/4-preview-spa`).
3. Change, then `bun run check` (format, lint, typecheck, tests, every theme). It must pass before a commit.
4. Commit with Conventional Commits naming the issue (`feat(app): add playground (#4)`).
5. Open a pull request with `Closes #n` (or `Refs #n` when it does not finish the issue), what you decided that is
   cheap to undo, and what you need decided. Tick the epic's checklist when its issue closes.

## Traps

- **Licenses.** Code is MIT; theme files are CC0-1.0 (`themes/LICENSE`). `mycroblog/my` is **AGPL-3.0**: never copy
  its code (components, CSS, scripts) here. Its token names, kinds, defaults and limits are the public contract and come
  in only as data through `bun run contract:sync`. The preview's components are this repository's own.
- The brand files in `app/public/brand/` are CC BY 4.0, derived from `mycroblog/my` `web/brand/`. A change to them
  updates the list of changes in `app/public/brand/README.md`, and the site's footer keeps the attribution.
- Each theme's icon and logos (`lib/brand.ts`, served at `/t/<id>/`) must pass the server's SVG sanitizer unchanged:
  `lib/brand.test.ts` holds the elements and attributes it keeps. They are CC BY 4.0, as the glyph they come from.
- The site's chrome is monochrome; color on a page belongs to the themes and the brand.
- **Never weaken a check to make a change pass** (the validator, a test, a lint rule). A theme that fails contrast gets
  new colors, not a looser rule. The validator may only be as strict as a server or stricter (canonical form).
- `theme.json` holds `tokens` and nothing else; entries hold `token` and `light`/`dark` (colors) or `value`. The CLI
  refuses any other member. Colors are lowercase `#rrggbb`.
- A server serves no web fonts. A theme that sets `font-*-override` lists the fonts in `meta.json` `fonts`.
- When `contract/tokens.json` changes, run `bun run check`: a renamed or retired token fails the themes that use it.
  Fix the themes in the same pull request.
- Build only what the issue asks. Record a new idea as an issue instead of building it.
- Every file describes the present; why something changed goes in the commit message and the pull request.
- Code, comments, commits, pull requests and issues are in English.
- Never commit secrets. Never run a command that changes a remote resource (R2, the Worker, DNS) except through the
  deploy workflow; `DRY_RUN=1 bash deploy/deploy.sh` is the local check.

## Changing these instructions

Propose a line under "Suggested AGENTS.md additions" in the pull request; the decider adds it. Anything a check can
enforce becomes a check instead.
