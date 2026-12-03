#!/usr/bin/env python3
import csv
import datetime as dt
import hashlib
import io
import re
import shutil
import subprocess
from pathlib import Path
from zoneinfo import ZoneInfo

O = Path("r6/marks/out/pcd62")
P = O.with_name("pcd61")
M = Path("r6/marks")
I = M / "inbox"
B = M / "briefs/dec01_p24"
A = Path("r6/kit/redraw/inbox/x_mail_dec2")
PP = Path("r6/pp/in")
S = Path("r6/state")
K = Path("r6/kit/ROOT-PICKS-376-ON.md")
prior = P / "PHASE24-PATH-13.tsv"
prior_todo = P / "PHASE24-PATH-TO-DONE-AT-PATH-13.tsv"
note = B / "PCD62_note1_sent.txt"
tz = ZoneInfo("America/Boise")
repo = "BrandonChurch93/Top-Down-Rouge-Like-Game"
api = subprocess.run(
    ["gh", "api", f"repos/{repo}/commits?sha=main&per_page=6",
     "--jq", '.[] | [.sha, .commit.committer.date, (.commit.message|split("\\n")[0])] | @tsv'],
    text=True, capture_output=True, check=False,
)
main = [x.split("\t") for x in api.stdout.splitlines() if x.strip()] if api.returncode == 0 else []
assert all(len(x) == 3 and re.fullmatch(r"[a-f0-9]{40}", x[0]) for x in main)
stamp = dt.datetime.now(tz)
clock = stamp.strftime("%Y-%m-%d %H:%M:%S %Z")
free = shutil.disk_usage("/").free
assert free >= 1_200_000_000, f"STOP: / free {free} B"


def allowed(p):
    s = str(p).lower()
    return not any(x in s for x in ("root-only", "root_only", "root_view", "root_masks", "seat", "score", "crosswalk", "blind/", "answer", "/keys/", "hbb-p24-13", "hbb-p24-14", "hbb_p24_13", "hbb_p24_14"))


def sha(b):
    return hashlib.sha256(b).hexdigest()


def binding(p):
    b = p.read_bytes()
    return f"{p} ({len(b)} B, SHA-256 {sha(b)})"


def lines(p):
    return p.read_text().splitlines()


def readtsv(p):
    with p.open(newline="") as f:
        return list(csv.reader(f, delimiter="\t"))


def savetsv(name, rows):
    buf = io.StringIO(newline="")
    csv.writer(buf, delimiter="\t", lineterminator="\n").writerows(rows)
    write(name, buf.getvalue())


def write(name, content):
    b = content.encode()
    p = O / name
    assert 0 < len(b) < 2_000_000
    free = shutil.disk_usage("/").free
    assert free >= 1_200_000_000, f"STOP: / free {free} B"
    assert not p.exists() or p.stat().st_nlink == 1
    p.write_bytes(b)


def tbl(head, rows):
    def line(xs):
        return "| " + " | ".join(str(x).replace("|", r"\|").replace("\n", " ") for x in xs) + " |"
    return "\n".join([line(head), line(["---"] * len(head)), *(line(x) for x in rows)])


def order(oid):
    return B / f"{oid}_sent.txt"


def delivery(p):
    return next((i for i, x in reversed(list(enumerate(lines(p), 1))) if '"delivered":true' in x), 0)


checks = {
    23: ("LDA-P24-18", "look_developer_a", "0352", "0356", "0401", "x_lda_P24_18_row23", "LDA-P24-18 AT97-1_m1_c_t1 hand-in.md", "LDB-P24-11"),
    26: ("KBA-P24-7", "knight_builder_a", "0349", "0357", "0402", "x_kba_P24_7_row26", "KBA-P24-7 AT97-1_m4_c_t1.md", "HBA-P24-17"),
    28: ("HBA-P24-18", "horse_builder_a", "0350", "0355", "0401", "x_hba_P24_18_row28", "HBA-P24-18 AT97-1_m6_c_t1.md", "HBB-P24-9"),
}
row_of = {"LDA-P24-16": 25, "LDA-P24-17": 25, "KBA-P24-6": 25, "LDA-P24-15": 24, "LDA-P24-19": 37}
for row, values in checks.items():
    row_of[values[0]] = row
    row_of[values[0] + "B"] = row
    row_of[values[-1]] = row

