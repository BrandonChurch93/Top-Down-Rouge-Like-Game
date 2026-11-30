# Task for the art indexer (Nov 30, 2026, about 1:25 AM MT)

Read `/home/user/workspace/dk_decisions/round7/lead/g2/COMMON.md` first. You own `/home/user/workspace/dk_compose/art/`.

## Why
A composed screen places painted art that already exists in the repo: weapon and relic icons, card pictures, mount and lord portraits, the knight, enemy bodies, the lands' paintings, the map, the title art, the app icon. The layout writers need one index that says where each piece is, so nobody hunts for files or picks a take that was not passed.

## Do
1. Read section 4 of `/home/user/workspace/dk_compose/kit/KIT-PARTS.md` (what stays painted art and is only placed) and its icon section 3, `references/SHEETS-PLAN.md`, the `README.md` and `LANDED.json` of `references/drafts/round-6/`, and the folders of the earlier rounds under `references/` (find where each round's pictures and cut-outs are; list the folders first).
2. Write `art_index.json`: for each piece a screen can place: `id` (the catalogue id where there is one: see `game-plan/GAME-PLAN-catalogue.md`), `kind` (weapon icon, evolved icon, fused icon, relic icon, mount, lord, boss, enemy, knight, land painting, map, fog, title art, app icon, card picture, portrait, field for a run screen on each shape), `path` (from the repo root), `box` (the crop in px if the piece is one cell of a sheet), `size`, `alpha` (true if it is a cut-out with a clear ground), `status`: `passed` (Brandon passed it: say where that is recorded), `working pick` (the reference chat's shown take, not yet seen by Brandon), or `stand-in` (nothing final exists; say what is used meanwhile), and `note`.
   The base weapon icons (18) and relic icons (12) are cells of the Round 3 sheets `WE1 Icons` to `WE5 Icons`, `PA1`, `PA2`: give each cell's box, found by script (grid detection) and checked by you on a contact sheet.
   For run screens give, per shape, the best field picture to lay behind a HUD or a dimmed panel (a wave crowd at true scale where one exists), with its record.
3. Check by script: every path exists; every box lies inside its picture; ids are unique. Make one contact sheet per kind (WebP, small) in `art/sheets/` and open them: every tile must show the thing its id names.
4. Write `ART-INDEX.md`: counts by kind and status, and the list of things a screen needs for which no art exists at all (for example a portrait the plan names that no round has drawn).

## Report
Message `/root` in under 200 words: counts by kind and status, what is missing, anything doubtful. Real time from `TZ=America/Boise date`.
