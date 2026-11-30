#!/usr/bin/env python3
"""The kit order as data. Run: python3 build_kit.py
Writes kit_parts.json, then KIT-PARTS.md from it (every count in the notes is read back from kit_parts.json).
Version 3.2, Nov 30, 2026. Since 3.1: the labels are the final ruling numbers; L2 (badge), L15 (tab) and L16 (b) (join of cap and run) of RULINGS-5.md Part 6.
No picture, K number, paint size or piece name differs from 3.1: checked below against kit_parts_v31.json, and every difference is listed in CHANGES.md.
In line with the lead's rulings LR238 to LR246, G1 to G20 (KIT-GAP-RULINGS.md), G21, G22, F12, I2, I3, I11 (RULINGS-3.md)."""
import json, collections, os, math, re, difflib
KEY = "Key to the working labels, which stand in this one line only: LR-K1 to LR-K10 were LR238 to LR247 (LR-Kn is LR(237+n)); LR-U4 was LR301, LR-U12 was LR308, LR-U16 was LR312, LR-U18 was LR314 (map: `second_pass_integrator/number_map.md`)."
OLD_LABEL = re.compile(r"LR[-][KU]")          # written so that this line does not hold a working label itself
def relabel(text):
    """The working labels of versions 1 to 3.1 turned into the final ruling numbers. -> (text, number of swaps)"""
    text, n1 = re.subn(r"LR[-]K(\d+)", lambda m: "LR%d" % (237 + int(m.group(1))), text)
    text, n2 = re.subn(r"LR[-]U(\d+)", lambda m: {"4": "LR301", "12": "LR308", "16": "LR312", "18": "LR314"}[m.group(1)], text)
    return text, n1 + n2
HERE = os.path.dirname(os.path.abspath(__file__))
MAG, GRN, EDGE = "magenta #FF00FF", "green #00FF00", "none (painted edge to edge)"
PARTS = collections.OrderedDict()

def P(id, fam, what, states, screens, sizes, size_label, stretch, pieces, key, look, exists):
    PARTS[id] = dict(id=id, family=fam, what=what, states=states, screens=screens, sizes=tuple(sizes), size_label=size_label,
                     stretch=stretch, pieces=[p[0] for p in pieces], old_px={p[0]: (p[1], p[2]) for p in pieces},
                     key_colour=key, look=look, exists=exists)

# ======================= the parts as first written (version 1); version 2 changes follow below =======================
# ---------------------------------------------------------------- panels
P("panel.frame", "panels", "Border of a modal panel: iron band, thin gold inner line, a rivet at each corner. The centre is empty.",
  "normal:p",
  "Pause, Settings, every confirm prompt, Revive, Controller lost, Level detail, Lock tip, Resume, Store and Outfitter preview, Import and Export, Remap keys",
  ("up to 361 x 759", "up to 734 x 372", "up to 720 x 640", "up to 1100 x 900"),
  "PROPOSAL (panel = safe area less 16 pt). Border band about 25 pt: MEASURED by the pilot (slice 76 px on its 852 px wide source).",
  "nine-slice, hollow; floor.iron is cropped in behind it",
  [("frame", 1400, 900, "corner blocks 160 px; straight edge runs at least 1000 px long (top, bottom) and 560 px (sides); centre is key colour")],
  MAG, "UI17-1 box (48,48,750,632); pilot parts.json panel_frame", "only with words on it; the pilot cut one (mostly clean)")
P("floor.iron", "floors", "The dark field inside panels, dark cards, rows: even dark iron and leather, no darker edges.",
  "normal:p", "inside every dark panel, card, tile and row",
  ("cropped to the panel", "cropped", "cropped", "cropped"), "PROPOSAL",
  "never stretched: code crops it; mirror-repeat only past 1536 px",
  [("floor", 1536, 1024, "the whole picture is plain field")], EDGE,
  "UI17-1 inside box (48,48,750,632), between the words", "never drawn alone")
P("floor.parchment", "floors", "The parchment field inside level-up cards, the Upgrades detail panel, note strips, Armoury art tile.",
  "normal:p", "Level-up, Evolution, Upgrades, Codex Armoury, Store preview notes",
  ("cropped to the card", "cropped", "cropped", "cropped"), "PROPOSAL",
  "never stretched: code crops it",
  [("floor", 1536, 1024, "the whole picture is plain parchment")], EDGE,
  "UI17-1 inside box (790,490,1110,880)", "never drawn alone")
P("panel.parchment.frame", "cards", "Thin border for parchment panels that are not cards (detail panel, note strip, art tile).",
  "normal:p", "Upgrades detail, Evolution note strip, Armoury detail, Level detail notes",
  ("up to 361 x 300", "up to 380 x 300", "up to 420 x 520", "up to 520 x 640"), "MEASURED by eye on UI72-1_m1 and UI77-1_m1, plus or minus 20%",
  "nine-slice, hollow; floor.parchment behind",
  [("frame", 720, 720, "corner 90 px; edge runs at least 500 px; centre is key colour")],
  MAG, "Round 6 UI72-1_m1 right panel; UI77-1_m1 art tile", "only with words and art")
P("panel.crest", "seals", "Wax seal with a laurel spray each side; sits on the top edge of a panel or header.",
  "normal:p", "Pause, Level-up, Chest, Evolution, Store, Settings, Controller lost, Victory",
  ("255 x 67", "200 x 53", "300 x 80", "420 x 110"),
  "upright MEASURED by the pilot (552 x 146 px on an 852 px source); the rest PROPOSAL",
  "fixed piece, scaled whole",
  [("crest", 1400, 380, "no plain centre needed")], GRN,
  "pilot parts.json crest (150,226,702,372); UI17-1 top of box (48,48,750,632)", "exists, patched by the pilot")
P("seal", "seals", "Round crimson wax seal, blank face. Carries the level number, a card mark or a star by code.",
  "normal:p", "HUD level badge, level-up cards, evolved card, headers",
  ("28 to 44", "28 to 44", "32 to 56", "36 to 64"), "MEASURED by eye on UI56-1 take 2 and UI58, plus or minus 20%",
  "fixed piece", [("seal", 320, 320, "blank face at least 160 px across")], GRN,
  "UI17-1 level pill box (1415,130,1620,186), left end", "only with a number or star on it")
P("divider", "panels", "Thin gold rule with a small diamond ornament in the middle.",
  "normal:p", "Pause, Level detail, Settings, cards, Victory, Defeat",
  ("up to 329 x 18", "up to 400 x 18", "up to 480 x 20", "up to 640 x 24"),
  "upright MEASURED by the pilot (534 x 40 px source); the rest PROPOSAL",
  "three-slice with a fixed middle (ornament fixed, the two lines stretch)",
  [("divider", 1100, 100, "ornament 170 px; a plain line run of at least 420 px each side")],
  MAG, "pilot parts.json divider (160,462,694,502)", "exists (pilot cut, rough edges)")
P("header.plate", "panels", "Title plate behind a screen's name (LEVEL UP, TREASURE, EVOLUTION). Ornate ends, plain middle.",
  "normal:p", "Level-up, Chest, Evolution and Fusion, Victory, Defeat, Revive",
  ("up to 329 x 56", "up to 360 x 48", "up to 480 x 72", "up to 560 x 88"), "MEASURED by eye on UI58 and UI59-3_m1, plus or minus 20%",
  "three-slice", [("plate", 1100, 340, "end caps 180 px; plain centre 740 px")], MAG,
  "Round 6 UI59-3_m1 (EVOLUTION plate); UI58-1_m1", "only with words")
P("header.bar", "panels", "Full-width strip across the top of a menu screen; holds Back, the name and the coin pill.",
  "normal:p", "Store, Outfitter (Upgrades, Loadout, Stable), Codex, Settings, World map, Land view",
  ("393 x 56", "852 x 44", "1024 x 64", "1920 x 72"), "PROPOSAL (height MEASURED by eye on UI75-3_m2 and UI75-1_m1)",
  "three-slice", [("bar", 1400, 340, "end caps 120 px; plain centre 1160 px")], MAG,
  "Round 6 UI75-1_m1 top strip; UI75-3_m2", "only with words")
P("section.strip", "panels", "Short heading strip inside a list. Two looks: dark iron and gold.",
  "iron:p gold:p", "Victory (GOLD, Damage by weapon), Store (Found weapons), Level detail, Settings groups, Codex",
  ("up to 361 x 32", "up to 400 x 28", "up to 480 x 36", "up to 560 x 40"), "MEASURED by eye on UI62-1 and UI75-1_m1, plus or minus 20%",
  "three-slice", [("iron", 900, 200, "plain centre 700 px"), ("gold", 900, 200, "plain centre 700 px")], MAG,
  "Round 6 UI62-1 (GOLD header, Damage by weapon); UI75-1_m1 (Found weapons)", "only with words")
P("tooltip", "pills", "Small dark plate with a pointer, for lock tips and control help.",
  "normal:p", "World map lock tip, Stable lock tip, Store locked card, Settings help",
  ("up to 329 x 44 to 96", "up to 329 x 44 to 96", "up to 360 x 44 to 96", "up to 420 x 48 to 110"), "PROPOSAL",
  "plate nine-slice; pointer is a fixed piece placed by code on any side",
  [("plate", 760, 320, "corner 70 px; plain centre 620 px"), ("pointer", 170, 120, "none")], MAG,
  "Round 6 UI70 lock plate (entry UI70-2 asks for a dark-iron UI17-1 lock plate); UI76-1_m1 lock tip", "only with words; drawn with hanging chains on computer and as a bottom panel on the phone")
# ---------------------------------------------------------------- buttons
P("button.gold", "buttons", "Main action plate: gold face, iron rim, rivets at the ends.",
  "normal:p pressed:c disabled:c locked:c focused:c",
  "every screen with a main action: Resume, Collect, Continue, Next level, Start, Buy, Ride out, Rise again, Take over, Play",
  ("120 to 361 x 56", "120 to 272 x 52", "120 or more x 56", "160 or more x 56"),
  "STATED LR223 (56 pt upright and iPad, 52 pt sideways, 120 pt wide or more); Buy 361 x 56 and 272 x 56 STATED SCREENS-menus line 541. Computer PROPOSAL. A two-line version (Level select) up to 72 high: MEASURED by eye.",
  "nine-slice (caps fixed, centre stretches, height may grow)",
  [("normal", 1200, 340, "end caps 100 px; plain centre 1000 px")], MAG,
  "UI17-1 box (157,361,650,468); Round 5 UI47-1 for focused, disabled, locked", "only with words; the pilot cut clean end caps")
P("button.iron", "buttons", "Second action plate: dark iron face, thin gold line.",
  "normal:p pressed:c disabled:c locked:c focused:c",
  "Pause (Restart, Settings, Quit), Skip, Not now, Fall, Abandon run, Back, footer buttons, Redraw",
  ("120 to 361 x 52", "120 to 272 x 52", "120 or more x 52", "160 or more x 52"), "STATED LR223; computer PROPOSAL",
  "nine-slice", [("normal", 1200, 320, "end caps 90 px; plain centre 1020 px")], MAG,
  "UI17-1 box (182,488,622,572); pilot btn_iron (436,1651,776,1757)", "only with words")
P("button.danger", "buttons", "Destroying action plate: orange-red face.",
  "normal:p armed:c pressed:c disabled:c focused:c", "Settings Save (Delete save, both steps)",
  ("120 to 329 x 52", "120 to 272 x 52", "120 or more x 52", "160 or more x 52"), "STATED LR223 (secondary size); computer PROPOSAL",
  "nine-slice", [("normal", 1000, 320, "end caps 90 px; plain centre 820 px")], GRN,
  "Round 6 UI69-3_m6_c take 2 (DELETE SAVE)", "only with words")
P("button.small", "buttons", "Small plate for actions inside a row or banner. Two looks: iron and gold. No rivets.",
  "iron:p gold:p pressed:c disabled:c used_up:c focused:c",
  "Level-up tools (Reroll, Hold, Banish), Chest Redraw and Skip, Loadout small Buy, Refund, Retry save, Export code, Reset to defaults",
  ("64 to 170 x 36, touch 48 high", "64 to 170 x 36, touch 48 high", "64 to 200 x 40, touch 48 high", "72 to 220 x 40"),
  "STATED LR223 for the 48 pt touch space; the drawn 36 to 40 is PROPOSAL (MEASURED by eye on UI58 and UI69-2_m6 take 2)",
  "nine-slice", [("iron", 700, 230, "plain centre 520 px"), ("gold", 700, 230, "plain centre 520 px")], MAG,
  "Round 6 UI58-3_m1 tool row; UI69-2_m6 take 2 banner buttons; Round 5 UI22-1 Redraw", "only with words and icons")
P("button.iconbox", "buttons", "Square iron box with a gold line and cut corners; holds one icon (Pause, gear, back arrow, close, info).",
  "normal:p pressed:c disabled:c focused:c", "HUD Pause, Main menu gear, Back on every menu, close and info on panels",
  ("48 x 48 Pause; others drawn 40, touch 48 x 48", "48 x 48; others drawn 40", "48 x 48; others drawn 44", "64 x 64 Pause; others 44"),
  "STATED LR223 (Pause 48 x 48; small controls drawn smaller with 48 x 48 touch). Computer MEASURED by eye.",
  "nine-slice", [("normal", 340, 340, "corner 70 px; plain centre 200 px")], MAG,
  "pilot parts.json pause_box (731,50,841,156) on the HUD source; Round 6 UI68-3_m1_c gear box", "only with a glyph (pilot patched one)")
P("tab", "buttons", "Tab plate. Unselected is dark iron; selected is gold-faced.",
  "unselected:p selected:p pressed:c locked:c focused:c", "Pause, Store (six), Settings groups, Outfitter, Codex",
  ("88 or more x 52 (Store fixture 115 x 48)", "88 or more x 52 (Store row 48 high)", "88 or more x 52", "120 or more x 52"),
  "STATED LR223 (52 high, 88 wide). The Store fixture 115 x 48 is STATED in SCREENS-menus line 541 and is under LR223: see Gaps. Computer PROPOSAL.",
  "three-slice (height fixed per shape, scaled whole)",
  [("unselected", 900, 320, "plain centre 700 px"), ("selected", 900, 320, "plain centre 700 px")], MAG,
  "pilot parts.json tab_selected (106,660,426,737) and tab_unselected (440,658,756,737)", "only with words")
P("chip", "buttons", "Small pill button for filters and sub-tabs.",
  "unselected:p selected:p pressed:c disabled:c focused:c", "Codex (land filters, sub-tabs), Store sub-filters",
  ("56 or more x 32, touch 48 high", "56 or more x 32", "64 or more x 36", "72 or more x 36"), "PROPOSAL (MEASURED by eye on UI78-1_m1)",
  "three-slice", [("unselected", 620, 200, "plain centre 440 px"), ("selected", 620, 200, "plain centre 440 px")], MAG,
  "Round 6 UI78-1_m1 filter row; UI79-1_m1 sub-tabs", "only with words")
# ---------------------------------------------------------------- bars
P("bar.health.track", "bars", "Health bar frame: iron with pointed ends and a dark well. No fill, no numbers.",
  "normal:p", "HUD, Pause, Defeat",
  ("about 120 x 20", "about 130 x 20", "about 200 x 26", "about 300 x 34"),
  "MEASURED by eye, plus or minus 20%. STATED: level badge and health span x 15 to 504 of 1179 px (SCREENS-run Screen 3).",
  "three-slice; the fill is masked to the well by code",
  [("track", 1000, 180, "end caps 110 px; plain centre 780 px")], MAG,
  "UI17-1 box (785,45,1625,118)", "only with fill and numbers")
P("bar.fill.red", "bars", "Red fill strip with a soft gloss line and a bright leading edge. One strip serves health, boss and best-lord bars.",
  "full:p lag_ghost:c low_pulse:c", "HUD health, boss bar and every variant, Defeat snapshot, Level detail best-lord bar",
  ("cut to the well", "cut to the well", "cut to the well", "cut to the well"), "PROPOSAL",
  "three-slice sideways (body stretches, leading edge fixed); amount set by code",
  [("fill", 900, 110, "plain run 760 px; leading edge 60 px")], GRN,
  "UI17-1 inside box (785,45,1625,118)", "only inside a frame")
P("bar.xp.track", "bars", "Experience bar frame: thin iron channel with a diamond at each end.",
  "normal:p", "HUD",
  ("386 x 12", "about 836 x 12", "about 1008 x 14", "about 1900 x 16"),
  "upright STATED (x 10 to 1168 of 1179 px, about 35 px high, SCREENS-run Screen 3); the rest PROPOSAL from the same rule",
  "three-slice; on the wide shapes the plain channel stretches up to 2.2 times (it is a plain line, so nothing is tiled)",
  [("track", 1400, 150, "end caps 120 px; plain centre 1160 px")], MAG,
  "UI17-1 box (785,140,1420,175); Round 6 UI56-1 take 2 top edge", "only with fill")
P("bar.fill.cyan", "bars", "Cyan experience fill strip.",
  "full:p gain_flash:c", "HUD", ("cut to the channel",) * 4, "PROPOSAL",
  "three-slice sideways; amount by code", [("fill", 900, 90, "plain run 780 px")], MAG,
  "UI17-1 inside box (785,140,1420,175)", "only inside a frame")
P("bar.boss.track", "bars", "Boss bar frame: heavier iron and gold, blunt end caps, dark well. No notches, no fill.",
  "normal:p", "HUD boss fight, Defeat snapshot",
  ("225 x 16", "about 300 x 16", "about 420 x 20", "about 760 x 26"),
  "width STATED (674 of 1179 px, SCREENS-run Screen 3); heights and other shapes MEASURED by eye, plus or minus 20%",
  "three-slice", [("track", 1300, 200, "end caps 130 px; plain centre 1040 px")], MAG,
  "Round 6 UI56-1 take 2 (boss bar); UI57-1_m2 (plain bar)", "only with fill, notches and a name")
P("bar.boss.notch", "bars", "Gold tick that straddles the boss bar at a phase mark. Code places it at 2/3 and 1/3.",
  "normal:p", "HUD lord fight, Defeat snapshot, Level detail best-lord bar",
  ("about 4 x 22", "about 4 x 22", "about 5 x 26", "about 6 x 34"), "MEASURED by eye, plus or minus 30%",
  "fixed piece", [("notch", 150, 280, "none")], MAG, "Round 6 UI56-1 take 2; UI83-1_m2", "only on a filled bar")
P("bar.boss.dread", "bars", "Second outer band for a Dread boss: wider frame with riveted end blocks, empty window for the plain bar.",
  "normal:p", "HUD Dread boss fight",
  ("about 241 x 28", "about 316 x 28", "about 440 x 34", "about 790 x 44"), "MEASURED by eye on UI57-1_m3, plus or minus 20%",
  "three-slice, hollow", [("band", 1300, 290, "end blocks 150 px; plain run 1000 px; window is key colour")], MAG,
  "Round 6 UI57-1_m3 (Dread bar)", "only around a filled bar")
P("bar.boss.twin", "bars", "Gold diamond divider for the middle of a Twin bar.",
  "normal:p", "HUD Twin boss fight", ("about 14 x 24", "about 14 x 24", "about 18 x 30", "about 24 x 40"), "MEASURED by eye on UI57-1_m7, plus or minus 30%",
  "fixed piece", [("divider", 230, 290, "none")], MAG, "Round 6 UI57-1_m7 (Twin bar)", "only on a filled bar")
P("bar.escape.track", "bars", "Thin Runner escape bar frame: gold line channel with small diamond ends.",
  "normal:p", "HUD Runner fight",
  ("225 x 8", "about 300 x 8", "about 420 x 10", "about 760 x 12"), "MEASURED by eye on UI57-1_m4, plus or minus 30%; width follows the boss bar (STATED)",
  "three-slice", [("track", 1100, 140, "end caps 90 px; plain centre 920 px")], MAG,
  "Round 6 UI57-1_m4 (escape bar)", "only with fill")
P("bar.fill.gold", "bars", "Gold fill strip. One strip serves the escape bar, progress bars and sliders.",
  "full:p paused_stripes:c", "HUD Runner fight, Achievements, Settings sliders, Level detail",
  ("cut to the channel",) * 4, "PROPOSAL", "three-slice sideways; amount by code",
  [("fill", 900, 90, "plain run 780 px")], MAG, "Round 6 UI57-1_m4; UI69-2_m6 take 2 slider", "only inside a frame")
P("bar.groove.track", "bars", "Plain rounded groove: the track for sliders and progress bars.",
  "normal:p disabled:c", "Settings sliders, Achievements progress, Level detail",
  ("up to 240 x 10", "up to 240 x 10", "up to 320 x 12", "up to 400 x 12"), "PROPOSAL (MEASURED by eye on UI69-2_m6 take 2 and UI79-1_m1)",
  "three-slice", [("track", 900, 140, "end caps 70 px; plain centre 760 px")], MAG,
  "Round 6 UI69-2_m6 take 2 (slider); UI79-1_m1 (progress)", "only with fill and knob")
P("timer.flourish", "bars", "Small gold sparkle that sits each side of the run clock on computer. Painted once, mirrored by code.",
  "normal:p", "HUD (computer, and iPad if room)", ("not used", "not used", "about 22 x 14", "about 44 x 26"), "MEASURED by eye on UI65-1_m3, plus or minus 30%",
  "fixed piece", [("flourish", 340, 200, "none")], MAG, "Round 6 UI65-1_m3 beside 07:42", "only beside numbers")
P("pips", "bars", "Small marks that count: rank diamond, rank star, stage dot. Each as filled and empty.",
  "diamond_filled:p diamond_empty:p star_filled:p star_empty:p dot_filled:p dot_empty:p",
  "Level-up cards, HUD slots, Pause, Upgrades rows, Stable mutation rows, Chest tiles",
  ("6 to 10", "6 to 10", "8 to 12", "10 to 16"), "MEASURED by eye, plus or minus 30%",
  "fixed pieces", [(n, 180, 180, "none") for n in ("diamond_filled", "diamond_empty", "star_filled", "star_empty", "dot_filled", "dot_empty")],
  MAG, "pilot parts.json pip (304,838,333,868); Round 6 UI58 (diamonds); UI76-1_m1 (dots)", "exists small (pilot cut, rough)")
# ---------------------------------------------------------------- controls
P("knob.round", "controls", "Round gold knob. One knob serves the slider and the toggle.",
  "normal:p pressed:c disabled:c focused:c", "Settings",
  ("28, touch 48 x 48", "28, touch 48 x 48", "32, touch 48 x 48", "32"), "PROPOSAL; touch space STATED LR223",
  "fixed piece", [("knob", 280, 280, "none")], MAG, "Round 6 UI69-2_m6 take 2 (slider knob, toggle knob)", "exists only on a full slider and an On toggle")
P("toggle.track", "controls", "Toggle pill, blank. Off is dark iron; on is gold-faced. The word On or Off is set by code beside it.",
  "off:p on:p disabled:c focused:c", "Settings (10 on-off rows)",
  ("60 x 32 inside a row 52 or more high", "60 x 32", "64 x 34", "64 x 34"),
  "PROPOSAL. The picture draws it about 44 x 20 pt (MEASURED by eye on UI69-3_m6_c take 2), with the word inside.",
  "fixed pieces", [("off", 460, 250, "none"), ("on", 460, 250, "none")], MAG,
  "Round 6 UI69-2_m6 take 2 and UI69-3_m6_c take 2 (On only)", "On exists with a word inside; Off has never been drawn")
P("stepper.plate", "controls", "Value plate for a stepper: iron plate with room for an arrow at each end. Arrows are icons.",
  "normal:p arrow_pressed:c arrow_at_end:c focused:c", "Settings (12 choice rows), Remap keys",
  ("150 to 220 x 40; each arrow touch 48 x 48", "150 to 220 x 40", "180 to 260 x 44", "180 to 280 x 44"),
  "PROPOSAL (MEASURED by eye on UI69-2_m6 take 2); arrow touch space STATED LR223",
  "three-slice", [("plate", 800, 260, "plain centre 560 px")], MAG, "Round 6 UI69-2_m6 take 2 (Text size row)", "only with arrows and a value")
P("scroll", "controls", "Scroll bar: thin dark track and a gold thumb. No arrow caps.",
  "track:p thumb:p thumb_held:c", "Settings, Store, Outfitter, Codex, Level detail, Victory damage list, Pause list",
  ("6 wide (not grabbed: the list is dragged)", "6 wide", "8 wide", "12 wide, grab 16"), "PROPOSAL (MEASURED by eye on UI69 and UI75-1_m1)",
  "three-slice, upright", [("track", 120, 900, "plain run 760 px"), ("thumb", 120, 520, "plain run 380 px")], MAG,
  "Round 6 UI69-2_m6 take 2 (no caps); UI75-1_m1 (with arrow caps)", "exists; two looks disagree (see Gaps)")
