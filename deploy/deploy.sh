#!/usr/bin/env bash
# SPDX-License-Identifier: MIT
#
# Builds the catalog, renders the screenshots, uploads them to the R2 bucket of deploy/wrangler.jsonc, and deploys the
# Worker. Needs CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID in the environment. DRY_RUN=1 builds and runs
# `wrangler deploy --dry-run` without uploading anything.
#
#   bash deploy/deploy.sh
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"
cd "$root"
wrangler_version="4.151.0"
bucket="mycroblog-themes"
wrangler() { WRANGLER_SEND_METRICS=false bunx --bun "wrangler@$wrangler_version" "$@"; }

bun run build
bun run screenshots

if [[ -n "${DRY_RUN:-}" ]]; then
  wrangler deploy --config deploy/wrangler.jsonc --dry-run
  exit 0
fi

: "${CLOUDFLARE_API_TOKEN:?set CLOUDFLARE_API_TOKEN}"
: "${CLOUDFLARE_ACCOUNT_ID:?set CLOUDFLARE_ACCOUNT_ID}"

for png in screenshots/*/*.png; do
  key="shots/${png#screenshots/}"
  wrangler r2 object put "$bucket/$key" --file "$png" --content-type image/png --remote
done
wrangler deploy --config deploy/wrangler.jsonc
