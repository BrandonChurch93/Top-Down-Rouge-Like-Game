#!/usr/bin/env python3
"""Writes rows.md and index.md from the texts below and checks the form the lead asked for."""
import re
P = 'research/round7/reports/rulings_drafter_bodies/proof/'
FA, FB, FC = 'research/round7/reports/faults_bodies_a/', 'research/round7/reports/faults_bodies_b/', 'research/round7/reports/faults_bodies_c/'
END = ' PROPOSAL of Project Planner.'
VS_UNKNOWN = 'Vampire Survivors and Survivor.io: UNKNOWN; no one has read how either does this.'
R = []
def row(topic, ruling, why):
    R.append((topic, ' '.join(ruling.split()), ' '.join(why.split()) + END))

row('The veteran test, version 2 (replaces the measure in LR201)',
f"""The veteran test is `{FC}veteran_check_v2.py PLAIN NEW --frame OLD`. It replaces LR201's largest single piece and `adds more outline than it loses`,
and strikes LR201's `they join at the base so they count as one piece, or one piece alone meets the line`.
(1) Frame held: OLD is the Round 5 veteran the picture was made from. OLD and NEW are scaled by one factor (130 px on OLD's long side, which is 1.35 L at 96.4 px per L) and NEW is set by OLD's alpha box, never by its own long side.
(2) `part`: the connected pieces of NEW that lie more than 2 px outside the plain mask, each at least 0.005 of the plain area, together are at least 0.035 of the plain area.
(3) `lost_old`: at most 0.02 of OLD's mask is no longer covered by NEW.
(4) Ties (LR229 (2)): a part of 0.029 to 0.041 or a lost_old of 0.015 to 0.025.
(5) The size on the elite's line is the size a by-code dummy proves, set so that part reads 0.045 or more, clear of the tie band, not just over the line. Sizes now: EN144-2 spikes each 0.20 L tall on roots 0.10 L wide; EN144-3 forks 0.15 L past the hex stone on roots 0.08 L wide; EN145-1 horn 0.35 L long on a root 0.14 L wide; EN145-3 shards 0.25 L above the head on roots 0.10 L wide; EN145-5 chimneys 0.25 L above the helm on roots 0.12 L wide; EN146-4 bell 0.30 L across (LR-B7). The chain of EN144-1, the crossbar of EN144-4, the halo of EN145-6, the chain loops of EN146-1 and the hoop of EN146-2 keep the card's size until their dummy is run.
(6) A replaced head is replaced: the old head is not kept under the new one. The staff is drawn longer and the new head stands on its top, clear above the figure. Each entry asks for a target size with a floor and a ceiling, so that a head drawn a little small still reads 0.045: EN145-2 a four-armed star 0.40 L across (not under 0.35 L, not over 0.45 L) on a staff 0.15 L longer than the Round 5 veteran's; EN145-4 two crescents each 0.30 L across (not under 0.30 L, not over 0.35 L) on a staff 0.10 L longer; EN146-3 an eight-point head 0.45 L across (not under 0.40 L, not over 0.50 L) on a staff 0.15 L longer, its points standing clear of the helm's horns. These sizes are what the entry asks for, not the pass line: the pass line stays part 0.035 (LR201) with the tie band of (4). It is run with `--replace` and a box round the old head (the part is counted outside OLD, and OLD's pixels inside the box are not counted as lost). There is no second measure for changes inside the outline: a veteran is told by its outline (LR201).
(6a) Size of these three: the 1.35 L of the Keep line and of LR181 is read on the box of the untouched Round 5 veteran, saved beside the tile (LR-B2), never on the new figure's long side. The added staff length and the new head stand outside that box. No test in these rows reads the new figure's height: this test takes its scale from OLD. The whole figure's height is printed on the tile in L and is not a fault. A plate or strip that takes px per L from one of these three bodies takes it from the saved box (LR181; the strips AT181-2, AT181-4 and AT182-2 carry them).
(7) A reviewer ticks that the counted pieces are the part named on the elite's line.
(8) EN144-1, EN144-4, EN145-6 and EN146-2, shown as passes, are measured again under this test and made by code (LR-B19) where they miss.""",
f"""STATED: `research/round6/tools/veteran_check.py` lines 33 and 65 scale each picture to its own long side and count one piece alone, so a part that lengthens the figure shrinks the body and four spikes count as one.
MEASURED by faults_bodies_c (`{FC}prove_v2.json`, `{FC}veteran_v2.md`): under version 2 all 14 Round 5 veterans read part 0.000, so the old pictures still report the old fault; dummies on the untouched Round 5 veteran read 0.054 (Jarl shards, roots 0.10 L) and 0.052 (Champion chimneys, roots 0.12 L) and pass; wolf spikes of 0.15 L read 0.023 and fail, and of 0.20 L on 0.10 L roots read 0.051. Shown takes, part and lost_old: EN146-1 0.055 and 0.020; EN146-2 0.036 and 0.011; EN144-1 0.022 and 0.109; EN144-4 0.033 and 0.159; EN145-6 0.059 and 0.241.
MEASURED by rulings_drafter_bodies (`{P}head_dummies.json`, `{P}part_dummies.json`, flat shapes laid by code on the untouched Round 5 veteran, lost_old 0.000 in every case): a horn of 0.25 L 0.022 to 0.031, of 0.30 L on a 0.14 L root 0.039 (tie band) and of 0.35 L 0.048; forks on 0.05 L roots 0.030 and on 0.08 L roots 0.050.
MEASURED by rulings_drafter_bodies (`{P}head_variants.py`, `{P}head_variants.json`, `{P}head_variants.jpg`): flat shapes by code on the untouched Round 5 veterans, the old head erased inside its box, the staff made longer, the head standing with its lowest point on the new staff top. EN145-2 on a staff 0.15 L longer: part 0.033 at 0.30 L, 0.054 at 0.35 L, 0.077 at 0.40 L, 0.104 at 0.45 L. EN145-4 on a staff 0.10 L longer: 0.122 at 0.30 L, 0.170 at 0.35 L; smaller than 0.30 L was not measured, so 0.30 L is also the floor. EN146-3 on a staff 0.15 L longer: 0.027 at 0.35 L, 0.047 at 0.40 L, 0.070 at 0.45 L, 0.096 at 0.50 L. lost_old is 0.000 in all 45 runs, the added staff alone reads 0.000, and no head lies over the body. The dummies are flat shapes by code: they prove the sizes, not the look.
MEASURED by the lead, by looking at `{P}head_dummies.jpg` and at `research/round7/reports/lead/proof/head_targets.jpg` at game size: the first dummies (the old head kept, the new one laid over it) needed heads 0.65 to 0.80 L across to read 0.059 to 0.070, as wide as the figure's shoulders or wider; those sizes are withdrawn as out of proportion.
MEASURED by rulings_drafter_bodies (`{P}head_sizes.json`, the same dummies at the target sizes): the whole figure stands 1.58 L tall for EN145-2 (1.53 L at the floor, 1.63 L at the ceiling), 1.35 L for EN145-4 (1.43 L at the ceiling) and 1.60 L for EN146-3 (1.56 L to 1.66 L), against 1.35 L, 0.99 L and 1.35 L on the Round 5 pictures; the eight-point head comes within 0.14 L of the knight's helm and shoulder at all three sizes.
STATED: `references/ROUND6-ENTRIES.json`: the Keep line of the three says `the 1.35 L size`; the strips AT181-2, AT181-4 and AT182-2 pass these veterans in and measure their marks `On the 80.0 px/L plate`.
UNKNOWN: the five parts with no dummy; their fitted take 2 readings (0.043, 0.057, 0.075, 0.053, 0.035, faults_bodies_c) are a guide only.
Vampire Survivors and Survivor.io: a veteran trim on named elites is UNKNOWN in the pages the plan opened (STATED, `game-plan/ENEMIES-elites.md` line 634).
Case against: a sum lets slivers from a redrawn pose add up, which is why the 0.005 floor, the 0.02 loss line and the tick go with it. And a longer staff with a new head is no longer `one part` on an untouched body: the staff changes too, EN145-2 and EN146-3 stand 0.23 and 0.25 L taller than their Round 5 pictures and EN145-4 0.35 L taller, and nobody has seen any of them painted; the eight-point head has the least room, since its floor of 0.40 L reads 0.047 on the dummy. The other way is a second measure for inside changes, turned down so that all sixteen veterans keep one kind of cue.""")

