#!/usr/bin/env python3
"""Proves APPROVED.tsv against the repo at 5cf695e2.

Run by the planning on Dec 2, 2026, against a worktree at 5cf695e2 (/tmp/dk_integrate). It is a record of that
run, not a check for the Builder. The Builder's check is: sha256sum -c MANIFEST.sha256 in references/approved/.

Checks, for every row: the source_path exists with that blob id; the bytes of
that blob have that sha256 and that size; the picture has that width and
height; his_words is an exact part of PLAN.md, on the line plan_line; the date
is the nearest dated heading above that line and the words lie inside quotation
marks there; every quote inside changes is an exact part of PLAN.md; new_name follows the pattern and does not repeat.
Also checks that keys.json and MANIFEST.sha256 agree with the list.
The repo is only read (git show, git ls-tree). Pictures are held in memory.
Run: python3 verify.py   (prints, and writes VERIFY.txt beside itself)
"""
import csv, hashlib, io, json, os, re, subprocess, sys
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
REPO, REV = "/tmp/dk_integrate", "5cf695e2"
Image.MAX_IMAGE_PIXELS = None


def git(*a):
    return subprocess.run(["git", "-C", REPO, *a], check=True, stdout=subprocess.PIPE).stdout


out, fails = [], []


def say(s):
    out.append(s)


def bad(key, what):
    fails.append(f"FAIL {key}: {what}")


plan = git("show", f"{REV}:PLAN.md").decode("utf-8")
plan_lines = plan.split("\n")
full_rev = git("rev-parse", REV).decode().strip()
rows = list(csv.DictReader(open(os.path.join(HERE, "APPROVED.tsv"), encoding="utf-8"), delimiter="\t",
                           quoting=csv.QUOTE_NONE))
COLS = ["key", "tier", "what", "his_words", "date", "plan_line", "source_path", "blob", "sha256", "bytes",
        "width", "height", "new_name", "changes"]
if list(rows[0].keys()) != COLS:
    bad("header", f"columns are {list(rows[0].keys())}")
names, keys, total = set(), set(), 0
n_quotes_in_changes = 0
for r in rows:
    k = r["key"]
    if k in keys:
        bad(k, "key repeats")
    keys.add(k)
    if r["tier"] not in ("named", "set"):
        bad(k, "tier is neither named nor set")
    # the file in the repo
    ls = git("ls-tree", "-l", REV, "--", r["source_path"]).decode().strip()
    if not ls:
        bad(k, "source_path is not in the repo"); continue
    meta, path = ls.split("\t", 1)
    _m, typ, blob, size = meta.split()
    if path != r["source_path"] or typ != "blob":
        bad(k, "ls-tree gave another path or type")
    if blob != r["blob"]:
        bad(k, f"blob id is {blob}")
    data = git("show", f"{REV}:{r['source_path']}")
    if str(len(data)) != r["bytes"] or size != r["bytes"]:
        bad(k, f"size is {len(data)}")
    if hashlib.sha256(data).hexdigest() != r["sha256"]:
        bad(k, "sha256 differs")
    if hashlib.sha1(b"blob %d\0" % len(data) + data).hexdigest() != r["blob"]:
        bad(k, "bytes do not hash to the blob id")
    im = Image.open(io.BytesIO(data))
    if (str(im.width), str(im.height)) != (r["width"], r["height"]):
        bad(k, f"pixel size is {im.width}x{im.height}")
    if im.format != "PNG":
        bad(k, f"format is {im.format}")
    if " - Clean - " not in r["source_path"] or not r["source_path"].startswith("references/drafts/round-"):
        bad(k, "source is not a clean file")
    total += len(data)
    # his words
    ln = int(r["plan_line"])
    if not r["his_words"] or r["his_words"] not in plan:
        bad(k, "his_words is not an exact part of PLAN.md")
    elif r["his_words"] not in plan_lines[ln - 1]:
        bad(k, f"his_words is not on PLAN.md line {ln}")
    elif not any(r["his_words"] in span for span in re.findall(r'"([^"]*)"', plan_lines[ln - 1])):
        bad(k, "his_words is not inside quotation marks on that line")
    head = None
    for i in range(ln - 1, -1, -1):
        m = re.match(r"^## Brandon's (?:words|answers?) of (.*)$", plan_lines[i])
        if m:
            head = m.group(1); break
    if head != r["date"]:
        bad(k, f"date is not the heading above line {ln} ({head})")
    for qt, qln in re.findall(r'"([^"]+)" \([^()]*, PLAN\.md line (\d+)\)', r["changes"]):
        n_quotes_in_changes += 1
        if qt not in plan_lines[int(qln) - 1]:
            bad(k, f"a quote in changes is not on PLAN.md line {qln}")
    if r["changes"] and not re.findall(r'"([^"]+)" \([^()]*, PLAN\.md line (\d+)\)', r["changes"]):
        bad(k, "changes holds no quote with a line")
    # the new name
    want = re.compile(r"^Dusk Knight - Approved - %s - [A-Za-z0-9 '\-]+ - %sx%s\.png$" % (re.escape(k), r["width"], r["height"]))
    if not want.match(r["new_name"]) or "/" in r["new_name"] or any(ord(c) > 126 or ord(c) < 32 for c in r["new_name"]):
        bad(k, "new_name does not follow the pattern")
    if r["new_name"].lower() in names:
        bad(k, "new_name repeats")
    names.add(r["new_name"].lower())

# keys.json and MANIFEST.sha256
kj = json.load(open(os.path.join(HERE, "keys.json"), encoding="utf-8"))
if [(x["key"], x["file"], x["what"], x["tier"]) for x in kj] != \
        [(r["key"], "references/approved/" + r["new_name"], r["what"], r["tier"]) for r in rows]:
    bad("keys.json", "does not agree with APPROVED.tsv")
man = [l.rstrip("\n") for l in open(os.path.join(HERE, "MANIFEST.sha256"), encoding="utf-8")]
if man != [f"{r['sha256']}  {r['new_name']}" for r in sorted(rows, key=lambda r: r["new_name"])]:
    bad("MANIFEST.sha256", "does not agree with APPROVED.tsv, or is not sorted by name")

n_named = sum(1 for r in rows if r["tier"] == "named")
n_set = sum(1 for r in rows if r["tier"] == "set")
say(f"verify.py against {REPO} at {full_rev}")
say(f"rows: {len(rows)} (named {n_named}, set {n_set}); distinct quotes: {len({r['his_words'] for r in rows})}; "
    f"quotes inside changes checked: {n_quotes_in_changes}; rows with changes: {sum(1 for r in rows if r['changes'])}")
say(f"total bytes of the {len(rows)} pictures: {total}")
say(f"keys.json entries: {len(kj)}; MANIFEST.sha256 lines: {len(man)}")
for f in fails:
    say(f)
if fails:
    say(f"FAIL: {len(rows)} rows checked, {len(fails)} failures, listed above")
else:
    say(f"PASS: {len(rows)} rows checked, 0 failures; every source_path has its blob id, sha256, size and pixel size "
        f"at 5cf695e2; every his_words is an exact part of PLAN.md; no new_name repeats")
text = "\n".join(out) + "\n"
sys.stdout.write(text)
open(os.path.join(HERE, "VERIFY.txt"), "w", encoding="utf-8").write(text)
sys.exit(1 if fails else 0)
