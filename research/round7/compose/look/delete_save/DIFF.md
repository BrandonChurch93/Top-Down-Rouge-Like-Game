# delete_save: reference against composed

Layout writer for the save prompts, Mon Nov 30, 2026, written by about 9:37 PM MT, composed numbers checked 9:42 PM MT. Sheets in this folder, eight, all opened. Sheets made again at 9:53 PM MT on the Text size 100% pictures of the render that ended 9:53 PM MT (exit 0); one opened again, nothing in the lines below moved (noted 9:54 PM MT).
Labels: MEASURED (read off the sheet by eye, about), STATED (a named file), UNKNOWN, PROPOSAL.
How measured: painted numbers read by eye on the sheets and on two ruler crops (iPad and upright step 2), give or take 4 pt (8 px on the computer). Composed numbers MEASURED from `out/<screen>/<moment>_<shape>_measures.json` (Text size 100%) and the layout built in memory at 100% (no render). Computer numbers are px of 1920.
Letters: R ruling, F floor, C plan corrects the painting, K kit lacks the piece, B to be rebuilt.

References (eight of eight pictures have one):
- step1: upright R6 UI69-3 m4 take 2; sideways R6 UI69-4 m4 take 2; computer R5 UI34-1 m4; iPad R5 UI34-2 m4 (cut from the sheet, low detail).
- step2: upright R6 UI69-3 m5 take 2; sideways R6 UI69-4 m5 take 2; computer R6 UI69-1 m5 take 2; iPad R6 UI69-2 m5.

## Arrangement

1. B. Width of the prompt on the wide shapes. MEASURED: painted 530 pt on the sideways phone (62% of the width), 770 pt on the iPad (75%), 1,016 pt on the computer (53%); composed 361 pt on all three (506 on the computer). Upright phone: about 368 painted, 361 composed, match.
2. B. The title stands on one line on the three wide shapes in both steps; composed step 2 breaks `DELETE THIS SAVE FOR GOOD?` in two. Follows from 1.
3. B. The body stands on one line on the three wide shapes; composed has two. Follows from 1. Upright phone: two lines in both, match.
4. R. Buttons of step 2: painted CANCEL and DELETE SAVE are near equal; composed CANCEL is the narrower on the upright phone (G2R-5 (4a): each button the width its content needs before words lose their icons). With item 1 done the wide shapes can hold equal halves: B there.
5. B. The crest stands across the top edge of the prompt, half above it; composed has no room above the title for it.
6. MATCH. Cancel left, the action right, no X, the prompt in the middle of the screen, the parent under the dim layer.

## Size and weight

7. B. Title. MEASURED capitals: painted about 25 pt (upright), 28 (sideways), 36 (iPad), 39 (computer); composed 14.9 (21.0 on the computer; type 22 pt and 31 px). A little over half.
8. B. Body. Painted about 1.2 times the composed size on the upright phone and larger on the wide shapes; painted in the serif face, composed in the sans face (`styles.json`, body). UNKNOWN to me which ruling chose sans for a prompt body; if none, B.
9. B. Button height. MEASURED: painted 48 pt upright (composed 52, close), 58 sideways (52), about 95 to 104 iPad (52), 97 computer (73).
10. B. Button words. MEASURED capitals: painted about 15 pt upright, 20 sideways, 28 to 31 iPad, 31 computer; composed 11.5 (16.2 on the computer; type 17 pt and 24 px).
11. B. Weight of the whole: the painted prompt fills a third of the iPad and the computer; composed is a small box in a dark field.

## Trim

12. B. Crest (wax seal and two laurel sprays) on the prompt: painted on all eight; composed none (LR332 (6) L4, which the lead withdrew in LOOK.md).
13. B. Divider with a star under the title: painted on all eight; composed none.
14. B. Title colour: painted gold lettering; composed bone.
15. B, with a question. Focus ring: painted CANCEL has the gold ring and glow on every shape; composed shows it on the computer only. M30 (LR407): `both open with CANCEL in focus`. UNKNOWN to me which ruling hides the ring when touch was last used; the library does it (`S.using(device=)`).
16. R. DELETE SAVE: painted orange with dark ink (orange-red on the iPad); composed red #CC2C16 with bone ink (LR-U4, `rows.md` line 4; M30).
17. R. Step 1 CONTINUE: painted as an iron button like CANCEL; composed `button.warn`, dull red (M30, LR407).
18. K. Frame: painted iron frame is thicker, with a gold inner line and large corner rivets, and notched at the top on the iPad; `panel.frame` is thinner with small corners.
19. K. Button face: painted plates have a heavier rim and a hammered face; the kit's `button.iron` and `button.warn` are flatter.
20. B (library). Dim layer: the painted parent is dim and blurred but readable as Settings, with the painted sky around it; composed is close to black.
21. Not mine: the parent under the layer (Settings as a framed panel on a painting, crest, tiles) is in the Settings writer's DIFF.

