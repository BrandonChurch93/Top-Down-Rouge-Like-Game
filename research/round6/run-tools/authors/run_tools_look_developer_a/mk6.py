#!/usr/bin/env python3
"""look_developer_a, Round 6: prompts and jobs from r6/specs_a.py.
usage: python3 r6/mk6.py SHEET [PIC ...] [--take N]     writes r6/prompts/<PIC>_t<N>.txt and r6/jobs/<SHEET>_<tag>_t<N>.json"""
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
WS = "/home/user/workspace"
DEV = {
 "computer": dict(ar="16:9", line="A computer screen, exactly 1920 by 1080 pixels, landscape. Mouse and keyboard or controller.",
   size="Text: every word is easy to read; the smallest line of type has capital letters at least 1 percent of the screen's height tall."),
 "ipad": dict(ar="4:3", line="An iPad screen, exactly 2048 by 1536 pixels, landscape 4:3. Large touch targets.",
   size="Touch and text sizes (measured on the finished picture): every button or control a finger taps is at least 4.7 percent of the screen's width wide and at least 6.3 percent of the screen's height tall (96 by 96 pixels at the full 2048 by 1536 size); the smallest line of type has capital letters at least 1.0 percent of the screen's height tall (16 pixels at full size), larger is better."),
 "phone": dict(ar="9:16", line="An upright smartphone screen, 1179 by 2556 pixels (9 by 19.5, tall portrait), the exact shape of image 1, full bleed edge to edge. Large thumb-sized touch targets. Keep every word, button, panel and icon between 8 percent and 92 percent of the screen's height: the top 8 percent and the bottom 8 percent hold only painted background, because they are cut off by code.",
   size="Touch and text sizes (measured on the finished picture): every button or control a finger taps is at least 12.2 percent of the screen's width wide and at least 5.6 percent of the screen's height tall (144 by 144 pixels at the full 1179 by 2556 size); the smallest line of type has capital letters at least 2.0 percent of the screen's width tall (24 pixels at full size), larger is better."),
 "sideways": dict(ar="16:9", line="A phone held sideways, 2556 by 1179 pixels (19.5 by 9, wide landscape), the exact shape of image 1, full bleed edge to edge. Large touch targets.",
   size="Touch and text sizes (measured on the finished picture): every button or control a finger taps is at least 5.6 percent of the screen's width wide and at least 12.2 percent of the screen's height tall (144 by 144 pixels at the full 2556 by 1179 size); the smallest line of type has capital letters at least 2.0 percent of the screen's height tall (24 pixels at full size), larger is better."),
}
STYLE = ("Style of everything: painted, finished game interface art matching the interface kit exactly: dark riveted iron panels with worn steel edges and warm gold trim, "
         "gold-leaf serif capitals with a dark outline for headings, cream serif type for body lines, the gold primary button, dark iron secondary buttons, crimson wax seals with a gold sunburst, "
         "small gold laurel leaves. Control states exactly as in the kit: a focused control has a glowing gold ring; a disabled control is dimmed grey; rank pips are small gold diamonds. "
         "Every word is crisp, level, fully legible and spelled exactly as given, letter for letter.")
RULES = ("No pink or magenta anywhere; nothing uses the red-pink of the enemy danger marks. The knight's crimson stays a deep blood crimson. "
         "No frame around the picture, no device bezel, no browser bar, no status bar, no signature, no watermark, no logo. "
         "Draw no other text of any kind: no extra labels, letters, numbers, captions, tooltips or placeholder words. Icons carry no letters.")
def q(ws): return ", ".join('"' + w + '"' for w in ws)
def render(S, take):
    d = DEV[S["dev"]]; parts = [f"Finished game screen for DUSK KNIGHT, a painted medieval fantasy rider game: {S['name']}. {d['line']}"]
    parts.append(" ".join(f"Image {i + 1} is {role}" for i, (p, role) in enumerate(S["images"])))
    parts.append(S["body"])
    if S.get("scale"): parts.append(S["scale"])
    parts.append(d["size"])
    parts.append(STYLE)
    w = "Every word and number in the picture, exactly as written and nothing else: " + q(S["words"]) + "."
    if S.get("wordsNote"): w += " " + S["wordsNote"]
    if S.get("stale"): w += " These words must not appear anywhere: " + q(S["stale"]) + "."
    parts.append(w)
    parts.append(S.get("rules", RULES) + (" " + S["rulesAdd"] if S.get("rulesAdd") else ""))
    return "\n\n".join(parts) + "\n"
if __name__ == "__main__":
    from specs_a import SPECS
    a = sys.argv[1:]; take = int(a[a.index("--take") + 1]) if "--take" in a else 1
    a = [x for x in a if x != "--take" and not (x.isdigit())]
    sheet, only = a[0], a[1:]
    jobs = []
    for S in SPECS[sheet]:
        if only and S["pic"] not in only: continue
        t = S.get("take", take); pf = f"r6/prompts/{S['pic']}_t{t}.txt"
        assert not os.path.exists(f"{WS}/r6/gen/{S['pic']}_t{t}.png"), f"exists: {S['pic']}_t{t}"
        for p, _ in S["images"]: assert os.path.exists(p), p
        assert len(S["images"]) <= 5
        open(f"{WS}/{pf}", "w").write(render(S, t))
        jobs.append(dict(pic=S["pic"], take=t, prompt_file=pf, filename=f"r6/gen/{S['pic']}_t{t}", aspect_ratio=DEV[S["dev"]]["ar"],
                         images=[p for p, _ in S["images"]], background="opaque"))
    tag = (only[0] + f"_n{len(only)}") if only else "all"
    jf = f"r6/jobs/{sheet}_{tag}_t{take}.json"; json.dump(jobs, open(f"{WS}/{jf}", "w"), indent=1); print(jf, len(jobs))
