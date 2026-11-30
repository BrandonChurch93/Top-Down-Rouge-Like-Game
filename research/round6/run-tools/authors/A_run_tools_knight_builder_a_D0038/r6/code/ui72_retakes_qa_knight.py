"""Read actual t2 frame edges on 400/300/680 px contacts; measure native decoded pixels."""
import json
import sys
from pathlib import Path
from PIL import Image

S=Path(__file__).resolve().parents[1]
R=S.parent
P={
 "2_m2":(400,"ipad",[(22,10,66,33),(229,257,295,279),(301,257,368,279),(29,177,110,199),(118,177,199,199),(22,38,206,63),(22,64,206,89)],
         [("You can refund this in Upgrades at any time.",(32,162,198,174),0,14),("All your weapons deal more damage.",(240,60,359,82),1,14),("Need 803 more gold.",(272,98,360,109),1,11)]),
 "3_m1":(300,"phone",[(15,13,74,53),(28,568,146,625),(154,568,272,625)]+[(19,59+46*i,280,100+46*i) for i in range(6)],
         [("All your weapons deal more damage.",(52,522,246,537),1,14),("Rank 1 of 5 · Now +8% · Next +16%",(43,539,256,555),1,14),("Need 803 more gold.",(168,600,262,613),0,11)]),
 "3_m4":(300,"phone",[(15,13,74,53),(28,583,147,624),(153,583,272,624),(19,59,280,101),(19,120,280,188),(19,193,280,251),(19,257,280,314)],
         [("A second life once in every run,", (26,146,273,164),0,14),("in any fight, with 50% health.",(27,163,268,181),0,14),("One more card reroll in every run.",(26,219,274,240),0,14),("One chest redraw each run.",(26,282,265,304),0,14),("All ranks bought",(129,538,231,554),1,14),("Gems and gold come to you from farther away.",(26,521,273,537),1,14)]),
 "4_m1":(680,"sideways",[(38,15,98,55),(377,239,499,287),(506,239,628,287),(41,60,350,101),(41,106,349,148),(41,152,349,194),(41,198,349,240)],
         [("Rank 1 of 5 · Now +8% · Next +16%",(375,108,630,126),1,14),("All your weapons deal more damage.",(399,90,604,106),1,14),("Need 803 more gold.",(466,129,588,143),1,11)]),
 "4_m2":(680,"sideways",[(38,15,99,55),(376,238,500,287),(506,238,629,287),(78,188,194,237),(201,188,313,237),(41,59,349,101)],
         [("You can refund this in Upgrades",(96,156,297,171),0,14),("at any time.",(158,169,235,183),0,14),("Now +10% · Next +20%",(107,122,289,141),0,14),("All your weapons deal more damage.",(399,86,606,103),1,14),("Need 803 more gold.",(467,124,584,139),1,11)]),
 "4_m3":(680,"sideways",[(37,11,108,57),(375,239,500,288),(506,239,630,288),(78,200,193,251),(199,200,314,251),(41,60,353,101)],
         [("You get 2,260 gold back. All upgrade",(85,101,307,115),0,14),("ranks and single purchases reset.",(95,114,298,130),0,14),("Weapons and looks stay owned.",(100,128,292,144),0,14),("Your saved run keeps the upgrades it",(85,150,309,164),0,14),("started with. Charges it has spent stay",(85,163,309,178),0,14),("spent.",(176,178,217,192),0,14),("All your weapons deal more damage.",(399,86,607,104),1,14),("Need 803 more gold.",(468,124,586,139),1,11)]),
 "4_m4":(680,"sideways",[(38,15,98,55),(375,240,501,286),(506,240,630,286),(41,59,350,102),(41,121,351,177),(41,181,351,231),(41,235,351,288)],
         [("A second life once in every run,", (47,142,281,158),0,14),("in any fight, with 50% health.",(48,156,270,172),0,14),("One more card reroll in every run.",(48,201,302,222),0,14),("One chest redraw each run.",(48,257,266,277),0,14),("All ranks bought",(467,115,618,137),1,14),("Gems and gold come to you from farther away.",(389,87,619,114),1,14)]),
}
for id,(dw,device,rects,spans) in P.items():
    pic=f"UI72-{id}_t2"
    if len(sys.argv)>1 and pic not in sys.argv[1:]:
        continue
    src=S/f"clean/{pic}.webp"
    w,h=Image.open(src).size
    k=w/dw
    def norm(r):
        return [round(v*k) for v in r]
    names=["Back","Refund","Buy"]
    if id.endswith(("m2","m3")):
        names+=["Modal Cancel","Modal "+("Buy" if id.endswith("m2") else "Refund")]
    if id.endswith("m4"):
        names+=["Pickup Range","Revive","Extra Reroll","Chest Redraw"]
    names.extend([f"Visible row {i+1}" for i in range(len(rects)-len(names))])
    data=dict(device=device,picture=str(src.relative_to(R)),
              controls=[dict(name=n,box=norm(r)) for n,r in zip(names,rects)],
              text=[dict(name=n,box=norm(r),dark=bool(d),min_pt=f) for n,r,d,f in spans],
              author_method="Real t2 frame edges tagged on unpadded contacts, then measured at native pixels by boxes6. Modal-covered portions are not independently replayed. Caps are estimates and not proof of UI runtime.")
    file=S/f"tests/boxes/{pic}.json"
    if not file.exists():
        file.write_text(json.dumps(data,indent=1)+"\n")
