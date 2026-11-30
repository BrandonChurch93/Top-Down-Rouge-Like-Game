#!/usr/bin/env python3
"""Author side (authors whose machine is separate from the shared workspace).
Packs finished Round 6 pictures (clean WebP) with their prompt or by-code record, your notes and tests files, your by-code scripts, boxes files, jobs files and call log
into one tar to attach to a message to the receiving desk.
usage: python3 r6/tools/sendpack6.py <YOUR_AGENT_NAME> <PACK_NAME> <PIC_tN> [<PIC_tN> ...]
   or: python3 r6/tools/sendpack6.py <YOUR_AGENT_NAME> <PACK_NAME> --sheet <CODE> [--sheet <CODE> ...]   (every converted take of those sheets not sent before)
   or: python3 r6/tools/sendpack6.py <YOUR_AGENT_NAME> <PACK_NAME> --new                               (every converted take not sent before)
Writes /home/user/workspace/r6/outbox/<PACK_NAME>.tar and prints its path, size and the PIC list. Records what was sent in r6/outbox/sent.json."""
import sys, os, re, tarfile, shutil, glob, json
W = "/home/user/workspace"
agent, name, rest = sys.argv[1], sys.argv[2], sys.argv[3:]
assert re.fullmatch(r"[a-z_]+", agent) and re.fullmatch(r"[A-Za-z0-9_\-]+", name) and rest
PAT = r"((?:PL-[A-Za-z0-9\-]+)|(?:[A-Z]+\d+))(?:-\d+)?(?:_m\d+[a-z]?)?(?:_c|_plate\d+)?_t\d+"
os.makedirs(f"{W}/r6/outbox", exist_ok=True)
sent_f = f"{W}/r6/outbox/sent.json"; sent = json.load(open(sent_f)) if os.path.exists(sent_f) else {}
pics = []
if rest[0] in ("--sheet", "--new"):
    codes = [x for x in rest if not x.startswith("--")]
    for p in sorted(glob.glob(f"{W}/r6/clean/*_t*.webp")):
        n = os.path.basename(p)[:-5]; m = re.fullmatch(PAT, n)
        if m and (rest[0] == "--new" or m.group(1) in codes) and n not in sent: pics.append(n)
    assert pics, "nothing new to send"
else: pics = rest
members = []; sheets = set(); tiles = set()
for p in pics:
    m = re.fullmatch(PAT, p); assert m, f"not a PIC_tN name: {p}"
    sheets.add(m.group(1)); tiles.add(re.match(r"((?:PL-[A-Za-z0-9\-]+)|(?:[A-Z]+\d+-\d+))", p).group(1) if re.match(r"((?:PL-[A-Za-z0-9\-]+)|(?:[A-Z]+\d+-\d+))", p) else m.group(1))
    for f in (f"r6/clean/{p}.webp", f"r6/prompts/{p}.txt"):
        assert os.path.exists(f"{W}/{f}"), f"missing {f} (run python3 r6/tools/clean6.py; write the prompt file, or the by-code record, to r6/prompts/)"
        members.append(f)
    b = f"r6/tests/boxes/{p}.json"
    if os.path.exists(f"{W}/{b}"): members.append(b)
for s in sorted(sheets):
    if os.path.exists(f"{W}/r6/notes/{s}.json"): members.append(f"r6/notes/{s}.json")
    else: print(f"note: r6/notes/{s}.json does not exist yet; write it before you pack")
for t in sorted(tiles):
    if os.path.exists(f"{W}/r6/tests/{t}.json"): members.append(f"r6/tests/{t}.json")
    else: print(f"note: r6/tests/{t}.json does not exist yet; write it before you pack")
for f in sorted(glob.glob(f"{W}/r6/jobs/*.json")) + sorted(glob.glob(f"{W}/r6/code/*")):
    if os.path.isfile(f) and os.path.getsize(f) < 400000: members.append(os.path.relpath(f, W))
if os.path.exists(f"{W}/r6/log/gen.jsonl"):
    shutil.copy2(f"{W}/r6/log/gen.jsonl", f"{W}/r6/log/gen_{agent}.jsonl"); members.append(f"r6/log/gen_{agent}.jsonl")
out = f"{W}/r6/outbox/{name}.tar"
with tarfile.open(out, "w") as t:
    for f in dict.fromkeys(members): t.add(f"{W}/{f}", arcname=f)
for p in pics: sent[p] = name
json.dump(sent, open(sent_f, "w"), indent=0)
print(out, f"{os.path.getsize(out)/1e6:.1f} MB", f"{len(pics)} pictures")
print("PICs:", " ".join(pics))
