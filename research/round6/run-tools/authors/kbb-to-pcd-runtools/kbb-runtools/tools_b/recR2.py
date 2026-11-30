import sys; sys.path.insert(0, "/home/user/workspace/r6/tools_b")
from recR import c, add, show, T
DGw = lambda p, s="0.000%", ex="": c("danger body share (clean WebP)", T+"danger_check.py", f"python3 {T}danger_check.py ../r6/clean/{p}.webp{ex}", s, "at most 0.10%", True)
V = {"EN144-1":("cut3_EN3-2",.036,.142,.034,True,"EN144"),"EN144-2":("cut3_EN22-1",.007,.146,.133,False,"EN144"),"EN144-3":("cut3_EN22-2",.006,.171,.181,False,"EN144"),
"EN144-4":("cut3_EN23-2",.041,.226,.108,True,"EN144"),"EN145-1":("cut3_EN24-1",.024,.206,.206,False,"EN145"),"EN145-2":("cut3_EN24-2",.003,.137,.115,False,"EN145"),
"EN145-3":("cut3_EN25-1",.029,.134,.281,False,"EN145"),"EN145-4":("cut3_EN25-2",.002,.271,.079,False,"EN145"),"EN145-5":("cut3_EN26-1",.023,.167,.082,False,"EN145"),
"EN145-6":("cut3_EN26-2",.061,.210,.058,True,"EN145"),"EN146-1":("r5_EN32-1",.024,.272,.195,False,"EN146"),"EN146-2":("r5_EN32-2",.039,.175,.086,True,"EN146"),
"EN146-3":("r5_EN38-1",.029,.206,.242,False,"EN146"),"EN146-4":("r5_EN38-2",.000,.051,.007,False,"EN146")}
T1 = {"EN144-2":.003,"EN144-3":.002,"EN145-1":.005,"EN145-2":.004,"EN145-3":.005,"EN145-4":.004,"EN145-5":.013,"EN146-1":.004,"EN146-3":.019,"EN146-4":.000}
DS = {"EN145-2":("0.000%"," --exclude 900,395,1032,522"),"EN145-3":("0.064%",""),"EN144-1":("0.001%","")}
for t,(pl,part,ad,lo,ok,sh) in V.items():
    s,ex = DS.get(t,("0.000%",""))
    okk = ok and ad >= lo
    codes=[c("veteran outline: plain vs new at 130 px (clean WebP)", T+"veteran_check.py", f"cd game && python3 {T}veteran_check.py ../r6/tmp/pass/{pl}.png ../r6/clean/{t}_t2.webp",
             f"part {part:.3f}  added {ad:.3f}  lost {lo:.3f}", "part >= 0.035 and added >= lost", okk), DGw(f"{t}_t2", s, ex)]
    if okk: note="retake on painter_cd's fault (part under .035). MEASURED PASS."; show(sh,t,f"{t}_t2")
    else:
        b = "t2" if part > T1[t] else "t1"
        note=f"retake on painter_cd's fault (part under .035). MEASURED FAIL again (t1 part {T1[t]:.3f} on PNG, t2 {part:.3f} on WebP). The one retake is used: terminal; author's nearer take {b}, the desk names the better take."
        if b=="t2": show(sh,t,f"{t}_t2")
    if t=="EN144-1": note += " The plain is now the EN3-2 Houndmaster with the off-shoulder chain, as the desk asked."
    if t=="EN145-2": note += " Danger: the palm orb (card-named) is excluded with box 900,395,1032,522 found in t2; 0.346% without it."
    add(t, f"{t}_t2", codes, note)
add("EN143-1","EN143-1_t2",[c("tougher pair (clean WebP)",T+"tougher_check.py",f"cd game && python3 {T}tougher_check.py ../r6/tmp/pass/r5_EN37-5.png ../r6/clean/EN143-1_t2.webp ../r6/tmp/pass/LA8_500_250_1170_700.png","pair_grey 57.7%, floor_sep 67.2%, outline_diff 14.5%","pair_grey >= 34.6%, floor_sep >= 10%",True),DGw("EN143-1_t2")],
 "retake on painter_cd's fault (grey 33.9 < 34.6). MEASURED PASS: pale armour broadened, pair_grey 57.7%."); show("EN143","EN143-1","EN143-1_t2")
