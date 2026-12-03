import csv, io, shutil, datetime
from pathlib import Path
from zoneinfo import ZoneInfo

o=Path("r6/marks/out/pcd65")
p=Path("r6/kit/ROOT-PICKS-376-ON.md")
b=Path("r6/marks/briefs/dec01_p24")
m=Path("r6/kit/redraw/inbox/x_mail_dec2")
i=Path("r6/marks/inbox")
a=Path("r6/marks/out/pab85/ad")
q=Path("r6/marks/out/pcd64/PHASE24-PATH-15.tsv")
z=ZoneInfo("America/Boise")
clock=datetime.datetime.now(z)
free=shutil.disk_usage("/").free
assert free>=1200000000
assert '"delivered":true' in (b/"LDA-P24-20_sent.txt").read_text().splitlines()[25]
assert "Starting Gate A" in (m/"MAIL-0457PM-look_developer_a-LDA-P24-20-receipt.txt").read_text().splitlines()[7]

check23=i/"x_lda_P24_18_row23_s2/LDA-P24-18 AT97-1_m1_c_t1 hand-in.md"
check26=i/"x_kba_P24_7_row26_s2/KBA-P24-7 AT97-1_m4_c_t1.md"
check28=i/"x_hba_P24_18_row28_s2/HBA-P24-18 AT97-1_m6_c_t1.md"
check37=i/"x_lda_P24_19_row37_s2/STAGE2-PROOF.tsv"
seal37=i/"x_lda_P24_19_row37_s1/STAGE1-FREEZE.tsv"
status37=(f"Box closed, no Stage 3 ({p}:156; {b}/LDA-P24-19C_sent.txt:7,15); tile record open. Separate 37-out open: "
          f"Gate A only sent 16:57:07 MST, 6 attachments ({b}/LDA-P24-20_sent.txt:25–26); recipient STATED verification of 6 supplied and 9 held bindings and Gate A started, seal due 17:40 MST ({m}/MAIL-0457PM-look_developer_a-LDA-P24-20-receipt.txt:2–8). No B/C release found.")
