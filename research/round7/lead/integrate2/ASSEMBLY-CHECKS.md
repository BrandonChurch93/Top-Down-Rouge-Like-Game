# Checks the lead runs on the merged copy (beyond the scripts)

Started 6:28 PM MT, Mon Nov 30, 2026. Each line is ticked with what was MEASURED.

- [ ] Feel A15 (3): the land cards hold `owl.feather.bank_step_deg` 23, `ferryman.pocket_ring_L` 2.9, `ettin.chunk.dist_L` 3.5, `hierarch.post_offset_L` 0.75 as settings, so the 194 pairs of `BALANCE.md`'s appendix sentence are true (count11 or by hand).
- [ ] Feel A15 (5): each mirror row's value against its owner: `boss_safe_gap_L` 2.1, `way_out_solid_L` 1.63, `way_out_clear_L` 1.16 (`ENEMIES-bosses.md`), `EscapeGap` 2.1 (`ENEMIES-behaviours.md`), `marksman.wall.gap_L` 2.1, `marksman.wall.gap_lines_over` 2, `marksman.wall.gap_fit_min_range_L` 2.5, `warlord.muster.gap_offset_L` 2.5, `runner.caltrop.spacing_L` 1.2 (`ENEMIES-bosses.md`), `boggart.lee_width_L` 2.1 (LA7 card), `mark_state` (`GAME-PLAN-settings.md`).
- [ ] Lead sweep `lead_sweep/edits.json` (LS01 to LS09, the White Hart phrase) applied after every helper script; each old string found once.
- [ ] Elites A16 (4): `PLAN.md`'s record of what was applied names the four Bestiary entries that lost the words for a painted line (rosters 520, 632, 746, 860; LR467 (1) point 4), since game text carries no citation.
- [ ] Elites A16 (7): `verify_quotes.py` passes on the merged copy for `ENEMIES-rosters.md` and `ENEMIES-behaviours.md` (his words of about 2:15 PM MT are in `PLAN.md`).
- [ ] Regulars: `apply.py` must run on a fresh copy (it refuses a copy that holds its first 58). Feel: the same (B05 changed).

- N17 (8:08 PM MT, Nov 30): lead sweep LS13 for `game-plan/GAME-PLAN-text.md`: the placeholder table gets the row `{charges}` (longest `9`) and `{xp}` reads `9,999` with its reason; the keys `run.card.tool_reroll`, `run.card.tool_banish`, `run.card.tool_hold` read `Reroll {charges}`, `Banish {charges}`, `Hold {charges}`. Then grep every plan file for `Reroll {n}`, `Banish {n}`, `Hold {n}` and `99,999` beside Skip; run `check_text.py`. Tell `/root/text_tools_builder` when the file lands so the level up module drops its override.
- G2R-10 point 7: the painted trailing end without a rivet (iron plate, the level up tools' cap seat) goes to the reference chat with the kit's other gaps (`mail/NEXT-TO-REF-CHAT.md`).
