# Blender for the roguelite: what our own repos already show

Evidence reader, Nov 27, 2026, about 6:30 PM Mountain Time. Brandon's question (Nov 27, 2026): "One thing I need you to look into if creating blender assets for this project makes sense?"

Labels: MEASURED (we ran, counted or looked at it), STATED (written in a named file or said by a named person), UNKNOWN. No web research here. No repo was changed. Times are Mountain Time; git times in UTC are converted.

Repos read, at these commits:

- BrandonChurch93/studio-workflow, main at ff9c712.
- BrandonChurch93/Weapon-Asset-Pack1-Blender (the weapon pack, chat title "RPG weapon Assets 1"), main at 89b8f70 (6:20 PM MT, Nov 27), plus all 8 `agent/*` branches.
- BrandonChurch93 roguelite repo, clone at /home/user/workspace/tdr, main at 0ca3fec (6:25 PM MT, Nov 27).

## 1. studio-workflow (house rules and Perplexity facts)

The word Blender does not appear anywhere in studio-workflow (MEASURED, text search of every file). Nor do picture-to-3D, RTX, Windows or Blender MCP. What it does say about rendering and machines:

- PERPLEXITY-FACTS.md, Rendering: "Cloud build machines have no graphics card; three.js pages are recorded in software, frame by frame." Labelled there MEASURED.
- PERPLEXITY-FACTS.md: "Builders can run several helper agents in parallel on separate machines." Labelled MEASURED.
- PERPLEXITY-FACTS.md: "A 4K final can take many hours in the cloud. One film's 4K render was costed at 38 to 48 hours." Labelled STATED.
- HOUSE-RULES.md rule 9: "Brandon can render finals on his MacBook Pro. It usually has about 150 GB free, so a local render plan must fit in that space, and the render files are deleted afterward. (Nov 26, 2026)". No Windows desktop in the house rules.
- shared/openers.md line 16: "Render host: <Cloud | MacBook Pro (150 GB free, delete render files afterward)>".
- kit-template/kit/05-ARCHITECTURE.md line 108: "`render:local` runs from a fresh clone on Brandon's MacBook Pro with Chrome and its graphics card". This is for browser films, not Blender.
- HOUSE-RULES.md, 3D asset packs (Nov 27, 2026): a pack is "a set of finished models that people can download and use in their own games", built in two stages, assets first, film second. This is the house definition the weapon pack follows.

Limits of what the AI can see or judge, from studio-workflow:

- PERPLEXITY-FACTS.md: "A model cannot hear a mix." Labelled UNKNOWN for any claim about how sound feels unless Brandon listened.
- shared/quality-bar.md rules 30 to 36: fresh reviewer agents rank a picture against four Delivered and four Sent back pictures; "7 means: at least as good as the weakest picture from work Brandon has called done". Motion is judged "from the clips, by a reviewer that can watch video. If no reviewer can, it is judged from sheets of frames in a row".
- The comparison pictures for that scale (`anchors/`) did not exist at afa359b (MEASURED by the weapon pack build, 4:21 PM MT, Nov 27). I did not find an `anchors/` folder at ff9c712 either (MEASURED). So no AI quality score in any of our builds is yet anchored to Brandon's eye.

## 2. Weapon-Asset-Pack1-Blender (the one Blender project we have)

What it is (PLAN.md, STATED): nineteen fantasy weapons in three sets (Starfall, Sanctum, Primeval), "built in Blender", meant as downloadable game assets, plus a showcase film later. Brandon, Nov 27, 2026: "Let's plan to build a blender fantasy game asset pack. Think AAA super high-quality like Elden Ring". Each weapon is matched to one approved front-view picture, 2160x3840, made by image generation; "Only front views exist" (PLAN.md). Brandon also said, Nov 27, 2026: "This is just rigged with no animations currently because this is a test at this test is successful then yes we will be building characters and all types of animations." So the weapon pack is, in his words, the test for later characters and animation.

