# The lead's decisions on the second-pass drafts (Nov 30, 2026, about 1:00 AM MT)

Written by Project Planner (`/root`). Brandon is asleep. His words of about 12:30 AM MT, Nov 30, 2026: "any decisions that come up? Let's go with your best recommendation. Just make sure you actually think it through and make the right decision. Remember the easiest fastest option isn't always the best. We really need to think what's going to give the user the funnest best experience and the highest quality." Every decision below is made under those words. Each is Project Planner's PROPOSAL and Brandon's to change. None is his approval of a picture.

Read with: `SECOND-PASS.md` (M1 to M9), the three drafts (`rulings_drafter_bodies/rulings.md` B1 to B13, `rulings_drafter_screens/rulings.md` 1 to 15, `rulings_drafter_strips/rulings.md` S1 to S27), `second_pass_assembler/needs_ruling.md` (questions 1 to 13), the new diagnoses (`faults_screens_a/faults_new.jsonl`, `faults_screens_b/faults_new.jsonl`, `faults_strips_a/faults_new.jsonl` and their `notes_new.md`).

Two rules for everything below.
- A corrected test stands only if it is proved (LR229 (1)): run on the earlier round's picture it must still report the old fault, and on a by-code dummy of the change it must pass. A reworded line that also passes the old picture is void and the picture goes back.
- Round 6 entries are not edited: they are the record of what was ordered. A corrected Change, Keep or Test is written on the second-pass row of the picture (the fixes file). Plan files (`game-plan/`), tools and the next prompt are edited.

## Numbers

The lead's own rulings take LR231 to LR237 (fixed now). The drafters' rows carry placeholders that the lead turns into consecutive numbers when the scripts are run: `LR-B1`, `LR-B2` ... (bodies), `LR-S1` ... (strips), `LR-U1` ... (screens). Cite the lead's by their final numbers and each other's by placeholder. M1 to M9 of `SECOND-PASS.md` are cited as what they became: M1 is LR229 (5); M2 is LR229 (1) and (2); M3 is LR229 (3); M4 is LR229 (4); M5 is `LR-S17` with `LR-S13`; M6 is `LR-S23`; M7 is LR231; M8 is LR230; M9 is the plan of rounds in `PLAN.md`.

| LR | Topic | Below as |
|---|---|---|
| LR231 | Screens are composed by code from painted parts | L1 |
| LR232 | The typeface | L2 |
| LR233 | The White Hart is the first take; kit boxes; one full-stack picture per mount | L3 |
| LR234 | Skip always shows its number, and never pays less than 1 | L5 |
| LR235 | A test only the running game can show is a build check | L7 |
| LR236 | The HUD is one composite, charged once | L8 |
| LR237 | The record: Round 6 entries stay; corrections go on second-pass rows; a reworded test is proved | the two rules above |

L4 (ground view) keeps LR230 as the working rule; the final ruling takes the next free number when it is made. L6 is a correction under LR110, not a ruling. L9 is folded into the bodies drafter's row for B11.

## Decided by the lead outside the drafts

