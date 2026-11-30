#!/usr/bin/env bash
# Assembles the rebuilt neon-globe app: the latest starter, minus the files in
# removed.txt, with overlay/ laid over it.
#
#   rebuilt/neon-globe/assemble.sh <target-folder>
#
# The target must not exist or must be empty. Nothing under starter/ or
# examples/ is changed. Afterwards: cd <target-folder> && npm install
set -euo pipefail

here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
repo="$(cd "$here/../.." && pwd)"
starter="$repo/starter"
target="${1:?usage: assemble.sh <target-folder>}"

if [ ! -d "$starter" ]; then
  echo "assemble.sh: starter not found at $starter" >&2
  exit 1
fi
if [ -e "$target" ] && [ -n "$(ls -A "$target" 2>/dev/null)" ]; then
  echo "assemble.sh: target folder is not empty: $target" >&2
  exit 1
fi
mkdir -p "$target"
target="$(cd "$target" && pwd)"

# 1. The starter as it is, without installed packages and build output.
(cd "$starter" && tar --exclude=./node_modules --exclude=./dist -cf - .) |
  (cd "$target" && tar -xf -)

# 2. Starter files the product deletes (one path per line, # starts a comment).
while IFS= read -r line || [ -n "$line" ]; do
  path="${line%%#*}"
  path="$(printf '%s' "$path" | sed -e 's/^[[:space:]]*//' -e 's/[[:space:]]*$//')"
  [ -z "$path" ] && continue
  case "$path" in
    /* | *..*) echo "assemble.sh: refusing path in removed.txt: $path" >&2; exit 1 ;;
  esac
  rm -f "$target/$path"
done < "$here/removed.txt"

# 3. The product.
(cd "$here/overlay" && tar -cf - .) | (cd "$target" && tar -xf -)

echo "Assembled neon-globe on the latest toolkit in $target"
