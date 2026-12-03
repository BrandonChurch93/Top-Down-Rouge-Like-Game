import csv, datetime, hashlib, io, re, shutil
from pathlib import Path
from zoneinfo import ZoneInfo

out = Path("r6/marks/out/pcd63")
marks = out.parent.parent
q = out.parent / "pcd60/ROOT-QUEUE.tsv"
picks = Path("r6/kit/ROOT-PICKS-376-ON.md")
bind = out.parent / "pcd58/ADMIT-BINDINGS.tsv"
freeze = datetime.datetime.now(ZoneInfo("America/Boise"))
free = shutil.disk_usage("/").free
assert free >= 1_200_000_000, f"STOP: / {free} B"

def tsv(p):
    with p.open(newline="") as f:
        return list(csv.reader(f, delimiter="\t"))

def put(n, s):
    data = s.encode()
    assert 0 < len(data) < 2_000_000 and shutil.disk_usage("/").free >= 1_200_000_000
    (out / n).write_bytes(data)

bindings = {int(x[0]): x for x in tsv(bind)[1:]}
queue = [(n, int(x[0]), x[1]) for n,x in enumerate(tsv(q)[1:], 2) if x[2] == "Admission"]
assert [i for _,i,_ in queue] == [2,11,12,55,56,57,58,60,64,66,67,62,68]
paints = marks / "inbox/x_hba_PAINT3_CHECK/HBA-PAINT3-CHECK"
m0 = marks / "inbox/x_hba_M0_check_0240PM/M0-CHECK.tsv"
pfiles = tsv(paints.with_suffix(".tsv"))
mfiles = tsv(m0)
m0made = {x[0]: x for x in tsv(Path("r6/out/m5c/M0_handin.tsv"))[1:]}
path12 = tsv(out.parent / "pcd60/PHASE24-PATH-12.tsv")
path14 = tsv(out.parent / "pcd62/PHASE24-PATH-14.tsv")
assert all(path12[i-1][:29] == path14[i-1][:29] and not any(path14[i-1][29:]) for _,i,_ in queue)
ps = [x for x in picks.read_text().splitlines() if re.match(r"- (47[4-9]|48[0-4])\.",x)]
assert len(ps) == 11
roots = [marks / "briefs/dec01_p24", Path("r6/kit/redraw/inbox/x_mail_dec2")]
safe = re.compile(r"seat|score|root[-_](only|view|masks)|answer|crosswalk|hbb[-_]p24[-_]1[34]|blind|keys",re.I)
observed = []
for base in roots:
    for p in sorted(base.glob("*.txt")):
        if not safe.search(p.name) and q.stat().st_mtime < p.stat().st_mtime <= freeze.timestamp():
            observed.append((p,p.read_text()))
exact = re.compile(r"(?<![A-Za-z0-9_])(?:"+"|".join(re.escape(s) for _,_,s in queue)+r")(?![A-Za-z0-9])")
assert not [(str(p), exact.findall(s)) for p,s in observed if exact.search(s)], "Inspect later exact-still mentions first."
assert not exact.search("\n".join(ps))

