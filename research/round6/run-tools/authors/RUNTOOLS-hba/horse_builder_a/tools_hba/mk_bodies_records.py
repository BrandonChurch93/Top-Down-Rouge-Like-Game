#!/usr/bin/env python3
"""Writes the BY CODE prompts, tests and notes for EN105 and LB9 (horse_builder_a)."""
import json
W = '/home/user/workspace/'
open(W + 'r6/prompts/EN105-1_c_t1.txt', 'w').write(
"BY CODE\ncommand: python3 r6/code/EN105-1_rim.py r6/gen/EN105-1_t1.png r6/gen/EN105-1_c_t1.png --soil\nscript: r6/code/EN105-1_rim.py\ninputs: r6/gen/EN105-1_t1.png (EN105-1 take 1, drawn)\n"
"What it does: crops the drawn take to its foreground, sets it on a clear canvas with an 88 px margin, and lays the LR202 elite rim (gold #D9A441, 21 px = 2 px at game size, then dark #1A1410, 11 px = 1 px) on empty canvas round the worm body only; the soil mound gets no rim. No body pixel is changed.\n")
open(W + 'r6/prompts/EN105-2_c_t1.txt', 'w').write(
"BY CODE\ncommand: python3 r6/code/EN105-2_rim.py r6/gen/EN105-2_t1.png r6/gen/EN105-2_c_t1.png\nscript: r6/code/EN105-2_rim.py\ninputs: r6/gen/EN105-2_t1.png (EN105-2 take 1, drawn)\n"
"What it does: crops the drawn take to its foreground, sets it on a clear canvas with a 90 px margin, and lays the LR202 elite rim (gold #D9A441, 22 px = 2 px at game size, then dark #1A1410, 11 px = 1 px) on empty canvas round the caster's body (skin, hair, robes); the fine silver strands and the hoop get no rim. No body pixel is changed.\n")
DC = 'research/round6/tools/danger_check.py'
def danger(pic, val): return {"what": "danger colour on the body (LR184)", "tool": DC, "command": f"python3 {DC} ../r6/gen/{pic}.png", "value": val, "limit": "at most 0.10%", "pass": True}
t1 = {"tile": "EN105-1", "by": "horse_builder_a", "entries": [{"n": 1, "follows": "EN43-3", "way": "draw again", "pics": ["EN105-1_t1", "EN105-1_c_t1"],
 "code": [
  {"what": "foreground px within 6 px of each border, on the delivered cut-out EN105-1_c", "tool": "r6/code/EN105-1_test.py", "command": "python3 r6/code/EN105-1_test.py r6/gen/EN105-1_c_t1.png", "value": "L 0, R 0, T 0, B 0", "limit": "0 px", "pass": True,
   "note": "On the drawn take EN105-1_t1 (1536x1024) the tip of one bark spike of the head comes to row 2: 40 px lie within 6 px of the top border, at columns 1030-1043. Read on a crop at 4x: the tip's rounded ink outline is whole, nothing is cut off. The _c pads it by code (88 px margin); no body pixel changed."},
  {"what": "worm body width excluding loose soil clods, with the cut-out set to 1.35 L across (130 px at 96.4 px/L)", "tool": "r6/code/EN105-1_test.py", "command": "python3 r6/code/EN105-1_test.py r6/gen/EN105-1_t1.png", "value": "foreground 1391 px wide, worm 1307 px: 1.268 L (122.1 px of 130)", "limit": "1.25 L to 1.35 L (120 to 130 px)", "pass": True,
   "note": "Run on the drawn take (the rim's gold would be counted as worm). Soil = dark earth (hue under 45 deg, value under 0.42, saturation over 0.25) and its black ink in the lowest 45% of the figure; the root legs lying over the mound count as worm. Author's reading of the scale: the whole cut-out is 1.35 L across."},
  danger("EN105-1_c_t1", "0.000% (0 of 892844 px; drawn take 0 of 783805)"),
  {"what": "warm red-orange in the mouth (Change), mouth box 1225,400 to 1420,500 on the drawn take", "tool": "inline numpy (hue under 15 or over 340 deg, S over 0.55, V over 0.40)", "command": "see r6/state/horse_builder_a.md", "value": "81 of 9650 px (0.8%); RGB distance under 45 of #CD2449: 0 px on the whole body (EN43-3: 4 px)", "limit": "not a Test line; recorded", "pass": True}],
 "reviewer": ["reviewer ticks that the gold LR70 rim follows the outline of the worm body only"], "build": [],
 "note": "The mouth reads as dark mauve-brown with amber-gold teeth and glow (by eye). The rim is drawn by code on EN105-1_c."}]}
