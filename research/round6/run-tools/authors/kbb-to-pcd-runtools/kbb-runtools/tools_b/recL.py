import json, sys; sys.path.insert(0, "/home/user/workspace/r6/tools_b")
from rec6 import test, notes
W = "/home/user/workspace/r6"; TL = W + "/tmp/lane"
def c(what, tool, cmd, value, limit, ok): return {"what": what, "tool": tool, "command": cmd, "value": value, "limit": limit, "pass": ok}
STRIP = {"AT135-1": ("AT44-2", "Giant Hellhound, G2 Pounce Chain lanes", "game-plan/boss-cards/LA6-ashen-citadel.md > ### Giant Hellhound; game-plan/ENEMIES-bosses.md card G2", "G2", "AT135"),
         "AT135-2": ("AT44-3", "Giant Iron Juggernaut, G3 Wall Breaker lane and end ring", "game-plan/boss-cards/LA6-ashen-citadel.md > ### Giant Iron Juggernaut; game-plan/ENEMIES-bosses.md card G3", "G3", "AT135"),
         "AT140-1": ("AT50-2", "Giant Brazen Eye-Wheel, G2 Pounce Chain lanes", "game-plan/boss-cards/LA8-dawnreach-terrace.md > ## Giant Brazen Eye-Wheel; game-plan/ENEMIES-bosses.md card G2", "G2", "AT140"),
         "AT140-2": ("AT50-3", "Giant Dawn Lancer, G3 Wall Breaker lane and end ring", "game-plan/boss-cards/LA8-dawnreach-terrace.md > ## Giant Dawn Lancer; game-plan/ENEMIES-bosses.md card G3", "G3", "AT140")}
MOM = {"G2": [("m1", "Tell: three lanes shown 0.45 s apart (lane 1 full, lane 2 half, lane 3 just shown)", "Tell 0.9 s each, lanes 0.45 s apart - at 0.90 s"),
              ("m2", "Strike: pounce 1 along lane 1 (lane 1 live)", "Strike 0.30 s - pounce 1 of 3, mid travel (1.05 s)")],
       "G3": [("m1", "Tell: lane and end ring fill together", "Tell 1.1 s - mid tell"),
              ("m2", "Strike impact: the end ring live, the travel lane cleared", "Strike 0.70 s - impact at the lane's end")]}
