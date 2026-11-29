# Enemy consistency: final recheck

MEASURED against the live Round 5 files, Nov 28, 2026 MT. Eight of the nine previously open findings are now fixed, leaving 36 of 37 historical findings closed. Final counts for this pass: 1 BLOCKS, 1 MISLEADS and 0 SMALL open. LR48's per-caller anti-stall check remains unproved even though Balance now accurately labels the gap. The Bestiary join has 176 unique body IDs and no spelling mismatch.

## Outstanding findings

| Severity | Where | Finding | What closes it | Evidence |
|---|---|---|---|---|
| BLOCKS | `game-plan/BALANCE.md:632 to 669` | Previous finding 2, LR48. The caps give 24 health/min combined. A single pooled 28 damage/min for all five boss caller categories is not a per-caller comparison. The three lord rows have separate land-level rates. This is a verification blocker for the anti-stall claim, not a missing healing implementation. | Measure or model each caller under an explicit rider and stalling fixture and compare expected damage to that caller's sustainable helper healing. Otherwise carry UNKNOWN into the build acceptance tests. | MEASURED caps, fixture and owner disclaimer; actual per-caller result UNKNOWN. |
| MISLEADS | `game-plan/ENEMIES-bosses.md:145,248`; `game-plan/boss-cards/LA1-borderland-keep.md:11` | LR79 key count and final hold now match. The owner says a boss's first fight in a run, not a second encounter, and LA2 to LA8 now agree. Boss B1 and the LA1 header still say first loop of a run, which can be read as only the run's first boss loop. | Sync those two lines to the owner and explicitly keep the flag on revive or a stronger form if they use the same body identity. | MEASURED wording, not a conflict about the animation. |

## Additional fixes verified during this pass

- **LR64, rest precision**: The bosses owner now states the exact equation, gives canonical values to three decimals, and labels shorter rest figures as rounded displays. This agrees with Balance and the model; LA4 and LA7 also use the exact values. The Mammoth's crew window is a separate beat, not a rest override.
- **LR71, pillar clipping**: Judicator's tell and strike now clip only to eligible boundary walls, never to field pillars. The elite owner also removed similar clipping in six other cards and added the shared body-only rule. Verified the revised text; no gameplay test performed.
- **LR80, push ownership**: Weapons now directs all push and pull on Heavy regulars and larger bodies to the class-and-pose table, with no blanket half push; the Maw calls the same table. Root is stated separately. The named elite shared rules now spell out the Root and Freeze behavior.
- **LR81, status cross-references**: Balance removed its competing old values. The weapons file no longer refers to the retired `elite_cc_share` name or the stale 1.5 s root dispute; it points to the status owner and cites 0.80 s as the base before rank overrides.

## Nine carried findings

| Previous ID | Result | What changed or remains |
|---|---|---|
| 2 | BLOCKS | Caps and the pooled comparator are candidly reported. No per-caller result for Bombardier, Skylord, Warlord, Runner or Giant Swarmer. |
| 9 | Fixed | LR79 resolves base vs extended clip. The shared book and all eight cards now hold the last wound-up pose, keep small motion and add no key for the extension. LA2/3 specify that any optional staging keys belong to the base tell. The distinct activation wording is a new finding above. |
| 12 | Fixed | LA6 Marshal's Empty the Banner lures living guards outside his aura, unlike the Sand-Khan's kill inside the fork. Same name and rider action in boss register and land card. |
| 25 | Fixed | Ogre uses Wrong Foot; Sentinel uses Crossed Graft; Mortarman uses Ice-Spike Box-In; LA6 Ruin uses Slag-Fused Groove rather than baiting its own shot off a prop. The boss register and cards agree on these separate player inputs. |
| 26 | Fixed | Balance names the Giant Pack Flanker's G2 as Hit, puts giants in the shared boss payout, and marks flat 60 XP as a model-only stand-in. |
| 34 | Fixed | Behaviour owner, roster, Huntsman, Giant Gloam Hound and Hob-King's named hounds all use the live LR55 sweep: a separate 0.22 s real-body step, pop from rider crossing or a weapon hit, full real warning from the valid locked origin, one use per life. Boss-only decoys are separate. |
| 35 | Fixed | Balance's text and registry now use the carried build's damage D; the carried mutation stage shares scale together at the cap. |
| 36 | Fixed | LA8 explicitly names the Seraph of the Choir's Resonant Chime-Staff and 240-degree Bell-Arc; the Judicator owns the four-way cross. |
| 37 | Fixed | Great Roc's Buck the Downdraft, Ruin's Slag-Fused Groove, Marshal's Empty the Banner and Hob-King's Pin the Shadow match the landed name and action in the 48-signature register. The 24 giants have no signature slot. |

