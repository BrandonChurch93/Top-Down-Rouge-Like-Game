# Packet H scores: both seats side by side (never pooled)

Rouge lite Game. Scorer: knight_builder_b. Monday 30 November 2026. By kbb-R7-PacketH-SCORING.md as written, against KEY-PacketH.json. Each seat's own file holds every sighting. MEASURED unless marked.

| line | horse_builder_a | horse_builder_b |
|---|---|---|
| proved for steps | yes | yes |
| proved for folds | no | no |
| proved for Part 2 | yes | yes |
| made joins found tight (sure / unsure) | 2 of 64 (0 / 2) | 2 of 64 (1 / 1) |
| made joins near (tie) | 0 | 0 |
| way 1 folds found tight | 0 of 12 | 2 of 12 |
| way 3 joins found tight | 2 of 8 | 0 of 8 |
| cap edges named | 0 of 76 | 0 of 76 |
| on nothing: piece / no-join / planted | 9 / 1 / 0 | 0 / 0 / 0 |
| sightings within 30 px of a control middle | 1 | 0 |
| banner c102 / c164 found tight | 0 of 7 / 0 of 7 | 0 of 7 / 0 of 7 |
| Part 2: pieces read ends differ | 0 of 48 | 0 of 48 |
| Part 2: way 3 cards called not same | 0 of 4 | 0 of 4 |

## Reading

- Both seats are proved for steps: each found both planted steps (Card10 gold, Card63 iron) tight and sure, and called both not same in Part 2. So their misses on made joins (own-run middle fades, way 1 right cap joins and way 3 joins) read as join not seen, not UNKNOWN.
- Neither seat is proved for folds: neither found either planted fold (Card02, Card48), and both called them same. Their misses on way 1 folds are UNKNOWN. horse_builder_b's two fold hits (Card03 ribbon.red at 870, unsure; Card09 ribbon.red at 720, sure, both as mirror) still stand as found.
- Made joins: horse_builder_a found 2 of 64 (the way 3 joins on Card54 at 1355 and Card60 at 161, both unsure), and horse_builder_b found 2 of 64 (the two ribbon.red folds above). Neither found an own-run middle fade or a way 1 right cap join.
- Way 3 joins: horse_builder_a 2 of 8 (unsure), horse_builder_b 0 of 8. In Part 2, both seats called all four way 3 cards same.
- False sightings: horse_builder_a had 9 on nothing on pieces (all unsure, faint), and 1 on a no-join control: Card07 plate.stat at 780–830, inside 30 px of its middle (811). That is the line to set beside its own-run middle hits, of which it has none. horse_builder_b had none.
- The banner's two cuts: no join found on either cut by either seat. That is a tie, and it cannot decide between the cuts.
- Part 2: no piece read as ends differ for either seat. Every baseline was called same.

## Scoring notes

- horse_builder_a's form has 'none seen' rows with no place; they are not sightings. Its Card57 row 'same as the row above: the second break' is scored as a sudden change, the kind of the row it points to.
- horse_builder_a's Card30 range 700–1300 (repeat) is over 30 px wide. Tight, it is scored by its centre (1000): on nothing, 70 px from the fold at 930. Loose, it is a hit on that fold.
- Way 1 fold places come from the key's way1_fold_ruler_px field. Planted step and fold cards are named by the part (.step6, .fold).
- Known leak (from the sheet): some controls are longer or shorter than every use of their plate. Not adjusted.
