# Q7 — Round 6 Strips That Mix Two Bodies (`MIXED-BODY-STRIPS`)

Updated by code from `r6/state/landed.json` at 2026-11-30 2:33 AM MT (`MEASURED` by `painter_ef`).

## Counts (Split: Mixed Within Strip vs Wholly on Earlier Round 5 Body)

- Round 6 strip tiles checked: **259** | Round 6 redrawn/edited bodies in `landed.json`: **113** (**74** `pass`, **39** terminal `fault`/`better` shown)

### (i) Strips that mix within the strip (at least 1 Round 6 body moment AND at least 1 Round 5 body moment)
- **All redrawn/edited R6 bodies**: **34 tiles**, **84 kept Round 5 moments**
- **Replacing R6 body `result: pass`**: **15 tiles**, **41 kept Round 5 moments**
- **Replacing R6 body terminal `fault` (`better` shown)**: **19 tiles**, **43 kept Round 5 moments**

### (ii) Strips wholly on the earlier Round 5 body while a Round 6 body exists (0 Round 6 body moments)
- **All redrawn/edited R6 bodies**: **21 tiles**, **69 kept Round 5 moments**
- **Replacing R6 body `result: pass`**: **7 tiles**, **21 kept Round 5 moments**
- **Replacing R6 body terminal `fault` (`better` shown)**: **14 tiles**, **48 kept Round 5 moments**

### UNKNOWN tiles (not guessed)
- **2 tiles**, **4 rows**:
  - **`AT134-1`** (Marshal of Ruin, Empty the Banner, rifts): unclear_show_origin (show='AT134-1_m3' not in draw list []); unclear_show_origin (show='AT134-1_m4' not in draw list [])
  - **`AT140-2`** (Giant Dawn Lancer, G3 lane and end ring): unclear_show_origin (show='AT140-2_m1' not in draw list []); unclear_show_origin (show='AT140-2_m2' not in draw list [])

---
*What changed in this revision: split the combined totals below into (i) strips that mix within the strip and (ii) strips wholly on the earlier Round 5 body while a Round 6 body exists, added per-tile R6-body / R5-body moment counts, and named both UNKNOWN tiles above.*

**Prior combined counts (kept for audit trail):** 57 confirmed tiles / 156 kept Round 5 moments total (23 tiles / 64 moments `pass`; 34 tiles / 92 moments terminal `fault`/`better`); 2 UNKNOWN tiles / 4 rows.

## Detection Rules (Code)

1. **Body link**: Explicit `after` reference on the strip or its entries (tier-filtered when multiple bodies appear), otherwise exact normalized base subject name + variant tier (`stronger`, `veteran`, `tougher`, `Phase II`, `Phase III`, or `base`). Ambiguous matches are marked `UNKNOWN`.
2. **Moment body origin**: Classified as Round 5 body if `show` starts with `r5:` or `follows5`, if it is one of the 7 Q1/B5 Round 5 fallbacks, or if it is a `_c` overlay whose base pose was not drawn/edited in Round 6. Classified as Round 6 body if `show` is in the strip's Round 6 `draw` list. Anything else is marked `UNKNOWN`.

## Per-Tile Summary (R6 Body Moments vs R5 Body Moments)

