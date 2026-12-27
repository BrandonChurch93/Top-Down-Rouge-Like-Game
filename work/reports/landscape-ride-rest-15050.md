# Landscape first hand: steering through rest

An uninterrupted steering touch now keeps the three columns when the first hand comes to rest. The steering lift does not pick or spend. A fresh touch can choose after a live rest is shown.

## Reproduction

Base: trial/phase2-15031 at f39b2346ea0b09d5f7c1af1afac245ab46c588b4. Test-first commit 30d445e0088535baece1b1b5872ef9baf2b4e3ad, tree d62b35abec21c097b3656fd0cb603f16f1d9379f. Replaced the single expectation for a stacked rest in tests/app/landscape-ride-entry-15000.test.ts. Kept the previous entrance, interruption, early lift, pick, replay and save checks.

Both earned routes failed at the first rest (R0). The old route stopped admitting the rider at the end of the entrance, rejected mixed input, and latched the ordinary stack. At 2556 × 1179 physical pixels the three frame left edges went from 348, 984, 1620 to 177, 177, 177. Visible field slots went from 12 to zero and XP tracks from one to zero. Twelve other tests passed.

## Change and measurements

The native first touch deal at 852 × 393 points, 3× density, 100% text and zero insets retains the same contact object, not just a pointer number. The route builds the real rest through the existing landscape layout. Only this rider's three cards and four tools stay inert before composition and sealing. The existing passive render checks the picture and surface on both sides of submission. It grants no hit, keyboard bridge or lesson. A clean lift may prove the last paint; the next interactive rest must pass the unchanged single-input and visible-submission checks. No new timer, command interception, asset, copy, fixture or rules change.

| Reduce Motion | Earned tick | Input gate | Entrance poses | Fresh Lance pick in replay |
|---|---:|---:|---:|---:|
| Off | 429 | 449 | 48 | 453 |
| On | 456 | 476 | 24 | 480 |

On both routes the final entrance, R0 and R1 kept card centres 214, 426, 638 points and the same title, first cue and rack positions, with 12 slots and one XP track. The old touch moved over Lance; lifting it earned no choice, detail, charge change or early lesson. The next submitted rest showed seven active targets. A new primary, including a reused pointer number, picked one Knight Lance. Only the first-card lesson appeared in memory and the saved account.

The reduced-motion probes also covered lifting over Reroll, cancellation, second touch, pen, mouse followed by touch before repaint, rapid same-id re-entry and hidden surface at lift. These interruption paths cannot use a stale card position. An independent Digit1 still chooses on its own release and R rerolls once; the original touch release adds nothing. Interruption can return to ordinary geometry. No claim that a second contact inherits the centered presentation.

## Checks

Pinned Node 20.20.2. Plan check and full single-threaded no-emit TypeScript check passed on both red and fixed code. Fixed source/test tree before this report: 82201b5945a8c220479de700b7f9e6ec0160319e. The staged changes were checked against pinned lengths, hashes and modes; the remaining sparse index, working files, runtime and dependency inventories matched before and after.

Stock Vitest, one worker, no file parallelism, module cache off, default, JSON and as-marked reporters. No timed retries. Red: 1 file, 14 tests, only the two expected geometry assertions failed (22 s, exit 1). Fixed: 8 files, 47 passed (77 s, exit 0, empty stderr). No marked failures, skips, todo or timeouts.

- landscape-ride-entry-15000: 23; landscape-opening-14897: 4; landscape-density-14886: 3.
- hand-transept-route: 4; hand-transept-key: 3; sideways-thumbs-13700: 4.
- portrait-deal-14919: 4; tablet-calm-opening-14958: 2.
- Red JSON SHA256: 272461010aa6b9d66b52085a46b770fd9a334d89ca030f418c87c10f8c988d01.
- Fixed JSON SHA256: c5abb4c65935a5813c540e1727f638e5f7eb14829313af0124c9b1bc9be1fdbf.
- Both as-marked reports SHA256: 318be916033f7e81fb2cfaced6c5a7604aedb7cb08b394c2706c82e5fa19d4b1.

These measurements use the live app loop and submitted composition at the test renderer boundary. They are not browser pixels, physical-device testing, a full suite or stored-ride certification. The independent page and visual review are separate.
