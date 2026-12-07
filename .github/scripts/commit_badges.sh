#!/usr/bin/env bash
# Commits changed badges to the current branch (bot commit, no CI re-run); retries when another workflow pushed first.
set -euo pipefail
git add .github/badges
git diff --cached --quiet && exit 0
git config user.name "github-actions[bot]"
git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
git commit -q -m "ci: update badges [skip ci]"
for attempt in 1 2 3; do
  git pull --rebase --autostash -q && git push && exit 0
  sleep $((attempt * 3))
done
exit 1
