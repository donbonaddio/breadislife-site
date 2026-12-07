#!/bin/bash
# Publish breadislife.app to Cloudflare (static-assets Worker "breadislife-site").
# Copies only the public files to a temporary folder, then uploads them.
# Usage, from anywhere:  tools/publish.sh
set -euo pipefail
cd "$(dirname "$0")/.."

out=.publish
rm -rf "$out"; mkdir "$out"
trap 'rm -rf .publish' EXIT
rsync -a \
  --exclude '.git' --exclude '.claude' --exclude '.DS_Store' \
  --exclude 'print' --exclude '.publish' --exclude 'wrangler.site.jsonc' --exclude 'tools' --exclude 'README.md' \
  --exclude '_config.yml' --exclude 'CNAME' --exclude 'pg.png' \
  ./ "$out/"

# Cloudflare runs Pages-style sites as Workers with static assets. wrangler.site.jsonc has no server
# code, only the files. wrangler is installed in the order server's folder, so borrow it from there.
../breadislife-orders/node_modules/.bin/wrangler deploy --config wrangler.site.jsonc
