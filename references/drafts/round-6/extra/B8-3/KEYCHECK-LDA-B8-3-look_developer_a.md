# LDA-B8 step 3, before cutting: the Fan Shot keys and their painted marks (look_developer_a)

Written 18:34 MT, Mon 30 Nov 2026. Order LDA-B8 from root, 5:17 PM MT, step 3: "Before cutting, tell root which keys and whether each body is free of painted marks (MEASURED, and how). If a key carries a painted mark, the clip waits; name the stills to paint back, for look_developer_b."
Labels: MEASURED, STATED, UNKNOWN, PROPOSAL.

## Which keys (STATED)

- Subject: Fan Shot on the elite Brigand Crossbowman, EN11-2 (RULING-PART8, P8-A6, item 1). Strip AT4-2 / AT96-2.
- The bodies are the 11 Round 5 clean moments of AT4-2 on game origin/main: `references/drafts/round-5/clean/Rouge lite Game - Round 5 AT4-2_m1 .. m11 - Clean - 167Xx941.webp`.
- Their poses, from the prompts in `references/drafts/round-5/prompts/AT4-2_mN_t1.txt`: m1 to m4 are wind-up W1 to W4 (the tell); m5 to m8 are strike S1 to S4; m9 to m11 are recovery R1 to R3.
- The keys I would cut are all 11, at the card's times (tell 0.92 s; three lines of 0.22 L disks, 5.00 L in 0.65 s; one Hit for the fan). Every key is needed: the four wind-up keys are the whole tell.
- The Round 6 AT96-2 plates (take 2 and take 3, 1190 x 282) hold no body: code-made disks and missiles only (MEASURED by eye; the plates' own tests JSON says the same). So there is no Round 6 key for this clip.

## Are the bodies free of painted marks? (MEASURED, `bodymarks.py`)

How it was measured:

- Danger px: danger.py's band (hue 320 to 360 deg, saturation at least 0.45, value at least 0.25). It holds the R5 danger colour #CD2449 (hue 346). The body's teal, browns, gold and the quiver's white and red fletching fall outside it.
- Body: GrabCut in the rect x 40 to 600, y 180 to 660, with every danger px forced to background first, so a painted line cannot join the body. Then it is opened 5 x 5, the largest part is kept, and holes are filled.
- Reach: the body grown by 12 px. That is what a cut-out key carries, and the loaded bolt's head sits up to 12 px past the stock's ink.
- Each danger part (8-connected) in reach is classed: a part that runs more than 60 px out is a ground line run up to the body; a part that does not is danger colour on the body.

The test is proved first, each check with a case that must pass and one that must fail:

- Must-pass: m11 with every danger px in the rect repainted wood brown gives 0 in reach.
- Must-fail 1: the same, with a 3 px #CD2449 line planted from the jerkin out 360 px. It gives 1,144 line px.
- Must-fail 2: the same, with a 14 x 8 px #CD2449 patch planted on the stock. It gives 97 on-body px and 0 line px.

| Key | Pose | Danger px in reach | Ground line, run up to the body | On the body | Free |
|---|---|---|---|---|---|
| m1 | W1 | 100 | 14 | 86 | no |
| m2 | W2 | 186 | 38 | 148 | no |
| m3 | W3 | 106 | 0 | 106 | no |
| m4 | W4 | 170 | 0 | 170 | no |
| m5 | S1 | 1 | 0 | 1 | no (1 px) |
| m6 | S2 | 19 | 0 | 19 | no |
| m7 | S3 | 105 | 0 | 105 | no |
| m8 | S4 | 0 | 0 | 0 | yes |
| m9 | R1 | 99 | 0 | 99 | no |
| m10 | R2 | 42 | 0 | 42 | no |
| m11 | R3 | 79 | 0 | 79 | no |

What the on-body danger is (STATED from the sheet, by eye):

- On m1, m2, m3, m4, m7, m9, m10 and m11, it is the loaded bolt's head, painted in the danger colour at the crossbow's front.
- On m4 it is also the forked glint. On m5 and m6 it is the bolts and streaks leaving the tip.
- On m1 to m4 the painted ground lines also start right at the head. On m1 and m2 they are joined to it within 12 px.

## Verdict

- 1 of 11 bodies is free (m8). 10 carry a painted mark or danger colour on or against the body. So the Fan Shot clip waits, as the order says. Nothing is cut.
- Stills to paint back, for look_developer_b: Round 5 AT4-2 m1, m2, m3, m4, m5, m6, m7, m9, m10 and m11.
- What comes off: the three painted Bolt lines and their tips on m1 to m4, and the leaving bolts, streaks and glint at the tip on m4 to m6. The loaded bolt's head loses its danger colour, so it is the same dark bolt as the quiver's, never magenta, pink or rose. The body, its gold elite rim and the floor stay.
- On m8, no change.
- PROPOSAL: on the moments after release (S2 to R3), the generator's freshly loaded pink head could simply be taken off, with an empty crossbow, as on m8. Which is right is a question of the card, so it is for Planner, through root.

## Open (one line each to root)

- Is the loaded bolt's danger-coloured head a painted mark? My working pick is yes. P8-B8 point 2 says "The painted missile itself carries no danger colour", and the R5 prompt itself says "Nothing else in the picture is magenta, pink or rose". Either way the clip waits: m1 and m2 carry ground lines run up to the body (14 and 38 px), and both are wind-up keys the tell needs.

Files: `Rouge lite Game - Round 6 LDA-B8 AT4-2 body mark count - 2280x1678.png` and `lda_b8_3_keycheck_proofs.tgz`. The tgz holds `bodymarks.py` (v3; v1 beside it), `bodymarks_mf2.py`, `danger.py`, the logs, `bodymarks.json` and the 11 mask crops.
