import csv, datetime, io, re, shutil
from pathlib import Path
from zoneinfo import ZoneInfo

out = Path("r6/marks/out/pcd63")
older = out.parent / "pcd59"
marks = out.parent.parent
q = out.parent / "pcd60/ROOT-QUEUE.tsv"
freeze = datetime.datetime.now(ZoneInfo("America/Boise"))
free = shutil.disk_usage("/").free
assert free >= 1_200_000_000, f"STOP: / {free} B"

def tsv(p):
    with p.open(newline="") as f:
        return list(csv.reader(f, delimiter="\t"))
def put(n,s):
    d=s.encode()
    assert 0 < len(d) < 2_000_000 and shutil.disk_usage("/").free >= 1_200_000_000
    (out/n).write_bytes(d)

orders = marks / "briefs/dec01_p24"
assert not [p for p in orders.glob("PCD*_sent.txt") if p.name != "PCD63_sent.txt" and p.stat().st_mtime>(orders/"PCD63_sent.txt").stat().st_mtime], "New root order: inspect before proceeding."
hf = older / "PROOF-HANDS.tsv"
hh = tsv(hf)
expected = {"painter_ab", "painter_ef", "horse_builder_a", "horse_builder_b", "knight_builder_a", "knight_builder_b", "look_developer_a", "look_developer_b"}
dispatch = tsv(out.parent / "pcd62/DISPATCH-4.tsv")[1:]
assert {x[0] for x in dispatch} == expected

