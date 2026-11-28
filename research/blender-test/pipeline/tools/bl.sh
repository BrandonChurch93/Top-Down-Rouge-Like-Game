#!/usr/bin/env bash
# One Blender at a time per machine.  bash tools/bl.sh tools/preview.py -- --horse dummy ...
set -euo pipefail
S="$1"; shift
exec flock /tmp/bt-blender.lock "$HOME/opt/blender-5.3.0-linux-x64/blender" -b --factory-startup --python-exit-code 1 --python "$S" "$@"