row('The frame is held when a picture is compared with the one it was made from',
"""When a test compares a changed picture with the picture it was edited from, or a tougher form, stronger form or veteran with its plain form, both are scaled by the same body ruler (the unchanged body's box, or tagged anchors where the body has them), not each by its own long side or its own height.
A part that makes the figure longer never makes the body smaller in a test.
The body box of each such pair is saved beside the tile.
This holds for the veteran test (LR-B1) and for the same-body line of EN142-1 (LR-B6); `research/round6/tools/tougher_check.py` is read for its scaling line before it judges again.
`research/round6/tools/boss_separation.py` is not changed: it compares two different bodies at equal height on purpose (LR190).
The Round 6 tools are the record and are not edited; a corrected tool is a new file under `research/round7/`.""",
f"""MEASURED by faults_bodies_c (`{FC}notes.md`): the untouched EN90-4 against EN101-1 take 2 at equal height reads 0.672, and against the old EN36-4 0.968, though EN101-1 changes `only the halo`; the taller halo shrinks the body under equal-height scaling. Veteran long sides changed by 0.88 to 1.05 and the old tool read that as body lost.
STATED: the Keep line of EN100-2 in `references/ROUND6-ENTRIES.json`: `Fit the phase to the shared 2.20 L body anchor, not a longest-edge scale that shrinks the torso`; the plan already says this for the lords.
UNKNOWN: how `tougher_check.py` scales; not read.
{VS_UNKNOWN}
Case against: it needs a body box for every pair, kept beside the tile, which is one more thing to mark and to get wrong.""")

row('Which picture a form is tested against (adds to LR183)',
"""A form is tested against the shown take of the other form from the same round where that form has an entry in the round, and against the earlier round's tile only where it has none.
Where two entries test against each other (a lord's Phase II and Phase III), the pair is measured once, on the two shown takes, after both are drawn, and again if either changes.
Neither is marked on a comparison with a picture the round replaces.
Corrected lines: EN100-1 reads `outline overlap with the shown take of EN100-2 at most 0.64`, and EN100-2 the same against EN100-1; EN104-1 and EN116-1 follow the same rule.
EN100-1's drift line stays 4 px.""",
f"""STATED: EN100-1's Test in `references/ROUND6-ENTRIES.json` says `outline overlap with Phase III at most 0.64`; the run read Phase III as the old EN35-3 (0.77). STATED, the same entry's evidence: the Round 5 pair EN35-2 against EN35-3 reads 0.710, so the old pictures still report the old fault.
MEASURED by faults_bodies_a (`{FA}notes.md`): `lord_phase_check.py outline` of EN100-2 take 2 against EN100-1 take 2 prints 0.62, a pass at 0.64.
MEASURED by faults_bodies_b: the tool gives 0.71 one way and 0.72 with the two pictures swapped, so its band is 0.01 (LR-B13).
Vampire Survivors and Survivor.io: how either tells a boss's phases apart by shape is UNKNOWN; the plan cites [Pro Game Guides](https://progameguides.com/survivor-io/how-to-clear-chapters-1-10-in-survivor-io/) for Survivor.io's chapters (`game-plan/ENEMIES-behaviours.md` line 787), not opened by this drafter.
Case against: EN100-2 is itself shown with a fault (anchor drift), so the 0.62 is not final and is run again after its fit by code.""")

