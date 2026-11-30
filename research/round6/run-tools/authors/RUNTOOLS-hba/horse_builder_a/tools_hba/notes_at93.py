#!/usr/bin/env python3
"""horse_builder_a: notes/AT93.json (the four pilot strips). Run again after the by-code entries land (CODE=1 marks them shown)."""
import json, os, sys
W = "/home/user/workspace/"
CODE = os.path.exists(W + "r6/gen/AT93-2_m1_c_t1.png")
def c(pic):  # a by-code moment: shown as its _c picture once made, else the Round 5 picture until PILOT-CODE lands
    return pic + "_c" if CODE else None
r5 = json.load(open(W + "r5/notes/AT1.json"))["tiles"]
def r5m(t, k): return {str(m["k"]): m for m in r5[t]["moments"]}[str(k)]
tiles = {}

# AT93-1 <- AT1-1
mom = []
for k in range(1, 10):
    m = r5m("AT1-1", k)
    if k == 6:
        mom.append({"k": "6", "name": "S3 strike, follow-through, cleaver low, mark faint", "time": m["time"], "show": "AT93-1_m6", "from": "drawn again from AT1-1 m5 and the EN1-1 cut-out"})
    else:
        mom.append({"k": str(k), "name": m["name"], "time": m["time"], "show": f"r5:AT1-1_m{k}", "from": "kept"})
tiles["AT93-1"] = {"kind": "strip", "name": "Boar Raider, Hook", "follows": "AT1-1",
    "card": {"name": "Hook, Swarmer", "file": "game-plan/ENEMIES-behaviours.md", "heading": "#### Hook, Swarmer"},
    "moments": mom, "extra": [],
    "change": "Moment 6 (S3) drawn again: the cleaver is carried low across the body past the near hip, feet planted as in m5, the Cone faint; it no longer reads as a second wind-up.",
    "restsOn": []}

# AT93-2 <- AT1-2 (by code m1-m5: the lane)
mom = []
for k in range(1, 10):
    m = r5m("AT1-2", k); pic = f"AT1-2_m{k}" + ("_t2" if k in (8, 9) else "")
    if k <= 5:
        mom.append({"k": str(k), "name": m["name"], "time": m["time"], "show": c(f"AT93-2_m{k}") or f"r5:{pic}",
                    "from": "Round 5 picture with the lane laid again by code at 1.6 by 8 L" + ("" if CODE else " (to come in PILOT-CODE)")})
    else:
        mom.append({"k": str(k), "name": m["name"], "time": m["time"], "show": f"r5:{pic}", "from": "kept"})
tiles["AT93-2"] = {"kind": "strip", "name": "Siege-Breaker Ogre, Breaker Charge", "follows": "AT1-2",
    "card": {"name": "Card B1: Breaker Charge", "file": "game-plan/boss-cards/LA1-borderland-keep.md", "heading": "## Siege-Breaker Ogre (Breaker)"},
    "moments": mom, "extra": [],
    "change": "The Breaker lane of m1 to m5 is laid again by code at the card's 1.6 by 8 L from the same start and heading.", "restsOn": []}

# AT93-3 <- AT1-3
mom = []
for k in range(1, 9):
    m = r5m("AT1-3", k)
    if k >= 5:
        mom.append({"k": str(k), "name": m["name"] + ", the Thrall at rest", "time": m["time"], "show": c(f"AT93-3_m{k}") or f"AT93-3_m{k}",
                    "from": "drawn again from AT1-3 m4 and the EN12-1 cut-out, with no ring drawn; the root ring is laid by code at its m5 place" + ("" if CODE else " (to come in PILOT-CODE)")})
    else:
        mom.append({"k": str(k), "name": m["name"], "time": m["time"], "show": f"r5:AT1-3_m{k}", "from": "kept"})
tiles["AT93-3"] = {"kind": "strip", "name": "Briar Thrall, Briar Snags after the Hook", "follows": "AT1-3",
    "card": {"name": "Briar Snags, LA2 Swarmer, Skirmisher and Splitter", "file": "game-plan/ENEMIES-behaviours.md", "heading": "#### Briar Snags, LA2 Swarmer, Skirmisher and Splitter"},
    "moments": mom, "extra": [{"pic": f"AT93-3_m{k}", "what": "the drawn moment before the ring is laid by code"} for k in range(5, 9)] if CODE else [],
    "change": "Moments 5 to 8 drawn again with the Thrall at rest, claws by the hips, as in m4; the harmless root ring is held at its m5 place by code.", "restsOn": []}

