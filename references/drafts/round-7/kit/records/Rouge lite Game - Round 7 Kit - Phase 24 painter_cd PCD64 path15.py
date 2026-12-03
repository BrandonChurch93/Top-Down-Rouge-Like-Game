import csv, datetime, hashlib, io, re, shutil, subprocess
from pathlib import Path
from zoneinfo import ZoneInfo

O=Path("r6/marks/out/pcd64")
P=O.parent/"pcd62"
I=O.parent.parent/"inbox"
B=O.parent.parent/"briefs/dec01_p24"
A=Path("r6/kit/redraw/inbox/x_mail_dec2")
K=Path("r6/kit/ROOT-PICKS-376-ON.md")
prior=P/"PHASE24-PATH-14.tsv"
tz=ZoneInfo("America/Boise")
repo="BrandonChurch93/Top-Down-Rouge-Like-Game"
probe=subprocess.run(["gh","api",f"repos/{repo}/commits?sha=main&per_page=3","--jq",".[].sha"],capture_output=True,text=True,check=False)
heads=probe.stdout.strip().splitlines() if probe.returncode==0 else []
freeze=datetime.datetime.now(tz)
free=shutil.disk_usage("/").free
assert free>=1_200_000_000,f"STOP: / {free} B"
assert heads[:2]==["21caaf2b1bf86adb449edfdcf165323657378578","1bae18183202ed0f76b87f900e5ea5fa88ad44e3"],"Main changed or API unavailable; inspect before freeze."
def get(p):
    with p.open(newline="") as f: return list(csv.reader(f,delimiter="\t"))
def digest(p):
    b=p.read_bytes()
    return len(b),hashlib.sha256(b).hexdigest()
def write(n,s):
    d=s.encode()
    assert 0<len(d)<2_000_000 and shutil.disk_usage("/").free>=1_200_000_000
    (O/n).write_bytes(d)

old=get(prior)
assert len(old)==83 and all(len(r)==31 for r in old)
assert digest(prior)==(194927,"f737ebedb97fb88abf06f409737f1acc06be37c2002e535c1b5ba56e3b87e277")
assert re.match(r"- 486\.",K.read_text().splitlines()[-1])
start=datetime.datetime(2026,12,2,16,8,56,tzinfo=tz).timestamp()
safe=re.compile(r"seat|score|root[-_](?:only|view|masks)|crosswalk|answer|hbb.p24.1[34]|blind|/keys/",re.I)
new=[]
for d in (B,A,Path("r6/pp/in"),Path("r6/state"),Path("r6/kit/redraw/sent")):
    for p in sorted(d.glob("*.txt")):
        if (d in (A,Path("r6/pp/in")) or p.name.endswith("_sent.txt")) and not safe.search(str(p)) and start<p.stat().st_mtime<=freeze.timestamp():
            new.append(p)
tags=[
    ("MAIL-0409PM-painter_cd-PCD62-JOB4","prior table delivery, not a row decision"),
    ("LDA-P24-19-stage1-seal-correction","37 seal record abbreviation corrected, no selector change"),
    ("LDA-P24-19-stage1-seal","37 Stage 1 returned"),
    ("LDA-P24-19B_sent","37 Stage 2 delivered after acceptance"),
    ("PCD63-JOB1","37-out ownership checked and separate item proposed"),
    ("PCD63-JOB2","13 admission drafts, no choice"),
    ("PCD63-JOB3","other queue drafts, no choice"),
    ("LDA-P24-19-stage2-seal","37 Stage 2 returned no proof"),
    ("LDA-P24-19C","37 Stage 3 withheld and hand released; no outside dispatch"),
    ("PAB86","landing plan or disk space, not a Phase 24 state transition"),
    ("PCD63_sent","keeper orders only"),
    ("PCD64_sent","37-out draft requested; admissions still unanswered at issue"),
    ("PCD64-JOB1","37-out order drafted for root only, not delivered to its hand"),
]
checked=[]
for p in new:
    tag=next((v for k,v in tags if k in p.name),None)
    assert tag is not None, f"New order/mail needs reading: {p}"
    assert p.read_text(),p
    checked.append((p,tag))

s1=A/"MAIL-0415PM-look_developer_a-LDA-P24-19-stage1-seal.txt"
s2=A/"MAIL-0426PM-look_developer_a-LDA-P24-19-stage2-seal.txt"
c=A/"MAIL-0443PM-look_developer_a-LDA-P24-19C-receipt.txt"
record=I/"x_lda_P24_19_row37_s2/STAGE2-PROOF.tsv"
order=O/"PROOF-ORDER-37-OUT.txt"
bb=B/"LDA-P24-19B_sent.txt"
cc=B/"LDA-P24-19C_sent.txt"
owner37=old[36]
assert owner37[1:5]==["AT113-2","AT21-3_m2","1","AT21-3_m2_t1"]
cur=[r+[""] for r in old]
cur[0][-1]="PATH-15 delta / scope ID (37-out is not a new physical page record)"
keep37=f"{K}:155–156; {s1}:2,9–16; {bb}:18; {s2}:2,9–29; {record}:13–24; {cc}:3–9,15; {c}:2"
cur[36][12:19]=[
    "UNCHANGED PARENT; RECORDED STAND-IN. Stage 1 accepted, Stage 2 sealed with 0 proved; Stage 3 not released. STATED LDA: only m3_t1 registered (0,0) on those landmarks; all seven frozen negatives were on rejected sources. MEASURED by root (pick 485): PROVED and SOURCE-DECISION empty; HOLD-NO-WITNESS 284, byte-equal to OLD-CERTAIN and disjoint from HOLD-MIXED 464. Nothing painted; no take made.",
    keep37,
    "Root records the unchanged-parent stand-in tile: danger colour shows in the box; 284 certain old-mark px have no proved witness; 464 px held between liquid and old mark. No new box work.",
    "Root only for tile binding; look_developer_a released from row 37 by LDA-P24-19C.",
    "Recorded stand-in; box closed, tile placement not verified.",
    "Exact page disposition/placement beyond the carried binding UNKNOWN; 37-out cannot reopen the box.",
    keep37,
]
cur[36][-1]="PATH-14:37 Stage 1 delivered/acknowledged, awaiting seal → Stage 1 accepted → Stage 2 delivered/no witness → box closed, unchanged recorded stand-in; no Stage 3, generator or second proof."

