# strips_pilot_judge, round 6 report (Nov 29, Mountain Time)

## Decisions and why
- Strict check of AT1-1 to AT1-4 by tests A to E: 9 entries (entries.jsonl lines 1-8 cover the pilots). Class 3 drift: AT1-2 dust, already on the floor-over-limit list (README ruling, line 22), no entry.
- AT1-1: one Class 1 fault, m6 (S3) raises the cleaver again and reads as a second wind-up. Redraw 1. Times match the card; camera shift under 0.2 px; cone reach about -25% (inside a third), C passes.
- AT1-2: Class 2, lane 994 x 68 px (14.6:1) against 1.6 by 8 L (5:1); lay over by code. Chains flying back only in m5: UNKNOWN, not listed (not confirmed in the moment's own picture).
- AT1-3: Class 1, m5-m8 Thrall lunging poses read as a new Hook wind-up; redraw 4. Class 2, the harmless ring drifts about 0.3 L; lay over by code.
- AT1-4: strike shows one key for four phrases (add 3); lane +38% long, -41% wide (by code); m10-m12 facing flipped (edit 3, EN6-2 mirrored by code); m7 R2 repeats m2's wind-up silhouette (redraw 1). W1 pole upright rather than across the chest: not listed; the card's W1 phrase is about the pull, and the pole moves toward the chest by m2. Against: a strict reader could list it.
- V2 Keys line patched to name four strike keys (plan.patch, 1 hunk; LR210).
- Six families (LR213), picked from the joined round 5 strips and the round 5 README fault log:
- Charge: AT2-3 (only candidate). No fault seen at joined-strip size; pull clean moments and recheck before use.
- Standing cone with reverse: AT3-1 with AT18-4 (named as a pair). No logged fault. Possible C fault: AT18-4 m3 cone looks longer than m1-m2; UNKNOWN until measured on clean moments.
- Chained travel: AT8-4 over AT10-5. AT8-4 has 2 logged faults (m7 landing, m8 axis); AT10-5 has 4 (m6 twice, m7 teleport, m11). Fix first: m7 and m8 (redraw 2).
- Moving ring: AT10-2 (only candidate). Fix first: m4 foot planted (redraw 1).
- Follow-on at end: AT22-5 over AT22-4. One fault each in m3; AT22-5's is a mark origin (by code), AT22-4's is a body drift (redraw). Fix first: shard origin by code.
- Fake that turns real: AT28-5 over AT29-3 and AT29-4. AT29-3 has no card of its own (README line 28, LR53); AT29-4 has a floor drift (README line 1527) and shows no turn to real. Fix first: chevron by code, captions by code (P2 0.11 s, P3 0.22 s per the card).
- Preview: preview-spec.md. Floor, marks, crowd, timing by code; bodies cut from moments in up to four parts, else one piece; telegraph_practice_judge's ten items included.

## Measurements and how
- Lane bboxes (AT1-2 m4 994 x 68; AT1-4 m4 543 x 66): MEASURED by an HSV mask of the danger colour on clean 1100x619 moments (Task 1 pulls).
- Vane height about 247 px at 2.20 L, so about 112 px per L: MEASURED by body mask height on m4.
- Root ring drift about 40 px at contact scale, about 110 full px: MEASURED by ring centroid m5 against m6.
- Faults in AT8-4, AT10-2, AT22-5, AT28-5: STATED, references/drafts/round-5/README.md lines 973-975, 1016, 1414, 1510.
- AT28-5 caption times against the card: MEASURED by reading the joined strip against card.py AT28-5 (ENEMIES-behaviours.md #### Fae Glamour, Wind-up line).
- Crowd for the minute: STATED, BALANCE.md ### Budget per minute (alive_min 15 to 130 over 10 minutes) and ### On-screen caps (phone 150, event 220); waves stop in boss and lord fights (BALANCE.md line 362).

## Counts
- Entries 13: draw again 6, edit 1, by code 6. Pictures 15.
- Rulings 4. Gaps 4 (63 plan has it, 64 plan changed, 65 plan has it, 66 for the lead).

## Pages opened
- None in this task. No outside claim is made in these files; the Task 1 pages are not relied on here.

## Case against
- Family picks rest on the joined strips and the logged faults, not on a strict check of every clean moment; a fault not logged could change a pick. Against that: the logged faults were written from the moments' own pictures.
- One question for Brandon may be too broad to act on; but it is the one thing the preview exists to answer.
- Cutting painted moments into parts may make the motion look worse than the real build will.

## UNKNOWN
- Briar Snags lesson minute in LA2 (crowd 38 is a PROPOSAL).
- Helper counts in the AT1-2 and AT1-4 fights.
- Whether the round 5 bodies can be cut into clean parts at all.
- AT1-2 m5 chains and AT18-4 m3 cone length.

## Waits for his pick
- After the preview: the one question in preview-spec.md.
- Gap 66: a keep-gate arena floor, for the lead.
