# Live input through a temporary turn · Y11210

Base: trial/phase2-11189 at bf9ca6bafb427ef5b99af9e746859e2687c1e4b1. This change is in the page listener only. Y11211 authored tests/app/viewport/turn-input-11211.test.ts; the reviewed copy is unchanged (9705 bytes, SHA256 f194ac5521a2f9b9aed8f1e09c7aee16dbe8270f94a2f1a45d16258a10ae63d1). No existing tests changed.

## Decisions and reversal

- LR515(h): the borrowed picture hides navigation, not the continuing ride's pointing stream. During a live ride only, retain the mouse sample and let the thumb wire move existing contacts (064). Unknown fingers do not land. Under a page or hand no move is passed through. Touch or pen landing still silences the pointer per 065 rule 4 even when refused as a press. No hit test, focus, new action, pick or Resume through the picture. Releases retire as before. Undo by reverting the two listener branches and coordinate sampling; that restores stale aim after a small turn.
- Sample against the logical window while the temporary backing stands. The original non-turn arithmetic remains intact. Move the lazy size closure and its initially null turn slot into the existing listener region so the controller-loss source slice includes them; both are initialized before first use and neither reads a window at initialization. Moving them back would break the slice.
- No threshold, family choice, rest duration (200 ms), gate, simulation logic, save, content, or data change. This also applies to continuing stored rides: no schema, migration or retroactive correction. Later live face/steer input and hence subsequent combat and recordings can differ; old recordings and stored bytes are not rewritten. No claim of a stored-ride round trip.

## Local stock evidence

Pinned Node 20.20.2; Vitest 5.1.2, one worker, no file parallelism or FS module cache. Native JSON SHA256 below. Each selection had identical pre/post inventories, no pending, todo or as-marked cases.

- First baseline: 144/163 passed (47,261 ms, exit 1), all 19 controller-lost-free-mouse cases failed from missing turning in the source slice. JSON d2b727f664bfedea6ece3d24758030299b9fafa65d7345a48ef9d42767057328.
- Untouched production with Y11211 alone: 2/6 passed (10,233 ms, exit 1). Mouse reversal, touch silence, thumb reversal with and without riding-thumb lift stayed right for three live ticks; held mouse release and aim release passed. JSON ab7106353f1428afe46d27c7c90c0d664b826d3b349d3c8b4fbf8db3a6d4034a.
- After: 169/169 passed (50,745 ms, exit 0, empty stderr). JSON 63617440a2e9369bebe56aa26cfd01e0aa869facf65d6b45396c6753f7d25511. Selection: turn-input-11211 (6), tablet-turn-invalidation-11180 (6), viewport/turn-11169 (3), pointer-voice (31), mouse-steer (4), second-thumb (35), second-thumb-tells (9), thumb-wire (56), controller-lost-free-mouse (19).

The clock fixture checks 1280→1200 and 1024→1000 at height 768, 12 frozen frames, same capture, disposal, three live ticks without more motion, and no additional replay event types beyond face/steer/view and one freeze/thaw pair. These are Node event, composition and rules checks with display and asset substitutes, not browser, GPU, physical device, visual, build, compiler, full-suite or warning-geometry proof.