## How I would rebuild (each B)

- 1, 2, 3, 11: prompt width per shape from the reference (62%, 75%, 53% of the design box; upright as now), so title and body stand on one line. Need: `chrome.prompt(..., width=)` or a width rule per shape in the library.
- 4: equal halves on the wide shapes once the width is there; `w.buttons_step` already answers.
- 5, 12, 13, 14: the library's prompt head: crest on the top edge, gold title, star divider. Need: `chrome.prompt` to draw them (the same head as the title banner of G2R-13).
- 7, 8, 9, 10: the sizes of G2R-13 for roles `prompt title`, `prompt body`, `button` and the button height per shape. Nothing in my module holds a size.
- 15: show the ring on the focused button of a prompt on every shape if the lead rules so; one argument in my two calls.
- 20: a lighter dim layer in the library, the parent blurred.

Counts: B 14 (two of them the library's alone: 15, 20), R 3, K 2, F 0, C 0, MATCH 1.

## After G2R-13 Part 1 (10:21 PM MT; nothing built, no render)

STATED: `g2/RULINGS-G2.md`, `G2R-13, Part 1`. Sizes are upright phone, sideways phone, iPad (pt), computer (px), from its tables; I build with the named values, not typed numbers (some are marked w and may move in G2R-13a).

Each B line, the part and the size it is built with:
- 1, 2, 3, 11 (width, one line each, weight). Not in Part 1: OPEN 1. The title breaks by point 8: `display2` steps 1.0, 0.87, 0.75, then two lines at the largest step that holds (point 8 names this very title).
- 4 (equal buttons). Point 16: equal widths first where that costs one step or less, else each as wide as its word; both plates one height. The library decides; my module names the two kinds.
- 5, 12, 13 (crest, divider). Point 20, first form: the seal with its sprigs on the prompt's top edge, lapping by 0.35 of its height; a rule with a diamond under the word. Point 21: seal 57, 36 (a prompt on the sideways phone is the small head), 80, 97. Part: the library's one head part inside `chrome.prompt`.
- 7, 14 (title). `display2` 32, 26, 44, 56, gold capitals straight on the panel (points 7, 20).
- 8 (body). `label` 20, 18, 26, 32, Vollkorn Bold (point 6: `a prompt's lines`; point 7). The question on sans is struck: point 6.
- 9, 10 (buttons). `second`, `danger`, `warn`: plate and word 52 / 28, 48 / 24, 68 / 30, 96 / 45 (point 13); the word steps 1.0, 0.85, 0.72, 0.61 to fit (point 14); its room is rivet to rivet less half of `S.pad_s` each side (point 15).
- 15 (focus ring on touch). Not in Part 1: OPEN 2.
- 20 (dim layer). Now R, point 34: black 60% behind a prompt over a menu, no blur. The painted blur is not built. Struck as a question.

Letters that move: 20 from B to R. Lines 18 and 19 (K) stand: the frame's slice goes to about 29 pt (point 43) and the plates are on the list to be painted again (point 44); the kit's pieces stand in.
My PROPOSALS: none of this screen's departs from the painting. CANCEL at the left and in focus is M30 and point 40.
Counts now: B 13, R 4, K 2, MATCH 1. Open questions: `out/remap_keys/look/OPEN.md`, lines 1 and 2.

## After Part 2 and P2C-27: rendered (2:58 AM MT, Dec 1)
MEASURED by the render of 2:35 to 2:51 AM MT through the slot wrapper (`make.py <module> --text-scale 1`), by `make.py <module> --text-scale all --no-render` and by `dk.measure --fit-layout --longest`. The pictures and sheets of this folder are of this build, made after the library's second stamp (2:29 AM MT). Every sheet was opened by the writer. Where a line above this section speaks of the old pictures and this section says otherwise, this section stands.
Letters: R ruling, F floor, C plan corrects the painting, K kit lacks the piece, B to be rebuilt.

Count: 8 pictures at Text size 100% (two steps, four shapes), all PASS; 8 sheets. Layouts at 100%, 125%, 150%: lint PASS; longest text 0 misses. No cure changed the arrangement at 125% or 150%, so none is rendered there.

Differences that stand, each with its letter:
1. R. Step one's action: painted CONTINUE is iron like CANCEL; composed it is the dim red `warn` plate (SHARED S8).
2. R. CANCEL: painted with a gold glow; composed iron `second` with the focus ring at rest (N3). `chrome.prompt(kind='warn')` would make CANCEL gold; the module asks `cancel_kind='second'`.
3. R. Width: one width for both steps, the wider line's, capped by `S.prompt_plain_w` (530 pt sideways, 770 pt iPad, 1,016 px computer; S7). MEASURED: 530, 743, 1,016. Step two's line (562 pt at `body` Bold on the phones) then takes two lines on the sideways phone and the computer, the second line two words (`not affected.`); painted one line in a lighter face. It holds on one line on the iPad.
4. R. The lines are `body` Bold; painted regular and smaller on the wide shapes.
5. R. The pair fills the panel's width; painted the pair is narrower than the panel with air at each side.
6. K. Head: the rule under the title is the kit's short rule with a small diamond; painted a long rule with a four-point star. The seal has no star.
7. K. DELETE SAVE is the kit's red `danger` plate; painted orange.
8. B (Settings and the dim, not this module). The parent under the prompt is sharp and lightly dimmed; painted it is blurred and darker. On the sideways phone the prompt's seal stands just under the parent's seal.
9. R. Upright phone: the title takes two lines at `display2` (32 pt); painted one line at step one.

STAND-INs left: none.

## After P2C-64 (d) and the library's fifth stamp: rendered (5:14 AM MT, Dec 1; first written 4:50 AM MT, Dec 1)
MEASURED by the render of 4:54 to 5:11 AM MT through the slot wrapper, on the library's fifth stamp (4:49 AM), and by the counts. The sheets were made again from the new pictures; the painted half of each sheet is carried over from the sheet of 4:48 AM as it stood (the same reference, the same scale). 8 pictures at Text size 100%, all PASS; 8 sheets, each opened by the writer. Layouts at 100%, 125%, 150%: 8 each, lint PASS; longest text 0 misses.
Letters: R ruling, F floor, C plan corrects the painting, K kit lacks the piece, B to be rebuilt.

- P2C-64 (d). Step two's body breaks at the sentence end where each sentence holds a line: `This cannot be undone.` then `Exports and saves on other devices are not affected.` on the computer (960 px of room) and on the sideways phone (492 pt). On the iPad the body holds one line (702.8 of 705 pt). On the upright phone neither order holds one line a sentence, so the breaker's two lines stand, as painted.
- P2C-64 (c). Nothing of Delete scrolls at any Text size on the sideways phone, so its width stays 530 pt.
- The other differences of the section above stand as they are.

STAND-INs left: none. `_sentences` is gone: `chrome.prompt` carries the key (fifth stamp). The eight pictures are the same to the eye as those of 4:48 AM.

## After P2C-88: rendered (7:00 AM MT, Dec 1)
MEASURED by the render of 6:31 to 6:53 AM MT through the slot wrapper (strings live 6:11 AM) and by the counts. 8 pictures at Text size 100% replaced, all PASS; 8 sheets made again (the painted half carried over), each opened by the writer. Layouts at three sizes lint PASS; longest text 0 misses.
Letters: R ruling, F floor, C plan corrects the painting, K kit lacks the piece, B to be rebuilt.

- R (P2C-88, P2C-82). Nothing of the prompt moved. The parent under it is the Settings writer's Save group as it now stands: its five buttons in capitals (`EXPORT SAVE CODE`, `IMPORT SAVE CODE`, `DELETE SAVE`, `CREDITS`), no kept room under Export. The prompt's own words were in capitals already.
- The other differences of the sections above stand as they are.

STAND-INs left: none.

## After the kit switch and pass 2: round 2 drawn (snapshot 8:10 PM MT, Dec 1)
MEASURED by me, 8:37 to 8:52 PM MT: 8 pictures a size at 100%, 125% and 150% Text size, drawn on the lead's farm from the snapshot of 8:10:00 PM MT on release 4 of the tool and stamp 22 of the library (STATED, the lead's mail of 8:36 PM MT), each opened and read; every measures file says PASS. The counts and their hours are in `RULES.md`, Moments and counts.
Letters: R ruling, F floor, C plan corrects the painting, K kit lacks the piece, B to be rebuilt.

