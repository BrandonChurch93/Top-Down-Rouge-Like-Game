import csv, hashlib, io, re, shutil
from pathlib import Path

O=Path("r6/marks/out/pcd64")
B=Path("r6/marks/briefs/dec01_p24")
M=Path("r6/kit/redraw/inbox/x_mail_dec2")
S1=Path("r6/marks/inbox/x_lda_P24_19_row37_s1")
S2=S1.with_name("x_lda_P24_19_row37_s2")
F="/dev/shm/lda/P24-19/"
rec1=M/"MAIL-0407PM-look_developer_a-LDA-P24-19-received.txt"
seal1=M/"MAIL-0415PM-look_developer_a-LDA-P24-19-stage1-seal.txt"
seal2=M/"MAIL-0426PM-look_developer_a-LDA-P24-19-stage2-seal.txt"
stay=M/"MAIL-0443PM-look_developer_a-LDA-P24-19C-receipt.txt"
rows=[["disposition","read gate","root supply or filed path","recipient path (or binding rule)","bytes","SHA-256","basis and use"]]
def measure(p):
    b=p.read_bytes()
    return len(b),hashlib.sha256(b).hexdigest()

readlist=(S2/"READ-LIST.tsv").read_text().splitlines()
for i,ln in enumerate(readlist[1:6],2):
    _, old, bs, sha, _=ln.split("\t")
    n=Path(old).name
    p=Path("/dev/shm/attach_ldap2419"+("b" if i>=4 else ""))/n
    got=measure(p)
    assert got==(int(bs),sha)
    evidence=f"{B}/LDA-P24-19{'B' if i>=4 else ''}_sent.txt:{('11–14,18' if i>=4 else '38–44')}; {(str(seal2)+':5' if i>=4 else str(rec1)+':2–3')}"
    who=f"new attached path, exact basename {n}; prior receipt path {old}"
    rows.append(["ATTACH", "A/B/C as needed", p, who, *got, "MEASURED root copy. "+evidence])
rows.append(["ATTACH","Before A",O/"ATTACH-37-OUT.tsv","new attached path, exact basename","VERIFY AT SEND","VERIFY AT SEND","Self manifest: root binds bytes/digest when sending, never self-hashes. Root's keeper hand-in supplies final values."])

for i,ln in enumerate((S1/"STAGE1-FREEZE.tsv").read_text().splitlines()[6:16],7):
    _,rp,bs,h=ln.split("\t")
    n=Path(rp).name
    p=S1/n
    read="A/B/C" if rp.startswith("sel/") else "never in new job"
    if p.exists():
        got=measure(p)
        assert got==(int(bs.removesuffix(" B")),h), (p,got,bs,h)
        label="MEASURED root filed copy."
    else:
        got=(int(bs.removesuffix(" B")),h)
        label="STATED in Stage 1 freeze (individual source was packed in filed ZIP, not checked separately here)."
    rows.append(["HELD read-only" if rp.startswith("sel/") else "HELD archival",read,p if p.exists() else f"{S1}/LDA-P24-19_stage1_scripts.zip!{n}",F+rp,*got,f"{label} {S1}/STAGE1-FREEZE.tsv:{i}; {seal1}:41; {stay}:2"])
for n, rp, read, cite in [
    ("STAGE1-FREEZE.tsv","rec/STAGE1-FREEZE.tsv","A","READ-LIST.tsv:12"),
    ("SHA256SUMS","Stage 1 SHA256SUMS (subpath UNKNOWN)","never in new job","seal mail :41"),
]:
    p=S1/n
    rows.append(["HELD read-only" if read=="A" else "HELD archival",read,p,F+rp,*measure(p),f"MEASURED filed file; {seal1}:41; {S2}/{cite}" if read=="A" else f"MEASURED filed file; {seal1}:41; {stay}:2"])
for i,ln in enumerate((S2/"SHA256SUMS").read_text().splitlines(),1):
    sha,rp=ln.split(maxsplit=1)
    n=Path(rp).name
    p=S2/n
    active=n in ("PROVED.png","SOURCE-DECISION.png","HOLD-NO-WITNESS.png")
    if p.exists():
        got=measure(p)
        assert got[1]==sha
        label="MEASURED filed copy."
    else:
        assert n=="STAGE2-check.txt"
        got=(184,sha)
        label="STATED only; never attached, never needed."
    rows.append(["HELD read-only" if active else "HELD archival","A/B/C" if active else "never in new job",p if p.exists() else "not at root",F+"s2/"+rp,*got,f"{label} {S2}/SHA256SUMS:{i}; {B}/LDA-P24-19C_sent.txt:5,9; {stay}:2"])
rows.append(["HELD archival","never in new job",S2/"SHA256SUMS",F+"s2/ Stage 2 SHA256SUMS (subpath UNKNOWN)",*measure(S2/"SHA256SUMS"),f"MEASURED filed copy; {seal2}:35,38; {stay}:2"])

generated={
    "OUT-CONTROLS.md":("A/B","A creates and seals before measurement, then A/B verify"),
    "OUT-REGISTER.tsv":("A/B/C","A creates, B uses passing place/candidate map, C verifies exact sampler binding"),
    "OUT-OLD.png":("B/C","B creates and verifies; C checks eligible scope"),
    "OUT-MIXED.png":("B/C","B creates and verifies; C checks held scope"),
    "OUT-SOURCE.png":("B/C","B creates and re-reads; C uses exact source decision"),
    "OUT-PROVED.png":("B/C","B creates and re-reads; C uses exact painted scope"),
    "OUT-HOLD.png":("B/C","B creates and re-reads; C verifies unchanged hold"),
    "OUT-PROOF.tsv":("B/C","B creates, C verifies B scope and hashes"),
    "OUT-TAKE.webp":("C","C creates and decodes"),
    "OUT-CHECK.tsv":("C","C creates; hash for delivery"),
    "OUT-READS.tsv":("A/B/C","One staged file per gate; hash for delivery; these exact paths include every dynamic read."),
    "stage script":("A/B/C","One new script per gate, name in OUT-READS.tsv; no legacy script or dynamic external data."),
    "SHA256SUMS":("A/B/C","One staged record per gate; does not hash itself."),
}
for n,(stage,use) in generated.items():
    rows.append(["CREATE only on release",stage,"not supplied","separate new job/gate folder/"+n,"UNKNOWN until sealed","UNKNOWN until sealed",use])
assert sum(x[0]=="ATTACH" for x in rows)==6
assert all(x[4]<=3400000 for x in rows if x[0]=="ATTACH" and isinstance(x[4],int))
assert shutil.disk_usage("/").free>=1_200_000_000
s=io.StringIO(newline="")
csv.writer(s,delimiter="\t",lineterminator="\n").writerows(rows)
d=s.getvalue().encode()
assert len(d)<2_000_000
(O/"ATTACH-37-OUT.tsv").write_bytes(d)