How Blender is driven (MEASURED from files):

- Blender 5.3.0, Linux build, pinned in config/showcase.json (`asset.blender`), hash recorded in kit/PROGRESS.md.
- Run only headless: tools/blender.sh calls `blender -b --factory-startup --python-exit-code 1 --python <script>` under a machine-wide lock, one Blender per machine, because a 4K bake peaks above 5 GB on a 7.8 GB machine.
- Everything is Python scripts: one `weapons/<code>/build.py` per weapon, a shared chain in `pipeline/lib`, look recipes in `look/` (stage, lights, materials). No hand modelling, no Blender user interface, no Blender MCP or live connection to Brandon's machines anywhere in the repo (MEASURED by text search).
- It runs in the Perplexity cloud: lead machine 2 cores, 7.77 GB, no GPU; helper machines 4 cores, 7 GB, no GPU (kit/PROGRESS.md, Workspace record, MEASURED). Cycles on CPU is the renderer; EEVEE on CPU needed extra system packages and was slower (research/pipeline-test.md, MEASURED).
- Brandon's own machines appear only as final render hosts: kit/05-ARCHITECTURE.md line 97 lists "his MacBook Pro (M4 Pro, about 100 to 150 GB free); his Windows desktop (RTX 5080, 64 GB memory, terabytes free; STATED by Brandon to Partner, Nov 27, 2026)" and "Render speed on the MacBook Pro and the desktop is UNKNOWN until measured there." Renders there would be "run there by Claude Code from one handoff file in the repo" (Partner, Nov 27, 2026, quoted in the same line). Nothing has been run on either machine.

Measured speeds (cloud, CPU only):

| What | Time | Where it is written |
|---|---|---|
| Stand-in axe, 1.47M triangles reduced to 14,998, normal, occlusion and glow maps, FBX and GLB export, 2K maps | 101 s, 2.7 GB peak | research/pipeline-test.md |
| Same at 4K maps | 217 s, 5.2 GB of 7.9 GB | research/pipeline-test.md |
| 1080p Cycles still of the re-imported game model, 64 samples | 29.5 s | research/pipeline-test.md |
| Heavy test object (1.5M high, 25k low, four 4K maps), 2 cores | 1,125 s; occlusion bake 933 s of it | kit/PROGRESS.md, Render budget |
| Draft judged still 540x960, 24 samples | 7 s | kit/PROGRESS.md |
| Look still 1080x1920, 96 samples | 64 to 95 s | kit/PROGRESS.md |
| Turntable frame 720x1280, 96 samples, 2 cores | 27.7 s; 48 frames about 22 min | kit/PROGRESS.md |
| Cycles 1280x720, 32 samples, 4-core helper | 9.2 s a frame | kit/PROGRESS.md, Probe results |
| D3 blockout, whole chain at 4K, 4 cores | 506 to 508 s, 4.28 GB | kit/PROGRESS.md, Session log 5:40 and 5:53 PM |
| D3 with look materials at 1K | 94 to 96 s, later bake 54 s | look/ROUNDS.md; PROGRESS 6:17 PM |

What has been produced so far (as of 6:17 PM MT, Nov 27; build started 4:20 PM MT):

- 18 of 19 weapons stored as blockouts (plain shapes at true scale, run through the whole chain, validator green). D6 was still baking. MEASURED by the builders, recorded in kit/PROGRESS.md.
- Front outline overlap against the master picture, blockouts: 92.7% to 98.3% (for example D1 98.3%, B6 95.8%, C4 93.7%, D5 arrow 92.7%). MEASURED by builders.
- Bow rig: 8 bones, string pull moves only the string after re-import (MEASURED by its builder). No animation.
- One weapon over the triangle target: B5 at 24,498 triangles against 20,000, "for review".
- D3 (Starfall battle axe) is the look sample. Hero round 1 (commit cadba28): front overlap 97.8%, worst edge 0.85 cm, 9,580 triangles, "still stand-in", haft still a stand-in (MEASURED by its modeller).
- The units table in kit/PROGRESS.md still lists every weapon as "not started", 0 rounds, no score, even though the session log records blockouts stored. The table lags the log (MEASURED reading).
- No quality score has been given to any weapon. The quality clock is at 0.00 of 18 hours: it starts only when the first weapon has no stand-in left (PROGRESS.md, Clock).
- No judged look picture of a real weapon is in git. The only renders in git are a heavy test object (a box hammer, not a weapon: out/kept/phase0/heavy_test_threequarter_look.png) and the pipeline-test pictures. I viewed the heavy test still: plain bevelled shapes, a hammered metal texture, and glow that clips to white (the kit says so too).

