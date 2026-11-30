# Packages (read `BRIEF6.md` first)

Find the heading that is your task name. Everything under it is yours. `The report` is `planning-workspace/Dusk Knight - Round 5 decisions, recommendations.md`. Tools are in `planning-workspace/round6/tools/`.

Three rules of mine that several packages share (PROPOSAL, mine):

- Follow-ons. A stronger form, a tougher form or a giant is its plain body plus a change. If you send a plain body back, find the tiles that were drawn from it (search `references/SHEETS-PLAN.md` section 10 for its code). A body that follows it (its stronger form, tougher form, giant or veteran trim) gets an entry of its own, `action` `edit`, passed in the new plain form, to be drawn after it; say in `evidence` that it follows a body drawn again. Strips and screens that only show the body are not drawn again now: list them in your report under `Waits for his pick` (they are drawn after Brandon has picked the new body).
- Edit before redraw. If one named part is wrong and the rest of the picture is right, the entry is an `edit` with the old clean original passed in. `Draw again` is for a body whose outline or whole paint must change.
- No taste. Each entry names the fault so that someone else can point at it, and the test says how a pass is measured.

## names_style_judge

The eight names that change, with my candidates: Dawnreach Terrace (Highsun Terrace, Sunvault Terrace); Sun-Wheel (Brazen Eye-Wheel, Ophan-Wheel); Lady of the Ring (Lady of the Armillary, Armillary Countess); Gilded Hob-King (Hob Horse-Thief); Dusk Moth (Ghost Moth, Lamp Moth); Seraph of the Choir (Chime Caller); Colossus of the Gate (Marble Titan); Thurifer (Incense Swinger).

- Within 8 minutes, send `/root/names_collision_checker` a message with up to two more candidates for any slot where mine are weak, so that it can search them.
- Then rank the candidates for each slot. Tests: it says what the body is and does (open the tile and the card); a player can say it aloud; no other name in `game-plan/` uses its main word (count by `rg`); it fits the boss bar, warning banner and defeat line by the plan's own formula (your script of the first pass); it sits with the other names of its land.
- Also check each new name against the eight renamed and the 29 kept, for near-twins.
- Hand back `names.md`: slot, ranked candidates, the reason for the first, the case against it. No patch, no entries.

## names_collision_checker

The same eight slots and candidates (above), plus any the style judge sends you in the first minutes.

- Search every candidate: a game of that exact name (Steam, itch.io, the app stores), a book, film or tabletop product, a registered mark where a public search page shows one, and any real-world or offensive meaning (as `Sun wheel` had). Open the pages; give addresses. Where a search cannot be run, UNKNOWN. This is not legal clearance and say so once.
- `Ophan` is a class of angel in a living religious tradition; `Thurifer` was dropped as a real church role; weigh that the same way for every candidate.
- Hand back `names.md`: slot, candidate, what each search found (address), verdict clear or clash, and your one recommended name per slot with the reason. No patch, no entries.

## tougher_regulars_sweeper

The 34 tougher regulars of the report (section `Bodies to draw again`, lists by land and by group). You measured all 70.

- The rule, in numbers. Write the tougher-form rule to replace `blacken the body and add bone-white trim` as the default: the tougher form differs from its first form, and from its land's floor, by a set amount at upright-phone game size in grey. Anchor the pass line on the land 1 set, whose weakest pair changes 34.6% in grey by your measure; say exactly what is measured and from which files. State what a painter does to pass it when the first form is already dark (go pale; or change the outline with one added part).
- A portable script, `repo/research/round6/tools/tougher_check.py`: given the first form's cut-out, the tougher form's cut-out and the floor picture, it prints the numbers and pass or fail. It must run with PIL and numpy only, from a path given on the command line. Run it on all 70 and report where its verdict differs from the report's 34 and 36. Do not move the line to fit the list; report the differences and I decide.
- A recipe for each of the 34: one line of what the tougher form changes (value direction, the one added part, trim), written into the regular's `Tougher tier from level 6` line in `game-plan/ENEMIES-rosters.md`. Where you can, show by code (a quick recolour of the cut-out) that the direction passes.
- The four that lost the danger colour on their shot (EN78-4, EN82-4, EN84-4, EN86-4), EN87-5 (pose changed), EN86-1 (sinks into its floor): name the fix.
- The Relic Stag's tougher form: `/root/mount_fit_judge` is choosing a new coat for the Relic Stag (EN13-5). Do not write its recipe; leave that tile to it and say so.
- Entries for the 34. Gaps: `gaps.py EN78 EN79 EN80 EN81 EN82 EN83 EN84 EN85 EN86 EN87 EN90 EN91`.

