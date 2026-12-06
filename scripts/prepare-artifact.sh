#!/usr/bin/env bash

set -euo pipefail

rm -rf dist
mkdir -p dist

cp index.html dist/

for directory in assets openapi services libraries infrastructure concepts; do
    if [ -d "$directory" ]; then
        cp -r "$directory" dist/
    fi
done

for file in *.md; do
    [ -f "$file" ] || continue
    cp "$file" dist/
done

if [ -d dist/openapi ]; then
    find dist/openapi -type d -name src -prune -exec rm -rf {} +
fi

touch dist/.nojekyll
