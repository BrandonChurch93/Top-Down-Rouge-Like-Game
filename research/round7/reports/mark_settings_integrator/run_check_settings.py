#!/usr/bin/env python3
"""Run game-plan/model/check_settings.py of a copy that holds no pictures.

The plan's script reads eight land pictures. The copies under /tmp hold none
(no pictures on this disk), so this wrapper loads the script of the copy
unchanged and gives it the eight pictures in memory, read from the lead's
read-only worktree with `git show origin/main:<path>`. Nothing is written.

    python3 run_check_settings.py --root /tmp/mark_settings_integrator/work
"""
import argparse, importlib.util, io, subprocess, sys
from pathlib import Path

GIT = "/home/user/workspace/tdr_r6"

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--root", required=True)
    a = ap.parse_args()
    path = Path(a.root) / "game-plan" / "model" / "check_settings.py"
    spec = importlib.util.spec_from_file_location("check_settings", path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    from PIL import Image

    def load_image(src):
        rel = src[len("git:HEAD:"):] if src.startswith("git:HEAD:") else str(Path(src).relative_to(mod.REPO))
        data = subprocess.check_output(["git", "-C", GIT, "show", "origin/main:" + rel])
        return Image.open(io.BytesIO(data)).convert("RGB")

    mod.load_image = load_image
    return mod.main()

if __name__ == "__main__":
    sys.exit(main())
