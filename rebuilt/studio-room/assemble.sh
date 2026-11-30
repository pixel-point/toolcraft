#!/usr/bin/env bash
# Assembles the rebuilt Studio Room app:
#   the latest starter (without node_modules and dist) + the product overlay.
#
#   rebuilt/studio-room/assemble.sh <target-folder>
#
# The target must not exist yet or must be empty. Afterwards:
#   cd <target-folder> && npm install
set -euo pipefail

here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
starter="${TOOLCRAFT_STARTER:-$here/../../starter}"
target="${1:-}"

if [ -z "$target" ]; then
  echo "usage: $(basename "$0") <target-folder>" >&2
  exit 2
fi
if [ ! -f "$starter/src/toolcraft/.toolcraft-manifest.json" ]; then
  echo "starter not found at $starter" >&2
  exit 1
fi
if [ -e "$target" ] && [ -n "$(ls -A "$target" 2>/dev/null)" ]; then
  echo "target folder is not empty: $target" >&2
  exit 1
fi
mkdir -p "$target"

# 1. The toolkit: every top-level entry of the starter except installs and builds.
for entry in "$starter"/* "$starter"/.[!.]*; do
  [ -e "$entry" ] || continue
  case "$(basename "$entry")" in
    node_modules | dist) continue ;;
  esac
  cp -R "$entry" "$target/"
done

# 2. Starter files the product does not keep.
while IFS= read -r line || [ -n "$line" ]; do
  case "$line" in
    "" | \#*) continue ;;
  esac
  rm -f "$target/$line"
done < "$here/removed.txt"

# 3. The product.
cp -R "$here/overlay/." "$target/"

echo "Assembled Studio Room on the latest toolkit in $target"
