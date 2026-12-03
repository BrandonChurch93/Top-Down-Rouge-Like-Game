import csv, datetime, hashlib, io, json, re, shutil, struct
from pathlib import Path
from zoneinfo import ZoneInfo

out = Path("r6/marks/out/pcd66")
live = Path("rr6-deploy/data6.js")
answers = Path("r6/marks/out/root_answers/ADMIT-13-ROOT-ANSWERS.md")
prior = Path("r6/marks/out/pcd59/ADMIT-SHEETS.md")
picks = "r6/kit/ROOT-PICKS-376-ON.md"
now = datetime.datetime.now(ZoneInfo("America/Boise"))
free = shutil.disk_usage("/").free
assert free >= 1_200_000_000
sha = lambda b: hashlib.sha256(b).hexdigest()
b = answers.read_bytes()
assert (len(b), sha(b)) == (3195,"b1fe2a9ded80a3e263531408bf178005617a873ecc95e1e69e57ce3c80b51c03")
buf = live.read_bytes()
page = json.loads(buf.decode().split("=",1)[1].strip().rstrip(";"))
leaves = {}
for branch,tiles in [("tiles",page["tiles"]),("tellKeys.tiles",page["tellKeys"]["tiles"])]:
    for j,t in enumerate(tiles):
        if t["id"] in {"AT93-1","AT94-4","AT183-1","AT184-1"}:
            assert t["id"] not in leaves
            leaves[t["id"]]=(branch,j,t)
prior_lines = prior.read_text().splitlines()
evidence={}
for i,line in enumerate(prior_lines,1):
    h=re.match(r"## Row (\d+) ",line)
    if h: r=int(h[1])
    if line.startswith("Current primary:"):
        evidence[r]=(i,line)
with Path("r6/marks/out/pcd63/ADMIT-13.tsv").open(newline="") as f:
    refs={int(d["row"]):d for d in csv.DictReader(f,delimiter="\t")}
def webp_details(raw):
    assert raw[:4]==b"RIFF" and raw[8:12]==b"WEBP"
    assert len(raw) == struct.unpack_from("<I",raw,4)[0]+8
    j=12
    while j<len(raw):
        kind=raw[j:j+4]
        size=struct.unpack_from("<I",raw,j+4)[0]
        if kind == b"VP8L":
            sig, dims=struct.unpack_from("<BI",raw,j+8)
            assert sig==0x2f
            return (1+(dims&16383),1+((dims>>14)&16383),"lossless WebP (VP8L)")
        j+=8+size+size%2
    raise ValueError("No VP8L payload")

rows=[]
for ln,line in enumerate(b.decode().splitlines(),1):
    if not line.startswith("> Row "): continue
    r=int(line.split()[2])
    h=refs[r]
    stamp=line[2:]
    checked=Path(h["MEASURED local file"])
    raw=checked.read_bytes()
    size=len(raw)
    digest=sha(raw)
    assert (size,digest)==(int(h["MEASURED bytes"]),h["MEASURED SHA-256"]) and digest in stamp
    w,hh,form=webp_details(raw)
    shape=f"{w}x{hh} {form}"
    before=""; hint=""; proposed=""
    if r in (62,68):
        ident=h['still'].split("_",1)[0]
        branch,j,t=leaves[ident]
        assert all(m["k"]!="W3_hold" for m in t["moments"])
        slot=f"{branch}[{j}] ({ident}): no W3_hold primary"
        image="None; do not borrow W3"
        need="Record line only"
        current="Not applicable"
        if r==62:
            extra=t["extra"][2]; assert extra["comparisonOnly"]
            hint=f"extra[2] is {extra['image']}, comparison only; prior record {prior}:131 gives a different digest. Preserve it."
        else:
            assert not any("W3_hold" in m.get("code","") for m in t["extra"])
            hint="No W3_hold comparison entry found either."
    else:
        m=re.search(r"tiles\[([^]]+)\]\.moments\[(\d+)\] k=(\S+) (\S+): ",stamp)
        ident,i,k,code=m[1],int(m[2]),m[3],m[4]
        branch,j,t=leaves[ident]
        moment=t["moments"][i]
        assert (moment["k"],moment["code"])==(k,code)
        slot=f"{branch}[{j}].moments[{i}] ({ident}, k={k}, code={code})"
        image=moment["image"]
        before=moment["stamp"]
        e, el=evidence[r]
        assert f"rr6-deploy/{image}," in el
        current=re.search(r"(\d+) B, SHA-256 ([0-9a-f]{64}), grid (\d+x\d+)",el)
        current=f"Prior report {prior}:{e}: {current[1]} B, SHA-256 {current[2]}, {current[3]}; asset bytes not reopened."
        if r in (55,56,57):
            need="No asset/slot change (same pixels per pick 488); stamp disposition only"
        else:
            need=f"Bind exact already-encoded file ({size} B, {shape}); no re-encode"
            proposed=("assets6/shown/" if branch=="tiles" else "assets6/tell/m5c/")+checked.name
        if r==56:
            hint=f"Conflict: {prior}:75 states PATH-9:56 code AT183-1_R1b; current live code AT183-1_S3. Exact checked file digest as above."
        if r in (58,60):
            extras=[m for m in t["extra"] if m.get("code","").startswith(h["still"]+"_reviewed")]
            assert len(extras)==1 and extras[0]["comparisonOnly"]
            hint=f"{extras[0]['image']} is comparison-only; byte identity with the admitted file UNKNOWN here. Do not substitute by name."
        if r==64:
            extra=t["extra"][2]
            assert extra["comparisonOnly"] and extra["code"]=="AT184-1_W1_c_reviewed_M0"
            proposed=extra["image"]
            need=f"Point primary at existing exact encode if prior digest still matches ({size} B, {shape}); no copy/re-encode when verified"
            hint=f"{prior}:145 measured byte identity; current extra[2] remains comparison-only, current asset bytes not reopened."
    rows.append((r,h["still"],slot,image,before,current,str(checked),size,digest,shape,need,proposed,f"{answers}:{ln}",stamp,hint))