| Tile | Name | Category | R6 Body Moments | R5 Body Moments | Unknown Moments | R6 Body (Status) |
|---|---|---|---|---|---|---|
| `AT121-1` | Briar Huntmistress, Thorn Stakes | `mixed_within_strip` | 1 | 3 | 0 | `EN106-1` (fault) |
| `AT122-1` | Hollowmoon Owl, Bare-Wing Volley | `wholly_r5_while_r6_body_exists` | 0 | 4 | 0 | `EN106-2` (fault) |
| `AT125-1` | Bloodfen Mosquito Queen | `wholly_r5_while_r6_body_exists` | 0 | 4 | 0 | `EN108-1` (fault) |
| `AT125-2` | Drowned Bell-Captain | `mixed_within_strip` | 2 | 2 | 0 | `EN109-1` (fault) |
| `AT127-3` | Cinder Dung-Roller, Chain Blast (signature), with the boss's own reaction as a fourth moment (LR92): times under the strip | `wholly_r5_while_r6_body_exists` | 0 | 4 | 0 | `EN110-1` (fault) |
| `AT128-1` | Great Roc, Buck the Downdraft (signature), with the boss's own reaction as a fourth moment (LR92): times under the strip | `wholly_r5_while_r6_body_exists` | 0 | 4 | 0 | `EN110-2` (fault) |
| `AT129-3` | Giant Sandstone Golem, G4 Monolith Drop (giant move): times under the strip | `wholly_r5_while_r6_body_exists` | 0 | 3 | 0 | `EN111-1` (pass) |
| `AT130-2` | Frostbow Draugr | `wholly_r5_while_r6_body_exists` | 0 | 4 | 0 | `EN112-1` (fault) |
| `AT131-1` | Crag Wyvern Matriarch | `wholly_r5_while_r6_body_exists` | 0 | 4 | 0 | `EN113-1` (fault) |
| `AT133-1` | Basalt Behemoth, Cracked Step Plates, reaction | `mixed_within_strip` | 1 | 3 | 0 | `EN114-1` (pass) |
| `AT134-1` | Marshal of Ruin, Empty the Banner, rifts | `wholly_r5_while_r6_body_exists` | 0 | 2 | 2 | `EN115-1` (pass) |
| `AT139-1` | Treasury Chariot, Rails, opening | `mixed_within_strip` | 1 | 3 | 0 | `EN103-1` (pass) |
| `AT140-2` | Giant Dawn Lancer, G3 lane and end ring | `wholly_r5_while_r6_body_exists` | 0 | 1 | 2 | `EN102-3` (fault) |
| `AT155-1` | Kindly Lie | `mixed_within_strip` | 1 | 2 | 0 | `EN100-1` (fault) |
| `AT155-2` | Thorn Through Glass | `mixed_within_strip` | 1 | 2 | 0 | `EN100-1` (fault) |
| `AT156-1` | Last Court | `mixed_within_strip` | 2 | 2 | 0 | `EN100-2` (fault) |
| `AT156-2` | First phase change | `mixed_within_strip` | 1 | 2 | 0 | `EN100-1` (fault) |
| `AT159-1` | The Dawn Archon: R8 A Terrace Apart | `mixed_within_strip` | 2 | 2 | 0 | `EN104-1` (fault) |
| `AT159-2` | The Dawn Archon: Second phase change | `mixed_within_strip` | 1 | 2 | 0 | `EN104-1` (fault) |
| `AT160-2` | Briar Huntmistress, stronger: M4 Bolt Wall | `wholly_r5_while_r6_body_exists` | 0 | 3 | 0 | `EN117-1` (fault) |
| `AT161-1` | Hollowmoon Owl, stronger: S4 Cross Swoop | `mixed_within_strip` | 3 | 1 | 0 | `EN118-1` (pass) |
| `AT161-3` | Reliquary Hart, stronger: R4 Cart Fishtail | `wholly_r5_while_r6_body_exists` | 0 | 3 | 0 | `EN118-2` (pass) |
| `AT163-1` | Bloodfen Mosquito Queen, stronger: S4 Cross Swoop | `mixed_within_strip` | 1 | 3 | 0 | `EN119-1` (fault) |
| `AT163-2` | Drowned Bell-Captain, stronger: W4 Muster Line, painted lane taken out | `mixed_within_strip` | 1 | 2 | 0 | `EN119-2` (pass) |
| `AT164-1` | Giant Dune Scorpion, stronger: B4 Twin Charge | `mixed_within_strip` | 2 | 2 | 0 | `EN120-1` (pass) |
| `AT165-1` | Great Roc, stronger: S4 Cross Swoop | `mixed_within_strip` | 1 | 3 | 0 | `EN121-1` (pass) |
| `AT166-1` | Avalanche Ettin, stronger: B4 Twin Charge | `mixed_within_strip` | 2 | 2 | 0 | `EN122-1` (fault) |
| `AT166-2` | Frostbow Draugr, stronger: M4 Bolt Wall | `wholly_r5_while_r6_body_exists` | 0 | 3 | 0 | `EN122-2` (fault) |
| `AT167-1` | Crag Wyvern Matriarch, stronger: S4 Cross Swoop | `mixed_within_strip` | 1 | 3 | 0 | `EN123-1` (pass) |
| `AT168-1` | Basalt Behemoth, stronger, B4 Twin Charge | `mixed_within_strip` | 2 | 2 | 0 | `EN124-1` (pass) |
| `AT168-2` | Ruin Arbalester, stronger, M4 Bolt Wall | `wholly_r5_while_r6_body_exists` | 0 | 3 | 0 | `EN124-2` (pass) |
| `AT169-1` | Ember Wyrm, stronger, S4 Cross Swoop | `mixed_within_strip` | 3 | 1 | 0 | `EN125-1` (pass) |
| `AT169-2` | Marshal of Ruin, stronger: W4 Muster Line, painted lane taken out | `mixed_within_strip` | 2 | 1 | 0 | `EN125-2` (pass) |
| `AT169-3` | Ashen Tithe-Rider, stronger, R4 Cart Fishtail | `mixed_within_strip` | 2 | 1 | 0 | `EN125-3` (pass) |
| `AT170-2` | Lantern Courtier, stronger, M4 Bolt Wall | `wholly_r5_while_r6_body_exists` | 0 | 3 | 0 | `EN126-2` (fault) |
| `AT171-1` | Death's-Head Moth, stronger, S4 Cross Swoop | `mixed_within_strip` | 2 | 2 | 0 | `EN127-1` (pass) |
| `AT171-3` | Hob Horse-Thief, stronger, R4 Cart Fishtail | `mixed_within_strip` | 1 | 2 | 0 | `EN127-2` (fault) |
| `AT172-1` | Gold-Seam Titan, stronger, B4 Twin Charge | `mixed_within_strip` | 1 | 3 | 0 | `EN128-1` (pass) |
| `AT172-2` | Arbiter of Rays, stronger, M4 Bolt Wall | `mixed_within_strip` | 1 | 2 | 0 | `EN128-2` (pass) |
| `AT173-2` | Hierarch of the Host, stronger: W4 Muster Line, painted lane taken out | `mixed_within_strip` | 2 | 1 | 0 | `EN129-1` (fault) |
| `AT178-4` | The Winter Sovereign, Phase III Defeat | `mixed_within_strip` | 1 | 5 | 0 | `EN116-1` (fault) |
| `AT179-2` | The Gloaming Queen, Phase III Defeat | `mixed_within_strip` | 3 | 3 | 0 | `EN100-2` (fault) |
| `AT179-3` | The Dawn Archon, Phase III Defeat | `mixed_within_strip` | 2 | 4 | 0 | `EN104-1` (fault) |
| `AT180-2` | Houndmaster, veteran trim, Cross-Snap | `wholly_r5_while_r6_body_exists` | 0 | 3 | 0 | `EN144-1` (pass) |
| `AT180-3` | Alpha Dire Wolf, veteran trim, Fourth Snapping Lunge | `mixed_within_strip` | 2 | 1 | 0 | `EN144-2` (fault) |
| `AT180-4` | Elder Briar Witch, veteran trim, Double-X Volley | `mixed_within_strip` | 1 | 2 | 0 | `EN144-3` (fault) |
| `AT180-6` | Coven Mire-Witch, veteran trim, Three-Ring Snare | `wholly_r5_while_r6_body_exists` | 0 | 3 | 0 | `EN144-4` (pass) |
| `AT181-1` | Obsidian Scarab-Guard, veteran trim, Turnback Lance | `wholly_r5_while_r6_body_exists` | 0 | 3 | 0 | `EN145-1` (fault) |
| `AT181-2` | Sun-Priestess, veteran trim, Four-Way Solar Cross | `wholly_r5_while_r6_body_exists` | 0 | 3 | 0 | `EN145-2` (fault) |
| `AT181-3` | Frost Giant Jarl, veteran trim, Jarl Frost-Splinters, five rays | `wholly_r5_while_r6_body_exists` | 0 | 3 | 0 | `EN145-3` (fault) |
| `AT181-4` | Blizzard Caller, veteran trim, Staggered Twin-Wave | `mixed_within_strip` | 1 | 2 | 0 | `EN145-4` (fault) |
| `AT181-5` | Dread Champion, veteran trim, Ashen Finality | `wholly_r5_while_r6_body_exists` | 0 | 3 | 0 | `EN145-5` (fault) |
| `AT181-6` | Brimstone Warlock, veteran trim, Cinder Burst | `wholly_r5_while_r6_body_exists` | 0 | 3 | 0 | `EN145-6` (pass) |
| `AT182-1` | Armillary Countess, veteran trim, Closing Rim Echo | `wholly_r5_while_r6_body_exists` | 0 | 3 | 0 | `EN146-2` (pass) |
| `AT182-2` | Judicator of the Gate, veteran trim, 45-Degree Star-Turn | `wholly_r5_while_r6_body_exists` | 0 | 3 | 0 | `EN146-3` (fault) |
| `AT182-3` | Chime Caller, veteran trim, Harmonic Echo-Ring | `mixed_within_strip` | 2 | 1 | 0 | `EN146-4` (fault) |
| `AT99-4` | Root Creeper, elite, Double Break | `mixed_within_strip` | 4 | 12 | 0 | `EN105-1` (pass) |

## Full List of Kept Round 5 Moments