candidates = set((M / "briefs").rglob("*_sent.txt"))
candidates.update(A.glob("MAIL-*.txt"))
candidates.update(PP.glob("*.txt"))
candidates.update(S.glob("*_sent.txt"))
freeze = []
recent = []
previous = dt.datetime(2026, 12, 2, 15, 27, 50, tzinfo=tz).timestamp()
for p in sorted(candidates):
    if not allowed(p) or not p.is_file():
        continue
    mtime = p.stat().st_mtime
    if mtime > stamp.timestamp():
        continue
    data = p.read_bytes()
    body = data.decode("utf-8", errors="replace")
    ln = body.splitlines()
    delivered = next((i for i, x in reversed(list(enumerate(ln, 1))) if '"delivered":true' in x), 0)
    if p.parent == A or p.parent == PP:
        method = "saved mail"
    elif delivered:
        method = f"explicit delivered, line {delivered}"
    elif p.name == "mail_pp_mail48_sent.txt" and '"status":"queued"' in body:
        method = "queued not delivered; later reply separate"
    else:
        method = "sent-labeled text without verified explicit JSON delivery"
    rows = {r for oid, r in row_of.items() if re.search(r"(?<![A-Z0-9])" + re.escape(oid) + r"(?![A-Z0-9])", p.name)}
    if p.name in ("mail_pp_mail48_sent.txt", "mail_pp_dec2_1530.txt"):
        rows.add(37)
    if p in (note, order("PCD62")):
        rows.update((23, 25, 26, 28, 37))
    clockfile = dt.datetime.fromtimestamp(mtime, tz).strftime("%Y-%m-%d %H:%M:%S.%f %Z")
    freeze.append([p, len(data), sha(data), method, ",".join(map(str, sorted(rows))) or "context", clockfile])
    if mtime > previous:
        recent.append(freeze[-1])

grid = readtsv(prior)
path = [x[:] + [""] for x in grid]
assert len(path) == 83 and all(len(x) == 31 for x in path)
path[0][-1] = "PCD62 change since PATH-13 (including filed a.–d., tile wording and exact source)"
full_prior = readtsv(prior_todo)
i = next(i for i, x in enumerate(full_prior) if x and x[0] == "PATH-13 physical row")
ownhead = full_prior[i][:]
ownhead[0] = "PATH-14 physical row"
own = [x[:] for x in full_prior[i + 1:] if x]
by = {int(x[0]): x for x in own}
earlier = [x[:] for x in full_prior[2:i] if x]
todo = {}
changes = []


def add(k, kind, done, job, who, blocker, ev, payload, state, detail):
    p = path[k - 1]
    p[12:19] = [done, ev, job, who, kind, blocker, ev]
    p[-1] = f"PATH-13:{k} to PATH-14:{k}. {detail}"
    by[k][2:] = [kind, done, job, who, blocker, ev]
    todo[str(k)] = [str(k), "1", job, state, payload, blocker, who]
    changes.append([k, kind, done, detail, ev])


