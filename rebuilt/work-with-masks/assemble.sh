#!/usr/bin/env bash
# Assembles the rebuilt work-with-masks app: a copy of starter/ (without
# node_modules and dist) with overlay/ laid over it and removed.txt applied.
#
#   rebuilt/work-with-masks/assemble.sh <target-dir>
#
# The target must not exist or must be empty. Nothing under starter/ or
# examples/ is touched. Afterwards: `pnpm install --ignore-workspace` there.
set -euo pipefail

here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
repo="$(cd "$here/../.." && pwd)"
target="${1:?usage: assemble.sh <target-dir>}"

if [ -e "$target" ] && [ -n "$(ls -A "$target" 2>/dev/null)" ]; then
  echo "assemble.sh: target '$target' exists and is not empty" >&2
  exit 1
fi
mkdir -p "$target"
target="$(cd "$target" && pwd)"

# 1. The toolkit: starter/ byte for byte.
(cd "$repo/starter" && tar --exclude=./node_modules --exclude=./dist -cf - .) | (cd "$target" && tar -xf -)

# 2. Starter files the product deletes.
while IFS= read -r line || [ -n "$line" ]; do
  case "$line" in ''|'#'*) continue ;; esac
  rm -f -- "$target/$line"
done < "$here/removed.txt"

# 3. The product: every file that differs from, or is absent in, starter/.
(cd "$here/overlay" && tar -cf - .) | (cd "$target" && tar -xf -)

echo "assembled: $target"
