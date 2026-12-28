# Smoke-Chain Bearer — B668, Y12279

The plain and stronger Bearer now ask for the existing silent moment at each eligible end of the hand censer's sweep. This is M10 event counting (kit/08-BUILD-ORDER.md:113), not audio production, playback or a claim about a finished painting.

## Authority and reversible choice

- game-plan/SOUND.md:1241 and game-plan/sound/cues.tsv:970 ask for the end of each swing during walking or rest. The 0.8 s is the one-shot asset length, not a movement period.
- game-plan/boss-cards/LA8-dawnreach-terrace.md:94–100,112–119: the separate hand pivot keeps swinging at rest, unlike the opening with censer set down, a haul or a snag. The strong form keeps that hand and adds a separate belt censer. Entry and attacks retain their own moments. The card says “to be drawn”; no authoritative hand oscillation period was found. The three rest keys (ENEMIES-bosses.md:229) describe the body, not extrema.
- Working PICK agreed for this trial: one side-to-side sweep per regular Walk stride, including while standing, starting centred at each new rest. ENEMIES-behaviours.md:624 gives near step, rise, far step, drop and Walk at eight keys/s; src/world/bodies/big/plan.ts:207–214 already borrows that gait for bosses. Use this rate for the pendulum, not displacement or the speed of retreat. Not a new plan value. A full oscillation takes two sweeps.
- src/sim/boss/bombardier-la8-swing.ts is pure. For a future hand layer use censerPhase(tick − act.since, stepHz), signed travel sin(π × sweeps), with the same possession and rest gates. Count each half-integer crossing on the first sim sample at or past it, without rendering or floating-point velocity tests. At 60 Hz these are rest ages 15, 45, 75, 105, …, not one event per rest. No swing at the centre. Retiming belongs here if the future painting establishes different landmarks; review the independent landmark controls at that time.

## Boundaries

References below are under src/sim/boss unless noted. ENEMIES-bosses.md:135,164,196 govern ordinary rest, Freeze (LR67) and Rise again (LR34). index.ts:5074–75 exposes the role phase origin as act.since. The optional internal Bombardier signature hook checks a live fight, same rest origin, no opening and a free hand on both sides of a step (bombardier.ts:1648–1693). Only LA8 implements it. The role's existing held return skips emission and advances the origin (role.ts:449); thaw resumes without catch-up. The walk in can extend past until without resetting from (bombardier.ts:1351,1471,1582). Neither a new rest nor a transition out pays for an endpoint.

The LA8 hook excludes both haul and pending snag before and after the signature tick (bombardier-la8.ts:359–369,412–457); returning the censer cannot itself trigger a rattle. Phase keeps tracking the rest while out; blocked crossings are discarded, never banked. A Rise again in a fight resets to the role's real rest and clears interrupted ground (index.ts:5605–23; bombardier.ts:1701–25). The next signature tick can clear residual haul bookkeeping. The new rest begins centred; no direct event on revive.

Only beats.ts:199 sayMoment emits, via the existing bossBeat body/moment pair (src/sim/contract/events.ts:262; src/data/sound-triggers.json:5444–46 and provenance/sound-triggers.json:4812; src/sound/signals.ts:377). No public contract, state field, RNG, attack, timing, pairing, art, asset or replay edit. The event stream intentionally changes. No replay hash equivalence, painted alignment or live sound was tested. The focused runs do not establish an exact return coincident with a reversal; the two-sided guard covers that case by construction.

## Evidence and order

Private uncommitted trial/phase2-12220, 26 Dec 2026 UTC. Y12258's prior RED on this tip reported zero across 26 complete plain rests. No baseline retry. Only its exact 4080-byte test reused. On this fix, before changing owed.json, that test counted plain 13 (1 moving, 12 still) twice identically and strong 12 (2 moving, 10 still). Raw equalled counted, none outside, LA1 Badger zero. Entry/lob controls 1/39 and 1/33. Only then removed the single LA8 B668 bossBeat line and empty group by hand. LA2 and LA7 unchanged.

Focused controls passed: fractional boundary, both 180 s displayed-clock comparisons, Freeze immediately before a moving turn, and Rise during a haul with four turns in two seconds. Plain/strong sampled 442/376 hauling rest ticks, 12/11 returns, 13/13 extended rest ticks and 14/12 excluded candidate turns. Adjacent unchanged owed rides independently accepted the smaller list. No test generator or write mode.

Check12220 TYPE then three separate STOCK calls, one attempt each, serial, isolated offline environments after npm ci. PLAN tools/plan-values.mjs --check 60 ms, stdout 336 B SHA256 450833f39f0d81eeb97d2b0d8df4896b84e8b7823134029d8960f256021b4725; TS 7.0.2 --noEmit --singleThreaded 35021 ms empty stdout. All exits 0, all stderr empty. Node 20.20.2, npm 10.8.2, Vitest 5.1.2 (expected engine warning at ci). Minimum observed before these runs 19416 MiB effective RAM, 82290 MiB disk.

    timeout -k 5 440 /usr/bin/nice -n 10 "$NODE" node_modules/.bin/vitest run "$@" --maxWorkers=1 --no-file-parallelism --fsModuleCache=false --reporter=default --reporter=json --outputFile.json="$STAGE/result.json" --reporter="$PWD/tools/lib/as-marked-reporter.mjs"

