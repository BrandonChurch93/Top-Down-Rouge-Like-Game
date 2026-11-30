"""Prepare independent body jobs from the first four unblocked Round 6 entries."""
import json
from pathlib import Path

W = Path("/home/user/workspace")
R = W / "r6"
F = W / "r5/refs/attack_floors"
C = W / "r5/refs/cut3"
G = W / "game/references/drafts/round-5/clean"

def r5(tile):
    matches = list(G.glob(f"Rouge lite Game - Round 5 {tile} - Clean - *.webp"))
    assert len(matches) == 1, matches
    return matches[0]

COMMON = (" One isolated full body, with all extremities and weapon tips intact and a generous clear margin, no writing, UI, inset, other body, horizon or terrain pixels. "
          "True transparent RGBA, not an illustration painted on the ground, blank color or checkerboard. "
          "Keep strong fine-edged ink and textured hand-painted value transitions from the existing cutout. "
          "No rose, hot red, saturated magenta, or danger colors #CD2449 and #E63962 on any part. ")

CASES = {
"EN106-1": (r5("EN44-1"), F/"LA2_pick.jpg", "1:1", """Edit image 1, the actual selected Briar Huntmistress. Preserve right-facing three-quarter side stance, gaunt outline and 1.15 L width by 1.85 L height, twig fingers, living tall bow and rear quiver. Image 2 is the dark Blackwood Weald floor for contrast, never included in the output. Redraw the single pale bowstring as ONE unbroken taut absolutely straight thin line from upper bow tip to lower bow tip. The three collinear points are the upper bow notch, her RIGHT drawing fingers lightly hooking the middle of the straight string, and the lower bow notch. As seen by camera the whole uninterrupted thread remains in front of her bow-arm bicep, neither bending into a V nor crossing behind that arm. Place the lifted draw fingers against the middle of that same line, not off-axis. Keep original living bow limb curves and grip, never double the string or split it into two. Bright pale ash-bark skin, silver-green highlights on hood edges and bow limbs, clear pale birch broad highlights across face, limbs and bent legs; same warm russet leaf hood and flanks without any red dart, amber-brown briar tips only. Bright body must remain readable against the dark sample floor; foliage muted warm ochre with detailed cut edges."""),
"EN106-2": (C/"EN13-3.png", F/"LA2_pick.jpg", "4:3", """New Hollowmoon Owl boss, not a scaled copy of image 1 Night Owlkin. Image 1 gives only the established owl family and crisp painted ink finish. Image 2 is LA2 contrast and moonlit palette only. A powerful low-slung, right-facing three-quarter Skylord at the moment it carries a heavy split-end black deadfall log horizontally across BOTH talons, huge dark clamping feet clearly strapped into two heavy bark talon guards. A wide concave moon-pale face disk framed by two tall sharp broken-horn tufts, distinct silhouette from the regular. Wings spread nearly horizontally with a distinctly broad low dramatic silhouette, both visible and laterally outstretched, emphatically NOT the regular's tall upturned dominant wing silhouette; moon-pale silver/ash-ivory plumage dominates at least two-thirds by area with narrow black charcoal barring. Show a 2.40 L full wingspan and a clearly delineated 1.60 L core; wing width approx 1.5 times axis-aligned core extent in its own bearing. Log is a real thick, long horizontal beam below the chest, ragged splits clearly visible at both ends. Deep charcoal fine edges and strong broad silver highlights. If a shadow is shown, keep it one separate low-opacity, small crisp grey cast patch immediately underneath, subordinate to and detached from the alpha body silhouette; no landscape or baked-in floor."""),
"EN108-1": (C/"EN15-3.png", F/"LA3_pick.jpg", "4:3", """New original Bloodfen Mosquito Queen, a frightening but not bloody insect Skylord, same right-facing three-quarter hover type but not an enlarged common mosquito. Image 1 is the species and finish, not pose, size or palette. Image 2 is the dark LA3 floor for value separation only. Make the broad, low hover silhouette unmistakably different from the common mosquito's tall upper-left wing fan. Two large lateral splayed tattered ash-pale grey wings open to both sides, with a broad 2.40 L total span around a distinct 1.60 L humped thorax/core. A tall serrated multi-prong chitinous royal brood-crown crest grows from atop the humped thorax, easily read apart from the antennae. Heavy long lance-straight plated proboscis held almost level pointing right, intact to the tip. Angular amber compound eyes, six barbed legs, long segmented plum-black blood-reserve sac with neutral blue-grey surface glints, NEVER red; two hind legs visibly clasp a single wet dark-peat clot counterbalanced low under the sac. Use strong silver-grey highlights on large thorax plates and wing surfaces to separate from this dark brown floor. Any cast shadow is a tiny separate sharply placed translucent cool charcoal patch well below the hovering body; no painted ground."""),
"EN109-1": (r5("EN48-1"), F/"LA3_pick.jpg", "1:1", """Edit the exact Drowned Bell-Captain in image 1, one right-facing three-quarter Warlord, maintaining the beard, undead soldier face, heavy naval coat silhouette, dragging worn boots, and proportions. Image 2 is LA3 floor contrast only, never paint it in. Replace the pirate tricorn with a plain rusted open iron POT HELM, no brim wings, showing clumped wet weeds as hair and clear face. REMOVE the separate lantern from his left hand; left hand is empty and lowered. His RIGHT hand holds exactly ONE long, high upright curved iron BOATHOOK, with the pole rising to roughly 1.35 times his 1.70 L crown-to-boot height (full pole and lantern hanging curve 2.30 L above the boot baseline). A visibly caged green ship lantern hangs from a single hook on the upper curve by its ring, well above the head with open alpha gap between helm crown and lantern; never duplicated, never carried low by his left hand. Build broad light pale salt crust and dense ivory barnacle freckles and clusters across shoulder seams, helm rim and coat hems, plus cool pale face and cloth edge planes, to lift his silhouette off dark mire. Maintain overall muted navy grey-green, age and moisture; metal wear not saturated red rust. Full figure and topmost hook fully enclosed by margin."""),
}

for code,(body,floor,ratio,direction) in CASES.items():
    assert body.is_file() and floor.is_file(), (code,body,floor)
    pic = f"{code}_t1"
    prompt = R / "prompts" / (pic+".txt")
    if not (R/"gen"/(pic+".png")).is_file():
        prompt.write_text(direction+COMMON+"\n")
    job = dict(pic=code,take=1,prompt_file=str(prompt.relative_to(W)),filename=f"r6/gen/{pic}",
               aspect_ratio=ratio,images=[str(body),str(floor)],background="transparent")
    (R/"jobs"/f"hb_{code}_t1.json").write_text(json.dumps([job],indent=2)+"\n")