assert len(rows)==13 and [r[0] for r in rows if "no W3_hold primary" in r[2]]==[62,68]
fields=("row","still","MEASURED live slot","MEASURED asset pointer","MEASURED current stamp","earlier asset evidence",
        "MEASURED checked file","MEASURED checked bytes","MEASURED checked SHA-256","MEASURED encoded grid/form",
        "bind needs","draft asset pointer if needed","root record evidence","exact record line to stamp","notes")
f=io.StringIO()
csv.writer(f,delimiter="\t",lineterminator="\n").writerows([fields,*rows])
md=[f"# BIND-13 | {now:%Y-%m-%d %H:%M:%S %Z}", "",
    f"MEASURED: {free} B free on /. Parsed {live}:1 ({len(buf)} B, SHA-256 {sha(buf)}, self-reported update {page['updated']}).",
    "11 primary slots found. No primary slot for rows 62 and 68; both are record only. The AT183/AT184 shorthand in the admitted lines is under tellKeys.tiles in the live file, not the top-level tiles array.",
    "", f"STATED: pick 488 ({picks}:159) and {answers}:7 say retain the old asset; same-pixel admissions do not alter the page. Checker bins are the other hand's; not rerun. These are root working picks, not look approvals.",
    "", "UNKNOWN: no page asset bytes or display were rechecked; the prior asset measurements below are not current measurements. New-path existence and deployment are unknown. Draft pointers do not authorize a new encode, copy or swap.",
    ""]
for r,still,slot,image,before,current,path,bs,d,shape,need,dst,loc,stamp,hint in rows:
    md += [f"## {r} | {still}","",f"- Live: {slot}; {image}"+(f"; stamp: {before}." if before else "."),
           f"- Existing asset evidence: {current}",f"- Checked: {path}, {bs} B, SHA-256 {d}, {shape}.",
           f"- Action: {need}."+(f" Draft pointer: {dst}." if dst else "")]
    if hint: md.append(f"- Note: {hint}")
    md.extend(["",f"Stamp verbatim ({loc}):","",f"> {stamp}",""])
tile="The old red ground mark still shows beside the liquid and beyond it. No other picture proved the floor under those parts, so they stayed."
assert len(tile)<=150
tile_md=f"""# TILE-FAULT-37-B | AT21-3_m2_t1

> {tile}

- **MEASURED by root (not rerun here):** Box: 284 certain old-mark px without a proved witness, 464 held as mixed, 0 proved ({picks}:157,160). Outside: 4652 certain without a proved witness (4649 at L and 3 at A); 2550 held as mixed (2498 at L and 52 at A), 0 proved ({picks}:160; root’s cited Gate B check, not opened). Gate A: one registered candidate at L, none at A ({picks}:158); Gate B: 1838 of the 2800 control-block px lie in the body matte, so the floor test stopped on its own rule ({picks}:160).
- **STATED disposition:** Box closed on pick 485; separate 37-out closed unchanged on pick 489. No Gate C, paint or second try. The earlier 4720/27 outside counts were from the opening scope, not the closed classifications; this is one recorded stand-in, not an approval.
- **UNKNOWN:** What bare floor would look like in either held scope; actual page placement not established here.
"""
for name,data in [("BIND-13.tsv",f.getvalue()),("BIND-13.md","\n".join(md)),("TILE-FAULT-37-B.md",tile_md)]:
    encoded=data.encode()
    assert len(encoded)<2_000_000 and shutil.disk_usage("/").free>=1_200_000_000
    with (out/name).open("xb") as dst:
        dst.write(encoded)
    print(name,len(encoded),sha(encoded))
assert sha(live.read_bytes())==sha(buf)
print("tile chars",len(tile))
