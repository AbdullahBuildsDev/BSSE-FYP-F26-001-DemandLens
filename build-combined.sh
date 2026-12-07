#!/usr/bin/env bash
# Combined build for Cloudflare Pages: ONE site, ONE URL.
#   /      -> marketing landing (landing/)
#   /app   -> product dashboard (web/)
# Both are Next.js static exports; we merge them into ./dist with the
# landing at the root and the app mounted under /app.
set -euo pipefail

echo "=== install + build: app (web/) ==="
( cd web && npm install && npm run build )

echo "=== install + build: landing (landing/) ==="
( cd landing && npm install && npm run build )

echo "=== merge into dist/ ==="
rm -rf dist
cp -r landing/out dist                 # landing -> site root (/)
rsync -a --ignore-existing web/out/ dist/   # app overlaid; landing wins any name clash
# app route is exported as app.html (no trailing slash); also expose it as
# /app/ so links from the trailing-slash landing resolve.
mkdir -p dist/app
cp dist/app.html dist/app/index.html

echo "=== done: dist/ ready ==="
ls dist
