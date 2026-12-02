# Scratch lays of release 6: ten, for the cutter's adapter proofs

Project Planner, 1:04 AM MT, Wed Dec 2, 2026 (clock read). Pushed on root's working pick (Mail 32, 12:59 AM MT) and the cutter's answer (KBA-REDRAW-57, in root's Mail 33, 1:00 AM MT).

What these are: ten single lays of the four pieces of kit landing 18, made by the scratch of release 6 of the compose tool. Each is a lossless WebP (8 bits a channel, straight alpha; not a PNG) with its record beside it, a `.lay.json` of the same name. The two floor lays are stored without an alpha channel, every px opaque; read as RGBA they give the SHA-256 their records name. They are scratch. They prove a reader and count for nothing: the lays that count are made in round 4, when release 6 is live, and come with the second K record.

All figures in the table are MEASURED by me on the files as pushed: the SHA-256 of each file is the one its own record names in `lay.sha256`, and the SHA-256 of its px read as RGBA is the one in `lay.sha256_of_the_rgba_bytes`.

| File | Part | Size in pt | px per pt | Raster in px | Bytes | SHA-256 of the file | SHA-256 of the RGBA bytes |
|---|---|---|---|---|---|---|---|
| `panel.gold__306x103pt__k3.lay.webp` | `panel.gold` | 306 by 103 | 3 | 918 by 309 | 289,782 | f755f819e6fab02e632152d13dc3facc048d3c6ccc2a558475086dd275e15c2e | c61952618bc63b3485dbb68ef9ccadc64831e64566c8d69daa09a90ec33e68f4 |
| `panel.gold__323x121pt__k3.lay.webp` | `panel.gold` | 323 by 121 | 3 | 969 by 363 | 360,370 | 1c9f2c8e3744483514d527979438b55d0355340e0f365307893941ca11a1f436 | 2de0910fd114b34796ef36155454559e3c81eeb42e0a9788c1ed5116b5145949 |
| `panel.gold__343x340.5pt__k3.lay.webp` | `panel.gold` | 343 by 340.5 | 3 | 1029 by 1022 | 1,056,196 | ddabab09a7f12f3881a0021207cd1e5bff32abfe02f48db29069465ffa6ef6a1 | 8bc8de0e4013e91279b2a4936364cdf3d8024dc62989166f79e682e6c741cdba |
| `panel.gold__796x221.5pt__k1.lay.webp` | `panel.gold` | 796 by 221.5 | 1 | 796 by 222 | 167,758 | 42a8cc0cd671970ace1db02ba649154d0dbe6d47106dc3ac04c714a88d90fd0d | fc2a9c9af6fd6cb921029d4804e5b1d11ab6c597fd017d0b15a448c6f43864be |
| `cap.trigger.wide__46.5x29pt__k2.lay.webp` | `cap.trigger.wide` | 46.5 by 29 | 2 | 93 by 58 | 5,756 | f45c14145d76d9f69b599c5dca219e6aedaeeee3319ccd7cf253a9062e5743c7 | 47ea9b57cccdc7805f85e8e18639f76f5f24fc3115861734cf36d63bb86e8837 |
| `cap.trigger.wide__57x35.5pt__k1.lay.webp` | `cap.trigger.wide` | 57 by 35.5 | 1 | 57 by 36 | 2,476 | 23004da4c03aefde7f739203cb0cdfec72b2cdf49930ab902ee7e0a74b5b2022 | d815fc22edd448a4e1113251e209e9913e68ecbafc9dd0426db8d547e2edf159 |
| `bar.boss.dread.floor__157.5x16pt__k3.lay.webp` | `bar.boss.dread.floor` | 157.5 by 16 | 3 | 472 by 48 | 10,368 | 4522f785672def31a01121f625b011f76a946709108490328bbb049a95b95d31 | f426275e161a86dda866ca2294962068577733972b773b24bfef39e7f473fa96 |
| `bar.boss.dread.floor__526.5x38pt__k1.lay.webp` | `bar.boss.dread.floor` | 526.5 by 38 | 1 | 526 by 38 | 10,170 | af86d28d9cd099a19959cf4a7a5d03745355ec6f5d80db5c98ed7f59d0370e21 | 4af9f6b3b675d3b06dc49160d327b04c05402f0b6fdf79afa30d6b07f1ec9259 |
| `slot.hud.final__72x72pt__k1.lay.webp` | `slot.hud.final` | 72 by 72 | 1 | 72 by 72 | 4,502 | 279bc18701d539c92e798a60642e33180be219b0e2aefb364d3e5130ecaf6797 | 8e93483200a7d81711b6f151fbefd03fa66c5eac9668216d6b9eedb68986bc1f |
| `slot.hud.final__83.5x83.5pt__k3.lay.webp` | `slot.hud.final` | 83.5 by 83.5 | 3 | 250 by 250 | 49,640 | 30bb763594d5536f3c44c9e5f922d72ea980ac9272c89cfac55be5a191195f46 | ab74e291228173f3056f171d6ad46440b916f73ccded00e7598348066ee16ef7 |

## The sources

A record's `source.repo_path` is empty, because the scratch read each picture from a copy beside the tool. MEASURED by me: the SHA-256 in each record's `source.sha256` is the SHA-256 of the blob on main at 10fbe750 under this path:

- `panel.gold`: `references/drafts/round-7/kit/proofs/Rouge lite Game - Round 7 Kit Panel Gold Take C Card Cleaned Cut - 1283x861.png`, SHA-256 37c61a7a0c4bb4d0fd98398eb7d4920b2219d0176475980d2d6efa20a8ac03d5.
- `cap.trigger.wide`: `references/drafts/round-7/kit/proofs/Rouge lite Game - Round 7 Kit Trigger Cap With A Plain Run Take 1 Cut - 1405x462.png`, SHA-256 a401400f05c6ec3ed3abe833d1bf383a764991138be49b53b55ef8a41c47d74c.
- `bar.boss.dread.floor`: `references/drafts/round-7/kit/proofs/Rouge lite Game - Round 7 Kit Bar Boss Dread Floor Cut From The Track Floor - 1909x38.png`, SHA-256 f86a5b9fca1a400f9a90e6ef20887e5f9120aa82dcd6030de0b3832d4360e895.
- `slot.hud.final`: `references/drafts/round-7/kit/proofs/Rouge lite Game - Round 7 Kit Slot Hud Final Take 2 Gold Rim At Twice The Landed Size - 440x440.png`, SHA-256 c667f0a1b2da0b2a547ff2a8266de4a0d8b62bd767d38fbdf70fc0c2e6996d75.

## What is not here yet

Asked for by the cutter in KBA-REDRAW-57 and not in these ten records: the case each size is taken from (module, layout, element, Text size), the laid origin before and after rounding, and the spans that are clipped, translucent or without support. They follow in a second commit in this folder, with the lays he named beyond the ten.
