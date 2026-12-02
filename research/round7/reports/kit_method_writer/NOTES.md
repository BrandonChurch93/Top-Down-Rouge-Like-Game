# NOTES of kit_method_writer

Files: out/kit/03-METHOD.md and out/kit/05-ARCHITECTURE.md. Written Dec 2, 2026; this note closed at 12:49 PM MT.
Checks: python3 check.py writes PATHS-CHECK.txt, QUOTES-CHECK.txt and CHARS-CHECK.txt and exits 0 only when all pass.
Rulings taken in: KIT-1 (part states; pipeline/OVERRIDES.tsv), KIT-2 (typeface wording; references/working/ and references/items/; the ground view) KIT-3 (which file wins is pointed to, not restated; the route of an approved picture through Partner; the pair by its folder; sound never holds a play review; SOUND.md) KIT-4 (renderer; keys entry; ground wording; sound data; ElevenLabs wording; no hidden menu) KIT-10 (05, The pack pages: where the layouts of the pack pages and of Main are read; the bullet is the lead's wording) and KIT-15 (Partner's check and his words of the afternoon of Dec 2, 2026; by point at the end of section 3) KIT-16 (who is asked; the same place) and KIT-19 (the route of his music files; the same place). KIT-18 changed no line of mine. KIT-24 (Partner's second check: the spend route and the private working copy; the same place).
Taken from kit_order_writer: the ledger pipeline/KNOWN-ITEMS.tsv (its choice; named in 03, The screens, and in 05, Stack and Tests).

## 1. Paths that are not in the repo at 5cf695e2

game-plan/SOUND.md, game-plan/sound/cues.tsv and game-plan/sound/music.tsv are not in the repo at 5cf695e2.
Nor is game-plan/sound/MUSIC-PLAN.md (ruling KIT-19, F2: the copy of the Music Plan, laid in the same commit).
Rulings KIT-3 point 11 and KIT-4 point 4: the sound plan was laid by Project Planner on Dec 2, 2026, after commit 5cf695e2, and is in the commit that plan.commit names.
PATHS-CHECK.txt marks each ABSENT with that reason. I could not read them, so nothing in 03 or 05 says what is inside them beyond the lead's words.

## 2. Slots I could not fill from his words or the brief

Each is answered in place with a plain statement, never with a made-up value.

03-METHOD.md (29 slots in the template; 28 answered in place, 1 folded):
- Checkpoint seconds of a cached simulation: the plan names none for a replay. Answer: the Builder measures and logs. run_checkpoint_s is the save's checkpoint, a different thing, and I say so.
- Sample rate, loudness, true peak of the mix: not stated by Brandon. Answer: set by the film addendum; the game's own levels are the sound plan's.
- Takes for each cue; takes for each picture; study sources; tuning looks: none stated, no cap (brief section 6, the last row of the working numbers).
- Performance budgets (triangles, draw calls, texture memory, bundle size): Brandon stated none. I named the plan's settings and lines and typed no number.
- Folded: the try limit of The prompt opening, with its whole section, into the one film statement (brief section 4).

05-ARCHITECTURE.md (29 slots; 29 answered in place):
- Minimum PSNR between two machines: not stated. The Builder sets it from its Phase 0 measurement and logs it.
- Samples for each tier: the config key tiers is null until the film addendum. I point to the key.
- Minutes of one step; free disk in GB: not stated. The Builder measures in Phase 0 and logs.
- Status pictures: the count is that of kit/shared/status.md; the longest edge is not stated, the Builder sets and logs it.
- Film formats, rates, codecs; music landmarks and cut rules: the one film statement.
- Live address: none yet (hosting.liveAddress is null). The host is named by KIT-15, C: a Vercel project of Brandon's. How a deploy is started is the Builder's to choose and prove in Phase 0.
- Host limits: what kit/shared/PERPLEXITY-FACTS.md, Vercel plan, gives is STATED there; the rest is read from Vercel's own pages in Phase 0. The plan's lines are named, not typed.

## 3. Choices I made myself, and why

Method (03):
1. Parts are grouped by unit as brief section 5 gives the units. One line of parts/PARTS.json is one thing the plan names by its id, made by script from src/data/ and references/kit/kit_parts.json. Why: several thousand things; a typed list would miss some.
2. The shared look (light, outline pair, mark paint, hit effects, camera) is put in the unit sample. Why: the brief says the sample holds what every land shares.
3. General fallback, step 2 of the chain, is rewritten for a painted game: the picture cut whole as one painted piece, placed, scaled, mirrored and shaded by code. The template's step 2 is geometry with generated maps, which is 3D.
4. Named fallbacks, each proposed from the plan:
   - floors: one wide painted floor laid mirrored (LR330 point 1), then a calm field in the land's colours by code;
   - bodies: whole painted keys with squash and tilt by code (the regulars' row of ENEMIES-animation section 3); a lord in one facing with a turning weapon layer (LR39);
   - knight and mounts: whole gallop keys with the lance on one layer; another mount takes the horse's timing at fewer poses;
   - mutations: the stage painted into whole mount keys for the horse; a coded tint and a small painted effect for other mounts;
   - weapons: one painted key of the effect moved by code along the hit shape;
   - marks: the same shape with a plain fill and two edge lines, no moving part;
   - hit effects and camera: the Reduce Motion path;
   - statuses and pickups: the icon on the field; the coded tint alone;
   - screens: the template's plain controls; one interface kit piece by code as STAND-INS.md lists it;
   - icons: the plain marks of research/round7/compose/icons.json, flagged stand-in;
   - light: no light map, a grade for each land and coded shadows (style A of the motion test in other words);
   - sound events: the event fires and is counted with no file.
5. I split Hit effects and the camera from Marks on the ground and warnings into its own block. The lead's list has them under one source (BALANCE-feel.md); they are made differently (all code, no picture).
6. Interface stack: plain HTML and CSS over the canvas from the composed layouts, as the working path, because the compose tool drew every composed screen as a page in a browser. No framework named. The Builder's choice, logged.
7. LR95 and LR282 were written for the reference pictures. I say the build keeps them, and say that they were written for the pictures.
8. A replay checkpoint interval is left to the Builder; I did not borrow run_checkpoint_s.
9. The ground view pair is named by its folder alone, references/drafts/round-6/extra/ground/pair/ (KIT-3, point 7).
10. His words of about 12:30 AM MT, Nov 30 are quoted as two sentences that are plain ASCII. The sentence between them holds a curly apostrophe, so I did not type it and point to the section for the whole message.

Architecture (05):
11. Five sections are added because a game needs them and the template has no place: The rules of the game (the sim); The data; Saves, settings and the store seams; The pack pages; Windows and text sizes.
12. One render path: WebGL 2 through PixiJS in every mode. (My first wording offered WebGPU in live after proof; KIT-4 point 1 rules that WebGPU is not built in this build, and 05 says so.)
13. Named streams: the plan names only the player's choices (exact rules H3, four separate draws). I say so and leave the other names to the Builder. A stream for drawing only is kept apart from the rules.
14. A replay file also holds the on-screen cap row (LR515 point (i)) and the hash of src/data/. Why: the rules read the cap, so a replay without it could not repeat on another window.
15. The model and the automated riders are compared by the measures the model reports, not tick by tick. Why: the model steps one second at a time and the game steps at sim_step_hz.
16. No hidden menu for Brandon. Why: STORES.md section 4 quotes Apple's rule on hidden features, and live should hold nothing a visitor cannot see. At a play review a later land is reached by a save code through the game's own import (exact rules H8). If the lead wants a review menu instead, one sentence changes.
17. autopilot also plays a replay or an automated rider in the page; probe is the measurement page of STORES.md section 5. No mode added; packs is a build setting.
18. Extra calls of the frame interface are described by what they do; their names are the Builder's.
19. One diagnostic view added, windows (agreed with kit_look_writer by mail).
20. Extra startup checks of the config (six) are mine.
21. Keys the Builder may tune: seed, a unit's views until its first round, working, the addresses under hosting (KIT-15, C: the host itself is his), stack, tiers. Keys named as Brandon's: quality, sound.elevenLabsCredits, film, settled, approved, name, build.packs.
22. Review page sections and look: a PROPOSAL, marked so.
23. The tests list is mine, gathered from the plan's own build requirements.
24. No command for text fit or sound events (agreed with kit_order_writer): the text fit is a test; bots counts the sound events.
25. PixiJS version: the newest stable 8 on the day of Phase 0, moved only between units with the proofs run before and after. The measured version (8.23.0, brief section 6) is not typed in 05, so that the kit does not pin a version the Builder has not tried.

26. Who owns pipeline/ (asked by the checker, C3): the build team owns the scripts that make the data and keep the ledgers; the quality team owns the scripts that cut and pack pictures. No file gave a team for pipeline/; this split follows who needs which script.

Ruled by KIT-4 and carried: point 1 (the renderer is PixiJS 8 on WebGL 2 in every mode; WebGPU is not built; choice 12 above falls); point 2 (the entry of keys for a picture approved in the build chat); point 3 (the one wording on the ground view); point 4 (the sound data); point 5 (the wording on the ElevenLabs number); point 6 (no hidden menu stands, with the Builder's own tools outside live).

Ruling KIT-15 of Dec 2, 2026 (Partner's check of the kit as laid at f4b345cf, and Brandon's messages of that afternoon), taken in. No line was added or removed; every mend is inside a line. By point:
- A (the split of the quality clock): 05 line 82 (the config keys quality.gameHours, quality.filmHours, quality.splitWhose and house rule 3 word for word), 05 line 147 (the two counters of kit/CLOCK.json, A2 to A5), 03 line 42 (a pointer to 05, The quality clock). For A5 the line points to rule 25 of quality-bar.md and types no number of hours.
- B (gates and the live address): 05 holds no gate on the address. Mended all the same, because they say what a status and a proof hold: 05 line 151 (B2, with rule 5a), 05 line 221 (B2 and B4), 05 line 225 (B3).
- C (the host is his Vercel): 03 line 185; 05 lines 84, 221, 222, 224, 226. His words on the host are not quoted in my files: they point to AGENTS.md, The live address, as C1 rules. The words of Vercel's two pages are the ruling's. I read both pages myself on Dec 2, 2026: the words are the same; on the pages the words true, false and .vercelignore stand in code marks, which the ruling's text does not carry.
- D (a push that fails) and E (the comparison sets): nothing in 03 or 05 says either; no line changed.
- F (the check of the approved pictures): 05 line 81 says in one clause what the Builder does and points to AGENTS.md. The point does not name me; mended because that line holds the check.
- Q (the music is his): 03 line 168 (his words of 2:03 PM MT, Q1 to Q4) and 03 line 171 (only sound effects are generated). The counts of tracks and stingers are numbers of the game and are not typed; the line names game-plan/sound/music.tsv.
- Answer 4 (the guards): 03 line 73. The fallback chain already logged a fallback as an open item and judged it like any other part; the line now says that no gate passes and no unit counts as done because tries ran out.
- Answer 7 (the route): 03 line 27 and 05 line 48. The one line that asks for the addendum goes to Project Planner; this replaces the route through Partner that KIT-3 gave.
- Answer 11 (ElevenLabs): 03 line 166 (his words of 2:00 PM MT, the reading, the test, the first status). The point does not name me; mended because that line holds the budget. The credits of the test and the proposed number are not typed: the line names game-plan/SOUND.md, sections 3 and 9.5.
- R: nothing in 03 or 05 names a stop or asks him a thing the kit can settle beyond what Q4 now words; no line changed.
- G to P: not mine. For K, my fills that read none stated or not stated by Brandon stand in sentences of their own and were left.
Ruling KIT-16 of Dec 2, 2026 (who decides and who is asked while the build runs), taken in with KIT-15:
- 05 line 76 (a fault or a gap in the plan): S2 added in the line, with a pointer to AGENTS.md for the whole route. The addresses of the two chats are not typed in my files.
- Read and left, with the reason: 03 line 28 (the ground view records an open choice of his in the plan); 03 line 27 and line 82 (a reference shown in a status is not a question, and the build does not wait); 03 lines 166 and 168 (the ElevenLabs number and his music files are things of S6); 05 line 221 (an account action of his is S6, rule 22); 03 line 172 (the template's own line on his ears).
Ruling KIT-19 of Dec 2, 2026 (the route of his music files), taken in:
- 03 line 168: the list of the places was put to him (F1) and its copy is game-plan/sound/MUSIC-PLAN.md (F2); the route of C1; a pointer to kit/06-ASSETS.md, Music and sounds, which is the one home of the rule. The rule is not repeated. The sentences on the stingers and on a silent place stand as KIT-15, Q3 and Q4, gave them; they agree with R6 and R9. Mended on the checker's fault of its run on KIT-19: a place with no file is silent or falls back as that rule says (the extras of R9 fall back and are not silent).
- 05 was read for the folders: its block says that audio/ holds music and sound and that public/ is what ships, so audio/music/ and public/audio/ fit and no line of 05 changed.
Ruling KIT-24 of Dec 2, 2026 (Partner's second check of the kit, at 1bae1818, and its answer of 3:40 PM MT), taken in. Only 05 changed; every mend is inside a line. None is labelled as a word or a limit of Brandon's.
- M5 (spend has one route): 05 line 221 (the sentence on a new Vercel project, a domain or a paid extra) and 05 line 222 (one sentence after the quote of PERPLEXITY-FACTS.md, which stays as the shared file has it). His hand on the host stays the one question of rule 22.
- M6 (the private working copy for his play): 05 line 151 (r5, and that npm run status writes the address to no file), 05 line 221 (f1 to f4, r1 to r7 in short, the pointer to AGENTS.md, The live address), 05 line 225 (the working copy is no proof and is not the live address). Partner's mail is cited once by its repo path, in line 151, where the first mend stands. f5 (the working review page) is not said in 05: the ruling gives it to AGENTS.md, and 05 line 226 says nothing of where that page is published.
- A choice of mine in line 151: the address of a working copy goes into the status message by the Builder's hand and npm run status writes it to no file. The reason is r4: the repo is public, and status writes to tracked folders.
- M1, M2, M3, M4: no line of 03 or 05 holds what they replace (a search for a failing push, a paid call, the licence line and asked to confirm prints nothing that they touch). 03 was not changed.
Paths and keys I could not read at 5cf695e2: research/round7/lead/mail/p196/HIS-DEC2-AFTERNOON.txt (read on the planning machine; Project Planner lays it), and the keys of KIT-15, A6 and C1, which kit_rules_writer adds (PATHS-CHECK.txt marks each RULED until they are in that writer's files, then OK).

## 4. Places where the template did not fit a game

03-METHOD.md:
- Dropped: the line Real 3D and real motion (a painted flat game has no 3D object); the Blender line (no Blender route; closed Nov 27).
- Dropped: the two instruction lines (Repeat one short block..., Remove if the project has no audio).
- Dropped: the section The prompt opening, folded into The film (brief section 4).
- The Deployment line: the template's own wording (Vercel) stands again since KIT-15, C, with his Vercel named and a pointer to AGENTS.md, The live address.
- Kept as they stand though written for films and 3D: Pure function, Portable rendering, Stable at delivery resolution, Two-team folder ownership, the determinism block, Seamless card loops.
- The method block of the template has four lines (Part, Planned, Verification test, Named fallback). I added a first line, Made from, because the lead asked for what each thing is made from.

05-ARCHITECTURE.md:
- The folders block is the brief's (section 6), with the template's last lines written out. Six template lines of the block are replaced by the brief's.
- The vercel.json line: the template's own sentence stands again since KIT-15, C, with Partner's reading on deploys, the words of Vercel's two pages and the words of PERPLEXITY-FACTS.md, Vercel plan, after it.
- Recording and rendering (films): the two slots are answered by the one film statement; the five template rules that are not slots are kept as they stand, and so is the fixed sentence on the rough cut and the music map, without its slot; what the build does for the film from the start is added.
- The template has no place for rules of a game, data made from a plan, saves, store seams, a switched-off feature, or windows. See choice 11.

## 5. Numbers

No number of the game is typed in either file. Numbers that do appear: 36 (his quality clock, in his words), 9 and 7 (the template's quality aim and minimum), 3 (the working value of working.fallbackTries, with the working-value words), ruling and rule numbers, section numbers, PixiJS 8 and WebGL 2 (names of software), and the seam list numbered 1 to 17 (the lines of STORES.md section 4 in their order).