How the look is going on D3 (look/ROUNDS.md, numbers MEASURED there, wording the quality lead's):

- Round 0 (5:10 PM): iron "pale grey, not near-black blued steel"; crystal "a flat lilac, no cosmos".
- Round 1 (5:47 PM): crystal "too bright and saturated"; iron "too dark"; surface "too clean".
- Round 2 (6:02 PM), still wrong: "iron about 10 levels light and too even"; "crystal star field weak, rear and pommel crystals read black, and no glassy facet structure yet"; "grip a plain spiral" and "the leather has no sheen".
- So after three rounds and about two hours, the script-made axe matches the outline closely but does not yet match the painted master's materials. Whether it will is UNKNOWN; PLAN.md says so in the same words.

Problems hit (MEASURED, kit/PROGRESS.md):

- download.blender.org refuses command-line downloads; a mirror works.
- GitHub sign-in on the lead machine dropped at 5:31 and again at 5:41 PM; pushes went through a helper.
- A level-of-detail step crashed on some meshes (fixed, 0e40d62). FBX re-import first lost one map (fixed by 5:17 PM).
- Two bakes from the same code are not bit-identical (0.4 to 0.5% of texels differ at island edges).
- Decimate plus Smart UV gives "game-acceptable triangle counts but messy topology" and many UV islands (research/pipeline-test.md). Clean topology from scripts is UNKNOWN.
- AI reviewers see pictures at about 1.15 to 1.2 megapixels at most (PROGRESS.md, Probe results), so crops must be sent small.

The picture-to-3D test on D3 (research/pipeline-test.md, section D, MEASURED):

- Free TripoSR, run on CPU in the cloud: 73 s, 4.05 GB peak, 17,840 triangles, vertex colours only, no UVs or textures.
- Its finding: "the silhouette matches well", "Detail is soft and blobby, the blade bevels and facets are lost, the side ring is missing, the grip wrap is only coloured bands, and the colours are muddy vertex colours." "It is not usable as a final game asset. The back view is the model's guess, mostly a mirror of the front."
- I viewed research/pipeline-test/D_triposr_vs_reference.png and agree: right outline, melted detail, no crystal, no metal.
- Paid services (Tripo, Meshy, Rodin, Hi3D) were only researched (research/image-to-3d.md, web-sourced, STATED there), never run. None is connected; the kit forbids sending a master to one without Brandon's word.

Issues and pull requests: none, open or closed (MEASURED, `gh issue list` and `gh pr list`). All branch work is merged except one commit on `agent/pipeline_core_engineer` (8ea4be9, adds shapely to Blender's Python).

## 3. The roguelite repo: how the current art was made

Source: research/motion-test/README.md, prompts/, art/, tools/ (commits 0f25bfe and 2eb99dd, 3:39 and 4:01 PM MT, Nov 27).

- It is a throwaway test, "not the game", in PixiJS 8.23.0, to see styles A and ACE1 in motion with 300 enemies (README).
- Every sprite sheet was made by image generation from the Round 2 pictures A1 and ACE1 as style references, "one take each except the style A ground (two takes)" (README, STATED). Which image model made the sprite sheets is not written in the repo (UNKNOWN). Round 2 reference pictures say "default image model" (references/drafts/round-2/README.md).
- Each animation came from one prompt asking for a whole cycle on one sheet: the knight prompt asks for "six animation frames of one gallop cycle ... in a neat grid of 3 columns and 2 rows", "identical in every frame", camera "about 65 degrees", "The horse faces and gallops to the RIGHT in every frame". The raider prompt asks for a 4-frame walk, 2x2, facing right (prompts/ACE/knight_prompt.txt, raider_prompt.txt).
- tools/slice.py cuts the sheet into frames and aligns them; tools/pack_atlas.py packs them into one 4096x2048 picture per style (MEASURED: assets/ACE/atlas.png, 4,634,801 bytes, 66 frames).

Counts and sizes (MEASURED):

| Figure | Frames | Frame size, ACE (px) | Shown in game at 1280x720 (src/styles.js) |
|---|---|---|---|
| Knight on horse | 6 gallop | 622x337 | 128 px |
| Boar raider | 4 walk | 372x424 | 78 px |
| Gargoyle hound | 4 | 798x356 | 54 px |
| Ogre-knight | 4 | 414x471 | 165 px |
| Explosion | 6 | about 557x470 | 300 px |
| Axe, arrow, gems, coin, chest | 1 each | 190 to 545 px | 20 to 64 px |

Facing directions: one. Every figure faces right; facing left is a mirror flip in code (src/game.js line 316, `k.face`), with "a quick eased squash through zero (about 0.12 s)". No up, down or diagonal views exist (MEASURED). research/round2/visual_and_interface_bar.md lists as missing: "Single-axis left/right flips only; no attack wind-up animations; no lord boss animations; one generic 0.2 s squash-and-fade death."

What I saw in the frames (MEASURED by looking at contact sheets I made in /tmp/ev; figure areas counted from the alpha channel):

- Knight gallop, ACE: the same knight in all six frames: silver plate, gold trim, crimson cloak and plume, lance level. Mean colour varies by under 3 levels of 255; drawn area varies about 8% (51,347 to 55,421 pixels). Small drift: the cloak emblem changes shape between frames (a sun in some, a spikier star in others), and the caparison's pattern and gold fringe shift. The horse's legs give a believable gallop order in stills. Motion itself was not judged here.
- Raider walk, ACE: same boar head, tusks, rusty shoulder plates, cleaver and round shield. Drawn area varies about 11% (68,672 to 77,131). Strap, belt and armour plate details shift a little frame to frame; frame 1 holds the cleaver noticeably lower and wider than the rest.
- Ogre, ACE: consistent design, area varies about 13%; frames 2 and 4 nearly repeat.
- Camera angle: the prompts ask for a steep 65 degree view, but the knight and raider are drawn close to a side view, slightly from above, and the ogre is drawn three-quarter from the front. The angle is not the same across figures and is not steep (MEASURED by looking; the angle itself was not measured).
- Against the approved-look picture ACE1 (references/drafts/round-2/clean, viewed): the ogre in ACE1 carries a tall cross shield and a sword; the ogre sprite carries a spiked mace and no shield. The raider and knight match ACE1's designs. So the cut-out sprites already drift from the reference on one of four figures.
- The motion test still (results/...ACE2 - Still - 1280x720.png, viewed): 300 enemies read as small dark figures; the knight reads well at the centre.

Measured speed of the test (README, MEASURED on a 2-core cloud machine with software drawing): ACE1 with 300 enemies 3.5 frames a second, 1,796 sprites, 14 draw calls; script time 1.28 + 2.57 ms a frame. Phone frame rate UNKNOWN.

PLAN.md on the look: "Brandon has named no art style and no picture to match." references/approved/ holds only a README (MEASURED), so no picture is formally approved. Brandon, Nov 27, 2026: "our rouge lite game has finished the over overall looking feel of the game and it's looking really good. I'm happy where it is." PLAN.md also records his later cosmetics round: "when we get to the cosmetic side, I would love to do another round of image generation." references/REFERENCE-PLAN.md plans the coded study sets still to be drawn: knight and horse "from the game's camera, and from the front and the side", mount mutations, 8 to 12 enemies and 3 to 6 elites per landscape (working range, not his), 42 weapon looks (18 base, 18 evolved, 6 fused), 12 relic icons, interface. All are planned as pictures; none says how frames or directions will be made.

## 4. This sandbox (MEASURED, 6:27 PM MT, Nov 27, 2026)

- `which blender`: nothing on the path. But an unpacked Blender 5.3.0 Linux build already sits at /tmp/blender-5.3.0-linux-x64 (left by earlier work on this shared machine); `--version` answers "Blender 5.3.0, build date 2026-11-10". Nothing was rendered.
- `pip index versions bpy` and `pip download bpy`: "No matching distribution found". The only Python here is 3.14.8; the Blender-as-a-Python-module package was not offered for it. Blender itself installs in about a minute from a mirror (weapon pack, MEASURED).
- GPU: none. `nvidia-smi` not found; no /dev/dri.
- CPU: 4 cores, Intel Xeon 2.90 GHz. Memory: 7,957 MB total, about 7,139 MB available. Disk: 6.6 GB free of 25 GB.

## What our own evidence says for and against making this game's assets in Blender

For:

- Headless Blender runs in our cloud with no PC, scripted end to end, and has run there all evening on 19 weapons (MEASURED).
- A 3D model gives the same design in every frame and every direction by construction; our generated sprites drift between frames (emblem, armour details, 8 to 13% area swings) and between figures in camera angle (MEASURED). That drift is the problem 3D would remove.
- We have only one facing direction today; 3D renders could give 8 or more directions from one model, and swapping armour for the "like 20" cosmetic looks is a model change, not a new drawing (PROPOSAL reasoning; untested here).
- Render speed for small sprite frames should be affordable on CPU: a 720x1280 weapon look frame at 96 samples takes 27.7 s on 2 cores, and a 1280x720 probe frame at 32 samples (scene not recorded) 9.2 s on 4 cores (MEASURED; corrected by the author's own later check); sprites are smaller, but their time is UNKNOWN.
- Brandon has a Windows desktop with an RTX 5080 and a MacBook Pro that could render faster (STATED by him to Partner); speed there is UNKNOWN.

Against:

- Our only Blender evidence is hard-surface weapons, and even there the script-made axe has not reached the painted master's look after three rounds (look/ROUNDS.md). Characters, horses, cloth and animation have never been tried in Blender by us (MEASURED: nothing in any repo).
- No weapon has a quality score yet, and the score scale has no anchors, so there is no number for how good AI-made Blender assets turn out (MEASURED).
- Free picture-to-3D on D3 gave a blob, "not usable as a final game asset" (MEASURED). Paid services are untested by us.
- Brandon said he is happy with the current painted look; a 3D render would have to match that inked, painted style, which our weapon pack has not yet shown it can do for its own style (STATED and MEASURED above).
- No live link between the AI and Blender on Brandon's machines exists; his machines are reached only through Claude Code from a handoff file, for renders (STATED, kit/05-ARCHITECTURE.md).
- Cloud machines have no GPU and 7 to 8 GB memory; one heavy bake per machine (MEASURED).

## What we have not measured

- Any character, horse or creature built, rigged or animated in Blender by our builds.
- Whether a 3D render can be made to look like ACE1 or ACE2 (inked outlines, painted colour) at 78 to 165 px on screen.
- Time to render a full sprite set (frames times directions times figures) on cloud CPU, the MacBook Pro or the RTX 5080 desktop.
- Whether a paid picture-to-3D service does better than TripoSR on a knight or enemy.
- The final quality of the D3 look sample, or any anchored quality score for a Blender asset.
- Whether newer image generation could make consistent multi-direction sheets; only one take per sheet was ever made.
- Which image model made the motion-test sprites.
- Blender MCP or any live AI control of Blender on Brandon's machines: never set up or tested.