system = """Hands roster: AB/EF = painter_ab/painter_ef; HBA/HBB = horse_builder_a/horse_builder_b; KBA/KBB = knight_builder_a/knight_builder_b; LDA/LDB = look_developer_a/look_developer_b. Immediate means a named hand could start the authorized work with the frozen prerequisites, not merely that the person is idle. No one of the eight is documented as able to start a target check now. Off-target proof work also has no named cleared starter without the relevant agreed pack/strip. Where a root-only action is named, root can take that step; no helper order implies no reader to start. Candidates are UNKNOWN, not cleared.

Evidence: Q = `r6/marks/out/pcd60/ROOT-QUEUE.tsv`; PF/RC/RD = `r6/marks/out/pcd59/PROOF-FIRST.md`, `RECOVERY-SHEETS.md`, `ROOT-DECISIONS.md` in that directory. H = `r6/marks/out/pcd59/PROOF-HANDS.tsv`; E = `r6/marks/out/pcd49/EXCLUDE-check-of-the-bare-still.tsv`. MEASURED roster baseline: `r6/marks/out/pcd62/DISPATCH-4.tsv` and the explicitly delivered LDA-P24-19B at `r6/marks/briefs/dec01_p24/LDA-P24-19B_sent.txt:16–18`. STATED constraints: LDA active on row 37, HBA room-limited and reserved for later row 37 read, EF blind only; see picks 419, 425, 429, 483–484 in `r6/kit/ROOT-PICKS-376-ON.md` and `r6/marks/briefs/dec01_p24/PCD62_note1_sent.txt:6`. No protected packet, result, or key was inspected. The decision lines below do not change bins or issue work.
"""
pp = {
4:"KBA/KBB possible after off-target proof and own/root exposure confirmation; H:6–7. EF excluded by pick 419.",
5:"KBA possible; LDA busy; KBB held on linked m9 witness, exact viewing UNKNOWN; H:11,15–16. EF excluded.",
7:"KBA/KBB possible only after off-target proof and exposure confirmation; H:24–25. EF excluded.",
9:"KBA/AB possible only after off-target proof and exposure confirmation; H:33,35. EF excluded.",
16:"KBB possible; LDA busy; EF blind-only and not qualified; H:38,43,45. HBA replay is not qualification.",
19:"HBA no exact record found, but room/reservation blocks a start; EF blind only and not qualified; H:49,54.",
36:"EF possible only for a separately cleared blind floor packet; no technical no-record reader identified; H:56–64. Equal counts do not resolve unequal hashes.",
45:"EF only hand with no exact record found, blind-only and not qualified; others have exact record, H:65–73.",
}
rec = {
3:("P8-D3: 12 px [721,573,726,577) carried unchanged from _d3 to checked _d4.","No usable pair cleared. Root owns the opaque selection; two independently qualified readers not identified. Keep geometry pass and any exact split separate."),
6:("P8-D3: 169 px [678,469,707,487) on _d3.","No usable pair cleared. Root owns the opaque selection; two independently qualified readers not identified. Overall NOT JUDGED if no pair."),
8:("N10 claw/rim [719,593,724,597).","Root joins exact sent replacement, returns and proof. Otherwise NOT JUDGED; no reissue or mask change."),
21:("S12 D002 gear/sole [702,650,752,667).","Root joins exact sent replacement, returns and proof. Otherwise NOT JUDGED; keep PAINT-1 held if unbound."),
27:("TIE-1 back-claw seven px [314,376,317,379).","No proved appointment; EF excluded by pick 429. HOLD means no draw; result binds scope only, not a replacement or placement."),
29:("S13 GM002 [400,412,417,417) and RM001 [420,409,428,412) separately.","Root joins exact sent replacement and applicable proof/results. No reissue; W1 witnessed-floor fault is separate."),
30:("S13 row membership only. Public selector absence vs stated m2 route; W1 [425,400,456,434) separate.","Root verifies exact replacement membership. Do not infer m2's bin from m1/m3 or change W1."),
31:("S13 RM001 [407,403,428,412).","Root joins exact sent replacement and proof/results. No reissue; W1 fault and C1 loaded-head glint stay separate."),
35:("Exact native floor tangent; selector, class and source UNKNOWN.","Root first binds selector/class/source; subsequent independent exact reader not established. No replay if unbound; loaded-head B8 and lane-tip separate."),
40:("x1110 edge [1110,455,1170,495), separately 623 off-core removals [1068,455,1110,482).","No exact cleared reader. Keep two cured cores distinctly passed; no 4o extrapolation."),
43:("S12 D006 old mark / cyan halo [478,432,535,446).","Root joins exact sent replacement and proof/results. No reissue; no transfer from D002/lamp or N7."),
46:("S12 D001 mirror lip [789,284,837,296).","Root joins exact sent replacement and proof/results. No reissue or paint; separate red line."),
47:("N10 hook-tip [901,589,906,594).","Root joins exact sent replacement and proof/results. No reissue; 7552 amber cue px separate."),
}
rd = {
10:"E:5 excludes HBA/HBB/LDB/EF for prior work; KBB filed this exact read (RD:11). Other hands UNKNOWN, no appointment. If separately ordered, bounded blind eye is qualitative, not numerical.",
13:"E:6 excludes HBA/HBB/LDB/EF; KBB filed this exact read (RD:41). Other hands UNKNOWN, no appointment. Local lobe and diagnostic M4 stay distinct from 5b.",
14:"E:7 excludes HBA/HBB/LDB/EF; KBB filed this exact read (RD:75). Other hands UNKNOWN, no appointment. Do not use a zero on the own-mark test as candidate-negative proof.",
17:"E:8 names HBB/LDB prior production and KBA/AB card exposure; LDA filed exact read (RD:103). Other hands UNKNOWN, no appointment.",
18:"E:9 names HBB/LDB prior production and KBA/AB card exposure; LDA filed exact read (RD:131). Other hands UNKNOWN, no appointment. Band [708,371,1243,841); earlier tangent [808,556,810,564) remains a2 NOT JUDGED.",
20:"AB read of exact still (RD:169); no distinct cleared hand shown. Keep scoped 4o pass outside held window; second witness/m9-body proof first where needed.",
}
digest = []
ts = [["kind","ROOT-QUEUE line","row","still","question","answers root can record","next by answer and owner","immediate among eight / conditional evidence","worksheet"]]
for kind,alias,count in [("Proof first","PF",8),("Recovery","RC",13),("Root decision","RD",6)]:
    digest.append(f"## {kind}")
    found = [(n,x) for n,x in enumerate(tsv(q)[1:],2) if x[2]==kind]
    assert len(found)==count
    for n,x in found:
        i,still,_,question,answers,source,next_ = x
        i=int(i)
        loc = f"Q:{n}; {alias}:" + source.rsplit(":",1)[1]
        next_ = re.sub(r"^Root-only .*?\)\. ","",next_)
        if i in pp:
            assert any(r[0]==str(i) for r in hh)
            hand = "Immediate: none on any answer. " + pp[i]
            if i in (4,5,7,9):
                next_ = next_.replace("root binds separate positives/negatives and checks independence; proved hand gets only the routed question.","root binds separate off-target positive/negative exercises at final sizes; checks independence; then proved hand gets only the routed question.")
        elif i in rec:
            scope, lim = rec[i]
            hand = "Immediate: none on any answer. " + lim
            question = f"{question} Scope: {scope}" if scope not in question and i not in (8,21,31,43,46,47) else question
            if i in (8,21,29,31,43,46,47,30):
                next_ = "Root only. " + next_
            if i in (3,6):
                answers += " / RECEIPT OR TARGET ONLY"
                next_ += " RECEIPT/TARGET ONLY → root records NOT JUDGED; no release."
        else:
            hand = "Immediate: none on any answer. " + rd[i]
            next_ = "Root records RETAIN or HOLD; only a newly appointed independent hand may run the released proof/read. " + next_
        answer_md = re.sub(r"(<[^>]+>)", r"`\1`", answers)
        row = f"- **{i} | {still}:** {question} **Record:** {answer_md}. **Next:** {next_} **Hands:** {hand} ({loc})."
        assert len(row) <= 900,(i,len(row))
        digest.append(row)
        ts.append([kind,n,i,still,question,answers,next_,hand,loc])
assert len(ts)==28
put("QUEUE-27.md",f"# PCD63 Job 3 | Other 27 root decisions\n\nMEASURED freeze {freeze:%Y-%m-%d %H:%M:%S %Z}; / available {free} B. The three groups retain ROOT-QUEUE order within each kind.\n\n"+system+"\n"+"\n\n".join(digest)+"\n")
s=io.StringIO(newline="")
csv.writer(s,delimiter="\t",lineterminator="\n").writerows(ts)
put("QUEUE-27.tsv",s.getvalue())
print(freeze.strftime("%F %T %Z"), free, "max chars",max(len(x) for x in digest))
