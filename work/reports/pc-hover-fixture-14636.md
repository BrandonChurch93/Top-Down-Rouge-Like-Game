# Y14636 · Controller-loss pointer fixtures

The five tracked files on agent/pc-hover-14542 at `9e6fff4df5247031aac6a42546fbf2602c241a3b` gave 44 failures and 56 passes. Every failure was `ReferenceError: previewMove is not defined` in the extracted listener. The repaired files at `7db46884654c4b270fd67ac309861089632c5f0d` passed the same 100 tests. No production change.

## Cause and scope

Each failing fixture evaluated the current onPointerMove but stopped a preceding game.ts slice at steerAll. The listener therefore called a function missing from its scope. In each of the four files, extend ground through previewMove (including underMouse and previewReady), and begin the sizeCanvas slice at fittedFor to include the real submitted picture state and helpers, including samePicture. The preview binding was already present. Only these two boundaries and a comment changed per file. No substitutes, synthetic failure, altered inputs, assertion changes, timing changes or retries.

| File under tests/app | Parent failed / total | Repair passed / total | Existing check retained |
| --- | ---: | ---: | --- |
| controller-lost-click-11901.test.ts | 4/4 | 4/4 | Bare field and Resume, both orders. Dismissal leaves tick unchanged, no bearing and zero steer; the later crossing supplies the only logged face input. |
| controller-lost-early-11843.test.ts | 2/2 | 2/2 | Both orders use travel after dismissal rather than earlier motion under loss. |
| controller-lost-free-mouse.test.ts | 31/31 | 31/31 | Free mouse, stationary echoes and density changes retain the dismissal point and no-input cases. |
| controller-lost-lift-11916.test.ts | 7/7 | 7/7 | The down/up returns to Pause, not through it. Crossing behind Pause still leaves Pause up; after Escape, the first reading is null until new travel. |
| thumb-wire.test.ts | 0/56 | 56/56 | Already green; untouched. |
| pc-hover-14542.test.ts | not run | 11/11 separately | Unchanged hand tests include pointercancel, zero cards, empty replay and rest before a fresh click. |

The four narrow rides have no painter and their mouse moves omit isPrimary. They run the real preview clear/return, not a positive submitted-hand preview. The separate hover group exercises hand behavior; this is not browser evidence or proof of a combined controller-loss and painted-hand transition. Static inspection only: controller-lost-scroll-place ends before the preview read and does not take the move listener; card-told evaluates a different expression. Neither showed this missing call target. Text boundaries can drift again if game.ts dependencies move.

## Reproduction and receipts

Linux x64, Node 20.20.2, npm 10.8.2, locked npm ci with scripts disabled (Vitest 5.1.2 emitted its engine warning). Use the first five table paths together on the parent, then on the repair, then only the last path on the repair. For each run use an empty output directory and the stock invocation below, substituting the paths for FILES and the directory for OUT.

```sh
timeout -k 5 440 /usr/bin/nice -n 10 node node_modules/.bin/vitest run $FILES \
  --maxWorkers=1 --no-file-parallelism --fsModuleCache=false \
  --reporter=default --reporter=json --outputFile.json="$OUT/result.json" \
  --reporter="$PWD/tools/lib/as-marked-reporter.mjs"
```

Native JSON SHA-256 (run-specific; times and paths vary):

- Parent, exit 1: `70f6a764ddebad42b1c828c0c01fcfd9d6b2bd78208c459661d3edeb9d57f60d`
- Repair, exit 0: `427bed55942227c4348267b02113a4c9dbdf9aca73d642ae7f96e968719e0d0d`
- Hover, exit 0: `6e51ba690ed52a2a61c997f1d63e7ae73dad0e7b8f9df6e2d6342d06a8d0b651`

No pending, todo or as-marked cases. The ordered title arrays by file matched exactly between parent and repair (sorted-key JSON SHA-256 `4c741ad9fb90e72caebbda0da365f5354fa1567f361140a5bf8a489393231607`). Both guards exited 0: `node tools/plan-values.mjs --check` (336 bytes, SHA-256 `450833f39f0d81eeb97d2b0d8df4896b84e8b7823134029d8960f256021b4725`) and `node node_modules/typescript/bin/tsc --noEmit --singleThreaded` (7.0.2, silent). The selected files and dependency inventory stayed fixed across runs except for the four intended test edits and Vitest cache.

## File identities

Git blob then SHA-256. The unchanged src/app/game.ts SHA-256 is `7d17471383e0d9d880dde755bb6a267863d8f5e2bdf1704457878ef0ece95b06`.

```text
controller-lost-click-11901.test.ts
  parent 6f6d8420a213e6e27dd1eafae374019369930b2c a894445d08981e95bc9669ee069a95cded816eaf66f2682323d725dc833ac431
  repair a0e7e165a38fde15f00108d26133de43269b9f21 b43747e1fdd996506a4eda036993a6ebe147d9ad6a729b6fffea54e2b18ebde1
controller-lost-early-11843.test.ts
  parent f1c1038dd012f8efddf692b385e2dbfbaa159630 e971c953e0e90da9d4bd420ae4c20786c70a606ae60e014a52c6a2615d02e988
  repair 3a115e175ca93135fc84c88b1ea8c8f8af7ac313 21481030392729ece33f4b1c050dedb338a05120ba78b22192c461f42fc4f516
controller-lost-free-mouse.test.ts
  parent 418d6039e29ff7960616cd17a28e9796b2c31b59 f4245e86256fe1f9db0c4899d2fba1d763099ee838589c7123c5a7bccc94bb94
  repair 3be17de6a1d657756c2086c9b41eda6a8b9d5901 b1bc0464f605a677196499b56c14e722c7f79223fd1f3ab78825300809591df4
controller-lost-lift-11916.test.ts
  parent 6665045e4b06941d85b474c8decb24f217bf7a2e 392221e0e56e32b790bce82ad668fe934c62b9b9a36bf8cb96340c43fc935342
  repair cca1d4b7e6f6962f09928e0746c7778d9e8e12de 83680d9f6e6b07e6416f30fa7a9a6f7fbb7186210d53e38ae94b4f031ca3c131
thumb-wire.test.ts
  parent ad2fd38433f5090bffcd0ce2f29198d037022900 3cf2f24ca2bbaa8396bd3c4ee143eb03bf4f6c47960a20e6d30b3099eb38963e
  repair unchanged
pc-hover-14542.test.ts
  parent 3745d423191230399e8d43f1ccd8eafb7b34461e c1efb50e552da82b0973861031ed6fa512aee31b65e40a7c6ecb427416cac1fc
  repair unchanged
```