eo=f"{K}:157; {s1}:34; {cc}:11,15; {c}:2; {O.parent}/pcd63/ROW-37-OUTSIDE-BOX.md; {order}; {O}/ATTACH-37-OUT.tsv; {O}/OPEN-37-OUT.md"
r=[""]*32
r[0]="37-out | scope-only work item, not a page row"
r[1:5]=owner37[1:5]
r[9]="Shares row 37's native still; no new slot or binding. Do not copy page fields."
r[12]="OPEN BY PICK 486; DRAFT READY, NOT ISSUED at freeze. [560,500,1023,532): 4720 certain px; [1448,439,1465,443): 27 certain px, MEASURED by LDA and root as stated in pick 486. Outside both scope and work of closed row 37."
r[13]=eo
r[14]="Root may release Stage A for locally frozen registration, then separately release B for bare support, then C only for proved px. If no proved witness, close unchanged. One try, no second."
r[15]="look_developer_a named by root; released from 37 and waiting for 37-out order. Root routes and gates; Planner can close."
r[16]="Proof first; no additional tile"
r[17]="All three original candidates UNKNOWN at each outside place. No inherited registration. No paint on body, whole liquid, closed box or sealed sets."
r[18]=eo
r[31]="New since PATH-14: first found without an owner; pick 486 opens one separate work item, not an additional physical/page owner."
cur.append(r)
assert all(a[:12]==b[:12] for a,b in zip(cur[1:83],old[1:]))
assert [i for i in range(1,83) if cur[i][:-1]!=old[i]]==[36]
assert len(cur)==84 and all(len(r)==32 for r in cur)

s=io.StringIO(newline="")
csv.writer(s,delimiter="\t",lineterminator="\n").writerows(cur)
write("PHASE24-PATH-15.tsv",s.getvalue())
b,h=digest(prior)
md=f"""# Phase 24 PATH-15 changes | {freeze:%Y-%m-%d %H:%M:%S %Z}

MEASURED keeper start: 2026-12-02 16:52:04 MST, / available 1357484032 B. Freeze: {freeze:%Y-%m-%d %H:%M:%S %Z}, / available {free} B. Exact unchanged baseline {prior}, {b} B, SHA-256 {h}. One existing owner changed and one separate proof-first item was appended. No existing physical row, owner, alias or page fields were added or moved. Main API tip {heads[0]}, after {heads[1]}; not evidence of a page disposition.

## Changed records

| Record | Old state at PATH-14 | New state at PATH-15 | Evidence and consequence |
| --- | --- | --- | --- |
| 37, AT21-3_m2_t1 | Planner wording adopted; Stage 1 delivered and acknowledged, no seal yet; Stage 2 gated. | Stage 1 accepted (pick 484); Stage 2 delivered 16:20:21 MST, sealed 16:25:47 MST with no proved witness; box closed, original unchanged as recorded stand-in (pick 485). Stage 3 not released; LDA released at 16:41:39 MST, confirmed keeping files. | {keep37}. STATED checker registration and control limits: {record}:13–14. MEASURED by root as reported in pick 485: 0 proved; 284 certain no-witness px, separate from 464 mixed hold. Tile must name visible danger colour as the stand-in fault and keep those two counts distinct. No paint, generator, retake or second proof in the box. Exact new page placement UNKNOWN. |
| 37-out, same native AT21-3_m2_t1 | No PATH-14 owner for the left rail/wash or the above-box continuation. | One separate proof-first item opened by pick 486, one try with no second. LDA named; draft returned for root, no delivered order found at the freeze. | {eo}. Root/LDA's measured counts as stated in pick 486: left [560,500,1023,532) 4720 certain px; above [1448,439,1465,443) 27 certain px. Bare witness UNKNOWN at each place. Keep closed-box and full-liquid protections. No new tile. |

## Count line

- **82 physical records; 70 owners; 12 linked displays; 56 unfinished.** Row 37 moves from the 41 other unfinished to the stand-in group: eight current unfinished stand-in routes (23, 24, 25, 26, 28, 37, 38, 39), eight other painted and independently read with look/ruling open, and 40 other unfinished. Root tile disposition for row 37 remains to record; technical box proof is closed. 37-out is one additional scope-only proof-first work item, outside the physical/owner/unfinished-still rollups; 83 TSV data lines include it. Row 41/83 stays separately settled; aliases unchanged.

## Saved-record coverage

Pick range after PATH-14: 484–486. PCD63 decision sheets and PAB86 operational work do not decide rows. Beyond the row 37 stages above, no proof release was found. No admission change, page placement or changed checker bin found in scope. A count is not an approval. Disk timestamps delimit the scan; saved mail or explicit delivery lines establish order.
"""
for p,tag in checked:
    md+=f"\n- `{p}`: {tag}."
write("PATH-15-CHANGES.md",md+"\n")
print(freeze.strftime("%F %T %Z"),free,len(checked))
