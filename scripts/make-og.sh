#!/usr/bin/env sh
# Renders scripts/og-image.html to public/og-image.jpg (1200x630) with headless Chrome.
set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd -W 2>/dev/null || pwd)"
CHROME="${CHROME:-/c/Program Files/Google/Chrome/Application/chrome.exe}"
"$CHROME" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 \
  --window-size=1200,630 --virtual-time-budget=4000 \
  --screenshot="$ROOT/public/og-image.jpg" "file:///$ROOT/scripts/og-image.html"