P("field.text", "controls", "Text box: sunk dark well with a thin gold line.",
  "normal:p focused:c error:c disabled:c", "Settings Save (Import paste box, Export code box)",
  ("up to 329 x 52 to 160", "up to 400 x 52 to 120", "up to 480 x 52 to 200", "up to 560 x 52 to 200"), "PROPOSAL",
  "nine-slice", [("field", 900, 320, "corner 50 px; plain centre 780 x 200 px")], MAG,
  "Round 6 UI69-3_m7 (import code box); Round 5 UI34-1 m2", "only with text")
# ---------------------------------------------------------------- pills, badges, ribbons
P("pill.dark", "pills", "Dark pill with a gold line: holds an icon and a number or a short count.",
  "normal:p", "HUD gold and kills, Main menu coins, Store balance, Level-up 1 of 3, World map 3/10, Codex counts, Chest +150",
  ("61 to 120 x 28", "61 to 120 x 28", "up to 140 x 32", "up to 200 x 40"),
  "widths STATED (gold pill 214 px, kill pill 184 px of 1179, SCREENS-run Screen 3); heights MEASURED by eye",
  "three-slice", [("pill", 760, 230, "end caps 110 px; plain centre 540 px")], MAG,
  "UI17-1 box (1150,780,1388,865)", "only with a coin and number")
P("badge", "pills", "Small label tab on a card. Two looks: dark iron (Weapon, Relic) and gold (New, Mutation, Evolve Ready, Found, Supplies, Evolution, Fusion, Equipped, Owned).",
  "iron:p gold:p", "Level-up, Chest, Evolution choice, Store, Stable, Loadout, Main menu (New)",
  ("44 to 120 x 20", "44 to 120 x 20", "52 to 140 x 24", "56 to 160 x 28"), "MEASURED by eye on UI58, plus or minus 20%",
  "three-slice", [("iron", 560, 190, "plain centre 400 px"), ("gold", 560, 190, "plain centre 400 px")], MAG,
  "UI17-1 parchment card tab inside (790,490,1110,880); Round 6 UI58-1_m1", "only with words")
P("ribbon.red", "ribbons", "Red cloth ribbon with forked tails, for the line under a big title.",
  "normal:p", "Victory, Title (if used), Credits",
  ("up to 329 x 40", "up to 420 x 36", "up to 520 x 52", "up to 600 x 64"), "MEASURED by eye on UI62-1, plus or minus 20%",
  "three-slice", [("ribbon", 1300, 280, "tails 190 px each; plain centre 920 px")], GRN, "Round 6 UI62-1 under the title", "only with words")
P("plate.pointed", "pills", "Name plate with pointed ends: boss name, phase tag, item name, One health for both.",
  "normal:p", "HUD boss fight, Chest tiles, Store item name, Stable name, Evolution",
  ("117 to 225 x 26; phase tag about 100 x 20", "117 to 300 x 26", "up to 420 x 30", "up to 760 x 36"),
  "widths STATED (351 px growing to 674 px of 1179, SCREENS-run Screen 3); heights MEASURED by eye",
  "three-slice", [("plate", 1100, 240, "pointed caps 130 px; plain centre 840 px")], MAG,
  "Round 6 UI56-1 take 2 (boss name plate, Phase 1 of 3 tag); UI17-1 box (1415,130,1620,186)", "only with words")
P("ribbon.caption", "ribbons", "Iron ribbon with gold trim and light text room, one or two lines. The game's only passing notice.",
  "normal:p", "Teaching captions, Found-weapon banner, Level clear, boss got away, chest guide plate, Storage notice, helper lines",
  ("up to 361 x 36 to 64", "up to 520 x 36 to 52", "up to 560 x 44 to 72", "up to 720 x 48 to 80"),
  "PROPOSAL (MEASURED by eye on UI86-3_m2 and UI64-1_m2). Round 6 entry UI86-1: one common iron ribbon for all seven (STATED).",
  "nine-slice", [("ribbon", 1300, 300, "corner 80 px; plain centre 1140 px")], MAG,
  "Round 6 UI86-3_m2 (Hits can leave pools...); UI64-1_m2 found banner; UI85-3_m1_c", "only with words")
P("banner.danger", "ribbons", "Boss warning banner: danger-red plate with chevron ends. Also the Escaping plate.",
  "normal:p", "HUD boss warning (Boss, Giant, Dread boss, Runner, Lord), Runner Escaping",
  ("up to 361 x 64", "up to 520 x 56", "up to 600 x 76", "up to 800 x 96"), "MEASURED by eye on Round 5 UI29-3 and UI57-1_m6, plus or minus 20%",
  "three-slice", [("banner", 1300, 320, "chevron caps 170 px; plain centre 960 px")], GRN,
  "Round 5 UI29-3 (GIANT BOAR RAIDER); Round 6 UI57-1_m6 (Escaping)", "only with words")
P("plaque.land", "pills", "Land name plaque on the world map.",
  "normal:p locked:c selected:c pressed:c focused:c", "World map (8 lands)",
  ("120 or more x 48", "120 or more x 48", "140 or more x 52", "160 or more x 56"), "PROPOSAL; 48 pt floor STATED LR223 (tapped row)",
  "three-slice", [("plaque", 900, 300, "plain centre 660 px")], MAG, "Round 6 UI70-1 and UI70-3", "only with words")
P("frame.ready", "pills", "Gold double frame with a corner star that sits over a slot when its item can evolve.",
  "normal:p", "HUD slots, Pause, Level-up tray", ("24 to 64, as the slot", "24 to 64", "28 to 72", "36 to 80"),
  "STATED: on phones Ready is a gold double frame and corner star, the word only on computer and iPad (SCREENS-run Screen 3)",
  "nine-slice, hollow", [("frame", 360, 360, "corner 90 px; centre is key colour")], MAG, "Round 6 UI56-1 take 2 (slot with Ready)", "only over a filled slot")
P("bubble.count", "pills", "Small round counter plate (tool charges, a count on an icon).",
  "normal:p", "Level-up tools, Chest Redraw, Main menu", ("18 to 22", "18 to 22", "22 to 26", "24 to 28"), "MEASURED by eye on UI58, plus or minus 30%",
  "fixed piece", [("bubble", 230, 230, "none")], MAG, "Round 6 UI58-3_m1 tool counters", "only with a number")
# ---------------------------------------------------------------- cards, slots, rows
P("card.frame.default", "cards", "The standard level-up card border (the default Card Frame). One border serves the tall card and the wide row card.",
  "normal:p focused:c pressed:c dimmed:c held:c",
  "Level-up, Chest (as item card), Pause card view, Codex Armoury",
  ("361 x 112 to 140 (row card)", "about 250 x 300", "about 300 x 480", "about 340 x 520"),
  "MEASURED by eye on UI58-3_m1, UI58-4_m1, UI58-1_m1, plus or minus 20%. STATED: all cards wear one frame; kind shows in badges (LR8, SCREENS-run line 81).",
  "nine-slice, hollow; floor.parchment behind",
  [("frame", 720, 720, "corner 120 px; edge runs 480 px; centre is key colour")], MAG,
  "UI17-1 box (790,490,1110,880)", "only with art and words")
P("card.frame.dark", "cards", "Dark card and tile border: iron with a gold line. Serves relic cards, choice cards, Store stock cards, chest tiles, mount tiles, Bestiary and Armoury tiles.",
  "normal:p selected:c locked:c owned:c pressed:c focused:c",
  "Level-up (relic), Evolution choice, Store, Chest, Loadout, Stable, Codex",
  ("any, 96 x 96 or more", "any", "any", "any"), "PROPOSAL",
  "nine-slice, hollow; floor.iron behind",
  [("frame", 720, 720, "corner 100 px; edge runs 520 px; centre is key colour")], MAG,
  "UI17-1 box (1150,545,1612,705); Round 6 UI75-1_m1 stock card", "only with art and words")
P("card.frame.gold", "cards", "Gold card border for the one card that leads a screen (Resume card).",
  "normal:p pressed:c focused:c", "Main menu Resume card, Resume panel",
  ("361 x 96 to 160", "up to 400 x 120", "up to 520 x 200", "up to 640 x 220"), "MEASURED by eye on UI68-3_m1_c and UI82-1_m1_c, plus or minus 20%",
  "nine-slice, hollow", [("frame", 720, 720, "corner 110 px; edge runs 500 px; centre is key colour")], MAG,
  "Round 6 UI82-1_m1_c; UI68-3_m1_c", "only with art and words")
P("card.frame.evolved", "cards", "Evolved-form card border: red and gold, ornate, with a socket for the seal. The moving glow is an effect, not this part.",
  "normal:p", "Evolution and Fusion result, Chest (evolved item)",
  ("about 300 x 360", "about 240 x 280", "about 340 x 440", "about 380 x 480"), "MEASURED by eye on UI59-1_m4, plus or minus 20%",
  "nine-slice, hollow", [("frame", 720, 720, "corner 150 px; edge runs 420 px; centre is key colour")], GRN,
  "Round 6 UI59-1_m4", "only with art and words")
P("card.frame.cosmetic", "cards_cosmetic", "The six bought Card Frames (Store tab Card Frames). Same cut as the default frame so any card can wear any of them.",
  "frame_1:p frame_2:p frame_3:p frame_4:p frame_5:p frame_6:p", "Level-up, Store (Card Frames tab), Pause card view",
  ("as card.frame.default",) * 4, "STATED: six cosmetic borders (SHEETS-PLAN CO7); their names and colours UNKNOWN (not read)",
  "nine-slice, hollow", [("frame_%d" % i, 720, 720, "corner 120 px; edge runs 480 px; centre is key colour") for i in range(1, 7)], MAG,
  "Round 3 CO7 clean sheet (1672 x 941), not opened by me", "drawn as whole cards on one Round 3 sheet; no blank border exists")
P("slot", "cards", "Item slot: dark square with a thin iron and gold edge, empty.",
  "empty:p filled:c ready:c locked:c", "HUD (6 + 6), Pause, Level-up tray, Resume trays, Defeat, Victory",
  ("24 HUD; up to 64 in Pause", "24 HUD; up to 56", "28 HUD; up to 72", "36 HUD; up to 80"),
  "HUD 24 pt STATED (about 73 px of 1179, SCREENS-run Screen 3); Pause MEASURED by the pilot (144 x 136 px on an 852 px source)",
  "nine-slice", [("slot", 400, 400, "corner 60 px; plain centre 280 px")], MAG,
  "UI17-1 box (792,208,910,325); pilot slot (115,783,259,919)", "only with an item in it (pilot patched one)")
P("well.art", "cards", "Sunk square that holds a card's picture.",
  "normal:p", "Level-up cards, Store cards, Upgrades rows, Achievements rows",
  ("48 to 96", "48 to 96", "64 to 140", "64 to 160"), "MEASURED by eye on UI58, plus or minus 20%",
  "nine-slice", [("well", 400, 400, "corner 70 px; plain centre 260 px")], MAG, "Round 6 UI58-3_m1 (dark iron square on each card)", "only with art")
P("plate.row", "cards", "Row plate for lists: setting row, stat row, damage row, upgrade row, achievement row, boss row.",
  "normal:p selected:c pressed:c disabled:c focused:c", "Settings, Pause, Victory, Defeat, Upgrades, Loadout, Codex, Level detail",
  ("361 x 52 to 80", "up to 500 x 52", "up to 640 x 56 to 80", "up to 800 x 56 to 88"), "52 pt floor STATED LR223 (tapped row); widths PROPOSAL",
  "nine-slice", [("row", 1200, 340, "corner 60 px; plain centre 1080 px")], MAG,
  "pilot parts.json row_plate (90,764,733,936); Round 6 UI69-3_m6_c take 2", "only with words")
P("plate.stat", "cards", "Stat plate with shaped ends: a short plate that holds an icon and a number.",
  "normal:p", "Pause stats, Victory stat tiles, Defeat", ("up to 313 x 53", "up to 360 x 48", "up to 420 x 60", "up to 520 x 72"),
  "upright MEASURED by the pilot (678 x 115 px on an 852 px source); the rest PROPOSAL",
  "nine-slice", [("plate", 900, 340, "end caps 110 px; plain centre 680 px")], MAG, "pilot parts.json stat_plate (88,513,766,628)", "only with words")
P("ring.medallion", "cards", "Round gold frame, empty: holds the Store preview picture and the achievement medals.",
  "normal:p locked:c", "Store preview, Achievements, Stable", ("44 to 160", "44 to 140", "56 to 220", "56 to 260"), "MEASURED by eye on UI75-1_m1 and UI79-1_m1, plus or minus 20%",
  "fixed piece, hollow", [("ring", 700, 700, "centre is key colour")], MAG, "Round 6 UI75-1_m1 preview; UI79-1_m1 medals", "only with art")
# ---------------------------------------------------------------- map
P("node", "map", "Level node on a land view, blank face. Four looks: cleared (red wax), current (gold), open (iron and gold), locked (dark iron).",
  "cleared:p current:p open:p locked:p pressed:c focused:c", "Land view (80 levels over 8 lands)",
  ("48 to 56", "48 to 56", "52 to 64", "56 to 72"), "48 pt floor STATED LR223; sizes MEASURED by eye on UI71-3_m1_c, plus or minus 20%",
  "fixed pieces; number, tick and padlock are set by code",
  [(n, 340, 340, "none") for n in ("cleared", "current", "open", "locked")], GRN,
  "Round 6 UI71-1_m2; UI71-3_m1_c; UI81-3_m2_c", "only with numbers, ticks and padlocks")
P("node.badge", "map", "Small round plate that hangs on a node and holds one mark (found weapon, lord crown, boss).",
  "normal:p", "Land view", ("18 to 22", "18 to 22", "22 to 26", "24 to 30"), "MEASURED by eye, plus or minus 30%",
  "fixed piece", [("badge", 230, 230, "none")], MAG, "Round 6 UI71-1_m2 beside the nodes", "only with a mark")
P("path.dash", "map", "One dash of the dotted road between nodes. Two looks: travelled (gold) and ahead (dark). Code lays dashes along the road.",
  "travelled:p ahead:p", "Land view", ("about 10 x 4 each",) * 3 + ("about 14 x 5 each",), "MEASURED by eye, plus or minus 30%",
  "fixed pieces, repeated along a curve by code", [("travelled", 240, 110, "none"), ("ahead", 240, 110, "none")], MAG,
  "Round 6 UI71-1_m2 dashed path", "only painted into the land view")
# ---------------------------------------------------------------- touch
P("stick.ring", "touch", "Touch steering ring (the base). Iron and gold, see-through in play (opacity by code).",
  "idle:p active:c", "HUD on touch (upright phone, sideways phone, iPad)",
  ("116 / 145 / 174 across (small, medium, large)", "116 / 145 / 174", "116 / 145 / 174", "not used"),
  "STATED BALANCE-feel section 5 (radius 58.0, 72.4, 86.9 pt; lower 40% of the screen)",
  "fixed piece", [("ring", 920, 920, "none (1.76 times the largest drawn size: the most one picture holds)")], MAG,
  "Round 6 UI59-3_m1 and UI65-1_m3 show a plain red see-through disc", "exists only as a flat red disc, not in the kit's look")
P("stick.knob", "touch", "Touch steering knob (the thumb).",
  "normal:p held:c", "HUD on touch", ("46 / 58 / 70 across", "46 / 58 / 70", "46 / 58 / 70", "not used"),
  "PROPOSAL (40% of the ring). The plan gives no knob size: UNKNOWN.",
  "fixed piece", [("knob", 440, 440, "none")], MAG, "Round 6 UI65-1_m3 (inner circle of the red disc)", "exists only as a flat red inner circle")
# ---------------------------------------------------------------- glyph caps
for cid, what, w, h, strch in [
    ("cap.round", "Round controller face-button cap, blank. Letter or shape set by code.", 300, 300, "fixed piece"),
    ("cap.bumper", "Bumper cap (LB, RB, L1, R1, L, R), blank.", 440, 250, "fixed piece"),
    ("cap.trigger", "Trigger cap (LT, RT, L2, R2, ZL, ZR), blank.", 320, 380, "fixed piece"),
    ("cap.small", "Small oval cap (Menu, Options, +), blank.", 320, 220, "fixed piece"),
    ("cap.stick", "Stick-top cap (left stick, right stick), blank; direction arrows by code.", 320, 320, "fixed piece"),
    ("cap.dpad", "D-pad cross, blank; the lit arm is tinted by code.", 320, 320, "fixed piece"),
    ("key.square", "Keyboard key cap, square, blank. Letter set by code.", 300, 300, "fixed piece"),
    ("key.wide", "Keyboard key cap, wide (Enter, Space, Esc, Tab, PageUp), blank.", 600, 300, "three-slice")]:
    P(cid, "glyphs", what, "normal:p pressed:c listening:c",
      "button prompts on every screen (computer, iPad with a controller or keys), Settings Remap keys",
      ("20 to 28 high", "20 to 28 high", "24 to 32 high", "24 to 40 high"),
      "PROPOSAL. STATED: the glyphs show the device's own button names (GAME-PLAN-text line 647).",
      strch, [("cap", w, h, "plain centre 300 px" if cid == "key.wide" else "none")], MAG,
      "none: no opened picture shows a button prompt", "never drawn")

# ======================= version 2: the lead's rulings LR238 to LR246 =======================
CHANGES = []          # (what changed, ruling) -> CHANGES.md
def ch(text, ruling):
    CHANGES.append((text, ruling))

# ---- LR245: the touch ring and knob are drawn by code
for pid in ("stick.ring", "stick.knob"):
    del PARTS[pid]
ch("Removed parts `stick.ring` and `stick.knob` and picture K25. The touch ring and knob are drawn by code (values in section 1b).", "LR238 (8), LR245")

# ---- LR239: no painted pair outside the ruled list
sm = PARTS.pop("button.small")
new = collections.OrderedDict()
for k, v in PARTS.items():
    new[k] = v
    if k == "button.danger":
        for mat, what, scr in (("iron", "Small dark iron plate for a side action inside a row, banner or card. No rivets.",
                                "Refund, Retry save, Export code, Reset to defaults, other row and banner actions"),
                               ("gold", "Small gold-faced plate for the buying action inside a row or card. No rivets.",
                                "Loadout and Store rows and cards (small Buy)")):
            d = dict(sm); d.update(id="button.small." + mat, what=what, screens=scr, pieces=["normal"],
                              states="normal:p pressed:c disabled:c focused:c",
                              look=sm["look"].replace("Round 6 UI58-3_m1 tool row; ", ""))
            new[d["id"]] = d
PARTS = new
ch("Split `button.small` into two parts, `button.small.iron` and `button.small.gold`, one painted piece each. They are two controls, not two states; this keeps painted pairs to the ruled list.", "LR239 (1)")
PARTS["path.dash"].update(states="travelled:p ahead:c", pieces=["travelled"],
    what="One dash of the dotted road between nodes, painted once in gold (travelled). The road ahead is the same dash with its colour taken down and darkened by code. Code lays dashes along the road.")
ch("`path.dash`: the painted `ahead` piece is dropped; the road ahead is made by code from the travelled dash.", "LR239 (1), (2)")
PARTS["scroll"].update(states="normal:p held:c", what="Scroll bar: a thin dark track and a gold thumb (two pieces). No arrow caps. One look on every list that scrolls. On touch it shows the place only; the list is dragged.")
PARTS["card.frame.cosmetic"].update(states="normal:p focused:c pressed:c dimmed:c held:c",
    what="The six bought Card Frames (Store tab Card Frames): six pieces, one frame each. Same cut as the default frame so any card can wear any of them.")

# ---- LR246: one plain gold-leaf field
P("fill.goldleaf", "floors", "Plain gold-leaf field. Tried once as the fill of the big gold words (LEVEL UP, TREASURE, EVOLUTION, VICTORY, DEFEAT, PAUSED), which are set in the typeface by code.",
  "normal:p", "big gold words on Level-up, Chest, Evolution, Victory, Defeat, Pause (a trial: the lead keeps it or the three-layer colour ramp, by eye)",
  ("cropped to the letters",) * 4, "STATED LR246 (2)", "never stretched: code crops it",
  [("field", 1536, 1024, "")], EDGE, "UI17-1 gold button face, box (157,361,650,468), without its rivets and rim", "never drawn alone")
ch("Added part `fill.goldleaf` and picture K28: a plain gold-leaf field painted edge to edge, 1536 x 1024.", "LR238 (8), LR246 (2)")

# ---- words, screens and sizes changed by the rulings
def upd(pid, ruling, text, **kw):
    PARTS[pid].update(kw); ch("`%s`: %s" % (pid, text), ruling)

upd("panel.frame", "LR241 (2), (3); LR242 (2); LR243 (4)", "sizes set from the design boxes; the centred lock panel is no longer a use; a panel that asks no question closes with the X icon box at its top right.",
    screens="Pause, Settings, every confirm prompt, Revive, Controller lost, Level detail, Resume, Store and Outfitter preview, Import and Export, Remap keys",
    sizes=("up to 361 x 758", "up to 734 x 357", "up to 720 x 640", "up to 1100 x 900"),
    size_label="Design boxes STATED LR241 (2), (3): upright x 16 to 377, y 60 to 818; sideways x 59 to 793, y 12 to 369; iPad x 10 to 1014, y 32 to 743. Panel sizes inside them PROPOSAL. Border band about 25 pt: MEASURED by the pilot.")
upd("button.gold", "LR241 (1)", "computer size set to 78 px high and 168 px or more wide.",
    sizes=("120 to 361 x 56", "120 to 272 x 52", "120 or more x 56", "168 or more x 78"),
    size_label="STATED LR223; computer STATED LR241 (1). Buy 361 x 56 and 272 x 56 STATED SCREENS-menus line 541. Widest use on the iPad (400) and the computer (560) PROPOSAL until the layouts exist. A two-line button is the same piece scaled whole to 72 high.")
upd("button.iron", "LR240 (9), LR241 (1), LR242 (1)", "now also the level-up tools and the chest's Redraw and Skip (52 high, two by two on the upright phone); the worded Back use is removed; computer 73 px high.",
    states="normal:p pressed:c disabled:c locked:c used_up:c focused:c",
    screens="Pause (Restart, Settings, Quit), Level-up tools (Reroll, Hold, Banish, Skip), Chest (Redraw, Skip), Not now, Fall, Abandon run, Main menu footer, the second button of every prompt",
    sizes=("120 to 361 x 52", "120 to 272 x 52", "120 or more x 52", "168 or more x 73"),
    size_label="STATED LR223, LR240 (9), LR241 (1). Widest use on the iPad (400) and the computer (560) PROPOSAL.")
del PARTS["button.danger"]
ch("Removed the painted part `button.danger` (it was in K10). The destroying red is set by code: the `button.iron` piece with its face recoloured inside its mask to `#CC2C16` and a white label (section 1b). The face keeps its painted light and shade; its mean is within CIE76 dE 5 of `#CC2C16`.", "G8; LR301")
for mat in ("iron", "gold"):
    upd("button.small." + mat, "LR240 (4), LR241 (1)", "drawn 40 high (was 36 to 40), touch 48 high, 64 or more wide; computer 56 px high. The level-up tools and chest buttons moved to `button.iron`.",
        sizes=("64 to 170 x 40, touch 48 high", "64 to 170 x 40, touch 48 high", "64 to 200 x 40, touch 48 high", "90 to 280 x 56"),
        size_label="STATED LR240 (4), LR241 (1). Never a screen's main or second action. Widest use PROPOSAL.")
upd("button.iconbox", "LR240 (5), LR241 (1), LR242", "carries the left arrow (Back) and the X (Close); Pause, gear and Back drawn 48 x 48, Close and info 40 x 40; computer 67 and 56 px. Now a fixed piece scaled whole, so nothing in it stretches.",
    what="Square iron box with a gold line and cut corners; holds one icon and no word: Pause, gear, the left arrow (Back), the X (Close), info.",
    screens="HUD Pause; Main menu gear; Back (left arrow) at the left end of every header bar; Close (X) at the top right of every panel that asks no question; info",
    sizes=("48 x 48 (Pause, gear, Back); 40 x 40 (Close, info), touch 48 x 48",) * 3 + ("67 x 67 (Pause, gear, Back); 56 x 56 (Close, info)",),
    size_label="STATED LR240 (5), LR241 (1), LR242 (1), (2)", stretch="fixed piece, scaled whole")
upd("tab", "LR244, LR241 (1)", "52 high on every touch shape, the Store's too (115 x 52); also the Settings group picker on every shape; computer 73 px high.",
    screens="Pause, Store (six), Settings groups (three by two upright, one row of six sideways, a rail on the iPad and the computer), Outfitter, Codex",
    sizes=("88 or more x 52 (Store 115 x 52)", "88 or more x 52", "88 or more x 52", "123 or more x 73"),
    size_label="STATED LR223, LR244 (1), LR241 (1). Label always a word, 15 pt or more (LR244 (2)). Widest use PROPOSAL (180 upright, 220 iPad, 308 computer).")
