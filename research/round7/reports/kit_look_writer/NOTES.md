# NOTES of kit_look_writer: kit/04-LOOK.md and kit/06-ASSETS.md

Files: `out/kit/04-LOOK.md`, `out/kit/06-ASSETS.md`. Checks: `QUOTES-CHECK.txt`, `QUOTES.tsv`, `PATHS-CHECK.txt`, `TEXT-CHECK.txt`. How they are made: `work/tpl_04.md` and `work/tpl_06.md` hold the text with a token where a quote of Brandon's stands; `work/build.py` cuts each quote out of `PLAN.md` at 5cf695e2 by line and writes the two files; `work/tables.py` builds the tables of approved pictures from the files of approved_set_compiler and checks each of its quotes, dates and file names itself; `work/checks.py` reads the finished files again, apart from the build, and writes the four check files. To run again: `python3 work/build.py && python3 work/checks.py`.

The list of approved pictures used: the final list after ruling APPROVED-1, 172 rows, with these sha256 (MEASURED by me, the same as in the compiler's mail): APPROVED.tsv e283870e971e7dce16a8280c2f494a7ed1818c0be295f542dacb89281eefd353, MANIFEST.sha256 27d66ebc0cfa541eb1887aa96bb1cbd0793250a3a270e62ad1741543d1e28178.

## 1. Slots

The template of `04-LOOK.md` has 19 slots and that of `06-ASSETS.md` has 13 (counted with `rg -o '<FILL'` at f3d58b2). No `<FILL` is left in either file.

### Slots I could not fill from his words, the plan or the brief (9)

Each is written in the file as what it is, not left empty.

1. 04, the hook seconds (film). Not stated by Brandon. Folded into section 6, The film.
2. 04, the shutter of motion blur (film). Not stated. Section 6.
3. 04, the list of glow sources (films and 3D). Not stated for the film; for the game no plan file lists them. Section 6, and section 3 says which lights the motion test had.
4. 04, the key light: direction, colour temperature, fill, rim. UNKNOWN: no plan file states a rig. The plan settles a look (ACE2 in motion), so the slot says what the motion test's record states and that the Builder sets a light preset for each land from the approved land pictures and logs it.
5. 04, the tone curve. UNKNOWN: the plan states none. The slot says the Builder sets it at the look sample and logs it.
6. 04, the intended bright cores. The plan names none. The slot says: the cores the approved effect pictures themselves show as bright.
7. 06, the format of textures and its fallback. UNKNOWN: the plan names none. The Builder measures in Phase 0, picks and logs.
8. 06, the allowed sources of third-party files. The plan names no third-party picture or sound to fetch; the slot says so. The typefaces are the one third-party item, and they are in the repo.
9. 06, the cap of takes per asset. He stated none: `none stated`, no cap, as the brief orders.

### Slots filled (23)

04: the name; his words on the bar (section 1, by subject); the directions he turned down (the Never list); the four slots of What sells the subject; the lights the motion test had; the view (in place of lens and focus); the camera's movement; the two slots of extra diagnostic views; the list of symptoms. 06: the name; the approval (several messages, not one date); the table of files (two slots: the file and what it is the target for); how a frame is used; the scope of working pictures; forbidden content; geometry (N/A); the size cap (`repo.maxFileMb`, 50, with the brief's label); the extras under What is committed.

## 2. Choices I made myself, and why

