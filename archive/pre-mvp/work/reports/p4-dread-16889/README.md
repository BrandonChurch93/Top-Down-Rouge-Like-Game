# LA1 stronger encounters — source handoff

Decision: promote the existing doubled bow, great barrel and three-tier standard with their edges, keeping the old whole-part ordering and plain fallback. Correct the toppled pole's anchor and carry the stronger picture through to the separate banner after planting; no new drawing, gameplay, global data or stored ride edits.

The card lines are game-plan/boss-cards/LA1-borderland-keep.md:70,99,153 (EN9-2, EN9-3 and EN10-2). All derivatives already existed. The scene already reads BossFight.stronger and the painters already select the keys when held. The missing step was moving four further.json lists into part.json, keeping the makers reproducible and retiring those four pack exemptions. Working evidence, not approval.

## Evidence

- From 1ac669f1 fast-forwarded through 296bbb27 to 37a1e829. On 296bbb27 the new dread-encounters test failed all three stronger fights: LA1.6 drew bow-1; LA1.7 and LA1.9 drew entry-1. It passed after registration, requiring dreadbow and dreadentry respectively, with the plain fights as controls. It starts the stock sim one wave tick before each scheduled fight and records the SceneModel item's actual painter submissions using the source PNG frame book. Not a browser capture or a full playthrough.
- The toppled dreadlie-1 key began at x=991, but its foot was x=700. The new anchor test failed there. The source pole cap at columns 1176–1189 gives a stance of 8.7 at the existing factor. Foot x=1000 keeps the same box (round(1000−8.67)=991); the edge follows it. Only this standard's tops row changed. The game still scales the shorter toppled drawing to the planted height. No PNG changed.
- On pack-input head 05c57806 the separate LA1.9 planted standard still drew stand-1 and edge-stand-1. It has its own enemy id, not the boss id. Remember its id in the existing living-body pass and apply the same check to the drawn box. The scheduled plain and stronger fights now receive stand and dreadstand respectively, with the box painter seeing the same picture. The four encounter cases plus the level picture suite passed 12/12 and targeted strict TypeScript passed. This follow-up changes no pack inputs.
- Targeted strict TypeScript passed. The four encounter and stronger test files passed 32 tests. After the anchor correction the five files dread-encounters, quarrelmaster, standard, badger and warchief passed 95/98 against the old pack. Only the three explicit pack-presence checks failed as expected, missing 8, 28 and 18 keys including edges. The generic packed test also requires the doubled bow on the joined trial. Do not land the source head without the LA1 pack.
- Limitations: the Badger's ordinary movement still shows the existing keg frame between special poses. No claim of a new full-cycle painting, ordinary-device check, replay verification or a measured memory peak.

## Isolated trial cost

The 80 promoted PNGs are already tracked. All 80 decoded RGBA buffers are distinct within their respective parts and none match their own part's plain frames. Each group owns its own sheets in public/assets/la1/pack.json. Source bytes are not WebP bytes or hold.

| Group | Frames added | Existing promoted PNG bytes | Before WebP bytes | Before hold bytes |
|---|---:|---:|---:|---:|
| Brigand Quarrelmaster | 26 | 3,556,098 | 913,288 | 4,325,376 |
| Powder-Badger | 28 | 5,209,563 | 1,911,172 | 9,093,504 |
| Skull-Banner Warchief | 18 | 6,575,297 | 2,169,728 | 10,645,248 |
| Warchief standard | 8 | 1,156,099 | 130,796 | 692,736 |
| Total | 80 | 16,497,057 | 5,124,984 | 24,756,864 |

Stock pipeline/art/pack.mjs buildAll on 05c57806, in memory, one group at a time: sparse assets-src with the four parts and only referenced originals, passing the other three part names via passed. Python 3.12.16, Pillow 13.0.0, libwebp 1.6.0. No faults or warnings. Before: main 37a1e829 public/assets/la1/pack.json groups, each group's sheets summed for bytes. Hold is width × height × 4, not a measured device peak.

| Group | Cut sheets | After WebP bytes | After hold bytes | Added WebP | Added hold |
|---|---|---:|---:|---:|---:|
| Brigand Quarrelmaster | 1480×1132 | 1,377,312 | 6,701,440 | 464,024 | 2,376,064 |
| Powder-Badger | 1720×1780 | 2,645,446 | 12,246,400 | 734,274 | 3,152,896 |
| Skull-Banner Warchief | 1968×1960 and 308×236 | 3,052,978 | 15,719,872 | 883,250 | 5,074,624 |
| Warchief standard | 296×1416 | 303,552 | 1,676,544 | 172,756 | 983,808 |
| Total | 5 | 7,379,288 | 36,344,256 | 2,254,304 | 11,587,392 |

Joined trial assembly and rendered evidence belong to Y16890. No public sheets or LEVELS/STAGES generated on this source-only host.
