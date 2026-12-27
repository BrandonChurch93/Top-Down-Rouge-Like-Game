# Rider flash proof: compare the same tick across rows

Scope: the two proof consumers, their shared reader and synthetic tests, based on a24ef7bc4cc7063faef8ec9789f8fd80a52e12a9. No capture, game, data, painter, offer, replay, approved reference or threshold changes. No historical proof was checked out. This is not a look judgment.

## Reproduction

The rider page computes pixels per L from the current camera in src/world/rider/dev/level.ts, then rounds the origin and dimensions of the requested box in cut(). The old reader required the scale, width and height at every tick to equal the first tick's, in addition to requiring agreement across rows. Even a camera change too small to move a pixel could therefore stop all six matched rows.

Test-first commit 8264b5beedb8f96b68882c35a1b9ecdf1ff96ffc: python3 -B tests/world/rider/test_flash_proof.py -v exited 1. Fourteen tests ran; three errors, all “NOT PROVEN, nothing written: wide on today cell 1: alignment”. Both consumers failed the constant-raster zoom example; the still reader also stopped on the changing-width example. These were synthetic PNGs in fresh disposable test directories, not captured game frames.

## Reader contract

- Compare all six rows to the first row at the same offset, not the first offset. Require matching step, tick, key, crop, exact scale and complete draw, including the rider position, pose, lance, gait and unlit controls. Keep the independent rounded-box check, PNG size and digest checks, consecutive ticks, playback, source, pulse, mask and colour checks. No tolerance or exception for the last frame.
- The paper slot fits the largest native extents. Each real-size image is pasted unchanged. The existing close view repeats each cut's own pixels at the requested integer factor, never fitting the cut to the slot. The record retains every cell's exact geometry and scale. Window-level cell and pxPerL are null when the corresponding summary is not constant.
- Equal-size adjacent pictures still require a nonzero exact RGB difference. Different dimensions already distinguish two adjacent pictures; pxFromStepBefore is null there, not a fabricated count from a truncated or padded comparison. Same-tick comparisons never admit unlike grids.
- A motion sum requires every participating native array to have the same shape. Otherwise the motion reader explicitly stops before averaging. No clipping, filling or resampling to make the mean possible. This is separate from the existing strict window-wide noise guard; the guard was not changed. A still pass cannot establish a motion pass.

## Verification and limits

The same command after repair passed 14 of 14 (exit 0, stdout empty, stderr 1529 bytes, SHA256 7dc37408f534a52570d4632ce28117a48dbbdfc5861c47353ffa8c7ef79f0390). The added checks include equal rounded extents at changing zoom, a synthetic 266 to 265 pixel final change, per-cell trace and summary metadata, the actual native rectangle on the in-memory sheet before JPEG, motion refusal on a mixed-size sum, and last-tick perturbations including a subpixel mismatch. No browser, motion assembly, stored sheet or visual approval. A separate protected capture is still required.

Setup: main 40919ba5005996b1f85b0218f126c685e028b74e was already an ancestor. The original sparse proof profile lacked two test inputs. An explicit object fetch failed before test execution. After intact-tree verification, one authorized sparse extension added only assets-src/rider/offers-in-motion.json and assets-src/mount-destrier/halt-gallop-halt.json from the pinned commit. CPython 3.12.16, Pillow 13.0.0, NumPy 2.5.5; pinned Node 20.20.2 plan-values --check passed. No dependency changes.
