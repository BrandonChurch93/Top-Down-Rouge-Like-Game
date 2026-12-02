# Stamp 23B of the layout library

Layout library builder. Live since Dec 2, 12:49 AM MT (clock read by `in23b.sh go`). Ordered by the lead, Dec 2,
12:24 AM MT: item B of P2C-193 (x), the head under a crest, is replaced. Nothing else rides with it.

## What is live

- `dk/widgets.py` 9537e3225eba1e5a1b035a44063fa649 (before: 9a971eee0a90fa2b747d5c5453254a2d, stamp 23).
- `dk/README.md` 5c7867027639513254d87411d68e3f7d, section "Stamp 23B" before "## 1.", foot dated.
- No other file moved. Stamp 23 is kept in `/tmp/dk_live_before_s23b/` (`bash in23b.sh back` puts it back).

## What changed (in `_head_plan`, read by `w.head` and `w.head_h`)

1. Switch `head2` is out, with `HEAD2_AIR` and `HEAD2_RULE`.
2. A panel's head under a crest (`ch and not P.sh`): the first line's capitals' top stands `HEAD_CREST_AIR` (0.75)
   of `S.pad_s`, times the Text size, under the crest's foot.
3. The rule's middle stands under the base line by the largest of 0.75 of `S.pad_s`, `HEAD_RULE` times the size,
   and `HEAD_RULE_CLEAR_PX` (6 device px) plus half of `S.pip`.
4. Heads on a plate: not touched (`HEAD_AIR` 0.25).

PROPOSAL (mine, for the lead to rule): point 3 is read for every panel head with a rule, with a crest or without.
MEASURED: no layout moved by a head without a crest alone.

## The count (MEASURED by me, no render, Dec 2, 12:33 to 12:49 AM MT)

Way: `kl6.py`, in the live tree, one process, `nice`. Each layout built with live stamp 23 and with the new
`_head_plan` and its two values taken from the scratch file whose bytes went live; the lint on both where a head's
plan differs. Modules as the writers had them at that time.

- 52 modules, 4,081 layouts. 1,447 move against stamp 23, in 29 modules.
- New stops 0. New MISS 0. New lint MISS 0.
- One stop of live stamp 23 is gone: `upgrades`, `single_selected`, computer, 125% ("the list is scrolled 1164 pt
  but can only scroll 1163.5").
- After the move, on live (12:49 to 12:52 AM MT): `buy_confirm`, `upgrades`, `land_view`, `remap_keys`, `pause` built again, 441 layouts, stops 0, MISS 0.

Heads under a crest, growth of the head's height against the head as stamp 22 placed it (switch `head2` off, all
else as live), least and most:

| Shape | 100% | 125% | 150% |
|---|---|---|---|
| Upright phone (pt) | 4 and 4 | 5.5 and 5.5 | 7 and 7 |
| Sideways phone (pt) | 4 and 4 | 5.5 and 5.5 | 7 and 7 |
| iPad (pt) | 4 and 5.5 | 5.5 and 7 | 7 and 8.5 |
| Computer (px) | 5.5 and 9.5 | 7.5 and 11.5 | 9.5 and 13.5 |

The most on the iPad and the computer is a head of three lines in `_example_parts` (`frame`). Heights are rounded
up to half a unit, so the computer's most reads 9.5 where the sum is 9.25.

Against stamp 23 every such head is lower: by 2.5 to 10 pt on the upright phone, 2.5 to 9.5 pt on the sideways
phone, 7.5 to 12.5 pt on the iPad, 7.5 to 16 px on the computer, at 100%.

## Not as it should be

- UNKNOWN: no picture was drawn of stamp 23B by me. The floor of point 3 is counted, not looked at.
- The faults of stamp 23 stand (`STAMP-23.md`): the offset limit of `Scroll.element()` and `lst.place()`, the
  `SAMPLE` word.