upd("chip", "LR240 (6), LR241 (1)", "drawn 32 high (iPad 36), touch 48 high, 56 or more wide; computer 45 px high.",
    sizes=("56 or more x 32, touch 48 high", "56 or more x 32, touch 48 high", "56 or more x 36, touch 48 high", "78 or more x 45"), size_label="STATED LR240 (6), LR241 (1)")
upd("knob.round", "LR240 (1), (2), LR241 (1)", "drawn 28 on every touch shape, 39 px on the computer.",
    sizes=("28", "28", "28", "39"), size_label="STATED LR240 (1), (2), LR241 (1). The touch rectangle is the row (toggle) or the groove's length by 48 high (slider).")
upd("toggle.track", "LR240 (1), LR239 (5), LR241 (1)", "drawn 60 x 32 (iPad 64 x 34), computer 84 x 45; the whole row is the touch rectangle; the word On or Off sits beside the pill.",
    sizes=("60 x 32", "60 x 32", "64 x 34", "84 x 45"), size_label="STATED LR240 (1), LR241 (1). The row, 52 or more high, is the touch rectangle.")
upd("bar.groove.track", "LR240 (2), LR241 (1)", "groove drawn 8 high (was 10 to 12), 11 px on the computer.",
    sizes=("up to 240 x 8", "up to 240 x 8", "up to 320 x 8", "up to 448 x 11"), size_label="height STATED LR240 (2), LR241 (1); lengths PROPOSAL")
upd("stepper.plate", "LR240 (3), LR241 (1)", "plate drawn 40 high (iPad 44) and 150 to 220 wide; computer 56 px high.",
    sizes=("150 to 220 x 40; each arrow touch 48 x 48", "150 to 220 x 40", "150 to 220 x 44", "210 to 308 x 56"), size_label="STATED LR240 (3), LR241 (1)")
upd("scroll", "LR240 (8)", "one look, no arrow caps, on every list that scrolls, run screens too; 6 wide on phones, 8 on the iPad, 12 on the computer.",
    screens="every list that scrolls: Settings, Store, Outfitter, Codex, Level detail, Victory damage list, Pause list",
    sizes=("6 wide", "6 wide", "8 wide", "12 wide"), size_label="STATED LR240 (8) and the lead's order update, item 6. Lengths PROPOSAL.",
    look="Round 6 UI69-2_m6 take 2 (no caps)", exists="exists without words; the Store picture's arrow caps are retired (LR240 (8))")
upd("field.text", "LR240 (7), LR238 (2)", "52 or more high; now a hollow border with the floor cropped in behind and darkened by code, so no centre stretches.",
    what="Text box: a thin gold line border, hollow. The sunk dark well is `floor.iron` cropped in behind it, darkened with an inner shadow by code.",
    sizes=("up to 329 x 52 or more", "up to 400 x 52 or more", "up to 480 x 52 or more", "up to 672 x 73 or more"), size_label="STATED LR240 (7), LR241 (1); widths PROPOSAL",
    stretch="nine-slice, hollow; floor.iron behind")
upd("tooltip", "LR243 (3), (4), LR238 (2)", "now also the one lock tip on screens with no detail area; the plate is a hollow border with the floor behind.",
    what="Small dark plate with a pointer that faces the thing it explains. Does not dim the screen and has no button. The plate is a hollow border; `floor.iron` is cropped in behind it.",
    screens="Lock tips on the World map (lands), the Land view (levels) and the Main menu (rows); control help in Settings",
    size_label="PROPOSAL. Use STATED LR243 (3).", stretch="plate nine-slice, hollow, floor.iron behind; the pointer is a fixed piece placed by code on any side",
    look="Round 6 UI70 lock plate (entry UI70-2 asks for a dark-iron UI17-1 lock plate)",
    exists="only with words; the hanging plaque and the centred lock panel are retired looks (LR243 (4))")
upd("plate.row", "LR223, LR241 (1), LR238 (2)", "computer 73 px or more high; now a hollow border with the floor behind, because its height varies.",
    what="Row border for lists: setting row, stat row, damage row, upgrade row, achievement row, boss row. Hollow; `floor.iron` is cropped in behind it.",
    sizes=("361 x 52 to 80", "up to 500 x 52", "up to 640 x 52 to 80", "up to 896 x 73 to 112"), size_label="52 pt floor STATED LR223 (tapped row); computer STATED LR241 (1); widths PROPOSAL",
    stretch="nine-slice, hollow; floor.iron behind")
upd("ribbon.caption", "LR238 (2)", "now a hollow border with the floor behind, because it is drawn one and two lines high.",
    what="Iron ribbon with gold trim, one or two lines, hollow; `floor.iron` is cropped in behind it. The game's only passing notice.",
    stretch="nine-slice, hollow; floor.iron behind")
upd("plaque.land", "LR223 (tapped row), LR241 (1)", "height set to 52 (was 48); computer 73 px.",
    sizes=("120 or more x 52", "120 or more x 52", "140 or more x 52", "168 or more x 73"), size_label="52 pt STATED LR223 (tapped row), LR241 (1); widths PROPOSAL")
upd("header.plate", "LR246 (1)", "the words on it (LEVEL UP, TREASURE, EVOLUTION and the rest) are set in the typeface by code.",
    what="Title plate behind a screen's name. Ornate ends, plain middle. The name itself is set in the typeface by code.")
upd("header.bar", "LR242 (1)", "holds the left-arrow icon box at its left end, then the name, then the coin pill.",
    what="Full-width strip across the top of a view that replaces the whole screen. Holds the left-arrow icon box at its left end, the name, and the coin pill.")
for pid in ("slot", "well.art", "frame.ready"):
    PARTS[pid]["stretch"] = "fixed piece, scaled whole"
ch("`slot`, `well.art`, `frame.ready`: now fixed square pieces scaled whole (were nine-slice), so nothing in them stretches.", "LR238 (3)")
PARTS["node"].update(sizes=("48 to 56", "48 to 56", "52 to 64", "67 to 90"))
PARTS["card.frame.dark"].update(states="normal:p selected:c locked:c owned:c pressed:c focused:c",
    what=PARTS["card.frame.dark"]["what"] + " A locked one is darkened with the padlock and can still be selected (LR243 (1)).")

# ---- from the two gap readers (dk_compose/kit/gaps_run.md, gaps_menus.md)
def user(pid, text, src, **kw):
    PARTS[pid].update(kw); ch("`%s`: %s" % (pid, text), src)
user("ribbon.caption", "the storage banner is no longer a use (two lines at 16 pt and two buttons need about 104 to 112 pt, more than the ribbon's 64). It is built from `plate.row`, the warning icon and two `button.small.iron` (section 1b).", "G9 (SCREENS-menus lines 14, 530)",
     screens="Teaching captions, Found-weapon banner, Level clear, boss got away, chest guide plate, pick-mode lines, helper lines")
user("plate.row", "also the storage banner and the extra-tab notice (section 1b).", "G9",
     screens=PARTS["plate.row"]["screens"] + ", storage banner, extra-tab notice")
user("bubble.count", "`Main menu` struck from its users: no menus line puts a count there.", "G16 (SCREENS-menus line 72)", screens="Level-up tools, Chest Redraw, the waiting-cards count")
user("ribbon.red", "`Title` and `Credits` struck from its users: no menus line asks for them.", "G16", screens="Victory")
user("pips", "the dot pip also counts Chill stacks beside the snowflake.", "G1 (GAME-PLAN-systems line 174)",
     screens=PARTS["pips"]["screens"] + ", Chill stacks over a foe and under the boss bar")
user("node.badge", "also the rim of the dye swatch on an Achievements row.", "G13 (SCREENS-menus line 505, LR136)", screens="Land view, Achievements rows (dye swatch)")
user("card.frame.dark", "also the frame round a large Codex picture.", "G13 (SCREENS-menus lines 226, 254)",
     screens=PARTS["card.frame.dark"]["screens"] + ", Codex entry portrait")
user("pips", "two pieces added, a filled square and an empty square, for the ranks on the ten Upgrades rows. They sit in K15 with the tab pair.", "G10 (SCREENS-menus lines 139 to 141, 478)",
     what="Small marks that count: rank diamond, rank star, stage dot, and the square for a rank bought for good on the Upgrades rows. Each as filled and empty.",
     states=PARTS["pips"]["states"] + " square_filled:p square_empty:p", pieces=PARTS["pips"]["pieces"] + ["square_filled", "square_empty"],
     screens="Level-up cards, HUD slots, Pause, Stable mutation rows, Chest tiles (diamond, star, dot); Upgrades rows (square); Chill stacks over a foe and under the boss bar (dot)")
user("slot", "an empty slot on the Resume card is this part at low opacity, the same as the Pause tray.", "G14 (LR308 (c))",
     screens=PARTS["slot"]["screens"] + ", Resume card (empty slot at low opacity)")
ch("`badge`: the gold badge is the NEW badge.", "G20 (LR308 (b))")
ch("`button.gold`: the two-line plate stays for the Main menu's LEVEL SELECT with its land line.", "G18")
for pid in ("key.square", "key.wide"):
    PARTS[pid]["states"] += " empty:c"
ch("`key.square`, `key.wide`: a by-code state `empty` added (an empty key slot in Remap keys: the cap dimmed, with a dash).", "G13 (GAME-PLAN-settings line 234)")

# ---- LR238 (3), (4): how each piece is cut and the plain run asked for
# plate: scaled whole to its height; uses = widest (W, h) on upright, sideways, iPad (pt) and computer (px); cf = one end cap's length over the height
PLATE = {
 "divider": ([(329, 18), (400, 18), (480, 20), (672, 28)], 0.5),
 "header.plate": ([(329, 56), (360, 48), (480, 72), (672, 101)], 0.53),
 "header.bar": ([(393, 56), (852, 44), (1024, 64), (1920, 90)], 0.35),
 "section.strip": ([(361, 32), (400, 28), (480, 36), (672, 50)], 0.4),
 "button.gold": ([(361, 56), (272, 52), (400, 56), (560, 78)], 0.3),
 "button.iron": ([(361, 52), (272, 52), (400, 52), (560, 73)], 0.28),
 "button.small.iron": ([(170, 40), (170, 40), (200, 40), (280, 56)], 0.25),
 "button.small.gold": ([(170, 40), (170, 40), (200, 40), (280, 56)], 0.25),
 "tab": ([(180, 52), (140, 52), (220, 52), (308, 73)], 0.12),
 "chip": ([(120, 32), (120, 32), (140, 36), (196, 45)], 0.5),
 "bar.health.track": ([(120, 20), (130, 20), (200, 26), (300, 34)], 0.6),
 "bar.fill.red": ([(215, 10), (290, 10), (408, 13), (744, 18)], 0.3),
 "bar.xp.track": ([(386, 12), (836, 12), (1008, 14), (1900, 22)], 0.8),
 "bar.fill.cyan": ([(380, 7), (830, 7), (1002, 8), (1890, 13)], 0.3),
 "bar.boss.track": ([(225, 16), (300, 16), (420, 20), (760, 28)], 0.65),
 "bar.boss.dread": ([(241, 28), (316, 28), (440, 34), (790, 48)], 0.5),
 "bar.escape.track": ([(225, 8), (300, 8), (420, 10), (760, 14)], 0.65),
 "bar.fill.gold": ([(240, 5), (300, 5), (420, 6), (760, 8)], 0.3),
 "bar.groove.track": ([(240, 8), (240, 8), (320, 8), (448, 11)], 0.5),
 "stepper.plate": ([(220, 40), (220, 40), (220, 44), (308, 56)], 0.3),
 "pill.dark": ([(120, 28), (120, 28), (140, 32), (200, 45)], 0.48),
 "badge": ([(120, 20), (120, 20), (140, 24), (196, 34)], 0.4),
 "ribbon.red": ([(329, 40), (420, 36), (520, 52), (728, 73)], 0.68),
 "plate.pointed": ([(225, 26), (300, 26), (420, 30), (760, 42)], 0.55),
 "banner.danger": ([(361, 64), (520, 56), (600, 76), (840, 106)], 0.53),
 "plaque.land": ([(200, 52), (200, 52), (240, 52), (336, 73)], 0.4),
 "plate.stat": ([(313, 53), (360, 48), (420, 60), (588, 84)], 0.32),
 "key.wide": ([(84, 28), (84, 28), (96, 32), (120, 40)], 0.2),
}
# upright strips: the run is along the height. (length, width) per shape.
VPLATE = {"scroll": {"track": ([(640, 6), (300, 6), (640, 8), (900, 12)], 0.5), "thumb": ([(320, 6), (150, 6), (320, 8), (450, 12)], 0.5)}}
# hollow borders: paint size, corner in pt, longest top edge and longest side edge on any touch shape (pt)
FRAME = {
 "panel.frame": ((1440, 928), 27, 734, 758),
 "panel.parchment.frame": ((720, 720), 14, 420, 520),
 "tooltip": ((760, 320), 12, 360, 96),
 "field.text": ((900, 320), 10, 480, 200),
 "ribbon.caption": ((1300, 300), 12, 560, 72),
 "plate.row": ((1200, 340), 10, 640, 80),
 "card.frame.default": ((720, 720), 16, 361, 480),
 "card.frame.dark": ((720, 720), 12, 361, 361),
 "card.frame.gold": ((720, 720), 14, 520, 200),
 "card.frame.evolved": ((720, 720), 24, 340, 440),
 "card.frame.cosmetic": ((720, 720), 16, 361, 480),
}
# fixed pieces: paint size and the largest use in screen px (phone pt x 3, iPad pt x 2, computer px)
FIXED = {
 "panel.crest": {"crest": ((1400, 380), 765)}, "seal": {"seal": ((320, 320), 132)}, "tooltip": {"pointer": ((200, 180), 60)},
 "button.iconbox": {"normal": ((290, 290), 144)}, "bar.boss.notch": {"notch": ((180, 340), 78)}, "bar.boss.twin": {"divider": ((230, 290), 72)},
 "timer.flourish": {"flourish": ((340, 200), 62)},
 "pips": {n: ((180, 180), 36) for n in ("diamond_filled", "diamond_empty", "star_filled", "star_empty", "dot_filled", "dot_empty", "square_filled", "square_empty")},
 "knob.round": {"knob": ((180, 180), 84)}, "toggle.track": {"off": ((390, 204), 180), "on": ((390, 204), 180)},
 "frame.ready": {"frame": ((400, 400), 192)}, "bubble.count": {"bubble": ((230, 230), 66)},
 "slot": {"slot": ((400, 400), 192)}, "well.art": {"well": ((580, 580), 288)}, "ring.medallion": {"ring": ((900, 900), 480)},
 "node": {n: ((340, 340), 168) for n in ("cleared", "current", "open", "locked")}, "node.badge": {"badge": ((230, 230), 66)},
 "path.dash": {"travelled": ((240, 180), 30)},
 "cap.round": {"cap": ((300, 300), 84)}, "cap.bumper": {"cap": ((440, 250), 126)}, "cap.trigger": {"cap": ((320, 380), 100)},
 "cap.small": {"cap": ((320, 220), 100)}, "cap.stick": {"cap": ((320, 320), 84)}, "cap.dpad": {"cap": ((320, 320), 84)}, "key.square": {"cap": ((300, 300), 84)},
}
FLOOR = ("floor.iron", "floor.parchment", "fill.goldleaf")
LMAX_OF = {"tab": 1440}            # so the tab pair and the two square pips stay together in K15
PILOT = ["K01", "K04", "K05", "K13", "K15"]   # the first pilot's pictures: nothing else is moved into them
LMAX = 1576                      # the longest piece a 1672 px wide picture holds with 48 px of key colour at each end
VMAX = 1440                      # the tallest piece a 1536 px tall picture holds

def r10(x):
    return int(round(x / 10.0) * 10)

def plate_calc(uses, cf, lmax):
    A = max(W / float(h) for W, h in uses)                       # the widest use, as length over height
    widest_pt = max(uses[0][0], uses[1][0], uses[2][0], uses[3][0] / 1.4)
    asked = int(round(1.1 * 6 * widest_pt))                      # the lead's sentence: the widest drawn use on any shape at 6 px per pt, plus 10%
    dev = max(3 * uses[0][1], 3 * uses[1][1], 2 * uses[2][1], uses[3][1])   # the tallest it is drawn, in screen px
    tall_pt = max(uses[0][1], uses[1][1], uses[2][1], uses[3][1] / 1.4)     # the largest drawn size, in pt
    H0 = max(180, 6 * tall_pt)                                   # LR238 (4): about 6 px per pt of the largest drawn size, never under 180
    Hmin = max(180, dev)                                         # never smaller than its largest use (LR241), never under 180 (LR238 (4))
    need = lambda H: 1.1 * A * H + 2 * cf * H
    if need(H0) <= lmax:
        H, L = r10(H0), int(math.ceil(need(H0) / 10.0) * 10)
    else:
        H, L = max(Hmin, int(lmax / (1.1 * A + 2 * cf))), lmax
    run = int(L - 2 * cf * H)
    cover = run / (A * H)                                        # 1.10 or more: the run holds the widest use and the 10%
    pxpt = H / float(tall_pt)
    if cover >= 1.0995:
        verdict = "met" if H >= H0 - 5 else "met, painted at %.1f px per pt, not 6, so the run fits one picture" % pxpt
    elif cover >= 1.0:
        verdict = "run covers the widest use with %.1f%% to spare, not the 10%% asked (the 180 px floor and the picture's width leave no more)" % ((cover - 1) * 100)
    else:
        verdict = "not met: one picture cannot hold the run; the run is mirror-repeated up to %.1f times on the widest use" % (1 / cover)
    return dict(H=H, L=L, run=run, asked=asked, verdict=verdict, cover=cover, px_per_pt=round(pxpt, 1), dev=dev, cap=int(cf * H), A=A, H0=H0, Hmin=Hmin, tall_pt=tall_pt)

# ======================= version 3: G21 and G22 (lead/RULINGS-3.md) =======================
V2_CHANGES = r'''# Changes to the kit order, version 1 to version 2

Kit parts lister, 1:41 AM Mountain Time, Mon Nov 30, 2026. One line per change, with the ruling it follows. LR238 to LR246 are in `lead/KIT-RULINGS.md`; G numbers are in `lead/KIT-GAP-RULINGS.md`. The lines are written by `build_kit.py`.

Counts, version 1 then version 2 (version 2 read from `kit_parts.json`): parts 68, 67; states 174, 171 (painted 89, 82; by code 85, 89); painted pieces 90, 89; kit pictures 27, 30; icon pictures 14, 9; generator pictures 41, 39.

Pictures in the order: K01, K02, K03, K04, K05, K06, K07, K08, K09, K10, K11, K12, K13, K14, K15, K16, K17, K18, K19, K20, K21, K22, K23, K24, K26, K27, K28, K29, K30, K31. First pilot: K01, K04, K05, K13, K15.

| # | change | ruling |
|---|---|---|
| 1 | Removed parts `stick.ring` and `stick.knob` and picture K25. The touch ring and knob are drawn by code (values in section 1b). | LR238 (8), LR245 |
| 2 | Split `button.small` into two parts, `button.small.iron` and `button.small.gold`, one painted piece each. They are two controls, not two states; this keeps painted pairs to the ruled list. | LR239 (1) |
| 3 | `path.dash`: the painted `ahead` piece is dropped; the road ahead is made by code from the travelled dash. | LR239 (1), (2) |
| 4 | Added part `fill.goldleaf` and picture K28: a plain gold-leaf field painted edge to edge, 1536 x 1024. | LR238 (8), LR246 (2) |
| 5 | `panel.frame`: sizes set from the design boxes; the centred lock panel is no longer a use; a panel that asks no question closes with the X icon box at its top right. | LR241 (2), (3); LR242 (2); LR243 (4) |
| 6 | `button.gold`: computer size set to 78 px high and 168 px or more wide. | LR241 (1) |
| 7 | `button.iron`: now also the level-up tools and the chest's Redraw and Skip (52 high, two by two on the upright phone); the worded Back use is removed; computer 73 px high. | LR240 (9), LR241 (1), LR242 (1) |
| 8 | Removed the painted part `button.danger` (it was in K10). The destroying red is set by code: the `button.iron` piece with its face recoloured inside its mask to `#CC2C16` and a white label (section 1b). The face keeps its painted light and shade; its mean is within CIE76 dE 5 of `#CC2C16`. | G8; LR301 |
| 9 | `button.small.iron`: drawn 40 high (was 36 to 40), touch 48 high, 64 or more wide; computer 56 px high. The level-up tools and chest buttons moved to `button.iron`. | LR240 (4), LR241 (1) |
| 10 | `button.small.gold`: drawn 40 high (was 36 to 40), touch 48 high, 64 or more wide; computer 56 px high. The level-up tools and chest buttons moved to `button.iron`. | LR240 (4), LR241 (1) |
| 11 | `button.iconbox`: carries the left arrow (Back) and the X (Close); Pause, gear and Back drawn 48 x 48, Close and info 40 x 40; computer 67 and 56 px. Now a fixed piece scaled whole, so nothing in it stretches. | LR240 (5), LR241 (1), LR242 |
| 12 | `tab`: 52 high on every touch shape, the Store's too (115 x 52); also the Settings group picker on every shape; computer 73 px high. | LR244, LR241 (1) |
| 13 | `chip`: drawn 32 high (iPad 36), touch 48 high, 56 or more wide; computer 45 px high. | LR240 (6), LR241 (1) |
| 14 | `knob.round`: drawn 28 on every touch shape, 39 px on the computer. | LR240 (1), (2), LR241 (1) |
| 15 | `toggle.track`: drawn 60 x 32 (iPad 64 x 34), computer 84 x 45; the whole row is the touch rectangle; the word On or Off sits beside the pill. | LR240 (1), LR239 (5), LR241 (1) |
| 16 | `bar.groove.track`: groove drawn 8 high (was 10 to 12), 11 px on the computer. | LR240 (2), LR241 (1) |
| 17 | `stepper.plate`: plate drawn 40 high (iPad 44) and 150 to 220 wide; computer 56 px high. | LR240 (3), LR241 (1) |
| 18 | `scroll`: one look, no arrow caps, on every list that scrolls, run screens too; 6 wide on phones, 8 on the iPad, 12 on the computer. | LR240 (8) |
| 19 | `field.text`: 52 or more high; now a hollow border with the floor cropped in behind and darkened by code, so no centre stretches. | LR240 (7), LR238 (2) |
| 20 | `tooltip`: now also the one lock tip on screens with no detail area; the plate is a hollow border with the floor behind. | LR243 (3), (4), LR238 (2) |
| 21 | `plate.row`: computer 73 px or more high; now a hollow border with the floor behind, because its height varies. | LR223, LR241 (1), LR238 (2) |
| 22 | `ribbon.caption`: now a hollow border with the floor behind, because it is drawn one and two lines high. | LR238 (2) |
| 23 | `plaque.land`: height set to 52 (was 48); computer 73 px. | LR223 (tapped row), LR241 (1) |
| 24 | `header.plate`: the words on it (LEVEL UP, TREASURE, EVOLUTION and the rest) are set in the typeface by code. | LR246 (1) |
| 25 | `header.bar`: holds the left-arrow icon box at its left end, then the name, then the coin pill. | LR242 (1) |
| 26 | `slot`, `well.art`, `frame.ready`: now fixed square pieces scaled whole (were nine-slice), so nothing in them stretches. | LR238 (3) |
| 27 | `ribbon.caption`: the storage banner is no longer a use (two lines at 16 pt and two buttons need about 104 to 112 pt, more than the ribbon's 64). It is built from `plate.row`, the warning icon and two `button.small.iron` (section 1b). | G9 (SCREENS-menus lines 14, 530) |
| 28 | `plate.row`: also the storage banner and the extra-tab notice (section 1b). | G9 |
| 29 | `bubble.count`: `Main menu` struck from its users: no menus line puts a count there. | G16 (SCREENS-menus line 72) |
| 30 | `ribbon.red`: `Title` and `Credits` struck from its users: no menus line asks for them. | G16 |
| 31 | `pips`: the dot pip also counts Chill stacks beside the snowflake. | G1 (GAME-PLAN-systems line 174) |
| 32 | `node.badge`: also the rim of the dye swatch on an Achievements row. | G13 (SCREENS-menus line 505, LR136) |
| 33 | `card.frame.dark`: also the frame round a large Codex picture. | G13 (SCREENS-menus lines 226, 254) |
| 34 | `pips`: two pieces added, a filled square and an empty square, for the ranks on the ten Upgrades rows. They sit in K15 with the tab pair. | G10 (SCREENS-menus lines 139 to 141, 478) |
| 35 | `slot`: an empty slot on the Resume card is this part at low opacity, the same as the Pause tray. | G14 (LR308 (c)) |
| 36 | `badge`: the gold badge is the NEW badge. | G20 (LR308 (b)) |
| 37 | `button.gold`: the two-line plate stays for the Main menu's LEVEL SELECT with its land line. | G18 |
| 38 | `key.square`, `key.wide`: a by-code state `empty` added (an empty key slot in Remap keys: the cap dimmed, with a dash). | G13 (GAME-PLAN-settings line 234) |
| 39 | Checked by script: more than one painted state only on tab, chip, toggle track, the four map nodes, pips, section strips and badges; no painted pressed, disabled, locked or focused state anywhere, but for the locked map node, which is one of the four map nodes the ruling names as painted. | LR239 (1), (2), (6) |
| 40 | Every plate, bar and strip now carries the plain run asked for in px, worked out by script from its widest use on any shape (6 px per pt, plus 10%); every hollow border carries the run of each straight edge. Where the run cannot fit one generator picture the part says so (section 8). | LR238 (3), (4) |
| 41 | Every piece is now at least 180 px on its short side (divider, fills, thin tracks, notch, pointer, dash and scroll bar were under it). | LR238 (4) |
| 42 | Computer sizes are 1.40 times the pt sizes at 1 px per pt; the script checks that no piece is asked smaller than its largest use on any shape. | LR241 (1) |
| 43 | Picture K25 is dropped and K28 added; K01 to K24, K26 and K27 keep their numbers. | the lead's order update, item 4 |
| 44 | Moved from K16 to picture K03, because the longer plain runs no longer fit the old picture: `bar.boss.notch:notch`. | LR238 (3) |
| 45 | Moved from K15 to picture K03, because the longer plain runs no longer fit the old picture: `timer.flourish:flourish`. | LR238 (3) |
| 46 | Moved from K16 to picture K08, because the longer plain runs no longer fit the old picture: `bar.boss.track:track`. | LR238 (3) |
| 47 | Moved from K14 to picture K09, because the longer plain runs no longer fit the old picture: `chip:unselected`, `chip:selected`. | LR238 (3) |
| 48 | Moved from K15 to picture K11, because the longer plain runs no longer fit the old picture: `pips:diamond_filled`, `pips:diamond_empty`, `pips:star_filled`, `pips:star_empty`, `pips:dot_filled`, `pips:dot_empty`. | LR238 (3) |
| 49 | Moved from K03 to picture K11, because the longer plain runs no longer fit the old picture: `path.dash:travelled`. | LR238 (3) |
| 50 | Moved from K27 to picture K12, because the longer plain runs no longer fit the old picture: `key.wide:cap`. | LR238 (3) |
| 51 | Moved from K18 to picture K14, because the longer plain runs no longer fit the old picture: `field.text:field`. | LR238 (3) |
| 52 | Moved from K08 to picture K17, because the longer plain runs no longer fit the old picture: `plate.row:row`. | LR238 (3) |
| 53 | Moved from K03 to picture K18, because the longer plain runs no longer fit the old picture: `ribbon.caption:ribbon`. | LR238 (3) |
| 54 | Moved from K10 to picture K19, because the longer plain runs no longer fit the old picture: `bar.fill.red:fill`. | LR238 (3) |
| 55 | Moved from K17 to picture K29, because the longer plain runs no longer fit the old picture: `bar.fill.gold:fill`. | LR238 (3) |
| 56 | Moved from K15 to picture K29, because the longer plain runs no longer fit the old picture: `bar.groove.track:track`. | LR238 (3) |
| 57 | Moved from K11 to picture K29, because the longer plain runs no longer fit the old picture: `plaque.land:plaque`. | LR238 (3) |
| 58 | Moved from K11 to picture K30, because the longer plain runs no longer fit the old picture: `badge:iron`, `badge:gold`. | LR238 (3) |
| 59 | Moved from K09 to picture K31, because the longer plain runs no longer fit the old picture: `ring.medallion:ring`. | LR238 (3) |
| 60 | Icons: base weapons (18) and relics (12) are cut from the passed Round 3 sheets first; only a failed cut is painted again, as an edit with the passed sheet handed in. Icon pictures fall from 14 to 9 (84 small icons, twelve to a picture, and 9 medals, six to a picture). | LR238 (7) |
| 61 | Eleven small icons added: Bleed, Burn, Chill, Shock, Rot, controller lost, chest mark, hits taken, Critical chance, Chest luck, and the Roast Haunch (PA4 holds a vial, not a haunch, so it is drawn). | G1, G3, G5, G6 |
| 62 | Seven small icons dropped: export, import, delete, reset, credits, abandon, question. `retry` stays. | G16, G17 |
| 63 | Extra Reroll and Chest redraw are no longer separate drawings: each is the one drawing of the `reroll` and `redraw` button icons. | G5 |
| 64 | Menu icons: the `Loadout` door icon is swapped for an `Outfitter` icon (an armour stand). Menu icons stay at 12. | G11 |
| 65 | Small icons now number 84 (were 82), on 7 pictures of twelve (were 7). Not added: an expand icon (G12), a shrine mark (G4), a Smite or Freeze icon (G2). | G1 to G17, counted by script |
| 66 | Small icons: checked by script that the list holds a left arrow, an X, a padlock, a gear, a pause mark and an info mark. All six were there; `back arrow` and `close` are renamed `left arrow (Back)` and `X (Close)`. None had to be added. | LR242; the lead's order update, item 7 |

Not followed as written: LR238 (3) for 34 pieces whose plain run cannot fit one generator picture, and 5 more with under 10% spare. See `KIT-PARTS.md` section 8.

Version 1 is kept beside these files as `KIT-PARTS_v1.md`, `kit_parts_v1.json` and `build_kit_v1.py`.
'''
CH3 = []          # (what changed, ruling) -> CHANGES.md, version 2 to version 3
def ch3(text, ruling):
    CH3.append((text, ruling))