heading = f"""# PCD63 Job 2 | 13 admission decisions

MEASURED freeze {freeze:%Y-%m-%d %H:%M:%S %Z}; / available {free} B. In ROOT-QUEUE.tsv order. Each ADMITTED/HELD line refers to the exact file and count on its own row; the full digest is repeated in each disposition. Both are drafts for root, not decisions or look approvals.

Evidence abbreviations used in both formats: P3 = `{paints}.md`; P3 TSV = `{paints}.tsv`; M0 = `{m0}`. Maker: look_developer_b as named in P3:1; painter_ef for M0 by `r6/marks/out/M5c-READ-ME.md:15–17` and `r6/out/m5c/M0_handin.tsv`. Both checkers are horse_builder_a (P3:3; M5c-READ-ME:16). Line results are STATED by the checker, not new bins or rerun measures. For P3, only the overall bin was recorded: no extra per-test bins or Line 6 are supplied. For M0, pass is the supplied verdict; the ordinary danger-window line could not fail on old pixels, and the edge-colour alternative is reported separately. M0 code definition: `{m0.with_name("M0_check.py")}:1–7,53–68`.

Delta 'None found' means no later exact take/check found in {len(observed)} in-scope order/mail texts since the ROOT-QUEUE.tsv disk timestamp; no PATH-14 change and none of picks 474–484 touches these owners. A pre-existing conflict or special placement is repeated where applicable. Live page placement after the earlier binding is UNKNOWN; no page was changed in this job. For page action, the established slot is in rr6-deploy/data6.js; retain old asset and record the checked code/stamp on any authorized swap. Same-pixel rows authorize the disposition only unless a checked encoded swap is separately required. Held means no page action, not an alteration to the check.
"""
fields = ["ROOT-QUEUE line","row","still","MEASURED local file","MEASURED bytes","MEASURED SHA-256","maker","checker","STATED check and references","Delta","ADMITTED draft","HELD draft"]
allrows = []
md = [heading]
for qline, i, still in queue:
    v = bindings[i]
    assert v[1] == still
    p = Path(v[2])
    assert 0 < p.stat().st_size == int(v[3])
    sha = hashlib.sha256(p.read_bytes()).hexdigest()
    assert sha == v[4]
    if i < 13:
        j,n,addition,mae,seam,noise = {2:(2,9,71,"0.52","0.50","0.78"),11:(4,11,16,"0.46","0.67","0.87"),12:(5,12,204,"1.35","0.82","0.89")}[i]
        e = pfiles[j-1]
        assert e[0] == still and e[2] == "passed" and e[4] == sha and int(e[6]) == addition
        assert e[7:11] == ["0"]*4 and e[11] == "0/0/0"
        maker = "look_developer_b"
        check = f"P3:{n},18,20,22,24–31,33,35–43; TSV:{j}: passed; L1 hashes match; L2 {addition} added only; L3 body/cue 0; L4 0; L5 MAE {mae}; L7 {seam}≤{noise}, outer body only"
        if i == 11: check += "; rim note unbinned"
    else:
        j,e = next((j,dict(zip(mfiles[0],x))) for j,x in enumerate(mfiles[1:],2) if x[1] == still)
        assert e["new_file"] == str(p) == m0made[still][2] and e["new_sha256"] == sha == m0made[still][3]
        assert e["verdict"]=="pass" and e["d_old_ne_new_equals_old_ne_base"]=="true"
        assert all(e[k]=="0" for k in ("a_new_ne_old_outside_fp8","b_new_window_in_fp","b_new_edgewin_in_fp","c_new_ne_base_in_fp","c_new_ne_base_anywhere","c_base_window_in_fp","c_base_edgewin_in_fp","e_old_window_in_fp"))
        maker = "painter_ef"
        check = f"M0:{j}: pass; a outside FP+8=0; b both new=0 (ordinary cannot fail); c base equal, both windows=0; d equal sets; e old ordinary=0, edge={e['e_old_edgewin_in_fp']}, new=0"
    slot = re.sub(r"^rr6-deploy/data6.js:1 (?:tellKeys\.)?", "", v[7]).replace(" code="," ")
    if i in (62,68):
        effect = "record only; no W3_hold primary; separate placement order"
    elif i in (55,56,57):
        effect = f"{slot}: same px; disposition only"
    elif i == 64:
        effect = f"{slot}: exact reviewed bytes; extra stays comparison-only"
    else:
        effect = f"{slot}: bind checked variant only"
    a = f"Row {i} ADMITTED {still} SHA-256 {sha}: {effect}."
    h = f"Row {i} HELD {still} SHA-256 {sha}: page unchanged."
    delta = "None found"
    if i == 56: delta += "; PATH-9 R1b vs local S3"
    record = (f"**{i} | {still}** | MEASURED `{p}`, {p.stat().st_size} B, SHA-256 {sha}. "
              f"{maker} → horse_builder_a. STATED {check}. Δ: {delta}.\n\n"
              f"> {a}\n\n"
              f"> {h}")
    assert len(record) <= 700, (i,len(record))
    md.append(record)
    allrows.append([qline,i,still,p,p.stat().st_size,sha,maker,"horse_builder_a",check,delta,a,h])
put("ADMIT-13.md","\n\n".join(md)+"\n")
s = io.StringIO(newline="")
csv.writer(s,delimiter="\t",lineterminator="\n").writerows([fields,*allrows])
put("ADMIT-13.tsv", s.getvalue())
print(freeze.strftime("%F %T %Z"), free, len(observed), "max chars", max(map(len,md[1:])))
