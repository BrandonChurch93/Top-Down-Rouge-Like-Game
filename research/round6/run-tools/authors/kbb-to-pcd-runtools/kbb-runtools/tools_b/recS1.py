import sys; sys.path.insert(0, "/home/user/workspace/r6/tools_b")
from rec6 import test, notes
T = "research/round6/tools/"
R5 = "Rouge lite Game - Round 5 "
TIMES = ["0.00", "0.50", "1.00", "1.50", "2.00", "2.50"]
def c(what, tool, cmd, value, limit, ok): return {"what": what, "tool": tool, "command": cmd, "value": value, "limit": limit, "pass": ok}
def dz(pic): return c("danger colour: pixels within dE76 20 of #CD2449/#E63962", T + "danger_check.py", f"cd game && python3 {T}danger_check.py ../r6/gen/{pic}.png", "in window 0, share 0.000%", "0 px (line 0.10%)", True)
def strip(tile, name, sec, keys, drawn, r5show):
    ms = []
    for i, k in enumerate(keys, 1):
        m = f"m{i}"
        if m in drawn: show, frm = f"{tile}_{m}", "Round 6 take 1"
        else: show, frm = r5show.get(m, f"{r5show['_']}_{m}"), "Round 5 clean original"
        ms.append({"k": m, "name": f"K{i} {k}", "time": f"Defeat {TIMES[i-1]} s - key {i}/6 of lord_death_s 3.0 s", "show": show, "from": frm})
    return {"kind": "strip", "name": name, "follows": r5show["_"], "card": f"game-plan/ENEMIES-lords.md > {sec} > Death and reward; End states (six death keys at 0.00-2.50 s in lord_death_s = 3.0 s)",
            "moments": ms, "extra": [], "change": "", "restsOn": []}
# AT178-1
t = "AT178-1"; d = strip(t, "The Horned Warden, Phase III Defeat", "## Blackwood Weald: The Horned Warden",
    ["Poleaxe tip sinks into loam", "hooves stay planted", "antlers lower", "roots curl round the greaves", "cape drifts downward as leaves", "last amber eye goes dark"], ["m2"], {"_": "AT88-1"})
d["change"] = "m2 drawn again: hooves planted in the m1 stance, stag skull level (not thrown skyward), single forward-curved antler rack, bare pale right pauldron."; d["restsOn"] = ["AT88-1_m1", "AT88-1_m3", "EN59-2"]
test(t, [dict(n=1, follows="AT88-1 m2", way="draw again", pics=["AT178-1_m2_t1"], code=[dz("AT178-1_m2_t1"),
    c("top row of the orange antler rack, columns 700-1299 (aid to the reviewer, not the Test)", "inline numpy (warm-orange mask R>150, R-B>70, 70<G<170, >3 px per row)", "see r6/tools_b/recS1.py note", "m1 91, m2 51, m3 71", "y >= 15", True)],
    reviewer=["Stag skull crown sits at or below its m1 pixel row (not raised skyward). Author's look: skull level with m1; the antler rack's top tine rides 40 px above m1's (row 51 against 91), well clear of y 15.",
              "Antler tips match the m1/m3 prong count without touching y < 15.",
              "Right pauldron has zero green moss patch. Author's look: small green lichen flecks remain on the plate, as on m1; no moss patch."], note="")])
notes("AT178", {t: d}, passedIn=["AT178-1_m2: AT88-1_m1 and AT88-1_m3 Round 5 clean originals, EN59-2 Phase III cut-out"])
# AT178-2
t = "AT178-2"; d = strip(t, "The Drowned Baron, Phase III Defeat", "## Mirefen Bog: The Drowned Baron",
    ["Anchor falls", "he reaches for it", "the crown tilts", "his chest sinks beneath armor", "cape spreads flat over the water", "one ring of bubbles clears without harm"], ["m6"], {"_": "AT88-2"})
d["change"] = "m6 drawn again: the Baron has sunk; only the flat sodden cape on the water beside the planted anchor fluke and one pale bubble ring."; d["restsOn"] = ["AT88-2_m5", "EN60-2", "LA3"]
test(t, [dict(n=1, follows="AT88-2 m6", way="draw again", pics=["AT178-2_m6_t1"], code=[dz("AT178-2_m6_t1")],
    reviewer=["No crown, shoulder plate or raised arm stands above the water surface (nothing reads as standing or crouching).",
              "One neutral bubble ring sits over the sunken cape; 0 pixels within dE76 20 of #CD2449 (measured, above)."],
    note="Author's look: the cape reads as dark weed-like streaks spread flat across the water around the ring.")])