report = {k: I / (checks[k][5] + "_s2") / checks[k][6] for k in checks}
lock23 = I / "x_lda_P24_18_row23_s2/LDA-P24-18_stage1_abc_dlock.md"
locks26 = I / "x_kba_P24_7_row26_s2"
lock28 = I / "x_hba_P24_18_row28_s1/HBA-P24-18 stage1 record.md"
bins = {
    23: [
        ("a", "a1, a3, a4, a5, a6, a7, a8 passed; a5b, a2 not judged", "25–33"),
        ("b", "b1 passed; b2 and half-strength pigment not judged; held source reported, never a fault", "34–36,85–86"),
        ("c", "L–held and code 1–2 contrasts measured, not judged", "37–38"),
        ("d", "d1 passed; d2 not judged; locator lights reported, not judged", "39–41"),
    ],
    26: [
        ("a", "passed exact route, protected equality and decoded source; a2 not judged", "20–39,57"),
        ("b", "passed for tracked directional residual; weak/untrackable, generic tint and held material not judged by this residual method", "41–57"),
        ("c", "contrast measured, not judged", "59–65"),
        ("d", "passed exact protected parent and decoded attribution; no proved tested fault; categorical body-colour, physical shadow limits and cosmetic contours not judged", "67–73"),
    ],
    28: [
        ("a", "passed scope and key; a-src not judged (frozen version 1 diagnostic, not a fault; post-result version 2 diagnostic); a2 not judged", "26–28,46,57,61"),
        ("b", "not judged; laid-only, held and seam values recorded only", "29,52,61"),
        ("c", "measured, not judged", "30,61"),
        ("d", "not judged in part: d0 exact-unchanged and d1 changed/equal are reported without separate assigned bins; d2 not judged; d3 passed", "31,61"),
    ],
}
tile = {
    23: "Recorded stand-in: retained old panel and red/white scraps of old mark were left parent-equal, not a new patch; record the filed passes and the not-judged a2/a5b, b2/half-strength pigment, c, d2 and locator lights.",
    26: "Recorded stand-in: protected left pink panel and retained keyed flecks stay; record a and tracked b plus exact retention/attribution, and say a2, untrackable tint, c and categorical body-colour/shadow/cosmetic scopes were not judged.",
    28: "Recorded stand-in: retained old mark/red fringe is held, not a proved new defect; record a and d3, with a-src, a2, b, c and d2 not judged.",
}
sent_index = []
for k, (oid, who, rec, s1, final, dirname, name, painter) in checks.items():
    start = order(oid)
    follow = order(oid + "B")
    recp = A / f"MAIL-{rec}PM-{who}-{oid}-received.txt"
    s1p = A / f"MAIL-{s1}PM-{who}-{oid}-stage1-freeze.txt"
    recb = A / f"MAIL-0359PM-{who}-{oid}B-received.txt"
    finp = A / f"MAIL-{final}PM-{who}-{oid}-handin.txt"
    a, b = delivery(start), delivery(follow)
    assert 0 < a and 0 < b and all(x.is_file() for x in (recp, s1p, recb, finp))
    assert start.stat().st_mtime < s1p.stat().st_mtime < follow.stat().st_mtime < finp.stat().st_mtime
    sha_rows = lines(report[k].parent / "SHA256SUMS")
    assert any(sha(report[k].read_bytes()) in x and name in x for x in sha_rows)
    sent_index.append([k, f"{start}:{a}", f"{s1p}:1–2", f"{follow}:{b}", f"{recb}:1–2", f"{finp}:1–2"])
    bintext = " ".join(f"{letter}. {binval} ({report[k]}:{ln})." for letter, binval, ln in bins[k])
    refs = f"{K}:143–144,148,151–152; {start}:{a}; {recp}:1–2; {s1p}:1–2; {follow}:{b}; {recb}:1–2; {finp}:1–2; {report[k]}; {note}:3."
    add(k, "Recorded stand-in; independent a.–d. filed, no retake",
        f"First pass {painter}; final staged check {oid} by {who}. STATED by checker (including his measured results; not a new root ruling): {bintext} TILE LINE (draft for root): {tile[k]}",
        "Root reads final record and places bound working take with retained-mark and checker-scope wording; no helper recheck, retake or new paint.",
        "Root only for tile and judgment; checker released.",
        "Root tile reading and exact page placement not established at freeze.",
        refs, binding(report[k]), "CHECK FILED; ROOT TILE ACTION",
        f"{oid} A and B delivered after the corresponding stage gates; checker filed a.–d., bins unaltered here. {tile[k]}")

ev25 = f"{K}:145,149–150,153; {order('LDA-P24-16')}:71; {order('LDA-P24-17')}:22; {A}/MAIL-0343PM-look_developer_a-LDA-P24-16-handin.txt:2,9,22; {A}/MAIL-0348PM-look_developer_a-LDA-P24-17-handin.txt:2,4–19,26; {O}/HANDS-25C.tsv; {note}:4."
take25 = I / "x_lda_P24_17_row25/AT97-1_m3_c_t1_bare_r1_t2.webp"
add(25, "Recorded stand-in, take 2; independent check not judged by pick 482",
    "Take 1: logged four omitted KBA freeze files, 0 laid STATED by painter; correction supplied all four. Take 2: proof reproduction STATED by painter. MEASURED by root (pick 479): 7441 changed in E 7443, 0 outside E, 0 in hold, key equals the 6216-px hold, source map 1 only in E. No third try. STATED pick 482: no hand appointed; no relaxation of the exact-still screen.",
    "Root records take 2 as stand-in: retained old mark stays visible outside the proved area; independent a.–d. not judged. No new check, paint or retake.",
    "Root only; no helper cleared or appointed.",
    "Root exact tile record and page placement not established.",
    ev25, binding(take25), "ROOT PAGE RECORD; NO CHECK",
    "Retain take 1 only as history; working take 2 remains unchanged. Tile line: visible old mark outside the proved area, independent check not judged.")

