#!/usr/bin/env python3
"""Prints the jobs of one or more Round 6 jobs files with their prompt text inlined (for the generation runner).
usage: python3 r6/tools/jobs_pack6.py r6/jobs/a.json [r6/jobs/b.json ...] [--skip-existing]
Refuses a job whose target picture already exists (as PNG or as clean WebP) unless --skip-existing is given: a take is never overwritten."""
import json, sys, os
W = "/home/user/workspace/"
out = []; skip = "--skip-existing" in sys.argv
for f in [a for a in sys.argv[1:] if not a.startswith("--")]:
    for j in json.load(open(f if os.path.isabs(f) else W + f)):
        j = dict(j)
        assert j["filename"] == f"r6/gen/{j['pic']}_t{j['take']}", f"filename must be r6/gen/<PIC>_t<N>: {j['filename']}"
        assert j["aspect_ratio"] in ("1:1", "3:4", "4:3", "9:16", "16:9"), j["aspect_ratio"]
        for im in j.get("images", []):
            assert os.path.isabs(im) and os.path.exists(im), f"missing input picture: {im}"
        if os.path.exists(W + j["filename"] + ".png") or os.path.exists(W + f"r6/clean/{j['pic']}_t{j['take']}.webp"):
            if skip: continue
            raise SystemExit(f"{j['filename']} exists; a retake is the next take number (or pass --skip-existing)")
        pf = j["prompt_file"] if os.path.isabs(j["prompt_file"]) else W + j["prompt_file"]
        j["prompt"] = open(pf).read().strip(); j.setdefault("images", []); j.setdefault("background", "opaque")
        out.append(j)
print(json.dumps(out))