for pid in ("bar.fill.red", "bar.fill.cyan", "bar.fill.gold"):
    del PARTS[pid]
ch3("Removed the painted parts `bar.fill.red`, `bar.fill.cyan` and `bar.fill.gold`. The three fills are made by code: a ramp from top to bottom and a gloss line in the top third, colours read from UI17-1 (section 1b).", "G22 (5)")
# ---- version 3.1: labels and words only (lead/RULINGS-3.md F12, I2, I3, I11). No picture, K number, paint size or piece name changes.
CH31 = []
def ch31(text, ruling):
    CH31.append((text, ruling))
sz = list(PARTS["node"]["sizes"]); assert sz[0] == sz[1] == "48 to 56", sz
PARTS["node"].update(sizes=("52 to 56", "52 to 56", sz[2], sz[3]),
    size_label="52 to 56 pt on the phones STATED F12 (LR312); F12 names the phones only, so the iPad and the computer figures are as before, MEASURED by eye on UI71-3_m1_c, plus or minus 20%. Touch floor 48 pt STATED LR223.")
ch31("`node`: drawn 52 to 56 pt on the phones (was 48 to 56). The iPad and computer figures are as they were. Paint size unchanged: the largest use is still 56 pt at 3x, 168 px, against 340 px painted.", "F12 (LR312)")
PARTS["ribbon.caption"].update(sizes=("up to 361 x 36 or more", "up to 520 x 36 or more", "up to 560 x 36 or more", "up to 720 x 50 or more"),
    size_label="Height STATED F12: at least 36 pt, and it grows to keep 8 pt above and below its words (two lines, or a larger text size); this replaces LR314's 36 pt for one line or two. Computer 1.40 times (LR241 (1)). Widths PROPOSAL (MEASURED by eye on UI86-3_m2 and UI64-1_m2). MEASURED by arithmetic: two lines of 12 pt at 1.2 need 44.8 pt; at text size 150% they need 59.2 pt, inside the 72 pt side edge the run figure rests on. Round 6 entry UI86-1: one common iron ribbon for all seven (STATED).")
ch31("`ribbon.caption`: at least 36 pt high; it grows to keep 8 pt above and below its words (was 36 to 64 and the like, by eye). Paint size unchanged: it is a hollow border, its side edge is repeated (way 4), and the tallest case worked out (two lines at 150%, 59.2 pt) is inside the 72 pt the run figure already used.", "F12")
PARTS["scroll"].update(sizes=("6 pt wide", "6 pt wide", "8 pt wide", "12 px wide"),
    size_label="STATED LR240 (8) and I11: 6 pt on the phones, 8 pt on the iPad, 12 px on the computer. 12 and not 1.40 times, because with a mouse the bar itself is dragged; on touch the list is dragged and the bar only shows the place. Lengths PROPOSAL.")
ch31("`scroll`: widths now carry their units and cite I11 (6 pt phones, 8 pt iPad, 12 px computer; 12 is on purpose, not 1.40 times). The numbers were already these; paint size unchanged.", "I11")
ch31("`button.danger` (by code): the test is now the mean of the face within CIE76 dE 2 of `#CC2C16` (was dE 5).", "I3 (amends G8)")
ch31("Icons on buttons: a worded button in a menu carries no icon; in a run the six repeated choice tools (Skip, Reroll, Hold, Banish, Redraw, Retry) carry their icon before the word, the same drawing as the stat's icon on Pause. All six icons were already in the Button icons list, so no icon is added and no count changes.", "I2 (amends G17)")
ch31("The spare of a run is now one figure, worked out once by the script and written to one decimal in every place (`spare_percent` in `kit_parts.json`); `run over widest use` is written to three decimals. Before, section 1 cut the figure down to a whole number and section 8 rounded it, so a piece could show two figures. Each piece with under 10% spare, the two figures version 3 showed, and the figure now: {SPARE}. No run, paint size or way changed.", "the lead's 2:05 AM mail, item (e); found by the reference chat")
# ---- version 3.2: lead/RULINGS-5.md Part 6: L2 (badge), L15 (tab), L16 (b) (join of cap and run). Words and tests only: no picture, K number, paint size or piece name changes.
CH32 = []
def ch32(text, ruling):
    CH32.append((text, ruling))
PARTS["tab"]["what"] = "Tab plate. Unselected is dark iron; selected is gold-faced. Neither plate carries a rivet or stud; both end in the same cut corners."
PARTS["tab"]["size_label"] += " The label stands 16 pt or more from the plate's left and right edges in both states; selecting a tab never changes its width or moves its label; a row that cannot give that becomes a grid of fewer columns with equal cells (STATED L15)."
PARTS["tab"]["look"] += "; the selected plate without its rivets, its ends the cut corners of the unselected plate (L15)"
ch32("`tab`, selected plate: painted with no rivet or stud; its ends are the same cut corners as the unselected plate (one look for one control; the main button keeps its rivets). Paint size, run and picture are as they were: 1440 x 294 px, run 1369 px, K15.", "L15 (2)")
ch32("`tab`, both states: the label stands 16 pt or more from the plate's left and right edges; selecting never changes a tab's width or moves its label; a row that cannot give that becomes a grid of fewer columns with equal cells. Said in the part's size line and in the Settings group picker's line in section 1b.", "L15 (1), (3), (4)")
GROW = (1.0, 1.25, 1.5)                                  # Text size 100, 125, 150%; the badge's word is 12, 15, 18 pt (L2)
half_up = lambda x: int(x + 0.5)
BADGE_H = [[half_up(h * g) for g in GROW] for _, h in PLATE["badge"][0]]      # heights the run check uses: upright phone, sideways phone, iPad, computer
assert BADGE_H[0] == BADGE_H[1] == [20, 25, 30] and BADGE_H[2] == [24, 30, 36], BADGE_H
PARTS["badge"].update(what=PARTS["badge"]["what"] + " Its word grows with Text size, and the plate with it.",
    sizes=("44 to 120 x 20 at Text size 100%, 25 high at 125%, 30 high at 150% (the width grows in step, to 180 at most)",
           "44 to 120 x 20 at Text size 100%, 25 high at 125%, 30 high at 150% (the width grows in step, to 180 at most)",
           "52 to 140 x 24 at 100%, 30 high at 125%, 36 high at 150% (width to 210 at most)",
           "56 to 160 x 28 at 100%, 35 high at 125%, 42 high at 150% (width to 240 at most)"))
WAY3 = ("bar.xp.track", "bar.escape.track", "bar.boss.track", "bar.groove.track", "bar.boss.dread", "scroll", "divider")   # named in G22 (3)
FIELD_OF = {"divider": "fill.goldleaf", "scroll:thumb": "fill.goldleaf", "bar.escape.track": "fill.goldleaf"}                 # the matching field; the rest floor.iron
EXTRA = {"divider": (540, "; also the centre diamond, cut as its own piece and set at the middle, with a plain run on each side of it")}
WAYTEXT = {
 0: "own run: the centre is cropped from the piece's painted plain run",
 1: "G22 way 1: the centre is the painted run and its mirror image, joined at the piece's middle",
 2: "G22 way 2: the face is cropped from `%s`, matched by code to the tone of the piece's own face; the end caps and the rim lines are kept",
 3: "G22 way 3: the run is laid by code from the piece's own cross-section (the median colour of each row of its painted plain run), with the grain of `%s` multiplied in at low strength; the painted end caps are kept",
 4: "G22 way 4: each straight edge is the painted run, mirrored and repeated; proved on the pilot's panel (K01); the edges go to way 3 if a repeat can be seen",
}
def r10up(x):
    return int(math.ceil(x / 10.0) * 10)
RUNS_NOT_MET, RUNS_SHORT_SPARE = [], []
for pid, p in PARTS.items():
    pcs = []
    st = [tok.split(":") for tok in p["states"].split()]
    p["states"] = [dict(state=n.replace("_", " "), how={"p": "painted", "c": "by code"}[h]) for n, h in st]
    for name in p["pieces"]:
        d = dict(piece=name)
        if pid in FLOOR:
            d.update(kind="floor", paint_px=[1536, 1024], plain_run="the whole picture is plain field", run_rule="met: cropped, never stretched", way=0, made="cropped by code", cutter_delivers="the whole picture, checked for even light and no objects")
        elif pid in FRAME and not (pid == "tooltip" and name == "pointer"):
            (w, h), c_pt, top, side = FRAME[pid]
            c_px = max(60, 4 * c_pt)
            s = c_px / float(c_pt)
            run_t, run_s = w - 2 * c_px, h - 2 * c_px
            rep_t, rep_s = (top - 2 * c_pt) * s / run_t, (side - 2 * c_pt) * s / run_s
            ok = max(rep_t, rep_s) <= 1.10
            d.update(kind="hollow border", paint_px=[w, h], corner_px=c_px, edge_run_px=[run_t, run_s],
                     run_asked_at_6_px_per_pt=[int(round(1.1 * (top - 2 * c_pt) * 6)), int(round(1.1 * (side - 2 * c_pt) * 6))], px_per_pt=round(s, 1),
                     repeats=[round(rep_t, 1), round(rep_s, 1)],
                     plain_run="corners about %d px; plain top and bottom edges %d px long, plain side edges %d px long; the middle is key colour" % (c_px, run_t, run_s),
                     way=4, made=WAYTEXT[4], run_rule="G22 way 4: an edge is mirrored and repeated up to %.1f times (top and bottom) and %.1f times (sides) on the largest use" % (max(1.0, rep_t), max(1.0, rep_s)),
                     cutter_delivers="four corners that match and four straight plain edges: %d px (top, bottom) and %d px (sides)" % (run_t, run_s))
            assert not ok
        elif pid in VPLATE or pid in PLATE:
            up = pid in VPLATE
            uses, cf = VPLATE[pid][name] if up else PLATE[pid]
            lmax = VMAX if up else LMAX_OF.get(pid, LMAX)
            c = plate_calc(uses, cf, lmax)
            A, H0, Hmin = c["A"], c["H0"], c["Hmin"]
            field = FIELD_OF.get("%s:%s" % (pid, name), FIELD_OF.get(pid, "floor.iron"))
            extra, extra_text = EXTRA.get(pid, (0, ""))
            if c["cover"] >= 1.0:                                # the painted run holds the widest use
                way, H, L = 0, c["H"], c["L"]
            elif pid in WAY3:                                    # a track or band named in G22 (3): caps and a short run for the cross-section
                way, H = 3, r10(H0)
                L = r10up(2 * cf * H + max(360, 2 * H) + extra)
            elif c["cover"] >= 0.5:                              # G22 (1): the run covers half the widest use, with 10% to spare where a picture allows
                way = 1
                H = max(Hmin, min(r10(H0), int(lmax / (0.55 * A + 2 * cf))))
                L = min(lmax, r10up((0.55 * A + 2 * cf) * H))
            else:                                                # G22 (2): a face over 28 pt high: caps, rim lines and a short run
                way, H = 2, r10(H0)
                assert c["tall_pt"] > 28, pid
                L = r10up(2 * cf * H + 400)
            run, cap = int(L - 2 * cf * H - extra), int(cf * H)
            cover = run / (A * H)
            assert H >= c["dev"] and H >= 180 and L <= lmax, (pid, H, L)   # LR241 (1), LR238 (4)
            assert way != 1 or cover >= 0.5, (pid, cover)
            deliver = {0: "two end caps that match and a plain run of %d px" % run,
                       1: "two end caps that match and a plain run of %d px (%.2f of the widest use; half is needed)" % (run, cover),
                       2: "two end caps that match and %d px of plain run with its rim lines, from which code reads the rim lines and the tone of the face" % run,
                       3: "two end caps that match and %d px of plain run, from which code reads the cross-section" % run}[way] + extra_text
            d.update(kind="upright strip" if up else "plate", paint_px=[H, L] if up else [L, H],
                     run_asked_at_6_px_per_pt=c["asked"], run_ordered_px=run, px_per_pt=round(H / float(c["tall_pt"]), 1), run_over_widest_use=round(cover, 3),
                     plain_run=("plain run %d px, top to bottom; each end about %d px" if up else "plain run %d px; each end cap about %d px") % (run, cap),
                     way=way, made=WAYTEXT[way] % field if way in (2, 3) else WAYTEXT[way], cutter_delivers=deliver,
                     run_rule=c["verdict"] if way == 0 else "G22 way %d" % way)
            if way == 0 and c["cover"] < 1.0995:
                d["spare_percent"] = round((cover - 1) * 100, 1)      # the one figure every line uses (3.1)
                RUNS_SHORT_SPARE.append((pid, name, c["verdict"]))
        else:
            (w, h), dev = FIXED[pid][name]
            assert min(w, h) >= 180 and max(w, h) >= dev, (pid, name)   # LR238 (4), LR241
            d.update(kind="fixed", paint_px=[w, h], largest_use_px=dev, plain_run="none needed: scaled whole", run_rule="met: nothing stretches", way=0, made="scaled whole", cutter_delivers="the whole piece")
        pcs.append(d)
    p["pieces"] = pcs
    del p["old_px"]
    p["drawn_pt"] = dict(zip(["upright_phone", "sideways_phone", "ipad", "computer_px"], p.pop("sizes")))

# ---- version 3.2, after the pieces are worked out
for pc in PARTS["tab"]["pieces"]:                        # L15 (2): what the cutter delivers for the selected plate, and its test
    if pc["piece"] == "selected":
        TAB_12PT = int(round(12 * pc["paint_px"][1] / 52.0))          # 12 pt at 52 pt high, in px of the painted piece
        pc["cutter_delivers"] += "; no rivet or stud on it: inside the face, more than %d px from any edge of the %d x %d px piece (12 pt at 52 pt high), the plate is plain run only (PROPOSAL for the test, L15); its two ends are the cut corners of the unselected plate" % (TAB_12PT, pc["paint_px"][0], pc["paint_px"][1])
        TAB_PX = tuple(pc["paint_px"]) + (pc["run_ordered_px"],)
        assert int((pc["paint_px"][0] - pc["run_ordered_px"]) / 2) < TAB_12PT      # the run as ordered already starts nearer the end than 12 pt
bd = PARTS["badge"]; bu = PLATE["badge"][0]              # L2: the badge at Text size 150%, against what is painted
bbig = [(half_up(W * 1.5), half_up(h * 1.5)) for W, h in bu]
bc = plate_calc(bbig, PLATE["badge"][1], LMAX)           # what the script would ask if the 150% size set the paint size
for pc in bd["pieces"]:
    bH, bRun = pc["paint_px"][1], pc["run_ordered_px"]
    b_cover, b_pxpt = bRun / (bc["A"] * bH), bH / bc["tall_pt"]
    assert bH >= bc["dev"] and b_cover >= 1.0995, (pc["piece"], bH, bc["dev"], b_cover)     # the paint size and the run hold the largest use
bd["text_size"] = dict(grows_with_text_size=True, text_pt=[12, 15, 18], percent=[100, 125, 150],
    height_pt=dict(upright_phone=BADGE_H[0], sideways_phone=BADGE_H[1], ipad=BADGE_H[2], computer_px_used_for_the_check=BADGE_H[3]),
    largest_use_on_a_screen_px=bc["dev"], painted_height_px=bH, painted_over_largest_use=round(bH / float(bc["dev"]), 2),
    run_over_widest_use_at_150=round(b_cover, 3), px_per_pt_of_largest_drawn_size_at_100=bd["pieces"][0]["px_per_pt"], px_per_pt_of_largest_drawn_size_at_150=round(b_pxpt, 1),
    paint_size_6_px_per_pt_at_150_would_ask=[bc["L"], bc["H"]])
BADGE_LINE = ("At 150%% the badge is %d pt high on the phones (%d px at 3x), %d pt on the iPad (%d px at 2x) and %d px on the computer. The piece is painted %d px high: %.1f times its largest use on a screen, so it is never scaled up. "
              "The plate grows whole with its word, so its shape stays the same or gets shorter for its height; the widest use stays %.1f heights long and the painted run is %d px, %.2f heights: run over widest use %.3f, the 10%% spare kept. "
              "One figure falls: px per pt of the largest drawn size goes from %.1f at 100%% to %.1f at 150%%, under the `about 6` of LR238 (4). The script's own rule, run on the 150%% size, would ask %d x %d px (%.1f px per pt, the most one picture holds): a paint size change, so it is not made here (the lead's 2:05 AM mail) and is put to the lead in section 7"
              % (BADGE_H[0][2], 3 * BADGE_H[0][2], BADGE_H[2][2], 2 * BADGE_H[2][2], BADGE_H[3][2], bH, bH / float(bc["dev"]), bc["A"], bRun, bRun / float(bH), b_cover, bd["pieces"][0]["px_per_pt"], b_pxpt, bc["L"], bc["H"], bc["px_per_pt"]))
bd["size_label"] = ("Heights at the three Text sizes STATED L2 and the lead's 3:06 AM mail (20, 25, 30 pt on the phones; the iPad and the computer in proportion). Widths MEASURED by eye on UI58, plus or minus 20%. "
                    "The computer figures shown are the version 1 by-eye ones; the run check uses the larger 1.40 times the iPad's: " + ", ".join(str(v) for v in BADGE_H[3]) + " px. MEASURED by script: " + BADGE_LINE + ".")
ch32("`badge`: its word grows with Text size (12, 15, 18 pt) and the plate with it: 20, 25, 30 pt high on the phones at 100, 125, 150%; 24, 30, 36 pt on the iPad; the computer in proportion. Paint size unchanged (1340 x 180 px, run 1196 px, K30). " + BADGE_LINE + ".", "L2")

# LR239 (1): painted pairs only where ruled
PAIRS = {"tab", "chip", "toggle.track", "node", "pips", "section.strip", "badge"}
for pid, p in PARTS.items():
    n = sum(1 for s in p["states"] if s["how"] == "painted")
    assert (n > 1) == (pid in PAIRS), pid
    for s in p["states"]:
        # the locked map node is one of "the four map nodes" LR239 (1) names as painted (its shape differs); nothing else may be
        assert pid == "node" or not (s["how"] == "painted" and s["state"] in ("pressed", "disabled", "locked", "focused")), pid
ch("Checked by script: more than one painted state only on tab, chip, toggle track, the four map nodes, pips, section strips and badges; no painted pressed, disabled, locked or focused state anywhere, but for the locked map node, which is one of the four map nodes the ruling names as painted.", "LR239 (1), (2), (6)")
ch("Every plate, bar and strip now carries the plain run asked for in px, worked out by script from its widest use on any shape (6 px per pt, plus 10%); every hollow border carries the run of each straight edge. Where the run cannot fit one generator picture the part says so (section 8).", "LR238 (3), (4)")
ch("Every piece is now at least 180 px on its short side (divider, fills, thin tracks, notch, pointer, dash and scroll bar were under it).", "LR238 (4)")
ch("Computer sizes are 1.40 times the pt sizes at 1 px per pt; the script checks that no piece is asked smaller than its largest use on any shape.", "LR241 (1)")

