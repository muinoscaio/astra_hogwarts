#!/usr/bin/env bash
# Promote the exact standalone artifact already published to GitHub Pages.
set -euo pipefail
cd "$(dirname "$0")/.."
git fetch origin gh-pages
pages=$(git rev-parse origin/gh-pages)
site=$(git rev-parse "$pages:index.html")
files=$(for f in Dockerfile default.conf; do
    printf '100644 blob %s\t%s\n' "$(git hash-object -w "deploy/$f")" "$f"
done)
tree=$(printf '%s\n100644 blob %s\tindex.html\n' "$files" "$site" | git mktree)
parents=(-p "$pages")
if git ls-remote --exit-code --heads origin guara >/dev/null; then
    git fetch origin guara
    if [ "$tree" = "$(git rev-parse 'origin/guara^{tree}')" ]; then exit 0; fi
    parents+=(-p origin/guara)
fi
commit=$(git commit-tree "$tree" "${parents[@]}" -m "Deploy Pages build ${pages:0:8} to Guara")
git push origin "$commit":refs/heads/guara
