#!/usr/bin/env bash
# Assemble the rebuilt Hero app: a copy of starter/ (without node_modules and dist)
# with rebuilt/hero/overlay/ laid over it and the files listed in removed.txt deleted.
#
#   rebuilt/hero/assemble.sh <target-folder>     (the target must be absent or empty)
set -euo pipefail

here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
repo="$(cd "$here/../.." && pwd)"
target="${1:?usage: assemble.sh <target-folder>}"

if [ -e "$target" ] && [ -n "$(ls -A "$target" 2>/dev/null)" ]; then
  echo "assemble.sh: target folder must be absent or empty: $target" >&2
  exit 1
fi
mkdir -p "$target"
target="$(cd "$target" && pwd)"

# 1. The toolkit: starter/ byte for byte.
(cd "$repo/starter" && tar --exclude=./node_modules --exclude=./dist -cf - .) | (cd "$target" && tar -xf -)

# 2. Starter files the app deletes (blank lines and lines starting with # are ignored).
while IFS= read -r line || [ -n "$line" ]; do
  case "$line" in
    '' | '#'*) continue ;;
  esac
  rm -f -- "$target/$line"
done < "$here/removed.txt"

# 3. The product.
(cd "$here/overlay" && tar -cf - .) | (cd "$target" && tar -xf -)

echo "assembled starter + overlay into $target"