Selections, expected and actual ordinary counts, elapsed ms:

1. tests/sound/chainbearer-12258.test.ts 1, 3590.
2. tests/sim/boss/chainbearer-12279.test.ts 5 (3 + 2 forms), 2452.
3. tests/sim/boss/bombardier-la8.test.ts 43, tests/sim/boss/beats.test.ts 38, tests/sound/owed.test.ts 133 (120 middle rows + 12 + shared read registration), tests/sim/boss/bombardier.test.ts 75 (63 + 2 + 2 + 8 lands), 59472.

295 distinct native assertions in six files, no failures, skips, todo, marked or timeout. SHA256 receipts in selection order: stdout bytes/hash, JSON bytes/hash, byte-sorted relative filename space fullName LF hash.

    1717 56dfad8709e30d4ba5c3566051fa985862916f27cc1b31011160ff163c0bced2
    1015 eb756951363b7a3d8e3a8261c27052f8f92e95f3fd7dd21fe8091eafbdc1ca9b
    1 111ca63928c7220e89617a0e609c95642b7c760ffb2ac95f5300c40d7696fdcf
    1229 276e9c0a7ade7177aea8174dd1e569c862771efc69ec59521b9d640690770cc5
    2326 3da877e9fe87d684c8dd650ca4ac666352a33891cbb47b6f572887e6b1cc851e
    5 95aa997a6238649d1075dcf001b668aac629cbcbcc90daf402a298a0f72435ad
    17776 370e726c7cfaef62f2b2c149252199eaa2792ba5866f0801b87148ce40929f19
    150658 f134d7771a4cd13b7043d5a8d1fe691db90c41cce3438e0e59df13181d2e3132
    289 3e6570356b3f01dfa05e09e5e859e257ced370e3fc03667803cee1c047fdb67e
    prior-three 214 7478a3e97541be0170e4eb9288b91a4c348f3bf10964eb3437eef35a69af40af
    all 295 eaa0acf2bccd28ebf3a12a6bc523f65134f3b46bf35cfcbba51a8f4612f34753

## Pins and undo

Original T5768 selection 16548 files / 354449934 bytes, 48 final pins. Raw commit parent read directly. Dependency inventory 5481 files and seven bin links excluding ordinary Vite caches.

    HEAD cd6e04440bc58d2491eb27f455e8f776d8c7b3a1
    tree 4d60eadf19713c42bd697edec8952cfbd578b8e4
    parent 9fabcf3827dc873e3749671e74119d3d6425eb74
    Check12220 7cb9c41a0baafc0afd428609a300ba980cf70f75462f7488b54283bb85ff290f
    Tablet12220 7d82f5144b417df4e05632d7e09c91b264885464fb31fac2cb8880b2f05232b8
    T5768 0f19c797d6c09e2f70eb1e6c21650e66979585d2f0ef48fa54f22196721202b9
    node 6295488653f0d93b0a157841746fef7e72cc4328cfb60c4bbe0ca2668a836ffd
    lock b88af435931a0ee8758056a0f7cb3e5c627cab3d298ed520b4a43ab7a784bbc1
    hidden 8407bce7ca5898c12ca39c9fd3fdb74a37d9383052ab86ec809cd4f69ab2df0f
    deps e41019ff1e71553b2e0312fdf00bc0ec4d7442d66771670a5aeb38d0ce8cf647

Undo as a unit: reverse only the two insertions to existing modules and restore LA8's owed group from this tip. Omit the new helper, both new tests and this note; retaining the frozen test without the sender intentionally returns RED. No undo performed. Delta before this report: +241/−3. Result bytes and SHA256:

    src/sim/boss/bombardier-la8-swing.ts 1047 7efbdbdd94fd6d45c95573f82b2ae875fd5281a8f3486a744988a5af88f88934
    src/sim/boss/bombardier-la8.ts 26660 68084f7ef742cf4a2d88c41a8164a27f622e42674d39ffc15ad26b0554c8f8c2
    src/sim/boss/bombardier.ts 98616 1629e3703fcd86e436edafa6c154a48fa692a8d35a3a3b97669f0dc96699fdb1
    tests/sound/chainbearer-12258.test.ts 4080 5f4e3fd823eca2f9054936e44783faeee6c457017d19d48457469bbe16f5e54e
    tests/sim/boss/chainbearer-12279.test.ts 4563 4754d8d15c76da935b30187e031a76e2afe043233cc5791a4a0b4f3cccbd8846
    tests/sound/owed.json 633 611da2bfb6e841f63827c906e4f3805a20ea5f455062658b94684cfcf3a87e8a
