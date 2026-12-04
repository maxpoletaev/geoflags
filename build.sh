#!/usr/bin/env bash

set -euo pipefail

cd "$(dirname "$0")"

NAME="geo-flags"
VERSION="$(cat manifest.json | jq -r '.version')"
OUT="${NAME}-${VERSION}.zip"

FILES=(
  manifest.json
  background
  popup
  options
  flags
  icons
)

rm -f "$OUT"

zip -r -q "$OUT" "${FILES[@]}" \
  -x '*.DS_Store' \
  -x '__MACOSX/*' \
  -x 'icons/*.svg'

echo "Created $OUT ($(du -h "$OUT" | cut -f1))"