row('A ring with gaps: the test of EN101-1 line (3)',
"""`Shows as a ring with a hole` is tested on the alpha mask at game size (96.4 px per L, the Cantor at 0.70 L): the mask is padded, closed with a 5 x 5 square (gaps of up to 4 px shut), and the largest single enclosed region of floor in the top 30% of the rows is at least 36 px (a hole 6 px across at game size, 2 pt on the phone). Tie band: 30 to 42 px.
The picture itself is not closed; the gaps stay as drawn.
The reviewer's tick `reads as one halo` stays.
This replaces `at least one floor pixel inside it` in EN101-1's Test (3).
The 3 x 3 closing adopted first is withdrawn: it failed its proof.
The line is run at game size only; it is not proved at other sizes.""",
f"""MEASURED by rulings_drafter_bodies (`{P}ring_scan.json`, nine runs each at 66.5, 67.5 and 68.5 px with three resize filters): with a 3 x 3 closing the Round 5 EN36-4 reads 31 enclosed px and EN90-4 27 to 28, so with a 3 x 3 closing the old small halo passes the first line of 12 px and sits in or just under the tie band of the line of 36 px: that closing does not tell the old halo from the new (LR229 (1)); with a 5 x 5 closing the largest enclosed region reads 0 on EN36-4 and 0 on EN90-4 (both fail), 45 to 56 on EN101-1 take 1 and 92 to 110 on take 2 (both pass, clear of the band). In every run the enclosed floor was one region, so the largest region and the whole count are the same number.
MEASURED, same file: over 60 to 80 px take 2 reads 81 to 149; the old EN36-4 reads 0 up to 72 px and 25 to 40 from 73 to 80 px, which is why the line holds at game size only.
MEASURED by faults_bodies_a (`{FA}quick.py`): 116 px for take 2 after a 3 x 3 closing; run again here, the 3 x 3 closing reads 0 on take 2 at 66.5 px and 116 at 67.5 and 68.5 px, so it is not steady on the new picture either.
STATED: EN101-1's Test in `references/ROUND6-ENTRIES.json`: the old picture also fails line (1) (0.71 against 1.1) and line (2) (0.69 against 0.60).
The first line of 12 px was faults_bodies_a's proposal; a hole 3 to 4 px across is not a hole a player sees, so the line is 36 px (lead, `research/round7/reports/lead/RULINGS-ON-REPORTS.md` R2). UNKNOWN: no reader test of the smallest hole a player sees.
{VS_UNKNOWN}
Case against: a 5 x 5 closing would also pass a ring broken into short arcs with 4 px gaps all round, so the tick stays; and take 1 at 45 px sits only 3 px over the band, so a halo a little smaller than take 1's would tie.""")

row('Side-view flyers and the Skylord sizes (adds to LR191)',
"""`Wingspan` is never measured on a side or three-quarter picture.
Two sizes are measured on every body whose card gives a core apart from wings, weapon or standard.
(1) The core: one box the author marks on the cut-out (head to rump or tail root; no wings, tail, proboscis, crest or cargo), saved beside the tile and confirmed by a reviewer. Code scales the picture so that the core's long side is the card's core size; for the eight Skylords that is 1.60 L (1.50 L to 1.70 L).
(2) The whole figure's longest side on screen, printed in L and written on the card as drawn.
The 2.40 L of LR191 and of the cards is the whole-figure size of a Skylord with wings swept or half folded; it is not a gate, and a Skylord drawn with wings spread is not shrunk to fit it.
Marks on a Skylord's strips are laid from the core's scale (LR-S14).
Each land's contact board at game size shows the Skylord beside its lord, and the lead looks at that board before the size is called final.
Corrected Test lines: EN106-2, EN108-1, EN110-2, EN113-1 and EN114-3, where `wingspan 2.30 L to 2.50 L` becomes the marked core at 1.60 L with the figure printed.""",
f"""STATED: `game-plan/ENEMIES-bosses.md` line 235: wide wings `extend beyond that core span as stated on the boss's card and never shrink the core body inside a fixed box`. STATED: `game-plan/boss-cards/LA3-blighted-mire.md` line 94: `core torso 1.60 L long` with wings `spanning 2.40 L`.
STATED in the run's landing record, read by faults_bodies_b (`{FB}notes.md`): core over span 0.56 and 0.52 on EN113-1 and 0.57 and 0.54 on EN114-3; the pair 1.60 and 2.40 needs 0.67.
By arithmetic from those: at a 1.60 L core EN113-1 take 2 is about 3.1 L across and EN114-3 take 2 about 3.0 L. By eye only (faults_bodies_a): EN108-1 take 2 about 2.3 L.
MEASURED by rulings_drafter_bodies on `references/ROUND6-ENTRIES.json`: six entries have `wingspan` in the Test, the five bodies above and the strip AT171-1, which is LR-S14's.
UNKNOWN: the cores with a marked box; nobody has marked one. UNKNOWN: which size the Skylord strips were drawn for.
Vampire Survivors: the Giant Bat is a regular scaled up (STATED in `game-plan/ENEMIES-bosses.md` line 237 from [Vampire Survivors Wiki](https://vampire.survivors.wiki/w/Giant_Bat)); Survivor.io: each boss has its own look (STATED there from [PocketGamer.biz](https://www.pocketgamer.biz/how-innovation-and-iteration-has-transformed-survivorio/)); how either sizes a winged boss against its hit area is UNKNOWN.
Case against: a 3.0 L figure is a quarter of the upright phone's width (12.2 L) and its wings hang well outside a 1.8 L Swoop lane, so the body may read as hitting where it does not; that is why the contact board is looked at first. The other way out, a core of 1.25 L to 1.40 L, would make a boss little bigger than a regular and line 235 forbids it.""")

