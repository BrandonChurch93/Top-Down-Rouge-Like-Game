#!/usr/bin/env python3
"""Builds kit_parts.json and the part tables of KIT-PARTS.md from one list.
Run: python3 build_kit.py   (writes kit_parts.json and _tables.md beside it)"""
import json, collections, os
HERE = os.path.dirname(os.path.abspath(__file__))

MAG, GRN, EDGE = "magenta #FF00FF", "green #00FF00", "none (painted edge to edge)"
PARTS = []

def P(id, fam, what, states, screens, sizes, size_label, stretch, pieces, key, look, exists):
    st = []
    for tok in states.split():
        n, how = tok.split(":")
        st.append({"state": n.replace("_", " "), "how": {"p": "painted", "c": "by code from the painted piece"}[how]})
    PARTS.append(dict(id=id, family=fam, what=what, states=st, screens=screens,
                      drawn_pt=dict(zip(["upright_phone", "sideways_phone", "ipad", "computer_px"], sizes)),
                      size_label=size_label, stretch=stretch,
                      pieces=[dict(piece=p[0], paint_px=[p[1], p[2]], plain_centre=p[3]) for p in pieces],
                      key_colour=key, look=look, exists=exists))

ALLMENU = "every menu screen"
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

# ---------------------------------------------------------------- packing into generator pictures
CANVASES = [(1536, 1024), (1672, 941), (1024, 1536)]
GAP = 48

def fits(items, cw, ch):
    """Shelf pack; items = [(w,h)]; returns True if all fit with GAP margins."""
    x, y, rowh = GAP, GAP, 0
    for w, h in sorted(items, key=lambda t: (-t[1], -t[0])):
        if w + 2 * GAP > cw or h + 2 * GAP > ch:
            return False
        if x + w + GAP > cw:
            x, y, rowh = GAP, y + rowh + GAP, 0
        if y + h + GAP > ch:
            return False
        x += w + GAP
        rowh = max(rowh, h)
    return True

def best_canvas(items):
    for c in CANVASES:
        if fits(items, *c):
            return c
    return None

groups = collections.OrderedDict()
for p in PARTS:
    groups.setdefault((p["family"], p["key_colour"]), []).append(p)

SHEETS = []
for (fam, key), plist in groups.items():
    bins = []
    for p in plist:                      # a part's pieces stay together when they can
        sizes = [tuple(pc["paint_px"]) for pc in p["pieces"]]
        units = [[(p, pc)] for pc in p["pieces"]] if key != EDGE and not best_canvas(sizes) else [[(p, pc) for pc in p["pieces"]]]
        if key == EDGE:
            units = [[(p, pc)] for pc in p["pieces"]]
        for unit in units:
            usz = [tuple(pc["paint_px"]) for _, pc in unit]
            placed = False
            if key != EDGE:
                for b in bins:
                    if best_canvas([tuple(pc["paint_px"]) for _, pc in b] + usz):
                        b.extend(unit); placed = True; break
            if not placed:
                bins.append(list(unit))
    for b in bins:
        sz = [tuple(pc["paint_px"]) for _, pc in b]
        cv = (1536, 1024) if key == EDGE else best_canvas(sz)
        assert cv, (fam, sz)
        SHEETS.append(dict(family=fam, key_colour=key, canvas=list(cv), items=b))

# second pass: a thinly filled picture joins another picture of the same key colour when both still fit
def _area(s):
    return sum(pc["paint_px"][0] * pc["paint_px"][1] for _, pc in s["items"])
changed = True
while changed:
    changed = False
    for a in sorted(SHEETS, key=_area):
        if a["key_colour"] == EDGE or _area(a) > 0.30 * 1536 * 1024:
            continue
        for b in SHEETS:
            if b is a or b["key_colour"] != a["key_colour"]:
                continue
            cv = best_canvas([tuple(pc["paint_px"]) for _, pc in a["items"] + b["items"]])
            if cv:
                b["items"] += a["items"]; b["canvas"] = list(cv)
                b["family"] = b["family"] if a["family"] in b["family"].split("+") else b["family"] + "+" + a["family"]
                SHEETS.remove(a); changed = True
                break
        if changed:
            break

for i, s in enumerate(SHEETS, 1):
    s["sheet"] = "K%02d" % i
    for p, pc in s["items"]:
        pc["sheet"] = s["sheet"]
    area = sum(pc["paint_px"][0] * pc["paint_px"][1] for _, pc in s["items"])
    s["fill"] = round(area / (s["canvas"][0] * s["canvas"][1]), 2)

n_states = sum(len(p["states"]) for p in PARTS)
n_painted = sum(1 for p in PARTS for s in p["states"] if s["how"] == "painted")
n_pieces = sum(len(p["pieces"]) for p in PARTS)
summary = dict(parts=len(PARTS), states=n_states, states_painted=n_painted, states_by_code=n_states - n_painted,
               painted_pieces=n_pieces, kit_pictures=len(SHEETS))

