<div align="center">
  <img src="app/public/brand/wordmark.svg" alt="my" width="240">
</div>

<h1 align="center">mycroblog themes</h1>

<p align="center">
  Themes for <a href="https://github.com/mycroblog/my">mycroblog</a> servers, and the site that previews them:
  <a href="https://themes.mycroblog.dev">themes.mycroblog.dev</a>.
</p>

<p align="center">
  <a href="https://github.com/mycroblog/theme/actions/workflows/ci.yml?query=branch%3Amain"><img src="https://github.com/mycroblog/theme/actions/workflows/ci.yml/badge.svg?branch=main" alt="CI"></a>
  <a href="https://github.com/mycroblog/theme/actions/workflows/deploy.yml"><img src="https://github.com/mycroblog/theme/actions/workflows/deploy.yml/badge.svg?branch=main" alt="Deploy"></a>
  <a href="https://github.com/mycroblog/theme/actions/workflows/contract.yml"><img src="https://github.com/mycroblog/theme/actions/workflows/contract.yml/badge.svg" alt="Contract with mycroblog/my"></a>
  <a href="https://themes.mycroblog.dev"><img src="https://img.shields.io/website?url=https%3A%2F%2Fthemes.mycroblog.dev&label=themes.mycroblog.dev" alt="Site: themes.mycroblog.dev"></a>
  <br>
  <a href="LICENSE"><img src="https://img.shields.io/badge/code-MIT-blue" alt="Code: MIT"></a>
  <a href="themes/LICENSE"><img src="https://img.shields.io/badge/themes-CC0--1.0-lightgrey" alt="Themes: CC0 1.0"></a>
  <a href="app/public/brand/README.md"><img src="https://img.shields.io/badge/brand-CC%20BY%204.0-lightgrey" alt="Brand: CC BY 4.0"></a>
</p>

A mycroblog theme overrides the design tokens a server lets its admins change (ADR-0059 of `mycroblog/my`): colors for
light and dark, the type scale and fonts, corners, and the spinner's speed. There is no custom CSS. A server refuses a
theme whose colors fall below WCAG 2.2 AA contrast in either scheme; every theme here passes the same checks.

## Use a theme

On the server, as the user that runs mycroblog:

```sh
curl -fsSL https://themes.mycroblog.dev/t/<id>.json | my instance theme set && my instance theme publish
```

Or download the theme's `theme.json` from its page and load it in **Administration › Theme › Edit the draft ›
Theme file**, then save, preview and publish. `my instance theme restore` brings back the theme before.

## Make a theme

```sh
bun install
bun run new my-theme "My Theme"   # themes/my-theme/{theme.json,meta.json}
bun run dev                       # http://localhost:5178/themes/my-theme
bun run validate my-theme         # what a server would refuse
```

Or start in the browser at <https://themes.mycroblog.dev/playground>. See [CONTRIBUTING.md](CONTRIBUTING.md).

## The repository

| Path                     | What                                                                                                                                               |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `themes/<id>/theme.json` | The theme, exactly the document `my instance theme set` reads                                                                                      |
| `themes/<id>/meta.json`  | Its name, description, author and tags for the catalog ([schema](contract/meta.schema.json))                                                       |
| `contract/tokens.json`   | The tokens a server lets a theme override, their defaults and bounds, and the contrast pairs, from `mycroblog/my` (`bun run contract:sync [path]`) |
| `lib/`                   | The validator, contrast and stylesheet, as a server computes them                                                                                  |
| `app/`                   | The React SPA: gallery, theme pages with a mock of the screens in light and dark, playground                                                       |
| `scripts/`               | Validate, new theme, contract sync, public files, screenshots                                                                                      |
| `deploy/`                | The Cloudflare Worker that serves the site and the screenshots from R2                                                                             |

| Command                             | Does                                                          |
| ----------------------------------- | ------------------------------------------------------------- |
| `bun run check`                     | Format, lint, typecheck, tests, and every theme: what CI runs |
| `bun run dev` / `build` / `preview` | The site                                                      |
| `bun run screenshots`               | `screenshots/<id>/<light,dark>.png` from the build            |
| `DRY_RUN=1 bun run deploy`          | Builds and checks the Worker without uploading                |

## Deploying

`main` deploys with `.github/workflows/deploy.yml`, which builds, renders the screenshots, puts them in the R2 bucket
`mycroblog-themes` under `shots/`, and deploys the Worker `mycroblog-themes` (static assets for the SPA and `/t/`, R2 for
`/shots/`, and the link preview of `/themes/<id>`). Set up once, outside this repository:

1. Create the R2 bucket `mycroblog-themes` (private; the Worker reads it through its binding).
2. Bind the custom domain `themes.mycroblog.dev` to the Worker `mycroblog-themes`.
3. Give the repository's `production` environment the secret `CLOUDFLARE_API_TOKEN` (Workers Scripts: Edit, Workers R2
   Storage: Edit) and the variable `CLOUDFLARE_ACCOUNT_ID`.

## Licenses

The code is [MIT](LICENSE). The themes under `themes/` are [CC0 1.0](themes/LICENSE): use them anywhere, no credit
needed. The mycroblog wordmark and icon under `app/public/brand/` are by the mycroblog project under
[CC BY 4.0](app/public/brand/LICENSE.txt), recolored in a rainbow ([what changed](app/public/brand/README.md)).
mycroblog itself is AGPL-3.0; this repository holds none of its code, only the token contract as data.