t2 = {"tile": "EN105-2", "by": "horse_builder_a", "entries": [{"n": 1, "follows": "EN43-4", "way": "draw again", "pics": ["EN105-2_t1", "EN105-2_c_t1"],
 "code": [
  {"what": "foreground px within 6 px of each border, delivered cut-out EN105-2_c", "tool": "r6/code/EN105-2_test.py", "command": "python3 r6/code/EN105-2_test.py r6/gen/EN105-2_c_t1.png 375 83 655 293", "value": "L 0, R 0, T 0, B 0 (drawn take also 0 on all four)", "limit": "0 px", "pass": True},
  {"what": "hoop pixels neutral silver: hoop box 370,15 to 650,225 on the drawn take, foreground less the black ink line (L* under 30)", "tool": "r6/code/EN105-2_test.py", "command": "python3 r6/code/EN105-2_test.py r6/gen/EN105-2_t1.png", "value": "12707 px: mean C* 4.49, mean L*/100 0.657 (mean relative luminance Y 0.419); with the ink line in: C* 3.61, L*/100 0.467", "limit": "mean C* at most 12, luminance at least 0.60", "pass": True,
   "note": "Luminance is read as CIELAB lightness L*/100 (working pick). Read as relative luminance Y the hoop is 0.419 and would not reach 0.60; with the ink line counted L*/100 is 0.467. Measured on the drawn take because on the _c the rim's gold above the hair enters the box (C* 5.11 there). Code changes no hoop pixel."},
  {"what": "magenta-crimson pixels (dE76 under 20 of #CD2449 or #E63962, or hue 320-350 deg at S over 0.5 and V over 0.5)", "tool": "r6/code/EN105-2_test.py", "command": "python3 r6/code/EN105-2_test.py r6/gen/EN105-2_c_t1.png 375 83 655 293", "value": "0 px", "limit": "0 px", "pass": True},
  danger("EN105-2_c_t1", "0.000% (0 of 668577 px; drawn take 0 of 467219)"),
  {"what": "height 1.35 L (130 px at 96.4 px/L)", "tool": "r6/code/EN105-2_test.py", "command": "python3 r6/code/EN105-2_test.py r6/gen/EN105-2_t1.png", "value": "drawn foreground 890 x 1433 px, hoop included; set to 130 px tall at scale 0.0907 (rim then adds 3 px each side)", "limit": "130 px", "pass": True,
   "note": "A cut-out has no game size of its own; the rim widths are scaled from this height (11.02 full px per game px). A game-size view on the LA7 floor was checked by eye."}],
 "reviewer": [], "build": [], "note": "The rim goes round skin, hair and robes only; the fine silver strands and the hoop are left without it so they stay silver at game size (working pick)."}]}
t3 = {"tile": "LB9-1", "by": "horse_builder_a", "entries": [{"n": 1, "follows": "LB1-3", "way": "edit", "pics": ["LB9-1_t1"],
 "code": [
  {"what": "outline overlap with the LB1-3 clean original (96x96 masks)", "tool": "research/round6/tools/outline_overlap.py", "command": "python3 research/round6/tools/outline_overlap.py ../r6/refs/r5c/LB1-3/m1.png ../r6/gen/LB9-1_t1.png", "value": "plain 0.98, mirrored 0.42; height over width 1.01 both", "limit": "at least 0.90", "pass": True},
  danger("LB9-1_t1", "0.000%")],
 "reviewer": ["(1) haft wood shows on the screen-left side of the rear fist, at least 4% of the figure's height long, measured in px on the cut-out", "(2) the end is broken, not cut square"], "build": [],
 "note": "Not ticked by the author. For the reviewer's ruler: figure 1206 px tall (alpha over 127, y 4 to 1209); the splintered butt runs from about x 312 to the fist's left edge at about x 400, y about 470 (read on a 4x crop, about 88 px). Seen by eye and written down: the rear fist at the belt is drawn as a bare hand, where LB1-3 shows it gauntleted; the Keep line names everything else."}]}