pl = PP / "mail_pp_dec2_1530.txt"
draft37 = O / "PROOF-ORDER-37-AT21-3_m2.txt"
sent37 = order("LDA-P24-19")
assert delivery(sent37) == 44
notice37 = [p for p in candidates if p.parent == A and "LDA-P24-19-" in p.name and allowed(p) and p.stat().st_mtime <= stamp.timestamp()]
rec37 = sorted(p for p in notice37 if p.name.endswith("-received.txt"))
return37 = [p for p in notice37 if any(x in p.name for x in ("freeze", "handin", "seal"))]
assert not return37, "Read the new row 37 stage return before freezing."
assert not order("LDA-P24-19B").is_file(), "Read the new row 37 stage issue before freezing."
recnote37 = ("Saved receipt: " + ", ".join(f"{p}:1–4" for p in rec37) + "; STATED by recipient: exact inputs verified and no prior moment-2 record.") if rec37 else "No saved receipt found at this freeze."
for n, b, h in (
    ("AT21-3_m2_t1.webp", 617526, "70e8919b03eec1e5c12970109aadd2a82b94de036bd74daa070fc5e9af1adec4"),
    ("AT21-3_m2_t1_body_matte_d1.png", 2929, "12784f9d0822efb8c3a45b381ed3a5bece17b4c0f869f869e69cb9faceae7559"),
):
    p = Path("/dev/shm/attach_ldap2419") / n
    data = p.read_bytes()
    assert len(data) == b and sha(data) == h
ev37 = f"{K}:147,154; {S}/mail_pp_mail48_sent.txt:14,22; {pl}:3–10,18; {O}/MAP-READ-37-AT21-3_m2.md; {draft37}; {O}/HANDS-37.tsv; {sent37}:4–14,38–44. {recnote37}"
add(37, "Planner wording adopted; LDA-P24-19 Stage 1 delivered",
    "STATED by Planner: all olive liquid is separate protected effect (including beyond box); body protected; proved bare floor required only under visible danger colour; other floor unchanged; ambiguous or unwitnessed stays. MEASURED parent digest matches; two staged file bytes verified. Root delivered Stage 1 to look_developer_a at 4:06:46 PM MT; no seal, witness proof or paint filed. " + recnote37,
    "Await Stage 1 classification seal; then root gates Stage 2 frozen witness controls/proof, then Stage 3 proved-px-only paint (otherwise unchanged hold).",
    "look_developer_a on the issued task; root gates each stage. horse_builder_a reserved for a later independent read, not ordered; painter_ef blind only.",
    "Stage 1 class seal is due 4:55 PM MT; three witness originals are named for Stage 2 but not attached or issued.",
    ev37, binding(sent37), "STAGE 1 DELIVERED; DO NOT DUPLICATE",
    "Classification hold lifted by hash match and Planner wording. Pick 483 appoints LDA, delivery :44. No result or witness release inferred.")

order_now = ["23", "25", "26", "28", "24", "37"]
oldby = {x[0]: x for x in earlier}
queue = [todo.get(k, oldby[k]) for k in order_now] + [x for x in earlier if x[0] not in order_now]
numbers = [int(y.strip()) for x in queue for y in x[0].split(",")]
assert len(numbers) == len(set(numbers)) == 56
assert set(numbers) == set(by) - {41, 71}
assert all(a[:-1] == b for a, b in zip(path[71:], grid[71:]))
assert all(a[:12] == b[:12] for a, b in zip(path[1:], grid[1:]))
assert {n for n in range(2, 84) if path[n-1][:-1] != grid[n-1]} == {23,25,26,28,37}