1. 04 section 1 is in subsections by subject (the two games, the painted look, pictures first, deaths and blood, enemies, weapons and effects, danger marks, the knight and the mount, armour, the interface). The template has one slot; his words on the look are many and a critic needs to find the ones for its unit.
2. 04 section 2: the order of the tells is my PROPOSAL (written as a PROPOSAL of Project Planner). He has not ranked them.
3. 04: the film parts of the template (hook, the lens of a film camera, motion blur, Glow, Grain and banding, Samples) are one section, 6, as section 4 of the brief orders. So the template's sections 9 and 10 are 7 and 8 here. I found no template file that points to a section of `04-LOOK.md` by its number.
4. 04 section 4 keeps the template's heading, The lens and camera (films and 3D), and says in its first line that the game has no lens. It holds the size of the play view (his words of Nov 29), the ground view and the camera of the plan.
5. 04 section 5 keeps the template's sentence on linear light. I changed no template sentence for it. Whether a painted game blends in linear light is now the PROPOSAL of Project Planner that follows that sentence (ruling KIT-8, C1): the Builder measures at the look sample and logs it.
6. 04 section 7: the template's views `albedo`, `normals` and `depth` do not fit a flat painted game. I kept the rows and wrote under the table how each reads here (`normals` not used). The added views `marks`, `hits`, `light`, `edges` are mine; `windows` is kit_method_writer's, agreed by mail. 05 lists the same names.
7. 04 section 8: the list of symptoms is mine, each line taken from words of his that section 1 quotes.
8. 06: the approved pictures stand in 17 small tables, one for each of his quotes, with the template's two columns (File or folder, Target for). His words and the date stand once over each table and not in 172 rows. 04 has the short table (what, keys, his words, said).
9. 06: the template's row `contact-sheet.jpg` is `contact-sheet-1.jpg` to `contact-sheet-6.jpg`, because the compiler made six. The lead and kit_rules_writer agreed; the config holds the six as a list.
10. 06: I added a subsection, The ledger of a generated asset, because the task names it (source pictures, prompt, tool, date, licence) and the template spreads it over three places.
11. 06: a hash that differs in `references/approved/` is logged in `kit/PROGRESS.md` and the file is restored from the repo. The first half is ruling KIT-2 (always a fault); what the Builder then does is my wording. How a picture he approves in the build chat gets into the folder is ruling KIT-3, point 5, word for word in sense: a critic target at once, logged with its sha256, named in the next status, one line to Partner (house rule 22), no waiting.
12. 06, forbidden content: no letters or numbers on a shipped part and none of the old title words come from the plan (KIT-PARTS rule 5, LR459); the danger colour rule is the plan's; `no real people and no brands` and `no copy of another game's art` are my PROPOSAL lines, labelled so. He has not said them.
13. 06, the settled differences: eight, not the brief's six. The two more are `round3-effects` (his words on the effects, about 12:50 PM, Nov 28: the finished views SC1 to SC6 show Round 3 effects) and `mutation-names` (about 5:20 PM, Nov 28). The lead agreed by mail and the config holds them.
14. 04, Never: beside the seven of section 7 of the brief I added, each in his words: a game for children; gore for its own sake; an evolved weapon whose icon hardly changes; a danger mark on every enemy's attack; the easy way where it costs quality; the evolution screen as Round 3 drew it; either of the two first interface kits by itself; a danger mark with no fill. I left out one line of the compiler's `REJECTED.tsv`, the magic weapon to start with: it is a rule of the game, not of the look.
15. 06, Terms of the tools: I added the plan's own line that the ledger names the account and the plan a picture or a sound was made on (`game-plan/STORES.md`, the Rights line of its checklist), because stage 2 will ask for it.
16. Times of his words are written as `Nov 28, about 12:50 PM`, with the head of the table or the section saying Mountain Time, 2026.

## 3. Where the template did not fit a game

- Section 4 of 04 (lens, depth of field, shutter) and the views `normals` and `depth`: see choices 4 and 6.
- `Frame usage` in 06 is written for a film that may draw an approved frame whole. Here no approved picture is drawn whole; all are references.
- `Geometry` in 06: N/A.
- The template has one approval date. He approved over three messages on Nov 28.
- The template has no place for an interface kit or for composed screens. Both stand under Generated and working pictures.
- The template sets one label in double quotation marks in a sentence these files keep (06, Terms of the tools, the label For Brandon to decide). It stands as the template has it (ruling KIT-3, point 10) and `QUOTES-CHECK.txt` lists it apart from his words. In every line I added, a label or a file's word is in code marks.

## 4. Things the reader should know

- No single plan file owns the look. 04 points to `game-plan/BALANCE-feel.md`, `game-plan/GAME-PLAN-settings.md`, `game-plan/ENEMIES-animation.md`, `game-plan/ENEMIES-behaviours.md`, `game-plan/SCREENS-run.md`, `game-plan/SCREENS-menus.md`, `game-plan/GAME-PLAN-systems.md`, `references/SHEETS-PLAN.md` and the composed screens. `research/round2/visual_and_interface_bar.md` is research from before the rounds and not the plan; I did not point to it.
- `PLAN.md` says twice that `references/approved/` changes only when he names a picture as final, and calls his likes picks. 06 says so and gives the rule of the folder as a PROPOSAL of Project Planner (the lead confirmed this wording).
- ACE2 is not approved as a picture (ruling APPROVED-1). 04 and 06 say that his words approve the look in motion and that the ACE2 still is the working picture of it.
- The ground view is open. Both files word it from LR230 as ruling KIT-2 orders and name the pair by its folder, `references/drafts/round-6/extra/ground/pair/` (ruling KIT-3, point 7). `PLAN.md` and `LEAD-RULINGS.md` give no path for the pair; `references/drafts/round-6/README.md` names the folder.
- Ruling KIT-15 (Partner's check of the kit as laid at f4b345cf, and Brandon's messages of the afternoon of Dec 2, 2026) taken. No line was added or removed in either file. What changed, by line of the kit as laid:
  - 04 line 134 (C10, E): the commit of the shared rules is 7921650 (no `anchors/` folder there either; I listed its tree myself). The Builder no longer asks Partner for the comparison sets: the line gives what Partner STATED, who chooses them, how the build gets them, and what holds until then.
  - 06 line 279 (F): a failed check of `references/approved/` is restored from origin/main once and checked again; the build stops only if the folder still differs, with the exact words of the ruling. This replaces my own wording of choice 11 above.
  - 06 line 315 (K): the slot of the cap of takes is now a plain sentence. The slot count above does not change: the slot is still one that his words do not fill.
  - 06 line 317 (Partner's answer 7): the one line that asks for the addendum goes to Project Planner; Partner is copied only in the two cases the answer names. The point names `AGENTS.md` alone; my line said the same thing, so I mended it.
  - 06 line 335 (Q): his words of Dec 2, 2026, 2:03 PM MT, stand after those of Nov 27, cited to `research/round7/lead/mail/p196/HIS-DEC2-AFTERNOON.txt`; then Q2, Q3 and Q4. I typed no count of tracks or stingers: the list is `game-plan/SOUND.md`, section 7, and `game-plan/sound/music.tsv`.
  - 06 line 336 (Partner's answer 11): his words of 2:00 PM MT on a test first, with the reading; the test is the first batch of `game-plan/SOUND.md` and the first status asks him for its number. I typed no credit figure. The point names the rules writer and the order writer; my line spoke of the same thing, so I mended it.
  - 06 line 355 (K, not named in the point): the fill inside the template's sentence on allowed sources is now a sentence of its own.
  - Left as they are: the two fills of 04 lines 190 and 191 (the tone curve and the bright cores). Each says the thing inside its sentence.
  - `work/checks.py` now takes a quote that `PLAN.md` does not hold from `HIS-DEC2-AFTERNOON.txt` alone, exact and inside quotation marks there, and wants the kit line to name that file by its path in the repo. `QUOTES.tsv` has a fifth column, the source.
- Ruling KIT-16 (who decides and who is asked while the build runs) taken. One line changed, and changed again by ruling KIT-17: 06 line 314, the reference drawn for a thing with no picture, is shown to him in a status for his approval, which is his alone; the build does not wait for his answer. The line points to what the kit already says of a thing built from a picture he has not approved (`kit/07-QUALITY-BAR.md`, Judged stills and frames: no R1, shown beside its working picture) and adds no rule. Read and left as they are, because each records an open choice of his that the plan holds or a thing only he can give: the ground view (04 line 185, 06 line 304), the second row of the world map and the mutation lines (04 section 2), the typeface (06 line 357), `MO1-1` to confirm, the account of stage 2 (06 line 329, a question the plan's `game-plan/STORES.md` holds), his music files and the ElevenLabs number (06 lines 335 and 336). 04 line 222 keeps the template's quality check question of `kit/shared/quality-bar.md`, rule 17.
- Ruling KIT-19 (the Music Plan went to Brandon; the route of his music files) taken. 06, Music and sounds, the line that begins Music is Brandon's to supply (line 335): the addendum route is gone; the list was put to him (STATED by Partner) and its copy is `game-plan/sound/MUSIC-PLAN.md`; before the build chat exists the files go to Project Planner, after its start to the build chat. Under it stand nine numbered points, the rule for a music file of his, in the facts of the ruling (9 lines added, 336 to 344; every later line of 06 moved down by 9). The words None is supplied yet went, since they may be false at the start; the line points to `sound.musicFiles`. The counts in points 6, 8 and 9 (six stingers, 2 minutes, the 13 places, the six extras) are the ruling's; none is a gate. The sentences on the stingers and on the first status that I wrote under KIT-15 are now points 6 and 9.
- Ruling KIT-21 (a second track for a land had no place in the rule) taken. 06, Music and sounds: point 1 (line 336) gained one sentence, a file whose place is in neither list is kept, logged and asked about once; one line added, 345, point 10, the second track for a land, in the facts of the ruling. It stands last so that points 1 to 9 keep their numbers. Every line of 06 after 344 moved down by 1 more (10 in all since KIT-19). The level numbers in point 10 are the ruling's, not typed by me from the plan; no limit is added and every file of his is taken. Point 9 still names five fall-backs for the six extras; the sixth, a land with one track, is point 10.
- Sheet 1 of kit_checker, mended: A1 (04 has one line over its table of approved pictures saying that the square brackets there also name the keys of a group and whose reading the keys are where `PLAN.md` names no code; 06 says over each such table that which pictures the words cover is the reading of Project Planner), A2 (06: the folder `references/kit/parts/` holds 169 PNG files and 89 WebP files, and 2 JSON, 2 TSV and 1 Markdown file, MEASURED by me and by Project Planner with git ls-tree at 5cf695e2), D2 (06 has the line on times under its Project line), D4 (06, the route sentence is two sentences).
- 06, Music and sounds: the template's line Remove if the project has no audio is gone, because this project has audio and the section stays (sheet 1 of kit_checker, D3).
- Ruling KIT-8 taken: C1 (04 section 5 has, after the template's line on linear light, the PROPOSAL of Project Planner in the words of the ruling) and D1 (04 section 6 keeps the three template rules that went with the fold, word for word, as holding from the start for the game's own pictures and for the film alike; in the line above them I changed grain to grain amount, so that the two lines do not seem to disagree).
- Ruling KIT-6, point 2, taken: 06 points to the rejected directions as `kit/04-LOOK.md`, section 1, What the bar means for the build, the bullet Never. 04 keeps the template's shape.
- Ruling KIT-4 taken: point 2 (06, the route of a picture he approves in the build chat, gains the entry in `keys` of `config/showcase.json`; the fields are left to `AGENTS.md`), point 3 (04 and 06 say of the ground pair the one sentence the ruling gives), point 4 (below), point 5 (06, Music and sounds, gives the route of the ElevenLabs number in the words of 08; I am not named in that point, and my line said only that a number he states changes it).
- `game-plan/SOUND.md` is laid by Project Planner on Dec 2, 2026, after commit 5cf695e2; it is in the commit that `plan.commit` names (ruling KIT-4, point 4). 06 says so.
- `game-plan/STORES.md` and `research/round7/reports/typeface_judge/notes.md` are what the repo says on the typeface licence beside the two licence files. I read the first lines of both licence files at 5cf695e2: each says SIL Open Font License, Version 1.1.
- Two things his words touch that are not on the approved list, which I judge rightly left out and tell the lead of: the evolved weapons as drawn in play in Round 3 (he said a lot of them look cool, for the most part, which is not the whole group) and the Codex screen (he said he loves that there is a Codex, which is about having it).

## 5. Quotes with no time in PLAN.md

- The four quotes from `## What is built`: `PLAN.md` gives the date Nov 27 and no time. 04 says so.
- His answer on the two first names (`## Name`): no date for the answer; the names were offered on Nov 27. 04 says so.
- His reply to Motion Test 04 in the reference chat: `PLAN.md` gives the clip's delivery time and no time for the reply. 04 says so.
