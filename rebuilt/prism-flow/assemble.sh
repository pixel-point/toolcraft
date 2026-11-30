#!/usr/bin/env bash
# Assemble the rebuilt prism-flow app: a copy of starter/ (without node_modules
# and dist), minus the files listed in removed.txt, with overlay/ laid over it.
#   rebuilt/prism-flow/assemble.sh <new-or-empty-target-dir>
set -euo pipefail

here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
repo="$(cd "$here/../.." && pwd)"
target="${1:?usage: assemble.sh <new-or-empty-target-dir>}"

if [ -e "$target" ] && [ -n "$(ls -A "$target" 2>/dev/null)" ]; then
  echo "assemble.sh: target must be a new or empty directory: $target" >&2
  exit 1
fi
mkdir -p "$target"
target="$(cd "$target" && pwd)"

# 1. the starter, byte for byte, without installs and builds
(cd "$repo/starter" && tar --exclude=./node_modules --exclude=./dist -cf - .) | (cd "$target" && tar -xf -)

# 2. starter files the app deletes
while IFS= read -r relative || [ -n "$relative" ]; do
  [ -n "$relative" ] && rm -f "$target/$relative"
done < "$here/removed.txt"

# 3. the product overlay
(cd "$here/overlay" && tar -cf - .) | (cd "$target" && tar -xf -)

echo "assembled prism-flow on the latest toolkit into $target"