dispatch = [
    ["painter_ab", "25 and other independent read routes", 0, "NONE CLEARED", f"Exact-still screen: pick 482 ({K}:153) finally closes the row 25 option; no root appointment for a different verified still.", "None", "Do not issue."],
    ["painter_ef", "Reserved blind floor/read route", 0, "NONE CLEARED", f"No cleared exact blind packet for this hand; carry blind reservation ({K}:75–77,90,153).", "None", "No technical reveal."],
    ["horse_builder_b", "Next eligible production route", 0, "NONE CLEARED", f"No separate exact assignment; pick 483 ({K}:154) assigned 37 elsewhere, and row 28's earlier paint is not reissued.", "None", "Do not issue without root appointment."],
    ["knight_builder_b", "Next eligible technical route (pick 466)", 0, "NONE CLEARED", f"Next exact assignment not cleared under pick 466 ({K}:136); m2 row 37 donor exposure at {O}/HANDS-37.tsv:7.", "None", "Do not issue."],
    ["look_developer_b", "Next eligible production route", 0, "NONE CLEARED", f"No separate exact assignment; pick 483 ({K}:154) assigned 37 elsewhere; no repeat of 23 or 38.", "None", "Do not issue without root appointment."],
    ["knight_builder_a", "26 filed; next exact technical route", 0, "NONE CLEARED", f"No new named root assignment. Row 37 has this hand's prior mask/Planner question record ({O}/HANDS-37.tsv:2); row 25 independent check is closed.", "None", "No repeat of row 26."],
    ["horse_builder_a", "Reserved later independent read of 37 under pick 483", 0, "NONE CLEARED", f"No sealed working take for later independent read ({K}:154). {A}/MAIL-0401PM-horse_builder_a-HBA-P24-18-handin.txt:2 reads / 10989568 B and /dev/shm 15278080 B; {note}:6 says no job needing room.", "None", "No file pack and no later read appointment at this freeze."],
    ["look_developer_a", "37 classification and seal (LDA-P24-19 Stage 1)", 1, "ISSUED; BUSY; NO DUPLICATE", f"Pick 483 ({K}:154), explicit delivery 4:06:46 PM MT at {sent37}:44. Next gate: Stage 1 seal. {recnote37}", binding(draft37) + "; " + binding(sent37), "Stage 2 witness originals only after root accepts seal; do not send now."],
]

# Check receipt and full binder consistency without opening raw pictures or restricted evidence.
receipt28 = A / "MAIL-0350PM-horse_builder_a-HBA-P24-18-received.txt"
corr28 = A / "MAIL-0350PM-horse_builder_a-HBA-P24-18-receipt-correction.txt"
assert "c37314e6" in "\n".join(lines(corr28))
assert "0.8889" in lines(report[28])[28] and "0.889" in lines(A / "MAIL-0401PM-horse_builder_a-HBA-P24-18-handin.txt")[13]
assert len(dispatch) == len({x[0] for x in dispatch}) == 8
freeze_rows = [["safe path", "bytes", "SHA-256", "custody type", "physical row if known", "disk mtime corroboration (not send clock)"], *freeze]
head = "UNKNOWN (API read unavailable)" if not main else f"{main[0][0]} ({main[0][1]}; {main[0][2]})"

