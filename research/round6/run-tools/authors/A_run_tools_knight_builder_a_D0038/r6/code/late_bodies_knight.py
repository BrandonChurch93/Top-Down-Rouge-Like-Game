"""First-landing dependent body reports. No generator call or art edits."""
import json
import sys
from importlib.util import module_from_spec, spec_from_file_location
from pathlib import Path
from PIL import Image

R=Path(__file__).resolve().parents[2]
S=R/"r6"
spec=spec_from_file_location("glade_check",R/"game/research/round6/tools/glade_check.py")
g=module_from_spec(spec);spec.loader.exec_module(g)

def landed(tile): return next((S/"tmp/landed"/tile).glob("*.webp"))
def image(tile): return g.tight(Image.open(S/f"clean/{tile}_t1.webp"))
def dump(path,obj): path.write_text(json.dumps(obj,indent=2)+"\n")

def check(what,tool,command,value,limit,ok):
    return dict(what=what,tool=tool,command=command,value="MEASURED: "+value,limit=limit,**{"pass":ok})

def emit(t,name,follows,heading,change,source,deps,refs,checks,review,note,way="edit"):
    sheet=t.split("-")[0]; np=S/f"notes/{sheet}.json"
    n=json.loads(np.read_text()) if np.exists() else dict(sheet=sheet,author="knight_builder_a",workingPicks=[],planGaps=[],passedIn={},tiles={})
    n["passedIn"][t]=refs
    n["tiles"][t]=dict(kind="single",name=name,follows=follows,card=dict(name=name,file=source,heading=heading),
        moments=[dict(k="0",name="Rest",time="",show=t,**{"from":"Round 6 "+way})],
        extra=[],change=change,restsOn=deps)
    dump(np,n)
    dump(S/f"tests/{t}.json",dict(tile=t,by="knight_builder_a",entries=[dict(n=1,follows=follows,way=way,
        pics=[t+"_t1"],code=checks,reviewer=review,build=[],note=note)]))

def danger(t,n):
    tool="game/research/round6/tools/danger_check.py"
    return check("Near-danger body pixels",tool,f"python3 {tool} r6/clean/{t}_t1.webp",f"0/{n}","<=0.10%",True)

roster="game-plan/ENEMIES-rosters.md"
lords="game-plan/ENEMIES-lords.md"
tougher="game/research/round6/tools/tougher_check.py"
runner="python3 r6/code/late_bodies_knight.py"

for t in sys.argv[1:]:
    if t=="EN99-1":
        cut=image(t)
        red=g.tight(Image.open(R/"r5/clean/EN32-3_t1.webp"))
        iou=g.overlap(red,cut)
        emit(t,"Briar Boggart","EN33-1","## Briar Boggart (Breaker)","Lower right-facing knuckle gait with trailing tapering double-spiral stone.",
            "game-plan/boss-cards/LA7-gloaming-glade.md",["EN98-2"],["EN33-1 t2 clean","LANDED EN98-2 t1, comparison only","EN32-5 clean, comparison only","LA7 open moss crop"],
            [check("Normalized silhouette vs Giant Redcap as specified",spec.origin,runner+" EN99-1",f"{iou:.4f}","<=0.58",bool(iou<=.58)),danger(t,792474)],
            ["STATED by author observation: right-facing low brow, grounded leading knuckles, two spiral whorls, stone behind haunch; four distinct orange caps are apparent; the far fifth is not independently legible.",
             "UNKNOWN: no independent unforeshortened stone layer was supplied by this immutable generation. Do not treat apparent face width from the composite as the 1.50 L ruler or infer 0.40 L thickness.",
             "Desk: ground-tag both feet, leading left foreknuckle and trailing slab tip. Locate hip at the top of the rear leg, compare stone-box x to hip by >=16 px and y to right-hand grip on the clean."],
            "Immutable take 1. Stone-layer test cannot be passed on this composite; desk to issue any fault.",way="draw again")
    if t=="EN100-2":
        phase="game/research/round6/tools/lord_phase_check.py"
        emit(t,"The Gloaming Queen, Phase III","EN35-3","## Gloaming Glade: The Gloaming Queen","Veil removed; dark glass opening, low two-sided thorn train.",
            lords,["EN100-1"],["EN35-3 clean","EN35-1 clean","LANDED EN100-1 t2 clean","LA7 rosette, placement only"],
            [check("LR183 with Phase II",phase,f"python3 {phase} outline r6/clean/{t}_t1.webp r6/tmp/landed/EN100-1/*.webp --vs II","0.65","<=0.64",False),
             check("LR183 with Phase I",phase,f"python3 {phase} outline r6/clean/{t}_t1.webp r5/clean/EN35-1_t1.webp --vs I","0.57","<=0.72",True),danger(t,549233)],
            ["STATED by author observation: outline has a broad smooth glass opening, low train ends, familiar wand and mirror; exposed foot shadow is weak.",
             "UNKNOWN pending registered ruler: 10 x 12 clear glass patch and 4 px crown/base drift at the common 2.20 L body. Do not use overall frame or train width for registration."],
            "Immutable t1 exceeds Phase II overlap by 0.01; no self-retake.")
    if t=="EN140-4":
        floor=Image.open(S/"tmp/LA7_amber.png")
        out=g.sapper(g.size(image(t),round(g.PHONE*.70)),floor)[1]
        prior=g.sapper(g.size(g.tight(Image.open(landed("EN96-1"))),round(g.PHONE*.70)),floor)[1]
        emit(t,"Cap-Blight Toadstool, tougher tier","EN88-5","#### 77. Cap-Blight Toadstool","Charred splayed basket and three ivory bells with distinct underlight.",
            roster,["EN96-1"],["LANDED EN96-1 t2 clean","EN88-5 tougher paint","LA7 amber crop"],
            [check("Amber phone floor: median dark basket support",spec.origin,runner+" EN140-4",f"{out[0]:.1f} px; picked plain {prior[0]:.1f} px",">=23 px",bool(out[0]>=23)),
             check("Shared tougher-tier contrast",tougher,f"python3 {tougher} r6/tmp/landed/EN96-1/*.webp r6/clean/{t}_t1.webp r6/tmp/LA7_amber.png","pair 51.8%; floor 64.5%; outline diff 7.3%","pair >=34.6%; floor >=10%",True),danger(t,491347)],
            ["Three ivory bells, separate white-gold underneath pools, dark basket; verify the four hooked feet against the picked plain mask. No extra floor halo shown."],
            "Same LA7 amber crop; no regenerated take without written fault.")
    if t=="EN141-3":
        emit(t,"Gloom Piper, tougher","EN89-3","#### 80. Gloom Piper","Restore pale chalk-ivory velvet, dark embroidery, neutral crest and panpipes on the picked stooped pose.",
            roster,["EN97-1"],["LANDED EN97-1 t2 clean","LA7 floor"],
            [check("Tougher tier 53 px CIE L",tougher,f"python3 {tougher} r6/tmp/landed/EN97-1/*.webp r6/clean/{t}_t1.webp r6/tmp/LA7_moss.png","pair 33.4%; floor 18.5%; outline diff 3.3%; union 35.6%","pair >=34.6%; floor >=10%; pose warning >15%",False),danger(t,542813)],
            ["STATED by author observation: stooped motion transfers; three neutral horn bells and visible bone panpipes; pale cloak is mottled and dark along the hem."],
            "Immutable t1; pair contrast misses by 1.2 points, no self-retake.")
