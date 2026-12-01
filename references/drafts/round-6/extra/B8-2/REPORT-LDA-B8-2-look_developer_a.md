# LDA-B8 step 2: Shot in Flight stills (look_developer_a)

Written 18:24 MT, Mon 30 Nov 2026. Order LDA-B8 from root, 5:17 PM MT. Root's working pick on the count: (c), received between 18:09 and 18:24 MT.
Labels: MEASURED (counted by a proof here), STATED (said by a ruling, a mail or a file), UNKNOWN, PROPOSAL (my pick, not approved).

There are 20 stills. Each is 640 x 800 px at 96.4 px per L, one to one. Nothing was resampled.
No generator call was made. Nothing was deployed and nothing was committed. The candidate `r6/pv/b8/site` is unchanged since step 1, so this step has no patch: the stills come from the step 1 shots. `stamp.py --check` gives "stale stamps: none".

## The count is root's pick, not Planner's

Planner's words (RULING-PART8, P8-B8, STATED): "one still of a bolt over open floor and one over a crowd on LA4, LA5, LA8, LA1, LA2 and LA6 in the default palette, and the two other palettes on LA5 and LA6".

Root's order counted 16. I asked whether the 4 stills in the other palettes are open floor or crowd. Root's working pick is (c), both: 8 stills in the other palettes, 20 in all. The reason, STATED by root: the words read either way, and "a shot over a crowd is the hard case the ruling is about". The pick is root's, not Planner's.

## What is in each still (STATED from the code and the files)

- Clip and frame: main page AT22-5 (Shatter Shards, the regular's Single Bolt), r6 set, frame 105. That is 1.75 s; the javelin is in flight.
- Window: canvas x 200 to 840, y 1380 to 2180, so 6.64 x 8.30 L. It holds the shooter, the javelin and the rider.
- Shots: as built in step 1, by the start values of P8-B8. The javelin is the R5 m2 cut-out drawn 0.50 L, with its shadow, dark rim, bright line and tail. The regular's Single Bolt has no line and no floor disk (P8-B8).
- Open Floor uses the clip's "alone" copy. Crowd uses its "crowd" copy, which has 15 bodies.
- Palettes: `default`, `red_green` and `blue_yellow` are set by `M1.setPalette`, the step 1 code.

The pictures are all landed pictures, from game origin/main:

- The floors are the lands' clean paintings: Round 3 LA1, LA2, LA4, LA5 and LA6, and Round 4 LA8 (`references/drafts/round-N/clean/Rouge lite Game - Round N LAn - Clean - 1672x941.png`).
- Each painting is fitted to 24 L wide (2314 x 1302 px, LANCZOS) and cut at its centre patch (0.50, 0.52). This is how Board C4 fitted and placed the floors that BD9 was set on (`ladder_cells.floors`, `mount_proof.POSITIONS[4]`). The still's window lies at picture px x 837 to 1477, y 277 to 1077 on every land.
- The crowd bodies are AT1-1 m9 (`img/r6_AT1-1_m9.webp`, from the Round 5 clean key), the clip's `crowdSprite`.
- The shooter is AT22-5 m3 (`img/r6_AT22-5_m3.webp`, from R5 m3 clean). The rider is `img/rider_KN1-1.webp`. Both are the preview's own.
- The preview's own floor files exist only for LA1, LA2, LA5 and LA7, and they are tiled patches. To use one rule on all six lands, the stills use the paintings above. So on LA1, LA2 and LA5 the stills' floor is not the moving preview's floor. A harness copy (`b8_work/h_s2`) carries these floor files. The candidate's `img/` is not touched.

## Proofs by count (MEASURED; `s2/stills.json`, `s2/overcrowd.json`)

One to one, and the right land:
- The share of each still's pixels exactly equal to its own land's floor is 0.9827 on every Open Floor still and 0.9576 on every Crowd still. The rest is bodies and the shot: 8,874 to 8,880 px drawn on Open Floor, 21,714 to 21,725 px on Crowd.
- Must-fail, another land's floor: 0.0000 on all 20.
- Must-fail, the same still resampled by 1 %: 0.0004 to 0.0027 on all 20.

Palette:
- Each still carries its own palette's dark rim and bright line in exact colour: default 232 to 234 dark and 74 bright; red_green 233 to 234 and 73; blue_yellow 233 to 234 and 73.
- The other two palettes' colours: 0 px on all 20. This is also the must-fail: each still read against another palette's colours gives 0.

Over a crowd, and drawn on top:
- Crowd stills: 1,196 to 1,201 crowd body px lie within 0.45 L of the shot's centre.
- Open Floor stills: 0 crowd px there. The 939 px that are not floor are the shot itself. The rider is about 2.4 L away and the shooter about 4.2 L.
- The rims and the missile they enclose (352 to 354 px) are unchanged in the Crowd still on 7 of 10 pairs. On LA5 default, LA5 red_green, LA5 blue_yellow and LA8 default, 1 px differs. So 352 of 353 or 353 of 354 are unchanged, which reads as an edge pixel.
- The shot's soft parts (tail, shadow, the rim's outer edge) blend with the body beneath, so 60 to 65 of about 910 shot px differ there, as a 0.60 or 0.45 strength is meant to.
- Must-fail: a crowd body planted on top of the shot covers 304 to 306 of the rims-and-missile px.

## Seen by eye (STATED, mine; not a judgement of the look)

- LA8's painting has gold inlay circles in its floor. Two of its arcs cross the window. They are the land's painting, not a mark.
- LA6 shows a bit of iron rail at the lower right of the window.
- No retakes for taste. Planner looks, then confirms or changes the start values (P8-B8).

## Files in r6/marks/out/lda_b8_2/

- 20 stills, `Rouge lite Game - Round 6 Shot in Flight <land> <Open Floor or Crowd> <palette> - 640x800.png`.
- A contact sheet at half size, for finding the stills only: `Rouge lite Game - Round 6 Shot in Flight 20 stills contact sheet half size - 1330x2320.png`.
- `lda_b8_2_sha256.txt`.
- `proofs/lda_b8_2_proofs.tgz`. It holds `still.sh`, the harness `b8h.js` (one added line, `floor=`; the original `b8h.before_s2.js` is beside it), `mkh.sh`, `s2/mkfloors.py`, `s2/run.sh` and its log, `s2/cut_stills.py`, `s2/overcrowd.py` (each with its earlier version beside it) and the JSON results.

## Open

- UNKNOWN: whether Planner wants the preview's own LA1, LA2 and LA5 floors instead of the paintings' centre patch. It is one rule for six lands, as Board C4 used.
- Point 4 (the javelin's fit) still fails as reported in step 1. These stills show the shots as built.