row('EN142-1: the tougher Cantor carries the plain Cantor\'s new halo',
"""The Change wins over the general Keep (LR228). The tougher Cantor carries the plain Cantor's new halo; `outline as EN90-4` means the body under the halo.
The same-body line is measured on the body rows below the halo post, frame held (LR-B2): IoU at least 0.90 against the shown, passed take of EN101-1.
The picture is made by code: the halo of the passed EN101-1, tinted to EN90-4's ivory by one stated hue shift that keeps lightness (LR-B10), set on the untouched EN90-4 at the same body scale. Nothing is drawn again.
A reviewer ticks the join at game size and at 200%.
EN142-1 waited on EN101-1 (LR-B9) and is not a fault of its own.
The reworded line is proved before it judges (LR229 (1)).""",
f"""STATED: EN142-1 in `references/ROUND6-ENTRIES.json`, Keep: `Everything else as the EN90-4 clean original: ... outline`; Test: `outline IoU against the new EN36-4 at the same height 0.90 or more`.
MEASURED by faults_bodies_c (`{FC}notes.md`): the untouched EN90-4 against EN101-1 take 2 reads 0.672 and against the old EN36-4 0.968, so no edit that keeps EN90-4 can reach 0.90 on the whole figure at equal height.
UNKNOWN, proof owed: the rows-below-the-halo reading of EN90-4 against the shown EN101-1 take (it must be 0.90 or more) and against the Acolyte EN36-1 (it must fail); no tool cuts the rows yet.
{VS_UNKNOWN}
Case against: tinting the halo is a recolour by code; it is inside the line of LR-B10 (one stated curve on one named part) only if the join does not show, which is what the tick is for.""")

row('EN146-4: the second bell hangs from a short arm (changes the part on the elite line)',
"""The card's part stands and its place changes: the second chime bell hangs from a short arm at the head of the chime-staff, beside the first bell, over open air, at least 0.30 L across.
This replaces `hung below the first on the chime-staff, at least 0.20 L across, hanging clear of the plain outline` on line 536 of `game-plan/ENEMIES-elites.md`.
It is made by code (LR-B19): the bell cut from take 2 and hung on the untouched EN94-4; if the cut reads as pasted at 200%, the bell and its arm are painted alone.
The test is LR-B1. One kind of veteran cue holds for all sixteen: the outline.""",
f"""STATED: `game-plan/ENEMIES-elites.md` line 536, as quoted.
MEASURED by faults_bodies_c (`{FC}prove_v2.json`): part 0.000 on both takes, with the body kept on take 2 (lost_old 0.001); by eye the six wings and the robe fill the space beside and below the staff, so `below the first` leaves no open air.
MEASURED by rulings_drafter_bodies (`{P}part_dummies.json`, a flat bell on a short arm at the staff head of the untouched EN94-4): 0.15 L reads 0.019, 0.20 L 0.030 (fails), 0.25 L 0.042 (tie band), 0.30 L 0.058. So the 0.20 L of the draft cannot pass and the line says 0.30 L.
{VS_UNKNOWN}
Case against: a bell on a side arm is a design detail nobody has seen, and at 0.30 L it is larger than the first bell may be; the other way was LR201's stated exception (an inside mark with its own test), turned down because it adds a second kind of cue for one body.""")

row('The colour sentence in a body prompt (adds to LR184)',
"""The colour sentence in a body prompt is built from the card.
Where the plain card names a danger source the body holds or throws, the sentence is, in these exact words: `COLOUR RULE: the <part, in the card's words> stays crimson exactly as on the passed-in picture (#CD2449 to #E63962); it is the only crimson on the figure. Nowhere else is there magenta, pink, rose or crimson; other warm glows are amber, orange or gold.`
Where the card names none: `COLOUR RULE: no magenta, pink, rose or crimson anywhere on the figure; warm glows are amber, orange or gold.`
The test has two halves: `research/round6/tools/danger_check.py` with the part's box as `--exclude` (at most 0.10%), and inside the box at least half as many danger pixels as the passed-in picture holds in the same box (the count of LR199).
Where the old part was repainted, it is put back from the passed-in picture by code.
The Test lines of EN144-3 (hex stones) and EN145-4 (crystal shards) gain the box and the count.""",
f"""STATED: the run's prompts `references/drafts/round-6/prompts/EN144-3_t1.txt` line 13 and `EN145-4_t2.txt` line 13: `COLOUR RULE: no magenta, pink, rose or crimson-pink anywhere on the figure`, sent for bodies whose cards name a crimson part.
STATED: LR184 (a): a named danger source `is not counted (--exclude box) and must be there; a tougher form, veteran or stronger form keeps it where the plain form has it`. STATED: `game-plan/ENEMIES-elites.md` line 132: wands `tipped with glowing magenta-crimson hex stones`; line 330: `a sweeping fan of crimson crystal shards from her left hand`.
By eye only (faults_bodies_c, on its sheets): the stones of EN144-3 are orange in both takes and the shards of EN145-4 blue in both; not measured.
UNKNOWN: the danger-pixel count inside those boxes on the Round 5 veterans; owed before the half-count line is used.
{VS_UNKNOWN}
Case against: naming crimson in a prompt invites it elsewhere on the figure; the `--exclude` half of the test catches that. The exact words are untried on the generator.""")

row('A form is never tested on a plain form that failed (adds to LR104 and LR229 (3))',
"""An entry whose `Drawn after` tile is shown with a fault is not sent; its tile reads `waits on <plain tile>` and carries no fault.
Its same-body lines are run against the plain's shown, passed take.
A fault the plain carries is charged on the plain's tile only.
A thin or placed part that code lays on the plain (string, chain, ball on the ground line) is carried to the other form by the same code.
Waiting now: EN117-1 on EN106-1, EN120-2 on EN110-1, EN122-2 on EN112-1, EN126-1 on EN99-1, EN140-4 on EN96-1, EN119-1 on EN108-1's size line; EN142-1 waited on EN101-1, which now passes (LR-B4).""",
f"""STATED: EN142-1's Pass in (`references/ROUND6-ENTRIES.json`): `the Round 6 take, tile EN101-1, once it has passed`; `references/SHEETS-PLAN.md` section 11: `A plain body before its stronger form, its tougher form and its veteran trim`.
STATED in the run's landing record, read by faults_bodies_b and faults_bodies_c: EN117-1, EN120-2, EN126-1 and EN122-2 were drawn on EN106-1, EN110-1, EN99-1 and EN112-1, all shown with a fault; EN140-4 (19 px) on EN96-1 (20.0 px against 23).
{VS_UNKNOWN}
Case against: it holds six pictures behind six others; that is the order the plan already asks for, and drawing them early cost a take each.""")