## veteran_parts_designer

Fresh to this work. The 16 named elites in veteran trim are tiles EN92-1 to EN92-6, EN93-1 to EN93-6 and EN94-1 to EN94-4; their plain forms are in Rounds 3 and 5 (find each through `references/SHEETS-PLAN.md` and the README). Read the report's `Veteran elites, 14 of 16`. Board of all sixteen: `planning-workspace/exhibits/` (look for the veteran board).

- The fault: 14 of the 16 are recolours. My plan asked that `The one readable added part shows` but the cards (`game-plan/ENEMIES-elites.md`, each elite's `Veteran trim from Level 6` line) describe colour, and put the upgrade in the attack.
- For each of the 16, name the one added part: a thing that changes the outline at upright-phone game size (1.35 L elite, 96.4 px per L), taken from the attack beat its veteran card adds (the `Changes` line), so that the part tells the rider what is new. EN92-1 (the double ring on the ground) and EN92-5 (shoulder barnacles) keep as drawn; write their parts down as the pattern.
- Fix also: EN94-3 lost the ground ring its plain form has; EN93-2 lost its orb; EN93-3 kept a crimson loincloth. Check each against the reserved danger colour by code.
- One class cue by code for every veteran, so that the read never rests on paint: research it. Halls of Torment's champions `can be identified by their distinct yellow outline` (https://hot.fandom.com/wiki/Champion). Open pages on how Vampire Survivors, Survivor.io and one or two others mark a stronger class of enemy. It must sit with the elite rim (LR70: a thin steady gold rim with a dark outer line), must not use the danger colour, and must read in grey. Propose one, with its size in px at phone size, and prove it by code on two tiles.
- The test for a veteran tile, in numbers: beside its plain form at game size in grey, the outline differs by a set share (measure the 16 pairs as drawn, and set the line so that EN92-1 and EN92-5 pass).
- Patch each elite's veteran line in `game-plan/ENEMIES-elites.md`. Entries for the 14 (edit where the body is right and one part is added). Gaps: `gaps.py EN92 EN93 EN94`.

## bosses_bodies_sweeper

Your 17: EN43-3, EN43-4, EN44-1, EN44-3, EN45-2, EN47-3, EN48-1, EN50-2, EN50-3, EN52-3, EN53-2, EN54-1, EN56-1, EN56-2, EN56-3, EN57-1, EN57-2.

- The rule: a regular grown large is a giant; a role boss is its own body. Write it into `game-plan/ENEMIES-bosses.md` with the Vampire Survivors precedent the report quotes. For the five that copy a regular (EN47-3, EN45-2, EN44-3, EN50-3, EN54-1), write into each boss card what makes the body its own: two or three parts the regular lacks, taken from the boss's role and signature move, and a test in numbers (your outline measure beside the regular at equal height, in grey).
- Land 6: give each of the five its size in L (length, and span or height where a wing or banner is wide), in its card, so that a banner or a wing does not shrink the body. Give the paint direction against the land 6 floor in numbers (your lightness measure: bodies 0.22 to 0.26 on a floor of 0.35). Write `plain rays, no arrowheads` for the eight-rayed star into the land 6 cards that carry it.
- The broken details as edits: bowstrings EN44-1 and EN53-2; the ball fused to the beetle EN50-2; the shield cut by the picture edge EN52-3; the fingertip cut EN43-4; EN43-3; EN48-1 (hat and lamp against its card).
- EN45-2 Reliquary Hart: `/root/mount_fit_judge` chooses its new coat, because white is now the ninth mount's. Write the body changes; for the coat write `as the mount fit ruling`.
- Entries for the 17. Follow-ons as the shared rule: `/root/stronger_forms_sweeper` handles the stronger forms; send it one message now with your list of plain bosses whose outline or paint changes. Gaps: `gaps.py EN56 EN57`.

## stronger_forms_sweeper

Your 15: EN67-1, EN68-1, EN68-3, EN69-3, EN70-1, EN70-3, EN73-2, EN73-3, EN74-2, EN75-1, EN75-3, EN76-1, EN76-2, EN76-3, EN77-2.

- For each: the one named part, where it sits on the body, and the edit. Where the boss card's stronger-form line does not name a part that can be seen (read `game-plan/ENEMIES-bosses.md`, `### How a stronger form differs`, and the card), patch the card so that it does. The test in numbers, by your first-pass measure.
- Follow-ons. These plain bosses are drawn again or edited in Round 6: EN44-1, EN44-3, EN45-2, EN47-3, EN48-1, EN50-2, EN50-3, EN52-3, EN53-2, EN54-1, EN56-1, EN56-2, EN56-3, EN57-1, EN57-2 (bosses helper), EN33-1 Briar Boggart, EN40-3 Treasury Chariot (its cargo becomes a plain treasury chest). For each, find its stronger-form tile in EN64 to EN77 (some are giants and have none). If that tile is one of your 15, its entry passes in the new plain form and is drawn after it. If it is not, open it and decide: does it carry the fault of its plain form (the same palette on the same floor, the same broken detail, the same copied outline)? If so, add an entry (edit of the new plain form); if not, say why it stands. Report the count of follow-ons apart from the 15.
- Entries. Gaps: `gaps.py EN76 EN77`.

## glade_bodies_reviewer

Your five: EN30-5 Cap-Blight Toadstool, EN31-3 Gloom Piper, EN33-1 Briar Boggart, EN35-2 and EN35-3 (the Gloaming Queen's later phases). Also EN32-3 Giant Redcap (stray danger colour) and the EN32 game-size plates (made at 0.78 L; they should be 1.35 L).

- For each of the five: the change, in the card's own terms, patched into the look line where the plan was the cause (`game-plan/ENEMIES-rosters.md`, `game-plan/boss-cards/LA7-gloaming-glade.md`, `game-plan/ENEMIES-lords.md`), and a test in numbers (how you measured that the Toadstool reads as scenery and that the Piper is lost in a crowd; the same measure is the pass line).
- EN32-3: by code or an edit? Measure the stray pixels in the reserved range; say which. EN32 plates: an entry `by code`.
- Follow-ons as the shared rule (tougher forms in EN88 and EN89, giants, the Boggart's stronger form is with `/root/stronger_forms_sweeper`).
- Gaps: `gaps.py SC7`.

## terrace_bodies_reviewer

Your three: EN38-5 Giant Dawn Lancer (lance upright, so it loses the regular's outline); EN36-1 and EN36-4 (too alike: decide which one changes, and how); EN40-3 Treasury Chariot (its cargo).

- EN40-3 is my card's fault. `game-plan/boss-cards/LA8-dawnreach-terrace.md` asks for `a gold ark, a box with two small winged figures on its lid`, which reads as the Ark of the Covenant. Patch the card to a plain treasury chest (iron-bound, no figures, no poles through rings), and check every other line of the land 8 files that describes the cargo.
- EN38 plates again at 1.35 L (by code). The experience gems are lost on the land 8 floor (you measured 1.37:1): write the rule for a dark edge on gems in land 8 as a number, where the plan owns pickups (`game-plan/BALANCE-build.md` or the feel file; find the owner), and prove it by code on the LA8 floor.
- Follow-ons as the shared rule (tougher forms in EN90 and EN91; the Chariot's stronger form is with `/root/stronger_forms_sweeper`).
- Gaps: `gaps.py EN36 EN38 EN41 SC8`.

## lords_bodies_sweeper

Your two: EN62-2 Winter Sovereign phase III (too like phase II) and EN41-3 Dawn Archon phase III (two halo rings where the plan asks for three arcs).

- For each: the change against the lords file's phase lines, and a test in numbers (your outline measure between phases; set the line from the lords you kept).
- The Ashen Monarch: measure, on clean cut-outs with the floor masked out, the share of body pixels inside the reserved danger colour range of `game-plan/GAME-PLAN-settings.md`, for phases I, II and III. If any phase breaks the rule, add an entry; if not, say so with the numbers.
- Gaps: `gaps.py EN59 EN60 EN61 EN62 EN63`.

## danger_marks_measurer

The report's `Danger marks and cues`. The shapes and meanings stand; the paint changes, by code.

- Write the paint rule into `game-plan/GAME-PLAN-settings.md` (the danger-mark colours section) and point `game-plan/ENEMIES-behaviours.md` (`### Marks, sound and reserved attacks`) at it: a dark outer edge and a light inner edge on every mark; the 6 px (2.0 pt) dark border the plan already sets; the edge sits inside the hit boundary. Give every width in px at 96.4 px per L and in L.
- A timing cue that does not rest on colour. Research how the genre shows `about to hit` without colour (open pages: Vampire Survivors, Survivor.io, Halls of Torment, Brotato, and the Xbox and Game Accessibility guidelines). Propose one cue, say how it differs for a harmless cue, and say where the plan already has it if it does.
- A portable script, `repo/research/round6/tools/mark_paint.py`, that applies the rule to a drawn mark and lays it on a floor at upright-phone game size, colour and grey. Prove the rule: plates for every FX6, FX8, FX9 and FX10 mark on the LA1 floor, the LA8 floor and the darkest of the eight floors (measure which). Give the pass line as a number (your contrast measure) and the result for each mark. Plates as JPEG under `repo/research/round6/marks/`, small.
- The single changes, as entries: FX9-6 split into a danger chevron for an attack that starts off screen and the neutral marker for where a boss, lord or Runner is (LR83 names both); FX9-3 split (name its two meanings and which keeps the shape); FX8-2 at 0.62 L deep and FX8-3 at 1.90 by 0.65 L; FX8-4 keeps its stripes to the last harmful moment; FX9-4 as three broad arcs; FX10-2 as broad brackets; the two edge cues on a small backplate; plates by code at 16 L for the arena-size marks that a close strip shrinks (list which strips).
- For each entry say whether it is a picture generator job or a by-code job. Gaps: `gaps.py FX8 FX9 FX10`.

## telegraph_practice_judge

The animation rule (step 1 of the report's `Attack strips`). It extends LR39; it does not replace it.

- Write a new file, `repo/game-plan/ENEMIES-animation.md`, at most about 150 lines: who is the authority (the attack card, then this rule, then the strip as a pose reference); which parts are painted on their own layers for each body class (regular, elite, giant, boss, lord, the knight's mount); how a clip is built from a card's times (tell, strike, recovery): which key is held, where the snap is, the easing of each part of the clip as named curves with numbers; the small motion in a hold; how the mark's fill is tied to the tell; what happens at impact (the plan's hit pause and flash, if `game-plan/BALANCE-feel.md` has them; point at the owner, do not set a second number); how a travelling strike moves; what a crowd of regulars may drop at 200 on screen (only if the plan already allows it; otherwise UNKNOWN and say so); Reduce Motion (point at the settings file).
- Research first, from pages you open in this task: how painted or sprite games in this family build attack tells (anticipation, hold, snap, recovery), with the developers' own words where they exist. What Vampire Survivors and Survivor.io do is to be stated from an opened page or left UNKNOWN.
- Every number in the rule is either the plan's (give file and setting name) or a PROPOSAL with its source. Do not contradict a card; where a card and the rule would differ, the card wins and the rule says so.
- State what the moving preview must show for the rule to be judged (hand this list to `/root/strips_pilot_judge` in a message as soon as you have it).
- Hand back the file through `mkpatch.sh` (it lists as a new file), rulings, report. No entries.

## strips_pilot_judge

The pilot AT1 (four strips) and the moving preview.

- Strict check of AT1-1 to AT1-4 by the tests under `Strip checkers` below. You found that AT1-1 moment 6 reads as a second wind-up and that AT1-4 shows one strike key where the card lists four. Write the entries that fix them (which moments are drawn again or added, with what passed in).
- The moving preview, as a spec the reference chat can make without guessing. It plays the four pilot strips on the upright phone (1179 by 2556, shown to fit a phone screen), each on its land's floor at 96.4 px per L, inside a crowd as thick as the plan gives for that minute, with the danger mark drawn by code and filling at the card's times. Between key poses it moves as the animation rule says (`/root/telegraph_practice_judge` is writing it and will message you what the preview must show). Say exactly: what is by code and what is cut from pictures; whether a body is moved as one cut-out or in parts (and if in parts, which, and how they are cut); the controls (replay, half speed, step); what is written under each (the card's name and times); what it is not (a build, approved art). Say what Brandon is asked after watching, as one question.
- The six families of step 3: pick one strip for each from the report's candidates (AT2-3; AT3-1 with AT18-4; AT8-4 or AT10-5; AT10-2; AT22-4 or AT22-5; AT28-5, AT29-3 or AT29-4). Open each candidate, apply the strict check, and pick the one with the fewest faults; list what must be fixed in it first.
- Hand back `preview-spec.md`, entries, gaps (`gaps.py AT1`), report.

## Strip checkers (strips_auditor_a, strips_auditor_b, and strip_checker_3 to strip_checker_13)

Your own message names your sheets. `planning-workspace/round6/strip_packs.json` lists the strips of each pack.

For every strip in your pack: run `card.py <tile>`, open the joined strip (`Rouge lite Game - Round 5 <TILE> - WxH.jpg`), and read its entry in the round's README (it names retakes and known faults). Where you suspect a fault, pull the clean moments with `getclean.py` and look at the moment itself before you list it. The tests:

- A. One body. The same parts, the same props in the same hands, the same colours in every moment, unless the card says a part is dropped, thrown or shed.
- B. One view. The camera, the zoom and the ground hold still between moments.
- C. The mark. It is the mark the card names, in the shape and at the fill the moment calls for; a harmless cue is not in the danger colour and a danger mark is; where the card gives a reach or a size in L and the body's length is known, the mark is not out by more than a third; it is not cut by the picture edge.
- D. The poses. The moments are the card's key poses, in order and in number (tell, strike, recovery); the strike is the moment anyone would pick; nothing in the recovery reads as a new wind-up; a card with several strike keys shows them.
- E. The frame. No body, weapon or mark is cut by the picture edge; no stray words or borders; nothing extra that the card does not have.

Sort every fault into one class:

- Class 1, the body misleads (tests A, D, E on the body): the moment is drawn again. One entry per strip, `follows` naming the strip and the moments (for example `'AT49-3 m3,m4'`), `action` `draw again`, `pictures` the number of moments, `pass_in` the first good moment and the body's cut-out, `change` naming the fault and the right state.
- Class 2, the mark contradicts the card (test C): no redraw. An entry with `action` `by code`: the mark is laid over the strip again by code from the card's numbers, or a line is written under the strip. Say which.
- Class 3, drift of floor or view that changes nothing a painter would copy (test B): no entry. List it in your report with the strip and the moment.

A strip with no fault gets a line in `checked.md` in your folder: the tile and `pass`. Every strip in your pack must appear in `checked.md` with pass, or class and moments. Do not list a fault you did not look at in the moment's own picture. If a strip's whole design is wrong against its card (not one moment), say so in a line for the lead instead of listing every moment.

Gaps: `gaps.py` with your sheets. An AT gap usually says the card lacked something the picture needed; say where the plan has it, or write the missing line into the card (patch) or a ruling.

## lord_backs_measurer

- The height number. Measure every back view (LB1 to LB8, three phases each) against its front phase picture: body height in px after scaling both to the same body length. Set the pass line from the data (PROPOSAL) and say which of the 24 pass. Write the number into `game-plan/ENEMIES-lords.md` (`## What is to be drawn`) where the trial's test says `within a set share`.
- The grey phone plate the trial EN42 never had: a script, `repo/research/round6/tools/back_plate.py`, that lays a back view at upright-phone game size (2.20 L at 96.4 px per L) beside the knight in grey; run it for EN42-1, EN42-2 and one of each lord, plates small under `repo/research/round6/backs/`.
- A crosswalk table for the plan: LB code and tile, lord, phase, the front tile it turns, pass or fix.
- Gaps: `gaps.py EN42 LB1 LB2 LB3 LB4 LB5 LB6 LB7 LB8`.

## lord_backs_judge

- Entries for the fixes: LB1 phase III, LB2 phases II and III, LB6 phase III, LB8 phase I: name each fault so that it can be pointed at, edit or draw again, what is passed in. LB7 phase II: the second take is the one to show (by code). LB5 is held: its staff changes hands between front and back, and it is redrawn only if back views survive the playable test; write that as a line, no entry. LB3, LB4 and LB7 keep.
- The rule for the build until Castellan Vane is playable: no attack is drawn from behind. Say what a lord does when the rider is behind it at the start of a tell, from the lords file and LR39 as they stand; where they do not say, write the ruling (PROPOSAL) with what the genre does from a page you open, and patch `game-plan/ENEMIES-lords.md`. State the test that would reopen attacks from behind, as something a play review can answer.

## run_screens_reviewer_a

Screens UI19 to UI25 (report table, `Screens to send back`): UI19-3 change; UI20 backgrounds on all four shapes, moments 2 to 7; UI21 draw again; UI24 change; UI25-3 moment 1 crop by code; UI22 and UI23 keep.

- Entries per tile and moment, with the three screen tests of the brief wherever a phone or iPad picture is drawn. For UI20 say what stands behind each bar (the ring, the boss named on the bar, at the ring scale of its fight). For UI21 name the one card design (which moments have it now) and the fix for the gold names on parchment (you measured 1.05:1; give the pass number). For UI24 and UI22 name the one Skip cue.
- Patch the screen's own section in `game-plan/SCREENS-run.md` only where the plan was missing or wrong.
- Gaps (the sheets keep; settle the gaps): `gaps.py UI49 UI50`.

## run_screens_reviewer_b

Screens UI26 to UI31 and UI51 to UI54 (report table).

- Entries per tile and moment with the screen tests. UI28-3 m1, UI29-3 m3, UI52-3 m2 and UI54-3 m1, m6, m7 are redrawn at the true phone shape; for every other upright-phone picture in your set that is the wrong shape, say whether a crop by code holds everything (measure) or it must be drawn again.
- UI26: what the Stats tab shows (the keys exist or they do not: see the gaps); UI27: the per-weapon damage view is not in the plan; leave it out and say so. UI53: what a first run really carries in moments 1 and 2, from the exact rules, and the right Skip sentence by its key.
- Patch `game-plan/SCREENS-run.md` and `game-plan/GAME-PLAN-text.md` only where the plan was missing or wrong; run `check_text.py` if you touch text.
- Gaps: `gaps.py UI26 UI27 UI28 UI29 UI31 UI53 UI54`.

## menu_screens_reviewer_a

Screens UI32, UI34, UI35, UI36, UI37, UI39 (report table).

- UI35 World Map goes first in the round, all four shapes. The fault: locked lands are in full colour under thin mist, and only the padlocks say locked. Brandon's pick is UI12-1 (Round 4): "UI12-1 world map idea a is my favorite. I like that the levels you haven't unlocked yet are in fog" (Nov 28). Make the fog a test by code: measure on UI12-1 how a fogged region differs from an open one (saturation, contrast, edge detail), and set the pass line from his pick. Also one flag per land (not the same flag on all eight), and plaques at the touch floor.
- UI39 Outfitter: my ruling, so do not reopen it: the Outfitter lists every look in each tab; a look the rider owns can be worn; one he does not own is shown locked with how to get it (the line `menu.outfitter.get_in_store`, or `ACHIEVEMENT` with its task and count); nothing is bought there. The faults are the lance where the Greatsword is equipped, the name plate that looks like a button, and the tab height.
- UI32-4 draw again; UI32-1 to -3 keep the kit's lettering (my call). UI34, UI36, UI37 as the table says.
- Entries per tile and moment with the screen tests. Patch `game-plan/SCREENS-menus.md` only where the plan was missing or wrong.
- Gaps: `gaps.py UI34 UI36 UI37 UI39`.

## menu_judge

UI33 Main menu, layout B, and the screen tests.

- Entries for UI33-1 to -4: the phone row at the touch floor; the lock tips at the text floor; the BACK button (on touch it is not drawn; Escape and the controller's B stay: check that against `game-plan/GAME-PLAN-exact-rules.md` and the settings file, and patch or rule); the NEW badge; the `Run abandoned` line out of the button plaque; the same three icons on every shape; UI33-4 drawn again (crest in two pieces, row 30 pt tall).
- The three screen tests of the brief: write them into the plan as the tests of every screen. The plan says 44 by 44 pt in `game-plan/GAME-PLAN-settings.md` (two lines) and in `game-plan/SCREENS-menus.md` (row A1): change them to 48 with the sources (Apple's 44 pt default and Material's 48 dp, from the pages, opened again), write a ruling, and say how each test is measured on a picture.
- Layout B as the working layout is now approved: change the lines that call it a working pick (LR15 and the files that cite it) only by a new ruling row; do not edit old rulings.
- Gap: `gaps.py UI33`.

## store_judge

UI38 Loadout, UI40 Store layout B, UI45 Prompts (report `Store layout` and table).

- UI40: -3 and -4 drawn again (the upright picture is 0.400 where the phone is 0.461; tabs 129 by 36 pt; the Buy button moves from tab to tab): give the layout numbers the painter needs (tab size, where Buy sits) as tests. -1 and -2: what changes.
- UI38: -2, -3, -4 drawn again; the three starters priced 200 (check `game-plan/BALANCE.md` `price_starter_weapon`); Pyre Nova's own art; Rune Stones as one shard as the Store shows; UI38-1 now shows the ninth mount as the White Hart once its second take exists (say which picture is passed in, and what is shown if it does not exist yet).
- UI45: the lock tip names the thing locked; add the line `Weapons and looks cannot be refunded.` (find its key in `game-plan/GAME-PLAN-text.md`).
- Store layout B is approved: write the ruling row that makes it the layout (it was a lean). Entries with the screen tests. Gaps: `gaps.py UI38 UI45`.

## menu_screens_reviewer_b

Screens UI41 to UI50 (report table): UI41, UI42 (phones), UI43, UI44, UI46, UI48 (phones) change; UI47, UI49, UI50 keep.

- UI41 Stable: the element word before each stage name; one line that mounts change looks, not stats (find or add the key; run `check_text.py`); phone text at the plan's 14 pt; the ninth slot now shows the White Hart once its second take exists.
- UI43 Bestiary: a count toward 176 and a jump by land (keys). UI44: reward previews that differ; dyes that show the dye. UI46: moments 4 and 5 (ending and credits) are a title and an empty scroll, and the words are Brandon's, later: no entry; say so. UI48 and UI42: text sizes on the phones.
- Entries per tile and moment with the screen tests. Patch `game-plan/SCREENS-menus.md` and the text file only where the plan was missing or wrong.
- Gaps: `gaps.py UI41 UI43 UI44 UI46`.

## mount_shape_judge

The White Hart's second take.

- Six places for six mutation lines. My sheet test named four places (feet, head, hide, back) and the picture maker drew to four; on the Hart the antlers fill the place Frost uses. From `game-plan/GAME-PLAN-systems.md` section 7 (the 18 mutation names by where each shows) and the MU5 to MU10 tiles, name the six places on a mount and what the Hart's second take must leave free at each (in L or as a share of the body). Patch section 7 or the mounts section so that the six places are the rule for every mount, and check the other eight mounts against it by eye (list any that fail; no entry for them).
- The second take as one entry (follows MO15-1): what changes, what stays (the coat, the antlers as a silhouette, the knight), the test in numbers (your outline measure against the eight mounts; six places free).
- The rider's dark edge and shadow by code, for every mount on every floor: the rule in px at 96.4 px per L and in L, with the pass number, proved by code for the Hart, the ivory War Bear and the pale grey Gryphon on lands 4, 5 and 8. Find the owner file (`game-plan/BALANCE-feel.md` or the settings file) and patch it.
- Do any sheets show mutations on a mount other than the Destrier? Say which. No mutation is drawn on the Hart in Round 6.

## mount_fit_judge

White is now the ninth mount's coat. Land 2 has two white stags: the regular Relic Stag (EN13-5, one of the enemies Brandon picked on Nov 28) and the boss Reliquary Hart (EN45-2).

- Choose a new coat for the two: try at least two candidates by code (recolour the cut-outs) on the land 2 floor at game size, measure contrast against the floor and distance from the White Hart, and pick one. Keep the chest in the antlers. The coat must not use the reserved danger colour.
- Entries: EN13-5 as an edit (its picked picture is passed in; only the coat changes); EN45-2's coat (its body is with `/root/bosses_bodies_sweeper`: send it your coat as soon as you have it). Follow-ons: the Relic Stag's tougher form and any giant or elite drawn from it (find them in section 10); each an edit.
- Patch the look lines in `game-plan/ENEMIES-rosters.md` and the land 2 boss card. List under `Waits for his pick` every strip and screen that shows either stag.

## mount_practice_researcher

Write the White Hart into the plan as the ninth mount, won from the Gloaming Queen in land 7.

- Every line that says `the ninth mount` or shows it unnamed: `rg -n -i 'ninth mount|ninth slot|dark shape'` over `game-plan/` and fix each to the White Hart: the catalogue's mount list, the systems file, the text keys (name, the mount-won line; run `check_text.py` and `check_catalogue.py`), the screens files (Stable, Loadout, Mount won), the lords file. It is a look, with the same stats as every mount.
- A ruling row that follows LR72: the pick (recommended by me, approved by Brandon on Nov 29 with the sentence in the brief), the working name, that MO15-1 is the picture until its second take is passed, and that the name is low risk as a working name and not cleared.
- No entries.

## prop_sizes_writer

Fresh to this work. The Round 5 README says the game-size check could not be made for 47 prop tiles: 46 have no size in the plan and one, PR17-5, has two. Find the list in `references/drafts/round-5/README.md` (search `could not` and `PR17-5`) and in `references/SHEETS-PLAN.md` section 10 (PR7 to PR21).

- For each of the 47: its size in L (length and width, or diameter), taken first from the attack card that uses it (a reach, a radius, a lane width: give the file and heading), and only where no card says, from its owner's body length; label which. For PR17-5 choose between its two sizes and say why.
- Write them where the plan owns sizes: find the owner (`game-plan/BALANCE-feel.md` section 4 holds body sizes; props may sit in the boss cards). One table, named so that the reference chat and the build both find it.
- Entries: one `by code` entry per prop sheet for the game-size plates that can now be made. Gaps: `gaps.py PR10 PR13 PR14 PR17 PR20 PR21`.

## open_items_researcher

- The app icon UI9-4 (Brandon, Nov 28: "UI9-4 is my pick for the icon"). Open the picked picture (Round 3 or 4; find it). Does the art reach all four corners, or are rounded corners painted in? Open the stores' own pages on icon shape and size (Apple, Google Play, and the web app manifest's maskable icon) and say what export is needed. One entry: by code if the art reaches the corners, an edit if the corners must be painted.
- Check `game-plan/` for any line that still says the game's name or icon is open, and list them.
