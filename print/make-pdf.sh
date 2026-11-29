#!/bin/sh
# Rebuilds tasting-card.pdf from tasting-card.html with headless Chrome.
cd "$(dirname "$0")"
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu \
  --no-pdf-header-footer --allow-file-access-from-files \
  --print-to-pdf="$PWD/tasting-card.pdf" "file://$PWD/tasting-card.html" 2>/dev/null
echo "Wrote $PWD/tasting-card.pdf"
