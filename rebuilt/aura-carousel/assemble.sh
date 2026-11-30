#!/usr/bin/env bash
# Assembles the rebuilt aura-carousel app: a copy of starter/ with overlay/ laid
# over it and the files listed in removed.txt deleted.
#
#   rebuilt/aura-carousel/assemble.sh <target-folder>
#
# The target must not exist or must be empty. Nothing under starter/ or
# examples/ is touched. Afterwards:
#
#   cd <target-folder> && npm ci        # overlay/package-lock.json pins the original's versions
#   npx tsc -p tsconfig.json --noEmit && npx vitest run src && npx vite build
set -euo pipefail

if [ "$#" -ne 1 ]; then
  echo "usage: $0 <target-folder>" >&2
  exit 2
fi

here="$(cd "$(dirname "$0")" && pwd)"
repo="$(cd "$here/../.." && pwd)"
starter="$repo/starter"
overlay="$here/overlay"
removed="$here/removed.txt"
target="$1"

[ -d "$starter" ] || { echo "starter/ not found at $starter" >&2; exit 1; }
[ -d "$overlay" ] || { echo "overlay/ not found at $overlay" >&2; exit 1; }
if [ -e "$target" ] && [ -n "$(ls -A "$target" 2>/dev/null)" ]; then
  echo "target folder is not empty: $target" >&2
  exit 1
fi
mkdir -p "$target"
target="$(cd "$target" && pwd)"

# 1. The toolkit: starter/ byte for byte, without installs and build output.
(cd "$starter" && tar -cf - --exclude=./node_modules --exclude=./dist .) | (cd "$target" && tar -xf -)

# 2. The product: every overlay file replaces or adds its starter counterpart.
(cd "$overlay" && tar -cf - .) | (cd "$target" && tar -xf -)

# 3. Starter files the product deletes (one path per line, # starts a comment).
if [ -f "$removed" ]; then
  while IFS= read -r line || [ -n "$line" ]; do
    path="${line%%#*}"
    path="$(printf '%s' "$path" | sed -e 's/^[[:space:]]*//' -e 's/[[:space:]]*$//')"
    [ -n "$path" ] || continue
    case "$path" in /*|*..*) echo "refusing unsafe path in removed.txt: $path" >&2; exit 1 ;; esac
    rm -f "$target/$path"
  done < "$removed"
fi

echo "assembled $target"