- K ended. The faces are the landed pieces now: `button.iron/normal` for `CANCEL` and, tinted `#5D2B28`, for `CONTINUE`; `button.danger` for `DELETE SAVE`; the seal and the crest (`RULES.md`, Stand-ins).
- K. The frame is the first kit's `panel.frame`, thinner than painted, and the head's rule is drawn by code with the landed diamond: `divider` has not landed.
- B (library, tool). The parent under the prompt is Settings under the dim layer, dim and readable, not blurred as painted. By sight: on the sideways phone the prompt's seal stands over the parent's title, and on the upright phone the parent's `DELETE SAVE` is half hidden at the prompt's foot (`step2_upright_phone_t150.webp`). Written to the lead at 8:52 PM MT.
- R (P2C-186 (b)). The prompts hold no window that scrolls; nothing is cut.
- Seen, no fault by rule: at 125% on the computer and at 150% on the iPad the body of step 1 ends with a line of two words (`device only.`).
- The other differences of the sections above stand as they are.

STAND-INs left in the module: none.

## After rounds 3 and 4: counted for the last drawing (snapshot 5:48:58 AM MT, Dec 2)
Round 3 was drawn on the lead's farm from the snapshot of 1:09:12 AM MT, Dec 2 (release 5, stamp 23B; STATED, the lead's mail of 1:55 AM MT); MEASURED by me, 1:55 to 2:24 AM MT: every picture of this module at the three Text sizes opened and read; the whole list is `dk_decisions/round7/saves_layout_writer/close/ROUND3-READ.md`. Round 4 is the last drawing (STATED, the lead's mails of 5:00 and 5:53 AM MT); the module is frozen from its snapshot. The counts and their hours are in `RULES.md`, Moments and counts. What a picture of round 4 still shows wrong stands as one line under `## Known items` in `RULES.md`.
Letters: R ruling, F floor, C plan corrects the painting, K kit lacks the piece, B to be rebuilt.

- No line of the module changed since round 2 (`screens/delete_save.py` 2b3bb8a5780af38e7ca94c2e848912fc); under stamp 24 and 24b none of the 24 layouts moved against stamp 23B (MEASURED by count, no render).
- R (P2C-193 (ah); the lead's G1 and G2, 2:57 AM MT, Dec 2). Seen in round 3: the prompt's seal and top over the feet of the parent's `SETTINGS` on the sideways phone at 150%, the panel's edge through the parent's words under the dim (`CREDITS`, `EXPORT SAVE CODE`, `Save version 1`), and the opener `DELETE SAVE` wholly hidden on the upright phone at 100%. Each stands by the ruling: no prompt is moved for a seal over a dimmed head word, and an opener wholly hidden stands.
- B (library; known item). The ring of `CANCEL` stands about 1.5 pt from the panel's gold rim and about 3 pt from the second button, in every picture. Out of round 4 by the lead's word (5:00 AM MT, item O).
- The other differences of the sections above stand as they are.

STAND-INs left in the module: none.

## Round 4 read: what the farm's pictures still show (6:28 to 6:59 AM MT, Dec 2)

Round 4 was drawn on the farm from the snapshot of 5:48:58 AM MT (STATED, the lead's mail of 6:27 AM MT, Dec 2). Every picture of this module was opened and read by me at the three Text sizes; nothing was built and nothing drawn here. Each fault is one line under `## Known items` in `RULES.md`; this section says the same in short and names what stands.
Letters: R ruling, F floor, C plan corrects the painting, K kit lacks the piece, B to be rebuilt.

- B (library; known item, 24 pictures). The ring of `CANCEL` stands at the panel's rim and against the second button; on the iPad and the phones it touches both.
- R (P2C-193 (ah); P2C-194 (b) (7)). On the upright phone at 100% 4 pt of the parent's `DELETE SAVE` plate show under the prompt's foot, dimmed (MEASURED in the farm's layout: the plate ends at 576.5 pt, the prompt at 572.5); the prompt's edges cut the parent's plates and words under the dim in every layout (the note `PROMPT CUTS`, 8 layouts at each size in `lead/farm/r4/BANDS-R4.tsv`); the seal stands over the parent's `SETTINGS`. Ground under the scrim: each stands.
- The body's two sentences stand one to a line or evenly broken in every picture; no fault of words seen.

STAND-INs left in the module: none.
