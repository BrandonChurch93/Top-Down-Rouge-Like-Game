# First hand with Reduce Motion on a 1024×768 tablet

The opening now keeps both rows of gear and both lesson lines in place. Showing the tools line does not give the player early credit for the pair. This is evidence from submitted scenes, not a browser or hardware verdict.

## What failed

The test at `895b098c` on `b5246711` starts a touch ride at DPR 2, Text 100%, Reduce Motion on. The first level-up offers `knight_lance`, `blight_curse` and `relic_trolls_heart`, all new rank 1. The locked-touch control passed. The scene check failed: all 24 entrance submissions had zero gear slots and only the upper cue. At the last locked step the heading was at y≈301.55 and the first card at [48,627,632,570]. Both jumped at rest.

The tablet entrance guard excluded this reduced-motion layout. The fallback hid the strip and used a different layout from rest. At `9f793f88`, the guard in `src/app/hand-filigree.ts` admits the dense opening. In `src/ui/binders/g2/hand-tracery.ts`, the fixed 2× touch case reuses the measured layout, checks both lines before replacing the covered strip and measures the actual fully lit frame even when the rules guard has opened. The lower line uses the localized words without the credit key on the entrance copy only. Full motion and Text 125% keep their existing paths. No game data, ride logic, clock, awards or flight code changed.

## What the unchanged test measured after the fix

- E0–E23 and first idle rest: 12 HUD slots in two rows, the greatsword and its rank marks, and one line each for choosing a card and using the tools. The three card faces and badges are absent at E0–E5 and present from E6.
- The ride tick stayed at 621. Gate ticks at E0, E23 and rest were 621, 641 and 642. The submitted pair was false through E23 and true at first idle rest. Neither lesson entered the seen list in this interval.
- E23 and rest matched for heading, artwork, badges, drawn controls and hit boxes. In 2048×1536 pixels [x,y,width,height]: heading [787,102,474,88], first card [38,601,648,528], Skip [1220,1298.876,112,121].
- Pressing card 0 at E23 and lifting at rest made no choice, added no replay input and changed neither build nor charges. No card was awarded. This check stops before an intentional unlocked pick; it does not prove a later grant, return to combat, pixel appearance or physical timing.

## Checks and count correction

Plan values and full single-threaded TypeScript no-emit passed. Five stock Vitest runs on the fixed sources covered 29 files: **541 passed, one pre-existing TODO**, zero failures, skips, marked cases or timeouts. Each command exited 0 with empty stderr. The input manifest matched before and after (`7ff88c5e563cf7e5`, SHA-256 prefix).

| Group | Files | Passed | TODO | Result JSON SHA-256 prefix |
|---|---:|---:|---:|---|
| Unchanged opening test | 1 | 2 | 0 | 291581d37e8d745d |
| Tablet entry | 7 | 16 | 0 | 4048a039ed54db4c |
| Tablet quiet and guard cases | 8 | 41 | 0 | c2dfc8779bb22ee0 |
| Hand UI stages | 9 | 81 | 0 | 345c880ab309185b |
| Hand moment | 4 | 401 | 1 | ee85a0b73e0fa380 |

I predicted 355 hand-moment cases, not the measured 402. I counted five literal timing shapes but missed the settings case appended in `tests/app/hand-moment/lengths.ts:54`. It adds 42 player and five loop cases. The original JSON reconciles to parts 76, stage 40, player 256 and loop 30. No rerun or test edit was needed.

The one TODO remains in `tests/app/hand-moment/stage.test.ts:451`: “the words' own box of the built screen, read off the layouts of addendum 037 rule 8 in the four windows at Text 100 and 150: they do not exist yet (the cards' face waits for Brandon's letter)”.
