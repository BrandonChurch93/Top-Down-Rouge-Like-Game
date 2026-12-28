# Main lettering and the landscape wallet · O3360

Phase 2, Dec 22, 2026. On Y2248 (`060e35e883465b0211e45a831d3d13037ffd6c31`), the two wallet-room files returned 11 ordinary passes and two failures as marked. From five digits, the wallet met Main's lettering 144 times on the sideways phone and 48 times behind Resume and Abandon combined. The walks found no new collisions elsewhere.

## Decision

Follow [LR500 (3)](../../game-plan/rulings/LR500.md#L11): give up space in the wordmark, not the wallet or gear. The Main, Resume and Abandon binders share `walleted`. After the wallet grows left, on the sideways phone only, limit the visible same-row `menu.title.logo` box to the room before the pill less `rules.label_inset_pt` (8 pt). Keep its left edge, vertical centre and proportions, never enlarge it. The measured layouts leave positive room. This is a binder adjustment, not a new rule for the generic pill fitter or the upright header.

No change to the logo text, font settings, Title scene, kit, wallet sizing, data set or stored rides. No replay or art was generated. The two overlap assertions now run without expected-failure marks or exceptions. Only those two entries left the skips list.

## Focused evidence and limits

One stock Vitest invocation on the edited tree: `tests/ui/binders/{wallet-room,wallet-room-others,wallet-own-line,title,main-pack-notice}.test.ts` and `tests/tools/skips.test.ts`. Six files, 46 ordinary passes; no marks, failures, skips or todos.

- Main, Store and Upgrades: 10,682 wallet compositions in 1,526 files. No narrow gold, moved right edge or new collision. Abandon and Resume: 252 and 441 wallet compositions respectively, also clear.
- Main at zero and maximum gold: 54 wordmarks fitted and rebound without drift, 1,986 unchanged. At maximum gold six Abandon and twelve Resume underlays fitted. The checks cover the gap, proportions, left edge, centre height and unchanged type size.
- The generic own-line walk covered 18,382 wallets, including 324 upright pills taking their own line. Its banner check covered 648 cases with no faults.

These are layout and binder checks, not pixel or play proof. A rendered check of Main and the two underlays is still owed. The full-kit `tests/ui/paint-title.test.ts` needs originals outside this sparse checkout; it was not run or counted. No full suite, typecheck, browser or deployment here.
