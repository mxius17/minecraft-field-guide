#!/bin/bash
# usage: fetch.sh prefix subdir name...   saves <prefix>_<name>.png
pre=$1; sub=$2; shift 2
for n in "$@"; do
  out="${pre}_$(basename $n).png"; [ -s "$out" ] && file "$out" | grep -q PNG && continue
  ok=0
  for v in 1.21.4 1.21.10; do
    curl -sS -o "$out" "https://raw.githubusercontent.com/InventivetalentDev/minecraft-assets/$v/assets/minecraft/textures/$sub/$n.png" && file "$out" | grep -q PNG && { ok=1; break; }
  done
  [ $ok = 1 ] || { echo "MISS $sub/$n"; rm -f "$out"; }
done
