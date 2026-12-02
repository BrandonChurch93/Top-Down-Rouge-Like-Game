# CHECK11: the mend of P2C-193 (l)

By store_plan_checker for Project Planner. Written Dec 1, 2026, 11:49 PM MT (clock read). Asked by the lead's mail of 11:47 PM MT. One check by diff against `PACKS.md` `cf5c6d0e23d1901d2a13c8ec96a932ac` (my `snap15/`).

## The copies checked

| File | md5 | Lines |
|---|---|---|
| `PACKS.md` | `5c628cff1e9198c4ed8e6b2b1de2085b` | 449 |
| `STORES.md` | `4a6d4b0fc718841eac9776737d54979e` | 946, unchanged |
| `edits.json` | `9248fe0e99374089935228f1fce86ea6` | 27 edits, unchanged |

MEASURED by me (md5sum and wc on the writer's files at 11:48 PM MT; my copy is `snap16/`). `STORES.md` and `edits.json` are byte for byte the copies of CHECK10 (cmp).

## Result: PASS, with two notes

Ugly parts first.

1. Four places moved, not the three of the lead's mail. The fourth is a new test row in section 12, `packs_page_first_focus_is_the_frame` (new line 333). It tests the ruled first focus and adds no rule. The writer named it in his line. The lead's to keep or strike.
2. `STORES.md` line 3 still names the rulings up to P2C-189 only. It was not in the order, so it stands.

## What moved (MEASURED by diff: two lines changed, two in, none out)

| Place | Line | Against P2C-193 (l) |
|---|---|---|
| The head | 3 | Names P2C-192 of 6:26 PM MT and P2C-193 of 11:44 PM MT, one clause each. Both times are the rulings' own |
| The first focus | new 131, section 5 | With keys or a controller the first focus stands on the pack's frame, never on a price button, so that a press meant for the page before buys nothing. The ruling's words |
| The restore's answer | old 179, new 180, section 7 | `Could not restore. Try again.` on a row of its own over the button at 125% and 150%. The clause on 100% (the line beside the button stands) follows from the ruling's last sentence and from P2C-192 (g) (4). The bullet stands in section 7, not section 5 as the mail said; the writer said so |
| The test | new 333, section 12 | Note 1 |

- No page was quoted anew, so none was opened.
- The straight quotation marks count as before (26). No em dash, no exclamation mark, no forbidden word, no machine path in `PACKS.md`.
- `check_edits.py`: 27 edits over 11 files, exit 0.