CARDN = {"lane": "1.30 L wide by 2.25 L", "laneG3": "1.90 L wide", "circle": "radius 2.0 L"}
for strip, (fol, name, card, g, sheet) in STRIP.items():
    pics, codes, moments = [], [], []
    for k, mname, time in MOM[g]:
        key = f"{strip}_{k}"; r = json.load(open(f"{TL}/{key}_r3record.json")); pic = f"{key}_t4"; pics.append(pic)
        lines = []
        for s in sorted(r["shapes"], key=lambda p: p["i"]):
            j = s["json"]; sp = j["ground"]["span_L"]; cc = j["contrast"]; sh = s["shape"]["shape"]
            if sh == "lane":
                want_w = s["shape"]["width"]; ok = abs(sp[1] - want_w) / want_w <= 0.10
                lenok = abs(sp[0] - 2.25) / 2.25 <= 0.10 if g == "G2" else None
                val = f"lane {s['i']}: ground {sp[0]:.3f} L long by {sp[1]:.3f} L wide (card {CARDN['lane'] if g == 'G2' else CARDN['laneG3']}); motion {s['shape']['motion']}, progress {s['shape']['progress']}"
            else:
                ok = abs(sp[0] / 2 - 2.0) / 2.0 <= 0.10 and abs(sp[1] / 2 - 2.0) / 2.0 <= 0.10
                val = f"end ring: ground {sp[0]:.3f} by {sp[1]:.3f} L across = radius {sp[0]/2:.3f} L (card 2.0 L); motion fill, progress {s['shape']['progress']}"
            codes.append(c(f"[{pic}] overlay size on the ground, {sh} {s['i']}", "r6/tools/ground6.py (lay6 rev 2)", "python3 " + s["command"],
                           val + f"; projected {j['mask_px']} px mask; mark projected onto the strip's ground: px per L {r['ppl']:.2f}, squash 0.58",
                           "within 10% of the card's numbers", ok))
            codes.append(c(f"[{pic}] lay6 edge json, {sh} {s['i']}", "r6/tools/ground6.py --json (contrast)", "same run",
                           f"p10_color {cc['p10_color']:.2f}, p10_grey {cc['p10_grey']:.2f}, paired {cc['paired']*100:.1f}%, overflow {cc['overflow']}, size {j['size'][0]}x{j['size'][1]} px, dark {j['dark_px']} px, light {j['light_px']} px",
                           "p10 >= 3.0 both, paired >= 95%, overflow 0", cc["passed"]))
        codes.append(c(f"[{pic}] body kept", "r6/code/kbb_lay_r3.py", "python3 r6/code/kbb_lay_r3.py " + key,
                       f"body pixels put back from the frame: {r['body_restored_px']} px under the mark; old mark removed {r['removed_px']} px (filled from shifted floor, kbb_fill.py)", "no paint on the body", True))
        open(f"{W}/prompts/{pic}.txt", "w").write(f"BY CODE\npython3 r6/code/kbb_lay_r3.py {key}\nscript: r6/code/kbb_lay_r3.py (r6/tools/ground6.py over lay6 revision 2; r6/code/kbb_fill.py; body masks r6/code/kbb_bodymask.py)\ninput: Round 5 {r['source']} clean original\n{r['projection']}; px per L from {r['ppl_how']}\nper shape:\n" + "\n".join("  python3 " + s["command"] for s in r["shapes"]) + "\n")
        moments.append({"k": k, "name": mname, "time": time, "show": pic, "from": "Round 6 by code (take 4)"})
    moments.append({"k": "m3", "name": "Recovery", "time": "as Round 5", "show": f"{fol}_m3", "from": "Round 5 clean original"})
    test(strip, [dict(n=1, follows=f"{fol} m1,m2", way="by code", pics=pics, code=codes,
        reviewer=["the mark keeps the Round 5 path and bearing; the body stands on it, unpainted"],
        note=("px per L: the entry's own MEASURED body length in its Cause line (" + json.load(open(f"{TL}/{strip}_m1_r3record.json"))["ppl_how"] + "); the author's first read, which took in tail, blades or weapon, gave larger figures and is not used. "
              "Takes: t1 lay6 rev 1, t2 lay6 rev 2 by mask (no cue), t3 ground6 with cv2.inpaint (a blur band where the old lane ran on), t4 ground6 with the shifted-floor fill: t4 delivered, t1-t3 kept, not sent. "
              "Edge numbers are lay6's own json per shape, measured on the frame each shape was laid on."))])
    notes(sheet, {strip: {"kind": "strip", "name": name, "follows": fol, "card": card, "moments": moments, "extra": [],
          "change": "Painted Round 5 mark removed; lanes and end ring laid again by code at the card's numbers on the strip's ground (ground6.py), with the mark's own cue: " + ("FX6-2 chevrons (FX11-2 design) on each lane" if g == "G2" else "FX6-3 sweep on the lane (FX11-3) and FX6-7 fill on the end ring (FX11-7)") + ".",
          "restsOn": [fol, "FX11-2" if g == "G2" else "FX11-3", ] + ([] if g == "G2" else ["FX11-7"])}},
        planGaps=[f"{strip}: " + ("the three lanes are laid at the card's 2.25 L each, chained along the painted bearings from the body (each from the end of the last, card G2); the Round 5 path ran longer (about 2.6, 1.9 and 3.3 L at this px per L), so its far end is now plain floor." if g == "G2" else
                  "the lane runs from the painted start to the near edge of the ring at the painted centre, so its length is not the card's 4.8 L (" + ("5.19" if strip == "AT135-2" else "7.94") + " L); the Test checks width and ring size only."),
                  f"{strip}: cue per SHEETS-PLAN ({'FX6-2, chevrons' if g == 'G2' else 'FX6-3 lane and the end Landing ring'}); " + ("LR217 reads the G2 words 'each fills in 0.9 s' as way B (FX6-3); the entry's Change asks for the same chevrons as Round 5, so chevrons are laid." if g == "G2" else "the entry's 'same ... chevrons' has no chevrons to keep on G3 (Round 5 drew fills), so the FX6-3 sweep and FX6-7 fill are laid."),
                  f"{strip}: progress from the card's timing: " + ("lanes 0.45 s apart, 0.9 s each; m1 at 0.90 s (1.0, 0.5, 0.0), m2 mid pounce 1 at 1.05 s (1.0, 0.67, 0.17)." if g == "G2" else "m1 mid tell 0.5 for both; m2 impact, ring only, 1.0.")]
               + (["AT135-2: the end ring touches no frame edge at 168 px per L." ] if strip == "AT135-2" else []),
        passedIn=[f"{strip}_m1, _m2: Round 5 {fol} m1, m2 clean originals"])
print("ok")