out = dict(
    note="Kit parts order for the composed screens. Sizes in pt (computer in px at 1x on 1920 x 1080). Paint sizes in px. See KIT-PARTS.md for labels, icons, art, words for the generator and gaps.",
    shapes=dict(upright_phone="393 x 852 pt at 3x", sideways_phone="852 x 393 pt at 3x", ipad="1024 x 768 pt at 2x", computer="1920 x 1080 px at 1x"),
    paint_rule="about 6 px per pt of the largest drawn size (twice the phone's 3 px per pt); never under 180 px on the short side",
    summary=summary,
    pictures=[dict(sheet=s["sheet"], family=s["family"], key_colour=s["key_colour"], canvas_px=s["canvas"], filled=s["fill"],
                   pieces=["%s:%s %dx%d" % (p["id"], pc["piece"], pc["paint_px"][0], pc["paint_px"][1]) for p, pc in s["items"]]) for s in SHEETS],
    parts=PARTS)
json.dump(out, open(os.path.join(HERE, "kit_parts.json"), "w"), indent=1)

# ---------------------------------------------------------------- tables for the notes
FAMNAME = collections.OrderedDict([("panels", "Panels, headers, dividers"), ("floors", "Floors (plain fields)"), ("seals", "Seals and crest"),
    ("buttons", "Buttons, tabs, chips"), ("bars", "Bars: tracks, fills, marks"), ("controls", "Settings controls"),
    ("pills", "Pills, badges, plates, tooltip"), ("ribbons", "Ribbons and banners"), ("cards", "Cards, slots, rows"),
    ("cards_cosmetic", "Bought card frames"), ("map", "Map"), ("touch", "Touch steering"), ("glyphs", "Controller and key caps")])
L = []
for fam, title in FAMNAME.items():
    ps = [p for p in PARTS if p["family"] == fam]
    L.append("\n### %s (%d parts)\n" % (title, len(ps)))
    L.append("| id | what it is | states | screens | drawn size, pt: upright phone; sideways phone; iPad; computer (px) | stretch | paint size px, plain centre | key colour | look | exists today | picture |")
    L.append("|---|---|---|---|---|---|---|---|---|---|---|")
    for p in ps:
        painted = ", ".join(s["state"] for s in p["states"] if s["how"] == "painted")
        coded = ", ".join(s["state"] for s in p["states"] if s["how"] != "painted")
        st = "painted: " + painted + ("; by code: " + coded if coded else "")
        d = p["drawn_pt"]
        size = "%s; %s; %s; %s. %s" % (d["upright_phone"], d["sideways_phone"], d["ipad"], d["computer_px"], p["size_label"])
        if len(p["pieces"]) > 3 and len(set(tuple(pc["paint_px"]) for pc in p["pieces"])) == 1:
            pc = p["pieces"][0]
            paint = "%d pieces, each %d x %d (%s)" % (len(p["pieces"]), pc["paint_px"][0], pc["paint_px"][1], pc["plain_centre"])
        else:
            paint = "; ".join("%s %d x %d (%s)" % (pc["piece"], pc["paint_px"][0], pc["paint_px"][1], pc["plain_centre"]) for pc in p["pieces"])
        sheets = ", ".join(sorted(set(pc["sheet"] for pc in p["pieces"])))
        L.append("| `%s` | %s | %s | %s | %s | %s | %s | %s | %s | %s | %s |" % (p["id"], p["what"], st, p["screens"], size, p["stretch"], paint, p["key_colour"], p["look"], p["exists"], sheets))
L.append("\n### The kit pictures (%d)\n" % len(SHEETS))
L.append("| picture | family | key colour | canvas px | filled | pieces |")
L.append("|---|---|---|---|---|---|")
for s in SHEETS:
    L.append("| %s | %s | %s | %d x %d | %d%% | %s |" % (s["sheet"], " and ".join(FAMNAME[f] for f in s["family"].split("+")), s["key_colour"], s["canvas"][0], s["canvas"][1], round(s["fill"] * 100),
             "; ".join("`%s` %s %d x %d" % (p["id"], pc["piece"], pc["paint_px"][0], pc["paint_px"][1]) for p, pc in s["items"])))
open(os.path.join(HERE, "_tables.md"), "w").write("\n".join(L) + "\n")
print(json.dumps(summary))
ex = collections.Counter()
for p in PARTS:
    e = p["exists"]
    ex["never" if e.startswith("never") else ("flat red only" if "flat red" in e else ("no blank" if e.startswith("only") or e.startswith("drawn as") or e.startswith("On exists") else "exists"))] += 1
print(dict(ex))
for s in SHEETS:
    print(s["sheet"], s["family"], s["key_colour"].split()[0], s["canvas"], s["fill"], len(s["items"]))