## Ruling and name checks

| Ruling | Result | Evidence |
|---|---|---|
| LR64, rests | Pass | One shared progression: 0.800, 0.764, 0.729, 0.693, 0.657, 0.621, 0.586, 0.550 s. The owner, mirror and model agree. No independent land acceleration or shortened tell found. |
| LR65, catalogue names | Pass | 80 regulars, 16 named elites, 24 giants, 48 bosses and 8 lords, 22 per land. Roster numbers and elite numbers join; 48 boss table spellings and 8 lord title spellings match; 72 boss/giant card headings join exactly. All 176 IDs unique, scoped to the right land and body. The 72 boss/giant lore IDs also occur in the text file. No extra IDs for stronger, tougher, veteran or phase pictures. |
| LR70, elite rim | Pass | Thin steady gold rim with a dark outer line and matching gold edge arrow in the shared rules. No bone-amber token in the scoped enemy files and cards. Bone-white veteran trim is a separate layer, not the rim. |
| LR71, fields and pillars | Pass after fixes | Behaviours and Feel agree on the edgeless Open Field, authored Courtyard and Bridge walls, body-only field pillars persisting under rings, fliers passing over, Breaker Wall Stun and NPC-only Plunderer gates. Boss owner points to Feel for dimensions; cards that mention pillars use the shared safe-route check. |
| LR74, giants | Pass | Three true giants per land, with inherited move plus the appropriate shared G1 to G4 attack and the parent land rule where carried; no giant signature field in any of the 24 bodies. Giant Dune Scorpion is the named LA4 Breaker boss; Frost Giant Jarl is a named elite. The word Giant does not determine class or create another ID. |
| LR78, chain returns | Pass in plan and model fixture | Boss D14 links to the weapons file. Nearest unhit first, then drawn/audible returns with one total share per target per cast, divided evenly; a repeated stone pass counts. No live `boss_chain_rehit_share` definition. D14's 4% kill-proc and 5 crowd-count stand. Ran `check_weapons.py`: the four chain/bounce families are inside tolerance in that fixture; weapons owner explicitly calls out first-hit sensitivity, so this does not verify realized aim coverage. |
| LR79, pose allocation | Pass; activation language noted above | Base tell determines LR39 keys. The +0.20 s remains at the final wound-up pose with small motion and zero extra keys. The lords' first Phase I extension follows the same animation rule. |
| LR80, control | Pass after fixes | Full regular and half elite root, independent of pose; travel stops, tell continues; mid-travel strike clears the unreached mark and goes to recovery. Freeze pauses regular/elite body, clocks and existing mark fill until thaw; detached shots fly on. Giants, bosses and lords follow the separate LR67 hard-bodies clause. |
| LR81, status owner | Pass in enemy/status slice | Section 11 of Balance no longer publishes duplicate status values. The owner has Bleed 3 stacks, Chill 2.5 s and 0.12 per stack, Freeze 0.75 s and 4.0 s immunity, Shock 0.12 and 2.0 s, Smite 0.12, Rot 0.08 and 3.0 s, root 0.80 s. `w_snares_root_s` is the rank row. This was not a project-wide setting-name audit. |

## Verification and limits

- **Independent joins**: Matched canonical headings, chained role rows and numbered roster/elite references, checked stable ID slugs with the generator's documented apostrophe handling, counted IDs by land and kind, and scanned each giant card block for a local signature. Running `python3 game-plan/model/check_catalogue.py` without update flags independently verified the generated table and returned zero name candidates across its 36-file scan.
- **Text checks**: Ran the style and quote scripts over all five enemy books, eight body files and Balance. No style flags or unsupported extracted quotations in that snapshot. No edits made in `game-plan/` or in the base project.
- **UNKNOWN**: Actual per-caller stalling damage, chain first-hit rates, reachability with live pillar collisions, and phone-scale rim and mark readability. The recheck concerns the written design and models; it is not a playtest.
