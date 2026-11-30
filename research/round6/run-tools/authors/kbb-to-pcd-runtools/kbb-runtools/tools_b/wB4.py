"""Round 6 body retakes (t2) on painter_cd's second fault mail: EN122-2 (lower string), EN120-2 (boulder 2x area + floor slot), EN118-1 (two clean eye pairs + cleft). Same passed-in pictures as t1; only the CHANGE line is sharpened to the written fault."""
import json, os, re, sys
sys.path.insert(0, "/home/user/workspace/r6/tools_b")
from b6 import ref, aspect
W = "/home/user/workspace"
src = {j["pic"]: j for j in json.load(open(f"{W}/r6/jobs/wB2.json"))}
NEW = {
"EN122-2": "CHANGE ONLY THIS: 1) the longbow's limbs become jagged crystal ice, with at least three sharp ice teeth along the limbs standing out clear against the background. 2) the quiver on the back gets frost plates, with a faint mist only round the quiver. 3) THE BOWSTRING MUST BE COMPLETE: one unbroken, clearly drawn, pale taut string with a dark ink outline from the upper bow tip to the drawing hand, and a second straight, equally clear, pale taut string from the drawing hand all the way down to the lower bow tip. The lower string runs over clear transparent background, not over the body, cloak or legs: it stays in front of and away from the figure so it can be traced from the hand to the lower horn of the bow at a glance, even when the picture is small.",
"EN120-2": "CHANGE ONLY THIS: the round cinder sphere is swapped for a MUCH larger, angular magma boulder: a faceted rock with at least four sharp corners, at least one and a half times the sphere's width AND one and a half times its height (at least twice the area of the old sphere), at the same push point behind the scarab. Between the boulder and the scarab's shell there is a clear, open gap of transparent background, wide and running from top to bottom between them, outside the legs, so the boulder and the shell never touch. The scarab's two hind legs reach back across that gap and push against the boulder; both hind legs stay fully visible. Short glowing orange vents inside the boulder's dark cracks.",
"EN118-1": "CHANGE ONLY THIS: 1) the pale moon-disc face is split down the middle by a wide dark vertical cleft (a clear black gap from the top of the disc to the bottom) into two halves; each half has its own bold dark outline, and each half holds its own pair of two large round glowing eyes, clearly separated, the same size on both halves, so the face shows two clean pairs of eyes, four eyes in all, all four equally visible from the front even when the picture is small. 2) ragged black edging is added only to the very ends (tips) of both wings, like torn black feather tips; the rest of each wing stays as it is. Both talons stay gripping the log.",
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
json.dump(J, open(f"{W}/r6/jobs/wB4.json", "w"), indent=1); print(len(J))