base=f"All page placements are UNKNOWN at this freeze. The tile lines are drafts, not an approval."
rows=[
(23,"AT97-1_m1_c_t1","The old pink ground mark and red-and-white scraps still show because no other picture proved the floor under them.",
 f"MEASURED by root: 10656 changed, 8060 old-mark px painted out, 6245 kept ({p}:143–144); checker confirmed 2 laid equal by value and 6245 retained ({check23}:50,70).",
 f"Paint and independent check filed; root tile reading/placement open, no retake ordered ({p}:143–144,151–152; {check23}:85–86).",
 "Independent a2/a5b, pigment detection, contrast, body/edge test and locator judgment not established."),
(24,"AT97-1_m2_c_t1","The old ground mark still shows because neither check found another picture that proved what the floor under it should look like.",
 f"MEASURED as reported by proof hands: first footprint 13869 px by eye, bare-floor test not proved ({p}:137); second admits 0, whole 18066-px window held, no paint ({m}/MAIL-0304PM-look_developer_a-LDA-P24-15-handin.txt:2,8). Different scopes, not conflicting footprint counts.",
 f"Proof and paint closed, no third attempt; root tile record open ({p}:142).",
 "No proved bare floor. The whole held window is not a measured count of visible old-mark pixels."),
(25,"AT97-1_m3_c_t1","The old ground mark still shows where no other picture proved the floor beneath it. Those areas were left untouched.",
 f"MEASURED by root: 7443 laid, 7441 changed, 2 equal by value, 0 outside proved or in hold, 6216 on hold key; 10020 old-mark px visible outside proved area ({p}:150).",
 f"Working take 2, no third attempt; independent check closed as not judged with no hand appointed; root tile record open ({p}:150,153).",
 "Independent check not judged. The 6216 hold key and 10020 visible-mark count are different scopes."),
(26,"AT97-1_m4_c_t1","A pink patch on the left and smaller flecks of the old ground mark remain because the floor beneath them could not be verified.",
 f"MEASURED by root: 12329 changed, 9427 old-mark px painted out, 5130 kept ({p}:143–144); checker confirms 12330 laid, 6682 kept unchanged on key, 5130 of them old mark ({check26}:22,36,45,69).",
 f"Paint and independent check filed; root tile reading/placement open, no retake ordered ({p}:143,148,152; {check26}:3,57,59–73).",
 "Untrackable tint, contrast judgment, body-colour/shadow/cosmetic judgments, and a2 unestablished."),
(28,"AT97-1_m6_c_t1","Much of the old red line and its fringe still show because no other picture proved the floor under those parts.",
 f"MEASURED by root: 5403 changed; 550 painted out, 1301 of 1851 old-mark px kept ({p}:144). Checker: 5408 laid, 3997 keyed, kept old mark 553 unsupported and 748 unresolved ({check28}:26,47).",
 f"Paint and check filed; root tile reading/placement open; a-src not judged, no retake or further proof ordered ({p}:132,143,148,152; {check28}:61).",
 "Independent source arithmetic, pigment and contrast judgment, a2 and d2 not judged; no new fault established in held fringe."),
(37,"AT21-3_m2_t1","The old red ground mark still shows beside the liquid. No other picture proved the floor underneath, and the uncertain edge was left untouched.",
 f"MEASURED by root and checker: 0 proved, 284 certain old mark without witness, 464 mixed hold, separate ({p}:155–156; {check37}:15–17; {seal37}:17–18). Outside counts separately 4720 left and 27 above ({p}:157; {seal37}:25).",
 status37,
 "No proved floor under the mark in the box. Outside local registration and bare floor at either place not established at this freeze."),
(38,"AT21-4_m1_t1","Old ground marks and a darker floor patch remain. No other picture showed the floor under the marks, and the patch was not repainted.",
 f"STATED earlier 10183 no-witness px ({p}:126); MEASURED by checker: 64086 changed; 10490 under no-witness mask, 73 unresolved (union 10563), 10 kept on key; 54-px darker patch ({a}/PAB85-ROW38.md:10–16,29). Different masks/categories; keep both figures.",
 f"No retake or second pass. Decoded input equality is an open prerequisite to tile placement ({p}:131; {a}/PAB85-ROW38.md:35).",
 "Decoded equality of painter and ordered parent and witness not established. Contrast, witness-difference and body-colour not judged."),
(39,"AT22-4_m1_t1","Old red marks and thin strips of mismatched floor still show. The floor under the marks was not verified, and there was no second pass.",
 f"STATED earlier 35119 no-witness px ({p}:126); MEASURED by checker: 50166 changed, 37994 under no-witness mask, 374 unresolved (union 38368), 707 retained on key; 724 px in 34 places with routed comparison, 699 px in 39 at identity ({a}/PAB85-ROW39.md:9–14,26). Different masks/categories and alignments; keep both.",
 f"No retake or second pass; root tile record/placement open ({p}:131; {a}/PAB85-ROW39.md:25–29).",
 "Contrast, novel colour and dark patch not judged. The 747/63 key split was not counted by the checker (PAB85-ROW39.md:35)."),
]
with q.open(newline="") as f: grid=list(csv.reader(f,delimiter="\t"))
assert [(r,grid[r-1][4]) for r,*_ in rows]==[(r,s) for r,s,*_ in rows]
assert all(len(x[2])<=150 for x in rows),[len(x[2]) for x in rows]
h=("row","still","tile fault line","record line","open or closed","UNKNOWN (page placement UNKNOWN for all)")
s=io.StringIO(newline="")
csv.writer(s,delimiter="\t",lineterminator="\n").writerows([h,*rows])
md=f"# TILE-FAULTS-8 | {clock:%Y-%m-%d %H:%M:%S %Z}\n\nMEASURED / free {free} B at freeze. {base}\n"
for r,still,tile,record,status,unknown in rows:
    md+=f"\n## {r} | {still}\n\n> {tile}\n\n- **Record:** {record}\n- **Route:** {status}\n- **UNKNOWN:** {unknown}\n"
for n,data in (("TILE-FAULTS-8.tsv",s.getvalue()),("TILE-FAULTS-8.md",md)):
    assert shutil.disk_usage("/").free>=1200000000 and len(data.encode())<2000000
    (o/n).write_bytes(data.encode())
print(clock.strftime("%F %T %Z"),free,max(len(x[2]) for x in rows))
