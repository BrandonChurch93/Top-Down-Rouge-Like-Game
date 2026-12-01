# LDA-BD7-2, tied Bolt tracks A/B, look_developer_a (Mon Nov 30 2026, 15:54 MT)

No deploy. Nothing under r6/preview/site or game/. Built on my own copy (r6/pv/bd72).

Contents of this folder (17 MB):
- `site/` is the full candidate folder as it would be deployed, with real image files (no symlinks). Setting A is the default.
- `lda_bd7_2_vs_live.patch` is the patch against the live source (deployed index 769f89eb, tk 4f261d8a, plus my eight). Apply it with `patch -p2` inside site/. MEASURED: on a fresh copy of the live source it gives a tree byte-identical to the candidate.
- `lda_bd7_2_vs_my_BD7.patch` is the step from my BD7 hand-in alone. It touches m1.js plus the stamps in index.html and tk.html.
- `proofs/` holds proofs_bd72_result.json, scan_result.json, stamp_check.txt, rowdiff_result.json, flashcheck.txt, the two side-by-side pictures, and tools/ with the scripts used.

STATED: the candidate carries my BD7 hand-in (Bolt surround 2.41 px and shot in flight) as well, because that hand-in is not live yet. The live-source patch therefore holds both.

## Your question: are any crossings not ties? (MEASURED)

All crossings are ties. I scanned every clip, set, copy and frame on both pages (scan.js, scan_an.py, scan_result.json).
- Only one clip ever has two or more Bolt tracks at once: AT22-5. That holds on main (r5 and r6) and on tk, in all 6 copies, on frames 114-158 (45 frames per copy).
- These are the three Shatter Shards lines. They come from one terminal point, so their cores touch (centre distance 0 px).
- In every pair both tracks land at frame 159, which is 2.65 s on the clip clock. Their p is equal on every frame.
- The Single Bolt line (frames up to its release) never shares a frame with the shard lines.
- 0 pairs have different landing times (36 pairs on main, 18 on tk).

## The constant

`M1.tiedTracks` in m1.js:
- `'perMark'` is A, the default. Each track is drawn whole (faint, surround, lit) in its own mark's slot; ties go in start order.
- `'merged'` is B. Tied tracks are drawn together in the slot of the last of them: every faint stretch, then every surround, then every lit stretch. This gives one lit union with the surround round the union only.
- In both settings, tracks with strictly different landing times stay per mark, soonest on top.
- PROPOSAL: "same time" is read as the painter's own landing rank (1 − p, the rank the stacking sort already uses), because the marks carry no landing time in seconds.

Change from my BD7 hand-in: that build drew every track after all marks, which looked like B for every track. It is replaced by A/B as asked, so tracks are back in their own mark's slot, as mark_paint7's per-mark paint does. Under A, the BD7 B2 "lit darkened" case comes back (727 px at r6:140), as the counts below show.

## Frame 140 counts and pictures (MEASURED)

- `proofs/side_main_f140_A_vs_B_4x.png`: AT22-5 r6 frame 140, canvas crop (428, 1454)-(618, 1644), at 4x.
- `proofs/side_tk_f140_A_vs_B_4x.png`: AT22-5 tk frame 140, crop (501, 1464)-(691, 1654), at 4x.
- A is on the left and B on the right; the crop is the same in both.

Counts are on the lit px 1 px inside each lit stretch and its core. "Darkened" means any channel is more than 4 below the pale. "By surround" means darkened with the surround at 2.41 px but not with it at 0 px, in the same setting.

| Frame | Lit px | A by surround | A total darkened | B by surround | B total darkened |
|---|---|---|---|---|---|
| r6:140 | 2745 | 52 | 727 | 0 | 0 |
| r5:140 | 2745 | 52 | 727 | 0 | 0 |
| tk:140 | 2815 | 51 | 729 | 0 | 0 |
| r6:130 / 158 | 1644 / 4729 | 52 / 53 | 585 / 728 | 0 | 0 |
| tk:130 / 158 | 1681 / 4842 | 51 / 50 | 585 / 729 | 0 | 0 |

- Most of A's total comes from the later mark's wash and its 6 px dark rim, not its surround. With the surround off, A still darkens 675 px at r6:140 and 678 at tk:140. B has neither.
- Proof: B gives 0 on every frame (the must-pass); A is above 0 (the must-fail side, which shows the counter finds it).
- In B the surround is still round the union: 100% rim colour in each zone on every frame with a lit stretch. Frame 114 has lit 0 and is left out.
- Single-track frames (r6:60 and r6:96): A and B differ by 0 px.

## Required proofs (MEASURED)

- stamp.py, then `--check`: "stale stamps: none" (stamp_check.txt).
- frames.csv against the live source, by clip: 0 rows differ in every clip.
  - Main has 34944 rows in 11 clips, tk has 4710 rows in 3 clips. This holds for A (the candidate) and for B (a temporary copy with `'merged'`).
  - cmp is identical for all four files.
  - The row diff is proved: a copy with one changed cell shows 1 row differing, in AT1-1.
- Rider flash: 0 rows broken for live, candidate A and B (34944 main with 180 onsets; 4710 tk with 18).
  - Must-fail (flash one frame late): 360 rows broken on main, 36 on tk.

## UNKNOWN

- Whether Planner wants ties judged by seconds rather than by 1 − p. No clip shows the difference today.
