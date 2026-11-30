# plan_gaps_reader_a: Plan gaps, README lines 221 to 272

Written Nov 30, 2026, shortly after midnight MT. Source: `/home/user/workspace/r6_drafts/references/drafts/round-6/README.md`, lines 223 to 272 (221 is the heading, 222 is blank). Plan read at `/home/user/workspace/tdr_r6` (e11161a). Nothing edited outside this folder.

## Counts (MEASURED, `build.py` in this folder)

- 50 gap lines, grouped into 34 gaps. Every line 223 to 272 is covered once.
- 19 need a ruling. 12 need none (5 of those want only an entry or tool correction). 3 are studied by other helpers (one line each).
- 1 answer of the run is wrong: UI67-3 m3 take 2 (line 230). 2 are weak: UI71-3 m2 scored on m1's boxes (line 250); LB12-1 passing at exactly 0.65 with mirrored 0.70 (line 272).
- 0 marked E. None needs Brandon alone. One touches his words (see gap on lines 240 and 246).

Full table: `gaps.jsonl` (keys: line, codes, gap, run_did, plan_says, verdict, needs_ruling, proposed_ruling, pictures_change, for_brandon, sure).

## What I did not get to

- I opened no picture. Every statement about a picture is STATED by the README or LANDED.json, not seen by me. The UI67-3 m3 verdict rests on the README's own numbers.
- I did not read competitor or guideline pages except one Android page. The proposed rulings here are tool and wording rulings, not design choices, apart from the empty-slot ring (lines 239) and the touch-box definition (244), which should be checked against Apple HIG and Material before they are written.
- I did not count how many pictures each ruling touches beyond entry counts by shape.
- UI71's 16 pt line: I found no list of Level Panel lines in SCREENS-menus.md in the time; only line 515's text-fit budget.

## Evidence

### Rulings and plan lines read (STATED by the files)

- LR125 (`game-plan/LEAD-RULINGS.md`): shape test covers the two phone shapes only; touch 48 pt; text 11 pt.
- LR141: kept pictures stand as look references; the build sizes controls from the rule.
- `prompts/08-round-6-the-fixes.md` line 129: upright crop is the fixed band y 130 to 1852, bands hold background only. Line 131: a redrawn HUD shows UI56-1 and the corrected Pause rows. Line 155: Kept pictures, a touch or text test on an unnamed control is measured and written, not a fault. Line 156: one retake, then show the better take with the fault. Line 84: what follows uses the better take.
- LR159: export list; opaque is stated for the web manifest entries; the monochrome layer is listed with no alpha rule.
- LR126: fog thresholds; tool masks by colour only and lists unmasked parts beside the reading. No box positions.
- LR160, LR161, LR162, LR165: mark edges; neutral effects have no countdown; stills never set timing.
- LR177: chest has no figures or wings. LR197: amber or iron for harmless boss fire. LR183: lord phases scored on best of plain and mirrored. LR188: lords mirrored in play.
- LR102, LR152: UI28 moment 2 fixture label.

### Measured by me

- Entry counts by shape and action, from `references/ROUND6-ENTRIES.json` (UI codes): upright draw again 46, sideways draw again 35, computer edit 34, iPad edit 32, sideways edit 23, iPad draw again 18, upright edit 16, computer draw again 15, by code 59. So the missing computer and iPad shape test touches 99 entries; the upright crop rule touches 46.
- `LANDED.json`: UI67-3_m3_c take 1 fault (gear 45.0 pt), take 2 pass and shown. EN112-1 take 1 fault shown, take 2 fault (lower bowstring missing in both). EN122-2 take 1 and take 2 fault (lower string). UI69-3_m8_c take 1 and 2 fault (touch floor). LB12-1 take 1 pass. EN98-2_c pass.
- `clean/Rouge lite Game - Round 6 EN98-2_c - Clean - 1330x1183.webp`: header bytes `RIFF....WEBPVP8L`, so the file is lossless WebP.
- `research/round6/tools/outline_overlap.py` line 98 prints `overlap plain X mirrored Y`.
- Arithmetic on README line 230: gear at y 11 to 110 in a 794 px wide picture. 794 px stands for about 393 pt, so 1 pt is about 2.02 px and the gear spans about 5 to 54 pt from the top. A phone with a notch or island keeps a top inset of roughly 47 to 59 pt (STATED from memory of Apple's safe-area sizes, not re-read today). So the gear lies almost wholly in the inset. The README itself says it "sits inside a real phone's status-bar strip".
- `rg` for "crop ruling" and "1741" in LEAD-RULINGS.md: no hit. The 1741-row cap the README cites (line 247) is root's mail, not a written ruling. It is the edge of LR125's band: 794 / 0.456 = 1741, 794 / 0.466 = 1704.

### Read on the web

- https://developer.android.com/develop/ui/views/launch/icon_design_adaptive : the system tints the monochrome layer from the wallpaper; all layers are 108 by 108 dp. The page does not say the layer is read by alpha. UNKNOWN from this page; the README's claim that it is read by alpha is STATED by the run. The proposed ruling (white shape on clear) is safe either way.

## The gaps that matter most

1. Upright crop (lines 229, 230, 237, 243, 247). The plan has one fixed band and the generator does not respect it. The run made five different fixes. One ruling is needed. UI67-3 m3 take 2 should not stand as a pass.
2. Control size on drawn menus (240, 246, with 244, 245). The generator draws controls 20 to 30 percent small even when asked twice. LR141's look-reference clause covers kept run screens only.
3. Computer and iPad shape (236). No test exists; 99 entries.
4. Fog boxes and the selected seal's glow (248 to 250, 253). Tool preset is wrong; m3 fails by artefact on every shape.
5. Frostbow string (267). Plain and stronger both terminal faults for one thin line.

Also worth a line: LB12-1 (272) passes at exactly 0.65 plain with 0.70 mirrored; empty relic slots on the Resume card (239) differ between three entries.

## Proposed entry and tool corrections (no ruling needed)

- EN119-1 Change: drop "dark warm-red" (LR197).
- EN129-2 pass-in: second winged horse only (LR177).
- `mark_paint.py`: add LA4 sand to its floors; optionally draw FX12-4's first safe key.
- `fog_check.py`: retire PRESETS keep_land.
