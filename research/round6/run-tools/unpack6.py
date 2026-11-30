#!/usr/bin/env python3
"""Receiving desk (shared workspace). Unpacks an author's Round 6 pack into /home/user/workspace/r6.
usage: python3 r6/tools/unpack6.py <pack.tar> [...]
A picture or prompt that already exists is never overwritten: identical bytes are skipped, different bytes are refused and reported.
Notes, tests, boxes, scripts, jobs and logs are updated."""
import sys, os, re, tarfile, json
W = "/home/user/workspace"
ALLOW = [(r"r6/clean/[A-Za-z0-9_\-]+_t\d+\.webp", False), (r"r6/prompts/[A-Za-z0-9_\-]+_t\d+\.txt", False),
         (r"r6/notes/[A-Za-z0-9\-]+\.json", True), (r"r6/tests/[A-Za-z0-9\-]+\.json", True), (r"r6/tests/boxes/[A-Za-z0-9_\-]+\.json", True),
         (r"r6/code/[A-Za-z0-9_\-\.]+", True), (r"r6/jobs/[A-Za-z0-9_\-\.]+\.json", True), (r"r6/log/gen_[a-z_]+\.jsonl", True),
         (r"r6/fog/(?:boxes|results_UI71)\.json", True),
         (r"r6/fog/UI70-[12]_t[12]_wide8(?:\.json|_boxes\.jpg)", False),
         (r"r6/fog/UI71(?:-3_t2_cutbands|_t2_badges)\.jpg", False),
         (r"r6/log/gen_UI70\.jsonl", True),
         (r"r6/log/gen_(?:UI70-2|UI71)_t2\.jsonl", False),
         (r"r6/tmp/lane/AT17[23]-1_m2a_(?:body|t3_lanemask)\.png", False),
         (r"r6/tmp/at134/(?:AT134-1_m3_t2_(?:body|rift_union_mask)\.png|danger_split\.json)", False),
         (r"r6/tmp/s151/m[23]_(?:union_mask|body|cone_mask|oldmark_in_body)\.png", False),
         (r"r6/tmp/s1521/m2_(?:union_mask|body|gash_mask|head_mask|oldmark_in_body|sparks_kept)\.png", False),
         (r"r6/tests/boxes/AT152-1_m2_samples\.webp", False),
         (r"r6/fog/(?:UI36-[1-4]_m[1-4]_R5|UI71-[1-4]_m[1-4]_t\d+)_boxes\.jpg", False)]
res = {"new": [], "same": [], "updated": [], "refused": []}
for pack in sys.argv[1:]:
    with tarfile.open(pack) as t:
        for m in t.getmembers():
            if not m.isfile(): continue
            rule = next(((p, ow) for p, ow in ALLOW if re.fullmatch(p, m.name)), None)
            if not rule: res["refused"].append(m.name + " (name not allowed)"); continue
            data = t.extractfile(m).read(); dst = f"{W}/{m.name}"
            if os.path.exists(dst):
                if open(dst, "rb").read() == data: res["same"].append(m.name); continue
                if not rule[1]: res["refused"].append(m.name + " (exists with different bytes; a take is never overwritten)"); continue
                res["updated"].append(m.name)
            else: res["new"].append(m.name)
            os.makedirs(os.path.dirname(dst), exist_ok=True); open(dst, "wb").write(data)
res["newPictures"] = sorted(os.path.basename(x)[:-5] for x in res["new"] if x.startswith("r6/clean/"))
short = {k: (v if k in ("refused", "newPictures") else len(v)) for k, v in res.items()}
print(json.dumps(short, indent=1))