notes("AT178", {t: d}, passedIn=["AT178-2_m6: AT88-2_m5 Round 5 clean original, EN60-2 Phase III cut-out, LA3 floor"])
# AT178-3
t = "AT178-3"; d = strip(t, "Pharaoh of Dust, Phase III Defeat", "## Scorched Wastes: Pharaoh of Dust",
    ["Both stones lose height", "one tips into sand", "crown bows", "torso turns into crossed curtains of grit", "the other stone comes down gently", "wind uncovers one empty crown print"], ["m3", "m4"],
    {"_": "AT88-3", "m2": "AT88-3_m2 take 2", "m5": "AT88-3_m5 take 2"})
d["change"] = "m3 and m4 drawn again between m2 take 2 and m5 take 2: both pillars lie on the sand, no beam; gold collar slips in m3; crook and flail lie crossed low in m4; obelisk upright."; d["restsOn"] = ["AT88-3_m2 take 2", "AT88-3_m5 take 2", "EN61-2"]
test(t, [dict(n=1, follows="AT88-3 m3,m4", way="draw again", pics=["AT178-3_m3_t1", "AT178-3_m4_t1"], code=[dz("AT178-3_m3_t1"), dz("AT178-3_m4_t1")],
    reviewer=["Zero horizontal stone pillars float in mid-air on the right half (x > 550, y < 340) on m3 and m4.",
              "Gold collar slips in m3; crook and flail cross low in m4.",
              "Bottom-right scenery obelisk stays upright matching m2 take 2 and m5 take 2."],
    note="Order kept as in the Change: the second pillar is already down beside the first in m3 (K3); the card has 'the other stone comes down gently' at K5, which m5 take 2 shows already down too.")])
notes("AT178", {t: d}, passedIn=["AT178-3_m3, _m4: AT88-3_m2 take 2 and AT88-3_m5 take 2 Round 5 clean originals, EN61-2 Phase III cut-out"],
      planGaps=["AT178-3: the entry's Change puts the second pillar down in m3 (K3), the card's Death keys put 'the other stone comes down gently' at K5. Drawn as the entry says."])
# AT179-1
t = "AT179-1"; d = strip(t, "The Ashen Monarch, Phase III Defeat", "## Ashen Citadel: The Ashen Monarch",
    ["Grille glow dims", "chain falls slack", "lance tilts", "chest fire exhales harmless black ash", "plate sinks to its knees and stills", "cape lies with a single ember at its hem"], ["m4"],
    {"_": "AT89-1", "m6": "AT89-1_m6 take 2"})
d["change"] = "m4 drawn again: kneeling in the dark cooled m3 armour, grille, seams, cape and grounded lance dim, black ash plume from the chest."; d["restsOn"] = ["AT89-1_m3", "AT89-1_m5", "EN63-2"]
fire = "python3 -c: count (R>210)&(G>100)&(B<60) in x 260..840, y 140..470 (frame 1448x1086, no scaling needed)"
test(t, [dict(n=1, follows="AT89-1 m4", way="draw again", pics=["AT179-1_m4_t1"], code=[
    c("orange-fire pixels in the body and lance box on m4", "inline numpy (Test's own rule)", fire, "m4 take 1: 10 px; m3: 9 px (old m4 544, m5 3)", "<= m3's count (9)", False),
    c("where the m4 fire pixels are", "inline numpy", fire + "; list x,y", "all 10 at y 142-159, x 306-379: the lava rim of the back wall, which the box's top edge takes in; 0 on the body, visor or lance (m3's 9: 3 on the same wall rim, 6 at x 518-521, y 404-406 on the body)", "zero re-ignited lance blade or visor glow", True),
    dz("AT179-1_m4_t1")],
    reviewer=["Dark ash smoke rises from the chest."],
    note="The count misses the limit by 1 pixel, and every counted pixel is background wall lava inside the box's top rows; the body itself counts 0 against m3's 6. Written as a fail on the limit's letter for the desk to rule; no retake drawn by the author.")])
notes("AT179", {t: d}, passedIn=["AT179-1_m4: AT89-1_m3 and AT89-1_m5 Round 5 clean originals, EN63-2 Phase III cut-out"])
print("ok")
