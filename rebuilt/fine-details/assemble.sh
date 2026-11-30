#!/usr/bin/env bash
# Assemble the rebuilt fine-details app: a copy of starter/ (without
# node_modules and dist) with overlay/ laid over it.
#
#   rebuilt/fine-details/assemble.sh <new-or-empty-target-folder>
#
# removed.txt lists starter files the app deletes (one path per line, relative
# to the app root; blank lines and lines starting with # are ignored).
set -euo pipefail

here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
repo="$(cd "$here/../.." && pwd)"
target="${1:?usage: assemble.sh <new-or-empty-target-folder>}"

if [ -e "$target" ] && [ -n "$(ls -A "$target" 2>/dev/null)" ]; then
  echo "assemble.sh: target must be new or empty: $target" >&2
  exit 1
fi
mkdir -p "$target"
target="$(cd "$target" && pwd)"

tar -C "$repo/starter" --exclude=./node_modules --exclude=./dist -cf - . | tar -C "$target" -xf -

while IFS= read -r line || [ -n "$line" ]; do
  case "$line" in
    '' | '#'*) continue ;;
  esac
  rm -f "$target/$line"
done < "$here/removed.txt"

tar -C "$here/overlay" -cf - . | tar -C "$target" -xf -

echo "assembled: $target"
