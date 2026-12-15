#!/usr/bin/env bash
# Downloads Paper file-asset URLs into src/assets/paper/ so they are bundled with the app.
# Usage: scripts/fetch-paper-assets.sh <url> [url...]
# Then use them in code with asset('<FILENAME>'), e.g. asset('7WWXKCKT2KG8AH8FZY87G0PPMD.jpg').
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p src/assets/paper
for url in "$@"; do
  name="${url##*/}"
  dest="src/assets/paper/$name"
  if [ -s "$dest" ]; then
    echo "have $name"
    continue
  fi
  curl -fsSL "$url" -o "$dest"
  echo "got  $name"
done
