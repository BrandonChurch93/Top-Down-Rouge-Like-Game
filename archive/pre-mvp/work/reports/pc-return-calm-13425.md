# PC100 Reduce Motion: keep the second hand on the HUD rack

At 960×540, keyboard only, the second hand now keeps the two rows of six slots and lights empty W3 through all 24 choice submissions. The Bell fades in place and appears once in W3 on the next combat HUD. The award was already correct; the defect was in presentation.

## Scope

Base 5af265d38b833e5d2cac055858ef5f028f544491, tree 4844de84da6260401046b7cdceb3a728ca3e950b. In src/app/hand-portico.ts:243 the Reduce Motion exclusion bypassed firstArcadePick only for the returning PC100 hand. Remove that exclusion and retain the existing keyboard, live geometry, touch, scale and binder checks. The same receiver proof now applies even when all cards are invisible (037:14). No change to flight logic, timing, state, grants, lessons, PC125 or PC150.

Bytes, SHA-256, Git blob:

- Portico before: 20643 a453baf9561f8174670e5bda744a64970905f3032ac14955dbc0905b2f82f8f8 efbc98740b551cdcb82e647cda7dc579ea9e7030
- Portico after (+3/−1): 20724 f65dd789e15ff39df4ed84b0c88c5b1763497c0752a3f48498affff1d9ecf332 a485e55fac46f486bc38e8cc90a9f3602cb15c80
- tests/app/pc-return-calm-13402.test.ts (+323, unchanged between runs): 18478 83d25404486962d61338127572e154e3e7bd27cfa69238e7b9d5c39184a51db4 60604ca461ef7f3ec38a3da01d7e4986141d405a

## Same witness before and after

The app takes normal settings keys to enable Reduce Motion, starts a fresh run, then takes Digit2 for Blight Curse and Digit1 for Thunder Bell. The corrected witness compares the gold stroke in rendered units (gold_w × layout.scale); the earlier design-unit comparison is not the baseline. All 68 H1 and 59 H2 hand submissions and both following HUDs were reached in each run.

| Hand | Entry G/T | Input opens | Down | Release G | Next HUD G/T | Award art (x,y; size) |
| --- | --- | --- | --- | --- | --- | --- |
| H1 | 555/555 | 575 | 581 | 595 | 596/556 | W2 Curse (52,66; 30×30) |
| H2 | 1371/1331 | 1391 | 1395 | 1402 | 1403/1332 | W3 Bell (91,66; 30×30) |

RED: one failed case, 17 mismatch groups, all H2. The single strip started at (246,141.5) throughout rise 0–23, rest 24–27, held 1–7 and choice 0–23. Prior gear left its HUD homes. Bell, Bulwark and Longbow each showed two New labels on rise 6–23 and choice 0–8; rest and held already had three total. The 36×36 gold outline was at (323.5,141.5) for all 24 choice steps.

GREEN: the rack starts at x=10 with 39 spacing, rows y=63 and 103.5. Prior gear stays seated. Each visible eligible face has one rim New and no inner duplicate. No card or art translation, scaling or flight was detected. The 1.5-wide outline surrounds empty (88,63; 36×36) on C0–23, including C9–23 with no face art. It disappears on the HUD. The simulation tick stays fixed through each hand; the gate and replay stay frozen through choice. Only one pick per release is recorded.

The logged H1 submissions and both HUD records match RED exactly. Both tips appear together on H1 through held, leave on choice and are credited in order FIRST_CARD then CARD_TOOLS by HUD1. Neither returns on H2. H2 clocks, phase indices, tips, pair flags and selected-art samples also match RED.

## Checks and limits

Pinned Node 20.20.2. Plan check passed (1 s); single-threaded TypeScript no-emit passed (48 s). Stock Vitest used one worker, no file parallelism or filesystem module cache, default/JSON/as-marked reporters. Each run used a separate temporary environment. No pending, todo or as-marked cases.

| Run | Exit | Passed/total | Seconds | Result JSON SHA-256 |
| --- | --- | --- | --- | --- |
| Corrected baseline | 1 | 0/1 | 13 | 5c80f33dcdee5e1ca503009349664ed094a25ed19084425d6eeefd2b4e222647 |
| Same single after repair | 0 | 1/1 | 13 | 86fd3aec995cdbeb442b9a3af34af0a5dcde963915d97a5f92a622457d1cd65b |
| Controls | 0 | 3/3 | 25 | 7e6ee08166035d7b8382ce2d29edc8c16d48fc36ee5fdf931006900aab4699aa |

Controls: pc-return-default-13327 (PC100 full motion), pc-return-choice-13318 and pc-return-labels-13242 (PC125). This is submitted renderer geometry and app state, not a browser pixel, occlusion, wall-clock or physical device check. No claim for other routes, touch, PC150, the full suite or a later combined tree.