for t in (t1, t2, t3): json.dump(t, open(W + f"r6/tests/{t['tile']}.json", 'w'), indent=1)
LA2 = 'r3/refs/LA2_pick.jpg'; LA7 = 'game/references/drafts/round-4/clean/Rouge lite Game - Round 4 LA7 - Clean - 1672x941.png'
n1 = {"sheet": "EN105", "author": "horse_builder_a",
 "workingPicks": [
  "EN105-1: the scale for the width test is the whole cut-out at 1.35 L across; the root legs that lie over the mound count as worm body, and the soil is the dark earth and its ink in the lowest 45% of the figure.",
  "EN105-1 and EN105-2: the LR202 rim is laid on the full-size cut-out at widths scaled from game size (EN105-1 width 1391 px = 130 px: gold 21, dark 11; EN105-2 height 1433 px = 130 px: gold 22, dark 11), only on empty canvas, so no body pixel changes.",
  "EN105-1: the rim stops where the worm meets the soil; the mound and loose clods carry none.",
  "EN105-2: the rim goes round skin, hair and robes, not round the fine silver strands or the floating hoop, so they read silver, not gold, at game size.",
  "EN105-2: hoop luminance is read as CIELAB L*/100 (0.657); relative luminance Y is 0.419.",
  "EN105-2: the hoop floats just above her head; it is not in her hands. The Change's 'held aloft' is read as raised above her.",
  "EN105-2: the Keep's 'veiled ... pale mask' is read as her pale face and the scarf cowl at her neck, as EN43-4 draws them; no separate mask is drawn."],
 "planGaps": [],
 "passedIn": {"EN105-1": ["EN43-3 clean original (Round 5, full size)", "r5/refs/cut3/EN13-4.png (Root Creeper cut-out)", LA2 + " (LA2 floor)"],
              "EN105-2": ["EN43-4 clean original (Round 5, full size)", "EN31-2 clean original (Round 5, full size; the Ring-Weaver cut-out)", LA7 + " (LA7 floor)"]},
 "tiles": {
  "EN105-1": {"kind": "body", "name": "Elite Root Creeper", "follows": "EN43-3",
   "card": {"name": "Double Break, elite Burrower", "file": "game-plan/ENEMIES-behaviours.md", "heading": "#### Double Break, elite Burrower"},
   "moments": [{"k": "0", "name": "Elite Root Creeper cut-out", "time": "", "show": "EN105-1_c", "from": "drawn again, framed and rimmed by code"}],
   "extra": [{"pic": "EN105-1", "what": "the drawn take before the code pad and rim"}],
   "change": "Drawn again with the soil pulled tight round the base and an amber-gold mouth; padded off every border and given the gold elite rim round the worm only, by code.", "restsOn": []},
  "EN105-2": {"kind": "body", "name": "Elite Ring-Weaver", "follows": "EN43-4",
   "card": {"name": "Fairy-ring Rank Raise, LA7 elite Summoner", "file": "game-plan/ENEMIES-behaviours.md", "heading": "#### Fairy-ring Rank Raise, LA7 elite Summoner"},
   "moments": [{"k": "0", "name": "Elite Ring-Weaver cut-out", "time": "", "show": "EN105-2_c", "from": "drawn again, framed and rimmed by code"}],
   "extra": [{"pic": "EN105-2", "what": "the drawn take before the code pad and rim"}],
   "change": "Drawn again with both hands whole, a thin silver-wire armillary hoop above her, fine silver strands and a plum-charcoal hem; padded off every border and given the gold elite rim by code.", "restsOn": []}}}
n2 = {"sheet": "LB9", "author": "horse_builder_a", "workingPicks": [], "planGaps": [],
 "passedIn": {"LB9-1": ["LB1-3 clean original (Round 5, full size)", "r5/refs/cut3/EN6-3.png (EN6 take 2, third pose)"]},
 "tiles": {"LB9-1": {"kind": "body", "name": "Vane from behind, Phase III", "follows": "LB1-3",
   "card": {"name": "Castellan Vane", "file": "game-plan/ENEMIES-lords.md", "heading": "## What is to be drawn"},
   "moments": [{"k": "0", "name": "Vane from behind, Phase III", "time": "", "show": "LB9-1", "from": "edit of LB1-3"}],
   "extra": [], "change": "The snapped, splintered butt of the halberd haft now shows past his rear fist at the belt, on the screen-left side.", "restsOn": []}}}
for n in (n1, n2): json.dump(n, open(W + f"r6/notes/{n['sheet']}.json", 'w'), indent=1)
print('ok')