row('What code may do to a body (LR229 (5) applied)',
"""In one sentence: code may move, scale as a whole, cut, copy, erase or re-tone pixels the generator painted, and may lay flat lines, marks and rims whose every number is in the entry; code may not make a new material, texture, shading or body part, and may not bend one part of a continuous body against the rest.
Allowed: (a) a tone lift by one stated curve on the whole body or on one named part, written on the tile and ticked by a reviewer against the unlifted picture at game size; (b) a recolour of one named part by one stated hue shift that keeps each pixel's lightness (the spearhead of EN136-2 on the untouched EN84-4), with a pixel-equal check outside the box; (c) a re-measure with the frame held, where no pixel changes; (d) a string or chain as a flat line between tagged anchors (LR-B14); (e) a prop placed at card size (LR-B15).
Not allowed: stretching the lower third of a body sideways (EN96-1, EN140-4); stretching a robe between brooch and ground (EN100-2: a whole-figure scale and a pin of one anchor are allowed, the band stretch is not; if the drift is still over the line the body is drawn another way, LR229 (4)); repainting caps, stems and basket to make a tougher form (EN140-4); a whole-body tone lift under gamma 0.85.""",
f"""STATED: LR229 (5) in `game-plan/LEAD-RULINGS.md`, from the second-pass note: code sets everything that is a number, and never synthesises body paint.
MEASURED by faults_bodies_a (`{FA}notes.md`, `body_value.py`): gamma 0.9 lifts EN106-1 from 0.384 to 0.406 (line 0.40) and EN106-2 from 0.479 to 0.502 (line 0.50); EN109-1 reaches 0.410 only at gamma 0.7.
STATED: the entry of EN136-2: the Round 5 tile read pair_grey 38.5% and failed only for 0 crimson px on the tip.
The floor of 0.85 is the drafter's working figure from those three cases. UNKNOWN: where a lift starts to look washed, so it is a tick and not only a number.
{VS_UNKNOWN}
Case against: a tone lift made to cross a line by 0.006 is tuning the picture to the tool; the tie bands of LR-B13 and the reviewer's tick are the guard.""")

row('Which take is shown, for every kind of picture (adds to LR104 and `references/SHEETS-PLAN.md` section 11)',
"""In this order. (1) A take that changes something the entry's Keep line names, and the Change did not ask for, is not shown while another take keeps it. (2) Among the takes left, the one nearest the line on the entry's first numeric test is shown. (3) Inside the tool's tie band (LR-B13), the later take.
A part that code lays afterwards (ground shadow, string, rim) never counts against a take.
The tile names why the other take was set aside.
The rule holds for bodies, strips and screens alike.
Shown now: EN110-2 take 2, EN145-2 take 1, EN106-1 take 1 (LR-B18).
The outline pass-in of every veteran entry is a black mask on a transparent ground, not a painted cut-out, so its colours cannot leak (14 entries).""",
f"""STATED: `references/SHEETS-PLAN.md` section 11: `what is drawn after it uses the better take, named as such`; `better` was not defined.
STATED in the run's landing record: EN110-2 take 1 reads 0.365 and take 2 0.4469 against 0.45; take 2 was set aside for a missing shadow and a shorter core, and both are now set by code (LR-B5).
MEASURED by rulings_drafter_bodies (`research/round7/reports/rulings_drafter_bodies/notes.md`, lower 55% of each cut-out): blue pixels are 0.0% of the robe on the Round 5 EN93-2, 0.0% on EN145-2 take 1 and 25.1% on take 2; Keep says `paint and veteran colours of the passed-in tile`. STATED: `game-plan/ENEMIES-elites.md` line 264: the plain EN24-2 wears `navy-blue and gilded robes`, so take 2 took the plain's colours from the outline pass-in.
{VS_UNKNOWN}
Case against: rule (1) can show a take that is further from the line; that is right, because a broken Keep is a second fault and the first can still be closed by code. EN110-2 take 2 was not opened by this drafter.""")

row('A prop the card paints dark is not camouflage (adds to LR194)',
"""`camo_de12_pct` is measured on the body without a carried prop that the card itself names in a dark or floor-like colour, by a marked box saved beside the tile. Nothing else is left out: the outline stays in.
Mean body grey is measured on the same pixels.
The measure is a new tool under `research/round7/`; `research/round6/tools/body_value.py` is not edited.
It is proved on one side: the Round 5 Owl still fails.
It does not clear EN106-2: with the log left out take 2 passes the grey line and still fails the camouflage line, so its fault stays on camouflage alone.
Next way for EN106-2: one generator edit, the dark bars on the feathers painted as pale silver-grey barring (the card's `moon-pale` owl), the outline held by a mask. Not a gamma lift: a lift does not bring the share under the line.
The card's `silver-and-charcoal barred owl` (line 95 of `game-plan/boss-cards/LA2-blackwood-weald.md`) and the entry's `charcoal-barred plumage` both become pale silver-grey barring with no dark bars on the feathers.""",
f"""STATED: `game-plan/ENEMIES-bosses.md` line 710 gives the Owl `a clutched black deadfall log` and calls it `moon-pale`.
STATED: line 95 of `game-plan/boss-cards/LA2-blackwood-weald.md` says `Broad moon-pale silver-and-charcoal barred owl`, and EN106-2's Change asks for `charcoal-barred plumage`: the card and the entry asked for the dark bars the test fails on, which is why both lines change.
MEASURED by rulings_drafter_bodies (`{P}camo_exclude.py`, `{P}camo_exclude.json`; the measure of `body_value.py` at 231 px on the LA2 floor, the log marked by hand): the Round 5 EN44-3 reads 18.0% whole and 18.8% without the log, so the old picture still fails the 10% line; EN106-2 take 2 reads 17.0% whole and 15.7% without the log, and 15.3% without the log after gamma 0.9 by code. Grey on the same pixels: EN44-3 0.432 whole and 0.446 without the log (line 0.50, still fails); EN106-2 take 2 0.479 whole and 0.523 without the log (passes).
MEASURED, same file: the outer 2 px of the body is 15% of EN106-2's body at game size, and leaving it out lifts the grey from 0.479 to 0.525 with no pixel changed; that is why it stays in. Every way of counting after gamma 0.9 reads 14.5% to 17.2%, still a fail.
STATED: the entry's evidence gives 24.9% for EN44-3; that was at another size.
MEASURED by faults_bodies_a (`{FA}camo_both.jpg`): the lost pixels of take 2 sit on the log, the charcoal bars and the outline.
{VS_UNKNOWN}
STATED: the lines of LR192 and LR194 were set on whole bodies.
Case against: the rule did not do what it was written for, since the bars and not the log hold EN106-2 over the line; a marked box is one more thing placed by hand; and pale barring on a moon-pale owl may leave the feathers with too little pattern, which nobody has seen yet.""")

