#!/usr/bin/env python3
"""Round 6 set-up for an author on its own machine. Run after unpacking r6_core.tar.gz at /home/user/workspace. Safe to run again.
1. Updates (or clones) the repo at /home/user/workspace/game: the plan, the entries, the tools and every earlier clean picture.
2. Says what is missing."""
import os, sys, glob, subprocess
W = "/home/user/workspace"; os.chdir(W)
def run(c): print("$", c); return subprocess.call(c, shell=True)
try:
    import cv2, numpy, scipy, PIL  # noqa
except Exception as e:
    print("installing picture libraries:", e); run(f"{sys.executable} -m pip install -q opencv-python-headless scipy pillow numpy")
if not os.path.isdir("game/.git"):
    if run("git clone --depth 1 https://github.com/BrandonChurch93/Top-Down-Rouge-Like-Game.git game") != 0:
        print("PROBLEM: the repo could not be cloned. Tell /root."); sys.exit(1)
else:
    if run("git -C game pull --ff-only --depth 1") != 0: run("git -C game fetch --depth 1 origin main && git -C game reset --hard origin/main")
print("repo at", subprocess.check_output("git -C game log -1 --format='%h %s'", shell=True, text=True).strip())
for d in ("gen", "clean", "prompts", "code", "tests/boxes", "jobs", "log", "notes", "outbox", "state", "tmp"): os.makedirs(f"r6/{d}", exist_ok=True)
for need in ["r6/BRIEF.md", "r6/CONTRACT.md", "r6/spec/tiles.json", "r6/tools/RUNNER6.md", "game/references/ROUND6-ENTRIES.json", "game/research/round6/tools/entry.py",
             "game/references/SHEETS-PLAN.md", "game/game-plan/LEAD-RULINGS.md", "r3/refs/ACE1.png", "r3/refs/ACE2_still.png", "r4/refs/cut/KN1-1.png", "r5/CONTRACT.md", "r5/refs/cut3"]:
    if not os.path.exists(need): print("MISSING", need)
print("Round 5 clean pictures in the repo:", len(glob.glob("game/references/drafts/round-5/clean/*.webp")), "| Round 6 landed so far:", len(glob.glob("game/references/drafts/round-6/clean/*.webp")),
      "| Round 3 cut-outs:", len(glob.glob("r5/refs/cut3/*.png")))
print("set-up done")
