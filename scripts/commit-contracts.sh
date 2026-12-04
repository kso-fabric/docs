#!/usr/bin/env bash

set -euo pipefail

git add openapi/

if git diff --cached --quiet; then
    echo "No changes to publish."
    exit 0
fi

git config user.name "github-actions[bot]"
git config user.email "41898282+github-actions[bot]@users.noreply.github.com"

git commit -m "chore(openapi): publish contracts"
git push origin main