# AT93-4 <- AT1-4
st = {"4a": ("S1 strike key 1/4: heel pushes (first steel advance; damage live from here)", "1.05-1.125 s (0.075 s)", "AT93-4_m4a"),
      "4b": ("S2 strike key 2/4: top hand slides", "1.125-1.20 s (0.075 s)", "AT93-4_m4b"),
      "5":  ("S3 strike key 3/4: tip extends (full reach)", "1.20-1.275 s (0.075 s)", None),
      "5a": ("S4 strike key 4/4: tip hangs low", "1.275-1.35 s (0.075 s)", "AT93-4_m5a")}
mom = []
for k in range(1, 13):
    m = r5m("AT1-4", k)
    if k <= 4:
        mom.append({"k": str(k), "name": m["name"], "time": m["time"], "show": c(f"AT93-4_m{k}") or f"r5:AT1-4_m{k}",
                    "from": "Round 5 picture with the lane laid again by code at 1.0 by 3.5 L" + ("" if CODE else " (to come in PILOT-CODE)")})
        if k == 4:
            for kk in ("4a", "4b"):
                nm, tm, pic = st[kk]; mom.append({"k": kk, "name": nm, "time": tm, "show": pic, "from": "new moment, drawn from AT1-4 m4, m5 and the EN6-1 cut-out"})
    elif k == 5:
        nm, tm, _ = st["5"]
        mom.append({"k": "5", "name": nm, "time": tm, "show": c("AT93-4_m5") or "r5:AT1-4_m5", "from": "Round 5 picture with the lane laid again by code" + ("" if CODE else " (to come in PILOT-CODE)")})
        nm, tm, pic = st["5a"]; mom.append({"k": "5a", "name": nm, "time": tm, "show": pic, "from": "new moment, drawn from AT1-4 m5, m4 and the EN6-1 cut-out"})
    elif k == 7:
        mom.append({"k": "7", "name": "R2 recovery: heel lifts behind the shaft", "time": m["time"], "show": "AT93-4_m7", "from": "drawn again from AT1-4 m6, m8 and the EN6-1 cut-out"})
    elif k >= 10:
        mom.append({"k": str(k), "name": m["name"] + ", facing right", "time": m["time"], "show": f"AT93-4_m{k}", "from": f"edit of AT1-4 m{k}: turned to face right as in m9 (with m9 and the EN6-2 cut-out mirrored by code)"})
    else:
        mom.append({"k": str(k), "name": m["name"], "time": m["time"], "show": f"r5:AT1-4_m{k}", "from": "kept"})
tiles["AT93-4"] = {"kind": "strip", "name": "Castellan Vane, V2 Gate Thrust and first gate", "follows": "AT1-4",
    "card": {"name": "V2. Gate Thrust, Castellan Vane", "file": "game-plan/ENEMIES-lords.md", "heading": "### V2. Gate Thrust, Castellan Vane"},
    "moments": mom, "extra": [],
    "change": "Three strike keys added (heel pushes, top hand slides, tip hangs low; four keys of 0.075 s summing to the card's 0.30 s), R2 drawn again upright, the first gate (m10 to m12) turned to face right as in m9, and the lane of m1 to m5 laid again by code at 1.0 by 3.5 L.",
    "restsOn": []}