# ---- the pictures: K numbers of version 1 are kept; a piece that no longer fits its picture moves to a new one after K28
V1 = {
 "K01": "panel.frame:frame", "K02": "divider:divider header.plate:plate header.bar:bar",
 "K03": "section.strip:iron section.strip:gold node.badge:badge path.dash:travelled ribbon.caption:ribbon",
 "K04": "floor.iron:floor", "K05": "floor.parchment:floor", "K06": "panel.parchment.frame:frame card.frame.default:frame",
 "K07": "card.frame.dark:frame card.frame.gold:frame", "K08": "slot:slot well.art:well plate.row:row", "K09": "plate.stat:plate ring.medallion:ring",
 "K10": "panel.crest:crest seal:seal bar.fill.red:fill",
 "K11": "tooltip:plate tooltip:pointer pill.dark:pill badge:iron badge:gold plaque.land:plaque",
 "K12": "plate.pointed:plate frame.ready:frame bubble.count:bubble", "K13": "button.gold:normal button.iron:normal",
 "K14": "button.small.iron:normal button.small.gold:normal button.iconbox:normal chip:unselected chip:selected",
 "K15": "tab:unselected tab:selected pips:square_filled pips:square_empty bar.groove.track:track timer.flourish:flourish pips:diamond_filled pips:diamond_empty pips:star_filled pips:star_empty pips:dot_filled pips:dot_empty",
 "K16": "bar.health.track:track bar.xp.track:track bar.fill.cyan:fill bar.boss.track:track bar.boss.notch:notch",
 "K17": "bar.boss.dread:band bar.boss.twin:divider bar.escape.track:track bar.fill.gold:fill",
 "K18": "knob.round:knob toggle.track:off toggle.track:on stepper.plate:plate field.text:field",
 "K19": "ribbon.red:ribbon banner.danger:banner", "K20": "card.frame.evolved:frame",
 "K21": "card.frame.cosmetic:frame_1 card.frame.cosmetic:frame_2", "K22": "card.frame.cosmetic:frame_3 card.frame.cosmetic:frame_4",
 "K23": "card.frame.cosmetic:frame_5 card.frame.cosmetic:frame_6", "K24": "node:cleared node:current node:open node:locked",
 "K26": "cap.round:cap cap.bumper:cap cap.trigger:cap cap.small:cap cap.stick:cap cap.dpad:cap key.square:cap",
 "K27": "scroll:track scroll:thumb key.wide:cap", "K28": "fill.goldleaf:field",
}
CANVASES = [(1536, 1024), (1672, 941), (1024, 1536)]
GAP = 48

def fits(items, cw, ch_):
    x, y, rowh = GAP, GAP, 0
    for w, h in sorted(items, key=lambda t: (-t[1], -t[0])):
        if w + 2 * GAP > cw or h + 2 * GAP > ch_:
            return False
        if x + w + GAP > cw:
            x, y, rowh = GAP, y + rowh + GAP, 0
        if y + h + GAP > ch_:
            return False
        x += w + GAP
        rowh = max(rowh, h)
    return True

def best_canvas(items):
    for c in CANVASES:
        if fits(items, *c):
            return c
    return None

PIECE = {"%s:%s" % (pid, pc["piece"]): (p, pc) for pid, p in PARTS.items() for pc in p["pieces"]}
V2 = {   # the pictures as version 2 reported them; version 3 starts from these so a number keeps its meaning
 "K01": "panel.frame:frame", "K02": "divider:divider header.plate:plate header.bar:bar",
 "K03": "section.strip:iron section.strip:gold node.badge:badge bar.boss.notch:notch timer.flourish:flourish",
 "K04": "floor.iron:floor", "K05": "floor.parchment:floor", "K06": "panel.parchment.frame:frame card.frame.default:frame",
 "K07": "card.frame.dark:frame card.frame.gold:frame", "K08": "slot:slot well.art:well bar.boss.track:track",
 "K09": "plate.stat:plate chip:unselected chip:selected", "K10": "panel.crest:crest seal:seal",
 "K11": "tooltip:plate tooltip:pointer pill.dark:pill pips:diamond_filled pips:diamond_empty pips:star_filled pips:star_empty pips:dot_filled pips:dot_empty path.dash:travelled",
 "K12": "plate.pointed:plate frame.ready:frame bubble.count:bubble key.wide:cap", "K13": "button.gold:normal button.iron:normal",
 "K14": "button.small.iron:normal button.small.gold:normal button.iconbox:normal field.text:field",
 "K15": "tab:unselected tab:selected pips:square_filled pips:square_empty",
 "K16": "bar.health.track:track bar.xp.track:track bar.fill.cyan:fill",
 "K17": "bar.boss.dread:band bar.boss.twin:divider bar.escape.track:track plate.row:row",
 "K18": "knob.round:knob toggle.track:off toggle.track:on stepper.plate:plate ribbon.caption:ribbon",
 "K19": "ribbon.red:ribbon banner.danger:banner bar.fill.red:fill", "K20": "card.frame.evolved:frame",
 "K21": "card.frame.cosmetic:frame_1 card.frame.cosmetic:frame_2", "K22": "card.frame.cosmetic:frame_3 card.frame.cosmetic:frame_4",
 "K23": "card.frame.cosmetic:frame_5 card.frame.cosmetic:frame_6", "K24": "node:cleared node:current node:open node:locked",
 "K26": "cap.round:cap cap.bumper:cap cap.trigger:cap cap.small:cap cap.stick:cap cap.dpad:cap key.square:cap",
 "K27": "scroll:track scroll:thumb", "K28": "fill.goldleaf:field",
 "K29": "bar.fill.gold:fill bar.groove.track:track plaque.land:plaque", "K30": "badge:iron badge:gold", "K31": "ring.medallion:ring",
}
V2_PILOT_PX = {"K01": ["1440x928"], "K04": ["1536x1024"], "K05": ["1536x1024"], "K13": ["1576x185", "1576x180"], "K15": ["1440x294", "1440x294", "180x180", "180x180"]}
V2_PX = {"panel.frame:frame":[1440,928],"floor.iron:floor":[1536,1024],"floor.parchment:floor":[1536,1024],"panel.parchment.frame:frame":[720,720],"panel.crest:crest":[1400,380],"seal:seal":[320,320],"divider:divider":[1576,180],"header.plate:plate":[1576,180],"header.bar:bar":[1576,180],"section.strip:iron":[1576,180],"section.strip:gold":[1576,180],"tooltip:plate":[760,320],"tooltip:pointer":[200,180],"button.gold:normal":[1576,185],"button.iron:normal":[1576,180],"button.small.iron:normal":[1440,240],"button.small.gold:normal":[1440,240],"button.iconbox:normal":[290,290],"tab:unselected":[1440,294],"tab:selected":[1440,294],"chip:unselected":[1260,220],"chip:selected":[1260,220],"bar.health.track:track":[1576,180],"bar.fill.red:fill":[1576,180],"bar.xp.track:track":[1576,180],"bar.fill.cyan:fill":[1576,180],"bar.boss.track:track":[1576,180],"bar.boss.notch:notch":[180,340],"bar.boss.dread:band":[1576,180],"bar.boss.twin:divider":[230,290],"bar.escape.track:track":[1576,180],"bar.fill.gold:fill":[1576,180],"bar.groove.track:track":[1576,180],"timer.flourish:flourish":[340,200],"pips:diamond_filled":[180,180],"pips:diamond_empty":[180,180],"pips:star_filled":[180,180],"pips:star_empty":[180,180],"pips:dot_filled":[180,180],"pips:dot_empty":[180,180],"pips:square_filled":[180,180],"pips:square_empty":[180,180],"knob.round:knob":[180,180],"toggle.track:off":[390,204],"toggle.track:on":[390,204],"stepper.plate:plate":[1576,236],"scroll:track":[180,1440],"scroll:thumb":[180,1440],"field.text:field":[900,320],"pill.dark:pill":[1130,190],"badge:iron":[1340,180],"badge:gold":[1340,180],"ribbon.red:ribbon":[1576,180],"plate.pointed:plate":[1576,180],"ribbon.caption:ribbon":[1300,300],"banner.danger:banner":[1576,192],"plaque.land:plaque":[1576,268],"frame.ready:frame":[400,400],"bubble.count:bubble":[230,230],"card.frame.default:frame":[720,720],"card.frame.dark:frame":[720,720],"card.frame.gold:frame":[720,720],"card.frame.evolved:frame":[720,720],"card.frame.cosmetic:frame_1":[720,720],"card.frame.cosmetic:frame_2":[720,720],"card.frame.cosmetic:frame_3":[720,720],"card.frame.cosmetic:frame_4":[720,720],"card.frame.cosmetic:frame_5":[720,720],"card.frame.cosmetic:frame_6":[720,720],"slot:slot":[400,400],"well.art:well":[580,580],"plate.row:row":[1200,340],"plate.stat:plate":[1576,180],"ring.medallion:ring":[900,900],"node:cleared":[340,340],"node:current":[340,340],"node:open":[340,340],"node:locked":[340,340],"node.badge:badge":[230,230],"path.dash:travelled":[240,180],"cap.round:cap":[300,300],"cap.bumper:cap":[440,250],"cap.trigger:cap":[320,380],"cap.small:cap":[320,220],"cap.stick:cap":[320,320],"cap.dpad:cap":[320,320],"key.square:cap":[300,300],"key.wide:cap":[720,190],"fill.goldleaf:field":[1536,1024]}   # paint sizes as version 2 ordered them
GONE = ("bar.fill.red:fill", "bar.fill.cyan:fill", "bar.fill.gold:fill")
assert set(PIECE) | set(GONE) == set(" ".join(V2.values()).split())
MAX_PIECES, MAX_FILLED = 10, 0.70       # a picture with more comes back small or uneven (PROPOSAL)

def sizes(names):
    return [tuple(PIECE[n][1]["paint_px"]) for n in names]

def area(names):
    return sum(w_ * h_ for w_, h_ in sizes(names))

def groups(names):                      # the pieces of one part stay in one picture, so a pair is painted side by side
    g = collections.OrderedDict()
    for n in names:
        g.setdefault(n.split(":")[0] + ("#square" if ":square" in n else ""), []).append(n)
    return list(g.values())

def room(names):                        # the canvas that holds these pieces, or None
    c = best_canvas(sizes(names))
    if c and len(names) <= MAX_PIECES and area(names) <= MAX_FILLED * c[0] * c[1]:
        return c
    return None

SHEETS, overflow, FREED = [], [], ["K25"]
for k in sorted(V2):
    names = [n for n in V2[k].split() if n not in GONE]
    key = PIECE[names[0]][0]["key_colour"]
    if key == EDGE:
        SHEETS.append(dict(sheet=k, key_colour=key, names=names)); continue
    g = groups(names)
    while not best_canvas(sizes(sum(g, []))):
        overflow.append(g.pop())
    SHEETS.append(dict(sheet=k, key_colour=key, names=sum(g, [])))
for k, px in V2_PILOT_PX.items():      # the pilot went out on version 2: these five must not change
    sh = [x for x in SHEETS if x["sheet"] == k][0]
    assert sh["names"] == V2[k].split() and ["%dx%d" % t for t in sizes(sh["names"])] == px, k

def open_sheets(key, but=None):
    return [t for t in SHEETS if t is not but and t["key_colour"] == key and t["sheet"] not in PILOT and t["sheet"] not in FREED]

def try_empty(sh):                      # move every part of one picture into others with room; all or nothing
    others = open_sheets(sh["key_colour"], sh)
    trial = {t["sheet"]: list(t["names"]) for t in others}
    for grp in groups(sh["names"]):
        for t in sorted(others, key=lambda t: -area(trial[t["sheet"]])):
            if room(trial[t["sheet"]] + grp):
                trial[t["sheet"]] += grp; break
        else:
            return False
    for t in others:
        t["names"] = trial[t["sheet"]]
    sh["names"] = []; FREED.append(sh["sheet"])
    return True

nextk = 32
for grp in overflow:                    # a part that no longer fits its old picture: the fullest picture with room, else a new number
    key = PIECE[grp[0]][0]["key_colour"]
    for t in sorted(open_sheets(key), key=lambda t: -area(t["names"])):
        if room(t["names"] + grp):
            t["names"] += grp; break
    else:
        SHEETS.append(dict(sheet="K%02d" % nextk, key_colour=key, names=list(grp))); nextk += 1
again = True
while again:                            # thinnest picture first; stop when no picture can be emptied
    again = False
    for sh in sorted([t for t in SHEETS if t["key_colour"] != EDGE and t["sheet"] not in PILOT and t["sheet"] not in FREED], key=lambda t: area(t["names"])):
        if try_empty(sh):
            again = True; break
SHEETS = [t for t in SHEETS if t["names"]]
MOVED = collections.OrderedDict()
for s in SHEETS:
    s["canvas"] = [1536, 1024] if s["key_colour"] == EDGE else list(best_canvas(sizes(s["names"])))
    for n in s["names"]:
        PIECE[n][1]["picture"] = s["sheet"]
        was = [k for k, v in V2.items() if n in v.split()][0]
        if was != s["sheet"]:
            MOVED.setdefault((was, s["sheet"]), []).append(n)
    s["filled"] = round(area(s["names"]) / float(s["canvas"][0] * s["canvas"][1]), 2)
assert sum(len(t["names"]) for t in SHEETS) == len(PIECE)
RESIZED = [(n, V2_PX[n], PIECE[n][1]["paint_px"]) for n in sorted(PIECE) if V2_PX[n] != PIECE[n][1]["paint_px"]]
NWAY = lambda k: sum(1 for p_, pc_ in PIECE.values() if pc_["way"] == k)
ch3("Every painted piece now says how its centre is made and what the cutter must deliver (section 8, a table; `way`, `made` and `cutter_delivers` in `kit_parts.json`). Own run, fixed or cropped floor: %d pieces. Way 1 (mirrored once at the centre): %d. Way 2 (face cropped from the field): %d. Way 3 (laid from the cross-section): %d. Way 4 (hollow borders): %d. No piece is left `not met` (version 2 had 34)." % tuple(NWAY(k) for k in range(5)), "G22")
for n, a_, b_ in RESIZED:
    pc_ = PIECE[n][1]
    ch3("`%s`: paint size %d x %d to %d x %d px (way %d; %.1f px per pt; plain run %d px)." % (n, a_[0], a_[1], b_[0], b_[1], pc_["way"], pc_["px_per_pt"], pc_["run_ordered_px"]), "G22 (%d)" % pc_["way"])
for (was, now), ns in MOVED.items():
    ch3("Moved from %s to %s: %s." % (was, now, ", ".join("`%s`" % n for n in ns)), "RULINGS-3, task 2 (pack again where it saves pictures)")
ch3("Numbers freed and left empty: %s. No number was given a new meaning. K01, K04, K05, K13 and K15 are as version 2 sent them (checked by script: same pieces, same paint sizes)." % ", ".join(sorted(FREED)), "RULINGS-3, task 2")

# ---- icons (LR238 (7), LR242)
ICONS = [
 dict(cls="Evolved weapons", count=18, label="STATED SHEETS-PLAN WE-EV6 to WE-EV10", source="Round 4 `WE-EV6` to `WE-EV10`: 18 cut-outs, 1254 x 1254, clear background (MEASURED on WE-EV6-1)", order="none: the Round 4 cut-outs stand (LR238 (7))", new_pictures=0),
 dict(cls="Fused weapons", count=6, label="STATED WE-FU3, WE-FU4", source="Round 4 `WE-FU3`, `WE-FU4`: 6 cut-outs, clear background (MEASURED on WE-FU3-1)", order="none: the Round 4 cut-outs stand (LR238 (7))", new_pictures=0),
 dict(cls="Base weapons", count=18, label="STATED WE1 to WE5 (4, 4, 4, 3, 3); 18 `card.weapon` keys (MEASURED)", source="the passed Round 3 sheets `WE1 Icons` to `WE5 Icons` (five sheets, 1672 x 941, several icons on one backing; not opened by me)", order="cut from the five passed sheets first. Only an icon whose cut fails the fringe test is painted again, as an edit with the passed sheet handed in, so the passed look does not drift (LR238 (7))", new_pictures=0),
 dict(cls="Relics", count=12, label="STATED PA1, PA2; 12 `card.relic` keys (MEASURED)", source="the passed Round 3 sheets `PA1`, `PA2` (six on a sheet; not opened by me)", order="cut from the two passed sheets first; a failed cut is painted again as an edit with the passed sheet handed in (LR238 (7))", new_pictures=0),
 dict(cls="Mutation elements", count=6, label="STATED six elements", small=True, names="Steel, Fire, Frost, Storm, Holy, Blight".split(", "), source="none (seen only inside Stable UI76-1_m1). The 18 stage pictures are the horse pictures of Round 4 `MU5` to `MU7`, placed in an art well as they are."),
 dict(cls="Currency", count=2, label="MEASURED (gold is the one currency seen)", small=True, names=["coin", "coin stack"], source="none (the pilot cut a coin by brightness, rough)"),
 dict(cls="Stats", count=17, label="10 upgrades and 3 singles STATED (SCREENS-menus); the names of the 10 are read from the Upgrades table; hourglass, skull and level star MEASURED on UI62-1; hits taken, Critical chance and Chest luck STATED G5 (SCREENS-run lines 731, 733)", small=True,
      names=["upgrade 1 to 10 (ten icons, names from the Upgrades table)", "Revive", "hourglass (time)", "skull (kills)", "level star", "hits taken (a dented shield)", "Critical chance", "Chest luck"],
      source="none (seen only inside UI72 and UI62). Extra Reroll and Chest redraw are not drawn here: each is the one drawing of the `reroll` and `redraw` button icons (G5)"),
 dict(cls="Status marks", count=5, label="STATED G1 (GAME-PLAN-systems lines 172 to 181, 555)", small=True,
      names=["Bleed (a falling drop)", "Burn (a flame)", "Chill (a snowflake)", "Shock (a spark)", "Rot (a cracked spore)"],
      source="none (STATED GAME-PLAN-systems line 181: no status icon is drawn on any sheet so far). Each in its element's hue and bold enough for the small size over a foe; not the element icon made small. Told apart by shape. No icon for Smite or Freeze (G2)"),
 dict(cls="Roast Haunch (the healing pickup and the Heal card's picture)", count=1, label="STATED G21, G6", own=True, names=["Roast Haunch"],
      source="none. The PA4 heart vial is withdrawn (G21; MEASURED by the lead: 4.69% of its pixels within dE76 20 of the danger colours).",
      order="one new drawing, alone on its own picture (PROPOSAL; G21 allows alone or a picture of fewer cells): warm brown meat on a bone, no red. It is drawn at pickup paint size, in a cell at least 512 px (MEASURED: the vial cut from PA4 is 283 x 375 px, so the haunch is no smaller than a passed pickup), in the view and style of the passed pickup sheet PA4, which is handed in as the look picture (PROPOSAL). This one drawing is the pickup's reference on the field and the Heal card's picture. It is not one of twelve on an icon picture."),
 dict(cls="Button icons", count=20, label="PROPOSAL list from the pictures opened; left arrow, X, gear, pause and info STATED LR242. A worded button in a menu carries no icon; in a run the six repeated choice tools (Skip, Reroll, Hold, Banish, Redraw, Retry) carry their icon before the word (G17 as amended by I2)", small=True,
      names=["left arrow (Back)", "X (Close)", "gear", "pause mark", "info mark", "resume", "restart", "quit door", "stats", "reroll (also the Extra Reroll stat)", "hold", "banish", "skip", "redraw (also the Chest redraw stat)", "refund", "turn left", "turn right", "step left", "step right (also the mark at the end of a row that opens)", "retry"],
      source="none (the pilot cut gear, restart, door, play and pause, rough)"),
 dict(cls="Marks", count=15, label="PROPOSAL list; padlock STATED LR239 (2), LR243 (1); chest mark and controller lost STATED G3 and the run gap list (SCREENS-run lines 1238, 1103)", small=True,
      names=["padlock", "tick", "cross", "warning", "plus", "arrow", "lord crown", "boss skull", "found mark", "chain link", "guide arrow", "gate", "star", "chest mark (a small closed chest)", "controller lost (a whole controller with a slash)"], source="none"),
 dict(cls="Menu icons", count=12, label="PROPOSAL; group names STATED GAME-PLAN-settings. Used on a tab only where word and icon both fit (LR244 (2)). Outfitter in place of the Loadout door: G11", small=True,
      names=["Sound", "Display", "Danger Marks", "Controls", "Gameplay", "Save", "Level select", "Upgrades", "Store", "Stable", "Codex", "Outfitter (an armour stand)"], source="none (seen only inside UI69-2 and UI68-3)"),
 dict(cls="Input icons", count=6, label="PROPOSAL; need STATED SCREENS-run Screen 15 (the active input icon)", small=True,
      names=["mouse", "mouse held", "finger press", "WASD cluster", "arrow cluster", "left stick"], source="none"),
 dict(cls="Achievement medals", count=9, label="MEASURED (0 of 9 on UI79-1_m1)", medal=True, source="none (seen only inside UI79-1_m1)"),
]
for i in ICONS:
    if "names" in i:
        n = sum(10 if nm.startswith("upgrade 1 to 10") else 1 for nm in i["names"])
        assert n == i["count"], (i["cls"], n, i["count"])
SMALL = sum(i["count"] for i in ICONS if i.get("small"))
MEDALS = sum(i["count"] for i in ICONS if i.get("medal"))
OWN = sum(i["count"] for i in ICONS if i.get("own"))
ICON_PICS = int(math.ceil(SMALL / 12.0)) + int(math.ceil(MEDALS / 6.0)) + OWN
ch3("The Roast Haunch leaves the small icons and gets its own picture: one drawing, cell at least 512 px, warm brown meat on a bone, no red; it is the pickup's reference and the Heal card's picture. Small icons 84 to %d; icon pictures 9 to %d (%d of twelve, %d of medals, 1 for the haunch). The PA4 vial is withdrawn." % (SMALL, ICON_PICS, int(math.ceil(SMALL / 12.0)), int(math.ceil(MEDALS / 6.0))), "G21")
for need in ("skip", "reroll", "hold", "banish", "redraw", "retry"):          # I2: the run's six tools each have an icon
    assert any(any(nm.split(" (")[0] == need for nm in i.get("names", [])) for i in ICONS), need
for need in ("left arrow (Back)", "X (Close)", "padlock", "gear", "pause mark", "info mark", "retry", "warning"):
    assert any(need in i.get("names", []) for i in ICONS), need
ch("Icons: base weapons (18) and relics (12) are cut from the passed Round 3 sheets first; only a failed cut is painted again, as an edit with the passed sheet handed in. Icon pictures fall from 14 to %d (%d small icons, twelve to a picture, and %d medals, six to a picture)." % (ICON_PICS, SMALL, MEDALS), "LR238 (7)")
ch("Eleven small icons added: Bleed, Burn, Chill, Shock, Rot, controller lost, chest mark, hits taken, Critical chance, Chest luck, and the Roast Haunch (PA4 holds a vial, not a haunch, so it is drawn).", "G1, G3, G5, G6")
ch("Seven small icons dropped: export, import, delete, reset, credits, abandon, question. `retry` stays.", "G16, G17")
ch("Extra Reroll and Chest redraw are no longer separate drawings: each is the one drawing of the `reroll` and `redraw` button icons.", "G5")
ch("Menu icons: the `Loadout` door icon is swapped for an `Outfitter` icon (an armour stand). Menu icons stay at 12.", "G11")
ch("Small icons now number %d (were 82), on %d pictures of twelve (were 7). Not added: an expand icon (G12), a shrine mark (G4), a Smite or Freeze icon (G2)." % (SMALL, int(math.ceil(SMALL / 12.0))), "G1 to G17, counted by script")
ch("Small icons: checked by script that the list holds a left arrow, an X, a padlock, a gear, a pause mark and an info mark. All six were there; `back arrow` and `close` are renamed `left arrow (Back)` and `X (Close)`. None had to be added.", "LR242; the lead's order update, item 7")

CODE_STATES = collections.OrderedDict([
 ("pressed", "the piece moved down 1 pt and darkened 12%, its glow off (LR239 (2)). How a press feels is a build check (LR239 (6))."),
 ("disabled", "the piece with its colour taken down and darkened; its label still at least 3 to 1 against the plate (LR239 (2))."),
 ("locked", "disabled plus the padlock icon; it can still be selected (LR239 (2), LR243 (1))."),
 ("focused", "a gold line 3 pt wide with a dark line 1 pt wide outside it, drawn 3 pt outside the metal edge (LR239 (3))."),
 ("selected glow", "a soft gold glow round the piece, from the piece's own outline; a selected tab is also gold-faced and its label darkens (LR239 (5))."),
 ("dim layer", "black at 60% with a blur of 3 pt behind a panel; the blur's cost on a phone is a build check (LR239 (4))."),
])
summary = dict(parts=len(PARTS), states=sum(len(p["states"]) for p in PARTS.values()),
               states_painted=sum(1 for p in PARTS.values() for s in p["states"] if s["how"] == "painted"),
               painted_pieces=len(PIECE), kit_pictures=len(SHEETS), icon_pictures=ICON_PICS, small_icons=SMALL, medals=MEDALS,
               icons_cut_from_passed_sheets=30, icons_standing_cut_outs=24,
               pickup_reference_drawings=OWN, freed_picture_numbers=sorted(FREED),
               pieces_by_way={("own run, fixed or floor" if k == 0 else "G22 way %d" % k): sum(1 for p_, pc_ in PIECE.values() if pc_["way"] == k) for k in range(5)},
               pieces_left_not_met=0, pieces_whose_run_has_under_10_percent_spare=len(RUNS_SHORT_SPARE))
