#!/usr/bin/env bash
# Installs Blender 5.3.0 into ~/opt (download.blender.org refuses command-line downloads; these mirrors work).
set -euo pipefail
D="$HOME/opt"; mkdir -p "$D"; cd "$D"
[ -x "$D/blender-5.3.0-linux-x64/blender" ] && { "$D/blender-5.3.0-linux-x64/blender" --version | head -1; exit 0; }
for U in https://mirror.clarkson.edu/blender/release/Blender5.3/blender-5.3.0-linux-x64.tar.xz https://mirrors.ocf.berkeley.edu/blender/release/Blender5.3/blender-5.3.0-linux-x64.tar.xz; do
  curl -fL --retry 3 -o b.tar.xz "$U" && break
done
echo "dacb8264197a3f7fda6001285a5a506fc97ee943881261c2c3bd63c882f22e05  b.tar.xz" | sha256sum -c -
tar -xf b.tar.xz && rm b.tar.xz
"$D/blender-5.3.0-linux-x64/blender" --version | head -1