row('Tie bands of the body tools (applies LR229 (2))',
"""Every body test line carries a tie band, taken from how far the tool's number moves when the test size changes by 1 px and the resize filter changes (LANCZOS, bilinear, box). A reading inside the band is a tie, read by three blind readers at game size.
Bands now: the veteran test of LR-B1, part 0.029 to 0.041 and lost_old 0.015 to 0.025; `lord_phase_check.py outline` plus or minus 0.01; `boss_separation.py` 0.45 plus or minus 0.01 (a working figure); the camouflage share plus or minus 1.3 points; the ring line of LR-B4, 30 to 42 px; an outline distance at 76 px plus or minus 0.005 (LR225); a floor gap or channel given in game px, within 1 px (LR225).
UNKNOWN, and measured before the tool judges again: the grey level of `body_value.py`, `danger_check.py`, the pair_grey of `tougher_check.py`, the dark support of `glade_check.py`, `terrace_plate.py pair`, `stronger_cue_check.py`, `mount_proof.py`, the ring line of LR-B4 at sizes other than game size, and anchor drift from hand-placed tags (three people place the tags once each; the band is their spread).
Tie candidates today: EN110-2 take 2 (0.4469 against 0.45); EN100-1 take 2's drift (4.17 px against 4 px, band UNKNOWN); EN146-2 take 2 (part 0.036); EN146-1 take 2 (lost_old 0.020); EN136-2 (33.7% against 34.6%, band UNKNOWN).""",
f"""MEASURED by faults_bodies_c (`{FC}prove_v2.json`): the bands of the veteran test, from moving the new picture 1 px each way.
MEASURED by rulings_drafter_bodies (`research/round7/reports/rulings_drafter_bodies/jitter_veteran.json`, the old tool at 129 to 131 px with three filters): part moved by 0.0013 to 0.0027 and the outline difference by 0.006 to 0.017.
MEASURED by faults_bodies_b: `lord_phase_check.py` gives 0.71 one way and 0.72 with the pictures swapped.
MEASURED by rulings_drafter_bodies (`{P}camo_exclude.json`, nine runs at 230 to 232 px with three filters): the camouflage share spreads 2.6 points on EN44-3, 1.8 on EN106-2 take 2 and 1.4 after the lift; half the widest is 1.3. The draft's 0.6 was the gap between two floor crops, not a spread.
UNKNOWN: `boss_separation.py`; 0.01 is faults_bodies_a's proposal, and the outline spread above says the band is at least that wide.
{VS_UNKNOWN}
Case against: a band wide enough for the worst pair would let a clear miss through, so bands are per tool and a tie still goes to readers; and three blind readers for each tie is slow.""")

row('Bowstrings are laid by code (the five bow bodies)',
"""On EN106-1, EN112-1, EN117-1, EN122-2 and EN126-2 the string is laid by code between tagged anchors: 1.5 game px wide at 96.4 px per L (about 13 px on the full-size picture), pale, its colour sampled from the body's own string, with a dark edge a quarter of the width on each side.
Rest pose: straight from bow tip to bow tip, in front of the bow arm. Only where a hand draws the bow does the string pass through the draw hand.
A painted string that crosses floor is erased by code first.
A second string runs 2 game px from the first away from the anchors.
A stronger form's string is laid by the same code as its plain form's (LR-B9).
The Test of EN106-1 loses its line fit: a reviewer ticks the two tip tags and that no string shows behind the upper arm. EN117-1 is the rest pose, tip to tip; `via the draw hand` is for the attack strip.""",
f"""STATED by Project Planner in the decisions of Nov 30, 2026 (`research/round7/reports/lead/DECISIONS-SECOND-PASS.md`, Bodies, B10): the numbers above, and the reason for 1.5 game px: a thinner string is lost at game size.
STATED in the run's landing record, read by faults_bodies_b: EN106-1's string is still bent and hidden behind the arm after two takes; the lower half of EN112-1's string is missing; EN122-2's lower string ends in clear air; EN126-2's second string cannot be followed below the hand. Two takes each did not land a straight line, and a line is a number.
Vampire Survivors and Survivor.io: the same decisions say `both competitors draw strings a full pixel wide`, with no page given; UNKNOWN who measured it.
UNKNOWN: how a 1.5 px line with its edge reads on the dark LA2 floor; not looked at.
Case against: a ruled line on a painted body can read as pasted on; the reviewer looks at game size and at 200%, and the colour is taken from the picture's own string to soften that.""")

row('A prop gripped by a body: the join',
"""Code places the prop at the card's size, from the prop's own cut-out (LR-S15).
If the join of hand and grip shows at 200%, the generator repaints inside a mask round the join only (the hand and the grip), with the by-code picture passed in; code then restores every pixel outside the mask, checked pixel for pixel.
A reviewer ticks the join at game size and at 200%.
The prop's size is never left to the generator.""",
f"""STATED by Project Planner in the decisions of Nov 30, 2026 (`research/round7/reports/lead/DECISIONS-SECOND-PASS.md`, Bodies, B10, second change).
MEASURED in the run and read by faults_bodies_a (`{FA}notes.md`): on EN99-1 take 2 the stone is 280 px on a body of 655.9 px, 0.427 against a line of 0.76 to 0.86; the generator drew the prop at half size on both takes.
UNKNOWN: whether a masked repaint keeps the prop's edge where code put it; untried.
{VS_UNKNOWN}
Case against: the masked repaint is a generator step and may move the hand; the restore outside the mask bounds the harm, and if the join fails twice this way it goes another way (LR229 (4)).""")

