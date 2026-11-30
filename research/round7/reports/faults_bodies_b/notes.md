# faults_bodies_b: 13 terminal pictures of Group 2 (bodies)

Written Nov 30, 2026, shortly after midnight MT. All 13 pictures done, briefly. Per-picture rows: `faults.jsonl` in this folder.

## Counts by class

- C (wrong way for the job): 7. EN112-1, EN116-1, EN120-2, EN122-2, EN126-1, EN126-2, EN127-2.
- A (test is wrong): 4. EN113-1, EN114-3, EN119-1, EN129-1.
- D (entry contradicts itself): 1. EN117-1.
- B (miss by a hair): 1. EN122-1.
- E, F: none.

## What I did

- Read all 11 entries with `python3 research/round6/tools/entry.py <code>` (MEASURED: ran it).
- Read both takes' LANDED.json rows for all 13 (MEASURED) and the prompts of EN112-1 and EN113-1 only (the rest: not read, time).
- Built one sheet per picture: Round 5 stamped tile, take 1, take 2, each at 700 px and at 178 px on mid grey. Script `sheet.py`, sheets `sheet_<PIC>.jpg` here. Opened all 13 (MEASURED by eye).
- Ran one tool: `lord_phase_check.py outline` for EN116-1 against the EN62-1 clean original.
- Ran one rough scan of my own on EN122-1 take 2 (gap between club underside and horn tips).

## The three main causes

1. Hairlines and fixed sizes asked of the generator (7 of 13). Bowstrings (EN112-1, EN122-2, EN126-2, and EN117-1), a chain (EN127-2), a 2x area ratio (EN120-2), two equal slabs (EN126-1). MEASURED by eye: the Draugr's lower string is missing in Round 5, in take 1 and in take 2 of both the plain and the stronger form; five drawings, no string. Words do not fix this.
2. Tests that measure something the picture cannot show or the entry never defines (4 of 13). "Core" of a winged body has no anchor points (EN113-1, EN114-3; STATED in LANDED.json that EN108-1 failed the same line). Four crossing gold rings to be traced apart at 148 px (EN129-1). A far-side wing in a side view (EN119-1).
3. Stronger forms drawn on plain bodies that had not passed (4 of 13). MEASURED in LANDED.json: the shown takes of EN106-1, EN110-1, EN99-1 and EN112-1 are all "fault", yet EN117-1, EN120-2, EN126-1 and EN122-2 were drawn on them. Each entry says "drawn after the Round 6 take of the plain body has passed". So EN126-1 must "match the plain 1.5 L slab" when the plain slab is 0.427 of body length (STATED), and EN122-2 must keep a "repaired string path" that was never repaired.

## The one change of method

Split every fix into paint and geometry. The generator paints masses, materials and colour. A script does everything the test states in pixels: strings as straight lines between three tagged anchors, part scaling to a stated ratio, part copies, floor channels, and pasting the good part of one take onto the other. And prove the test on a by-code mock (the black outline, the anchors) before any drawing, so a test that cannot pass is found before two takes are spent. This would have landed or avoided 11 of the 13 (all but EN116-1's mantle and EN119-1). A second rule goes with it: no stronger form is drawn until its plain has passed.

## How far each ruling reaches (counts from ROUND6-ENTRIES.json, MEASURED)

- String by code: 4 entries have "string" in the test (EN106-1, EN112-1, EN122-2, EN126-2) plus EN117-1 ("tension paths") = 5 bow bodies in Round 6. Every attack strip of those archers will need the same string, so one by-code string tool serves all Marksman bows.
- Core and wingspan: 6 entries have "wingspan" in the test (EN106-2, EN108-1, EN110-2, EN113-1, EN114-3, AT171-1). Three of them are terminal on that line (EN108-1, EN113-1, EN114-3).

## The Skylord size question (EN113-1, EN114-3), for Project Planner

- STATED, `game-plan/ENEMIES-bosses.md` line 235: sizes assume a core body of about 1.6 to 1.85 L; wide wings (2.40 L) "extend beyond that core span ... and never shrink the core body inside a fixed box (PROPOSAL)".
- STATED, LANDED.json: the four takes gave core/span of 0.56, 0.52 (Matriarch) and 0.57, 0.54 (Ember Wyrm). The test needs 0.60 to 0.74.
- So the pair 1.60 L and 2.40 L cannot both hold on a dragon drawn with spread wings. Two ways out: (a) scale by the core (1.60 L) and let the span be about 2.8 to 3.1 L; (b) keep the span at 2.40 L and write the core down as about 1.25 to 1.40 L. Way (a) follows line 235 and keeps hit sizes as the kits assume. Way (b) keeps the body inside the screen share already planned. UNKNOWN: which the attack strips were sized for. I did not measure the cores myself; the anchors are a judgment call.

## Anything odd

- EN116-1: the entry says the outline must be "lower and narrower than EN62-1", but the tool matches the two masks by area (its own docstring, lines 16 to 19), so lower and narrower cannot change the score. Only a different shape can. MEASURED: take 1 0.71, take 2 0.77, line 0.64. The 0.64 line is the highest value among Round 5's passed lords (STATED, ENEMIES-lords.md line 39), stricter than the 0.72 line for phase I.
- EN117-1: the Test wants strings "via the draw hand", the Keep wants the rest pose. MEASURED by eye in take 1: the free hand hangs at the hip.
- EN122-1: the edit raised the club overhead, a change of pose. It is what opened the notch, and it looks right, but later strips that start from "club on the shoulder" should know.
- EN127-2: the trailing coffer in take 2 hangs in the air at saddle height on a long chain. It passes the gap line but may read as floating. Worth a look before composing.
- EN126-2 take 2: the rear mask hangs from a thread that rises to nothing. I recommend take 1 as the base for that reason.
- The second bowstring as a stronger-form cue (EN117-1, EN126-2) is two 1 px lines at game size. Even drawn perfectly it is a weak cue on a phone. Not checked against competitors (no time).

## Not done

- No competitor or guideline reading; these 13 are tool and method faults, not design choices, except the string cue above.
- Prompts read for 2 of 13 pictures only.
- Numbers for EN113-1, EN114-3, EN120-2, EN126-1 are STATED from LANDED.json, not re-measured.
- The EN122-1 gap scan is rough: it reads the first gap under the club in each column and may catch chain loops or fingers.
- Did not check that takes 1 and 2 of EN127-2 line up pixel for pixel.

## Least sure

1. EN119-1 (A, low): depends on reading "per visible side" as the near side only.
2. EN116-1 (C, medium): could equally be ruled A by lifting the line to 0.72, the phase I line.
3. EN120-2 (C, medium): the 1.3 to 1.4x is a hand estimate against a plain sphere that is itself to be redrawn.

## Paths

- `/home/user/workspace/dk_decisions/round7/faults_bodies_b/faults.jsonl`
- `/home/user/workspace/dk_decisions/round7/faults_bodies_b/notes.md`
- `/home/user/workspace/dk_decisions/round7/faults_bodies_b/sheet_<PIC>.jpg`, `zoom_a.jpg`, `sheet.py`
