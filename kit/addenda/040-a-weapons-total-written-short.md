# Addendum 040: a weapon's total is written short from ten thousand up

Dec 6, 2026, 6:52 AM MT. Written by the lead (the Builder, the build chat: addendum 026, point 2 (g)).

One topic: how the results write a weapon's total damage. On Victory and on Defeat the list `Damage by weapon` holds, for each weapon, its name, its total and its damage a second. A long name beside a six-digit total does not fit its row: the name breaks out of the row, or the row grows and the list scrolls. This addendum writes a total of ten thousand or more in a short form of at most five characters, so that the name keeps its room. It lays the two lines of words the short form needs. It changes no rule of the game and no number of a ride: the total is counted whole, as before, and written short.

## The words

Two rows, new, in the form of `game-plan/GAME-PLAN-text.md`. The data builder lays the where-file's row for this heading in round T52 and his reader takes the two from this table, so that no letter of them is typed in code.

| Key | Text | Status | Room | Fills |
|---|---|---|---|---|
| `run.result.damage_total_k` | `{n}K` | PROPOSAL (the lead's ruling of Dec 6, 2026, 5:45 AM MT; addendum 040, rule 2) | 51/16/1 | A weapon's total in the results' list Damage by weapon, from 10,000 up to 999,999, in thousands. Longest: `{n}` `99.9`. The blank holds three figures and at most one full stop, written by rules 2 to 5 of addendum 040; no space stands between the figures and the letter. No full stop at the end |
| `run.result.damage_total_m` | `{n}M` | PROPOSAL (the lead's ruling of Dec 6, 2026, 5:45 AM MT; addendum 040, rule 3) | 51/16/1 | A weapon's total in the results' list Damage by weapon, from 1,000,000 up, in millions. Longest: `{n}` `99.9`. The blank holds three figures and at most one full stop, written by rules 3 to 5 of addendum 040; no space stands between the figures and the letter. No full stop at the end |

The Room is the narrowest box a total has in the results' layouts of the four windows at Text size 100%: 51 wide at a letter size of 16, one line, on both phones (READ by the lead in `src/ui/layouts/victory/` and `src/ui/layouts/defeat/` of round T51; the iPad's box is 69 at 22 and the computer's 106 at 34, the same shape). By the text file's own first gate (its section 1: characters a line = floor(0.95 x width / (size x k))) that room holds five characters of a form with no letter (`9,999`: k is 0.52) and four of a form with its letter (`99.9K`: the gate reads figures beside a capital letter as a string in capitals, and k is 0.66), in each of the four windows. So the five-character forms of rules 2 and 3 (`12.3K`, `1.23M`, `12.3M`) do not pass the first gate: MEASURED by the data builder with the plan's own reader of the model on Dec 6, 2026, 7:11 AM MT, before this addendum landed. The lead's first writing of this line used 0.52 for both and was wrong; the line was mended by the lead at 7:15 AM MT, before the landing. The gate is the first and not the last (the text file's line 30: the build measures real widths): the five-character forms are held by the second screens helper's test on real widths in the four windows at Text size 100%, red first, in the hand-in that builds the short form. If a real width fails in any window, the form does not shrink its letters in that window: a newer addendum drops the figure after the full stop in every window (`12K`, `1.2M`, `12M`: four characters at most, which the first gate holds) and reads rule 6 as four.

## The fact

- The second screens helper's table, mailed to the lead on Dec 6, 2026, at 5:41 AM MT (his report `2d520126`; every figure of it STATED, from scratch scripts of his, held by no test): by the plan's own model a weapon's largest total in a won level runs from 37,642 to 269,276, five and six digits and never seven. With the rows of the list as wide as they can be made, 8 of the 20 lists that scrolled still scroll: the longest names beside the largest figures. With a total written short from 10,000 up, all 8 close; the tightest by 8 pixels, on the iPad.
- The lead's ruling on that table, Dec 6, 2026, 5:45 AM MT: his form (c): in the results' damage list a weapon's total is written short from 10,000 up, three figures and a letter (12.3K, 152K, 1.23M), whole under 10,000, never more than five characters, the damage a second whole.
- His sheet of Dec 6, 2026, 6:46 AM MT (the rows that hold their own words, his `5261607b`; LOOKED AT by the lead, the iPad's and the computer's): on the computer the wider row puts `Cinder Hatchets` on one line and the list stands whole; on the iPad at Text size 100% the row grows instead, the list scrolls and a second name takes two lines. So the rows that hold their own words do not land alone: they land with this short form, in one hand-in (the lead's ruling of 6:52 AM MT on his question).

## The rules

1. Where. The total of a weapon in the list `Damage by weapon` of Victory and of Defeat, in every state and every window. Nothing else: the damage a second beside it stays whole under its own key (`run.result.damage_dps`), and gold, kills and every figure of the HUD keep the plan's forms.
2. Thousands. A total from 10,000 up to 999,999 is written in thousands under `run.result.damage_total_k`, with three figures: one figure after the full stop from 10,000 to 99,999 (`12.3K`), none from 100,000 up (`152K`).
3. Millions. A total from 1,000,000 up is written in millions under `run.result.damage_total_m`, with three figures: `1.23M`, `12.3M`, `123M`.
4. Under ten thousand a total is written whole, with the thousands comma, as today (`9,999`).
5. Cut, never rounded up. The figures past the third are dropped: 12,399 reads `12.3K`, 99,999 reads `99.9K`, 999,999 reads `999K`. A total never reads as more than it is, and no form grows a fourth figure. The sign before the last figures is a full stop.
6. Five characters at most, the letter counted. Every form of rules 2 to 4 holds that.
7. Each total by its own size. One list may hold `9,512` beside `12.3K`: a small total is not written short because a large one stands over it.
8. One right edge. The totals of a list end at one right edge, whole and short alike, and the damage a second at a second one (the lead's condition of Dec 6, 2026, 6:06 AM MT, on the rows that hold their own words; held by the second screens helper's test).
9. Counted whole. The ride's own sum, the stored rides, the judge's tables and every test of a total read the whole number. Only the binder of the results writes the short form.

## What is UNKNOWN

- Whether the short form closes every list that scrolls. The table says 8 of 8, STATED; the second screens helper's red test says it when it runs.
- Whether a total of 1,000,000,000 or more can be reached. By the plan's model no total reaches seven digits in a won level; an endless ride is not in the plan. Rule 3 holds to 999M and nothing is ruled past it.
- Whether a player wants the whole number somewhere. Nothing shows it once it is written short. Brandon's eye at play says it.
