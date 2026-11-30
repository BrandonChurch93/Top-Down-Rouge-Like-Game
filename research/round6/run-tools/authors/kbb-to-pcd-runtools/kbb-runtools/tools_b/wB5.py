"""Round 6 body retakes (t2) on painter_cd's third fault mail: EN117-1 (two traceable strings), EN119-1 (second wing pair with slit), EN125-2 (banner opening, eight rays), EN129-2 (lid slit). Same passed-in pictures as t1; only the CHANGE line is sharpened to the written fault."""
import json, os, re, sys
sys.path.insert(0, "/home/user/workspace/r6/tools_b")
from b6 import ref, aspect
W = "/home/user/workspace"
src = {j["pic"]: j for j in json.load(open(f"{W}/r6/jobs/wB2.json"))}
NEW = {
"EN117-1": "CHANGE ONLY THIS: the bow becomes a double bow: a second curved bow limb set mounted on the same grip, opening away from the first (the two bows curve apart like two brackets facing away from each other). TWO STRINGS, BOTH CLEARLY DRAWN: each bow has its own taut, pale string with a dark ink outline, as thick as the first string. String one runs straight from the first bow's upper tip to the drawing hand and straight on to the first bow's lower tip; string two runs straight from the second bow's upper tip to the same drawing hand and straight on to the second bow's lower tip. Away from the hand the two strings are spread well apart, with a wide band of clear transparent background between them, and neither string passes over the body, hair or arm, so each string can be followed from its tip to the hand at a glance even when the picture is small.",
"EN119-1": "CHANGE ONLY THIS: 1) add a SECOND PAIR OF WINGS, clearly separate: one smaller ragged pale-grey wing on each side, rooted on the thorax just behind the first wings and angled lower and further back, each with its own bold dark outline and visible veins. On each side there is a clear wedge of transparent background between the first wing and the new smaller wing, open from the wing root outward, so the new wings never merge with the first wings or their lower folds; on each side the new wing reads as a separate shape even when the picture is small. 2) a dark amber-orange glow inside the round blood-sac under the body only, contained within the sac, not on the torso or wings.",
"EN125-2": "CHANGE ONLY THIS: the banner cloth is split into exactly two long tails hanging side by side, with a WIDE clean opening of transparent background between them running up through the whole lower half of the banner, at least as wide as the banner pole is thick. The two cut ends hang apart, clear of the pole, the staff, the hand and the sword: nothing is drawn in or across the opening. The eight-rayed star device stays on the upper banner exactly as it is: exactly eight plain straight rays, no arrowheads, no extra rays. The flame on the triple-spiked crown is amber and gold, not red. The banner cloth is dark blue-black or deep gold, never red or pink.",
"EN129-2": "CHANGE ONLY THIS: 1) a second winged horse is added in the traces beside the first, slightly behind it, pulling side by side: two horse heads with a clear gap between them, two sets of forelegs, both horses harnessed to the chariot. 2) the plain iron-bound chest's lid stands ajar: the lid is lifted a little at the front, and in the open gap under its edge a bright straight band of warm gold light shows, clearly visible along most of the chest's front, contained in the gap (no glow spilling out over the chest). The chest itself stays plain: no figures, rings, handles or carrying poles on it.",
}
J = []
for pic, ch in NEW.items():
    t1 = open(f"{W}/r6/prompts/{pic}_t1.txt").read()
    p = re.sub(r"CHANGE ONLY THIS:.*?\n", ch + "\n", t1, count=1, flags=re.S)
    assert p != t1
    pf = f"r6/prompts/{pic}_t2.txt"; assert not os.path.exists(f"{W}/{pf}")
    open(f"{W}/{pf}", "w").write(p)
    imgs = src[pic]["passedIn"]; paths = [ref(n) for n in imgs]
    J.append({"pic": pic, "take": 2, "prompt_file": pf, "filename": f"r6/gen/{pic}_t2", "aspect_ratio": src[pic]["aspect_ratio"],
              "images": paths, "background": "transparent", "passedIn": imgs})
json.dump(J, open(f"{W}/r6/jobs/wB5.json", "w"), indent=1); print(len(J))
