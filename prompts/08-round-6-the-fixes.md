# Prompt: Round 6, the fixes

Written by Project Planner on Nov 29, 2026, about 8:22 PM Mountain Time, for the reference chat, Rouge lite Game (Planning). Brandon does not paste this one. Project Planner mails it to the reference chat and shows it to him in full in the same hour, on his words to Project Planner of about 5:41 PM MT that day: "Once you finished with what you’re currently working on. Please get our rogue light game back to work. There is so much for him to do. He should never not be working, unless he’s waiting on direction from you" [rogue light = roguelite] The rulings the pictures follow are LR95 to LR221 in `game-plan/LEAD-RULINGS.md`. The entry-by-entry detail is in `references/SHEETS-PLAN.md`, section 11, and in `references/ROUND6-ENTRIES.json`. Kept here for the record.

```text
REFERENCE RUN
Project: Rouge lite Game
Mode: Multi-agent
Repo: https://github.com/BrandonChurch93/Top-Down-Rouge-Like-Game (branch main)
Subjects: Round 6: the fixes to Round 5. No new subject list. Every entry follows one Round 5 tile and says what goes back and how: (1) the marks, plates, captions and labels that are made by code; (2) the bodies that go back, with the second take of the ninth mount; (3) the attack strips, a moving preview of the four pilot strips, then one preview for each of six attack families; (4) the screens that change. Every entry is set out in references/SHEETS-PLAN.md, section 11: 185 sheets, 513 tiles and 842 entries; 607 pictures to draw; 23 plates made by code that take no code of their own (counts of what is listed, by research/round6/tools/count11.py, not a cap).
Style notes: The look Brandon approved in your motion test clips (Project Planner reads it as ACE2, the bright lit look of Motion Test 04) and the painted game both stand; neither is reopened. The style references, and what each controls, are as in your Round 3 README. The interface kit is UI17-1, his pick. His picks (listed below) are passed in wherever their subject is drawn. The danger colour is reserved: stroke #CD2449, fill #E63962 (game-plan/GAME-PLAN-settings.md, section 3). No body, prop or harmless cue may use it, and research/round6/tools/danger_check.py measures that.

Rule: Load `reference-derby` and deliver the reference sheets as attached files for user selection.

Project Planner mails this run to you, on Brandon's words to Project Planner of about 5:41 PM MT, Nov 29, 2026, quoted whole below. He did not paste it. He wrote them in the Project Planner chat, whose address is under Never idle, and they can be read there.

Read HOUSE-RULES.md and shared/ in the private repo BrandonChurch93/studio-workflow first. Then pull the project repo and read:
- PLAN.md: the four sections headed Brandon's words of about 12:24 PM MT, about 1:55 PM MT, about 3:48 PM MT and about 5:41 PM MT, Nov 29, 2026, and the one of about 5:42 PM MT, Nov 28, 2026, which holds his bar.
- research/round6/ROUND5-DECISIONS.md: Project Planner's nine recommendations on Round 5, with the reason and the case against each.
- game-plan/LEAD-RULINGS.md, under the heading Rulings of Nov 29, 2026, after Round 5: LR95 to LR221. Read LR95, LR104, LR110 and LR125 first. A ruling wins over a plan file.
- references/SHEETS-PLAN.md, section 11 (new): the rules of the round, the codes, the glance table, the order and what is not drawn. Section 10 is the Round 5 record as it was ordered. Section 11 and the live plan win over it.
- The detail files: references/ROUND6-screens-run.md, references/ROUND6-screens-menus.md, references/ROUND6-marks.md, references/ROUND6-bodies.md, references/ROUND6-strips-AT1-AT29.md, references/ROUND6-strips-AT30-AT69.md, references/ROUND6-strips-AT70-AT92.md and references/ROUND6-plates.md. They are about 1.2 MB together, so do not read them whole: read the How to read lines at the top of each, take the entries of a tile with entry.py when that tile is drawn, and give each helper the entries of its own tiles. The same list as data, one object for an entry: references/ROUND6-ENTRIES.json. This message is the outline. Section 11 and the entries are the detail, and they win over this message.
- game-plan/README.md (which file holds what) and game-plan/ENEMIES-animation.md (new: how a clip is built from a card).
- research/round6/PREVIEW-SPEC.md (the whole spec of the moving preview), research/round6/caption-times.md (the times printed under the strips) and research/round6/GAPS.md (what became of each of the 179 plan gaps you listed in Round 5).
- The tools in research/round6/tools/, run from the repo's root: count11.py (the counts); entry.py <code> (prints the entries of one Round 5 or Round 6 code; entry.py --after <code> lists what is drawn after a tile); clean_copy.py <tile> (writes the clean originals of a Round 5 tile out of git, where they are kept as references/drafts/round-5/clean/Rouge lite Game - Round 5 <PIC> - Clean - <W>x<H>.webp. By default it writes copies 1100 px wide, the size the entries' measurements at 1100 px were taken on; add --width 0 for the original at full size, which is what is passed in and what a test in pixels on the clean original is run on. It serves Round 5 tiles only: the eleven older tiles with an entry, UI9-4, FX6-1 to FX6-9 and EN13-5, have their clean originals in references/drafts/round-3/clean/ and references/drafts/round-4/clean/); waits.py (the tiles that only show a body Round 6 draws again). The tests of the entries name the others.
If the project repo cannot be read, do not stop: keep retrying, mail Project Planner at once (the address is under Never idle), and meanwhile set up the Round 6 folder and page. Nothing is drawn from this outline alone. If studio-workflow cannot be read, work from your last copy of it and say so in your first status. If you find yourself without your team, tell Partner in one line and keep working.

Name. The game's name is Dusk Knight, as in Round 5. The title word inside every picture is DUSK KNIGHT, in capitals, on one line, or DUSK above KNIGHT where one line does not fit. Brandon keeps this chat's title; it read Rouge lite Game (Planning) when Project Planner looked at about 7:47 PM MT, Nov 29 (MEASURED). As in Rounds 4 and 5, use the title as it reads when you start for every file this round makes and for the page's heading, say in your first status which name you used, and finish the round under it. If the title changes while you work, after the round's last push correct the files of every round in one commit if that puts neither the pages nor their tiles at risk; if it does, leave them and say so. The pages keep their addresses either way.

Why this run. Round 5 is drawn. Brandon's four messages of Nov 29, 2026 are in PLAN.md whole:
- About 12:24 PM MT, in this chat: "Pick the Recommended view size for the Round 5 run screens"
- About 1:55 PM MT, to Project Planner: "Please take a look at our rogue light game. There are some decisions that need to be made here. What's your recommendations for them?" [rogue light = roguelite]
- About 3:48 PM MT, on Project Planner's nine recommendations (research/round6/ROUND5-DECISIONS.md): "Looks great to me! Let's get to work on this"
- About 5:41 PM MT, to Project Planner: "Once you finished with what you’re currently working on. Please get our rogue light game back to work. There is so much for him to do. He should never not be working, unless he’s waiting on direction from you" [rogue light = roguelite]
His one sentence of about 3:48 PM MT approved the recommendations as a whole. He chose no detail of them. Every detail of Round 6 (which pictures go back, how, the new names, the tests, the order, the moving preview) is Project Planner's proposal, written into the plan as LR95 to LR221. None of it is his rule, and anything he says in this chat overrides it. Below, a line introduced as his words is his, and [square brackets] show how his dictation is read.

His bar stands, in his words of about 5:42 PM MT, Nov 28: "I wasn't looking to take the easy way out, but I was looking to build something really awesome that's a great user experience in his great visually." [in his great = and is great]

Never idle. His words of about 5:41 PM MT are quoted whole above. Under them, Project Planner's direction:
- The run does not stop while any entry of section 11 is open, and it never stops to wait for Brandon.
- Whenever it has no work left, or needs direction, it mails Project Planner at once at https://www.perplexity.ai/computer/tasks/145f5686-3531-413b-a454-e636ea548c81 with what is done, what is blocked and what it proposes to do next, and keeps working on everything else meanwhile. It does not wait in silence.
- A question that is Brandon's alone (a pick of a body, the question of the moving preview) goes in a status in this chat as its Decision needed line, and the work goes on. If such a question holds up a group or the finish, also send Partner one line (house rule 22).
- Do not ask Brandon for the ending's words or the credits' names. They are his and stay open (LR103).
- Run git pull on the project repo before each group. Follow-up commits may correct entries while you work, and an entry as it reads when its picture is drawn is the one that counts.

His picks. All his picks of Nov 28 stand (sections 9 and 10 of references/SHEETS-PLAN.md), and one is new: the Recommended view size for the Round 5 run screens, in his words of about 12:24 PM MT above (324 square L in your Round 5 README). Round 6 draws its run screens at the same size; that reach is Project Planner's reading, since his words name Round 5. Pass in the cut-out of the one subject, not its whole sheet. references/approved/ stays untouched until he names a picture as final.

What his sentence approved, as a whole. The nine recommendations, one line each. Each is Project Planner's, and each stays his to change:
- The ninth mount is the White Hart (MO15-1), with one second take.
- The Store is layout B (UI40).
- The main menu is layout B (UI33).
- No screen of UI19 to UI54 is cut.
- Eight working names change (below).
- The bodies with a fault go back for a redraw or a named edit, and the rest are kept: bodies of lands 7 and 8, two lords' later phases, bosses and giants, stronger forms, tougher forms and veteran elites.
- The danger marks and harmless cues keep their shapes and what they mean and change their paint, and two cues are split off as subjects of their own.
- The attack strips, in three steps: a rule (game-plan/ENEMIES-animation.md), then a moving preview of the four pilot strips, then one preview for each of six families.
- The lords from behind keep their bodies and get no attacks from behind until Castellan Vane is playable.
On a tile, none of these is labelled as his pick of a detail. The label is: Recommended by Project Planner; the nine recommendations approved as a whole by Brandon, Nov 29.
Two things in the list are outside the nine, and he has not seen either: the app icon's export (LR159) and the prop sizes (LR204 to LR209). Their tiles say so.

Names. Eight working names changed (LR110), old to new: Dawnreach Terrace to Highdawn Terrace; Sun-Wheel to Brazen Eye-Wheel; Lady of the Ring to Armillary Countess; Gilded Hob-King to Hob Horse-Thief; Dusk Moth to Gorget Moth; Seraph of the Choir to Chime Caller; Colossus of the Gate to Gold-Seam Titan; Thurifer to Smoke-Chain Bearer. Seraph of the Long Watch and Drowned Colossus keep their names.
- The new names are used in every word painted or printed in Round 6. Words on a screen are copied from game-plan/GAME-PLAN-text.md by key, as in Round 5.
- Round 5's pictures and page keep the names they were drawn under. Round 6's captions use the new names and say which Round 5 tile they follow.
- The file game-plan/boss-cards/LA8-dawnreach-terrace.md keeps its old name on purpose.

Codes. Round 6 sheets take new codes that continue the old ones: UI55 to UI86, FX11 to FX15, EN95 to EN146, MO16, LB9 to LB12, SC9 and AT93 to AT182. Section 11 lists every one beside the tile it follows, and a moment keeps its number. A plate made by code that takes no code of its own is filed as Plate after <code> in references/ROUND6-plates.md. No code is used twice, and take numbers stay for fault retakes.

How a picture goes back (LR104 and LR95). Each entry names the Round 5 tile it follows, what to pass in, what changes, what is kept, the test, its source in the plan, its cause and the evidence. It goes back in one of four ways:
- draw again: a new picture from the pass-ins. A change to a picture's shape, size or framing is always drawn again, never edited.
- edit: the Round 5 picture is passed in and one named thing changes.
- add moment: one more moment for a strip.
- by code: no call to the picture generator. A mark, caption, label, plate, crop or join made by script.
Entries by way: draw again 275, edit 183, add moment 24, by code 360. These four count entries, and one entry can cover several pictures. In the Subjects line, the pictures figure counts pictures to draw, and the plates figure counts plates made by code that take no code of their own.
If an entry marked edit turns out to need the frame's shape changed, that is an error of the list: draw it again with the Round 5 picture among the pass-ins, and write it in the README of round-6 as a gap.
In an entry, picked or the pick means the Round 6 take that passed your own check (LR104). It never means a choice of Brandon's. MEASURED in an entry is the measurement of the helper who wrote the entry.
An attack strip is a pose reference, and its card is the authority for every size, place and time. A strip's fault is one of three classes (LR95). Class 1, the body misleads: the moment is drawn again. Class 2, a mark is out by more than a third or differs from its card while the body is right: the mark is laid again by code at the card's numbers, as an overlay or on a plate beside the strip, never by a caption alone. Class 3, the floor or the view drifts in a way no painter would copy: nothing is drawn, and it is listed. Code lays marks, never bodies.

Order (PROPOSAL of Project Planner; Brandon has set none). Nothing in Round 6 waits for Brandon. Eighteen Round 5 tiles are not drawn in Round 6 at all: AT24-2, AT31-3, AT42-2, AT43-1, AT43-3, AT60-3, AT74-3, AT75-3, AT76-3, AT82-3, AT83-3, AT92-1, LB5-3, LB7-2, LB7-3, LB8-3, SC7-1, SC8-1. They are sound pictures that only show a body Round 6 draws again or edits, and they wait for his pick of that body (LR104; section 11, Not drawn in Round 6, gives each with its body, and research/round6/tools/waits.py finds thirteen of them). Two of the eighteen still get work by code that does not redraw them: SC8-1 its gem edge proof, and LB7-2 its record line and its grey plate. If your own call records show another such tile, add it and say so.
- At once, and beside everything else: the work by code. The marks and cues, the captions and labels, the overlays, and every plate that needs no Round 6 body.
- First of the drawn work: the bodies, because screens and strips show them. A plain body before its stronger form, its tougher form and its veteran trim; a lord before its back view; the White Hart's second take and the Relic Stag with the first bodies. An entry's Drawn after line names the Round 6 tile it needs.
- With the first bodies: the four pilot strips of AT1 (AT93-1 to AT93-4) and the moving preview of them (below), because it tests the animation rule before anything else is built on it.
- Then the other attack strips and the screens, each after the tiles its entries name. A strip or a screen whose entries name no tile does not wait.
- Then the six family previews. They do not wait for Brandon's answer on the pilot preview.
- A tile that fails its test after its retake is shown with the fault written on it, as in Round 5, and what is drawn after it uses the better take, named as such.
- When nothing else is open: on every Round 5 screen picture that has no entry, run the shape test of LR125 by code, and the touch and text tests on boxes a reviewer marks on each (the text with research/round6/tools/cap_height.py). Mail Project Planner the list of those that fail, with the boxes, and with it the kept pictures whose controls were measured under the floor (METHOD, Kept pictures). Nothing is drawn from that list until Project Planner has written entries for it.

GROUP 1. Made by code: the marks, the plates and the icon.
- The marks and cues (FX11 to FX15: 26 entries, no picture to draw). The shapes and what they mean stand. The paint changes so that a mark shows on a pale floor: a dark outer edge of 6 px and a pale inner edge of 3 px on the upright phone, both inside the mark (LR160), and a timing cue that never rests on colour alone (LR161). research/round6/tools/mark_paint.py lays that paint and measures the edge test that 23 of the 26 mark entries open with (contrast of at least 3 to 1, and at least 95% of the dark-edge samples paired). The three screen-edge signs on a plate (FX13-6, FX14-3 and FX15-2) open with the plate test instead (LR163, LR227): a 72 x 54 px plate, 18 px in from the safe edge, the sign at least 4.5 to 1 against its plate. The paired-edge numbers the tool prints for FX13-6 and FX14-3 (1.38 to 1) are not a test of them: its proof command for the 26 marks on LA1, LA8 and LA2, its paint command for one mask on one floor. FX9-3 and FX9-6 are each split in two (LR162, LR163): FX15-1 is the harmless root circle and FX15-2 the entry chevron. The marks are proved on the floors their entries pass in (LA1, LA8 and LA2). The hurt area never grows.
- The plates (23 entries, no picture to draw; references/ROUND6-plates.md). Twelve prop boards at game size on their floors (LR204 to LR209), ten grey plates at upright-phone size that set a lord or its back view beside the knight, and one record line. The lords' arena plates at 16 L (LR164) are entries on their strips. A plate that needs a Round 6 body follows that body.
- The app icon (UI55-1: 1 entry, 1 picture to draw). UI9-4 stays his pick. Only its export changes (LR159), and it is shown beside his pick.

GROUP 2. The bodies.
- The ninth mount and the Relic Stag (EN95-1 and MO16-1: 3 entries, 2 pictures to draw). One second take of the White Hart, an edit that keeps the coat, both outside forks and the KN1 rider (LR112). MO15-1 stays its picture until the second take passes its check. The Relic Stag of land 2 changes coat so that white stays the mount's (LR115); the Reliquary Hart is drawn again in the same new coat with the bosses.
- Gloaming Glade (7 entries, 5 pictures to draw) and Highdawn Terrace (6 entries, 3 pictures to draw).
- The lords' later phases (2 entries, 2 pictures to draw).
- Bosses and giants (18 entries, 18 pictures to draw). A role boss is its own body, not a regular grown large, and its paint suits its own floor.
- Stronger forms (27 entries, 27 pictures to draw). Mostly an edit of the one named part.
- Tougher forms (42 entries, 42 pictures to draw). Each must differ from its first form and from its floor by the amount its entry states, measured by code at phone size.
- Veteran elites (14 entries, 14 pictures to draw). Each gets the one added part its entry names.
- The lords from behind (LB9 to LB12: 5 entries, 5 pictures to draw), after their lords. Bodies only. No attack is drawn from behind (LR188).

GROUP 3. The attack strips (AT93 to AT182: 390 entries, 230 pictures to draw).
- His words of about 5:20 PM MT, Nov 28: "especially the animation side on what their attacks are gonna look like that way we can go ahead and have all those defined and our agent isn't just guessing".
- The pilot first: the four strips of AT1 get their fixes (AT93-1 to AT93-4), then the moving preview is made from them.
- Every time under a strip comes from its card or from a setting the card names (LR97, LR108). research/round6/caption-times.md has them. Captions are laid by code.
- A Bolt line is laid by code as wide as the thing that hurts (LR96). A strip shows one body unless its card names a group (LR220).
- A lord's fight is drawn on the land's own floor inside the Arena ring, and Castellan Vane's on the LA1 courtyard (LR101). No separate arena floor is drawn.

MOVING PREVIEW (step 2 of the recommendation on attack strips that Brandon's sentence of about 3:48 PM MT approved; he chose no detail of it). The whole spec is research/round6/PREVIEW-SPEC.md. It wins over this outline, game-plan/ENEMIES-animation.md wins over it, and a card wins over both (LR165).
- One small page at an address of its own, private to Brandon's account as the review page is. The review pages keep their addresses.
- Four clips, one for each pilot strip (AT93-1 to AT93-4, which follow AT1-1 to AT1-4), on the upright phone (1179 by 2556) at 96.4 px per L and 60 frames a second, with the camera and the floor held still.
- Each clip in five copies: the attack alone; in the crowd its card gives; in a stress crowd of 200 with gems and weapon effects; in grey; and with Reduce Motion on. One more run skips every fourth frame.
- The floor, the marks, the crowd and the timing are made by code from the card. The strips never set timing (LR165 to LR169).
- The bodies are cut from the clean Round 6 moments in the parts LR212 names: the weapon with the hands holding it, the arms, the cloak or mantle, the head, and wings where a body has them. No pilot body has wings, so a pilot key is at most four parts; torso and legs stay one piece. Where a part cannot be cut clean, the key is moved as one piece with a two-frame cross-fade, and the clip's caption says one piece.
- Controls: replay, half speed, one frame forward and back, pause, and a switch for each copy.
- A caption on each clip says whether it shows the strip before or after its Round 6 fixes, with the card's name, its plan heading and its times.
- The clips of AT1-2 and AT1-4 show a loop after the first: the tell is the card's own time, without the 0.2 s that LR79 adds to a boss's first loop, and line 3 of game-plan/ENEMIES-animation.md, section 11, is ticked on its otherwise clause.
- A table of every frame can be saved from the page (frame, phase, key shown, mark progress, the offset of each layer). game-plan/ENEMIES-animation.md, section 11, lists eight lines to tick. Each is ticked from that table, and the result goes in the status.
- Silent. It is for looking only. It is not a build of the game, nothing in it is carried into the build, and it is not approved art. For everything else, reference-derby's rule against building in a reference run stands.
- Open it yourself at phone width before you give its address. The status that carries the address attaches screenshots of it (house rule 5a).
- One question goes to Brandon in the status that carries the address, as its Decision needed line: watching these four, can he tell when each attack will hit and where to ride, without reading the captions.
- Step 3 follows that status and does not wait for his answer: one clip for each of the six families of LR213 (AT2-3; AT3-1 with AT18-4; AT8-4; AT10-2; AT22-5; AT28-5), built the same way from the Round 6 moments of each strip where Round 6 changes them.

GROUP 4. The screens: in a run (157 entries, 99 pictures to draw) and outside a run (121 entries, 159 pictures to draw).
- His words of about 5:20 PM MT, Nov 28: "Then we can regenerate any of these screens that needs to change so we get finalize views of whatever everything is actually going to look like." [finalize views = finalized views]
- Every screen of UI19 to UI54 stays in the game. The Store (UI75 follows UI40) and the main menu (UI68 follows UI33) are layout B.
- The World Map (UI70 follows UI35) is drawn again on all four shapes, with fog over the lands not yet opened (LR126; research/round6/tools/fog_check.py measures it). His words of about 5:20 PM MT, Nov 28: "For the world map ideas UI12-1 world map idea a is my favorite. I like that the levels you haven't unlocked yet are in fog"
- Three tests hold on every screen picture, each measured by code (LR125). Shape: the upright phone is 0.461 wide to tall, within 0.005; the phone held sideways is between 2.146 and 2.193. Touch: every finger control is at least 48 by 48 pt, which is 144 px on a 1179 px wide upright or 2556 px wide sideways phone picture and 96 px on a 2048 px wide iPad picture; a picture drawn at another size scales from the width of its own shape. Text: the smallest text is 11 pt, a cap height of about 23 px on a 1179 px wide phone picture (research/round6/tools/cap_height.py); where the plan gives a larger size, that size is the test.
- The upright phone's shape, as you made it in Round 5 (STATED, your Round 5 README, UI34-3): where the generator returns 794 by 1981 (0.401), the layout stays inside the central band, y 130 to 1852, the top and bottom 130 px bands hold background only and are cropped by code, and the clean original is the uncropped picture. A picture that comes back at the true shape needs no crop.
- A screen that shows a body or the mount uses the Round 6 take that passed your check.
- A screen drawn again that shows the HUD shows the Round 6 HUD: UI56-1 on the upright phone, and on the iPad and the sideways phone the rows headed Pause button, corrected (Round 6) in game-plan/SCREENS-run.md (LR141, LR147).
- UI81 follows UI46 (Win and ending). Its entries repaint the Highdawn Terrace plaque on the World Map moments and draw two upright-phone moments again at the true shape. The ending and the credits (UI46, moments 4 and 5) are not drawn again for their words (LR103).
- A screen whose state has no checked sample keeps the nearest checked sample's values, or a dash, and its tile is labelled by code: Layout fixture: values not modelled (LR102).

THE PAGE (a page of its own for Round 6):
- STATED, your own figures: Round 5's page holds 4,824 files (your Round 5 closing message), and the host takes at most 5,000 files for one page (MEASURED by you, your Round 5 README). So Round 6 goes on a page of its own, kept under that limit, and split by group onto linked pages if it would pass it. The Round 5 page keeps its address, and each page links to the other.
- Each Round 6 tile sits beside the Round 5 tile it follows, with what changed in one line under it, the way it went back, and its entry's test result. The same mark button and note box as before.
- The menu follows the groups above, and inside groups 2 and 3 by land. A strip is shown wide enough to read each moment on a phone. A game-size check opens with its tile.
- A tile that rests on a working pick says so and names it. His picks keep their marks.
- The top of the page says when it was last updated (Mountain Time), how many Round 6 entries are done and which are still to come, and links the moving preview once it exists. Keep the line that marks and notes last only while the page is open, and keep the Gather button.

STANDING RULES (Brandon's house rules and the reference-derby skill; they are not Project Planner's to change):
- Pictures only: reference-derby says not to build during a reference-only run. No ElevenLabs calls: no budget has been stated (house rule 17).
- Every status is a real delivered message in the shared/status.md form, with each group as a phase, the newest pictures attached (2 to 4 small images, as shared/status.md has it), and the page's address in place of a preview video (house rules 4, 5a and 6). A status is not a pause, and neither is a question from Brandon (house rule 7).
- The sheets are delivered as attached files (the Rule line above, and reference-derby).
- If something truly needs Brandon, ask in this chat, send Partner one line, and keep working on everything that is not blocked (house rule 22).
- Label claims MEASURED, STATED or UNKNOWN, and show times in Mountain Time (house rules 18 and 19).
- references/approved/ stays untouched.

METHOD (suggested by Project Planner; not Brandon's rules or limits, and anything Brandon says in this chat overrides it). Brandon has stated no round limit, no time limit and no cap on pictures.
- What pictures only means this round (Project Planner's reading, not Brandon's words): no game code, no frames cut for the game, no sound. The one exception is the moving preview as set out above; it rests on the recommendation on attack strips, which his sentence of about 3:48 PM MT approved as a whole.
- Files. The folder is references/drafts/round-6/, with clean/ and prompts/ inside and a README like Round 5's. File names follow the patterns of your Round 5 README, with the project's name and Round 6. Every file starts with the project's name, says what it is and ends with its size, and no two share a name (house rules 11 and 12). A video made along the way, if any, follows the same pattern with a number and a plain description (house rule 15). Where an entry gives a shorter file name, the house form wins. A Round 6 picture never replaces a Round 5 file.
- What to pass in. What the entry names: the Round 5 picture for an edit, the cut-out of the one body, the mark's own tile, the land's floor, the kit's part. Never a whole sheet.
- Faults. A fault is a failed test of the entry: a number measured by code, a list a reviewer ticks, or a blind sort. No retakes for taste. The reviewer gets the entry and Brandon's sentence, where there is one. A test line that begins On a build, or asks for a build, a replay, a capture, a runtime or scrolling, is for the build later: it is not run this round and is not a fault. On a picture, a touch rectangle or a hit area means the drawn frame of the control, and a text or style size means the letters as drawn.
- Kept pictures. Under LR141 a kept picture stands as a look reference. Where an edit or a by code entry's Change does not name a control (the Pause box of the HUD behind a panel, for one), a touch or text test on that control is measured and written on the tile; it is not a fault and gives no retake, and the sweep named last under Order lists those pictures. A picture drawn again must pass on every control.
- Takes. One take per picture. A call that fails or returns no picture is run again and is not a take, as in Round 5. A picture is retaken once when it fails its entry's test. If the retake fails the same test, do not loop: show the better take with the fault written on its tile, and move on. Log every fault and keep every take.
- Gaps. If the plan files disagree, or an entry lacks what a picture needs, do not guess and do not stop: follow game-plan/LEAD-RULINGS.md where it rules, otherwise the file the entry names as its source, write the gap in the README of round-6 with the file and heading, and carry on. Anything that needs Project Planner's ruling is also mailed to Project Planner at the address above.
- Working picks. Where a picture needs a choice Brandon has not made, make one, say which and why in one line, and carry on. A working pick is not an approval.
- Names are working labels. Original designs: do not recreate characters, enemies or art from Vampire Survivors, Survivor.io, Diablo or any other game.
- Pushes as in Round 5, as each group lands and at least after every twenty sheets inside a group. A failed push does not stop the run: keep going, retry, and report it.
- Keep yourself going: set a repeating wake-up so that the run continues after a turn ends. It stays on until the sweep named last under Order is done and its list is mailed to Project Planner. After a compaction, load reference-derby again and read this message again; it is kept in the repo as prompts/08-round-6-the-fixes.md.
- When to send a status: when the moving preview of the pilot is open, with its question; as each group lands; when the six family previews are open; and about once an hour when none of those has happened. When a group lands, deliver its sheets as well, as in Round 5: its contact sheet first, then its code-stamped sheets as files, over more than one message where one cannot hold them.
- The closing message, when every entry of section 11 is done or shown with its fault. First line: what Brandon does next, which is to open the Round 6 page and answer by code.
- Then the picks this round asks of him, one line each: the bodies drawn again, to keep or change; the question of the moving preview, if he has not answered; the second take of the White Hart; the app icon's new export beside his pick.
- Then one line saying that what is still his from before, and is not part of this run, is listed in PLAN.md under Open, for Brandon: among other things the repo's name, the title's lettering, whether there is a fifth starting weapon, the ending's words and the credits' names.
- Then: that Round 6 is complete; the MEASURED counts of what landed, by the four ways; what failed or is missing; the eighteen tiles that wait for his pick of a body; every working pick you made; every gap you found; which message delivered each group's sheets; the addresses of the Round 6 page and the moving preview; the commit link; the ElevenLabs credits used, which is 0; one contact sheet per group attached. Then mail Project Planner the same, with what you propose to do next, and go on to the sweep named last under Order. After that you are waiting on Project Planner's direction. Do not invent subjects beyond the entries.
```
