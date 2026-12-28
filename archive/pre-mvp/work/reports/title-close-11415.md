# Title close before the first clock screen

Closing a clock page after the first frame request but before Title could stand left game.ready pending. The page already stopped drawing. The repair releases the existing first-screen wait on disposal without reporting a screen as laid or fetching the rest of the kit.

## Contract and cause

Game.ready describes live startup (src/contracts/game.ts:57); it does not specify cancellation. The app exposes the game and waits for readiness (src/app/main.ts:60–73). The existing dead returns during initialization (src/app/game.ts:3735, 3781, 3810) and early-disposal tests establish fulfillment on orderly disposal, not a new error. This is the interpretation used here. Fulfillment after close is not permission to use a destroyed game.

On a cold clock page, missing bars block laying (game.ts:1517). The loop is scheduled and startup waits for firstStands or kit.ready (3813–3815). The real two-part loader with I/O waits for the rest (src/ui/paint.ts:630–632, 655–683); normally the first laying starts it and releases firstStands (game.ts:1015–1029). Destroy cancels the loop and a retained callback returns on dead. Neither a successful nor a failed late bar reply can lay the screen. The prior title-bars test supplied a resolved kit.ready, bypassing this wait.

The only production change is at game.ts:4009–4011, immediately after setting dead. It releases firstUp only for a two-part startup without a first laying. Promise continuations run after synchronous teardown. No new scheduling on a live page, no change to firstLaid, driven startup, resize handling, land, touch, settings or saved rides. This is not cancellation of outstanding I/O and does not address any other caller's work after readiness.

## Focused proof

Fresh trial/phase2-11349 at a3ee283bd1662ef77101db977fbd28f7bca0c8e7, tree a5055ed4dee407ac257a2aea5bda3d4364f47b7f. Stock serial Vitest 5.1.2, one worker, no file parallelism or filesystem module cache, default, JSON and as-marked reporters. Each name below is a .test.ts under tests/app/viewport.

- RED title-close-11415, exit 1, 6943 ms. Of five clock ready at first Title cases, late success and late failure failed only at line 155. Both atClose and afterBars were empty instead of one fulfillment each. Live Title, before stage and failed submission passed.
- GREEN identical title-close-11415, exit 0, 6936 ms, 5/5. Pending while live, fulfilled by close before bar delivery, still fulfilled after either reply and a retained frame. No extra submissions, queued frames, Title, rest or background bars. The live control submits Title before the kit is whole; early disposal fulfills and a failed first render rejects.
- Controls together, exit 0, 16381 ms, 21/21: turn-dispose-11294 (layout drain, kit wait, clock, failed submission); title-bars-11302 (pending, return, backoff, late failure, dispose, same family); turn-restart-11292 (tap, keys, turn again, cancel, no resize); first-fit-11227 (explicit window, follow page, inset only, unchanged, disposed, driven kit wait).
- No marked, pending, skipped, todo or timed-out cases. TYPE: tools/plan-values.mjs --check exit 0 in 52 ms, expected 336 bytes; TypeScript --noEmit --singleThreaded exit 0 in 29231 ms, both streams empty.

The test runs createAppGame, memory saves and kitOf, with a manual frame queue and promise drains. It gates eager server-side HUD availability, substitutes recording rendering with no texture demands, and keeps background pictures pending through the live assertion. Only live layout loading uses polling. This is not browser, physical-device, visual, network, build or full-suite verification.

## Integrity

T5768, Node 20.20.2 and npm 10.8.2. Index, raw commit, tree, runtime, locks and dependency contents matched after testing. Of 16485 selected tracked files only game.ts changed, +217 bytes, +3 lines. No existing test changed. In-memory tree with production and test only: 385f928d8b84d24ca12133ff0021e1edfcb92b8c. Final report pin and inclusive tree are external to avoid self-reference.

SHA256, in RED / GREEN / controls order:

- Native JSON: ea3843c3b467f39ff7bdd61ff956ecfbaafcfcb9faa2cde7a45bc11036c56673 / 823d7d1b7786589cd6be7fc2410a9c10bbf96ef9d77497d9ef2f1705a6bf47d1 / 80c01716717b0860453f7d66cff287439e83421275851386eb64c261f9b80d91.
- As-marked each: 318be916033f7e81fb2cfaced6c5a7604aedb7cb08b394c2706c82e5fa19d4b1.
- Stdout: 1feddf18254aa36222bb99ab0fdd520c19dc5d1309d78725a3fc004423248ec3 / e7b027124f9130f57aa2866a22314926c31c8c53031d241276595586b102cb57 / 4a1a067eb293baa1db2b3eb49fdcc198a22be931338ad25813df424c096ce84f.
- RED stderr 11e8cac2c86d5410377dd56ee26a6149bb37945cb74412f8e0e91cb3e0455569; all subsequent stderr empty. Plan stdout 450833f39f0d81eeb97d2b0d8df4896b84e8b7823134029d8960f256021b4725.
