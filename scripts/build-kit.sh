#!/usr/bin/env bash
# Rebuilds the downloadable zips in public/kit/dist from public/kit/skills and public/kit/vault.
# Run after editing any skill or the Brain vault:  bash scripts/build-kit.sh
set -euo pipefail
cd "$(dirname "$0")/../public/kit"
rm -rf dist && mkdir dist
for d in skills/*/; do n="$(basename "$d")"; (cd skills && zip -qr "../dist/$n.zip" "$n"); done
(cd vault && zip -qr ../dist/VisionOOH-Second-Brain.zip VisionOOH-Brain)
ls dist