savetsv("PATH-14-FREEZE.tsv", freeze_rows)
savetsv("PHASE24-PATH-14.tsv", path)
savetsv("PHASE24-PATH-TO-DONE-AT-PATH-14.tsv", [["ORDER NOW"], full_prior[1], *queue, [], ownhead, *own])
savetsv("DISPATCH-4.tsv", [["hand", "order or blocked reservation", "stills it could advance if prerequisite clears", "state at freeze", "evidence and single gate", "exact on-disk payload / bytes", "delivery if root orders", "freeze clock"], *[x+[clock] for x in dispatch]])
write("PHASE24-PATH-TO-DONE-AT-PATH-14.md", f"""# Phase 24 path to done at PATH-14 | {clock}

Five owner routes changed since PATH-13. Rows 23, 26 and 28 have filed two-stage checks; row 25 has a final no-check pick and stays take 2. Row 37's Stage 1 classification order is now issued to look_developer_a, not ready for a duplicate or Stage 2. Existing 24, 27, 38 and 39 gates carry. No page endpoint was verified as changed.

## Order now or gate first
{tbl(full_prior[1], queue)}

## Reconciliation

- **82 records; 70 owners; 12 linked displays; 56 unfinished:** no owner, alias, or page binding revised. The linked displays are 72→49, 73→51, 74→52, 75→54, 76→55, 77→56, 78→57, 79→58, 80→60, 81→64, 82→66, 83→41.
- **Seven current unfinished stand-in routes:** 23, 24, 25, 26, 28, 38, 39. Row 41/83 is the separately settled earlier route; not a duplicate work item.
- **Eight other painted independently read, with look/ruling open:** 32, 33, 34, 48, 50, 53, 69, 70.
- **41 other unfinished:** includes row 37 (Stage 1 issued; Stage 2 gated) and all still-proof/recovery/decision gates carried from PATH-13.
- **12 already shown with no new Phase 24 work:** 15, 22, 42, 44, 49, 51, 52, 54, 59, 61, 63, 65. Row 71 remains an empty-paint route with no production.

Freeze {clock}; / {free} B free. The records index is {O}/PATH-14-FREEZE.tsv; prior PATH-13 amendments stay where filed. The eight dispatch lines include the one new issue by root and exclude any duplicate. A count is not an approval.

## Outstanding owner-by-owner record
{tbl(ownhead,[x for x in own if x[0] not in ("41","71")])}

## No production order
{tbl(ownhead,[x for x in own if x[0] in ("41","71")])}
""")
write("PATH-14-CHANGES.md", f"""# Phase 24 PATH-14 changes | {clock}

MEASURED: base {binding(prior)}. Five owners recategorized, no page rows changed. Total 82 physical records, 70 owners, 12 alias displays, 56 unfinished. Freeze binds {len(freeze)} allowed order/mail files, {len(recent)} newer by disk write time than the PATH-13 clock. Saved-mail timestamps and explicit delivery lines, not mtimes, establish sequence. Main read via GitHub API: {head}. No conclusion on the hosted page by branch-head inference.

## Changes and exact page-record handoff
{tbl(["Row","Route","Filed record, not approval","Next statement / difference","Evidence"], sorted(changes))}

## Independent check custody
{tbl(["Row","Explicit Stage 1 delivery","Saved stage 1 freeze","Explicit Stage 2 delivery","Saved Stage 2 receipt","Saved final hand-in"],sent_index)}

- **Picks 474/478/479/482:** 474 names LDA for row 25 and routed nine files. 478 logs the omitted four proof declarations and authorizes one last attempt. 479 keeps take 2 and its retained mark. 482 sets the independent check to not judged and no relaxed screen or appointment. Each prior line and take stays history. No third try.
- **Pick 475:** scratch deduplication is operational custody, not paint or a page placement. Per pick 475, root MEASURED 164610048 B freed; this keeper did not repeat the disk operation.
- **Picks 476/477/480/481:** 476 adopts Planner's row 37 point 5 on exact parent; no native classes yet sealed. 477/480 appoint the three checkers, with painter result records held back. 481 releases records after the locks; HBA a-src final not judged. None of these picks is approval.
- **Pick 483:** LDA-P24-19 Stage 1 delivered to look_developer_a at 4:06:46 PM MT; exactly two bound inputs, no donor pictures until root accepts the Stage 1 seal. Planner's full quoted words win if job text differs. HBA is reserved for later independent read only; EF remains for blind work. {recnote37}
- **All three:** Stage 1 no painter records; Stage 2 only returned comparison records, no rerun. Final per-line bins in the primary path and current order above are STATED by the checkers (their files say which figures they measured). {note}:3 says root saved and filed them but had not judged them; no new bin inferred. The proposed tile lines preserve the difference between an unchanged retained mark and any judged new fault.

## Unsent wording drafts against returned results

- **KBA-P24-7, row 26:** not routed ({note}:5, numbered item 4). No filed check line appears to depend on a reading the draft would have changed. The actual tests bound the ordered corrected transform, renderer and AA dependency and the exact native membership, with independently reproduced nearest-half-even RGB; see {report[26]}:18,20–22,34–39 and {locks26}/A-LOCK.md:23–34. The drafted note did not prescribe or alter byte conversion. The physical-shadow scope remains not judged and the diagnostic is not promoted, {locks26}/D-LOCK.md:5–9.
- **LDA-P24-18, row 23:** not routed ({note}:5, numbered item 4). E used paint_fp_ir1, not a per-source map ({I}/x_lda_P24_18_row23_s1/c18_measure_frozen.py:37–39, {lock23}:33–40; final {report[23]}:45). The guard diagnostic union was separated per donor in the filed addendum, which matches the point of the clarification ({lock23}:77–79; {report[23]}:54). The unpainted-shadow wording would affect one reported **diagnostic definition**: c18_measure_frozen.py:42 unions hold_parent_shadow_not_bare with parent_shadow, which is the combined line in {lock23}:76 and {report[23]}:53; the draft would reserve the hold name for the hold member alone and report parent shadow separately. That line has no assigned bin. a2 was already undefined/not judged ({report[23]}:33,85); the proof and no-change line predicates do not use that union as a veto, and no filed bin is changed. No recheck or retake proposed.

## Differences preserved instead of rounded or merged

- **HBA row 28 receipt:** original abbreviations at {receipt28}:7–10 vs code-read correction {corr28}:2–8. Printed m8_t1 was 4514b02b…7572df573, corrected to 4514b02b…c37314e6. Both mails remain; full archived order hash controls. Receipt correction states full bindings matched. Do not treat abbreviated suffixes as independent file identities.
- **HBA row 28 measurement print:** b threshold observation 0.889 in {A}/MAIL-0401PM-horse_builder_a-HBA-P24-18-handin.txt:14 vs 0.8889 in {report[28]}:29. Both are printed, same not-judged bin. Original Stage 1 a-src version 1 called a fault on rint and version 2 was only an after-result truncation diagnostic ({lock28}:52–61); final report :27,46 and pick 481 rule not judged, not a current fault. Neither diagnostic is a passed independent byte-conversion test.
- **LDA row 23 class accounting:** net native unsupported/unresolved and painter's in-C/out-of-C split describe the same pixels ({report[23]}:72). Pick 473a says kept 6245 was root's alone in the first mail comparison ({K}:144), but the later checker cites painter's carried Phase B written report for the matching retained count ({report[23]}:70); this is not a retroactive change to the first mail.
- **Row 24:** prior pick 472, no paint, no third, unchanged bin. Original picture remains a recorded stand-in, with old mark because no sibling proved bare floor. No new placement proof.
- **Row 27:** TIE-1 remains held/not judged; no current exact page landing or replacement was established by the scoped records. Do not infer a body/shadow answer or a seat from the seven-px recovery or old page binding.
- **Row 38:** ordered parent 668152 B, SHA-256 b7885fcad42a39f8de3481cf1d7c3fabaa270b4c79e7d5c8e341d13ac3e91373, vs painter 2277008 B, SHA-256 e9f059a892b4031c9eb57249cf87f5a60b14d9f17672eb6962a5b40bb0752158; ordered witness 605024 B, SHA-256 191d8a8e77f16c6da3a90bc37ab5d13b885ddefdf284b320876d7551006f6124, vs painter 2295370 B, SHA-256 2e16e57b5b1086c43e21077276bd522e129f64935455f9880b97fb4520c64053. {order('LDB-P24-10')}:47–48 and {I}/x_ldb_P24_10_row38/LDB-P24-10 AT21-4_m1_t1.txt:31–32; {M}/out/pab85/ad/PAB85-ROW38.md:35. Encoded bindings differ; decoded equality still UNKNOWN; no page change inferred. Row 39's distinct comparison remains unchanged.

## Dispatch gate

{O}/DISPATCH-4.tsv contains exactly one line per hand on the eight-hand roster; LDA is newly busy on 37 Stage 1 under pick 483, the remaining seven have no cleared issue. No blind-material disclosure or work requiring room is routed to HBA. No Git, no read of game/, no page action, no restricted record access. Root alone routes all orders.
""")
names = ["PHASE24-PATH-14.tsv","PATH-14-CHANGES.md","PHASE24-PATH-TO-DONE-AT-PATH-14.tsv","PHASE24-PATH-TO-DONE-AT-PATH-14.md","DISPATCH-4.tsv","PATH-14-FREEZE.tsv"]
write("SHA256SUMS-JOB4", "".join(f"{sha((O/n).read_bytes())}  {n}\n" for n in names))
print(clock, free, len(freeze), len(recent), head)
