# Briar Snags: one warning per planted patch

On trial/phase2-12311 at 3c7a9568bc7a20104cc1e69294f0259397151f3c, one Giant Hook placement made two hazards. The slow patch warns; its site reservation prevents reuse but never goes live. The old real-loop test counted both circles, so was green for the wrong reason. See game-plan/boss-cards/LA2-blackwood-weald.md:190, ENEMIES-behaviours.md:523,539–542 and SOUND.md:697,1610.

Only sayRuleTells changes behavior. It skips the neutral, unmarked, one-shot, raw-zero, zero-radius circle with no live interval on the exact B114 key. This is the public shape of enemies/lands/shared.ts:restSite for this rule, not a general filter on harmless or unmarked tells. The boss never reads the enemies’ bag. If the maker changes this shape, the independent test checks its rest and of links. No hazard is spent, deleted or rewritten.

## Evidence

LA2.2, first Giant Briar Thrall, seed 1, computer, stationary with health restored each tick, 5,400 fought ticks. The first pair at tick 380 had the same owner and center: patch 2 live at 416, ending 536; site 3 expiring at 626. Before, the public tells and each SoundCounter cue (B114 and wildcard A055) alternated patch/site, 22 apiece. After, all three sequences are the patch row alone, 11 apiece.

- Patches: 2 9 21 32 46 54 64 74 88 96 106
- Paired sites retained and silent: 3 10 22 33 47 55 65 75 89 97 107

The strengthened oracle checks first-seen tick, end callback, patch shape, speed, times, distinct paired sites by of, and complete ordered events. All 11 placement state hashes and final 10b19e709957dee7 matched across the change; the full logged patch/site projection and hashes matched byte-for-byte (JSON plus LF SHA256 39e4d8e4161c97ac93c7554b21868f7ab7a11c668ad29294396af248417b6789). The separate batch test saw [1,2,3,4] instead of [1,3] before the change, [1,3] after. Other keyed and near-miss shapes still speak. This checks event counts, not audio or general replay equivalence.

## Verification

Fresh sparse T5768; Node 20.20.2, npm 10.8.2. The first scratch witness copy had reader line numbers; its checksum blocked execution. After authorization, raw bytes passed cmp, 99 lines, 4,633 bytes and SHA256 before the first invocation. No test retries. Original controls 7+1 passed. The frozen witness failed at line 95, the strengthened real oracle at 146 and the two-placement test at 48, all against unchanged production. The read guard and near-miss control passed.

PLAN 60 ms, 336 bytes SHA256 450833f39f0d81eeb97d2b0d8df4896b84e8b7823134029d8960f256021b4725; TYPE 34,624 ms both streams empty. Stock green: giant-rule-tell 7, strengthened real 1, briar-sites 2, frozen witness 2. Near: patch-word 4, host-rest 4, rule-met 19. Sound count 16, owed 133, enemies/briar-snags 22 and boss/beats 38 separately. The existing owed rides still miss B114; owed.json stays unchanged (3 lines). No trigger, audio, save, replay, world, RNG, budget or fixture changes.

Final 248 distinct passes in 11 files, not the full suite. No skipped, todo or as-marked cases. Combined sorted UTF-8 path, space, fullName, LF SHA256 a62fe750ac7c24f0827e3faa9c22e5ae31f30b5a944b6836042dfbadbbb21d74. Per invocation: name, exit, elapsed ms, passed, failed, membership SHA256, native JSON SHA256.

```
controls 0 4046 8 0 11ac0d937b464a38ea08debeaa67902b0fcd0deb6fb7767b615a39e7643ace60 5275269b12b2c79cfdae07f43f93aa8c27540ad093de5d4506a3472d1fe766f3
witness 1 3658 1 1 47fafb8732641deba0042391da7437f057caa1b5ba67d121f5d53b01dffaef22 b906b1a69ed92e95efb5821ce1dff8d24b13adb560df235bd944f633b4de4084
red 1 4085 1 2 5f067475ce4731067b3ddcc9d1a34a1952b6515d6f4c4f1e66c492c3bc00e882 1db4655e8b0d16cdd2655a0bedd3908c08d3494447e7c2820a01d18f00bf3b83
green 0 6243 12 0 81e175aafc5d1c2e9a8871cd09f9370ab1e0c82884d0753f4bf8ae8838fd85f2 d257bb184fd5b718db62bf8583c9f2f67de0975dc541f70d01e15eb492229638
near 0 12945 27 0 366cc98b6fffcf6d127f4408ea4c77381a232874df1d3928b8dffd2289ea7965 1b084b46b7c4f880c0ce2428a5092968c33fe62ca639565dc99aebe4d8cc6222
sound 0 62803 16 0 d0f3ecdd076982e7577f298155f454a3c0f18e073b7ac9e7366021f4ba77c796 7faa713e502f0544ad058e0a0cdc4735a59114d88d9620a0de6a0dc1d35b4444
owed 0 50091 133 0 1c393717a51e209bc8d1f0be403838d373375c14fc5bde39716b0c35ca600194 4051a6684b8a20469567a3bbbfb4810ed919cdbe075b23b189aeec01403a87cf
snags 0 1908 22 0 dbf578f01ba976d7b260aba342f430ee14c4264a587b2f8650a238f44097028f 14c8fcbf34dbc960216a661d62373de20fddbdfb8bbed4ea84af170a7398f086
beats 0 7350 38 0 53568ee28f1304f22cd552110a994e79db311957f2ed5dd941e5f8b02739fc33 52287d649be904a0a15364cf467ec409b9805784ba327ff6b86fdf3554dabc4a
```

## Reversal

Restore beats.ts and giant-rule-tell-real.test.ts from the trial and omit the two new tests and this note. Original then candidate rows: path, lines, bytes, SHA256, Git blob.

```
src/sim/boss/beats.ts 358 21232 feb5a1381b240ee52967b52637366ef9184efd6c9eb0043b2bb48dc691341965 f66621ce248f49f08294fb2d7f37ae1d063e6677
tests/sim/boss/giant-rule-tell-real.test.ts 125 6922 2959808a5849328e429193b8a5e980c35efa5c9b3c0fff188938bfe0c9c5f975 ff5daf9918d516576737f89259d7c7340df9eb1e
tests/sound/briar-snags-12308.test.ts 99 4633 da277bab22c1205b4274e8c7594045968134ed3cc26bb633a1e79e720f06b519 ef956561db7ef1c549633f01a664a3ddd13bba76
tests/sim/boss/giant-rule-tell-real.test.ts 152 8387 4edee483e170e7682d811a4deb2982bba03249cdfd1637b5b4bcf22958c6a2b4 3677e3ead79b2562ad7f3f63a79587e30987027d
tests/sim/boss/briar-sites-12313.test.ts 67 3316 86b4cd48fac3a69ab95f3e37531fd447d0c8fb7867ee0641ff8284c4c224319b 9b86fa0bfac9b7c68a9ce2eaac1f1e4e7afa2f50
src/sim/boss/beats.ts 363 21673 4251289a30ffe8678e5f9b6635909651a24379291c4dbc11bb8404225c52f4b0 ce67f35907cefdf292108e537d625d6d7d5c965a
```