summary["states_by_code"] = summary["states"] - summary["states_painted"]
summary["generator_pictures"] = summary["kit_pictures"] + summary["icon_pictures"]
out = dict(
    note="Kit parts order, version 3.2 (since 3.1: final ruling numbers as labels; L2, L15, L16 (b) of RULINGS-5.md Part 6; no picture, K number, paint size or piece name changed): in line with the lead's rulings LR238 to LR246, G1 to G20, G21, G22, and F12, I2, I3, I11. Drawn sizes in pt (computer in px at 1 px per pt, 1.40 times the pt sizes). Paint sizes in px. KIT-PARTS.md is written from this file.",
    shapes=dict(upright_phone="393 x 852 pt at 3x; design box x 16 to 377, y 60 to 818", sideways_phone="852 x 393 pt at 3x; design box x 59 to 793, y 12 to 369",
                ipad="1024 x 768 pt at 2x; design box x 10 to 1014, y 32 to 743", computer="1920 x 1080 px at 1 px per pt; every LR223 and LR240 number times 1.40"),
    key_colours=dict(default="magenta #FF00FF for iron, gold, parchment and cyan pieces", red_pieces="green #00FF00 for red, crimson and orange-red pieces",
                     floors="none: painted edge to edge", other="the reference chat may use another flat colour where its own cut tool is proved on it, and says so in the record"),
    states_made_by_code=CODE_STATES, summary=summary,
    pictures=[dict(picture=s["sheet"], key_colour=s["key_colour"], canvas_px=s["canvas"], filled=s["filled"],
                   pieces=["%s %dx%d" % (n, PIECE[n][1]["paint_px"][0], PIECE[n][1]["paint_px"][1]) for n in s["names"]]) for s in sorted(SHEETS, key=lambda s: s["sheet"])],
    icons=[{k: v for k, v in i.items() if k not in ("small", "medal", "own")} for i in ICONS],
    runs_with_short_spare=[dict(part=a, piece=b, what=c) for a, b, c in RUNS_SHORT_SPARE],
    parts=list(PARTS.values()))
json.dump(out, open(os.path.join(HERE, "kit_parts.json"), "w"), indent=1)

# ======================= things built from parts or made by code (section 1b) =======================
BUILT = [
 ("Slider", "`bar.groove.track` + the gold fill by code + `knob.round`", "8 slider rows (STATED GAME-PLAN-settings). Groove 8 high, knob 28; the touch rectangle is the groove's length by 48 high (LR240 (2)). The value is text by code."),
 ("Toggle", "`toggle.track` (off, on) + `knob.round`", "10 on-off rows (STATED). 60 x 32, iPad 64 x 34. The knob moves and the word On or Off sits beside the pill; the whole row is the touch rectangle (LR240 (1), LR239 (5))."),
 ("Stepper", "`stepper.plate` + the `step left` and `step right` icons", "12 choice rows (STATED). Each arrow has a 48 x 48 touch rectangle. An arrow at the end of the range is disabled by code (LR240 (3))."),
 ("Back", "`button.iconbox` + the `left arrow` icon", "At the left end of the header bar of every view that replaces the whole screen. 48 x 48 pt, 67 x 67 px on the computer. No word (LR242 (1))."),
 ("Close", "`button.iconbox` + the `X` icon", "At the top right of every panel that asks no question. Drawn 40 x 40, touch 48 x 48 (LR242 (2), LR240 (5)). A prompt has two worded buttons and no arrow or X (LR242 (3))."),
 ("Confirm prompt", "`panel.frame` + `floor.iron` + two worded buttons", "Main: `button.gold`. Second: `button.iron`. Delete save step two: `button.danger`. End the run and Restart: `button.warn`. The dim layer behind is by code."),
 ("Lock tip", "`tooltip` (plate and pointer) + the `padlock` icon", "Only where the screen has no detail area: lands on the World map, levels on the Land view, rows of the Main menu. The pointer faces the locked thing. No dim, no button (LR243 (3))."),
 ("Settings group picker", "`tab` (unselected, selected)", "Three by two on the upright phone, one row of six on the sideways phone, a rail on the iPad and the computer. The label is always a word (LR244 (2), (3)). The selected plate has no rivets; the label stands 16 pt or more from the plate's left and right edges in both states; selecting never changes a tab's width or moves its label; a row that cannot give that becomes a grid of fewer columns with equal cells (L15)."),
 ("Level-up tools and chest tools", "`button.iron` + an icon + `bubble.count`", "Reroll, Hold, Banish, Skip; Redraw, Skip. 52 high, two by two on the upright phone. Used up is the disabled look by code (LR240 (9)). The icon sits before the word; Retry carries its icon the same way (I2)."),
 ("Storage banner and the extra-tab notice", "`plate.row` + the `warning` icon + two `button.small.iron`", "Retry save and Export code; Take over. The words sit above the buttons on the upright phone. It stays up; it is not a passing notice (G9)."),
 ("Passing notice", "`ribbon.caption`", "Teaching captions, the found-weapon banner, Level clear, `{boss} got away.`. The plan has no toast."),
 ("Level badge", "`seal` + `pill.dark`", "The number is text by code."),
 ("Gold pill, kill pill, counters, the key legend's backing", "`pill.dark` + an icon", "G13 for the key legend."),
 ("NEW badge", "`badge` (gold)", "G20."),
 ("Element tag", "`badge` (iron) + an element icon", "Six elements."),
 ("Dye swatch on an Achievements row", "`node.badge` as the rim + a round crop of the dye's own picture", "By code (G13)."),
 ("Bottom dock (upright Store, upright Loadout)", "`header.bar` turned upside down over `floor.iron`", "By code (G13)."),
 ("Mark at the end of a row that opens", "the `step right` icon", "Turned a quarter by code where the row opens downward (G13)."),
 ("Empty key slot in Remap keys", "`key.square` or `key.wide`, dimmed, with a dash", "By code (G13)."),
 ("Empty slot on the Resume card", "`slot` at low opacity", "The same as the Pause tray (G14)."),
 ("Codex entry portrait frame", "`card.frame.dark`", "G13."),
 ("Dark shapes of things not yet met", "the thing's own art darkened; on a level seal `node.badge` + the weapon's icon darkened", "By code (G13). No question mark is ordered (G16)."),
 ("Chest panel", "`header.plate` + `card.frame.dark` tiles + `plate.pointed` + buttons + `pill.dark`", "The chest, its light and its coins stay painted art and effects."),
 ("Evolution panel", "`header.plate` + `card.frame.evolved` + `panel.parchment.frame` + `button.gold`", "The swirl stays an effect."),
 ("Store card", "`card.frame.dark` + `well.art` or `ring.medallion` + `badge`", "Owned, price, locked: words and icons by code."),
 ("Supplies cards", "the card frame + the Roast Haunch drawing (Heal) or the `coin stack` icon (Gold)", "G6, G21. The haunch is the one drawing that is also the pickup's reference (section 3)."),
 ("Best-lord bar", "`bar.boss.track` + the red fill by code + `bar.boss.notch`", "Level detail."),
 ("Timer", "text by code, plus `timer.flourish` on the computer", "The one timed bar is the Runner escape bar."),
]
BYCODE = [
 ("The three bar fills: red (health, boss, best-lord), cyan (experience), gold (escape, progress, sliders)", "Not painted (G22 (5)). Each is a ramp from top to bottom with a gloss line in the top third; code reads the colours from the passed kit sheet `UI17-1`. The look does not depend on the fill's length. The colour values are UNKNOWN here: I did not read them from the sheet."),
 ("Centres too long for one picture", "Made one of four ways from the painted piece (G22 (1) to (4)); section 8 says which, piece by piece. No grained surface is stretched (LR238 (3))."),
 ("Pressed", CODE_STATES["pressed"]),
 ("Disabled", CODE_STATES["disabled"]),
 ("Locked", CODE_STATES["locked"] + " Its lock line shows in the detail area where the screen has one, else in the `tooltip` (LR243 (2), (3))."),
 ("Focus ring", CODE_STATES["focused"] + " At least 3 to 1 against what is behind it: [WCAG 1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)."),
 ("Selected glow", CODE_STATES["selected glow"]),
 ("Dim layer", CODE_STATES["dim layer"]),
 ("No state by colour alone", "A toggle moves its knob and sets On or Off beside the pill; a selected tab is gold-faced and its label darkens; a locked thing carries the padlock (LR239 (5); [WCAG 1.4.1](https://www.w3.org/WAI/WCAG21/Understanding/use-of-color))."),
 ("`button.danger` (Delete save, step two only)", "The `button.iron` piece with its face recoloured inside its mask, the painted light and shade kept; the mean of the face within CIE76 dE 2 of `#CC2C16`; white label. Never in a run (G8 as amended by I3; LR301)."),
 ("`button.warn` (End the run, Restart)", "The `button.iron` piece with its face tinted inside its mask to a muted crimson-iron; the mean of the face within CIE76 dE 6 of `#5D2B28`, the painted light and shade kept; cream label at 4.5 to 1 or more; `Cancel` or `Keep riding` focused by default (G7)."),
 ("Touch steering ring", "A pale cream line 3 pt wide at about 65% with a dark line 1 pt wide outside it at about 35%; the inside black at 10%. Diameters 116, 145 and 174 pt. No red, no gold (LR245)."),
 ("Touch steering knob", "A dark iron disc at about 75% with a pale cream rim 2 pt wide; 40% of the ring: 46, 58 and 70 pt (LR245)."),
 ("Every word and number", "Set by code in the typeface, the big gold words too (LEVEL UP, TREASURE, EVOLUTION, VICTORY, DEFEAT, PAUSED), with the three-layer gold treatment; `fill.goldleaf` (K28) is tried once as the letter fill (LR246)."),
 ("A panel's darker edge and a sunk well", "An inner shadow by code over the cropped floor (LR238 (2))."),
 ("Road ahead on the map", "The travelled `path.dash` with its colour taken down and darkened."),
 ("Edge-marker backing", "One small solid neutral backing for every edge marker, by code. On it: the `guide arrow` and the `chest mark` (G3; STATED GAME-PLAN-settings line 133). No shrine mark (G4)."),
 ("Bestiary footer rules", "A gold line 1 pt wide by code (G13)."),
 ("Bestiary land row", "One row of `chip`; where nine do not fit it scrolls sideways with the cut chip showing at the edge (G19). Layout, no new part."),
 ("Guarded hatch on the boss bar; paused escape bar stripes", "Slanted stripes by code, clipped to the fill."),
 ("Lagging health, low-health pulse, experience gain flash", "Tints of the fills, by code."),
 ("Mount health bar under the mount", "About 3 pt high: a red rectangle with a dark edge."),
 ("Red edge on a boss warning", "A red edge fade by code."),
]
RETIRED = [
 ("Painted pressed, disabled, locked or focused plates", "by code from the one painted piece", "LR239 (2), (6)"),
 ("Worded Back plate (arrow and BACK)", "`button.iconbox` + left arrow", "LR242 (1)"),
 ("Centred lock panel with a large padlock (UI80-3_m4)", "the detail area, else the `tooltip`", "LR243 (4)"),
 ("Hanging lock plaque on chains", "the `tooltip`", "LR243 (4)"),
 ("Square Settings tiles on the iPad", "`tab`", "LR244 (3)"),
 ("Checkbox", "the toggle; the `tick` icon marks cleared and owned", "the plan has no checkbox (0 uses, MEASURED)"),
 ("Toast", "`ribbon.caption`", "the plan has no toast (0 uses, MEASURED)"),
 ("Painted words (LEVEL UP, TREASURE and the rest)", "the typeface by code", "LR246 (1)"),
 ("Painted touch ring and knob (picture K25)", "by code", "LR245, G15"),
 ("Painted orange-red Delete plate", "`button.danger` by code", "G8, LR301"),
 ("Arrow caps on a scroll bar (Store picture)", "one bar with no caps", "LR240 (8)"),
]
out["built_from_parts"] = [dict(thing=a, built_from=b, note=c) for a, b, c in BUILT]
out["made_by_code"] = [dict(thing=a, how=b) for a, b in BYCODE]
out["retired_looks"] = [dict(look=a, served_by=b, ruling=c) for a, b, c in RETIRED]
out["pilot_pictures"] = PILOT
HOW = {"plate": "scaled whole to its height; the end caps keep their shape; nothing is stretched",
       "upright strip": "scaled whole to its width; the ends keep their shape; nothing is stretched",
       "hollow border": "hollow border: the corners keep their shape; the floor is cropped in behind",
       "fixed": "fixed piece, scaled whole", "floor": "cropped by code, never stretched or tiled"}
for p in PARTS.values():
    kinds = []
    for pc in p["pieces"]:
        if pc["kind"] not in kinds:
            kinds.append(pc["kind"])
    mades = []
    for pc in p["pieces"]:
        if pc["kind"] in ("plate", "upright strip", "hollow border") and pc["made"] not in mades:
            mades.append(pc["made"])
    p["how_cut"] = "; ".join(HOW[k] for k in kinds) + (". " + "; ".join(m[0].upper() + m[1:] for m in mades) if mades else "")
    del p["stretch"]
json.dump(out, open(os.path.join(HERE, "kit_parts.json"), "w"), indent=1)
# ---- 3.2 against 3.1: same pictures, K numbers, canvases, piece names, paint sizes, ways, runs, counts and icons; every other difference is found here and listed in CHANGES.md
V31F, V31M, V31C = [os.path.join(HERE, n_) for n_ in ("kit_parts_v31.json", "KIT-PARTS_v31.md", "CHANGES_v31.md")]     # 3.1 as it was sent, working labels and all
SRC_SWAPS = 262                        # MEASURED once, 3:10 AM Mountain Time, Nov 30: working labels swapped in this script's own lines
def walk(a, b, path, found):
    """Every field that differs between two trees of the data. Lists of named things are matched by name."""
    if isinstance(a, dict) and isinstance(b, dict):
        for k_ in list(a) + [k_ for k_ in b if k_ not in a]:
            if k_ not in a: found.append((path + [k_], None, b[k_]))
            elif k_ not in b: found.append((path + [k_], a[k_], None))
            else: walk(a[k_], b[k_], path + [k_], found)
    elif isinstance(a, list) and isinstance(b, list) and a and b and all(isinstance(x_, dict) for x_ in a + b):
        key = next((k_ for k_ in ("id", "piece", "picture", "thing", "state", "cls") if all(k_ in x_ for x_ in a + b)), None)
        if key and len(set(x_[key] for x_ in a)) == len(a) and len(set(x_[key] for x_ in b)) == len(b):
            if [x_[key] for x_ in a] != [x_[key] for x_ in b]: found.append((path + ["order"], [x_[key] for x_ in a], [x_[key] for x_ in b]))
            walk(dict((x_[key], x_) for x_ in a), dict((x_[key], x_) for x_ in b), path, found)
        elif len(a) == len(b):
            for n_, (x_, y_) in enumerate(zip(a, b)): walk(x_, y_, path + [n_], found)
        else: found.append((path, a, b))
    elif a != b: found.append((path, a, b))
DIFF32 = JSON_SWAPS = None
if os.path.exists(V31F):
    raw31, JSON_SWAPS = relabel(open(V31F).read())
    v31 = json.loads(raw31); new = json.load(open(os.path.join(HERE, "kit_parts.json")))
    assert [(x["picture"], x["key_colour"], x["canvas_px"], x["pieces"]) for x in v31["pictures"]] == [(x["picture"], x["key_colour"], x["canvas_px"], x["pieces"]) for x in new["pictures"]]
    flat = lambda d_: [(p_["id"], pc_["piece"], pc_["kind"], pc_["paint_px"], pc_["picture"], pc_["way"], pc_.get("run_ordered_px"), pc_.get("edge_run_px"), pc_.get("run_over_widest_use"), pc_.get("spare_percent")) for p_ in d_["parts"] for pc_ in p_["pieces"]]
    assert flat(v31) == flat(new)
    assert [(p_["id"], [(s_["state"], s_["how"]) for s_ in p_["states"]]) for p_ in v31["parts"]] == [(p_["id"], [(s_["state"], s_["how"]) for s_ in p_["states"]]) for p_ in new["parts"]]
    assert v31["summary"] == new["summary"] and v31["icons"] == new["icons"] and v31["pilot_pictures"] == new["pilot_pictures"]
    DIFF32 = []; walk(v31, new, [], DIFF32)

# ---- L16 (b): the join of cap and run, measured on the first pilot's tab pair. The Store picture is rendered again by the compose tool as it changes,
# so the documents carry these stored readings with their times; `python3 build_kit.py --join` prints fresh ones and writes nothing more.
JR = {"lead, selected part": [5.29, 1.93], "lead, unselected part": [0.27, 1.17],                           # MEASURED 3:05 to 3:17 AM Mountain Time, Nov 30
      "lead, store before": [10.98, 1.35], "lead, store before, top rows": [14.86, 7.8], "lead, store before, bottom rows": [8.43, 4.27],
      "lead, store after": [2.53, 0.45], "lead, store before, recovered crop": [10.7, 1.52],
      "step, store before, recovered crop": [10.39, 6.01], "step, store after": [1.52, 1.13], "step, unselected laid": [0.26, 1.62]}
def join_readings(root):
    """The lead's measure and the step measure of check 11, on the compose tool's tab parts and its Store picture as they stand now. Needs numpy and PIL."""
    import numpy as np
    from PIL import Image
    def lab(rgb):
        c = rgb / 255.0; c = np.where(c > 0.04045, ((c + 0.055) / 1.055) ** 2.4, c / 12.92)
        M = np.array([[0.4124564, 0.3575761, 0.1804375], [0.2126729, 0.7151522, 0.0721750], [0.0193339, 0.1191920, 0.9503041]])
        xyz = c @ M.T / np.array([0.95047, 1.0, 1.08883]); f = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116.0)
        return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)
    def de(A, x, rows, n):            # the mean colour of the n columns each side of column x, over the rows; CIE76
        a, b = A[rows, x - n:x, :3].reshape(-1, 3).mean(0), A[rows, x:x + n, :3].reshape(-1, 3).mean(0)
        return float(np.sqrt(((lab(a) - lab(b)) ** 2).sum()))
    step = lambda A, x, bands: max(de(A, xx, b, 1) for b in bands for xx in range(x - 6, x + 7))     # one column against the next, in each band, within 2 pt of the join
    def lay(path, caps, W=345, H=156):   # a plate 115 x 52 pt at 3 px per pt: scaled to its height, caps kept, the middle cropped from the run; no label, no glow
        src = Image.open(path).convert("RGBA"); sw, sh = src.size; s_ = H / float(sh); cl, cr = caps; fl, fr = int(round(cl * s_)), int(round(cr * s_))
        o = Image.new("RGBA", (W, H)); o.paste(src.resize((fl, H), Image.LANCZOS, box=(0, 0, cl, sh)), (0, 0)); o.paste(src.resize((fr, H), Image.LANCZOS, box=(sw - cr, 0, sw, sh)), (W - fr, 0))
        mw = W - fl - fr; o.paste(src.resize((mw, H), Image.LANCZOS, box=(cl, 0, cl + mw / s_, sh)), (fl, 0))
        return np.asarray(o).astype(float), fl, W - fr
    R = {}
    for nm, caps in (("selected", (30, 36)), ("unselected", (20, 20))):                    # caps STATED in dk_compose/parts/parts.json
        p = np.asarray(Image.open(os.path.join(root, "parts/tab.%s.webp" % nm)).convert("RGBA")).astype(float); h, w_ = p.shape[:2]; rows = np.arange(int(h * 0.25), int(h * 0.75))
        R["lead, %s part" % nm] = [de(p, caps[0], rows, 4), de(p, w_ - caps[1], rows, 4)]
    A, jl, jr = lay(os.path.join(root, "parts/tab.unselected.webp"), (20, 20))
    R["step, unselected laid"] = [step(A, jl, [np.arange(39 + 26 * i, 65 + 26 * i) for i in range(3)]), step(A, jr, [np.arange(39 + 26 * i, 65 + 26 * i) for i in range(3)])]
    S = np.asarray(Image.open(os.path.join(root, "out/_example_store/buy_upright_phone.webp")).convert("RGB")).astype(float)[348:504, 417:762]   # the ARMOUR tab, box 139, 116, 115, 52 pt
    top, bot = np.arange(39, 55), np.arange(96, 117)                                       # face rows clear of the label
    R["lead, store now"] = [de(S, 61, np.concatenate([top, bot]), 4), de(S, 272, np.concatenate([top, bot]), 4)]
    R["step, store now"] = [step(S, 61, [top, bot]), step(S, 272, [top, bot])]
    return dict((k_, [round(v_, 2) for v_ in vs]) for k_, vs in R.items())
import sys
if "--join" in sys.argv:
    print("join readings now:", json.dumps(join_readings(os.path.dirname(HERE))))


# ======================= KIT-PARTS.md and CHANGES.md, written from kit_parts.json =======================
import subprocess
D = json.load(open(os.path.join(HERE, "kit_parts.json")))
S = D["summary"]
NOW = subprocess.check_output("TZ=America/Boise date '+%-I:%M %p Mountain Time, %a %b %-d, %Y'", shell=True).decode().strip()
FAM = collections.OrderedDict([("panels", "Panels, headers, dividers"), ("floors", "Floors and plain fields"), ("seals", "Seals and crest"),
    ("buttons", "Buttons, tabs, chips"), ("bars", "Bars: tracks, fills, marks"), ("controls", "Settings controls"), ("pills", "Pills, badges, plates, tooltip"),
    ("ribbons", "Ribbons and banners"), ("cards", "Cards, slots, rows"), ("cards_cosmetic", "Bought card frames"), ("map", "Map"), ("glyphs", "Controller and key caps")])
