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

## Second commit: the records again, with their cases

Project Planner, 2:00 AM MT, Wed Dec 2, 2026 (clock read). Asked by the cutter in KBA-REDRAW-57 (root's Mail 33); made by the compose tool builder in its scratch of release 6 (its mail of 1:49 AM MT).

What changed. The ten `.lay.json` records are written again by the scratch `lay.py` and hold three new keys: `made_from`, `cases` and `support`. The ten rasters are not touched. MEASURED by me: each new record's `lay.sha256` is the SHA-256 of the `.lay.webp` of the first commit (7c40ba59), ten of ten. New files: `FIELDS.md` (the cutter's fields piece by piece: what a record held, what is added now and under which key, what is the page's), `FILES.tsv` (17 files with bytes and SHA-256; MEASURED by me against the builder's folder before the one change below, 0 differ) and `layouts/` (the six layouts the cases are read from).

One change of mine to the builder's files: in `FIELDS.md` the cutter's words stood in quotation marks and stand in code marks now, 34 places, no other character changed. Its row in `FILES.tsv` carries the new SHA-256 (3284fb738ae38b8f6c155562b8002a92cc34876c446b127ab7df2f184b796149; the builder's own file had a79fcc1487d760b3a4da47723f5ca8de5db3685356d16efb20752a30045e5750).

Said first, STATED by the compose tool builder:

- The trigger lay of 46.5 by 29 pt at 2 px a pt has no case in view. Both of its draws in the scratch copy of `remap_keys` `controller_caps_ipad` lie below the list's window and are cut away whole. The first K record's line with that box is a key cap, not a trigger.
- The origin after rounding is worked out (each edge to the nearest whole device px, a half up), not read from a drawn picture. The key `rounding_is` says so in every case.
- The ten were laid from sizes, not from cases. The cases are the draws of that part at that size that building the named layout's page makes, with no browser. For the trigger cap, the floor and the slot the layouts under `layouts/` are scratch copies; no layout of a round draws the cap or the floor yet.
- `lay.py` changed again for these records (md5 b0bf27e425fc0aad9a032b437ec19665); no raster changed.

## What is not here yet

The lays beyond the ten (the two larger gold cards, the trigger prompt of `remap_keys/key_caps_ipad`, the floor on the sideways phone and in the twin bar) and every term of a run laid the third way: both wait until release 6 is live. The page's fields (the words' and slots' extents on the gold card, the ground under the slot, the frame over the floor, the order as painted) come from round 4's layouts.

## Added with the final push: the ten records made again, and the lays that count

Project Planner, 11:06 AM MT, Wed Dec 2, 2026 (clock read).

The section above this one is out of date in one point: release 6 went live, and the lays it names as waiting were made. What is here now:

- The ten records of this folder (`*.lay.json`) were made again by the compose tool builder and lie here in place of the first ten. The ten rasters (`*.lay.webp`) are the ones pushed before and are not touched. STATED by his `CHANGES-NOTE.md` in this folder, MEASURED by him against main at fd26dcc9: rasters with another RGBA SHA-256, 0 of 10; fields that differ, by top key, `cases` 32, `made_from` 14, `run` 40, `tool` 30, each a row of `FIELD-CHANGES.tsv`; 12 cases in the ten records, 6 with another near or far edge after rounding, each a row of `CHANGES.tsv`.
- Laid over this folder with them, 21 files in all: `CHANGES-NOTE.md`, `CHANGES.tsv`, `FIELD-CHANGES.tsv`, `FIELDS.md`, `FILES.tsv`, the ten records and six layouts under `layouts/`.
- The lays that count are in `../lays4/`, 30 files: eight lays, each with its record; for the two runs laid the third way (`bar.boss.track`, `bar.xp.track`) the grain, the row field and the run beside the lay; `POINTS-2-4.md`, `replay_way3.py`, `trigger-cap-sizes.json`, `FILES.tsv`; and four layouts under `layouts/`.
- The builder's own list of the 51 files he handed over, with the bytes and the SHA-256 of each, is `research/round7/lead/machine/tmp/compose_tool_builder/r6a/PUSH-LIST.tsv`. The list's own SHA-256 is a34308218cbacd245debb607fb970c6dc31d9177116906ed71df61f4405ad768 (MEASURED by Project Planner on his file at the time above; 51 rows under one header row).
- The records name release 6a's `lay.py` (md5 9af7567b502671e82ca07fb3445b0358). `../RELEASE-NOTE.md` says what 6a changes against release 6.

Not checked by Project Planner: the SHA-256 of each of the 51 files against the builder's list after the files were laid here. `FILES.tsv` in each of the two folders carries the same figures for whoever checks.