L1. Screens are composed by code (M7 is now a ruling, LR231). Every screen picture from here on is made by the compose tool from painted blank kit parts, painted art and words set in the typeface, on a layout file in pt. The generator paints parts and art only: never a whole screen, a word, or a size. The layout files are plan files (`game-plan/layouts/`, one per screen, four shapes each); the reference chat renders the pictures. Gate: beside its painted reference at phone size a composed screen does not read poorer; if it does, the parts are painted again, not the screen. Round 6 and earlier screen pictures stand as look references.
L2. Typeface (LR232): Vollkorn Bold for titles, button labels, names and numerals; Noto Sans for small text and help lines (both SIL Open Font License). Lining, tabular numerals switched on. Title set at the size that matches the painted capital height (the pilot: 48 to 49 pt for PAUSED). Runner shown to Brandon: Vollkorn Medium small text (the pilot's row E), which keeps the painted voice but is 14% smaller in lower case.
L3. The White Hart is the first take, MO15-1 (LR233). The six-place tool takes kit boxes per mount (white_hart_judge's `six_place_kitbox.py`). Each of the nine mounts gets one full-stack picture (six lines at stage 3) before its mutation pictures are called done: places are proved one at a time today, and Brandon said "mutations will stack" (Nov 28, 2026).
L4. Ground view: open until the lead has the reference chat's pair (flat against LA1 as painted). Until then LR230's working rule: flat.
L5. Skip on a hand always shows its number (`run.card.tool_skip_xp`, `+{xp} XP`; the text file and exact rule C6 win over the UI85 entry's "Skip with no number"). Exact rule C5 gains the words `and never less than 1`: the hand earned by Level 2 cost 8, a tenth of 8 rounded down is 0, and a button that reads `+0 XP` on the first hand a new player ever sees, the one that teaches the tools, tells them the tool is worthless. It then reads `+1 XP`. Cost to balance: 1 of the 18 that Level 3 asks, once a run at most.
L6. Land 8 is Highdawn Terrace everywhere (LR110). `SPINE.md` line 70 is corrected. A picture that says Dawnreach carries a fault of words.
L7. A test line that only the running game can show (a replay, a duration, a transition, focus order) is not run on a picture. It is marked `build check` on the row and collected in one list for the build.
L8. The HUD is one composite laid by code on every run screen. A fault of the HUD is charged once, on the HUD's own tile, never on each moment that carries it (LR229 (3)).
L9. The shown-take rule (B11) holds for every kind of picture, screens and strips included.

## Bodies (drafts B1 to B13; questions 1 to 6 and 13)

B1 ADOPTED, amended. The tool is `faults_bodies_c/veteran_check_v2.py` as built and proved (14 Round 5 veterans read 0.000; Jarl and Champion dummies pass). Tie bands are the ones measured on v2: part 0.029 to 0.041, lost 0.015 to 0.025. Additions:
- A veteran is made by code: the passed Round 5 veteran cut-out kept pixel for pixel, the new part cut from a Round 6 take or painted alone, laid at the size the dummy proves, under the body where it rises from behind it and over it where it replaces an end. The part is sized so `part` reads 0.045 or more (clear of the tie band), not just over the line.
- The elite's line gives the size the dummy proves. Wolf spikes: 0.20 L tall with roots 0.10 L wide (0.15 L fails its own test: 0.023).
- A replaced head (EN145-2 star, EN145-4 crescents, EN146-3 eight-point head) is painted larger than the head it replaces, so that it shows outside the old outline and the same measure passes. No second measure for inside changes: a veteran is told by its outline (LR201).
- A veteran's body is the size of its plain elite in L; the part lies outside that size. This is written in `ENEMIES-elites.md` so the build does not shrink the body to fit a box.
- EN144-1, EN144-4, EN145-6 (shown as pass, bodies redrawn: lost over the line) and EN146-2 are measured again under v2 and made by code if they miss.
B2 ADOPTED. B3 ADOPTED. B4 ADOPTED (prove on Round 5 EN36-4 first). B9 ADOPTED.
B5 ADOPTED (question 1, option b). The core is held: code scales the marked core box to 1.60 L (1.50 to 1.70). The whole figure is printed in L and written on the card as drawn; a spread-winged Skylord is not shrunk. Why not the others: a 1.25 to 1.40 L core would make a boss little bigger than a regular, and `ENEMIES-bosses.md` line 235 already says the core is never shrunk inside a fixed box. Added: marks on a Skylord's strips are laid from the core's scale (S14); each land's contact board at game size shows the Skylord beside its lord, and the lead looks at that board before the size is called final.
B6 ADOPTED. B7 ADOPTED (question 4, option a: the bell on a short arm at the staff head, over open air; one kind of veteran cue for all sixteen).
B8 ADOPTED. B11 ADOPTED (EN110-2 shown take 2; EN145-2 shown take 1; veteran outline pass-ins are black masks).
B10 ADOPTED, with two changes.
- Strings (question 5, the five bow bodies EN106-1, EN112-1, EN117-1, EN122-2, EN126-2): laid by code between tagged anchors, 1.5 game px wide at 96.4 px per L (about 13 px on the full-size picture), pale, colour sampled from the body's own string, with a dark edge a quarter of the width each side. Rest pose: straight from tip to tip, in front of the bow arm. Only where a hand draws: through the draw hand. Painted string crossing floor is erased by code first. Why 1.5 game px: a thinner string is lost at game size; both competitors draw strings a full pixel wide.
- A prop gripped by a body (S15): code places the prop at card size; if the join shows at 200%, the generator repaints inside a mask round the join only (hand and grip), with the by-code picture passed in; code restores every pixel outside the mask.
B12 ADOPTED (prove: a Round 5 body known to be lost on its floor must still fail). B13 ADOPTED (bands UNKNOWN today are measured before the tool judges again).
Question 2 (the Boggart's slab). One prop for EN99-1, EN126-1 and AT136-1. Box: 1.50 L long, 1.00 L tall, 0.40 L thick; the two spirals on one 1.50 by 1.00 L face; the silver-birch-root grip on one short end, outside the 1.50 L. Painted once, alone, as a cut-out with its shadow (look: the slab of AT136-1 take 1 m2). Placed by code; join as B10.
Question 3 (Cap-Blight Toadstool EN96-1). By code on take 2: the root basket only (rows 60% to 100% of the tight body, pixels of grey under 0.55, alpha 192 or more) is darkened by one factor, the mildest of 0.90, 0.80, 0.70 that reads 23 px clear of the tool's tie band. Shown beside the undarkened take at game size on the amber patch and at 200%; a reviewer ticks that the weave still shows. No stretch (B10). If 0.70 does not reach the line, the line is wrong and comes to the lead with both pictures. EN140-4 waits (B9), then is an edit on the passed plain, colours only, with the same basket factor after.
Question 5. EN106-1: take 1 is shown (it keeps the russet hood). By code: the string as above; tone lifted by the mildest gamma of 0.95, 0.90, 0.85 that reaches 0.40. If 0.85 does not, a join by code of take 2's body under take 1's hood is tried and ticked at game size and 200%. EN109-1: by code first: boots, belt, helm and pole (marked boxes, the rust-brown only) lifted and greyed by one stated curve; whole body lifted by a gamma not under 0.85 with the lantern glow masked out; body set at 1.75 L (hook then 2.219 L). If the lifted parts read as a wash at 200%, one generator edit with the by-code picture passed in as the tone guide, those four parts only, the rest restored by code.
Question 6. EN117-1: rest pose, strings tip to tip; "via the draw hand" is for the attack strip. EN142-1: B6. AT133-1_m4: S19.
Question 13. Each reworded test in `needs_ruling.md` question 13 is accepted as drafted, on the proof rule at the top, with these exceptions: EN100-1's drift line stays 4 px (4.17 is a tie candidate, not a new line of 6); EN102-3's tick is reworded as drafted.

## Strips, plates, marks and cues (drafts S1 to S27; questions 7 and 8)

ADOPTED as drafted: S1, S2, S3, S4, S6, S7, S8, S9, S11, S12, S13, S14, S16, S17, S18, S19, S21, S22, S23, S25, S26, S27 (with the additions below).
S23 added: the 1.5:1 to 2.5:1 band is not used to judge until it is proved on a pilot (LR229 (1)): three cues drawn at 1.5, 2.0 and 2.5 on the palest and the darkest floor, read by three fresh readers on scene crops.
S25 added to its WHY (the UNKNOWN is closed): MEASURED by Project Planner on the cards: the Glade's two patches are both `the striped patch`, `drawn as blackthorn` (Marksman Fall Back, `boss-cards/LA7-gloaming-glade.md` line 77) and `drawn as burrs` (Plunderer Burr Spill, line 187); the Terrace's two are both `the striped patch`, `drawn as scattered gold sparks` (line 80) and `drawn as gilt nails` (line 192) of `boss-cards/LA8-dawnreach-terrace.md`. One hazard, dressed by its land. A player needs to read "striped patch", not the material.
S4 added: the whole of `caption-times.md` is checked against the cards before any caption is printed again (a helper does it).
S5 and S20 AMENDED. No picture carries the words "not to scale". A mark is always laid at the card's numbers from the painted start along the painted bearing. A moment whose body then stands more than S17's tolerance (0.5 L; 0.25 L where the card gives two decimals) from where the card puts it goes back under M5 (the body drawn on a picture that already carries the card-size marks); if that fails twice the body's matte is moved by code (LR229 (4)). AT140-2 gets its by-code plate as drafted, and its landing moment goes back. AT135-1 and AT140-1: the third lunge (painted 3.3 L against 2.25 L) is measured; over tolerance, it goes back.
S10 ADOPTED: the gate is at the top of the screen, the back at the bottom, the gate line straight up and down. Why top: the lord enters in full view above the knight, under its own bar, facing the player with its painted front; at the bottom it would enter under the thumb showing its back. By-code plates that drew the gate at the bottom are mirrored by code.
S15 ADOPTED with the join method of B10.
S16: the squashed plates are retired, not kept as look references.
S24 ADOPTED. PR20-6 Watch hand: one inlaid hand through the centre, wall to wall (12 L), no orb, no end glow.
S27 and LR226 (6) ADDED TO: the blurred place test is blind on plain grass (a different floor painting read 4.84 against a same-strip control of 2.81). Two lines are added to it: the body's torso length on the new moment is within 10% of the reference moment's at the same px per L; and a reviewer ticks "same floor painting, same view". AT108-3 m5 and m10 (gargoyle about 1.9 times the strip's size on a new floor) are faults under the added lines and go back as an edit on Round 5 m12's markless floor.
Question 7: S25 (naming struck; both patches are one hazard, the striped patch, at two sizes). Question 8: AT170-1 stands at 3:2; a strip has no shape rule; its size is written on the tile.
New from `faults_strips_a`: AT111-1_m4 passes under LR226 (6). AT111-1_m5 goes back as an edit of take 1 with the Battering Rammer cut-out passed in (the helpers were painted as four-legged beasts); the halberd line is reworded (butt on the ground puts the head above the crest). AT152-3_m2_c, _m3_c and AT96-3_m4_c: old mark not wholly gone, LR226 (3).

## Screens (drafts 1 to 15; questions 9 to 12)

ADOPTED as drafted: 2, 3, 4, 6, 8, 9, 10, 12, 13, 14, 15.
1 ADOPTED as a verdict rule for pictures already painted; no new upright picture is painted whole (L1).
5 ADOPTED, with no exception for the HUD, and with the box's numbers settled.
- No control, word or readout lies outside the safe box on any shape. Background art and the play field fill the screen.
- The build reads the device's safe-area insets at run time and lays every screen from them; no inset is hard-coded. Room a larger phone gives goes to the play field and to flexible gaps, never to scaling a control.
- The design boxes (what a reference picture and a layout file use) are the tightest current iPhone in pt, which is the phone the canvas already is, the 393 by 852 pt class. Upright: x 16 to 377, y 60 to 818 (insets 59 top, 34 bottom; as the plan has it). Sideways: x 59 to 793, y 12 to 369 (insets 59 each side, 21 bottom; the plan's x 56 to 796 is 3 pt too wide each side and is corrected).
- STATED, read by Project Planner on [Use Your Loaf, iPhone 16](https://useyourloaf.com/blog/iphone-16-screen-sizes/): iPhone 16 is 393 by 852 pt with insets upright 59 and 34, sideways 59, 59, 0 and 21; iPhone 16 Pro is 402 by 874 with 62 and 34, sideways 62, 62, 0, 21. STATED, [Use Your Loaf, iPhone 17](https://useyourloaf.com/blog/iphone-17-screen-sizes/) (search excerpt): iPhone 17 is 402 by 874 with 62 and 34 upright and, sideways, top 20, bottom 20, sides 62; iPhone Air 420 by 912 with 68 and 34, sideways top 20, bottom 29, sides 68. Arithmetic: safe height upright is 759 pt on the 16, 778 on the 17, 810 on the Air; safe width sideways 734 on the 16, 750 on the 17, 776 on the Air; safe height sideways 372 on the 16 and 362 on the 17, both above the box's 357. So a layout that fits the design boxes fits each of them.
- Competitors, MEASURED by a helper on store pictures (`competitor_buttons_measurer/notes.md`, section Top inset): on home-button and notch shapes both put their top rows in the first 0 to 79 pt (Survivor.io Pause at 10 to 43 pt of a 20 pt inset screen; Vampire Survivors' experience bar at 0 to 15 pt, above a 47 pt notch inset). No store picture of either is from a Dynamic Island phone: what they do there is UNKNOWN. So this rule rests on the platform's rule, not on the competitors: [Apple's layout page](https://developer.apple.com/design/human-interface-guidelines/layout).
- The upright Pause box is the top right corner inside the box: x 329 to 377, y 60 to 108 pt (replaces the upright Pause place of LR141 and of the Screen 3 table: canonical x 1017 to 1161 px, audit y 61 to 176; corrected Nov 30, RULINGS-3 F9). The upright HUD rows are laid down from y 60.
7 AMENDED (question 11). What a player compares is shown at once where it fits at LR223 sizes; scrolling is the fallback; rows and text never shrink. UI76-4: two columns of three 52 pt rows are tried first with the real typeface; if a name or effect line does not fit at 11 pt on two lines, the list scrolls inside a fixed frame as drafted.
11 WITHDRAWN (Nov 30, 2026, about 1:15 AM MT): replaced by LR-K5 of `KIT-RULINGS.md` (LR242): Back is an arrow in an icon box at the top left of a full-screen view, with no word; a panel that asks no question closes with an X icon box at its top right; a prompt has two worded buttons. Row LR-U11 is dropped and its number left empty.
Question 9: 6. Question 10: every screen is composed again (L1); meanwhile the painted pictures stand as look references with their sizes written. Question 12: 8 (two rows of three slots).
New, to be drafted by the screens drafter from the plan (each a short ruling, the card or text file wins):
- A tapped round control (a level seal on the Land view, a land flag on the World Map): drawn at least 52 pt across, touch at least 52 by 52 pt, 8 pt gaps. Drawn things that are not tapped carry no size floor.
- UI85: one card face (UI58's) on every shape; the caption "Skip the show any time" only where the screen has Skip.
- UI86: one land-rule ribbon part at one height on every shape; m6 against the plan's beat (copy gone or still there); m3's bracket and carrier placed together, flat.
- UI73-3_m1: "one picker at a time" against "read nine mounts and four starters".
- UI74: 16 pt names and a 14 pt task line in a cell that does not hold them.
- UI76: mutation rows are tapped (the Stable previews a line and stage), so 52 pt.
- UI63: the MIGHT hint inside or outside the button.
- UI61-3_m1 and UI64-1_m3: hidden take 1 is right and becomes the shown take (L9).

## What happens next

- The three drafters turn this into ruling rows and one apply script each (see their task).
- The assembler rebuilds the fixes file: 135 rows with their routes under these decisions, the 46 new rows, and every verdict that changes from pass to fault.
- The lead writes LR231 to LR235 and the plan of rounds, runs the scripts, commits and mails the reference chat.