assert set(p["family"] for p in D["parts"]) == set(FAM)
L = []
w = L.append
pics = [x["picture"] for x in D["pictures"]]
w("# Kit parts: the order for the blank parts (version 3.2)\n")
w("Written by the kit parts lister for Project Planner. This version: %s. It follows the lead's rulings LR238 to LR246 (`lead/KIT-RULINGS.md`), G1 to G20 (`lead/KIT-GAP-RULINGS.md`), G21, G22 (`lead/RULINGS-3.md`) and L2, L15, L16 (b) (`lead/RULINGS-5.md`, Part 6). Every table and every count below is written by `build_kit.py` from `kit_parts.json`. Revision 3.2 changes labels, words and tests only: no picture, K number, paint size or piece name differs from 3.1 (checked by script against `kit_parts_v31.json`; every difference is listed in `CHANGES.md`). What changed, version by version: `CHANGES.md`.\n" % NOW)
w(KEY + "\n")
w("Labels: MEASURED (by a script or on a picture named), STATED (a file says it), UNKNOWN, PROPOSAL (my choice; the lead rules). Sizes drawn are in pt; on the computer in px at 1 px per pt. Paint sizes are in px.\n")
w("## The short of it\n")
w("- Parts: **%d**. States: %d (%d painted, %d made by code). Painted pieces: %d." % (S["parts"], S["states"], S["states_painted"], S["states_by_code"], S["painted_pieces"]))
w("- Kit pictures: **%d** (%s). Numbers left empty: %s. Icon pictures: **%d** (%d small icons, twelve to a picture; %d medals, six to a picture; the Roast Haunch alone on one). Generator pictures in all: **%d**." % (S["kit_pictures"], ", ".join(pics), ", ".join(S["freed_picture_numbers"]), S["icon_pictures"], S["small_icons"], S["medals"], S["generator_pictures"]))
w("- Not painted again: %d icons are cut from the seven passed Round 3 sheets (18 base weapons, 12 relics); %d Round 4 cut-outs stand (18 evolved, 6 fused)." % (S["icons_cut_from_passed_sheets"], S["icons_standing_cut_outs"]))
w("- The first pilot's pictures: %s (gold and iron plates, panel frame, the two floors, the tab pair with the two square pips). They are as version 2 sent them to the reference chat: same pieces, same paint sizes (checked by script)." % ", ".join(D["pilot_pictures"]))
BW = S["pieces_by_way"]
w("- Long runs (G22): every painted piece says how its centre is made. Own run, scaled whole or cropped floor: %d pieces. Mirrored once at the centre: %d. Face cropped from the field: %d. Laid from the cross-section: %d. Hollow borders, edge mirrored and repeated: %d. Nothing is left `not met`. The three fills are by code and left the painted order. Section 8 is the table." % (BW["own run, fixed or floor"], BW["G22 way 1"], BW["G22 way 2"], BW["G22 way 3"], BW["G22 way 4"]))
w("")
w("## The rules this order rests on\n")
w("1. Borders are painted hollow. The field inside is `floor.iron` or `floor.parchment`, painted once as a whole plain picture and cropped by code. A panel's darker edge is an inner shadow by code (STATED LR238 (2)).")
w("2. No grained surface is stretched. A plate is scaled whole to its height, its end caps keep their shape, and its centre is cropped from the painted plain run where one picture holds that run. Where it does not, the centre is made one of four ways (STATED G22; section 8). Each plate, bar and strip below names the plain run in px (STATED LR238 (3)).")
w("3. Paint size: about 6 px per pt of the largest drawn size, never under 180 px on the short side. Code measures each piece after the cut and sets its slice lines from the piece (STATED LR238 (4)).")
w("4. One painted piece per control. Two painted pieces only where shape or material differs: tab, chip, toggle track, the four map nodes, pips, section strips, badges. Pressed, disabled, locked, focused, the glow and the dim layer are made by code (STATED LR239).")
w("5. Every word and number is set by code. No part carries a letter (STATED LR246, LR229 (5)).")
w("6. The computer is drawn at 1.40 times the pt sizes, at 1 px per pt (one exception: the scroll bar is 12 px wide, STATED I11). The script checks that no piece is painted smaller than its largest use on any shape (STATED LR241 (1)).")
w("7. Key colour: magenta `#FF00FF` for iron, gold, parchment and cyan pieces; green `#00FF00` for red, crimson and orange-red pieces; floors and the gold-leaf field are painted edge to edge (STATED LR238 (5), (8)).")
w("")
w("How the run is worked out (MEASURED by `build_kit.py`): `run asked` is the widest drawn use on any shape in pt (computer px over 1.40), times 6, plus 10%. A piece is scaled whole, so what matters is shape: the run ordered must be 1.10 times the widest use's length for the piece's painted height. Where that fits a picture at 6 px per pt the line says `met`. Where it fits only at a smaller paint size (never under the largest use on a screen, never under 180 px) the line gives the px per pt. Where it does not fit at all the line names the way of G22 by which the centre is made, and the run ordered is what that way needs. The widest uses on the iPad and the computer are my PROPOSAL numbers until those layouts exist; they are in `build_kit.py` (`PLATE`, `FRAME`).\n")
w("## 1. The parts\n")
for fam, title in FAM.items():
    ps = [p for p in D["parts"] if p["family"] == fam]
    w("### %s (%d parts)\n" % (title, len(ps)))
    w("| part | what it is | states | screens | drawn size: upright phone; sideways phone; iPad; computer px | how it is cut | paint size and plain run | key colour | picture | look to match; does a blank exist |")
    w("|---|---|---|---|---|---|---|---|---|---|")
    for p in ps:
        pa = [s["state"] for s in p["states"] if s["how"] == "painted"]
        co = [s["state"] for s in p["states"] if s["how"] == "by code"]
        st = "painted: " + ", ".join(pa) + ("<br>by code: " + ", ".join(co) if co else "")
        dp = p["drawn_pt"]
        size = "%s; %s; %s; %s<br>%s" % (dp["upright_phone"], dp["sideways_phone"], dp["ipad"], dp["computer_px"], p["size_label"])
        cells = []
        same = collections.OrderedDict()
        for pc in p["pieces"]:
            if pc["kind"] in ("plate", "upright strip"):
                t = "%d x %d px. Run asked %d px; %s. Run rule: %s. Cutter delivers: %s." % (pc["paint_px"][0], pc["paint_px"][1], pc["run_asked_at_6_px_per_pt"], pc["plain_run"], pc["run_rule"], pc["cutter_delivers"])
            elif pc["kind"] == "hollow border":
                t = "%d x %d px. Edge runs asked %d px (top, bottom) and %d px (sides); %s. Run rule: %s. Cutter delivers: %s." % (pc["paint_px"][0], pc["paint_px"][1], pc["run_asked_at_6_px_per_pt"][0], pc["run_asked_at_6_px_per_pt"][1], pc["plain_run"], pc["run_rule"], pc["cutter_delivers"])
            elif pc["kind"] == "fixed":
                t = "%d x %d px (largest use %d px on a screen). Scaled whole; nothing stretches." % (pc["paint_px"][0], pc["paint_px"][1], pc["largest_use_px"])
            else:
                t = "%d x %d px, the whole picture plain. Cropped, never stretched." % tuple(pc["paint_px"])
            same.setdefault(t, []).append(pc["piece"])
        for t, names in same.items():
            cells.append(("`" + "`, `".join(names) + "`: " if len(p["pieces"]) > 1 else "") + t)
        pic = ", ".join(sorted(set(pc["picture"] for pc in p["pieces"])))
        w("| `%s` | %s | %s | %s | %s | %s | %s | %s | %s | %s; %s |" % (p["id"], p["what"], st, p["screens"], size, p["how_cut"], "<br>".join(cells), p["key_colour"], pic, p["look"], p["exists"]))
    w("")
w("### The kit pictures (%d)\n" % S["kit_pictures"])
w("A number keeps its meaning from version to version. The first pilot's five pictures are as version 2 sent them. Left empty and never used again: %s (K25 since version 2, LR245; the others emptied in version 3, when the fills left and the tracks shrank to caps and a short run). K28 is the gold-leaf field. K32 and after would be new; this version has %s. The pieces of one part always share a picture. A picture holds at most %d pieces and is at most %d%% filled (PROPOSAL: a fuller picture comes back small or uneven).\\n" % (", ".join(S["freed_picture_numbers"]), ", ".join(k for k in pics if int(k[1:]) >= 32) or "none", MAX_PIECES, int(MAX_FILLED * 100)))
w("| picture | key colour | canvas px | filled | pieces (paint px) | first pilot |")
w("|---|---|---|---|---|---|")
for x in D["pictures"]:
    w("| %s | %s | %d x %d | %d%% | %s | %s |" % (x["picture"], x["key_colour"], x["canvas_px"][0], x["canvas_px"][1], round(x["filled"] * 100), "; ".join("`%s` %s" % tuple(q.rsplit(" ", 1)) for q in x["pieces"]), "yes" if x["picture"] in D["pilot_pictures"] else ""))
w("")
w("## 1b. Built from the parts, made by code, or retired\n")
w("Built from the parts above (PROPOSAL unless a ruling is named):\n")
w("| thing | built from | note |"); w("|---|---|---|")
for b in D["built_from_parts"]:
    w("| %s | %s | %s |" % (b["thing"], b["built_from"], b["note"]))
w("")
w("Made by code, never painted. The states and their start values are given here once; they live in `compose_tool/styles.json` and a reviewer may change them by eye:\n")
w("| thing | how |"); w("|---|---|")
for b in D["made_by_code"]:
    w("| %s | %s |" % (b["thing"], b["how"]))
w("")
w("Retired looks. No part in this order exists only for one of them (checked against the part list):\n")
w("| retired look | what serves now | ruling |"); w("|---|---|---|")
for b in D["retired_looks"]:
    w("| %s | %s | %s |" % (b["look"], b["served_by"], b["ruling"]))
