#!/usr/bin/env bash
# Builds the hosted preview into dist-pages/: the app at /Saloon-App/, the purple version at /Saloon-App/purple/.
set -euo pipefail
cd "$(dirname "$0")/.."
WEB_BASE_URL=/Saloon-App npx expo export --platform web --output-dir dist-pages --clear
EXPO_PUBLIC_THEME=purple WEB_BASE_URL=/Saloon-App/purple npx expo export --platform web --output-dir dist-pages/purple --clear
cp assets/purple/favicon.png dist-pages/purple/favicon.ico
cp assets/purple/apple-touch-icon.png dist-pages/purple/apple-touch-icon.png
sed -i.bak 's#/Saloon-App/apple-touch#/Saloon-App/purple/apple-touch#' dist-pages/purple/index.html && rm dist-pages/purple/index.html.bak
# GitHub Pages serves 404.html for inner pages: open the right version, and forward the old /pink/ address.
JS="var p=location.pathname;if(p.indexOf('/Saloon-App/purple')===0)location.replace('/Saloon-App/purple/');else if(p.indexOf('/Saloon-App/pink')===0)location.replace('/Saloon-App/'+p.slice(17))"
awk -v js="$JS" '{sub(/<head>/,"<head><script>" js "</script>")}1' dist-pages/index.html > dist-pages/404.html
mkdir -p dist-pages/pink
echo '<!DOCTYPE html><meta charset="utf-8"><title>Saloon App</title><meta http-equiv="refresh" content="0;url=/Saloon-App/"><a href="/Saloon-App/">Open the Saloon App</a>' > dist-pages/pink/index.html
touch dist-pages/.nojekyll