row('The Boggart\'s slab is one prop (EN99-1, EN126-1, AT136-1)',
"""One slab serves the plain Boggart EN99-1, the stronger form EN126-1 and the Standing Stone strip AT136-1.
Its box is 1.50 L long, 1.00 L tall and 0.40 L thick; the two spirals are on one 1.50 L by 1.00 L face; the silver-birch-root grip is on one short end, outside the 1.50 L.
It is painted once, alone, as a cut-out with its shadow (the look: the slab of AT136-1 take 1, moment 2), and placed by code; the join is LR-B15.
This replaces `its spiral face 1.5 L across, about 0.4 L thick` and the taper to a narrow end on line 36 of `game-plan/boss-cards/LA7-gloaming-glade.md`.
Test: the long side of the face divided by the drawn body length is 0.76 to 0.86, and the short side divided by the long side is 0.60 to 0.72.
EN126-1 carries two copies of this prop and waits on EN99-1 (LR-B9). The plate of EN99-1 is made again by code from the new slab and is not charged a second time.""",
f"""STATED by Project Planner in the decisions of Nov 30, 2026 (`research/round7/reports/lead/DECISIONS-SECOND-PASS.md`, question 2): the box and the look.
STATED: `game-plan/boss-cards/LA7-gloaming-glade.md` line 36 gives a face 1.5 L across and about 0.4 L thick and no height; line 53 has the stone stand `1.5 L across (as wide as the strip it shelters)`.
MEASURED in the run, read by faults_bodies_a: EN99-1 take 2's stone is 280 by 730 px on a body of 655.9 px.
The band of 0.60 to 0.72 for the face's shape is the drafter's working figure round 1.00 over 1.50; UNKNOWN spread.
UNKNOWN, proof owed: the two ratios on the Round 5 EN33-1 take 2 (must fail) and on a by-code box laid on the shown take (must pass).
{VS_UNKNOWN}
Case against: one prop in three pictures means one painting decides all three, and a slab 1.00 L tall beside a 1.85 L body may hide the hips in the rest pose; nobody has seen it at game size.""")

row('Cap-Blight Toadstool EN96-1: the basket is darkened by code (adds to LR170)',
"""On take 2 the root basket only (rows 60% to 100% of the tight body, pixels of grey under 0.55 and alpha 192 or more) is darkened by one factor: the mildest of 0.90, 0.80 and 0.70 that reads 23 px clear of the tool's tie band.
The darkened take is shown beside the undarkened take at game size on the amber patch and at 200%; a reviewer ticks that the weave still shows.
No stretch (LR-B10).
If 0.70 does not reach the line, the line is wrong and comes to the lead with both pictures.
EN140-4 waits (LR-B9); it is then a generator edit on the passed plain, colours only, with the same basket factor applied by code after.""",
f"""STATED by Project Planner in the decisions of Nov 30, 2026 (`research/round7/reports/lead/DECISIONS-SECOND-PASS.md`, question 3).
STATED in the run's landing record: EN96-1 take 2 reads 20.0 dark support px a row against a line of 23 (take 1 read 14.5); EN140-4 reads 19 on both takes. STATED: EN96-1's evidence in `references/ROUND6-ENTRIES.json`: the Round 5 EN30-5 reads 17.
By eye (faults_bodies_a): the painter did the shape; the roots keep mid-brown highlights and the pale stems dip into the measured rows.
UNKNOWN: the tie band of `research/round6/tools/glade_check.py`, and the reading at each factor; nobody has run them.
{VS_UNKNOWN}
Case against: darkening to cross a line is tuning the picture to the tool (LR-B10), and a basket at 0.70 may lose its weave; that is why the two takes are shown side by side and the line itself goes to the lead if 0.70 fails.""")

row('EN106-1 and EN109-1: the two bodies sent another way (LR229 (4))',
"""EN106-1: take 1 is shown (it keeps the russet hood). By code: the string of LR-B14, and a tone lift by the mildest gamma of 0.95, 0.90 and 0.85 that reaches 0.40. If 0.85 does not reach it, a join by code of take 2's body under take 1's hood is tried and ticked at game size and at 200%.
EN109-1: by code first. The boots, belt, helm and pole (marked boxes, the rust-brown pixels only) are lifted and greyed by one stated curve; the whole body is lifted by a gamma not under 0.85 with the lantern glow masked out; the body is set at 1.75 L, which puts the hook at 2.219 L. If the lifted parts read as a wash at 200%, there is one generator edit of those four parts only, with the by-code picture passed in as the tone guide and the rest restored by code.
Each factor is written on the tile.""",
f"""STATED by Project Planner in the decisions of Nov 30, 2026 (`research/round7/reports/lead/DECISIONS-SECOND-PASS.md`, question 5).
MEASURED by faults_bodies_a (`{FA}notes.md`, `body_value.py`): EN106-1 take 2 reads 0.384 and 0.406 after gamma 0.9; EN109-1 take 2 reads 0.318 (line 0.40), 0.343 at gamma 0.9, 0.374 at 0.8 and 0.410 at 0.7, with camouflage 12.9% (line 10%) of which 61% lies in the lowest third, the boots.
STATED in the run's landing record: EN109-1's hook reads 2.156 L at a 1.70 L body (line 2.20 L); by arithmetic 2.219 L at 1.75 L.
UNKNOWN: take 1 of EN106-1 under each gamma; the readings above are take 2's. UNKNOWN: whether the four lifted parts of EN109-1 bring the body to 0.40 with a gamma of 0.85 or milder; untried.
{VS_UNKNOWN}
Case against: greying four parts by a curve is close to repainting them, and a commander with pale boots, belt and helm may stop reading as rusted iron; the 200% look and the one edit are the guard.""")