add("EN120-1","EN120-1_t2",[c("transparent margin, px (top right bottom left), alpha > 16",
 "inline numpy","alpha>16 bbox of ../r6/clean/EN120-1_t2.webp","83 131 143 238","at least 8 px on every edge",True),
 c("named cue (brazier and flame) on LA4","r6/code/kbb_cue.py",'cd game && python3 ../r6/code/kbb_cue.py ../r6/tmp/pass/cut3_EN24-3.png ../r6/clean/EN120-1_t2.webp ../r6/tmp/pass/LA4_450_250_1250_750.png "500,200,700,520" ../r6/tests/boxes/cue_EN120-1_t2',
 "largest G patch 148 px: 268; 178 px: 404; preflight PASS","numeric preflight PASS",True),
 DGw("EN120-1_t2","0.012%"," --exclude 772,250,880,440"),
 c("danger body share without exclusion (for the record)",T+"danger_check.py",f"python3 {T}danger_check.py ../r6/clean/EN120-1_t2.webp","0.307% (all in the stinger venom and drop, x 780-873 y 256-432)","none (card-named source)",None)],
 "retake on painter_cd's fault (top clearance). MEASURED PASS: 83 px clear at the top, venom kept, hue unchanged; danger 0.012% with the stinger venom (LA4 card's danger source) excluded. No _c recolour for t2: the venom is kept, as the desk ruled.",
 rev=["tick that the stinger venom (card-named danger source) is inside the box 772,250,880,440"]); show("EN120","EN120-1","EN120-1_t2")
add("EN102-3","EN102-3_t2",[c("giant kin plate box",T+"terrace_plate.py",f"cd game && python3 {T}terrace_plate.py kin <EN37-1 clean> ../r6/clean/EN102-3_t2.webp","1531x1014, w:h 1.51; IoU 0.900","w:h >= 1.2, IoU >= 0.70",True),DGw("EN102-3_t2")],
 "retake on painter_cd's fault (wing tips over the rear pauldron). Lance pose held. Author's read by eye: the rear wing now sweeps back and up, its tip clear above the pauldron, but in x it still ends about 20 px inside the pauldron's rear edge (t1 about 120 px inside). Reviewer marks the tip and the shoulder line.",
 rev=["mark the rear wing tip and the rear pauldron's rear edge; the tip lies beyond it"])
add("EN122-1","EN122-1_t2",[DGw("EN122-1_t2")],"retake on painter_cd's fault (club over the horns). The club is raised up and back over the head; by eye the gap from each horn cluster to the club is well over 2x6 px at 148 px. Reviewer measures at 148 px.",
 rev=["at 148 px: a 2 px by 6 px gap between each horn cluster and the club"])
add("EN128-2","EN128-2_t2",[DGw("EN128-2_t2")],"retake on painter_cd's fault (one band). The rear halo band is offset to the side: two separate toothed rings, by eye two distinct crescents well over 2x8 px. Reviewer marks.",
 rev=["two distinct crescents, each at least 2x8 px"])
add("EN129-1","EN129-1_t2",[DGw("EN129-1_t2")],"retake on painter_cd's fault (fourth ring). The armillary on the staff shows four rings and no head halo; reviewer traces the fourth ring's path, its two tabs and the open arc.",
 rev=["fourth ring traceable as a separate path, two visible tabs, an open arc at least 2x8 px; no head halo"])
add("LB10-2","LB10-2_t2",[DGw("LB10-2_t2"),
 c("antler base and higher shoulder top, share of figure height from the top (figure rows 236-1182 on clean WebP)","inline numpy + author's marks on a ruled crop","alpha>127 rows; ruled lines every 0.05","antler base about 0.14-0.15; higher (right) shoulder top about 0.20","antler base lower than the shoulder top",False),
 c("blade box centre, share of figure height","inline numpy (alpha box of x >= 1040)","alpha>127 in x 1040-1173","rows 808-967, centre 0.689","in the lowest third (>= 0.667)",True)],
 "retake on painter_cd's fault (antler base above the shoulder). MEASURED FAIL again: the generator sank the mantle but the antler base still sits above the higher shoulder top (about 0.14-0.15 against 0.20; t1 was 0.17-0.18 by the desk). Blade centre 0.689 still passes. Height screen is non-gating, not re-run. The one retake is used: terminal; author's nearer take t1.")
print("ok")
