#!/bin/sh
# Builds the Guide function for Netlify: sh dev/guide_server/build.sh /path/to/hamsterhub-hall-of-fame-map
set -e
HERE=$(cd "$(dirname "$0")" && pwd); MAP=$(cd "$1" && pwd)
cd "$HERE"; [ -d node_modules/@google/genai ] || npm i --no-save --silent @google/genai@latest esbuild
mkdir -p site/netlify/functions
npx esbuild entry.ts --bundle --platform=node --format=esm --target=node20 --alias:MAP="$MAP" \
  --loader:.json=json --outfile=site/netlify/functions/guide.mjs \
  --banner:js="import { createRequire } from 'module'; const require = createRequire(import.meta.url);"
printf '<!doctype html><meta charset="utf-8"><title>Hamster Hub Guide</title><p>Hamster Hub map Guide API: POST /api/guide</p>\n' > site/index.html
echo "built: $HERE/site"
