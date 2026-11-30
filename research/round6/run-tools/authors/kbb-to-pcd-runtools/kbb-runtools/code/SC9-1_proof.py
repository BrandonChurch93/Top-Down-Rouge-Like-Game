#!/usr/bin/env python3
"""SC9-1 gem dark edge proof (knight_builder_b, Round 6, by code): runs the repo's gem_edge_check.py on the
SC8-1 card (1230 px, its default scale 1.383 to the upright phone) over the LA8 Round 4 clean floor, keeps
its printout, and saves its proof plate as r6/gen/SC9-1_c_t<N>.png. usage: python3 r6/code/SC9-1_proof.py 1"""
import sys, glob, subprocess
from PIL import Image
W = "/home/user/workspace"; take = sys.argv[1]
shot = f"{W}/game/references/drafts/round-5/Rouge lite Game - Round 5 SC8-1 - 1230x782.jpg"
floor = glob.glob(f"{W}/game/references/drafts/round-4/clean/Rouge lite Game - Round 4 LA8 - Clean*")[0]
out = f"/tmp/SC9-1_proof_{take}.jpg"
r = subprocess.run(["python3", "research/round6/tools/gem_edge_check.py", shot, floor, out], cwd=f"{W}/game", capture_output=True, text=True)
print(r.stdout); open(f"{W}/r6/code/SC9-1_proof_t{take}.txt", "w").write(r.stdout)
Image.open(out).convert("RGB").save(f"{W}/r6/gen/SC9-1_c_t{take}.png")
