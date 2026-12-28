# Cold Title: ask for the current window’s bars

Phase 2 · 11302 · base cc92963b210c35e3a17351b0b626ef07694c287d. This is a loading rule, not a look decision (052). No data set, stored ride, save, UI, listener, turn rule or time budget changed. No replay or full-suite claim.

## What happens on the clock

At startup, createAppGame fits and refreshes the page, installs onResize and starts the loop without draining pending. A menu resize updates core.setWindow immediately. On the next eligible paint, tendForms advances retry clocks and refresh calls layScreen. On a clock page outside a ride, after the world gate, barsStand must see the current layouts held before composing a screen. “Immediately” means that first eligible check, not new work inside the resize handler.

In src/ui/hud-top.ts, a built page checks heldLayout for the family and Text size. holdBars asks for ten boss bar layouts and hud_wave through loadLayoutPath. In src/ui/layouts.ts, fileOf shares a pending request by path and clears it on settlement. Different families have different paths. But game.ts:923–936 on the base shared one pending flag, failure count and delay across all families. An unanswered landscape request could keep the portrait request from even starting.

Pick: keep one record per family and Text size within the page. Only the current missing set can start work; the other clocks age once per picture without starting requests. Success removes just its own record. Failure applies the existing waitAfter to just its own count. A late answer does not lay a screen or reselect a window. Going back finds the original pending request or remaining delay. No cancellation or speculative warming. The first screen still releases the rest of the kit and the following picture asks for all bars. The driven and ride gates are unchanged.

## Player route and evidence

The stock Vitest host in tests/app/viewport/title-bars-11302.test.ts follows ride-last-bar. SSR supplies every bar eagerly, so the test controls the barsHeld/holdBars I/O boundary with per-page gates and loads real layouts on success. The 11-file counts check the fixture against the layout list, not network traffic. The window, graphics and asset host are simulated. Resize dispatch, clock loop, core selection, request scheduling, composition and the submitted enabled Ride control are exercised without a driven draw. No browser, physical timing, GPU or appearance claim.

- At default 100%, 1024×768 asks for iPad alone. With this still pending, 390×844 asks for upright phone on its first frame. No Title while both wait. Portrait can present first, with one enabled Ride and one kit handoff, before iPad answers.
- Returning before either answer reuses iPad. A portrait success alone cannot release it. Same-family changes keep a single request; 35 further pictures do not duplicate it.
- Failure on iPad does not delay portrait. Returning respects retry pictures 30 then 60. A late iPad failure cannot postpone portrait’s own retry at 30. Disposal followed by both answers gives no Title or new request.

## Receipts

Stock serial Vitest, Node 20.20.2, T5768. Same test SHA256 f1d4cff10ce4ed5da7686f454afe37e472020c16c1fcdf8394a513b309b73f07 in both runs. Only game.ts changed between them, SHA256 95c51f222ba546564fa44a8690ad1971843769151211463ae84ab8af25ae52f2 → d4a1d0f7f3539f1029b70102a06a5b5cadf0321edfcba14aec17329c185f9cd9.

- Before: exit 1, five failures at line 178 (only ipad requested instead of ipad then upright_phone), same-family control passed. Native JSON SHA256 9ba0d1ce64ccecce494f75989a4d35af3d2c94ebcf85df1713838fa44ffde41a.
- After: exit 0, 6/6 passed. Native JSON SHA256 05ae6aeed70b229cd13079beccb2ef7d65e3a60e07103a0f8d586dcc7ba8e9b5.
- Controls: exit 0, first-fit-11227 6, ride-last-bar 2, forms 16, world-warm 5. Native JSON SHA256 873693ba5a3bf540cbfb233c5e4588d4a54e6591fa64c158a10fdb6cda1c2805. My separate post-run count check expected five forms cases and flagged the difference. The two loops in forms.test.ts:60 and :187 register eleven more (four plus seven); all 29 names verified, no rerun.

No skips, todos, marked outcomes or timeouts. The two green runs had empty stderr. Base index, locks, runtime and dependencies checked before and after; only ordinary ignored test caches and the named changes.