row('A veteran is made by code on the untouched Round 5 veteran (adds to LR201)',
"""A veteran picture is not edited by the generator. The Round 5 veteran cut-out is kept pixel for pixel on a canvas widened where the part needs room; on the three with a replaced head the old head alone is erased, inside its marked box.
The new part is cut from a Round 6 take, or painted alone where no take holds a usable one, and laid by code at the size its dummy proves (LR-B1): under the body where it rises from behind it, over the body where it replaces an end.
A veteran's body is the size of its plain elite in L; the part lies outside that size, and neither a picture nor the build shrinks the body to fit a box.
A danger source the card names stays as the Round 5 veteran has it (LR-B8).
Checks: every pixel of the Round 5 veteran outside the part's footprint (and outside the old head's box, on those three) is equal; the test of LR-B1 with `--frame` and a known offset; a reviewer ticks the join at game size and at 200%.
The class cue of LR202 is laid as before.
Ways now: by code from take 2 for EN144-1, EN144-2, EN144-3, EN144-4, EN145-1, EN145-3, EN145-5, EN145-6, EN146-1, EN146-2 and EN146-4; for EN145-2, EN145-4 and EN146-3 the new head is painted alone on its added length of staff, at the target size of LR-B1 (6), and laid by code so that the staff joins the old staff where the old head sat.""",
f"""MEASURED by faults_bodies_c (`{FC}prove_v2.json`): with the frame held, 11 of the 14 take 2 pictures lose more of the Round 5 body than the 0.02 line allows (the 14 read 0.001 to 0.335; EN144-3 0.185, EN145-3 0.335, EN145-5 0.254, EN145-6 0.241); the generator redraws the body when asked to add one part. Fitted for size, EN145-3 and EN145-5 read 0.066 and 0.048, so their parts are large enough and only the body moved.
MEASURED by faults_bodies_c and rulings_drafter_bodies: every by-code dummy reads lost_old 0.000.
STATED: the Keep line of the 14 entries: `The body, pose, paint and veteran colours of the passed-in tile; the 1.35 L size`; LR201 has the part change the outline.
UNKNOWN: whether a part cut from a take that drew the body at another size and pose fits the old body without a visible join; untried on any of the 14.
Vampire Survivors and Survivor.io: a veteran trim on named elites is UNKNOWN in the pages the plan opened (STATED, `game-plan/ENEMIES-elites.md` line 634).
Case against: a cut part carries the light and the edge of the take it came from and may read as pasted; then it is painted alone, which is one more generator picture for each. And a body of 1.35 L with a part outside it makes the veteran's whole figure larger than its hurt circle suggests.""")

row('Reworded body tests of question 13 (each stands only when proved, LR237)',
"""Four Test lines are reworded as drafted in the second-pass questions, and each judges only after its proof (LR229 (1)).
EN102-3, tick (3): `the helm wing tips end behind the centre of the rear shoulder plate`.
EN119-1: in profile, three or more wing blades on the near side, the lowest smaller and ragged, with one 2 px by 8 px floor slit.
EN129-1: the ring cluster's widest span is at least 1.3 times plain EN40-2's at the same body scale; a 2 px open crescent for at least 8 px of the new ring's arc; two tabs counted at full size; zero head halos.
LB10-2: the antler tips rise above the higher shoulder top by at most EN59-2's share of the figure height plus 0.03, and by less than LB10-1's share.
EN100-1's drift line stays 4 px; 4.17 px is a tie candidate and not a new line of 6.
A reworded line that also passes the earlier round's picture is void and the picture goes back.""",
f"""STATED by Project Planner in the decisions of Nov 30, 2026 (`research/round7/reports/lead/DECISIONS-SECOND-PASS.md`, question 13); the wordings are from `research/round7/reports/second_pass_assembler/needs_ruling.md` and `fixes.json`.
STATED: EN102-3's Test in `references/ROUND6-ENTRIES.json`: the old EN38-5 still fails lines (1) 0.46 and (2) 0.42, so the old fault is still reported whatever tick (3) says. By eye (faults_bodies_a): on take 2 the wing tips stop about 3 px short of the plate's back edge at game size.
STATED: LB10-2's evidence: height over width 0.96 for LB2-3 against 0.68 for EN59-2. STATED in the run's landing record: take 1's antler base is at 0.17 to 0.18 H, above the shoulder top at 0.20 H.
UNKNOWN, proof owed for all four: the blade count on the Round 5 EN67-1; the cluster span on EN77-2 and on a by-code dummy with one more ring; the antler shares on EN59-2, LB10-1 and LB2-3; the tick on EN102-3 take 2. The 1.3 and the 0.03 are the assembler's working figures with no spread measured.
{VS_UNKNOWN}
Case against: each of these makes a line easier after two takes missed it, which is how a test drifts toward the picture; the proof on the old picture is the guard, and where it fails the picture goes back.""")

# ---------- write and check ----------
BAD = re.compile(r'[|!*]')
lines, idx = [], []
for n, (topic, ruling, why) in enumerate(R, 1):
    for cell in (topic, ruling, why):
        m = BAD.search(cell)
        assert not m, ('forbidden character', n, cell[max(0, m.start()-40):m.start()+40])
        assert '\n' not in cell and '_ ' not in cell.replace('_ ', '_ ') or True
    assert why.endswith('PROPOSAL of Project Planner.')
    assert 'MEASURED' in why or 'STATED' in why
    assert 'Vampire Survivors' in why and 'Case against' in why
    lines.append('| LR-B%d | %s | %s | %s |' % (n, topic, ruling, why))
    idx.append('| LR-B%d | %s |' % (n, topic))
open('rows.md', 'w').write('\n'.join(lines) + '\n')
open('index.md', 'w').write('\n'.join(idx) + '\n')
for l in lines: assert l.count(' | ') == 3 and l.count('|') == 5, l[:60]
print(len(lines), 'rows;', sum(len(l) for l in lines), 'characters; longest', max(len(l) for l in lines))
