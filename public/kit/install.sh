#!/usr/bin/env bash
# Deep's Playbook - skills installer for Claude Code (macOS / Linux / WSL).
#   curl -fsSL https://raw.githubusercontent.com/Virus4434/visionooh-hq/main/public/kit/install.sh | bash
# Existing skills with the same name are never overwritten.
set -euo pipefail
REPO="https://github.com/Virus4434/visionooh-hq/archive/refs/heads/main.tar.gz"
DEST="$HOME/.claude/skills"
TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT
mkdir -p "$DEST"
curl -fsSL "$REPO" | tar -xz -C "$TMP"
SRC="$(find "$TMP" -maxdepth 4 -type d -path '*/public/kit/skills' | head -1)"
added=0; skipped=0
for d in "$SRC"/*/; do
  n="$(basename "$d")"
  if [ -e "$DEST/$n" ]; then echo "skip  $n (already exists)"; skipped=$((skipped+1))
  else cp -R "$d" "$DEST/$n"; echo "added $n"; added=$((added+1)); fi
done
echo; echo "Done: $added added, $skipped skipped. Open Claude Code and say: start here"