notes = {"sheet": "AT93", "author": "horse_builder_a",
 "workingPicks": [
  "AT93-4 m4a, m4b, m5a and AT93-3 m5-m8 are drawn with no mark on the ground: the lane (AT93-4) and the root ring (AT93-3) are by-code entries, so the generator was told to leave the floor bare where Round 5 painted them (CONTRACT section 2: a generated picture never gets a mark painted by the generator where the entry says by code).",
  "AT93-4 strike times: the card's Strike 0.30 s split evenly over its four phrases at 0.075 s each, from 1.05 s (the end of the 1.05 s tell), as the entry says; m5 (tip extends) is key 3 of 4 at 1.20-1.275 s.",
  "AT93-3 m5-m8: the four rest poses differ only a little (look right, weight back, one slow step in place, upright again), all drawn from m4 so camera, floor and body hold.",
  "AT93-1 m6: the Cone drawn faint by the generator (the entry's Change names a faint cone and no by-code entry lays it).",
  "AT93-2 and AT93-4 by code: old lane removed outside the new lane by floor copied from m9 [AT93-2: m9 take 2 left of x 800, m9 elsewhere] and from the median of m6-m12 [AT93-4], registered to each moment, feathered 3 px on floor only; every body masked with a 3 px margin; changed px inside the body mask = 0 on all ten moments (MEASURED). Floor MAD per moment, AT93-2: 11.28 / 8.07 / 7.89 / 7.88 / 15.35; AT93-4: 10.67 / 5.61 / 5.81 / 6.32 / 7.11.",
  "AT93-2 px per L from the drawn ends of the Round 5 lane: start x 100, end x 1595, 1495 px over 8 L = 186.875 px per L (root's ruling allows it).",
  "AT93-2 progress: W1-W4 = 0.25 / 0.50 / 0.75 / 1.00 (the Round 5 working pick of one quarter per tell key); m5 (S1, the run) at the release state, progress 1. Card B1's two chevrons riding the sweep: the tool paints one motion per lay, so the chevron paint of a second lay at the same progress (pixels where --motion chevrons and --motion none differ) is put over the sweep lay. No paint of mine.",
  "AT93-2 m5: behind the trailing boot (x 100-440 inside the lane) nothing is body; the kicked dust there (Keep: dust) is laid back over the lane by its brightness over the blurred floor copy, box 320,555-600,630. The small flying pebbles are not kept.",
  "AT93-4: one chevron from hand to lane end (card V2), laid as --motion chevrons --chevron-gap 0. m5 (strike) at the release state, progress 1, with the full lane from the same start; the animation file may clear the lane behind the body (a PROPOSAL, not done here). Vane stands still in every moment, so his smear in the median floor (x < 560) is filled with the floor's own grass 240 px to the right and his own pixels there are kept; the lane goes under him, so its start edge is hidden on m1, m3 and m5.",
  "AT93-3 by code: the FX15-1 root circle laid with lay6 shape root-circle (radius 0.45 L) because the --mark preset is the fixture at 96.4 px per L. Mark projected onto the strip's ground: px per L 593, squash 0.55. px per L MEASURED on the Round 5 m1 Cone (445 px for the card's 0.75 L), checked against the Round 5 m5 ring (533 px wide = 0.90 L at 593); squash from that ring (293 over 533 px). Edges projected with the squash too (dark 20, light 10 px instead of 37 and 18) so the amber face shows; a working pick, told to root.",
  "Leftovers of the old drawn lane are shown, not painted over: pink pixels left inside the old lane box outside the new lane and the body (MEASURED, pinkm rule R > 150, R - G > 55, R - B > 15, B > 50): AT93-2 m1-m5 499 / 483 / 388 / 465 / 481 px, mostly the floor's own pink flowers; AT93-4 m1-m5 138 / 141 / 132 / 129 / 411 px, thin pieces of the old outline next to Vane and, on m5, beside the blade.",
  "Every mark laid and measured with lay6 revision 3 (md5 fbc5b674f33fd13621bfd99b89ca615a); edge measures count only the lane edge the body does not cover (r6/code/PILOT_measure.py)."],
 "planGaps": [
  "AT93-4 lane (ROUND6-strips-AT1-AT29.md, AT93-4 entry 1) is laid by code on m1-m5 only; the three new strike keys m4a, m4b, m5a sit inside that span but no entry lays the lane on them. They are delivered bare (no lane); asked root for a ruling.",
  "AT93-1 m6 danger_check (LR184): 0.260% inside the body box, all on the Boar Raider's red scarf and sash, which is the EN1-1 design itself (the Round 3 cut-out measures 0.971%, Round 5 m5 0.249%). EN1 is a body Brandon passed as drawn (LR184 clause c): not redrawn for it; measured when the build cuts its sprites. No recolour made here because the entry's Keep line keeps the colours."],
 "passedIn": {
  "AT93-1_m6": ["Round 5 AT1-1 m5 clean original (full size)", "EN1-1 body cut-out (r5/refs/cut3/EN1-1.png)"],
  "AT93-3_m5..m8": ["Round 5 AT1-3 m4 clean original (full size)", "EN12-1 body cut-out"],
  "AT93-4_m4a, AT93-4_m4b": ["Round 5 AT1-4 m4 clean original (image 1, the hold)", "AT1-4 m5 clean original", "EN6-1 body cut-out"],
  "AT93-4_m5a": ["Round 5 AT1-4 m5 clean original (image 1)", "AT1-4 m4 clean original", "EN6-1 body cut-out"],
  "AT93-4_m7": ["Round 5 AT1-4 m6 clean original (image 1)", "AT1-4 m8 clean original", "EN6-1 body cut-out"],
  "AT93-4_m10..m12": ["Round 5 AT1-4 m10, m11, m12 clean original (one each, image 1)", "AT1-4 m9 clean original", "EN6-2 body cut-out mirrored by code (r6/refs/EN6-2_mirror.png)"]},
 "tiles": tiles}
json.dump(notes, open(W + "r6/notes/AT93.json", "w"), indent=1)
print("notes/AT93.json", "with code moments" if CODE else "drawn only")
