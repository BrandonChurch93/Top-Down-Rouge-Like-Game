# Boss (LR496), pass 2, ticket A: the figures behind my report

A note of 7:09 PM MT, Tue Dec 1, 2026, kept as the record of pass 2. What stands now is in `row.md`, `READING.md` and `edits.json` beside it; where a figure here differs, those govern.

Written 7:09 PM MT, Tue Dec 1, 2026 (clock read). By /root/boss_layout_writer. Every figure here is MEASURED by me today unless it says STATED. This file is a note for the lead; my row carries what stands at step 8.

## 1. What `plate.boss_name` costs (the lead decides)

- The piece's caps are 75 px wide and its `clear_from` is 74 of 159 (STATED by `parts/parts.json`, load 2). The plate's side is now 20, 20, 25 pt and 36 px (upright, sideways, iPad, computer); it was 13, 13, 15 and 21 with the stand-in. Every plate is 14, 14, 20 pt and 30 px wider.
- Room for a name on one line: 159, 256, 350 pt and 553 px. It was 173, 270, 370 and 583.
- Upright: `The Winter Sovereign` is 163.2 pt wide and now takes two lines. Its phase break with the tags stacked ends at y 247.5 (the deepest before was 228). Of the 160 names, 65 hold on one line and 95 take two (was 85 and 75). `bar_dread` takes two lines.
- Sideways, iPad, computer: 159 names on one line, 1 on two. The one is the longest name (263.9, 362.9 pt and 560.9 px wide). The block's foot with it is 145.5, 236.5 pt and 313.5 px (was 126, 210 and 272.5).
- The pull: P2-32 gives the sideways bar its width "so every name holds on one line"; P2C-131 (a) 5 gives the plate its painted ends. With the plate, the longest name does not hold on one line on the sideways phone. No head says which governs.
- My recommendation: accept. One name of 160 on the wide shapes, no MISS at any Text size, and the block is laid for it.
- The other way: less air between the stud and the name (half of `S.pad_s`). Then every lord holds on one line on the upright, and the longest name holds on one line on the sideways phone (by 0.1 pt) and the computer, not the iPad. It loosens G2R-5 point 2.

## 2. The fault I found and cured

- `deepest()` said 228 on the upright; a lord with a two-line plate needs 247.5. A panel that another writer lays under `deepest()` would have been 19.5 pt too high for that lord (read from the figures, not seen in a picture).
- Cure in `screens/boss_bar.py` (live 6:59:07 PM MT, md5 d4602bb41bac022284033c210a0642e6): `deepest()` lays a guarded phase break for each of the eight lords and takes the union. Feet at the three Text sizes: upright 247.5, sideways 145.5, iPad 236.5, computer 313.5.
- New moment `bar_lord_longest_guarded` (PROPOSAL: it is the proof of the figure). 13 moments, 52 layouts.
- The 48 layouts of the other twelve moments are byte for byte what they were before the cure (compared 7:08 PM MT), so the pictures drawn in ticket A stand.
- Counted with the cure in a scratch root: `hud`, `chest`, `evolution`, `evolve_fuse_choice` at 100% (exit 0, lint PASS); `hud`, `chest`, `evolution` at 150% (same). `evolve_fuse_choice` at 150%: UNKNOWN, the count was still running when this was written.

## 3. Seen and left, each with its ground

- iPad `warning_dread` breaks `DREAD` / `HOLLOW SENTINEL`. This is G2R-13 point 41: the breaker glues the last two words. It stands.
- Upright `bar_lord_guarded`: `Guarded` over the phase tag, stacked. Known since Part B1.
- Upright longest got-away sentence at 150% takes four lines and breaks at the hyphen of `Gold-Thief`. P2C-143 (s) item 102.
- Note of the measure, not a WARN: `faint icon: gate tile` (2.38 to 3.00 to 1). It is the HUD's.

## 4. The banner's studs (PROPOSAL)

- `banner.danger`'s `clear_from` of 17 px names the frame only; the studs reach 41 px in. The banner's side now clears the studs (G2R-5 point 2 read for the stud, not the frame).
- Cost: on the iPad 67 of the 128 names hold on one line and 61 take two. Upright 110 and 18, sideways 108 and 20, computer 114 and 14.

## 5. What `warning_dread`'s crossing was (P2C-161 (g))

- The name's box was as wide as the name by the library's measure (air 0.047 pt on both phones, 0.337 px on the computer) and may hold two lines. The tool's browser broke the name after `HOLLOW`; the second line stood on `DREAD BOSS`.
- Cure: the name's box reaches half of `S.pad_s` into each side.

## 6. Counts

- Without render, live root, 7:06 to 7:07 PM MT: `boss_bar` 52 layouts and `boss_warning` 24, each at 150%, 125% and 100% (100% last): exit 0, lint PASS, 0 MISS, 0 WARN, 0 misses with the longest values in all 228 files.
- Drawn in ticket A (ticket 702, 5:55 to 7:00 PM MT, load 2, twenty-first stamp): 20 `boss_bar` pictures at 100% (`bar_lord_guarded`, `bar_giant`, `bar_dread`, `bar_twin`, `bar_runner_paused`), 48 at 150%, 24 `boss_warning` at 150%, 16 window pictures. All PASS, every call exit 0.
- Stood of pass 1: the 24 `boss_warning` pictures at 100%, drawn 5:48 to 5:55 PM MT on load 2 and the current `dk/hud.py`; their layouts equal a count of 6:05 PM MT byte for byte. Nothing drawn before load 2 is kept.
- Do not stand: 28 `boss_bar` pictures at 100% (seven moments) show the stand-in plate and the older HUD. They wait for ticket C.
- Not yet drawn: `bar_lord_longest_guarded` (ticket 759).

## 7. Windows

- 16 pictures, the fullest moment of each screen (`bar_lord_guarded`, `warning_longest_name`) on the eight windows. Opened by eye and checked from the `_window.json` files: every piece of mine is pinned (bar `top_left` on the upright, `top` elsewhere; warning `top`), inside the insets, whole, on no other piece. The nearest other piece is 2 to 9.7 pt away (the clock or a slot).

## 8. Stand-ins and tool lists

- `boss_bar` 1: the old `bar.boss.dread` plate, until load 3 (P2C-190 (k) (3)). `boss_warning` 1: a plain rule for `divider`. The name plate's stand-in ended.
- `words_crossing.tsv`: 3 lines mine, misses, cured (section 5). `outside_design_box_field_stand_in.tsv`: 189 `boss_bar` lines, the HUD's field tiles, ground.