| Tile | Category | Tile R6/R5 Moms | Moment | Show | R5 Body | R6 Body (Status) | Entry That Kept Moment | Rule | Certainty |
|---|---|---|---|---|---|---|---|---|---|
| `AT121-1` | `mixed_within_strip` | 1 R6 / 3 R5 | `m1` | `r5:AT30-2_m1` | `EN44-1` | `EN106-1` (fault) | tile-level (not redrawn by any entry) | `exact_name_and_tier` / `explicit_r5_prefix` | CONFIRMED |
| `AT121-1` | `mixed_within_strip` | 1 R6 / 3 R5 | `m2` | `r5:AT30-2_m2` | `EN44-1` | `EN106-1` (fault) | tile-level (not redrawn by any entry) | `exact_name_and_tier` / `explicit_r5_prefix` | CONFIRMED |
| `AT121-1` | `mixed_within_strip` | 1 R6 / 3 R5 | `m3` | `r5:AT30-2_m3` | `EN44-1` | `EN106-1` (fault) | tile-level (not redrawn by any entry) | `exact_name_and_tier` / `explicit_r5_prefix` | CONFIRMED |
| `AT122-1` | `wholly_r5_while_r6_body_exists` | 0 R6 / 4 R5 | `m1` | `r5:AT31-1_m1` | `EN44-3` | `EN106-2` (fault) | entry 1 (by code: AT31-1 m1,m2) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT122-1` | `wholly_r5_while_r6_body_exists` | 0 R6 / 4 R5 | `m2` | `r5:AT31-1_m2` | `EN44-3` | `EN106-2` (fault) | entry 1 (by code: AT31-1 m1,m2) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT122-1` | `wholly_r5_while_r6_body_exists` | 0 R6 / 4 R5 | `m3` | `r5:AT31-1_m3` | `EN44-3` | `EN106-2` (fault) | entry 1 (by code: AT31-1 m1,m2) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT122-1` | `wholly_r5_while_r6_body_exists` | 0 R6 / 4 R5 | `m4` | `r5:AT31-1_m4` | `EN44-3` | `EN106-2` (fault) | entry 1 (by code: AT31-1 m1,m2) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT125-1` | `wholly_r5_while_r6_body_exists` | 0 R6 / 4 R5 | `m1` | `AT125-1_m1_c` | `EN47-3` | `EN108-1` (fault) | entry 1 (by code: AT34-1 m1,m2) | `exact_name_and_tier` / `by_code_over_r5_body` | CONFIRMED |
| `AT125-1` | `wholly_r5_while_r6_body_exists` | 0 R6 / 4 R5 | `m2` | `AT125-1_m2_c` | `EN47-3` | `EN108-1` (fault) | entry 1 (by code: AT34-1 m1,m2) | `exact_name_and_tier` / `by_code_over_r5_body` | CONFIRMED |
| `AT125-1` | `wholly_r5_while_r6_body_exists` | 0 R6 / 4 R5 | `m3` | `r5:AT34-1_m3` | `EN47-3` | `EN108-1` (fault) | entry 1 (by code: AT34-1 m1,m2) | `exact_name_and_tier` / `explicit_r5_prefix` | CONFIRMED |
| `AT125-1` | `wholly_r5_while_r6_body_exists` | 0 R6 / 4 R5 | `m4` | `r5:AT34-1_m4` | `EN47-3` | `EN108-1` (fault) | entry 1 (by code: AT34-1 m1,m2) | `exact_name_and_tier` / `explicit_r5_prefix` | CONFIRMED |
| `AT125-2` | `mixed_within_strip` | 2 R6 / 2 R5 | `m1` | `r5:AT34-2_m1` | `EN48-1` | `EN109-1` (fault) | entry 1 (by code: AT34-2 m2,m3) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT125-2` | `mixed_within_strip` | 2 R6 / 2 R5 | `m2` | `AT125-2_m2_c` | `EN48-1` | `EN109-1` (fault) | entry 1 (by code: AT34-2 m2,m3) | `explicit_after` / `by_code_over_r5_body` | CONFIRMED |
| `AT127-3` | `wholly_r5_while_r6_body_exists` | 0 R6 / 4 R5 | `m1` | `r5:AT36-3_m1` | `EN50-2` | `EN110-1` (fault) | entry 1 (by code: AT36-3 captions) | `exact_name_and_tier` / `explicit_r5_prefix` | CONFIRMED |
| `AT127-3` | `wholly_r5_while_r6_body_exists` | 0 R6 / 4 R5 | `m2` | `r5:AT36-3_m2` | `EN50-2` | `EN110-1` (fault) | entry 1 (by code: AT36-3 captions) | `exact_name_and_tier` / `explicit_r5_prefix` | CONFIRMED |
| `AT127-3` | `wholly_r5_while_r6_body_exists` | 0 R6 / 4 R5 | `m3` | `r5:AT36-3_m3` | `EN50-2` | `EN110-1` (fault) | entry 1 (by code: AT36-3 captions) | `exact_name_and_tier` / `explicit_r5_prefix` | CONFIRMED |
| `AT127-3` | `wholly_r5_while_r6_body_exists` | 0 R6 / 4 R5 | `m4` | `r5:AT36-3_m4` | `EN50-2` | `EN110-1` (fault) | entry 1 (by code: AT36-3 captions) | `exact_name_and_tier` / `explicit_r5_prefix` | CONFIRMED |
| `AT128-1` | `wholly_r5_while_r6_body_exists` | 0 R6 / 4 R5 | `m1` | `r5:AT37-1_m1` | `EN50-3` | `EN110-2` (fault) | entry 1 (by code: AT37-1 captions) | `exact_name_and_tier` / `explicit_r5_prefix` | CONFIRMED |
| `AT128-1` | `wholly_r5_while_r6_body_exists` | 0 R6 / 4 R5 | `m2` | `r5:AT37-1_m2` | `EN50-3` | `EN110-2` (fault) | entry 1 (by code: AT37-1 captions) | `exact_name_and_tier` / `explicit_r5_prefix` | CONFIRMED |
| `AT128-1` | `wholly_r5_while_r6_body_exists` | 0 R6 / 4 R5 | `m3` | `r5:AT37-1_m3` | `EN50-3` | `EN110-2` (fault) | entry 1 (by code: AT37-1 captions) | `exact_name_and_tier` / `explicit_r5_prefix` | CONFIRMED |
| `AT128-1` | `wholly_r5_while_r6_body_exists` | 0 R6 / 4 R5 | `m4` | `r5:AT37-1_m4` | `EN50-3` | `EN110-2` (fault) | entry 1 (by code: AT37-1 captions) | `exact_name_and_tier` / `explicit_r5_prefix` | CONFIRMED |
| `AT129-3` | `wholly_r5_while_r6_body_exists` | 0 R6 / 3 R5 | `m1` | `r5:AT38-3_m1` | `EN52-3` | `EN111-1` (pass) | entry 1 (by code: AT38-3 captions) | `exact_name_and_tier` / `explicit_r5_prefix` | CONFIRMED |
| `AT129-3` | `wholly_r5_while_r6_body_exists` | 0 R6 / 3 R5 | `m2` | `r5:AT38-3_m2` | `EN52-3` | `EN111-1` (pass) | entry 1 (by code: AT38-3 captions) | `exact_name_and_tier` / `explicit_r5_prefix` | CONFIRMED |
| `AT129-3` | `wholly_r5_while_r6_body_exists` | 0 R6 / 3 R5 | `m3` | `r5:AT38-3_m3` | `EN52-3` | `EN111-1` (pass) | entry 1 (by code: AT38-3 captions) | `exact_name_and_tier` / `explicit_r5_prefix` | CONFIRMED |
| `AT130-2` | `wholly_r5_while_r6_body_exists` | 0 R6 / 4 R5 | `m1` | `AT130-2_m1_c` | `EN53-2` | `EN112-1` (fault) | entry 1 (by code: AT39-2 m1,m2) | `exact_name_and_tier` / `by_code_over_r5_body` | CONFIRMED |
| `AT130-2` | `wholly_r5_while_r6_body_exists` | 0 R6 / 4 R5 | `m2` | `AT130-2_m2_c` | `EN53-2` | `EN112-1` (fault) | entry 1 (by code: AT39-2 m1,m2) | `exact_name_and_tier` / `by_code_over_r5_body` | CONFIRMED |
| `AT130-2` | `wholly_r5_while_r6_body_exists` | 0 R6 / 4 R5 | `m3` | `r5:AT39-2_m3` | `EN53-2` | `EN112-1` (fault) | entry 1 (by code: AT39-2 m1,m2) | `exact_name_and_tier` / `explicit_r5_prefix` | CONFIRMED |
| `AT130-2` | `wholly_r5_while_r6_body_exists` | 0 R6 / 4 R5 | `m4` | `r5:AT39-2_m4` | `EN53-2` | `EN112-1` (fault) | entry 1 (by code: AT39-2 m1,m2) | `exact_name_and_tier` / `explicit_r5_prefix` | CONFIRMED |
| `AT131-1` | `wholly_r5_while_r6_body_exists` | 0 R6 / 4 R5 | `m1` | `AT131-1_m1_c` | `EN54-1` | `EN113-1` (fault) | entry 1 (by code: AT40-1 m1) | `exact_name_and_tier` / `by_code_over_r5_body` | CONFIRMED |
| `AT131-1` | `wholly_r5_while_r6_body_exists` | 0 R6 / 4 R5 | `m2` | `r5:AT40-1_m2` | `EN54-1` | `EN113-1` (fault) | entry 1 (by code: AT40-1 m1) | `exact_name_and_tier` / `explicit_r5_prefix` | CONFIRMED |
| `AT131-1` | `wholly_r5_while_r6_body_exists` | 0 R6 / 4 R5 | `m3` | `r5:AT40-1_m3` | `EN54-1` | `EN113-1` (fault) | entry 1 (by code: AT40-1 m1) | `exact_name_and_tier` / `explicit_r5_prefix` | CONFIRMED |
| `AT131-1` | `wholly_r5_while_r6_body_exists` | 0 R6 / 4 R5 | `m4` | `r5:AT40-1_m4` | `EN54-1` | `EN113-1` (fault) | entry 1 (by code: AT40-1 m1) | `exact_name_and_tier` / `explicit_r5_prefix` | CONFIRMED |
| `AT133-1` | `mixed_within_strip` | 1 R6 / 3 R5 | `m1` | `r5:AT42-1_m1` | `EN56-1` | `EN114-1` (pass) | tile-level (not redrawn by any entry) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT133-1` | `mixed_within_strip` | 1 R6 / 3 R5 | `m2` | `r5:AT42-1_m2` | `EN56-1` | `EN114-1` (pass) | tile-level (not redrawn by any entry) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT133-1` | `mixed_within_strip` | 1 R6 / 3 R5 | `m3` | `r5:AT42-1_m3` | `EN56-1` | `EN114-1` (pass) | tile-level (not redrawn by any entry) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT134-1` | `wholly_r5_while_r6_body_exists` | 0 R6 / 2 R5 | `m1` | `r5:AT43-2_m1` | `EN57-1` | `EN115-1` (pass) | entry 1 (by code: AT43-2 m3,m4) | `exact_name_and_tier` / `explicit_r5_prefix` | CONFIRMED |
| `AT134-1` | `wholly_r5_while_r6_body_exists` | 0 R6 / 2 R5 | `m2` | `r5:AT43-2_m2` | `EN57-1` | `EN115-1` (pass) | entry 1 (by code: AT43-2 m3,m4) | `exact_name_and_tier` / `explicit_r5_prefix` | CONFIRMED |
| `AT134-1` | `wholly_r5_while_r6_body_exists` | 0 R6 / 2 R5 | `m3` | `AT134-1_m3` | `EN57-1` | `EN115-1` (pass) | entry 1 (by code: AT43-2 m3,m4) | `exact_name_and_tier` / `unclear_show_origin (show='AT134-1_m3' not in draw list [])` | UNKNOWN |
| `AT134-1` | `wholly_r5_while_r6_body_exists` | 0 R6 / 2 R5 | `m4` | `AT134-1_m4` | `EN57-1` | `EN115-1` (pass) | entry 1 (by code: AT43-2 m3,m4) | `exact_name_and_tier` / `unclear_show_origin (show='AT134-1_m4' not in draw list [])` | UNKNOWN |
| `AT139-1` | `mixed_within_strip` | 1 R6 / 3 R5 | `m1` | `r5:AT49-3_m1` | `EN40-3` | `EN103-1` (pass) | tile-level (not redrawn by any entry) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT139-1` | `mixed_within_strip` | 1 R6 / 3 R5 | `m2` | `r5:AT49-3_m2` | `EN40-3` | `EN103-1` (pass) | tile-level (not redrawn by any entry) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT139-1` | `mixed_within_strip` | 1 R6 / 3 R5 | `m4` | `r5:AT49-3_m4` | `EN40-3` | `EN103-1` (pass) | tile-level (not redrawn by any entry) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT140-2` | `wholly_r5_while_r6_body_exists` | 0 R6 / 1 R5 | `mm1` | `AT140-2_m1` | `EN38-5` | `EN102-3` (fault) | entry 1 (by code: AT50-3 m1,m2) | `exact_name_and_tier` / `unclear_show_origin (show='AT140-2_m1' not in draw list [])` | UNKNOWN |
| `AT140-2` | `wholly_r5_while_r6_body_exists` | 0 R6 / 1 R5 | `mm2` | `AT140-2_m2` | `EN38-5` | `EN102-3` (fault) | entry 1 (by code: AT50-3 m1,m2) | `exact_name_and_tier` / `unclear_show_origin (show='AT140-2_m2' not in draw list [])` | UNKNOWN |
| `AT140-2` | `wholly_r5_while_r6_body_exists` | 0 R6 / 1 R5 | `mm3` | `r5:AT50-3_m3` | `EN38-5` | `EN102-3` (fault) | entry 1 (by code: AT50-3 m1,m2) | `exact_name_and_tier` / `explicit_r5_prefix` | CONFIRMED |
| `AT155-1` | `mixed_within_strip` | 1 R6 / 2 R5 | `m1` | `r5:AT65-1_m1` | `EN35-2` | `EN100-1` (fault) | entry 2 (by code: AT65-1 captions) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT155-1` | `mixed_within_strip` | 1 R6 / 2 R5 | `m2` | `r5:AT65-1_m2` | `EN35-2` | `EN100-1` (fault) | entry 2 (by code: AT65-1 captions) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT155-2` | `mixed_within_strip` | 1 R6 / 2 R5 | `m1` | `AT155-2_m1_c` | `EN35-2` | `EN100-1` (fault) | entry 1 (by code: AT65-2 m1,m2) | `explicit_after` / `by_code_over_r5_body` | CONFIRMED |
| `AT155-2` | `mixed_within_strip` | 1 R6 / 2 R5 | `m3` | `AT155-2_m3_c` | `EN35-2` | `EN100-1` (fault) | entry 1 (by code: AT65-2 m1,m2) | `explicit_after` / `by_code_over_r5_body` | CONFIRMED |
| `AT156-1` | `mixed_within_strip` | 2 R6 / 2 R5 | `m1` | `r5:AT66-1_m1` | `EN35-3` | `EN100-2` (fault) | entry 1 (by code: AT66-1 m1,m2,m3) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT156-1` | `mixed_within_strip` | 2 R6 / 2 R5 | `m3` | `r5:AT66-1_m3` | `EN35-3` | `EN100-2` (fault) | entry 1 (by code: AT66-1 m1,m2,m3) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT156-2` | `mixed_within_strip` | 1 R6 / 2 R5 | `m1` | `r5:AT66-2_m1` | `EN35-2` | `EN100-1` (fault) | entry 2 (by code: AT66-2 captions) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT156-2` | `mixed_within_strip` | 1 R6 / 2 R5 | `m2` | `r5:AT66-2_m2` | `EN35-2` | `EN100-1` (fault) | entry 2 (by code: AT66-2 captions) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT159-1` | `mixed_within_strip` | 2 R6 / 2 R5 | `m1` | `r5:AT69-1_m1` | `EN41-3` | `EN104-1` (fault) | entry 1 (by code: AT69-1 m1,m2,m3) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT159-1` | `mixed_within_strip` | 2 R6 / 2 R5 | `m2` | `r5:AT69-1_m2` | `EN41-3` | `EN104-1` (fault) | entry 1 (by code: AT69-1 m1,m2,m3) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT159-2` | `mixed_within_strip` | 1 R6 / 2 R5 | `m1` | `r5:AT69-3_m1` | `EN41-3` | `EN104-1` (fault) | tile-level (not redrawn by any entry) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT159-2` | `mixed_within_strip` | 1 R6 / 2 R5 | `m2` | `r5:AT69-3_m2` | `EN41-3` | `EN104-1` (fault) | tile-level (not redrawn by any entry) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT160-2` | `wholly_r5_while_r6_body_exists` | 0 R6 / 3 R5 | `m1` | `r5:AT70-2_m1` | `EN64-2` | `EN117-1` (fault) | entry 1 (by code: AT70-2 m1,m2) | `exact_name_and_tier` / `explicit_r5_prefix` | CONFIRMED |
| `AT160-2` | `wholly_r5_while_r6_body_exists` | 0 R6 / 3 R5 | `m2` | `r5:AT70-2_m2` | `EN64-2` | `EN117-1` (fault) | entry 1 (by code: AT70-2 m1,m2) | `exact_name_and_tier` / `explicit_r5_prefix` | CONFIRMED |
| `AT160-2` | `wholly_r5_while_r6_body_exists` | 0 R6 / 3 R5 | `m3` | `r5:AT70-2_m3` | `EN64-2` | `EN117-1` (fault) | entry 1 (by code: AT70-2 m1,m2) | `exact_name_and_tier` / `explicit_r5_prefix` | CONFIRMED |
| `AT161-1` | `mixed_within_strip` | 3 R6 / 1 R5 | `m1` | `r5:AT71-1_m1` | `EN65-1` | `EN118-1` (pass) | entry 1 (add moment: AT71-1 new after m1) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT161-3` | `wholly_r5_while_r6_body_exists` | 0 R6 / 3 R5 | `m1` | `AT161-3_m1_c` | `EN65-3` | `EN118-2` (pass) | entry 1 (draw again: AT71-3 m1) | `explicit_after` / `by_code_over_r5_body` | CONFIRMED |
| `AT161-3` | `wholly_r5_while_r6_body_exists` | 0 R6 / 3 R5 | `m2` | `r5:AT71-3_m2` | `EN65-3` | `EN118-2` (pass) | entry 2 (by code: AT71-3 m1,m2) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT161-3` | `wholly_r5_while_r6_body_exists` | 0 R6 / 3 R5 | `m3` | `r5:AT71-3_m3` | `EN65-3` | `EN118-2` (pass) | entry 2 (by code: AT71-3 m1,m2) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT163-1` | `mixed_within_strip` | 1 R6 / 3 R5 | `m1` | `r5:AT73-1_m1` | `EN67-1` | `EN119-1` (fault) | entry 1 (add moment: AT73-1 new after m1) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT163-1` | `mixed_within_strip` | 1 R6 / 3 R5 | `m2` | `r5:AT73-1_m2` | `EN67-1` | `EN119-1` (fault) | entry 2 (by code: AT73-1 m2) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT163-1` | `mixed_within_strip` | 1 R6 / 3 R5 | `m3` | `r5:AT73-1_m3` | `EN67-1` | `EN119-1` (fault) | entry 2 (by code: AT73-1 m2) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT163-2` | `mixed_within_strip` | 1 R6 / 2 R5 | `m1` | `r5:AT73-2_m1` | `EN67-2` | `EN119-2` (pass) | entry 1 (edit: AT73-2 m1,m2,m3) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT163-2` | `mixed_within_strip` | 1 R6 / 2 R5 | `m2` | `r5:AT73-2_m2` | `EN67-2` | `EN119-2` (pass) | entry 1 (edit: AT73-2 m1,m2,m3) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT164-1` | `mixed_within_strip` | 2 R6 / 2 R5 | `m1` | `r5:AT74-1_m1` | `EN68-1` | `EN120-1` (pass) | entry 1 (by code: AT74-1 m1,m2) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT164-1` | `mixed_within_strip` | 2 R6 / 2 R5 | `m2` | `r5:AT74-1_m2` | `EN68-1` | `EN120-1` (pass) | entry 1 (by code: AT74-1 m1,m2) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT165-1` | `mixed_within_strip` | 1 R6 / 3 R5 | `m1` | `r5:AT75-1_m1` | `EN69-1` | `EN121-1` (pass) | entry 1 (add moment: AT75-1 new after m1) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT165-1` | `mixed_within_strip` | 1 R6 / 3 R5 | `m2` | `r5:AT75-1_m2` | `EN69-1` | `EN121-1` (pass) | entry 2 (by code: AT75-1 m2) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT165-1` | `mixed_within_strip` | 1 R6 / 3 R5 | `m3` | `r5:AT75-1_m3` | `EN69-1` | `EN121-1` (pass) | entry 2 (by code: AT75-1 m2) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT166-1` | `mixed_within_strip` | 2 R6 / 2 R5 | `m1` | `r5:AT76-1_m1` | `EN70-1` | `EN122-1` (fault) | entry 1 (by code: AT76-1 m1,m2) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT166-1` | `mixed_within_strip` | 2 R6 / 2 R5 | `m2` | `r5:AT76-1_m2` | `EN70-1` | `EN122-1` (fault) | entry 1 (by code: AT76-1 m1,m2) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT166-2` | `wholly_r5_while_r6_body_exists` | 0 R6 / 3 R5 | `m1` | `r5:AT76-2_m1` | `EN70-2` | `EN122-2` (fault) | entry 1 (by code: AT76-2 m1,m2) | `exact_name_and_tier` / `explicit_r5_prefix` | CONFIRMED |
| `AT166-2` | `wholly_r5_while_r6_body_exists` | 0 R6 / 3 R5 | `m2` | `r5:AT76-2_m2` | `EN70-2` | `EN122-2` (fault) | entry 1 (by code: AT76-2 m1,m2) | `exact_name_and_tier` / `explicit_r5_prefix` | CONFIRMED |
| `AT166-2` | `wholly_r5_while_r6_body_exists` | 0 R6 / 3 R5 | `m3` | `r5:AT76-2_m3` | `EN70-2` | `EN122-2` (fault) | entry 1 (by code: AT76-2 m1,m2) | `exact_name_and_tier` / `explicit_r5_prefix` | CONFIRMED |
| `AT167-1` | `mixed_within_strip` | 1 R6 / 3 R5 | `m1` | `r5:AT77-1_m1` | `EN71-1` | `EN123-1` (pass) | entry 1 (add moment: AT77-1 new after m1) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT167-1` | `mixed_within_strip` | 1 R6 / 3 R5 | `m2` | `r5:AT77-1_m2` | `EN71-1` | `EN123-1` (pass) | entry 2 (by code: AT77-1 m2) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT167-1` | `mixed_within_strip` | 1 R6 / 3 R5 | `m3` | `r5:AT77-1_m3` | `EN71-1` | `EN123-1` (pass) | entry 2 (by code: AT77-1 m2) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT168-1` | `mixed_within_strip` | 2 R6 / 2 R5 | `m1` | `r5:AT78-1_m1` | `EN72-1` | `EN124-1` (pass) | entry 1 (add moment: AT78-1 new after m1) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT168-1` | `mixed_within_strip` | 2 R6 / 2 R5 | `m2` | `r5:AT78-1_m2` | `EN72-1` | `EN124-1` (pass) | tile-level (not redrawn by any entry) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT168-2` | `wholly_r5_while_r6_body_exists` | 0 R6 / 3 R5 | `m1` | `r5:AT78-2_m1` | `EN72-2` | `EN124-2` (pass) | entry 1 (by code: AT78-2 m1,m2) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT168-2` | `wholly_r5_while_r6_body_exists` | 0 R6 / 3 R5 | `m2` | `r5:AT78-2_m2` | `EN72-2` | `EN124-2` (pass) | entry 1 (by code: AT78-2 m1,m2) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT168-2` | `wholly_r5_while_r6_body_exists` | 0 R6 / 3 R5 | `m3` | `r5:AT78-2_m3` | `EN72-2` | `EN124-2` (pass) | entry 1 (by code: AT78-2 m1,m2) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT169-1` | `mixed_within_strip` | 3 R6 / 1 R5 | `m3` | `r5:AT79-1_m3` | `EN73-1` | `EN125-1` (pass) | tile-level (not redrawn by any entry) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT169-2` | `mixed_within_strip` | 2 R6 / 1 R5 | `m1` | `r5:AT79-2_m1` | `EN73-2` | `EN125-2` (pass) | entry 1 (edit: AT79-2 m1,m3) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT169-3` | `mixed_within_strip` | 2 R6 / 1 R5 | `m2` | `r5:AT79-3_m2` | `EN73-3` | `EN125-3` (pass) | tile-level (not redrawn by any entry) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT170-2` | `wholly_r5_while_r6_body_exists` | 0 R6 / 3 R5 | `m1` | `r5:AT80-2_m1` | `EN74-2` | `EN126-2` (fault) | entry 1 (by code: AT80-2 m1,m2) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT170-2` | `wholly_r5_while_r6_body_exists` | 0 R6 / 3 R5 | `m2` | `r5:AT80-2_m2` | `EN74-2` | `EN126-2` (fault) | entry 1 (by code: AT80-2 m1,m2) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT170-2` | `wholly_r5_while_r6_body_exists` | 0 R6 / 3 R5 | `m3` | `r5:AT80-2_m3` | `EN74-2` | `EN126-2` (fault) | entry 1 (by code: AT80-2 m1,m2) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT171-1` | `mixed_within_strip` | 2 R6 / 2 R5 | `m1` | `r5:AT81-1_m1` | `EN75-1` | `EN127-1` (pass) | entry 1 (add moment: AT81-1 new after m1) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT171-1` | `mixed_within_strip` | 2 R6 / 2 R5 | `m2` | `r5:AT81-1_m2` | `EN75-1` | `EN127-1` (pass) | entry 3 (by code: AT81-1 captions) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT171-3` | `mixed_within_strip` | 1 R6 / 2 R5 | `m1` | `r5:AT81-3_m1` | `EN75-3` | `EN127-2` (fault) | entry 1 (by code: AT81-3 m1,m2) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT171-3` | `mixed_within_strip` | 1 R6 / 2 R5 | `m2` | `r5:AT81-3_m2` | `EN75-3` | `EN127-2` (fault) | entry 1 (by code: AT81-3 m1,m2) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT172-1` | `mixed_within_strip` | 1 R6 / 3 R5 | `m1` | `r5:AT82-1_m1` | `EN76-1` | `EN128-1` (pass) | entry 1 (by code: AT82-1 m1,m2) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT172-1` | `mixed_within_strip` | 1 R6 / 3 R5 | `m2` | `r5:AT82-1_m2` | `EN76-1` | `EN128-1` (pass) | entry 1 (by code: AT82-1 m1,m2) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT172-1` | `mixed_within_strip` | 1 R6 / 3 R5 | `m3` | `r5:AT82-1_m3` | `EN76-1` | `EN128-1` (pass) | entry 1 (by code: AT82-1 m1,m2) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT172-2` | `mixed_within_strip` | 1 R6 / 2 R5 | `m1` | `r5:AT82-2_m1` | `EN76-2` | `EN128-2` (pass) | tile-level (not redrawn by any entry) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT172-2` | `mixed_within_strip` | 1 R6 / 2 R5 | `m2` | `r5:AT82-2_m2` | `EN76-2` | `EN128-2` (pass) | tile-level (not redrawn by any entry) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT173-2` | `mixed_within_strip` | 2 R6 / 1 R5 | `m3` | `r5:AT83-2_m3` | `EN77-2` | `EN129-1` (fault) | entry 3 (by code: AT83-2 plate) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT178-4` | `mixed_within_strip` | 1 R6 / 5 R5 | `m1` | `r5:AT88-4_m1` | `EN62-2` | `EN116-1` (fault) | tile-level (not redrawn by any entry) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT178-4` | `mixed_within_strip` | 1 R6 / 5 R5 | `m2` | `r5:AT88-4_m2` | `EN62-2` | `EN116-1` (fault) | tile-level (not redrawn by any entry) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT178-4` | `mixed_within_strip` | 1 R6 / 5 R5 | `m3` | `r5:AT88-4_m3` | `EN62-2` | `EN116-1` (fault) | tile-level (not redrawn by any entry) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT178-4` | `mixed_within_strip` | 1 R6 / 5 R5 | `m4` | `r5:AT88-4_m4` | `EN62-2` | `EN116-1` (fault) | tile-level (not redrawn by any entry) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT178-4` | `mixed_within_strip` | 1 R6 / 5 R5 | `m5` | `r5:AT88-4_m5` | `EN62-2` | `EN116-1` (fault) | tile-level (not redrawn by any entry) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT179-2` | `mixed_within_strip` | 3 R6 / 3 R5 | `m1` | `r5:AT89-2_m1` | `EN35-3` | `EN100-2` (fault) | tile-level (not redrawn by any entry) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT179-2` | `mixed_within_strip` | 3 R6 / 3 R5 | `m2` | `r5:AT89-2_m2` | `EN35-3` | `EN100-2` (fault) | tile-level (not redrawn by any entry) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT179-2` | `mixed_within_strip` | 3 R6 / 3 R5 | `m6` | `r5:AT89-2_m6` | `EN35-3` | `EN100-2` (fault) | tile-level (not redrawn by any entry) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT179-3` | `mixed_within_strip` | 2 R6 / 4 R5 | `m1` | `r5:AT89-3_m1` | `EN41-3` | `EN104-1` (fault) | tile-level (not redrawn by any entry) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT179-3` | `mixed_within_strip` | 2 R6 / 4 R5 | `m2` | `r5:AT89-3_m2` | `EN41-3` | `EN104-1` (fault) | tile-level (not redrawn by any entry) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT179-3` | `mixed_within_strip` | 2 R6 / 4 R5 | `m3` | `r5:AT89-3_m3` | `EN41-3` | `EN104-1` (fault) | tile-level (not redrawn by any entry) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT179-3` | `mixed_within_strip` | 2 R6 / 4 R5 | `m6` | `r5:AT89-3_m6` | `EN41-3` | `EN104-1` (fault) | tile-level (not redrawn by any entry) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT180-2` | `wholly_r5_while_r6_body_exists` | 0 R6 / 3 R5 | `m1` | `r5:AT90-2_m1` | `EN92-2` | `EN144-1` (pass) | entry 1 (by code: AT90-2 m1,m2) | `exact_name_and_tier` / `explicit_r5_prefix` | CONFIRMED |
| `AT180-2` | `wholly_r5_while_r6_body_exists` | 0 R6 / 3 R5 | `m2` | `r5:AT90-2_m2` | `EN92-2` | `EN144-1` (pass) | entry 1 (by code: AT90-2 m1,m2) | `exact_name_and_tier` / `explicit_r5_prefix` | CONFIRMED |
| `AT180-2` | `wholly_r5_while_r6_body_exists` | 0 R6 / 3 R5 | `m3` | `r5:AT90-2_m3` | `EN92-2` | `EN144-1` (pass) | entry 1 (by code: AT90-2 m1,m2) | `exact_name_and_tier` / `explicit_r5_prefix` | CONFIRMED |
| `AT180-3` | `mixed_within_strip` | 2 R6 / 1 R5 | `m2` | `r5:AT90-3_m2` | `EN92-3` | `EN144-2` (fault) | entry 2 (by code: AT90-3 m1,m2) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT180-4` | `mixed_within_strip` | 1 R6 / 2 R5 | `m1` | `r5:AT90-4_m1` | `EN92-4` | `EN144-3` (fault) | entry 1 (by code: AT90-4 m1,m2) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT180-4` | `mixed_within_strip` | 1 R6 / 2 R5 | `m3` | `r5:AT90-4_m3` | `EN92-4` | `EN144-3` (fault) | entry 1 (by code: AT90-4 m1,m2) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT180-6` | `wholly_r5_while_r6_body_exists` | 0 R6 / 3 R5 | `m1` | `r5:AT90-6_m1` | `EN92-6` | `EN144-4` (pass) | entry 1 (by code: AT90-6 m1,m2) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT180-6` | `wholly_r5_while_r6_body_exists` | 0 R6 / 3 R5 | `m2` | `r5:AT90-6_m2` | `EN92-6` | `EN144-4` (pass) | entry 1 (by code: AT90-6 m1,m2) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT180-6` | `wholly_r5_while_r6_body_exists` | 0 R6 / 3 R5 | `m3` | `r5:AT90-6_m3` | `EN92-6` | `EN144-4` (pass) | entry 1 (by code: AT90-6 m1,m2) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT181-1` | `wholly_r5_while_r6_body_exists` | 0 R6 / 3 R5 | `m1` | `AT181-1_m1_c` | `EN93-1` | `EN145-1` (fault) | entry 1 (by code: AT91-1 m1,m2) | `exact_name_and_tier` / `by_code_over_r5_body` | CONFIRMED |
| `AT181-1` | `wholly_r5_while_r6_body_exists` | 0 R6 / 3 R5 | `m2` | `AT181-1_m2_c` | `EN93-1` | `EN145-1` (fault) | entry 1 (by code: AT91-1 m1,m2) | `exact_name_and_tier` / `by_code_over_r5_body` | CONFIRMED |
| `AT181-1` | `wholly_r5_while_r6_body_exists` | 0 R6 / 3 R5 | `m3` | `r5:AT91-1_m3` | `EN93-1` | `EN145-1` (fault) | entry 1 (by code: AT91-1 m1,m2) | `exact_name_and_tier` / `explicit_r5_prefix` | CONFIRMED |
| `AT181-2` | `wholly_r5_while_r6_body_exists` | 0 R6 / 3 R5 | `m1` | `r5:AT91-2_m1` | `EN93-2` | `EN145-2` (fault) | entry 1 (by code: AT91-2 m1,m2) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT181-2` | `wholly_r5_while_r6_body_exists` | 0 R6 / 3 R5 | `m2` | `r5:AT91-2_m2` | `EN93-2` | `EN145-2` (fault) | entry 1 (by code: AT91-2 m1,m2) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT181-2` | `wholly_r5_while_r6_body_exists` | 0 R6 / 3 R5 | `m3` | `r5:AT91-2_m3` | `EN93-2` | `EN145-2` (fault) | entry 1 (by code: AT91-2 m1,m2) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT181-3` | `wholly_r5_while_r6_body_exists` | 0 R6 / 3 R5 | `m1` | `r5:AT91-3_m1` | `EN93-3` | `EN145-3` (fault) | entry 1 (by code: AT91-3 m1,m2) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT181-3` | `wholly_r5_while_r6_body_exists` | 0 R6 / 3 R5 | `m2` | `r5:AT91-3_m2` | `EN93-3` | `EN145-3` (fault) | entry 1 (by code: AT91-3 m1,m2) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT181-3` | `wholly_r5_while_r6_body_exists` | 0 R6 / 3 R5 | `m3` | `r5:AT91-3_m3` | `EN93-3` | `EN145-3` (fault) | entry 1 (by code: AT91-3 m1,m2) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT181-4` | `mixed_within_strip` | 1 R6 / 2 R5 | `m1` | `r5:AT91-4_m1` | `EN93-4` | `EN145-4` (fault) | entry 1 (by code: AT91-4 m1,m2,m3) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT181-4` | `mixed_within_strip` | 1 R6 / 2 R5 | `m2` | `r5:AT91-4_m2` | `EN93-4` | `EN145-4` (fault) | entry 1 (by code: AT91-4 m1,m2,m3) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT181-5` | `wholly_r5_while_r6_body_exists` | 0 R6 / 3 R5 | `m1` | `r5:AT91-5_m1` | `EN93-5` | `EN145-5` (fault) | entry 1 (by code: AT91-5 m1,m2) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT181-5` | `wholly_r5_while_r6_body_exists` | 0 R6 / 3 R5 | `m2` | `r5:AT91-5_m2` | `EN93-5` | `EN145-5` (fault) | entry 1 (by code: AT91-5 m1,m2) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT181-5` | `wholly_r5_while_r6_body_exists` | 0 R6 / 3 R5 | `m3` | `r5:AT91-5_m3` | `EN93-5` | `EN145-5` (fault) | entry 1 (by code: AT91-5 m1,m2) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT181-6` | `wholly_r5_while_r6_body_exists` | 0 R6 / 3 R5 | `m1` | `r5:AT91-6_m1` | `EN93-6` | `EN145-6` (pass) | entry 1 (by code: AT91-6 m1,m2) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT181-6` | `wholly_r5_while_r6_body_exists` | 0 R6 / 3 R5 | `m2` | `r5:AT91-6_m2` | `EN93-6` | `EN145-6` (pass) | entry 1 (by code: AT91-6 m1,m2) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT181-6` | `wholly_r5_while_r6_body_exists` | 0 R6 / 3 R5 | `m3` | `r5:AT91-6_m3` | `EN93-6` | `EN145-6` (pass) | entry 1 (by code: AT91-6 m1,m2) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT182-1` | `wholly_r5_while_r6_body_exists` | 0 R6 / 3 R5 | `m1` | `r5:AT92-2_m1` | `EN94-2` | `EN146-2` (pass) | entry 1 (by code: AT92-2 m1,m2) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT182-1` | `wholly_r5_while_r6_body_exists` | 0 R6 / 3 R5 | `m2` | `r5:AT92-2_m2` | `EN94-2` | `EN146-2` (pass) | entry 1 (by code: AT92-2 m1,m2) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT182-1` | `wholly_r5_while_r6_body_exists` | 0 R6 / 3 R5 | `m3` | `r5:AT92-2_m3` | `EN94-2` | `EN146-2` (pass) | entry 1 (by code: AT92-2 m1,m2) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT182-2` | `wholly_r5_while_r6_body_exists` | 0 R6 / 3 R5 | `m1` | `AT182-2_m1_c` | `EN94-3` | `EN146-3` (fault) | entry 1 (draw again: AT92-3 m1,m2,m3) | `explicit_after` / `by_code_over_r5_body` | CONFIRMED |
| `AT182-2` | `wholly_r5_while_r6_body_exists` | 0 R6 / 3 R5 | `m2` | `AT182-2_m2_c` | `EN94-3` | `EN146-3` (fault) | entry 1 (draw again: AT92-3 m1,m2,m3) | `explicit_after` / `by_code_over_r5_body` | CONFIRMED |
| `AT182-2` | `wholly_r5_while_r6_body_exists` | 0 R6 / 3 R5 | `m3` | `AT182-2_m3_c` | `EN94-3` | `EN146-3` (fault) | entry 1 (draw again: AT92-3 m1,m2,m3) | `explicit_after` / `by_code_over_r5_body` | CONFIRMED |
| `AT182-3` | `mixed_within_strip` | 2 R6 / 1 R5 | `m3` | `r5:AT92-4_m3` | `EN94-4` | `EN146-4` (fault) | entry 2 (by code: AT92-4 m1,m2) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT99-4` | `mixed_within_strip` | 4 R6 / 12 R5 | `m1` | `r5:AT7-6_m1` | `EN43-3` | `EN105-1` (pass) | entry 1 (by code: AT7-6 m4,m5,m6,m7,m8,m9,m10,m11,m15,m16) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT99-4` | `mixed_within_strip` | 4 R6 / 12 R5 | `m2` | `r5:AT7-6_m2` | `EN43-3` | `EN105-1` (pass) | entry 1 (by code: AT7-6 m4,m5,m6,m7,m8,m9,m10,m11,m15,m16) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT99-4` | `mixed_within_strip` | 4 R6 / 12 R5 | `m3` | `r5:AT7-6_m3` | `EN43-3` | `EN105-1` (pass) | entry 1 (by code: AT7-6 m4,m5,m6,m7,m8,m9,m10,m11,m15,m16) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT99-4` | `mixed_within_strip` | 4 R6 / 12 R5 | `m4` | `r5:AT7-6_m4` | `EN43-3` | `EN105-1` (pass) | entry 1 (by code: AT7-6 m4,m5,m6,m7,m8,m9,m10,m11,m15,m16) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT99-4` | `mixed_within_strip` | 4 R6 / 12 R5 | `m6` | `r5:AT7-6_m6` | `EN43-3` | `EN105-1` (pass) | entry 1 (by code: AT7-6 m4,m5,m6,m7,m8,m9,m10,m11,m15,m16) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT99-4` | `mixed_within_strip` | 4 R6 / 12 R5 | `m8` | `r5:AT7-6_m8` | `EN43-3` | `EN105-1` (pass) | entry 1 (by code: AT7-6 m4,m5,m6,m7,m8,m9,m10,m11,m15,m16) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT99-4` | `mixed_within_strip` | 4 R6 / 12 R5 | `m9` | `r5:AT7-6_m9` | `EN43-3` | `EN105-1` (pass) | entry 1 (by code: AT7-6 m4,m5,m6,m7,m8,m9,m10,m11,m15,m16) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT99-4` | `mixed_within_strip` | 4 R6 / 12 R5 | `m10` | `r5:AT7-6_m10` | `EN43-3` | `EN105-1` (pass) | entry 1 (by code: AT7-6 m4,m5,m6,m7,m8,m9,m10,m11,m15,m16) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT99-4` | `mixed_within_strip` | 4 R6 / 12 R5 | `m12` | `r5:AT7-6_m12` | `EN43-3` | `EN105-1` (pass) | entry 1 (by code: AT7-6 m4,m5,m6,m7,m8,m9,m10,m11,m15,m16) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT99-4` | `mixed_within_strip` | 4 R6 / 12 R5 | `m14` | `r5:AT7-6_m14` | `EN43-3` | `EN105-1` (pass) | entry 1 (by code: AT7-6 m4,m5,m6,m7,m8,m9,m10,m11,m15,m16) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT99-4` | `mixed_within_strip` | 4 R6 / 12 R5 | `m15` | `r5:AT7-6_m15` | `EN43-3` | `EN105-1` (pass) | entry 1 (by code: AT7-6 m4,m5,m6,m7,m8,m9,m10,m11,m15,m16) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
| `AT99-4` | `mixed_within_strip` | 4 R6 / 12 R5 | `m16` | `r5:AT7-6_m16` | `EN43-3` | `EN105-1` (pass) | entry 1 (by code: AT7-6 m4,m5,m6,m7,m8,m9,m10,m11,m15,m16) | `explicit_after` / `explicit_r5_prefix` | CONFIRMED |