w("")
w("## 2. Check against the brief's list\n")
w("Bars with separate tracks and fills: tracks `bar.health.track`, `bar.xp.track`, `bar.boss.track`, `bar.escape.track`, `bar.groove.track` are painted; the red, cyan and gold fills are made by code (G22 (5), section 1b); boss marks `bar.boss.notch`, `bar.boss.dread`, `bar.boss.twin`; hatch and stripes by code. Pills: `pill.dark`, `plate.pointed`, `chip`. Badges: `badge`, `bubble.count`, `node.badge`. Ribbons and banners: `ribbon.red`, `ribbon.caption`, `banner.danger`. Card frames: default, dark, gold, evolved, six bought. Map: `node`, `node.badge`, `path.dash`, `plaque.land`; the road, fog, flags and the knight stay art (section 4). Toggle, slider, stepper, scroll bar, text box: section 1 and 1b. Checkbox and toast: not in the plan, not ordered. Touch ring and knob: by code (LR245). Pause box, Back, Close and small icon buttons: `button.iconbox`. Tooltip and lock tip: `tooltip`. Confirm prompts, focus ring, dim layer: section 1b. Controller and key caps: seven caps and two key caps, blank; the letter or shape is set by code.\n")
w("## 3. Icons\n")
w("Icons are not kit parts: each is one small drawing, placed by code. %d icon pictures are ordered (%d small icons on %d pictures of twelve; %d medals on %d pictures of six; the Roast Haunch alone on 1).\n" % (S["icon_pictures"], S["small_icons"], -(-S["small_icons"] // 12), S["medals"], -(-S["medals"] // 6)))
w("| class | count | how the count is known | names | what exists | what is ordered |"); w("|---|---|---|---|---|---|")
for i in D["icons"]:
    w("| %s | %d | %s | %s | %s | %s |" % (i["cls"], i["count"], i["label"], ", ".join(i.get("names", [])) or "as their names", i["source"], i.get("order", "new drawings, twelve to a picture" if i["cls"] != "Achievement medals" else "new drawings, six to a picture")))
w("")
w("The six icons the rulings name are in the list (checked by script): `left arrow (Back)`, `X (Close)`, `padlock`, `gear`, `pause mark`, `info mark` (LR242; the lead's order update, item 7). A worded button in a menu carries no icon. In a run the choice tools used again and again (Skip, Reroll, Hold, Banish, Redraw, Retry) carry their icon before the word, the same drawing as the stat's icon on Pause (G17 as amended by I2; G5). All six are in the Button icons list (checked by script).\n")
w("Base weapons and relics, step by step (LR238 (7)): 1. cut each icon from its passed Round 3 sheet (`WE1 Icons` to `WE5 Icons`, `PA1`, `PA2`); 2. run the fringe test of section 6 on each cut; 3. only an icon that fails is painted again, as an edit with the passed sheet handed in, so the passed look does not drift. I did not open those seven sheets: how many cuts pass is UNKNOWN until the cut is run.\n")
w("## 4. What stays painted art and is only placed\n")
for t in [
 "The field behind every run screen (the battle), and the dimmed copy behind a panel.",
 "Portraits: the knight, the nine mounts (STATED nine), the 176 Bestiary entries (STATED), lords and bosses.",
 "Card art: weapon, relic, evolved, fused and mutation pictures in the art well. The chest, its light and its coins. The Roast Haunch: one drawing, the pickup on the field and the Heal card's picture (G21; ordered in section 3).",
 "The world map: the land painting, the road, the eight lord flags, the knight marker.",
 "Fog: its own layer, white on black, so code reads brightness as the see-through amount (STATED LR238 (9)).",
 "Land views: the land painting behind the nodes. The nodes, badges and dashes are kit parts on top.",
 "The game's title lettering. It is the only painted lettering, and it is Brandon's to choose (STATED LR246 (3)). Every other word is the typeface.",
 "Land thumbnails (Resume card, Level detail), the Store plinth, cosmetics shown in the Store (armour, dyes, banners, horse cloth).",
 "Boss, lord and Runner edge marks (mark art, not kit icons).",
 "Effects: the evolved card's moving glow, the evolution swirl, the revive ring, light pillars, sparkles."]:
    w("- " + t)
w("")
w("## 5. The pictures, in the order a painter would take them\n")
w("1. The first pilot: %s. K13 is the gold and iron button plates, K01 the panel frame, K04 and K05 the two floors, K15 the tab pair with the two square pips." % ", ".join(["K13", "K01", "K04", "K05", "K15"]))
w("2. Then the rest of the kit in number order (%d pictures in all, table at the end of section 1)." % S["kit_pictures"])
w("3. Then K28, the gold-leaf field, tried once as the fill of the big gold words (LR246 (2)).")
w("4. Then the %d icon pictures, the Roast Haunch's own picture among them. Before them, the cut of the 30 base weapon and relic icons from the passed Round 3 sheets (no new picture unless a cut fails)." % S["icon_pictures"])
w("")
w("How the pictures are made up (MEASURED by `build_kit.py`):\n")
w("- One picture at a time. Each canvas is one the generator returns: 1536 x 1024, 1672 x 941 or 1024 x 1536.")
w("- Every piece keeps 48 px of flat key colour on all sides. The longest piece is 1576 px on a 1672 px picture and 1440 px on a 1536 px picture.")
w("- Pieces on one picture share a key colour. Red, crimson and orange-red pieces sit on green; the rest on magenta.")
w("- A pair (tab, chip, toggle track, section strip, badge, pips, the four nodes) is painted on one picture, side by side, so the two match.")
w("- The two floors and the gold-leaf field fill a whole picture each, edge to edge, with no key colour.")
w("- If a picture with many pieces returns them small or uneven, split it in two and say so in the record.")
w("- The reference chat may use another flat colour where its own cut tool is proved on it, and says so in the record (STATED LR238 (5)).")
w("")
w("## 6. Words for the generator, then the cutter's checks\n")
w("For the painter. What the pilot learned (STATED in its notes): no words, no icons, flat background, a wide plain centre, straight on, no perspective, no drop shadow outside the part, light from the same side as UI17-1 (upper left, MEASURED by eye). What I add is PROPOSAL; I generated nothing, so none of it is tested.\n")
g = [p for p in D["parts"] if p["id"] == "button.gold"][0]["pieces"][0]
for n, t in enumerate([
 "Hand in UI17-1 as the look picture every time: \"match this metal, gold line, rivets and wear; change nothing about the style\".",
 "Name the key colour: \"one flat, even colour with no gradient, no texture, no vignette, no floor, no cast shadow, no glow on it\". Magenta `#FF00FF` for iron, gold, parchment and cyan pieces. Green `#00FF00` for red, crimson and orange-red pieces (wax seal, crest, red ribbon, danger banner, the nodes, the evolved frame).",
 "Say \"at least 48 px of the flat colour between pieces and at the picture's edge; no piece touches another or the edge\".",
 "Say the plain run and its length, from the part's line in section 1: \"between the two end caps the plate is one long plain middle, N px long, with straight, parallel edges and an even surface; no rivet, gem, crack or mark in it\". For a border: \"each of the four straight edges is plain along its whole length between the corners; no rivet, gem, crack or mark on it\".",
 "Say what is empty: \"the middle of the frame is the same flat colour\"; \"the bar's well is empty and dark\"; \"the face is plain, with no letters, numbers, symbols, heraldry or scratches that look like writing\".",
 "Say \"both ends are mirror images\" for plates and \"all four corners are the same\" for borders, so the cutter can check one against the other.",
 "Say \"flat front view, like a scan; edges straight and square to the picture; no tilt, no curve, no perspective, no depth of field\".",
 "Say \"no glow, no light rays, no sparkles, no dust; shading stays inside the piece's outline\". Glow is made by code.",
 "For a pair: \"the same piece twice, same size and outline, side by side; the left dark iron, the right gold-faced\". Never ask for a pressed, disabled, locked or focused look (LR239). For the tab pair (K15) say also: \"neither plate has a rivet, stud or gem anywhere; both plates end in the same plain cut corners; the gold plate differs from the iron one only in its face and its line\" (L15).",
 "For a piece made by way 2 or way 3 (section 8) the plain middle is short. Say so: \"two end caps with a short plain middle, N px long, between them; along the middle every line runs straight from cap to cap and nothing changes\". The fills are not ordered at all (G22 (5)).",
 "For the Roast Haunch: \"one object alone, centred: a roast haunch, warm brown meat on a pale bone, in the same view and style as the pickups in the reference picture; no red anywhere, no plate, no steam, no glow\", in a cell at least 512 px, with the passed pickup sheet PA4 handed in as the look picture (G21; the look picture is my PROPOSAL).",
 "For the floors and the gold-leaf field: \"fill the whole picture with the surface; even light; no darker edges or corners; no seams, no objects, no frame, no rivets\".",
 "For icons: \"one object per cell, centred, filling about 70% of the cell, all at the same weight and from the same view; a clear dark outline so it reads at 24 pt\". Status marks: each in its element's hue, bold, told apart by shape (G1).",
 "Ask for the pixel size, but do not trust it: code measures each piece and sets the slice lines (LR238 (4))."], 1):
    w("%d. %s" % (n, t))
w("")
w("A model order (the gold button, K13; numbers from section 1):\n")
w("> One game interface part on a flat, even magenta (#FF00FF) background: a blank main button plate in the exact style of the reference picture (UI17-1): gold face, dark iron rim, a rivet at each end. Flat front view, like a scan. The plate is a long bar about %d px wide and %d px high. The ornament and rivets are only on the two end caps, which are mirror images. Between the caps the face is one long plain middle, %d px long, with straight, parallel edges and an even surface: no rivet, gem, crack or mark in it, and no letters, numbers, symbols or heraldry anywhere. Light from the upper left, as in the reference. No drop shadow, glow, sparkle or anything else on the background. At least 48 px of plain magenta on every side.\n" % (g["paint_px"][0], g["paint_px"][1], g["run_ordered_px"]))
w("For the cutter, in order. Every step is by code; a piece joins the kit only when all pass (STATED LR238 (5), (6)):\n")
for n, t in enumerate([
 "Background: the four corners of the picture are one colour, the key colour asked for.",
 "Cut: remove the key colour. Count the pieces found; the count equals the count asked for.",
 "Fringe test: after the cut no pixel of a piece lies in the key's hue band. The danger colour is reserved (STATED `references/SHEETS-PLAN.md` line 183) and no pink edge may reach a screen.",
 "Plain run: measure each plate's plain run (low change along its length); it is at least the length asked in section 1. For a border, each straight edge.",
 "Mirror: the two end caps of a plate match when one is flipped; the four corners of a border match.",
 "Reading check: a text reader finds no letters or numbers on the piece.",
 "Slices: code measures the piece and sets the slice lines from it. The sizes in this order are what was asked, not what is used.",
 "Deliver what section 8 names for the piece: the caps and the run; for way 3 also the cross-section (the median colour of each row of the run); for way 2 also the rim lines and the mean tone of the face; for a border the four corners and the four edges.",
 "Way 1: lay the run and its mirror image, joined at the middle, at the widest use. The step in colour across the join is no larger than the change between neighbouring columns elsewhere in the run (PROPOSAL for the measure).",
 "Way 3: no row of the run changes along its length by more than the grain does (so the median stands for the row); the laid run meets each cap with no step (PROPOSAL for the measure).",
 "Join of cap and run, for every piece with a run (L16 (b)): where a cap meets the plain run there is no edge the eye finds at phone size. The measure (PROPOSAL; tried below on the pilot's tab pair only): lay the piece by code at its narrowest and its widest phone use, 3 px per pt, with no label and no glow. Take the middle half of its height as three bands of rows. In each band, at every column from 2 pt before the join to 2 pt after it, the mean colour of that column and the mean colour of the next differ by CIE76 dE 2 or less. An edge is a step from one column to the next that holds down a band of rows; a slow change is not an edge. A piece that fails is first cut again with the slice line moved further into the plain run, so that the cap ends in plain metal; if it still fails it is painted again (two tries, LR229).",
 "`tab`, selected plate (L15): no rivet or stud, and its ends are the cut corners of the unselected plate. The test (PROPOSAL): inside the face, more than %d px from any edge of the %d x %d px piece (12 pt at 52 pt high), the plate is plain run only: check 4 holds over that whole inner area. MEASURED by script: the run as ordered (%d px) starts about %d px from each end, nearer than %d px, so a plate that passes check 4 at its full run passes this test too; the test is the floor if the painted caps come back longer. The look of K15's selected plate, as the reference chat painted it, is UNKNOWN to me, so both cases are written. Run the test on the plate cut from K15. If it passes, K15 stands as it is. If it fails, the selected plate is painted again without rivets, at the same size, on the same picture (PROPOSAL: as an edit of K15 with K15 handed in, changing the selected plate only, so the pair still matches); nothing else in this order moves." % (TAB_12PT, TAB_PX[0], TAB_PX[1], TAB_PX[2], (TAB_PX[0] - TAB_PX[2]) // 2, TAB_12PT),
 "Two tries the same way at most (LR229). Then the method changes: the best piece is kept and its centre is made the next way down in section 8 (a border's edges go to way 3; a face goes to way 2).",
 "Icons cut from passed sheets: the same fringe test; only a failed cut is painted again, as an edit with the passed sheet handed in (LR238 (7))."], 1):
    w("%d. %s" % (n, t))
w("")
JP = lambda k_: "%.2f | %.2f | %s" % (JR[k_][0], JR[k_][1], "yes" if max(JR[k_]) <= 2 else ("no" if min(JR[k_]) > 2 else "left %s, right %s" % tuple("yes" if v_ <= 2 else "no" for v_ in JR[k_])))
assert JR["lead, selected part"][0] > 2 >= JR["lead, selected part"][1] and JR["lead, store before"][0] > 2 >= JR["lead, store before"][1] and JR["lead, store after"][0] > 2
assert min(JR["step, store before, recovered crop"]) > 2 >= max(JR["step, store after"] + JR["step, unselected laid"])
w("The lead's join measure and the measure of check 11, tried on the first pilot's tab pair (L16 (b)). MEASURED by me with numpy and PIL, 3:05 to 3:17 AM Mountain Time, Nov 30 (`python3 build_kit.py --join` reads the files again as they stand). The cut parts: `dk_compose/parts/tab.selected.webp` (566 x 77 px; caps 30 and 36 px STATED in `parts/parts.json`, so the joins are at x 30 and x 530; the middle half of the height) and `parts/tab.unselected.webp` (540 x 79 px, caps 20 and 20 px). As laid: the ARMOUR tab of `dk_compose/out/_example_store/buy_upright_phone.webp`, 115 x 52 pt at 3 px per pt (345 x 156 px, joins at x 61 and x 272; rows 39 to 54 and 96 to 116, the face clear of the label). That picture changed while I worked: the compose tool rendered it again at 3:11 AM. `Before` is the picture the lead's mail describes; `after` is the new one. Each reading is a CIE76 dE; 2 or less passes.\n")
w("| what is read | left join | right join | passes | by eye (me, at three times size) |"); w("|---|---|---|---|---|")
for t_, k_, eye in (("The lead's measure (4 px columns each side of the join, one mean over the rows): selected, the cut part", "lead, selected part", "darker mottled cap at both ends"),
               ("The lead's measure: selected, as laid, before", "lead, store before", "a hard upright edge at both ends"),
               ("The same, the top rows alone", "lead, store before, top rows", ""), ("The same, the bottom rows alone", "lead, store before, bottom rows", ""),
               ("The lead's measure: selected, as laid, after", "lead, store after", "no upright edge; the mottle fades into the run"),
               ("The lead's measure: unselected, the cut part", "lead, unselected part", "no edge"),
               ("Check 11 (one column against the next, by bands, within 2 pt of the join): selected, as laid, before", "step, store before, recovered crop", "a hard upright edge at both ends"),
               ("Check 11: selected, as laid, after", "step, store after", "no upright edge"),
               ("Check 11: unselected, laid by code with no label", "step, unselected laid", "no edge")):
    w("| %s | %s | %s |" % (t_, JP(k_), eye))
w("")
w("What the readings say. The lead's measure does not follow the eye in two places. Before, it passes the right join (%.2f; %.2f on the cut part) where the eye finds a hard edge: one mean over all the rows lets the top and the bottom cancel (the top rows alone read %.2f, the bottom rows %.2f). After, it fails the left join (%.2f) where the eye finds no edge: 4 px columns also catch a slow change. The measure of check 11 reads one column against the next, in bands, and follows the eye in all three cases: %.2f and %.2f before, %.2f and %.2f after, %.2f and %.2f on the unselected plate. The lowest failing reading is %.2f and the highest passing one %.2f, so the 2 is a start value with room on both sides.\n" % (JR["lead, store before"][1], JR["lead, selected part"][1], JR["lead, store before, top rows"][1], JR["lead, store before, bottom rows"][1], JR["lead, store after"][0],
    JR["step, store before, recovered crop"][0], JR["step, store before, recovered crop"][1], JR["step, store after"][0], JR["step, store after"][1], JR["step, unselected laid"][0], JR["step, unselected laid"][1], min(JR["step, store before, recovered crop"]), max(JR["step, store after"] + JR["step, unselected laid"])))
w("Limits, said plainly. The `before` picture is gone from the disk; check 11 was read on my saved crop of it, enlarged three times and brought back to size (kept as `dk_compose/kit/tab_selected_laid_before_0311.png`, 345 x 156 px), on which the lead's measure reads %.2f and %.2f against %.2f and %.2f on the picture itself. The eye is mine, on enlarged crops, not on a phone. One pair only. Why the pilot's part has the fault (STATED in `parts/parts.json`): both tab parts are stand-ins, `painted caps, run rebuilt from its colour profile`; the rebuilt run is even and lighter than the painted caps. This order asks for the tab's own painted run (section 8), so a kit cut should not show it; check 11 is there to prove that.\n" % (JR["lead, store before, recovered crop"][0], JR["lead, store before, recovered crop"][1], JR["lead, store before"][0], JR["lead, store before"][1]))
bi = PLATE["button.iron"][0]
pf = FRAME["panel.frame"]
w("The first pilot's two extra proofs (STATED G22, last paragraph and (4)). Both are by code, from the pilot's own pictures; no new picture:\n")
w("1. Way 2 on a plate. Take `button.iron` (K13). Build it twice at its widest use on the sideways phone (%d x %d pt, %d x %d px) and on the computer (%d x %d px): once with its own painted run, once with its centre rebuilt from `floor.iron` (K04), the face matched to the plate's own tone, its caps and rim lines kept. Set the two side by side and look at them at full size. If the two cannot be told apart, way 2 is proved for the whole kit. If they can, say what differs (tone, grain size, rim) in the record." % (bi[1][0], bi[1][1], bi[1][0] * 3, bi[1][1] * 3, bi[3][0], bi[3][1]))
w("2. Way 4 on a border. Compose the panel of K01 (`panel.frame` over `floor.iron`) at its largest use on the iPad and on the computer, the edges mirrored and repeated, and look at it at full size. If a repeat can be seen, the edges go to way 3. Two tries at most (LR229). The largest use comes from the layouts; my figures for the longest edges are %d pt (top) and %d pt (side), PROPOSAL." % (pf[2], pf[3]))
w("")
u6 = sorted((pc_["px_per_pt"], p_["id"]) for p_ in D["parts"] for pc_ in p_["pieces"] if pc_["kind"] in ("plate", "upright strip") and pc_["way"] == 0 and pc_["px_per_pt"] < 5.95 and p_["id"] != "badge")
UNDER6 = (len(u6), u6[0][1], u6[0][0])
w("## 7. Gaps\n")
w("Settled by the lead's rulings since version 1:\n")
for t in [
 "Tab height: 52 pt everywhere, the Store too (LR244 (1)).", "Scroll bar: one look, no arrow caps, every scrolling list (LR240 (8)).",
 "Settings group picker: the `tab` part on every shape (LR244 (3)).", "Back and Close: the icon box with a left arrow or an X (LR242).",
 "Lock tip: the detail area, else the `tooltip` (LR243).", "Toggle, slider, stepper, small button, chip, text box sizes (LR240).",
 "Computer sizes: 1.40 times the pt sizes (LR241 (1)).", "Touch ring and knob: by code (LR245).", "Big gold words: the typeface (LR246).",
 "Destroying red: by code (G8). End the run and Restart: `button.warn` by code (G7).", "Upgrades ranks: squares (G10).", "Storage banner: built from `plate.row` (G9).",
 "Node size on the phones, the caption ribbon's height, the scroll bar's widths, the icon on a run's choice tools, the destroying red's test (F12, I11, I2, I3).",
 "Tabs: the selected plate has no rivets; the label keeps 16 pt at each side in both states; selecting never changes a width (L15). The badge grows with Text size (L2). A cap meets its run with no edge the eye finds (L16 (b)).",
 "Long runs: five ways, in order of choice (G22). The five pieces with under 10% spare are accepted. The locked map node stays painted (G22, last lines).",
 "The healing pickup and the Heal card: the Roast Haunch, drawn once; the PA4 vial is withdrawn (G21).",
 "Status marks, controller lost, chest mark, hits taken, Critical chance, Chest luck: ordered (G1, G3, G5). No shrine mark, no expand icon, no question mark (G4, G12, G16)."]:
    w("- " + t)
w("")
w("Still open:\n")
for n, t in enumerate([
 "Whether a run laid by way 3 looks machined beside its painted caps: UNKNOWN until the pilot shows it (STATED G22).",
 "The computer size shown for 14 plates in section 1 is still the version 1 by-eye figure. The run is worked out from 1.40 times the pt size (LR241 (1)), which is larger (`header.bar` shows 72 px high; the run uses 90). No paint size depends on the shown figure. PROPOSAL: show the 1.40 figure in the next version; I did not change it here because it was not asked.",
 "Where the Roast Haunch's picture sits: alone on its own picture is my PROPOSAL (G21 allows alone or a picture of fewer cells). The cell is 512 px or more (G21); the vial cut from PA4 is 283 x 375 px (MEASURED), so that is no smaller than a passed pickup. I did not measure the other pickup sheets.",
 "The Pause box on the upright phone. LR147 gives y 26 to 75; the design box starts at y 60 (LR241 (3)). LR241 names the sideways, iPad and computer places, not the upright one: UNKNOWN.",
 "The widest use of each plate on the iPad and the computer. Mine are PROPOSAL; they set the plain run. They should be set again when each screen is laid out.",
 "The names of the ten upgrade icons: read them from the Upgrades table when the icon pictures are ordered.",
 "The six bought Card Frames as blank borders: they exist as whole cards on the Round 3 CO7 sheet, which I did not open.",
 "Never shown in a picture I opened: a toggle Off, a slider below full, a stepper at the end of its range, any controller or key cap, the Remap keys panel, text sizes 125 and 150, Credits and the ending.",
 "No prompt in section 6 has been tried.",
 "Whether the selected tab plate on K15 has rivets: UNKNOWN to me (I found no file of K15). The cutter's check 12 settles it either way: K15 stands if it passes, the selected plate is painted again if not (section 6).",
 "The badge at Text size 150%% is painted at %.1f px per pt of its largest drawn size, under the `about 6` of LR238 (4). It is still %.1f times its largest use on a screen, and %d other pieces with a run of their own are already painted under 6 px per pt so that the run fits one picture (the lowest is `%s` at %.1f). PROPOSAL: accept 1340 x 180 px as it is. The other choice is %d x %d px for both badges (%.1f px per pt, the most one picture holds): a paint size change, the lead's to make, not made here." % ((bd["text_size"]["px_per_pt_of_largest_drawn_size_at_150"], bd["text_size"]["painted_over_largest_use"]) + UNDER6 + (bc["L"], bc["H"], bc["px_per_pt"])),
 "The join measure of check 11 is tried on one pair only, the pilot's stand-in tab parts, and judged by my eye on enlarged crops. The dE 2 is a start value. The lead's own measure (4 px columns, one mean) passed a join where the eye found an edge and failed one where it found none (section 6)."], 1):
    w("%d. %s" % (n, t))
w("")
w("## 8. Long runs: how each piece's centre is made, and what the cutter delivers\n")
w("STATED G22 (`lead/RULINGS-3.md`). One generator picture holds a piece 1576 px long at most (48 px of key colour at each end), and no piece is painted under 180 px on its short side, so for many pieces one picture cannot hold a plain run as long as the widest use. LR238 (3) stands: no grained surface is stretched. What changes is how the centre is made. In order of choice:\n")
w("- Own run. The painted run holds the widest use. The centre is cropped from it. Where the run fits only below 6 px per pt the line gives the px per pt; never below the largest use on a screen, never under 180 px. Five pieces hold the widest use with under 10% spare; the lead accepts them as they are.")
w("- Way 1, mirrored once at the centre. For a piece whose repeats figure in version 2 was 2.0 or less. The cutter delivers the two caps and a run of at least 0.55 of the widest use (half, and 10% spare). Code joins the run and its mirror image at the piece's middle, under the centred words. Because the run is shorter, the piece is painted nearer 6 px per pt than in version 2.")
w("- Way 2, face cropped from the field. A face over 28 pt high in iron, parchment or gold leaf. The cutter delivers the two caps and 400 px of plain run with its rim lines. Code crops the face from the field, matches it to the tone of the piece's own face, and lays the rim lines along it. Painted at 6 px per pt.")
w("- Way 3, laid from the cross-section. A track or band with no ornament along its run. The cutter delivers the two caps and a short plain run (360 px or twice the height, whichever is more). Code takes the median colour of each row of that run, lays it along the length, and multiplies in the grain of the matching field at low strength. Painted at 6 px per pt, 180 px or more.")
w("- Way 4, hollow borders. The cutter delivers four corners and four straight plain edges. Code mirrors and repeats each edge. Proved on the pilot's panel (K01, section 6); the edges go to way 3 if a repeat can be seen.")
w("- The three fills are by code and are not in this table (G22 (5), section 1b).")
w("")
w("MEASURED by `build_kit.py`. `run over widest use` is the painted run divided by the widest use at the painted height: 1.00 or more means the run holds it. Which field a way 2 or way 3 piece takes its grain from is my PROPOSAL where G22 does not name it (gold leaf for the divider, the scroll thumb and the escape track; iron for the rest). `bar.boss.dread` is 34 pt high on the iPad; G22 (3) names it for way 3, so it is there.\n")
WAYNAME = {0: "own run", 1: "1, mirrored once", 2: "2, face from the field", 3: "3, from the cross-section", 4: "4, edge mirrored and repeated"}
w("| part | piece | picture | paint px | way | run painted px | run over widest use | the cutter delivers | how code makes the centre |"); w("|---|---|---|---|---|---|---|---|---|")
rows = [(p["id"], pc) for p in D["parts"] for pc in p["pieces"]]
for pid, pc in sorted(rows, key=lambda t: (t[1]["way"] == 0, t[1]["way"])):
    if pc["kind"] == "hollow border":
        runs = "%d (top, bottom), %d (sides)" % tuple(pc["edge_run_px"]); over = "%.2f (top), %.2f (sides)" % (1 / max(1, pc["repeats"][0]), 1 / max(1, pc["repeats"][1]))
    elif pc["kind"] in ("plate", "upright strip"):
        runs = "%d" % pc["run_ordered_px"]; over = "%.3f" % pc["run_over_widest_use"]
    else:
        runs = "none"; over = "not a run"
    way = WAYNAME[pc["way"]] if pc["kind"] in ("plate", "upright strip", "hollow border") else {"fixed": "scaled whole", "floor": "cropped"}[pc["kind"]]
    w("| `%s` | %s | %s | %d x %d | %s | %s | %s | %s | %s |" % (pid, pc["piece"], pc["picture"], pc["paint_px"][0], pc["paint_px"][1], way, runs, over, pc["cutter_delivers"], pc["made"]))
assert not any("not met" in pc["run_rule"] for pid, pc in rows)
w("")
ss = [(pid, pc) for pid, pc in rows if pc["run_rule"].startswith("run covers")]
w("Own run with under 10%% spare, accepted (G22): %s.\n" % "; ".join("`%s` %s (%.1f%% spare)" % (pid, pc["piece"], pc["spare_percent"]) for pid, pc in ss))
w("Also said plainly:\n")
w("- The locked map node is a painted piece, with the other three nodes (LR239 (1); G22 accepts it).")
w("- Whether way 3 looks machined beside the painted caps is UNKNOWN until the pilot shows it. Way 2 and way 4 are proved, or not, by the two proofs in section 6.")
w("- The widest uses on the iPad and the computer are my PROPOSAL; a wider use in a layout can move a piece from own run to way 1, or from way 1 to way 2. The script decides again each time it runs.")
w("")
w("## What I read and what I did not\n")
w("Read whole for this version: `lead/KIT-ORDER-UPDATE.md`, `lead/KIT-RULINGS.md`, `lead/KIT-GAP-RULINGS.md`, `lead/RULINGS-3.md` (G21, G22; for 3.1 the lines F12, I2, I3, I11), `lead/RULINGS-5.md` Part 6 (for 3.2 the lines L2, L15, L16), `second_pass_integrator/number_map.md`, `dk_compose/kit/gaps_run.md`, `dk_compose/kit/gaps_menus.md`, row LR301 of `rulings_drafter_screens/rows.md`. Opened: the Round 3 PA4 clean picture and its prompt. For 3.2 also: `dk_compose/parts/parts.json`, the two tab parts, the Store picture `out/_example_store/buy_upright_phone.webp`, and how `compose.py` lays a plate. Not opened: K15 itself (I found no file of it). Checked on the plan: SCREENS-menus lines 477 and 519, SCREENS-run lines 1047 and 1048, GAME-PLAN-systems lines 121 to 124.\n")
w("From version 1 (unchanged): read whole BRIEF.md, the pilot's notes, LR223, LR229, GAME-PLAN-settings sections 1 and 4; SCREENS-run, SCREENS-menus and GAME-PLAN-text in part with word sweeps, not line by line (the two gap readers have since read them line by line). Look boxes were measured only on UI17-1 and the pilot's cuts; sizes marked by eye are within 20 to 30%. Not opened: CO7, the Round 3 weapon and relic sheets, the MU sheets, UI60, UI74, most sideways and iPad takes.\n")
w("Not done: no prompt was tried and no picture was generated. The plain runs rest on widest uses that are partly my PROPOSAL.\n")
w("Files, all in `dk_compose/kit/`: `KIT-PARTS.md` (this file), `kit_parts.json` (the data), `build_kit.py` (holds the list and the rulings' numbers; run it and it writes the other three), `CHANGES.md`. Beside them: `kit_parts_v31.json`, `KIT-PARTS_v31.md` and `CHANGES_v31.md`, revision 3.1 as it was sent, working labels and all; the script reads them to check 3.2 against 3.1. `tab_selected_laid_before_0311.png` is the crop the join readings of section 6 rest on. Versions 1 to 3 are in `dk_decisions/round7/kit_parts_lister/`.")
md = "\n".join(L) + "\n"
assert "!" not in md.replace("![", ""), [l for l in md.split("\n") if "!" in l][:3]
open(os.path.join(HERE, "KIT-PARTS.md"), "w").write(md)

V3_SHOWN = {"header.plate": (2, 3), "button.iron": (6, 7), "chip": (8, 9), "plate.stat": (8, 8)}   # read from KIT-PARTS_v3.md, sections 1 and 8
SPARE_LINE = "; ".join("`%s` %s %d%% and %d%%, now %.1f%%" % (p_["id"], pc_["piece"], V3_SHOWN[p_["id"]][0], V3_SHOWN[p_["id"]][1], pc_["spare_percent"])
                       for p_ in D["parts"] for pc_ in p_["pieces"] if "spare_percent" in pc_)
def md_diff(old, new):
    """Lines that differ between two texts, each with the heading it stands under. -> [(heading, kind, start of the line)]"""
    a_, b_ = old.split("\n"), new.split("\n"); found = []
    head = lambda lines, n_: next((l_.lstrip("# ") for l_ in reversed(lines[:n_ + 1]) if l_.startswith("#")), "the top")
    cut = lambda l_: "Key to the working labels (the key line itself)" if OLD_LABEL.search(l_) else ((l_[:70] + " ...") if len(l_) > 74 else l_)
    for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a_, b_, autojunk=False).get_opcodes():
        if tag == "equal": continue
        for n_ in range(j1, j2):
            if b_[n_].strip(): found.append((head(b_, n_), "new" if tag == "insert" or n_ - j1 >= i2 - i1 else "changed", cut(b_[n_])))
        for n_ in range(i1 + (j2 - j1), i2):
            if a_[n_].strip(): found.append((head(a_, n_), "gone", cut(a_[n_])))
    return found
cell = lambda v_: (v_ if isinstance(v_, str) else json.dumps(v_)).replace("|", "/")
def was_now(old, new):
    if old is None: return "not there", cell(new)
    if new is None: return cell(old), "gone"
    if isinstance(old, str) and isinstance(new, str) and new.startswith(old): return "the same without its end", "added at the end: " + cell(new[len(old):].strip())
    return cell(old), cell(new)
MD_SWAPS = CH_SWAPS = MDD = None
if os.path.exists(V31M):
    old_md, MD_SWAPS = relabel(open(V31M).read()); MDD = md_diff(old_md, md)
LEFT = dict((n_, sum(1 for l_ in t_.split("\n") if OLD_LABEL.search(l_))) for n_, t_ in (("build_kit.py", open(os.path.join(HERE, "build_kit.py")).read()), ("kit_parts.json", open(os.path.join(HERE, "kit_parts.json")).read()), ("KIT-PARTS.md", md)))
assert LEFT == {"build_kit.py": 1, "kit_parts.json": 0, "KIT-PARTS.md": 1}, LEFT
if os.path.exists(V31C):
    CH_SWAPS = relabel(open(V31C).read())[1]
CH32[:0] = [("Labels: every working label in every line the script writes is now its final ruling number (LR238 to LR246, LR301, LR308, LR312, LR314). Swaps, MEASURED: %d in the script's own lines (counted once, when they were swapped); in the 3.1 files as sent, counted by the script, %s in `kit_parts.json`, %s in `KIT-PARTS.md`, %s in `CHANGES.md`. Lines still holding a working label after this build: `build_kit.py` %d (the key line), `KIT-PARTS.md` %d (the key line), `CHANGES.md` 1 (the key line), `kit_parts.json` %d. The script counts them at every build and stops if a count is off. G, F, I and L item numbers are as they were." % (SRC_SWAPS, JSON_SWAPS, MD_SWAPS, CH_SWAPS, LEFT["build_kit.py"], LEFT["KIT-PARTS.md"], LEFT["kit_parts.json"]), "the lead's 3:06 AM mail, item 1; `second_pass_integrator/number_map.md`")]
CH32 += [("Section 6, the painter: the line for a pair gains the words for the tab pair (no rivet, stud or gem on either plate; the same plain cut corners; the gold plate differs only in its face and its line).", "L15 (2)"),
         ("Section 6, the cutter, new check 11 (the two last checks are now 13 and 14): where a cap meets the plain run there is no edge the eye finds at phone size, for every piece with a run. The measure is a PROPOSAL: one column against the next, in three bands of rows, within 2 pt of the join, CIE76 dE 2 or less. The lead's measure (4 px columns each side, one mean) was run first: on the cut part `tab.selected` it reads %.2f at the left join and %.2f at the right; as laid in the Store picture before 3:11 AM, %.2f and %.2f; on the picture rendered again at 3:11 AM, %.2f and %.2f. It passed a join where the eye found a hard edge and failed one where the eye found none, so check 11 uses the other measure. The readings and their limits are in section 6." % tuple(JR["lead, selected part"] + JR["lead, store before"] + JR["lead, store after"]), "L16 (b); the lead's 3:06 AM mail, item 4"),
         ("Section 6, the cutter, new check 12: the selected tab plate has no rivet or stud (PROPOSAL for the test: inside the face, more than %d px from any edge of the %d x %d px piece, 12 pt at 52 pt high, the plate is plain run only). K15's look is UNKNOWN to me, so both cases are written: K15 stands if its selected plate passes; if not, the selected plate is painted again at the same size on the same picture." % (TAB_12PT, TAB_PX[0], TAB_PX[1]), "L15 (2); the lead's 3:06 AM mail, item 2"),
         ("Section 7: one new settled line (tabs, badge, join). Three new open lines at the end: K15's selected plate; the badge's px per pt at Text size 150%; the join measure is tried on one pair only.", "L2, L15, L16 (b)"),
         ("The top of `KIT-PARTS.md` and of this file: the version, the rulings followed, and the key line. `What I read` names `lead/RULINGS-5.md` Part 6, the number map and the compose tool's files opened for the join. The `Files` line names the three 3.1 files kept beside the script for the check.", "the lead's 3:06 AM mail"),
         ("The version 1 to version 2 text, kept inside the script: its labels are swapped; its sentence that named the working numbers now reads `LR238 to LR246 are in ...`; its heading no longer says `not rewritten`.", "the lead's 3:06 AM mail, item 1")]
C = ["# Changes to the kit order\n",
     "Kit parts lister, %s. Newest first: 3.1 to 3.2, then version 3 to 3.1, version 2 to version 3, and version 1 to version 2. One line per change, with the ruling it follows. L2, L15 and L16 are in `lead/RULINGS-5.md` Part 6; F12, I2, I3, I11, G21 and G22 in `lead/RULINGS-3.md`. The lines are written by `build_kit.py`. In the three older sections only the labels changed: they are the final ruling numbers now.\n" % NOW,
     KEY + "\n",
     "## Version 3.1 to 3.2\n",
     "Labels, words and tests only. No picture, K number, key colour, canvas, piece name, paint size, way, run, spare, state, count or icon differs from 3.1: %s. Counts, as in version 3 and 3.1: parts %d; states %d (painted %d, by code %d); painted pieces %d; kit pictures %d; icon pictures %d; generator pictures %d.\n" % ("checked by script against `kit_parts_v31.json`, its labels swapped first" if DIFF32 is not None else "NOT checked in this build, because `kit_parts_v31.json` is not beside the script", S["parts"], S["states"], S["states_painted"], S["states_by_code"], S["painted_pieces"], S["kit_pictures"], S["icon_pictures"], S["generator_pictures"]),
     "| # | change | ruling |", "|---|---|---|"] + ["| %d | %s | %s |" % (n, t, r) for n, (t, r) in enumerate(CH32, 1)] + [""]
if DIFF32 is not None:
    C += ["Every field of `kit_parts.json` that differs from 3.1, found by the script (labels swapped first): %d.\n" % len(DIFF32), "| # | field | 3.1 | 3.2 |", "|---|---|---|---|"]
    C += ["| %d | `%s` | %s | %s |" % ((n, ".".join(str(x_) for x_ in pa)) + was_now(o_, n_)) for n, (pa, o_, n_) in enumerate(DIFF32, 1)] + [""]
if MDD is not None:
    C += ["Every line of `KIT-PARTS.md` that differs from 3.1, found by the script (labels swapped first): %d changed, %d new, %d gone. Each is shown by the heading it stands under and its first words.\n" % tuple(sum(1 for x_ in MDD if x_[1] == k_) for k_ in ("changed", "new", "gone")),
          "| # | under | kind | the line begins |", "|---|---|---|---|"] + ["| %d | %s | %s | %s |" % (n, h_, k_, cell(l_).replace("`", "")) for n, (h_, k_, l_) in enumerate(MDD, 1)] + [""]
OLDER_AT = len(C)
C += [
     "## Version 3 to 3.1\n",
     "Labels and words only. No picture, K number, paint size or piece name changed (checked by script against `kit_parts_v3.json`). Counts are those of version 3.\n",
     "| # | change | ruling |", "|---|---|---|"] + ["| %d | %s | %s |" % (n, t.replace("{SPARE}", SPARE_LINE), r) for n, (t, r) in enumerate(CH31, 1)] + ["",
     "## Version 2 to version 3\n",
     "Counts, version 2 then version 3 (version 3 read from `kit_parts.json`): parts 67, %d; states 171, %d (painted 82, %d; by code 89, %d); painted pieces 89, %d; kit pictures 30, %d; icon pictures 9, %d; generator pictures 39, %d. Pieces left `not met`: 34, 0.\n" % (S["parts"], S["states"], S["states_painted"], S["states_by_code"], S["painted_pieces"], S["kit_pictures"], S["icon_pictures"], S["generator_pictures"]),
     "Pictures in the order: %s. Numbers left empty: %s. First pilot, unchanged: %s.\n" % (", ".join(pics), ", ".join(S["freed_picture_numbers"]), ", ".join(D["pilot_pictures"])),
     "| # | change | ruling |", "|---|---|---|"]
CH3 += [("Section 1b: the three fills and `centres too long for one picture` are new by-code lines; the Slider and the Best-lord bar name the fill by code; the Supplies cards line names the one haunch drawing.", "G22 (5), G21"),
        ("Section 6: the painter's line for fills is gone; lines for short-run pieces and for the Roast Haunch are new. The cutter's checks gain what to deliver per way, a join check for way 1, a row check for way 3, and the first pilot's two proofs by code (`button.iron` rebuilt from `floor.iron` beside its own run; the K01 panel at its largest use on the iPad and the computer).", "G22, RULINGS-3 task 5"),
        ("Section 7: the Heal card question is closed (G21). New open lines: whether way 3 looks machined; the computer size shown for 14 plates; where the haunch's picture sits.", "G21, G22"),
        ("Section 8 is now a table of every painted piece: way, run, what the cutter delivers, how code makes the centre. The `three ways out` text is gone; the lead ruled it.", "G22"),
        ("Kept as they were: the locked map node painted; the five pieces with under 10% spare.", "G22, last lines")]
for n, (t, r) in enumerate(CH3, 1):
    C.append("| %d | %s | %s |" % (n, t, r))
C += ["", "Version 2 is kept in my folder as `KIT-PARTS_v2.md`, `kit_parts_v2.json`, `build_kit_v2.py` and `CHANGES_v2.md`.", "",
      "## Version 1 to version 2 (as sent; only its labels are now the final ruling numbers)\n", V2_CHANGES.split("\n", 1)[1].strip()]
if os.path.exists(V31C):                # the three older sections against 3.1's CHANGES.md, labels swapped first
    old_c = relabel(open(V31C).read())[0]; CDD = md_diff(old_c[old_c.index("## Version 3 to 3.1"):], "\n".join(C[OLDER_AT:]) + "\n")
    C[OLDER_AT:OLDER_AT] = ["Every line of the three older sections below that differs from 3.1's `CHANGES.md`, found by the script (labels swapped first): %d.%s\n" % (len(CDD), "".join(" %s, under `%s`: `%s`" % (k_.capitalize(), h_, l_.replace("`", "")) + "." for h_, k_, l_ in CDD))]
ctext = "\n".join(C) + "\n"
LEFT["CHANGES.md"] = sum(1 for l_ in ctext.split("\n") if OLD_LABEL.search(l_))
assert LEFT["CHANGES.md"] == 1 and "!" not in ctext, LEFT
open(os.path.join(HERE, "CHANGES.md"), "w").write(ctext)
print("lines holding a working label (the key line of each file; none in kit_parts.json):", json.dumps(LEFT))
print("3.2 against 3.1: pictures, K numbers, canvases, piece names, paint sizes, ways, runs, states, counts, icons the same: %s; fields of kit_parts.json that differ: %s; lines of KIT-PARTS.md that differ: %s" % ("yes" if DIFF32 is not None else "NOT CHECKED", len(DIFF32) if DIFF32 is not None else "?", len(MDD) if MDD is not None else "?"))
print(json.dumps(S))
