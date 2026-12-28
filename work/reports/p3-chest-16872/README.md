# Sample still4 — upright Treasure

[Captured frame](still4.png) · [Beside UI13-3](comparison.png) · [Beside the upright composition](upright.png)

**Observed.** The replay is at `chest/chest_peak_three`: UI13-3 (three-item peak), not the final summary. The gold TREASURE seal, open chest and dark battlefield read clearly. The portrait layout uses the composed two-over-one cards, Skip and lower-right gold plate. Both Whetstone awards are legible (1→2, 2→3), then Greatsword (4→5).

The Greatsword card covers the lid’s top edge. The upright composition leaves a gap. The chest’s last broad gold row sits **184 px higher** in the capture (y 1979 vs 2163; within x 334–843, y 1700–2219, last row with ≥40 RGB pixels R>150, G>75, B<95). The HUD is much dimmer. The chest glows, but the sweeping coin spray and three bright radial trails of the landscape UI13-3 are not visible here.

**Uncertain.** One still cannot establish whether the overlap or muted burst persists, whether the ceremony moves well, or how much is finally credited. The plate reads +60 against the examples’ +150; the binder counts up during the show (`src/ui/binders/chest.ts:1692–1698`). Different rolled rewards are not evidence of an error. No approval judgment.

## Capture

Clean revision `1ac669f1e848b70f1469d8f3e23cd1042a5eeeaf`, `units.sample.views.still4`, LA1.1 seed 20261203. 1179×2556 phoneUpright, Chromium 156.0.8078.159, SwiftShader, interface on, Flashing on, diagnostics none. At 262.633 s × 60 steps/s: step 15758, world/wave 15230, state hash `3a6507e3cfb4c5fa`, 45 checkpoints met. No game or configuration edits.

After `npm run build`, used `npm run view -- --replay judged/la1-1-none-seed-20261203-phone-upright.json --second 262.633 --window phoneUpright --out out/work/p3-chest-16872`. Copied its PNG unchanged as still4.png. Used `npm run compare -- --frame work/reports/p3-chest-16872/still4.png` separately with `--key UI13-3` (approved artwork, 1672×941) and `--picture research/round7/compose/gallery/chest/chest_peak_three_upright_phone.webp` (placement under LR494, not a second approval).

SHA-256:

| File | Digest |
|---|---|
| Replay | `21451c05c0a3189549d82241ebf597bb05a875ba4deae761900f0d71dd1daf7c` |
| still4.png | `c3695087d8a65b75df863c55d9e0152b3ed73b57552b4b60bbac7534458dc7e8` |
| UI13-3 | `1b433ccb7fa6b44c08775bf19b1a4b318733e24bd2c52c9211cb3ee12166b022` |
| comparison.png | `5115851c214384c42e859c3a7ac22d430baadd61c5cd26da35b414ac930161f9` |
| Upright composition | `1641e7805ad250c1c5b513ce78dac54050f9932264a3356cc446d1635fc5b784` |
| upright.png | `0da5fcf63626eb44fc241f4506d9d1cc21240b42d8a567159b586969ea5e41fe` |
