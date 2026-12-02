# Dusk Knight: the eight lords

Project Planner's recommendation, Nov 28, 2026, Mountain Time. Except for HIS quotes and lines marked STATED, MEASURED or UNKNOWN, everything below is PROPOSAL. No attack or new look is an art approval. This is a fight and paint brief, not a balance sheet.

The studied precedents and reasons are in [Decision records](#decision-records). D01 to D24 apply to the common rules, and each attack has a record under its own ID. The attack values are proposed starting settings, not measurements from other games.

- HIS, STATED, about 5:20 PM MT, Nov 28, 2026: "we have yet to find what all the enemy attacks are going to look like" and "especially the animation side on what their attacks are gonna look like that way we can go ahead and have all those defined and our agent isn't just guessing".
- HIS, STATED, about 6:13 PM MT, Nov 27, 2026: "some levels you just can't beat, but you're still making progress even though you die". HIS, STATED, about 6:23 PM MT the same day, after the proposal that each lord be the wall: "I agree with your recommendations. Sounds great".
- HIS, STATED, about 4:43 PM MT, Nov 27, 2026: "The game can't feel super easy but it also can't feel like brutally hard." HIS, STATED, about 12:50 PM MT, Nov 28, 2026: "All the enemies look really good, as well as the land areas".
- HIS, STATED, about 5:42 PM MT, Nov 28, 2026: "Make sure if you have to make a decision you really think about it. You do research and do what our competitors do. I think I explained the bar last time that I wasn't looking to take the easy way out, but I was looking to build something really awesome that's a great user experience in his great visually."

## Rules every lord follows

### What we borrow and what we leave

| Game | Verified example | Dusk Knight's use |
|---|---|---|
| Survivor.io | STATED: Chapter 1 ends with Steelgnasher at 15:00; before bosses, the field clears, the battle space closes, and the player gets a warning ([Level Winner chapter table](https://www.levelwinner.com/survivor-io-guide-tips-tricks-strategies-to-slay-hordes-of-zombies-and-save-the-city/); [PocketGamer.biz design analysis](https://www.pocketgamer.biz/how-innovation-and-iteration-has-transformed-survivorio/)). Chapter 3's Raging Bull rushes and Rushgnasher fires eye beams and throws its head ([AppGamer chapter guide](https://www.appgamer.com/survivorio/chapter-3-basement-parking)). | The close of a wave and start of a duel feel separate. Each lord has a distinct move set and a punish window for the rider. |
| Vampire Survivors | STATED: Cappella Magna clears its enemies before The Ender appears; its hazard patterns and shot pace change as health falls ([The Ender](https://vampire.survivors.wiki/w/The_Ender)). The Directer changes the scenery and the enemies it summons between phases ([The Directer](https://vampire.survivors.wiki/w/The_Directer)). | Change the ground mood and the attack order at a health gate. Do not copy compulsory death, immunity tied to elapsed minutes, or a stage-end timer that kills the rider. |
| Halls of Torment | STATED: The Lord of Pain changes from mounted charges to an on-foot phase with different attacks ([TheGamer Haunted Caverns guide](https://www.thegamer.com/halls-of-torment-haunted-caverns-level-guide/)). Floor circles warn of charges or flame eruptions ([Gamepressure Lord of Pain guide](https://www.gamepressure.com/newsroom/halls-of-torment-how-to-beat-lord-of-pain-first-final-boss-explai/zc5acc)). | Show the phase change in the body, weapon or stance, not just in the bar. Show the path or landing area before impact. |
| Death Must Die | STATED: Dracula, Baron of the Outer Cycle, is listed as a 20-minute boss and uses frequent ranged attacks ([Gamepressure boss guide](https://www.gamepressure.com/newsroom/death-must-die-bosses/z2665a)). Ordinary timed minion spawns pause while a boss lives ([Death Must Die Monster wiki](https://dmd.fandom.com/wiki/Monster)). UNKNOWN: those pages do not confirm a formal health-gated Dracula phase change. | Let the late act's ranged pressure come from a recognizable lord move. Keep helpers part of the lord's moves, not a second wave clock. |
| Hades | STATED: Hades marks the area of his spear spin; the near-defeat pause separates two move sets, and the new beam attack has positional answers ([Hades combat wiki](https://hades.fandom.com/wiki/Hades/Combat)). | Pair the silhouette and the floor mark. A phase break is unmistakable and safe here, and no player needs a dash, a pillar, or a particular weapon to read the next attack. |

### Fight, space and warnings

- **Arrival**: The land's level 10 wave time is `lord_arrival_s` = 900 s (15:00 on the HUD). At that beat the lord appears harmless at the entry gate, and `lord_entry_warning_s` = 3.0 s begins. Suspend waves and freeze the level clock at 15:00. At 1.0 s into the warning, apply the [shared field clearing](ENEMIES-bosses.md#the-field-clearing): on-screen ordinary enemies leave their experience gems and any coin they carried; off-screen ordinary enemies are removed without drops. The clearing adds nothing to the kill count and triggers no weapon or mutation effect that acts on a kill (LR33). Living elites withdraw without a chest and do not return in this terminal fight (LR4). Leave clearing drops where they fall (LR62). Clear existing hostile shots and damaging ground. The rider can move and collect. Show the title and a distinct entrance sound, then close the Arena ring and open with the first move's full warning. There is no entry hit. Do not use the entrance sound as an attack cue.
- **Arena**: During the 3.0 s entrance draw a faint ring centered on the moving rider, not anchored on the lord. At the end lock at the rider's current point, or slide to the nearest legal flat center if walls would intersect it. The locked rider must be at least 2 L inside (LR29); prepared floor must make that possible, or the arena placement fails review. Radius is 8 L unless a card changes it. Follow [the ring camera by device](BALANCE-feel.md#boss-lord-and-runner-rings-across-shapes-proposal-measured) and section 3 in `BALANCE-feel.md` (LR71). Computer and sideways phone zoom to the cap and use the ring-follow blend plus HUD-safe edge markers; iPad fits the 8 L ring and locks on center. Upright phone stays at normal zoom and follows the rider with no ring-center pull. Point HUD-safe markers to off-screen lords, gates and attack sources; pair an attack marker with the real danger shape where it enters view. Keep F3's contracted rim in the same camera shot. The lord uses a visible, harmless gate-side offset up to 4 L from locked center. The gate is the rim point where the lord enters; the back is the rim point opposite; the gate line is the diameter through both and runs straight up and down the screen, with the gate at the top (LR277). The rim is solid and harmless; terrain and props stay outside unless their card says otherwise. No shooting through a solid map wall or baiting out of bounds. Portrait framing must show the route and source, or back the source with a persistent edge marker and floor direction.
- **Targeting**: Sample the rider's ground point, travel line and the lord's facing when a tell starts, unless a card explicitly gives a fixed arena direction. Marks never track after lock. A fan is named by its full angle; a ring by radius; a band or lane by full width. A travelling lane uses its stated distance divided by strike time or the card's explicit travel pace, not a gait. Its active head is `lord_moving_head_depth_L` = 0.7 L front to back unless the card gives its own depth. A swept cone advances its leading edge across the arc; an outward cone travels radially. Mark the world-space footprint that the active area will traverse, painted grown outward by `mark_paint_outset_L` on every side (LR333 point 3). Clip damage at the actual ring, not the screen edge. Keep the body planted during a tell unless its card describes a move. A painted cape, wing, shield or body is never an extra hitbox. Standing in a lord's neutral silhouette does not hurt; a non-damaging soft shove releases overlaps without blocking an escape.
- **Rider behind at a tell (PROPOSAL, until Castellan Vane is playable)**: No lord attack is drawn from behind. Every tell, strike and recovery plays in the front three-quarter facing, mirrored to the side the rider is on at lock by the [animation set](ENEMIES-behaviours.md#the-animation-set) mirror rule (dead zone, last clear side, mirror locked through wind-up and strike). If the lord stands in a back view when a tell starts, it cuts to the first front wind-up key; no turning clip is drawn. The weapon or release point follows the locked attack vector, as the one-facing fallback with a turning weapon layer in LR39 does, and the danger mark shows the direction. The lord's facing that Targeting samples is the locked bearing to the rider, so a card shape placed behind him or opposite his facing (A1, A6) uses that bearing. Back three-quarter views are used only for march and the neutral ready hold.
- **Room to answer**: Preserve a clear floor route, including the rider footprint, from the actual point at lock to safety at normal starting speed. It must be at least 2.1 L wide between two damage shapes, 1.63 L between a damage shape and a solid, and 1.16 L between two solids (`way_out_clear_L` = 1.16 L of unpainted floor, LR458). A narrower gap or pocket may be shown and ridden, but never satisfies this check (LR471 (10) point 4). A place counts when a clear disk 1.16 L across fits there (LR471 (1) point 1). The route must fit in the printed warning minus 0.30 s of read time at starting speed (LR29). This check, like every test of what the game does (hits, triggers, ranges), uses the card's shape and the circles, as written; tests of what the player must be able to see (the whole shape on screen and clear of the HUD before a tell starts, marks that may not overlap or hide one another, the 12 px between marks that must read apart) use the painted footprint, the card's shape grown outward by `mark_paint_outset_L` (LR333 points 3 and 8). Check the rim, phone HUD, walls, live marks and the next timed beat. Try the card's legal placement, then mirror and nearest legal rotation. If no path fits, use that phase's named plain fallback without an opening bonus unless the consumed slot is the last in its loop. If even the plain fallback cannot be read safely, take a harmless plain recovery and flag the map or card. Do not stretch or shorten Hit tells to save a placement. First-loop extension counts toward safety. For R6's second beat use its separately stated handover.
- **Danger marks**: Use the FX6 family. Every card marks its exact reachable danger, even within 1 L, and no attack named on a lord's card can hit beyond 1 L without a mark, even when helpers carry it out; a regular helper that acts on its own plain card follows the regular rule, so its close strike or its shot has no ground mark and its wind-up is the warning (LR467 (1) point 1, (2) and (6)). Paint as `GAME-PLAN-settings.md`, `Danger marks in colour`, sets it: a dark outer edge, a pale inner edge and a translucent fill, all inside the painted footprint (LR333 point 3); a pale progress front shows time and direction. Cone and Arena ring are to be drawn. All enemy danger uses one reserved color, never used by player effects or mutations, and still reads by edge, shape and movement with sound off and in greyscale. Use one small impact pulse, not repeated flashes; draw marks above weapon effects, never over the rider. Use a separate bracket and repeating inward ticks for a rim move that does not deal damage. Marks that outlast the wind-up remain as an active outline until the last damaging frame. Sound says which attack is coming, never where the only safe place is.
- **FX6 assignments (LR17)**: Way A: moving indicators for V2/V4/W1/F4 and A1's charge (FX6-2), B4/D2 (FX6-4), W3/B3/D3/G3/G5/G7 (FX6-6), B2/B5/F6/F7/A3 (FX6-8). Way B: moving fill for V3/A7/R3 and R4's square patches (FX6-5), and B1/D4/D6/F2/A5 and the A6 disk (FX6-7). The V3 ticks are not a second timer. Cone marks V1/V5/W2/F1 and the A1 and A6 cones, plus A2/G1/G8/R6/R8, use a crescent. W5/W6/B6/D1/D5/D7/F5/A4/G2/G6/R1/R2/R5/R7 use line or joined fissure treatment. V6/W4/G4 are broken neutral entry cues; F3 is a neutral arena bracket. No safe wedge, helper cue or false figure takes danger fill.
- **Tell floors**: Use the LR40 card timings. Every base Hit tell is 0.90 to 1.05 s. Across lands the Heavy and Crushing tells respectively grow and are never below 1.20 s. Add 0.20 s to every tell in the first pass through the Phase I loop, including fallbacks. Put the extra 0.20 s after the base wind-up as a hold on its final wound-up pose. Keep that pose breathing, with no new key or change to the locked mark (LR79). Do not repeat the bonus after a gate or revive. Warn every later beat before it can hit. Timers stop in pause or menus. Only the named Hit follow-up can start while a warning-marked area from the previous card remains live: D6 to D4, F5 to F2, A5 to A4, G7 to G1, R8 to R7. Recheck LR29 at the follow-up lock against the full current mark and revised rider position. If no safe layout exists, wait for the old area to expire, then try the plain fallback once. Never stack three threats or overlap a helper tell.
- **Damage and resets**: Health class Lord; on-screen size lord 3x. Walk or Slow between marks unless listed. One damage event per card, even if more than one patch overlaps the rider or the rider re-enters. `lord_hit_grace_s` = 0.75 s after a hit prevents another damaging source from landing immediately. Crushing is the highest class and cannot kill a rider at full health in one hit. No execution, drop from the rim, immobilizing chain or hidden damage. No hit changes the knight's ground position or steering, including an anchor surge, a root or a censer. The recoil is visual only (LR69, `BALANCE-feel.md`). Slow is never used to make a follow-up unavoidable. A damage-free hazard is named as such. No persistent damage after a phase change, even from a summoned regular.

### Phases, loops, helpers and the wall

- **Phases**: All lords have three phases. Put two notches on one bar at `lord_three_phase_gate_first_share` = two thirds and `lord_three_phase_gate_second_share` = one third of maximum health remaining. No refill or bypass. Stop damage at the gate and discard excess; cancel every tell, strike, pool, helper and old-phase damage over time on the lord. Preserve rider steering, health, gear and earned pickups. During `lord_phase_break_s` = 2.0 s the lord is unhittable and harmless. Use the three per-gate keys below at 0.00, 0.85 and 1.70 s. Settle the final pose to 2.00 s with moving cloth, weight or glow in every hold. Set the new arena and ready pose only in the visible safe break; the next phase begins with a full tell and includes at least one fresh attack.
- **Phase outlines**: Each phase picture must read as a new pose by its dark shape alone, since colour barely changes between phases. Test (MEASURED by `research/round6/tools/lord_phase_check.py outline`, on clean cut-outs at upright-phone size, 2.20 L x 96.4 px, area-matched, best of plain and mirrored): outline overlap of phase III with phase II at most 0.64 and of phase II or III with phase I at most 0.72 (the overlap is rounded to two places before the test). A phase is tested against the shown take of the other phase from the same round where that phase has an entry in the round, and against the earlier round's tile only where it has none; the pair of phase II and phase III is measured once, on the two shown takes, after both are drawn (LR250). Both lines are the highest values among the passed lords of Round 5 (EN61-1 to EN61-2 = 0.64; EN25-4 to EN62-1 and EN26-4 take 2 to EN63-2 = 0.72). Different lords' phase I outlines overlap 0.36 to 0.66.
- **Loops**: Repeat each phase's ordered list; any phase-entry card is used once and does not stand in for the loop's last card. Each recovery lists a plain duration and, when eligible, an open duration. Use open only on the loop's final slot, the named signature, or a card's explicit rider condition. A signature in the final slot earns one window, not two. A phase-ready one-time move follows its own recovery. Plain recoveries take normal damage and last 0.50 to 1.00 s. Open is a planted, visibly spent posture and takes `open_bonus_lord` from `BALANCE.md` (LR44); set it to none for the comparison test, with the same pose and timing. Apply the bonus to every weapon's damage resolving inside the window, including ranged auto-attacks, with no carryover. A small flinch inside a hold does not restart the schedule. Follow [statuses and crowd control](BALANCE-build.md#statuses-and-crowd-control) for LR67 and LR80: a lord takes no push; root becomes a short movement slow. Freeze can hold locomotion, rest or recovery for half time. Once a tell or strike is committed, Freeze instead applies the movement slow for the resisted duration; it cannot pause, retarget or move the announced attack off its clock or footprint. Detached fronts and pools keep their clocks. Stillwater Phial only slows a lord. A scripted attack path locked to a floor mark keeps its authored contact point and beat; apply slow to ordinary locomotion, not the keys or reach of the announced attack. Add the land's listed base rest or the post-call rest after recovery. Approach at Walk up to 1.2 s if needed; when that fails use the named plain fallback and consume that slot. Aim locks on the start of the tell. Place at least one opening each phase within a 2 L ride from a legal safe route. No berserk timer.
- **Helpers**: All are the land's base regulars, in their own silhouettes. Per-phase live caps below include any helper subspawn, but never ordinary waves. Called helpers give no experience, no gold and no chest. Kills of helpers still count for weapons that act on a kill (LR1); disappearance on a reset is not a kill. Failed summons still show their pose and recover. An entry circle is non-damaging. Place helpers at least `lord_helper_clearance_L` = 2 L from the rider, with a floor mark and a matching edge arrow if needed. At cap, summon none; if one place remains, use the first named entry or nearest legal entry clockwise from its reference point. They are hittable on entry and cannot hit during it. If a group is alive after a call card's recovery, replace that slot's neutral rest with the listed total post-call rest. Only then can helpers start an attack. Reserve one helper at a time through its full regular tell, strike and recovery (use the regular card in `ENEMIES-behaviours.md`); no reservation crosses the next lord tell. Eligible helpers check range, cooldown and the rider's safe route before starting; if the priority helper is ineligible, try the next, and if none qualify, keep pacing and recheck while time remains. Outside that window helpers never attack, deal contact damage or block the rider's escape. Remove at `lord_helper_lifetime_s` = 9.0 s after emergence or on a reset; do not start a reservation that would run past expiry.
- **HUD**: A large single health bar at the top, title, phase notches and a small current phase indicator. A shield hatch and text cue signal invulnerability in breaks. Keep the run's experience level, the parked 15:00 timer and the rider's health visible. On upright phone the bar fills the open space to the right of the slots, with the name centered above it (LR11; layout in `SCREENS-run.md`). The player never has to read the HUD to know what attack is coming.
- **End states**: On reaching zero in the final phase, lock victory immediately, clear all enemy hazards and helpers, stop damage globally and play its six death keys at 0.00, 0.50, 1.00, 1.50, 2.00 and 2.50 s in `lord_death_s` = 3.0 s. Keep residual motion through cleanup at 3.00 s. Use no gore. The fight pays its experience once when the ring breaks into gems; `BALANCE.md` sizes the payment to cover the paused clock (LR1). The gems sweep inward to the rider before Results. Then show the clear bonus and first-clear bonus on results. No chest. First win unlocks the listed cosmetic mount and the next land; no stat change, duplicate mount, or repeat first-clear reward. The Archon unlocks completion, not a ninth land. On a shared in-run revive (LR34), keep phase, health and helpers. Clear every attack in flight and its mark, push nearby enemies back, and pose the lord harmlessly at rest for 2.0 s. Existing pools keep their original remaining lifetime and their look, but deal no damage during safety; the safety is shown on the knight, not on the pools. Resume the current loop from its first slot and a full warning, without replaying one-time phase entry cards. No full heal. On final victory, cancel any offered hand, collect floor gems and coins and pay only gold from uncollected chests (LR26). On final rider defeat the fight ends and restarts from the beginning of the level next run. No retained phase or boss damage. The rider keeps 75% of collected run gold plus shared defeat and earned survival bonuses; no clear bonus, mount or next land. Banked gold stays untouched. [Defeat](SCREENS-run.md#screen-14-defeat-ui11-4) names the lord and snapshots the bar at its actual health with both phase notches (LR68), alongside the existing gold readout. The map keeps the furthest result for that land by lowest remaining health. It pays nothing and carries no damage or phase into a new attempt.
- **The wall**: No adaptive strength based on rider wealth or purchases. With no permanent ranks, attacks are still readable and avoidable, but a modest build needs more loops and small mistakes cost more. With the ranks expected for that land, a sound build gets to use the openings and can survive some mistakes. With many ranks, fewer loops and a wider error margin feel earned; gates still show every phase. A skilled unupgraded clear is possible, not promised. Check no, expected and many ranks with modest and strong weapon builds, close and ranged starters, and all input types. Tune boss health and damage class or reward time first, not hidden armor or shorter tells. The late lords are harder by decisions and follow-through, not surprise hits.
- **Card settings and key poses**: Store the named times, reaches, sub-beats and phase order as tuneable settings. Card key sequences name the pictures, not a fixed frame rate. Per LR39 and LR79 use at least three wind-up keys and at least one per 0.35 s of the card's base tell, rounding up. Play the card's listed keys within that base tell. A first-showing extension holds the last wound-up pose with small layered motion, without adding or spreading keys. Each damaging beat has an impact key at its exact onset. Paint no fewer than three recovery keys per allowed mode. A card with plain and open durations has two named pose sets. For plain use keys at 0%, 50% and 90% of its duration. For open reach the exposed silhouette at onset, breathe through its second key at 55%, and pick up toward guard at 90%; the bonus stays active until the interval ends. Ease each listed layered part between keys; no art is motionless for more than 0.25 s, including phase transitions, death and the R6 handover. Use front and back three-quarter keys, each mirrored; test Castellan Vane first. If the back drawing does not match, use one facing mirrored with independently turning layers: Vane halberd, Warden axe and crown, Baron anchor, Pharaoh pillars and vortex heading, Sovereign staff and diamonds, Monarch lance and chain/censer, Queen wand and mirror, Archon spear, wing blades and halo arcs. Silhouette turns never change the ground mark. Have QA compare both against a phone-sized rider; the extra-facing result is UNKNOWN.
- **Exact contact**: A moving hazard becomes live with its first moving footprint unless its card explicitly delays it. Named damage timestamps are authoritative, not a fraction of the sprite frame count. For fixed stamps and delayed beams keep the floor warning fully visible until the named contact key. When overlapping hits from different sources occur on one tick, take the highest class once. If a living rider lands the final killing blow on that tick, clear the field before pending enemy damage.

## Borderland Keep: Castellan Vane

The last castellan still defends a courtyard his banner no longer flies over. He fights like a guard captain, then like a man with nothing left to defend.

- **Look and phases**: MEASURED from passing EN6 take 2: battered blue and brass plate, white tower heraldry, halberd with a curved head. Phase I, full helmet, blue plume and cloak. Phase II, shortened crest and open face under a half helm, with the halberd low and banner across his back. Phase III, cropped grey hair, no helmet, visible mail, short torn cloth and a low two-handed thrust. The passing picture wins over take 1's long white hair, exposed shoulder and bare spearhead. Read the Phase III weapon as a shortened, battle-broken halberd held like a short spear; keep the drawn hook at the tip.
- **Arena**: Sunlit ward inside the broken gate. Flagstone seams help judge lanes; grass and whole pieces of rubble stay beyond the rim. No hidden spikes under grass. Blue flags snap once at entrance. Pike silhouettes exist only in V3.
- **Fight order**: I: V1, V1, V2. II: V3, V6, V2. III: V5, V2, V4. Plain fallback: V2. Signature: V4. First gate: unhooks the mantle and lifts the face guard. Second: drops helm and banner and snaps the haft butt. Reset in the gate-side half.
- **Phase pictures and layers**: EN6's I full helm and plume, II half helm and shortened crest, III bare grey head and broken halberd. Separate arm pair, helm/face guard, plume, banner, cape, long and short hooked weapons, and the rising/sinking pike props.
- **March keys (AT87)**: Three Phase I keys in EN6 take 2. K1 left heel takes weight, right heel lifts, halberd rides high and plume trails; K2 right heel takes weight, left boot clears the flags and the cape swings back; K3 rear boot closes to a wide stance and he plants the halberd butt beside his forward boot, hands high and blade upright. K3 is a harmless stop, not a strike.
- **Helpers**: Two base Battering Rammers, cap two; V6 calls them separately from the pike wall. Use the known iron helmets and regular Ram: 3.20 L lane, 0.90 s tell, 0.55 s charge and 0.72 s recovery. Post-call rest: 2.25 s, one legal Ram at most. The pikes are iron props, never a new regular or an add. Called helpers give no experience, no gold and no chest. Kills of helpers still count for weapons that act on a kill.
- **Test and first read**: From the Rammers and Siege-Breaker Ogre, step across a locked lane and turn back, rather than running down it. Expect the pole tip to point into the lane and the arc fill to show which side he sweeps. The first charge can be escaped just by crossing one edge; the first pike wall has an obvious open middle.
- **Death and reward**: K1 Halberd misses low; K2 he braces on the shaft; K3 one knee hits the flags; K4 his grip loosens; K5 the tower cloth settles; K6 the armor stills in sunlit dust. The fight pays its experience once when the ring breaks into gems. Pay the clear bonus. First clear: Giant Boar (MO7-1) and Blackwood Weald.

### V1. Gate Sweep, Castellan Vane

- **When**: Rider within 2.6 L, when the slot comes up; plants both feet and faces the locked rider.
- **Tell**: Cone, 1.25 s. A bright edge sweeps through the fill in the blade's direction. One low rasp of steel.
- **Wind-up**: Halberd upright; left heel plants and rear elbow pulls; blade drops behind the back hip; angles the near gauntlet into the sweep; chest coils with the tip held out.
- **Strike**: 0.35 s, Heavy. The blade crosses a 115-degree fan out to 2.6 L from the front foot. Heel twists as the blade enters low; head reaches the near angle; blade crosses the front; shaft stops past the opposite hip.
- **Recovery**: 0.97 s. Bent elbows catch the shaft; cloak settles; he returns to guard.
- **Keys**: Five wind-up keys. At 0.00 s: heel twist and entering blade. Three recovery keys.
- **Rider answer**: Ride across the thin side of the fan or out past the tip. Turn into the dropped shaft during recovery.
- **What changes**: Phase I only. The heavy planted sweep teaches the near edge before Vane starts changing the yard.

### V2. Gate Thrust, Castellan Vane

- **When**: Any range, on its slot or as the fallback. Locks a short line through the rider.
- **Tell**: Charge lane, 1.05 s. One chevron runs from hand to lane end. A dry boot rasp.
- **Wind-up**: Pulls the pole across the chest; steps back onto the rear heel; lowers spear point to waist; holds still with both hands tight.
- **Strike**: 0.30 s, Hit. A 1.0 L wide, 3.5 L long lane; only the forward moving steel head hits. Heel pushes; top hand slides; tip extends; tip hangs low.
- **Recovery**: 0.92 s plain, 1.36 s open. Plain keys: Draws the halberd in tight; heel lifts behind the shaft; elbows close into guard. Open keys: Nose of the halberd drags low and his chest faces the rider; breastplate lifts with two short breaths; he regrips and raises the shaft.
- **Keys**: Four wind-up keys. Four strike keys, one per strike phrase, the first at 0.00 s: first steel advance. Three keys for each distinct recovery pose set.
- **Rider answer**: Take one clean turn across the lane. From far out, ride in after the thrust while the pole is down.
- **What changes**: Used in all phases; in III the shortened halberd uses V2's same warning and head length, moving only the steel projection, not extending the weapon sprite.

### V3. Pike Wall, Castellan Vane

- **When**: Any range, Phase II slot. Draw a broken diameter across the gate-to-back axis, leaving a 2.1 L gap at the center (LR471 (11) point 1).
- **Tell**: Stampede lane silhouette in two segments, 1.25 s. The fill slides from the wide gap outward to the rim, with short iron teeth ticking upward inside it. The gap stays clear. Hear iron rasping under stone.
- **Wind-up**: Raises the pole across his crest; opens his free hand to the paving; plants the butt; closes the fingers over the stone's seam; flattens the free palm just above hip height.
- **Strike**: 0.35 s, Heavy once at 0.18 s when the pike tips breach inside the two 0.8 L wide segments. Palm turns up; stone seams part; tips break through; the row locks. Upright pikes block but do not hurt. If the rider occupies a pike segment as it locks, do not move or pin the rider: that segment stays non-solid to the rider until they leave its footprint once. All others block normally.
- **Recovery**: 0.96 s. Vane drops the pole tip while the wall holds; looks along the gap; lifts the butt and the pikes sink before the next tell.
- **Keys**: Five wind-up keys. At 0.18 s: first pike tip. Three recovery keys. Paint a separate pike row rising, standing and sinking; the safe gap has no pike silhouettes.
- **Rider answer**: Step sideways out of the thin band, then use the clean middle if crossing the yard to punish Vane.
- **What changes**: Only Phase II uses it. Phase III replaces formation with Vane himself, not a bigger wall.

### V4. Last Gate, Castellan Vane

- **When**: Any range, Phase III slot. Locks toward the rider. Set endpoint to 5 L or the first rim stop, whichever is nearer.
- **Tell**: Charge lane, 1.45 s. Two chevrons accelerate through the fill. A breath hiss followed by a sharp plate click.
- **Wind-up**: Halberd goes low; front shoulder drops; rear knee folds and torn cloth falls; turns the short hook into profile; two hands drive the spear point forward but the feet hold.
- **Strike**: Up to 0.50 s, Crushing. He bursts down the 1.5 L wide lane at a fixed attack pace of 5 L per 0.50 s, not a gait. A rim-shortened lane takes proportionally less time and the warning ends at that stop. Only the moving front hits. Pushes off; reaches full forward lean; drives the blade ahead; boots skid at the marked stop.
- **Recovery**: 0.94 s plain, 1.40 s open. Plain keys: Back knee dips without planting; shaft passes upright before the chest; boots settle in guard. Open keys: Knee lands and short hook points out to the side; torso breathes over the off-center shaft; he pulls himself upright by the haft.
- **Keys**: Five wind-up keys. At 0.00 s: first hard push. Three keys for each distinct recovery pose set.
- **Rider answer**: Cross to either side, wait for the skid, then ride into the flank. Do not try to outrun him along his line.
- **What changes**: III signature. The first use in III and repeats use the same warning; the 0.20 s bonus only applies to the first loop of the fight.

### V5. Banner Reversal, Castellan Vane

- **When**: Rider within 2.5 L on the Phase III slot. He does not turn once he loads his weight.
- **Tell**: Cone, 1.25 s, drawn on the side he will strike. A pale stripe sweeps in the opposite direction to V1. Two short rings of metal.
- **Wind-up**: Shaft held flat across his knees; leading hand slides back; blade loads beside his forward hip; eyes look across his other shoulder.
- **Strike**: 0.40 s, Heavy. The hook sweeps back across a 145-degree fan out to 2.5 L. Rear heel pulls as the hook enters low; hips reverse; blade skirts the far edge; haft ends by the upper arm.
- **Recovery**: 0.96 s. He stumbles one step in place; gauntlet catches the pole midpoint; he squares his feet.
- **Keys**: Four wind-up keys. At 0.00 s: low hook entry. Three recovery keys.
- **Rider answer**: Stay out until the moving fill makes the reversal clear, or take the unfilled rear angle and return after the hook.
- **What changes**: Only Phase III. No second unmarked swing.

### V6. To the Gate, Castellan Vane

- **When**: Any range, Phase II slot. Call at the two arena points 3 L left and right of the gate-side entry point, using the shared clearance rule.
- **Tell**: Two neutral spawn marks of radius 0.65 L (three separated arcs and a hollow lip notch), 1.10 s. The arcs turn slowly in place. Hear two dull taps on the halberd butt.
- **Wind-up**: Squares his shoulders; reaches to the banner at his back; raises the fabric into view; thrusts the tower device above his head.
- **Strike**: 0.35 s. The rammers step out within their marks, no damage. Vane holds; twists the banner to face the yard; the rammers lower their helmets; the fabric falls back.
- **Recovery**: 0.95 s. His free hand drops; halberd comes forward; he bears down into guard. Rammers get their separate neutral window afterward.
- **Keys**: Four wind-up keys. Harmless banner lift and regular entrance cue. Three recovery keys. Reuse the regular entrance.
- **Rider answer**: Spot the hollow entry rings, not pike lanes. Hit Vane while his hand is occupied or clear the new arrivals before their own marked lunge.
- **What changes**: Absent from Phase III. No stronger helper variant.

## Blackwood Weald: The Horned Warden

A stag-skull keeper who wears what the forest grows over the fallen. He chooses where the hunt will happen, then waits for his wolves to make the rider turn.

- **Look and phases**: MEASURED from EN22: broad branched antlers, bone stag face, pale scale-like armor, layered moss and hide cloak, bronze poleaxe with a short curved edge. The notes name antlers but not the axe; both drawn weapons are used. Phase I starts upright with the haft held level and cloak heavy. Phase II, to be drawn: the same armor and skull lower into a hunter's stance; roots tether the cloak until he tears it loose and shakes leaf litter from the crown. In Phase III the outer mantle has torn, exposing a pale shoulder. The crown plunges low into the dirt and the axe serves as a lever, not another running silhouette.
- **Arena**: A moonlit shrine clearing between dark timber. Roots and standing stones gather outside the rim. Leaf litter inside is flat. W3 marks its instant root breach; flat roots elsewhere are dressing. A single low answering howl enters with him.
- **Fight order**: I: W1, W3, W2. II: W4, W2, W5. III: W1, W5, W6. Plain fallback: W1. Signature: W6. First gate lowers his stance and pulls the mantle loose from its roots. Second tears off the mantle's outer layer, shows the shorn shoulder and lowers the crown. W6 closes Phase III as its only opening.
- **Phase pictures and layers**: EN22 upright in I, raked poleaxe and rooted coat in II, bare plate shoulder and low levering antlers in III. Separate skull, crown, axe, arms, mantle, root and furrow.
- **Helpers**: Two base Dire Wolves at once. W4 adds up to two. Post-call rest: 2.95 s. Give the first-born eligible wolf the first Cut-in (LR467 (1) point 3, (2) and (6): no ground mark for a regular, the wind-up is the warning); the other paces unless its full attack fits after that reservation. W5 moves living wolves but adds none and gives no post-call rest. They add a target priority, not an extra crossfire. Called helpers give no experience, no gold and no chest. Kills of helpers still count for weapons that act on a kill.
- **Test and first read**: Dire Wolves already teach two flanking approaches. The Hollow Sentinel teaches reading a root gap. Here, choose when to thin the pack and when to hit the lord. On the first bark, show both spawn circles on the visible half of the field and leave a clear lane back to the axe wielder.
- **Death and reward**: K1 Poleaxe tip sinks into loam; K2 hooves stay planted; K3 antlers lower; K4 roots curl round the greaves; K5 cape drifts downward as leaves; K6 last amber eye goes dark. The fight pays its experience once when the ring breaks into gems. Pay the clear bonus. First clear: War Wolf (MO4-1) and Blighted Mire. War Wolf is the mount's working name.

### W1. Antler Rush, The Horned Warden

- **When**: Any range, once in its slot or fallback. Locks toward the rider without curving on release. Set the end to 4.5 L or the first rim stop, whichever is nearer.
- **Tell**: Charge lane, 1.30 s. Paired fork-shaped chevrons run inside a 1.8 L strip. In the last 1.25 L the strip flares into a fork 2.4 L across: two 0.45 L tips with a 1.5 L notch between them (LR471 (11) point 6). Keep the notch unfilled. A blunt knock of antler on wood.
- **Wind-up**: Raises his skull; drags the axe back with both hands; paws once with a leading foot; tilts the bronze axe head out of the crown's silhouette; drops the crown level with the lane.
- **Strike**: Up to 0.65 s, Heavy once. The moving antler front (0.7 L deep, `lord_moving_head_depth_L`) travels at 4.5 L per 0.65 s. For the final 1.25 L the head lifts and only the two marked fork tips remain active. A clipped lane ends on arrival and leaves the notch at its actual marked end. Back foot kicks as crown leads; shoulders follow; antlers rise; hooves brake hard.
- **Recovery**: 0.86 s. Antlers hook down; shakes off dirt; poleaxe returns across the chest.
- **Keys**: Five wind-up keys. At 0.00 s: hoof kick and antler advance. Three recovery keys.
- **Rider answer**: Cross the solid part of the strip. If already in the marked terminal notch, ride on through while the raised tips pass outside it; it is a tight gap, not the counted way out, so never plan on it (LR471 (11) point 6); never chase the full front from behind.
- **What changes**: Phases I and III. The shorn mantle exposes his knee in III. Same notch, pace and reach.

### W2. Crooked Axe, The Horned Warden

- **When**: Within 2.5 L, once per slot. Turns the blade shoulder toward the rider at lock.
- **Tell**: Hooked Cone edge, 1.05 s. Warn the outer 1.05 L to 2.5 L of a 100-degree sweep, with the unfilled pocket under the haft. A wedge moves left to right through the edge. Hear one dry branch snap.
- **Wind-up**: Pole lies flat; rear elbow hikes; axe heel lifts by antlers; front knee bows.
- **Strike**: 0.35 s, Hit. The axe toe hooks through the warned outer arc; the haft does not hit inside. Hips turn as the hook enters; toe leads; axe heel reaches the center line; shaft catches against the cloak.
- **Recovery**: 0.85 s plain, 1.12 s open. Plain keys: Rotates hook across the ribs; elbows draw close under the cloak; skull comes level behind the haft. Open keys: Hook catches below one hip and leaves his near shoulder bare; shorn cloth pulses with breath; he frees the toe and lifts into guard.
- **Keys**: Four wind-up keys. At 0.00 s: hook entering the fan. Three keys for each distinct recovery pose set.
- **Rider answer**: Step around the outside, or, if already close, ride in under the hook and on past the lord if the body leaves a legal route. The inner pocket stays harmless, but it is a tight gap and not the counted way out (LR471 (11) point 7).
- **What changes**: Phase II keeps the angle and timing. No extra sweep from moving wolves.

### W3. Root Snare, The Horned Warden

- **When**: Any range, once per slot. One snare lands at the locked rider point.
- **Tell**: 1.25 L radius Landing ring, 1.05 s. Root-shaped spokes spiral inward. A soft hiss and one low wood creak.
- **Wind-up**: Stands the axe upright; clenches the lower hand; presses the heel into earth; opens his free hand above a dark knot on the soil.
- **Strike**: 0.35 s, Hit at 0.09 s, as roots breach the ring. Wrist twists; tips break through; roots lie flat; leaves drop. Flattened roots are harmless and do not slow.
- **Recovery**: 0.86 s. Loosens both hands; sap drains; axe levels as the roots disappear.
- **Keys**: Four wind-up keys. At 0.09 s: first root tip. Three recovery keys. Paint a separate roots-up and flattened-root element.
- **Rider answer**: Leave the circle before the roots break the surface. The flattened roots do not threaten the return.
- **What changes**: Phase I only. This marked root breach does not use regular Briar Snags or leave a snare.

### W4. Call the Hunt, The Horned Warden

- **When**: Any range, Phase II slot. Use two opposite clear entry points at radius 5 L, rotated to the nearest visible fit.
- **Tell**: Two neutral spawn marks of radius 0.7 L (LR162: three separated arcs and a hollow lip notch), 1.10 s. Paw-shaped ticks stand on the arcs and turn with them in place. Hear two distant and separately placed howls.
- **Wind-up**: Plants the axe; stretches to height; lifts the stag skull; throat and cloak expand with the call.
- **Strike**: 0.4 s, no damage. Neck drops; he leans on the shaft; wolves emerge at the mark centres; cloak shakes as his breath leaves.
- **Recovery**: 0.85 s. Takes the axe back; head stays tilted; shoulders return to guard. The neutral wolf window follows.
- **Keys**: Four wind-up keys. Harmless wolf emergence cue. Three recovery keys. Reuse the base Dire Wolf enemy's gait, animated from its Weald regular reference EN12, not the War Wolf mount's gait.
- **Rider answer**: Hit him as he calls or cut down a wolf before its own tell. Do not mistake the neutral spawn marks for bites.
- **What changes**: Phase II only. Empty cap space is not backfilled until the next W4.

### W5. Cut Down the Trail, The Horned Warden

- **When**: Any range in II or III. Aim from the lord across the rider's locked point. Living wolves pace to opposite flanks harmlessly.
- **Tell**: 1.1 L wide, up to 6.0 L Bolt line, 1.30 s. Bark-shaped dashes run away from the blade. A low brass growl from the haft.
- **Wind-up**: Hands widen on the axe; elbows draw the blade back; skull bows between the antlers; blade sinks to loam.
- **Strike**: Up to 0.50 s, Heavy. A split in the loam runs at a fixed pace of 6.0 L per 0.50 s; shorten duration proportionally if the rim cuts the line. Only its moving front hits, starting as the axe contacts the loam. Axe edge bites; he draws across his body; sod parts farther down-line; he catches the axe butt low.
- **Recovery**: 0.85 s plain, 1.13 s open. Plain keys: Returns the axe across his chest; rear hoof clears the split; crown settles. Open keys: Axe stays wedged in the split, away from his throat; shoulders heave over both hooves; he lifts the blade free.
- **Keys**: Four wind-up keys. At 0.00 s: axe contacting loam. Three keys for each distinct recovery pose set. Paint the soil split separately from the axe.
- **Rider answer**: Turn out of the narrow trail, then choose the exposed lord or the wolf on that side. The wolves don't bite as the ground opens.
- **What changes**: II and III. The number of wolves never changes the line or its warning.

### W6. Crown in the Oak, The Horned Warden

- **When**: Any range, Phase III signature. Plant at the locked origin and angle two 0.8 L ground branches 45 degrees apart, each up to 4.8 L. Their shared root knot (radius 0.65 L) pulses only on launch. From 3.8 L outward the notch between the branches provides at least 2.1 L of clear width (LR471 (11) point 8); validate a route into it or outside the fork.
- **Tell**: Two forked Fissure strips with a joined root knot, 1.50 s. Notched roots race outward along both horns; nothing fills the open notch. Hear hooves stop, then a long oak creak.
- **Wind-up**: Rolls shorn mantle off his arm; rakes axe backward; turns fork into silhouette; pulls heel in; bows head; holds crown off loam.
- **Strike**: Up to 0.80 s, Crushing once. At 0.00 s he gouges the root knot and both 0.7 L deep branch fronts launch at 4.8 L per 0.80 s. Clip each at the rim and end it on arrival. Hooves stamp; the crown dives; the two antler-shaped furrows split; his shorn shoulder drops as the fork stops. He does not charge or move the rider.
- **Recovery**: 0.72 s plain, 1.25 s open. Plain keys: Tilts crown sideways out of the furrow; checks shoulder behind the axe; plants both hooves for guard. Open keys: Buried crown drags his shorn shoulder low with the axe out to one side; ribs breathe against the buried fork; he levers the horns out.
- **Keys**: Six wind-up keys. Knot contact and fork launch at 0.00 s; one crown-plow key at branch split and a buried brake at the later cutoff. Three keys for each distinct recovery pose set. Draw both root branches separately from the rooted crown.
- **Rider answer**: Do not stand at the fork's base. Take the open notch beyond the narrowing throat, or cross to the nearest exterior before the roots reach it. Close on the exposed shoulder after the fork spends.
- **What changes**: III only. No wolf rises from the dirt.

## Blighted Mire: The Drowned Baron

A drowned noble still hauling the iron that held his crossing. The bog does his fencing for him, but the rusted anchor keeps him pinned when he swings too far.

- **Look and phases**: MEASURED from EN23: corroded green-bronze armor, narrow crowned grille, sodden blue-green cape, bone-like collar and a two-fluke rusted anchor carried one-handed. Do not give him a sword or a visible chain, neither appears in the sheet. Phase I shoulders the anchor as drawn. Phase II, to be drawn: cape soaks black and clings to his back; he lowers his crown under the far higher arm and drags the same anchor between swings. Phase III opens the central drain seal. The cape hangs in strips, the nearer knee clears the lowered water, and rusted flukes frame the dark T-gutter exposed in the bed.
- **Arena**: A submerged causeway visible just below water. The rim sits beyond an open oval of muck and stone; broken boardwalk ends and reeds are outside. No passive bog slow here. The entrance is a gulp of water followed by iron hitting a stone.
- **Fight order**: I: B1, B3, B1. II: B4, B3, B2. III: B6, B3, B5. Plain fallback: B3. Signature: B5. First gate slips the anchor and sinks him to his hips; he rises dragging it. Second gate breaks the fixed seal at arena center to show stone gutters and a lower waterline. Only named marks are harmful.
- **Phase pictures and layers**: EN23 shouldered anchor in I, waterline and dragging cape in II, exposed knee and flukes spread over a drained bed in III. Separate both arms, crown, anchor, cape, water skin and gutter mask.
- **Helpers**: None. B4 is the Baron's submerged anchor, not an add.
- **Test and first read**: Read the Mud Lurker bubble and ride a widening or closing band instead of running straight away. The Hollow Sentinel's ring is an earlier lesson in this grammar, but here the local Mud Lurker and Fen Hydra-Spawn teach moving around anticipation marks and finding gaps in a set of dangers. On first B2, leave the open wedge pointing toward a broad part of the causeway, not into the rim.
- **Death and reward**: K1 Anchor falls; K2 he reaches for it; K3 the crown tilts; K4 his chest sinks beneath armor; K5 cape spreads flat over the water; K6 one ring of bubbles clears without harm. The fight pays its experience once when the ring breaks into gems. Pay the clear bonus. First clear: Aurochs (MO2-2) and Scorched Wastes.

### B1. Anchor Fall, The Drowned Baron

- **When**: Rider within 3.0 L, once per slot. Locks impact 1.9 L ahead of his planted boot along the rider direction.
- **Tell**: 1.35 L radius Landing ring, 1.35 s. A rim of bubbles closes to a single point. Iron groans under water.
- **Wind-up**: Free hand reaches; anchor lifts past crown; elbow rolls to show both hooks; opens the free elbow over the locked disk; knees lock as the anchor hangs.
- **Strike**: 0.35 s, Heavy at 0.18 s. Shoulder drops; elbows drive; both flukes strike and water lifts in the fixed circle; crown jerks low.
- **Recovery**: 0.73 s plain, 1.11 s open. Plain keys: Free hand catches the shaft under his grille; turns one fluke along the breastplate; shoulders the anchor. Open keys: A fluke stays caught low, forcing the crown sideways; water drains off the exposed collar as he breathes; he peels the anchor free.
- **Keys**: Five wind-up keys. At 0.18 s: anchor flukes hitting. Three keys for each distinct recovery pose set.
- **Rider answer**: Leave sideways then ride at the cape side during the pull. The crown faces the landing but does not track.
- **What changes**: This shouldered anchor is taught in I.

### B2. Bog Gates, The Drowned Baron

- **When**: Any range, once per slot. Center at arena center. At lock, choose the nearest of the four causeway directions to the rider as the gap bearing; if tied, choose the gate side.
- **Tell**: Inward-moving Shockwave ring, 1.35 s. Show the complete path between radii 5.5 L and 2.0 L. Foam teeth advance inward; the 70-degree missing wedge stays clear along its whole length. Hear a rush through reeds.
- **Wind-up**: Anchor low; drags it in a half circle at his feet; free hand lifts palm out; twists both shoulders to call the outer wall.
- **Strike**: 1.1 s, Heavy. A 0.8 L wide traveling annulus of muck advances from outer radius 5.5 L to 2.0 L, without closing the wedge. Palm pushes and outer ridge lifts; wet crest curls; crest runs inward; wall collapses before entering the inner circle.
- **Recovery**: 0.73 s plain, 1.12 s open. Plain keys: Lifts the anchor eye in front of the grille; tucks cape behind his shoulder; levels flukes. Open keys: Lets the anchor sag into the water as his collar rises bare; cape and chest lift with each motion; he drags the anchor back under the crown.
- **Keys**: Four wind-up keys. At 0.00 s: palm pushing and crest rising. Three keys for each distinct recovery pose set. Paint current and crest separately from his pose.
- **Rider answer**: Use the long missing wedge, stay outside the start, or already be inside the finish. Never ride along the incoming crest.
- **What changes**: Phase II uses the same gap. No crosswise geyser during the ring.

### B3. Mire Breath, The Drowned Baron

- **When**: Any range, once per slot or fallback. Set one geyser at the locked rider point and one 2.6 L farther along the rider's current travel line. If still, use the line away from the lord. Drop the second if illegal.
- **Tell**: 1.0 L radius Landing rings, 1.03 s. Bubbles orbit faster first at the near ring, then the far ring; both rings are visible from the start. Wet knocks, near then far.
- **Wind-up**: Brings the anchor arm back; dips his free hand into mire; draws up a fist; pulls its wet knuckles toward his breastplate.
- **Strike**: 0.65 s, Hit once. S1, 0.00 to 0.25 s: fist snaps up as near mud jets and hits; S2, 0.25 to 0.40 s: near mud falls harmlessly as the fist opens; S3, 0.40 to 0.52 s: open palm jerks toward the far ring as it jets and hits; S4, 0.52 to 0.65 s: wrist drops as the far geyser stays active to cutoff. If there is no far ring, the gesture has no second effect or hit.
- **Recovery**: 0.72 s. Shakes off water; opens the elbow; settles the anchor on his shoulder.
- **Keys**: Four wind-up keys. At 0.00 and 0.40 s: paired geysers. Three recovery keys. The separate geyser obeys its own strike clock.
- **Rider answer**: Turn across the line, not along the route marked by the second ring. If you stop, read both circles before choosing.
- **What changes**: Keep the two beat locations readable as the floor changes, with no extra geyser in the lower water.

### B4. Undertow Mooring, The Drowned Baron

- **When**: Any range, Phase II only. The Baron sinks at his feet, where crown and anchor remain visible and hittable. Lock two 1.15 L constant-curvature wake lanes starting at the flukes on the locked rider bearing: the left arc changes heading by 55 degrees over 5 L and the right by 35 degrees. Mirror if needed. The two arcs turn away from each other. Leave a legal exterior route, or a reachable part of the dry pocket between the arcs that is at least 2.1 L wide (from 4.8 L past the flukes; LR471 (11) point 9).
- **Tell**: Two curved Undertow Stampede lanes, 1.35 s. Bubbles follow each fixed curve; nothing bubbles in the dry pocket. Hear two hollow pulls through iron. (LR471 (1) point 4)
- **Wind-up**: Sets flukes down; sinks to hips; drops below anchor eye; leaves crown and flukes showing; torques the anchor.
- **Strike**: Up to 0.90 s, Heavy once. At 0.00 s both 0.65 L deep fronts break from the flukes at 5 L per 0.90 s along the marked curves. Clip each at first rim contact; its cutoff occurs at actual length divided by pace. Flukes rise; shoulders surface; the wakes peel apart; cape falls as the later front stops.
- **Recovery**: 0.75 s. Thumb uncurls; cape drains; feet settle on the same point.
- **Keys**: Five wind-up keys. Flukes tear free at first damage at 0.00 s. Key the rise and wake cutoff separately. Three recovery keys with moving cloth.
- **Rider answer**: Cut outside the nearer curve, or step into the crescent pocket where it has opened wide, from 4.8 L past the shared start (LR471 (11) point 9). Turn back only after the wake ahead has passed.
- **What changes**: This is a sink and rise, not a teleport or untargetable body.

### B5. The Toll Returns, The Drowned Baron

- **When**: Any range, Phase III signature. Use the exposed drain seal as center. Lock an outward and inward surge between the seal and radius 3.0 L. Keep a 75-degree notch dry from seal to outside, selecting the nearest legal axis; the notch counts as the way out only from 1.75 L from the seal outward (LR471 (11) point 10). This is water motion, not a pull on the rider.
- **Tell**: Two-way Shockwave ring with a fixed dry notch, 1.55 s. Give the first outward wake one stripe and the second inward drain surge two dotted stripes, both visible from lock. Anchor taps twice through the water.
- **Wind-up**: Crouches into the anchor; levers the shaft upward; one fluke hangs above a raised piece of paving; touches the anchor eye with the free hand; chest turns square to the impact site.
- **Strike**: 1.05 s, Crushing once. S1 at 0.00 s: fluke bites and a 0.60 L deep wake runs outward through the marked zone, ending at radius 3.0 L at 0.35 s. S2, 0.35 to 0.62 s: shoulder rises, cape hangs and the surface drops harmlessly. S3 at 0.62 s: he torques the anchor eye toward the exposed drain and an equally deep crest starts inward at radius 3.0 L. S4 at 1.05 s: knees brace and the crest breaks into the seal. The notch stays dry both times.
- **Recovery**: 0.70 s plain, 1.16 s open. Plain keys: Rolls the shaft across his knee; lifts both flukes beside the chest; shoulders the anchor. Open keys: Braces one hand on his exposed knee, fluke buried off to the side; chest heaves as the seal drains; he rocks the fluke free.
- **Keys**: Five wind-up keys. Four strike body keys: fluke bite at 0.00 s, shoulder lift at 0.35 s, anchor torque at 0.62 s, knee brace at 1.05 s. For each wake paint crest onset, travel and cutoff. Three keys for each distinct recovery pose set.
- **Rider answer**: Use the dry notch or stay outside the outer rim until both beats are spent. If using the notch, follow it back toward the Baron while the returning water is still in view.
- **What changes**: Phase III only. B2 only closes; this seal sends the water out and takes it back.

### B6. Empty Basin, The Drowned Baron

- **When**: Any range, Phase III only. Lock a T-shaped gutter branching from the fixed drain seal. One 1.0 L wide stem extends up to 5 L along the nearest legal floor axis; a 1.0 L crossbar, centred on the stem's far end, spans up to 3 L on either side of it, perpendicular to the stem (LR471 (11) point 13). Clip at the rim. Use the unfilled side of the stem or behind the seal as the verified escape. Round the crossbar's end the way out has 0.105 L to spare (MEASURED by the lords checker, `research/round7/reports/gap_recheck_lords/REPORT.md`); a change to this card is checked against the widths again (LR471 (14) point 8).
- **Tell**: Three joined Bolt segments forming a T, 1.35 s. Dashes carry water from seal to crossbar, then branch both ways. Long drain and a split rush.
- **Wind-up**: Frees knee; inverts anchor; sheds wet cape edge; spreads flukes; bows as gutters shine.
- **Strike**: 1.20 s, Heavy once. At 0.00 s the whole marked T upwells and remains live to 1.20 s. Anchor lifts; water crests at the join; his free shoulder braces; both gutter arms drain at cutoff. No pull or collision.
- **Recovery**: 0.64 s. Hands drop; anchor turns flat; cape drains.
- **Keys**: Five wind-up keys. Anchor lift and upwell at 0.00 s; separate crest and drain keys. Three recovery keys.
- **Rider answer**: Round the end of the crossbar or move off the stem to the reachable dry floor. The far end of the stem is not a route; it joins two live arms.
- **What changes**: III only. All other water is dressing.

## Scorched Wastes: Pharaoh of Dust

A ruler held upright by wind and carried stones, long after his tomb broke open. His hands aim the ruins themselves and his body can slip back into the desert.

- **Look and phases**: MEASURED from EN24: gold and turquoise fractured crown mask, torn blue and cream wraps, two floating gold-banded stone pillars and a torso supported by a sand vortex. Picture wins over a literal digging body or planted pillars: the vortex drains into the floor, and the two drawn stones aim the beams. Phase I keeps the pillars upright. Phase II, to be drawn: chipped pillars cant outward, sand drops low until the body looks poised on a funnel point, and the wraps snap level. Phase III puts both pillars horizontal at mask height. The chipped gold caps project visible axes and the cloth splits into two tails above the low funnel.
- **Arena**: Wind-scoured temple court. Fallen full-height colonnade blocks stay outside the rim. Small slabs within are painted flush; no hidden wall or heat haze over marks. Entrance uses grinding stone and one low gust.
- **Fight order**: I: D1, D4, D2. II: D3, D6, D4, D1. III: D5, D4, D6, D7. Plain fallback: D4. Signature: D7. First gate: upright stones touch above his mask and cant as the funnel drops. Second: pillars turn horizontal across his mask and project two etched floor axes.
- **Phase pictures and layers**: EN24 upright stones and round funnel in I, canted stones with low sand point in II, horizontal stones and split wraps in III. Separate pillars and caps, mask, forearms, wraps, vortex and projected light.
- **Helpers**: None. D4 is the pillars' sand jaw, not a scarab call.
- **Test and first read**: Remember Dune Wyrmling's ground trail and Sun-Cult Archer's shot line. Here the player reads a long clear midline between beams, then separates the place he appears from the sand trail on the way there. His first pair of beams is parallel and ends at the rim, not a sudden cross.
- **Death and reward**: K1 Both stones lose height; K2 one tips into sand; K3 crown bows; K4 torso turns into crossed curtains of grit; K5 the other stone comes down gently; K6 wind uncovers one empty crown print. The fight pays its experience once when the ring breaks into gems. Pay the clear bonus. First clear: Sabre Cat (MO9-3) and Frostpeak Pass.

### D1. Twin Pillar Sight, Pharaoh of Dust

- **When**: Any range, on its slot in Phases I and II. Anchor two parallel lines extending toward the locked rider bearing, one from each pillar. Move the aiming stones smoothly to the locked line origins.
- **Tell**: Two 0.8 L Bolt lines, 1.40 s. A traveling glint slides through each from its own stone. Keep 2.1 L unfilled between inner edges (LR471 (11) point 2). Hear two dry chimes.
- **Wind-up**: Palms lift; both upright pillars hover at chest height; each stone tips sharply; holds the small mask angle as both stones gain light; masked head stills between them.
- **Strike**: 0.45 s, Heavy. At 0.22 s, two fixed parallel floor beams light and stay live to cutoff, up to 7 L long, clipped at the rim. Fingers snap; near pillar tips flare; both beams take shape simultaneously; stones kick back together. No burn after the beams fade.
- **Recovery**: 0.62 s plain, 1.00 s open. Plain keys: Both hands fold toward the mask; pillars rise back into a close frame; wraps fall behind the stones. Open keys: Hands drop and pillars drift wide of the bare mask; wraps unstick with the funnel's breath; pillar caps close around the head again.
- **Keys**: Five wind-up keys. At 0.22 s: paired beam ignition. Three keys for each distinct recovery pose set. Pillars and line glints separate.
- **Rider answer**: Hold the unfilled seam or move out to either side. The stones are not hit targets; strike the mask and torso when the pillars lower.
- **What changes**: Phase II changes the stones' resting tilt, not the two active beam lanes.

### D2. Sandstorm Wall, Pharaoh of Dust

- **When**: Any range, once per slot. Start at the gate or back rim, whichever is farther from the rider. The bank's face is perpendicular to the gate-to-back axis; its travel runs along that axis through center.
- **Tell**: One broad Stampede bank, 1.40 s. Its 2.4 L wide sweep runs from the chosen rim through center to 2 L beyond it, clipped at the arena edge. Arrows point through that footprint; both flanks remain possible exits. Hear a drawn-out grain hiss.
- **Wind-up**: Both hands turn outward; pillars stagger in depth; cloth lifts across the chest; the vortex stills as the bank forms; one wrist pushes the haze into a single front.
- **Strike**: 1.35 s, Heavy. One 0.75 L thick moving front crosses the marked length at locked length divided by 1.35 s. The nearer palm squares as the front lifts; far hand steers pillar height; cloth streams downwind; the front spills flat at the stop line. No unmarked dust damage.
- **Recovery**: 0.60 s plain, 1.02 s open. Plain keys: Pulls both hands tight around his chest; lowers the nearer pillar first; settles the second at his shoulder. Open keys: Palms hang apart and both pillars lag outside the shoulder line; funnel pulses and wraps lose tension; he brings the stones back in.
- **Keys**: Five wind-up keys. At 0.00 s: single sand bank rises from rim. Draw rolled crest, through-travel and flat cutoff separately from the body. Three keys for each distinct recovery pose set.
- **Rider answer**: Take a short lateral turn across an edge of the broad mark. The other pillar holds the wind; it does not create a second wall.
- **What changes**: This is the Phase I loop end. One sand bank, not another beam pair.

### D3. Beneath the Crown, Pharaoh of Dust

- **When**: Any range, Phase II slot. Take a point 1.3 L ahead of the locked rider heading, or at the rider if still. Clamp the endpoint to the nearest legal point no more than 4.2 L from the Pharaoh, with a straight visible floor seam. Travel exactly that seam during wind-up at locked distance divided by tell time. If no visible seam fits, use D4.
- **Tell**: 1.25 L radius Landing ring, 1.40 s. Spiral sand grains run inward in the fixed ring; a thin neutral trail runs from the old position. Hear sand draining then one low crack.
- **Wind-up**: Wraps wind tight; crown descends into a waist-high funnel; pillars trail the neutral sand seam; only mask tips and stone bands can be seen until release. Throughout the tell, the hittable body follows the visible seam and never vanishes off-screen or becomes invulnerable.
- **Strike**: 0.45 s, Heavy. At 0.22 s the sand column erupts inside the final ring only. Stone points surface; crown breaks through; wraps uncoil; palms reach outward. The travel seam never hurts.
- **Recovery**: 0.65 s. Held palm falls; torso sags into the funnel; stones drift back into guard.
- **Keys**: Four wind-up keys. At 0.22 s: first column. Three recovery keys. Paint the crown-to-funnel transition and separated moving dust.
- **Rider answer**: Step off the marked mouth, then circle in to the emerged body as it sags.
- **What changes**: Phase II only. Later repetitions use the same visible seam and full warning.

### D4. Sarcophagus Mouth, Pharaoh of Dust

- **When**: Any range, all phases. Lock a 1.1 L radius disk at the rider, clipped at the arena rim.
- **Tell**: Landing ring, 1.00 s. FX6-7 fills toward the mouth. Hear two stone taps and a sandy cough.
- **Wind-up**: Mask inclines; wrists roll both stones inward; fingers pinch; funnel draws in.
- **Strike**: 0.50 s, Hit from 0.00 to 0.38 s. Wrists snap as a sand jaw closes within the disk; pillars recoil; flat grit falls without harm at cutoff.
- **Recovery**: 0.61 s. Unpinches; straightens mask; stones level.
- **Keys**: Four wind-up keys. Snap and jaw contact at 0.00 s, separate cutoff. Three recovery keys.
- **Rider answer**: Cross the short edge. After D6 take the dry angle not already occupied by grit.
- **What changes**: No steer, drift or scarab.

### D5. Crossed Horizons, Pharaoh of Dust

- **When**: Any range, Phase III slot. Center the crossing 1.5 L ahead of the Pharaoh. Each 1.0 L band extends across the arena at a different diagonal, 90 degrees apart. A wedge counts as the way out only from 2.2 L from the crossing outward (LR471 (11) point 13).
- **Tell**: Two Bolt lines with arrows facing out from their stone, 1.60 s. Both lines appear together; the first has a single traveling stripe and the second has twin dashes. Hear low chime then high chime.
- **Wind-up**: Arms cross over chest; pillars rise; left stone aims along the first diagonal; holds the crossed wrists between the stones; right stone aims along the other and holds.
- **Strike**: 0.85 s, Crushing once. S1, 0.00 to 0.12 s: shoulders uncross and first stone fires; S2, 0.12 to 0.25 s: first beam stays active while the stone rolls back; S3, 0.25 to 0.60 s: neither beam is active as the mask turns; S4, 0.60 to 0.85 s: second stone fires and its beam stays active to cutoff.
- **Recovery**: 0.64 s. Both stones tip down; arms fall; the mask dips as the vortex steadies.
- **Keys**: Five wind-up keys. At 0.00 and 0.60 s: first and second beams. Three recovery keys. Separate flicker-free beam VFX timed to named beats.
- **Rider answer**: Stay in a clear wedge for both beats. If the first line forces a step, move farther into that wedge, not through the other line.
- **What changes**: III only. Do not overlap its crossed beams with a sand wall.

### D6. The Two Sand Glasses, Pharaoh of Dust

- **When**: Any range, II or III. Mark two 1 L radius disks on a line across the rider's travel line, one each side, each centre 2.4 L from the locked point (LR471 (11) point 4). If stopped use perpendicular to the gate. Keep only the nearer disk if a second legal disk and forward gap cannot fit.
- **Tell**: Two Landing rings, 1.40 s. FX6-7 fills in opposite directions; the second disk has a notch that signals a longer life. If only one disk fits, mark the first alone. Hear a chime for each legal disk.
- **Wind-up**: Inverts left stone; right stone tips; mask turns; fingers spread; sand gathers under both stones.
- **Strike**: 0.65 s, Heavy once. Near disk active 0.00 to 0.30 s; far disk 0.35 to 0.65 s. With one disk use the first beat only. Left palm opens; grit falls; right palm turns; right grit sustains.
- **Recovery**: 0.68 s. Left stone rights; right stone shudders; mask levels. If followed by D4 the far disk remains active until 1.40 s after strike end. Otherwise it drains at strike end. The live rim stays until cutoff and the same one-hit cap applies.
- **Keys**: Five wind-up keys. Palms and impacts synchronize at 0.00 and 0.35 s. Key the cutoffs separately. Three recovery keys.
- **Rider answer**: Take the dry middle, then step sideways out of D4 without crossing the lingering disk.
- **What changes**: II onward. Abrasion only, no drift, force or slow.

### D7. Pillars of the Last Door, Pharaoh of Dust

- **When**: Any range, Phase III signature. Through a legal interior point lock two 1.25 L parallel Bolt lines from the two stones with a 2.1 L clear middle corridor. Lock a second identical corridor at 90 degrees about the same point. Clip lines at the rim. Rotate the entire set together; choose only a layout with a reachable shared intersection or a validated route during the harmless pivot. The corridor and the intersection are exactly 2.1 L, with no margin (MEASURED by the lords checker, `research/round7/reports/gap_recheck_lords/REPORT.md`); a change to this card is checked against the widths again (LR471 (14) point 8).
- **Tell**: Four Bolt lines in two perpendicular pairs, 1.60 s. One moving tile stripe identifies the first pair and two stripes the second; both outlines lock together. Hear paired taps then a low chord.
- **Wind-up**: Mask rises; stones flatten; first axes align; wraps reach out; cap bands turn toward the new axis; hands open.
- **Strike**: 1.70 s, Crushing once. S1, 0.00 to 0.45 s: palms snap flat, horizontal pillars recoil and both first lines ignite together. S2 at 0.45 s: wrists turn inward and first beams extinguish. S3, 0.45 to 1.10 s: mask follows the pillars as they pivot 90 degrees above the crossing; wraps catch up; no damage. S4 at 1.10 s: elbows open and pillar caps lock to ignite the second pair; mask dips and beams cut out at 1.70 s.
- **Recovery**: 0.64 s plain, 1.18 s open. Plain keys: Curls wrists over the mask; stones stack close to torso; wraps settle behind the frame. Open keys: Mask dips into the opening between the horizontal stones; cap bands drift downward as the funnel breathes; he lifts the stones to ready height.
- **Keys**: Six wind-up keys. Five body strike keys: first lock at 0.00 s, wrists turning at 0.45 s, quarter-turn midpoint during the pivot, second lock at 1.10 s, mask dip at 1.70 s. Each pair has its own ignition and cutoff keys. Three keys for each distinct recovery pose set.
- **Rider answer**: Stay in the intersection or cross into the second corridor during the pause. Return through the slack stones.
- **What changes**: III only. Target stays visible.

## Frostpeak Pass: The Winter Sovereign

A crowned figure who keeps a pass long after the road vanished in snow. He wins ground by taking it away, then holds the little space left with the staff in his hand.

- **Look and phases**: MEASURED from EN25: white beard, ice-spire crown, blue fur-lined mantle, armor, a crystal-tipped staff and floating ice diamonds. The staff directs every beam, not his hands alone. Phase I holds it upright as drawn. Phase II, to be drawn: cloak freezes into weighted folds, ice diamonds brace level like spearheads, and he plants the staff low to stand his ground. Phase III splits the ice crown into separate blades above a bowed brow. Set the shoulders down against the staff brace; keep the smaller ice rim already made by F3. Drawn Round 5 EN62-2 kept one spire crown, a level head and the Phase II mantle width (outline overlap with EN62-1 0.78), so Phase III is drawn again: three or more crown blades with visible gaps between them, the head bowed so the crown tips forward of the brow, the staff's heel planted and both shoulders lowered onto it, and the mantle gathered low and narrower than Phase II.
- **Arena**: An open saddle of packed snow, flat and never slick. Slate and old banners stay outside the rim. The phase changes the rim from 8 L to 6.25 L; see F3. Entrance sound is a wind breath cut suddenly short.
- **Fight order**: I: F1, F2, F4. II: F3 once to set the rim, then F4, F2, F6. III: F5, F2, F4, F7. Plain fallback: F2. Signature: F7. First gate cools the banner light and levels the diamonds; F3 warns and shrinks the rim harmlessly. Second gate splits the crown into individual ice blades.
- **Phase pictures and layers**: EN25 upright in I, staff planted and diamonds low against the ice rim in II, separate crown blades and low staff brace in III. Separate arms, staff, diamonds, crown blades, beard, fur, snow front and ice rim.
- **Helpers**: None. F4 launches two low diamonds, not Draugr.
- **Test and first read**: The Mammoth Bull teaches stepping across a dangerous front, and Ice Burrowers teach watching snow instead of looking only at the body. Here the big move is to take the next safe position early, rather than circle the boundary forever. Show the new inner rim before it exists; the old rim is visibly a different thing.
- **Death and reward**: K1 Staff leaves the hand; K2 it pins upright; K3 suspended diamonds stop; K4 crown dims; K5 his cloak drops into clear ice powder; K6 one crystal rings when the figure breaks to frost. The fight pays its experience once when the ring breaks into gems. Pay the clear bonus. First clear: War Bear, ivory white (MO5-3) and Ashen Citadel.

### F1. Boreal Sweep, The Winter Sovereign

- **When**: Any range, once per slot. Face the locked rider; lay the beam's start 40 degrees left of that direction and end 40 degrees right.
- **Tell**: 80-degree Cone to 6.5 L, 1.45 s. A 0.75 L bright preview stripe turns from the start edge to the stop edge inside the fan. Hear ice dragged over stone.
- **Wind-up**: Staff lifted; free hand opens; tip lowers to the start edge; braces the staff in the crook of his thumb; crown and staff freeze in a lead pose.
- **Strike**: 0.75 s, Heavy. A 0.75 L wide fixed-length beam sweeps the marked angle at steady pace; only the beam hurts. Staff fires at the start edge; shoulders follow the ice line; staff clears the middle; staff stops at the far edge.
- **Recovery**: 0.59 s. Hand shakes; tip points down; staff comes back upright.
- **Keys**: Five wind-up keys. At 0.00 s: first beam at the sweep edge. Three recovery keys. Aim the separate staff head and beam at the exact live angle.
- **Rider answer**: Leave the marked fan at the closest side before it sweeps. If beside him, turn behind the staff and return as it lowers.
- **What changes**: Phase I aims the sweep toward the rider's first approach and keeps the calmer full arena.

### F2. Needles in the Snow, The Winter Sovereign

- **When**: Any range, once per slot or fallback. Lock three small impact points: on rider, and 2.2 L to either side of the locked steer line. If still, use the line from lord to rider. Drop any illegal point.
- **Tell**: Three Landing rings of radius 0.85 L, 0.98 s. Blue-white icicle shadows shrink above the danger-colored rings; spokes close inside them. Three evenly spaced thin ticks.
- **Wind-up**: Staff points upward; three shoulder diamonds lift; one hand closes; diamonds hang point-down.
- **Strike**: 0.80 s, Hit. At 0.22 s icicles hit all legal rings; the rain of visible ice fragments within the same disks stays active to 0.76 s, still one hit. Wrist drops; ice points fall; tips hit and smaller pieces scatter; splinters flatten at cutoff. No unmarked shard rays.
- **Recovery**: 0.58 s. Holds the wrist down; opens his fingers; spare diamonds resume circling.
- **Keys**: Four wind-up keys. At 0.22 s: icicles touching snow. Three recovery keys. Paint pointed ice shafts, shadows and non-damaging break separately.
- **Rider answer**: Move along the locked steer line, where the flanking circles are not, or take a visible diagonal.
- **What changes**: Phase II keeps the same ring count, but use legal fit instead of packing the rings against the smaller wall.

### F3. Glacier Draws In, The Winter Sovereign

- **When**: Any range. Once at Phase II entry, after the safe phase break. Do not put it in the repeating loop.
- **Tell**: A non-damaging future Arena rim of radius 6.25 L, concentric with the old 8 L rim, 2.00 s, shown in separated runs and never as a closed line before the wall stands. Broad hollow brackets point inward between the two rims. A thick slow ice crack; no danger fill.
- **Wind-up**: Plants staff; cloak fans; two diamonds draw the new rim; levels both shoulders; breath curls from his beard; head bows as the ice beyond it lifts.
- **Strike**: 0.80 s, no damage. Slabs rise behind the rider after the warning. Staff stays braced; elbows bend; slabs rise; brackets fade. If the rider is still outside, keep the closing sector harmless and passable inward, not outward. No following tell until the rider stands inside or the card falls back to a harmless rim reset.
- **Recovery**: 0.60 s. Looks up; pulls staff from snow; robe straightens. Only the new non-damaging rim remains.
- **Keys**: Six wind-up keys. Harmless ice boundary close cue. Three recovery keys. Plus ice-wall boundary rise, hold and melt after the fight.
- **Rider answer**: Ride inside the brackets early, then use the planted staff as a chance to hit. No damage for being late.
- **What changes**: One shrink only. The third phase breaks his crown, not the rim.

### F4. Low Diamonds, The Winter Sovereign

- **When**: Any range, all phases. Lock two 0.75 L ice cuts from separate low diamonds, each up to 5.5 L: the first follows the rider's locked lateral direction and the second diverges 35 degrees from it, mirrored if needed. The near points stand 1.8 L apart, centre to centre; the space between the cuts counts as the way out only from about 2.3 L along them outward (LR471 (11) point 13). Do not force a rider through the narrow throat if the exterior is the reachable route.
- **Tell**: Two diverging Charge lanes, 0.98 s. FX6-2 chevrons chase along the snow cuts. Hear two thin scratches.
- **Wind-up**: Staff tilts; diamonds lower; wrist twists; diamonds lift just off the ground.
- **Strike**: Up to 0.82 s, Hit. At 0.00 s both 0.5 L deep diamond heads glide at 5.5 L per 0.82 s. Clip each at the first rim stop and cut it off on arrival. Staff accents; facets slide; tips drag wisps; diamonds collapse separately at cutoff.
- **Recovery**: 0.57 s plain, 0.90 s open. Plain keys: Brings diamonds tight over the staff; one boot squares under the cloak; head aligns behind the crystal. Open keys: Staff tilts away from his front and low diamonds drop to either side; beard and chest pulse in the clear space; he rights the staff.
- **Keys**: Four wind-up keys. Staff accent and moving heads start at 0.00 s. Add travel and cutoff keys. Three keys for each distinct recovery pose set.
- **Rider answer**: Cross a short edge or use the widening space between the cuts. The two tips never steer after lock.
- **What changes**: No regular Shatter Shards mutation.

### F5. Glass Faults, The Winter Sovereign

- **When**: Any range, Phase III slot. Lock two 0.9 L ice ridges joining at a right angle, each up to 4.0 L from the shared corner. Place the corner on legal snow near the rider's bearing and angle one arm toward the gate or its nearest legal quarter-turn. Preserve at least one reachable route to the outside of the elbow.
- **Tell**: Two joined Bolt lines forming an elbow, 1.65 s. Fine crystalline segments assemble toward the corner. Dotted inner ticks show the hold when F2 follows. Hear ice sing at two notes.
- **Wind-up**: Staff points down; loose diamonds lift to knee height; wrists twist the staff flat; pushes the staff heel against snow; diamonds line up along the two bands.
- **Strike**: 0.50 s, Crushing once. Both fixed ridges rise and turn live at 0.12 s; they remain active through the strike and its named hold. Staff taps; ridges break through; tips meet; ridges fracture on cutoff. No solid collision.
- **Recovery**: 0.58 s. He leans on the staff; elbow shakes; knees set again while the two live ridges keep their dark edges. Only flakes beyond those edges are harmless.
- **Keys**: Five wind-up keys. At 0.12 s: growing ice ridge contact. Three recovery keys. Both ridges have separate silhouette art.
- **Rider answer**: Cross the nearer edge into the broad outside of the elbow, then read the F2 rings. Do not aim for the joint; it never becomes a gap.
- **What changes**: Phase III only. When followed by F2, both arms stay live for 1.30 s after strike end. Place the rings so the broad outside remains reachable.

### F6. Avalanche Gate, The Winter Sovereign

- **When**: Any range, Phase II only, in the reduced ring. Lock a 120-degree inward arc from radius 6 L to 3.2 L centered near rider bearing, with a 36-degree opening along a legal exit. Rotate the arc if needed. If the gap and arc cannot fit legally, use F2.
- **Tell**: Inward Stampede arc with an open gate, 1.45 s. FX6-8 teeth run inward over the footprint. Hear branch cracks under one ice boom.
- **Wind-up**: Cloak tightens; staff toe lifts; diamonds rise; shoulders lock; staff tips inward.
- **Strike**: 1.45 s, Heavy. At 0.00 s the 0.70 L deep snow front moves from radius 6 L to 3.2 L at 2.8 L per 1.45 s; no rim adjustment in the reduced ring. Staff plants; banks roll; ice ribs bend; wall caves at the inner stop.
- **Recovery**: 0.58 s plain, 0.92 s open. Plain keys: Turns staff upright in front of the face; draws both diamonds close; beard rests against the collar. Open keys: Leans onto a low staff with bare breastplate and bowed crown; diamonds shiver beyond his shoulders; he lifts the staff and narrows the stance.
- **Keys**: Five wind-up keys. Plant and front onset at 0.00 s; key inward rush and collapse. Three keys for each distinct recovery pose set with a shivering hold.
- **Rider answer**: Use the gate while it is broad and stay clear of its edges as it narrows.
- **What changes**: Phase II only. No new solid wall.

### F7. Crown of Rime, The Winter Sovereign

- **When**: Any range, III signature. Leave a center refuge radius 1.8 L and a continuous 75-degree clear wedge on the nearest legal bearing. Mark two bands outside the refuge, split at radius 4.05 L and extending to the 6.25 L rim. The wedge has 0.09 L to spare (MEASURED by the lords checker, `research/round7/reports/gap_recheck_lords/REPORT.md`); a change to this card is checked against the widths again (LR471 (14) point 8).
- **Tell**: Two inward Shockwave bands, outer then inner, 1.65 s. FX6-8 ticks run inward; both outlined bands and the empty wedge lock together. Hear two crown-glass knocks.
- **Wind-up**: Elbows lift; diamonds mark wedge sides; bands brighten; shoulder mantle cracks; shoulders tip; crown leans low.
- **Strike**: 1.50 s, Crushing once. At 0.00 s both elbows snap; outer diamonds dive and the outer band goes live through 0.45 s. At 0.45 s he recoils the staff toward his hip as that band collapses. At 0.90 s shoulders dip and the staff heel sets; inner diamonds hit and the inner band stays live through 1.50 s. At 1.50 s wrists uncurl and the inner crystals shatter. The wedge and refuge never fill.
- **Recovery**: 0.56 s plain, 1.10 s open. Plain keys: Crown rights over the staff crystal; diamonds orbit back across the chest; front elbow closes. Open keys: Both hands brace on an off-center low staff, chest fully open; beard sways as the staff flexes under his breath; he pulls the crown back up.
- **Keys**: Six wind-up keys. Four body keys: outer snap at 0.00 s, hip recoil at 0.45 s, staff plant at 0.90 s, wrist release at 1.50 s. Each band has separate grow, hold and collapse keys. Three keys for each distinct recovery pose set.
- **Rider answer**: Ride the wedge inward and turn into the staff brace without clipping the last band.
- **What changes**: III only. No slick floor or second shrink.

## Ashen Citadel: The Ashen Monarch

The citadel's war king is now a furnace with a man still standing inside it. His lance states the beat; the chained censer makes the rider wait for the answer.

- **Look and phases**: MEASURED from passing EN26 take 2: low battlement helm with a furnace grille, blackened plate, torn scorched cloak, massive ember lance and a chained, spiked iron censer. The picture wins over the earlier move list's lance-only assumption and take 1's high spike crown. Phase I takes the wide lance stance shown. Phase II, to be drawn: the chain tightens and glows in his off hand as the cape drops behind him. Phase III, to be drawn: slits and seams brighten like a bellows, lance low, censer dragged low until it strikes. Do not let the ember art use danger color.
- **Arena**: Basalt furnace yard inside black iron. Molten cracks show beyond the rim; the interior basalt is solid, not a field of surprise fire. Entrance uses a low furnace bell. Each burning front is visible above the floor cracks and below the rider.
- **Fight order**: I: A1, A2, A4. II: A6, A4, A2, A3. III: A5, A4, A6, A7. Plain fallback: A4. Signature: A7. First gate lifts the censer and pulls the chain taut across his chest. Second plants the lance, lights the seams upward and drops the cape to expose the furnace back.
- **Phase pictures and layers**: EN26 passing take 2 wide lance stance in I, raised censer and lifted off shoulder in II, low grille and hanging chain in III. Separate lance, censer, taut and coiled chain, arms, grille, plate seams, cape and heat.
- **Helpers**: None. A4 is the censer's floor cut, not thralls.
- **Test and first read**: The Iron Juggernaut teaches the committed straight charge. The Twin Forge-Wardens teach separating a dangerous hit from the next ranged beat. This fight asks the rider to wait for a delayed return, not spend every safe beat circling. The first censer sweep is single and the first ember fall is announced as two beats from the start.
- **Death and reward**: K1 Grille glow dims; K2 chain falls slack; K3 lance tilts; K4 chest fire exhales harmless black ash; K5 plate sinks to its knees and stills; K6 cape lies with a single ember at its hem. The fight pays its experience once when the ring breaks into gems. Pay the clear bonus. First clear: Wingless Drake in ember red (MO14-2) and Gloaming Glade.

### A1. Furnace Lance, The Ashen Monarch

- **When**: Any range, Phase I on its slot. Lock toward the rider and set the end to 5 L or the first rim stop. Mark a 110-degree rear cone at the predicted stop, radius 1.65 L, pointing directly back along the lane. The stop and cone lock together before the tell.
- **Tell**: Charge lane and endpoint rear Cone, 1.50 s. One long arrow runs forward; two reverse crescent ticks mark the delayed censer sparks behind the stop. Hear furnace breath turn into a metal click, then a low chain rattle.
- **Wind-up**: Lance carried high; gauntlet slides under the shaft; lance lowers as one boot turns; steady point shows under the visor; neck settles below the backplate while the censer hangs.
- **Strike**: Up to 0.82 s, Heavy once. At 0.00 s front knee drives the 1.6 L wide lance front (0.7 L deep, `lord_moving_head_depth_L`) at 5 L per 0.60 s; shorten only its travel at the rim. At the locked stop the heel grinds and the other wrist catches the censer; its rear spark fan goes live within the marked cone for 0.22 s, then dies as the blade tip drops. No hit outside either mark.
- **Recovery**: 0.56 s. Boot plants; point lowers; he lifts lance to guard.
- **Keys**: Five wind-up keys. Knee drive and launch at 0.00 s; at actual endpoint mark the heel brake, fist catch and rear sparks on the same key; add the tip-drop and spark cutoff at stop plus 0.22 s. Three recovery keys.
- **Rider answer**: Cross the lane early and let the rear fan spend before following. The lowered lance gives time to turn in, but this recovery takes normal damage.
- **What changes**: Phase I only. The pointed lance and delayed rear censer fan are two distinct marks under one hit limit.

### A2. Iron Thurible, The Ashen Monarch

- **When**: Within 3.0 L, once per slot. Lock the censer-side arc so its center faces the rider.
- **Tell**: 120-degree Cone out to 3.0 L, 1.50 s. A curved fill swings with a lopsided weight toward the final edge. Hear two loose chain links strike, then one silence.
- **Wind-up**: Opens the censer hand; drags the chain behind his ankle; bends the opposite lance arm in; lets the last loose link fall taut; chain tightens but the ball stays low.
- **Strike**: 0.4 s, Heavy. A 0.6 L diameter hit area follows the censer ball across the fan, clipped to its borders. Wrist twists as censer enters at 0.00 s; chain tightens; weight passes the body; chain reaches full extension.
- **Recovery**: 0.56 s. The weight drops; he gathers one chain loop; his shoulder opens again.
- **Keys**: Five wind-up keys. At 0.00 s: censer contact at near edge. Three recovery keys. Paint the ball and each chain pose separately from the lance hand.
- **Rider answer**: Read the flat chain and keep out of the filled fan until the ball hits floor. Behind the lance arm is an opening.
- **What changes**: The wind-up makes the chain brighter after Phase I. It stays a single swing.

### A3. Bellows Close, The Ashen Monarch

- **When**: Any range, Phase II loop end. Use arena center and the gate axis.
- **Tell**: Two inward-moving Shockwave rings, 1.50 s. The first is an outer dashed stripe, with a preview from radius 6.0 L to 4.5 L. The second is striped twice, from 2.2 L to 1.0 L. Arrows run inward on each; the unfilled middle band is visible. Hear two separate furnace bell notes.
- **Wind-up**: Censer swings inward; free arm tightens; lance butt touches basalt; lets the censer swing clear of the lance; chain bends into a half circle.
- **Strike**: 1.10 s, Heavy. Each moving front is 0.6 L wide. S1, 0.00 to 0.22 s: his boot stamps and the outer front starts; S2, 0.22 to 0.45 s: outer front folds inward to its cutoff; S3, 0.45 to 0.65 s: wrist draws back in the harmless gap; S4, 0.65 to 1.10 s: wrist snaps and the inner front travels to cutoff. Neither front reaches the clear middle band.
- **Recovery**: 0.56 s plain, 0.90 s open. Plain keys: Rotates the lance across the grille; draws the chain against his hip; braces both boots. Open keys: Puts weight on the lance out to one side and drops the chain; the bare grille breathes ember light; he lifts his boots back into guard.
- **Keys**: Five wind-up keys. At 0.00 s: boot stamp, 0.65 s wrist snap. Three keys for each distinct recovery pose set. Plus two separately timed fire fronts.
- **Rider answer**: Settle in the unfilled belt until both beats are spent, then close. The two furnace notes identify the first and second bands.
- **What changes**: Phase II only; no simultaneous ember fall or lance.

### A4. Rake the Furnace, The Ashen Monarch

- **When**: Any range, all phases. Lock a 2 L long by 0.70 L gash along the rider's last tangent, centered at the locked point and clipped to legal basalt.
- **Tell**: 0.96 s. Bolt line with a running tip under the real censer shadow. Hear thin iron rasping.
- **Wind-up**: Drops chain hand; tilts lance; ball pulls the chain straight; wrist loads a yank.
- **Strike**: 0.72 s, Hit. The ball contacts at 0.00 s and drags a 0.65 L deep active head down the gash. Wrist snaps; ball scores the line; cinders trail harmlessly; ball hits its stop.
- **Recovery**: 0.55 s plain, 0.87 s open. Plain keys: Reels the censer close beneath the chest; turns the lance heel inward; resets both guards. Open keys: The trailing ball pulls his off hand low and turns the grille outward; light breathes through the gaps; he hauls the censer in and lifts his head.
- **Keys**: Four wind-up keys. Ball-to-basalt impact at 0.00 s. Key the moving ball and its stop. Three keys for each distinct recovery pose set.
- **Rider answer**: Cross the short side. After A5 stay outside its marked ember disk.
- **What changes**: No helper, shove or damaging trail.

### A5. Ember Litany, The Ashen Monarch

- **When**: Any range, Phase III slot. First group is two radius 0.95 L rings, one on the locked rider and one 2.85 L along their travel line. Second group is two matching rings 2.85 L at right angles to that line, one each side of the locked point (LR471 (11) point 3: both offsets). If still, use the gate line; drop illegal points.
- **Tell**: Four Landing rings in two groups, 1.70 s. FX6-7 closes inside every locked rim. Falling dashes count beats. Dotted outer accents name the first legal ring of group two, the only one that lingers if A4 follows. Hear one high bell then one low.
- **Wind-up**: Lets chain spool around his boot; lifts lance vertically; rents in cloak brighten; warmth gathers low along the lance heel; raises the spear crown toward the roof.
- **Strike**: 1.05 s, Crushing once. At 0.00 s the lance flashes overhand; first embers touch and stay live to 0.30 s; high elbow sinks at cutoff. He drags the butt through a harmless gap, rolls the wrist and snaps the shaft across his knees at 0.75 s to drop the second embers. At 1.05 s his free gauntlet catches the butt as the second set cuts off, except the dotted ring if A4 follows.
- **Recovery**: 0.57 s. Lance holds at ankle; cloak drops; chain untangles. If followed by A4 the dotted ring stays live until 1.32 s after strike end, retaining the active rim and the attack's original one-hit cap.
- **Keys**: Five wind-up keys. At 0.00 and 0.75 s: first and second ember falls. Three recovery keys. Two separate sets of ember streaks and a single short spark spray at each landing.
- **Rider answer**: Turn diagonally off the cross of marked rings, then return after the second pair. Don't spend the first escape turning into the second.
- **What changes**: III only. This lingering ember disk is a named lord attack, not Cinder Fall or a death effect.

### A6. Hung Chain, The Ashen Monarch

- **When**: Any range, II or III. Put a radius 1.4 L disk at the rider and a 100-degree cone to 3.1 L on the opposite side of his facing. Keep a reachable side route clear of both.
- **Tell**: One Landing ring and one reverse Cone, 1.50 s. FX6-7 closes on the disk and a separate crescent builds in the fan. One notch marks the disk, two the sweep. Hear taut chain then lance on a metal stop.
- **Wind-up**: Lifts censer by chain; hangs it vertical; lance turns; chain tenses; off hand drops; rear boot braces.
- **Strike**: 1.35 s, Heavy once. At 0.00 s his lead wrist drops the censer and the disk goes live. At 0.40 s the censer rebounds, the disk clears and rear heel starts turning. At 0.85 s he swings the lance from the hip and its leading head, a 13 degree wedge (0.7 L of arc at the 3.1 L rim, from `lord_moving_head_depth_L`), enters the marked fan. At 1.35 s the opposite elbow catches the shaft at the far edge, ending damage. No chain damage or trail.
- **Recovery**: 0.56 s. Lance draws back; gathers chain links; shoulder lifts.
- **Keys**: Six wind-up keys. Four strike body keys: censer drop at 0.00 s, recoil at 0.40 s, lance entry at 0.85 s and elbow catch at 1.35 s. Separate disk burst and cutoff from lance sweep and edge cutoff. Three recovery keys.
- **Rider answer**: Ride into the clean side and keep the far lance angle in view.
- **What changes**: II onward. Two weapons, no grab.

### A7. Last Draught, The Ashen Monarch

- **When**: Any range, Phase III signature. Lock two inward Stampede funnels on outward axes separated by 125 degrees around arena center. Each starts at the 8 L rim, 2.4 L across, and tapers to 0.9 L across at radius 2.8 L. Lock an unfilled outer route, or travel into the permanently dry center between funnels. Rotate as one pair to a legal fit.
- **Tell**: Two tapered Stampede funnels, 1.70 s. FX6-5 fill runs in from two offset rim gates, one notch on the first and two on the second. The dry hub never fills. Furnace inhales twice.
- **Wind-up**: Grille lights upward; lance seats; chain drapes behind; shoulders pull back; visor lights once; chest drives forward.
- **Strike**: 1.80 s, Crushing once. At 0.00 s the chest jerks and the left shoulder folds; first 0.8 L deep front runs inward at 5.2 L per 0.85 s, narrowing with the funnel. At 0.85 s left shoulder sags and its stop vents harmlessly. At 0.95 s right shoulder follows and sparks rush down the other funnel at the same fixed pace. At 1.80 s both knees soften behind the lance and the second front cuts off. Use legal full radial paths rather than stretching either front to fit the rim.
- **Recovery**: 0.55 s plain, 1.12 s open. Plain keys: Brings the lance upright to frame the grille; winds a chain loop high; chin lowers behind the shaft. Open keys: Bends behind a low lance with slack chain and exposed grille; the grate breathes in dim pulses; he stands and shoulders the lance.
- **Keys**: Six wind-up keys. Four body keys: left heave at 0.00 s, left slump at 0.85 s, right heave at 0.95 s and knee drop at 1.80 s. Two separate front onsets, tapered passages and cutoffs. Three keys for each distinct recovery pose set.
- **Rider answer**: Use the bend between the two offset mouths, not the bright inward flow. The dry hub is a route to the stalled furnace after the second pass.
- **What changes**: III only. No lingering fire or forced movement.

## Gloaming Glade: The Gloaming Queen

A fae queen who treats the glade as a court and the rider as a guest who has overstayed. She offers doubly convincing exits, but never a hidden hit.

- **Look and phases**: Tall, still and severe. A high crown of bleached silver birch splits into two uneven antler-like branches; no deer skull, so she cannot be mistaken for the Warden. Almond-shaped smoke-black veil, silver bark ribs over bruised teal cloth, thorn wand with a hooked bud, long sleeves held up like folded wings. Her left hand carries a small bronze hand mirror. Phase I keeps the broad closed veil and grounded hem. In Phase II the veil parts into two sharp, separate planes with a gap from chin to both tips; lift the thorn train on one side to waist height, leaving the opposite hem low and the true foot shadow open to view. Phase III sheds both veil pieces and lowers the train on both sides across the rosette; expose one continuous flat, dark-glass face with a pale silver-bark frame and no face cloth or human features. All three share the same crown, torso, foot anchor, wand and mirror. Scale the common body to 2.20 L at the crown-to-ground axis; widening the train never shrinks that body or moves its shadow or circles. Apparitions have hollow silhouettes and no foot decal, floor art or light streak that resembles a mark. Use no human baby face or bright toy wings.
- **Arena**: MEASURED from LA7 reference: spiral-carved standing stones, a vine arch, silver-barked roots, bluebells, toadstools and a lily pool enclose a flat teal-green clearing. Keep the pool and stone feet outside the rim. The center holds a moss rosette, not a fake danger mark. Use two hollow stone chimes for entrance. Fairy ring marks are the only hazard that looks like a growing ring of mushrooms.
- **Fight order**: I: G1, G2, G3. II: G4 once per fight on phase entry, then G6, G1, G5. III: G7, G1, G2, G8. Plain fallback: G3. Signature: G8. First gate tears the veil and briers lift her thorn train. Second removes the veil, leaving a dark glass face and rosette train. True shadow always stays visible.
- **Phase pictures and layers**: Grounded veil and hem in I, split veil and thorn train in II, dark glass face and spread train in III. Separate arms, sleeves, crown, veil, glass mask, wand, mirror, train, true shadow and copy layers.
- **Helpers**: Two base Gloam Hounds at most. G4 calls them once. Post-call rest: 1.55 s, one legal Cut-in from the first-born eligible hound. The other paces; neither can hide behind copies. G4 calls the base Cut-in only, with no regular land rule. No illusion dogs, since the body count itself is a tactical read. Called helpers give no experience, no gold and no chest. Kills of helpers still count for weapons that act on a kill.
- **Test and first read**: The Glamour Changeling teaches watching for the [regular origin swap](ENEMIES-behaviours.md#fae-glamour-la7-flanker-skirmisher-and-splitter); the Queen's body copies never use that rule. Ring-Weaver teaches a fairy ring's edges. Here the player reads true shadow and crown before committing. The first G2 shows the full true-origin mark while the copies are still inert. The first illusion can draw attention but never takes aim priority or blocks a weapon.
- **Death and reward**: K1 Wand slips; K2 solid shadow holds as false veils peel off; K3 crown bends toward the pool; K4 silver mask tilts up; K5 sleeves drift empty like faded moth wings; K6 one bluebell bends where her hem stood. The fight pays its experience once when the ring breaks into gems. Pay the clear bonus. First clear: White Hart, ivory white (MO15-1, the working picture, LR233; LR111, working name, not cleared), and Highdawn Terrace. Like every mount, it is a cosmetic look with the same riding stats.

### G1. Thorn Courtesy, The Gloaming Queen

- **When**: Within 2.6 L on its slot. Face the rider and fix the working arm of the wand at lock.
- **Tell**: Cone, 0.93 s. A fine crescent passes through the 110-degree fan from low to high across the bow. Hear one thorn rasp on bronze.
- **Wind-up**: Wand raised vertically like a salute; free arm inclines with the mirror flat; wand lowers behind knee; crown tilts into a rigid half-bow.
- **Strike**: 0.85 s, Hit. Wand flicks a moving 0.55 L deep leading edge of thorns to 2.6 L within that fan. Shoulder leads as a hooked bud breaks the floor; thorns unroll; outer spikes rise; wand stays over her far shoulder as the bloom reaches its far edge. Spent ground disappears behind the edge.
- **Recovery**: 0.53 s. Sleeve folds; crown rises; wand returns upright.
- **Keys**: Four wind-up keys. At 0.00 s: true thorn bud breaking floor. Three recovery keys. Paint the thorns as a separate fan in the danger shape only.
- **Rider answer**: Take the nearer side of the fan and hit her at the end of the bow. Her other hand's mirror does no damage.
- **What changes**: Phase II exposes the true dark feet through the split veil. Same swing, no clone tail strike.

### G2. Mirror Court, The Gloaming Queen

- **When**: Any range on its slot. Place one translucent copy 60 degrees to each side of the line from arena center to the Queen, at radius 4.5 L. If she is centered use the gate axis. Omit each copy that cannot use legal floor. Lock the true line through the rider to first rim stop, using her facing if their points coincide.
- **Tell**: True 0.9 L wide Bolt line from the queen to the rim, 1.55 s, with a bright running spear of light. No floor art, shadow decal, impact cue or sound comes from either copy. One low note sounds from the true queen. Hold both copies inert for the first 0.30 s while the true line is fully visible.
- **Wind-up**: Mirror points at the moss; two hollow figures unfold; real crown tilts to the fixed line; creases sleeve while the true hand stays fixed; only her wand points down its glowing path. Her solid foot shadow never jumps.
- **Strike**: Heavy. The thorn-glass ribbon runs down the one real line at 6.0 L per 0.50 s; strike duration is the marked length divided by that pace (up to 1.34 s). As it travels, glass points stand in the footprint traversed, extending the live area only behind the front. The active line remains outlined and stays live until 0.45 s after the strike ends, from the same hit budget. True wand drives as mirror dips; ribbon runs ahead; copies enact a late empty bow; real shoulder recoils. A copy has no collision and no damage, cannot be targeted by auto-weapons or eat a shot.
- **Recovery**: 0.53 s. Holds mirror low; the two copies fold like wet reflections; queen comes back to guard.
- **Keys**: Five wind-up keys. At 0.00 s: real wand launching ribbon. Three recovery keys. Paint copy-specific hollow crowns and torso silhouettes without floor layers.
- **Rider answer**: Watch the one solid crown and filled warning line. Step away from it, not away from a figure that simply resembles her.
- **What changes**: Phases I and III. Final-phase copies bow later toward the opposite side. They have no floor mark, move no attack origin and are not the regular's Fae Glamour.

### G3. Bad Ground for Dancing, The Gloaming Queen

- **When**: Any range, on its slot or as fallback. Center on the locked rider point within legal floor. Leave a 65-degree gap aimed inward toward the arena center; if centered, aim it toward the gate.
- **Tell**: Fixed thin Landing ring, 0.93 s, centre-line radius 2.4 L and band width 0.65 L (LR471 (11) point 5). Beads travel round both ways and stop at the wide blank gap. Hear bells hanging from a wire.
- **Wind-up**: Points the wand above the rosette; bends wrist; hand mirror turns edge-on; bud touches moss without moving her feet.
- **Strike**: 0.82 s, Hit. Thorn stems and dark bluebells rise at 0.22 s and stand active inside the ring band to 0.80 s. Wand taps; sprouts push; thorns close along the marked arc; clear gaps hold and the rim wilts at cutoff. The band never moves or blocks.
- **Recovery**: 0.53 s plain, 0.85 s open. Plain keys: Flattens the mirror across her ribs; wand rises beside the veil; hem drops to ready height. Open keys: Lets the mirror slip low to reveal the bark ribs; train breathes while the wand stays low; she snaps the mirror back up.
- **Keys**: Four wind-up keys. At 0.22 s: thorn contact. Three keys for each distinct recovery pose set. Plus a separate sprout, thorn, and wilt set.
- **Rider answer**: Stay in the open middle until the ring collapses, or pass through the blank gap. Its flowers never reach into that gap.
- **What changes**: Phase I opens after this ring so the rider can use the route they just read. It does not trap or charm.

### G4. Loose the Pale Hunt, The Gloaming Queen

- **When**: Any range, once on Phase II entry. Where floor permits, call two Gloam Hounds from legal opposite points near the stones at radius 5.5 L.
- **Tell**: Two neutral spawn marks of radius 0.7 L (LR162: three separated arcs and a hollow lip notch), 1.10 s. Pale paw marks stand on the arcs, turn clockwise in place and never fill the centre. Sound: bronze mirror tapped twice and quiet chains unclipping.
- **Wind-up**: Raises mirror like a hunting horn; dips chin; points hooked bud outward; opens free fingers under reflected light.
- **Strike**: 0.40 s, no damage. Mirror tilts; hound forelegs appear; bodies slip into moonlight; she closes the wand hand. Hounds have solid bodies and intact shadows.
- **Recovery**: 0.53 s. Lets mirror hang; watches the hounds; levels crown forward and leaves their separate neutral window.
- **Keys**: Four wind-up keys. Harmless real hound emergence cue. Three recovery keys. Plus a low appearance pose matched to the regular art.
- **Rider answer**: Clear the hounds for a simple duel or spend the window on the exposed queen before their own warned flank attack.
- **What changes**: Phase II only. No links to G2's false bodies.

### G5. Kindly Lie, The Gloaming Queen

- **When**: Any range, Phase II slot. First draw a harmless reflected queen 2.5 L left or right of the real one, whichever side is farthest from the rider; rotate to legal fit. Real queen remains grounded. Real aim goes to the rider's locked point.
- **Tell**: One real 1.15 L radius Landing ring, 1.75 s. Thorn spirals turn inward at the true point. The copy invites only by extending an empty hand: no wand flash, ground mark or sound on it. A low note comes from the true queen.
- **Wind-up**: Real mirror closes along her chest; false figure stretches out an empty hand; true wand hand knots fingers; turns wrist enough to separate true mirror from the false hand; true mirror opens a crack while her crown leans to aim.
- **Strike**: 0.95 s, Crushing once. Wrist brings real mirror upright; false body bows harmlessly; thorns shutter over the disk at 0.28 s and hold there to 0.93 s; false veil folds and the disk goes out. Keep the real rim lit only while active.
- **Recovery**: 0.53 s plain, 1.00 s open. Plain keys: Shuts mirror over the breastbone; raises the wand across it; false silhouette folds and hood settles. Open keys: Lowers the open mirror to her hip and leaves her ribs bare; thorn train breathes as the copy folds; she lifts the wand and draws the mirror back.
- **Keys**: Five wind-up keys. At 0.28 s: real disk shutters. Three keys for each distinct recovery pose set. Plus the false courtier gesture and thorn shutter.
- **Rider answer**: Ignore the offered hand. Trust the ground spiral, step out and turn into the queen's low wand.
- **What changes**: Phase II only. The unmarked pose misdirects attention, never steering or auto-aim. The reflection cannot change the real ring and does not use the regular Fae Glamour.

### G6. Thorn Through Glass, The Gloaming Queen

- **When**: Any range, Phase II only. From the real Queen's mirror, lock a 1 L Bolt line up to 6 L toward the rider or rim. Form one pale false silhouette at a legal 2.2 L offset across the line. Build only a torso pose on this copy.
- **Tell**: One true Bolt line, 1.55 s. Its running tip stays inside a dark fixed outline from the first frame. The copy only lowers its empty sleeve, with no glint, mark, shadow decal or sound. One glass note comes from the true hand.
- **Wind-up**: Mirror rises; wrist rolls; false figure unfolds; wand points through glass; veil drops.
- **Strike**: 1.25 s, Heavy once from 0.00 s. The true wand twists through the mirror as the full line of thorns snaps upright. Her elbow stays low and the opposite shoulder turns while glass shivers. At 1.25 s she draws the mirror in and the line shatters to cutoff. The copy bows with an empty hand; it never touches or attacks.
- **Recovery**: 0.53 s. Wand bows; glass breaks; crown straightens.
- **Keys**: Five wind-up keys. Three strike body keys: wand twist at 0.00 s, shoulder turn mid-hold, mirror draw at 1.25 s. Key glass rise, ripple and shatter on their own layer. Three recovery keys.
- **Rider answer**: Ride across the actual floor mark, not away from the false hand.
- **What changes**: Phase II only. This is a royal reflection, not regular Fae Glamour in `ENEMIES-behaviours.md`. It vanishes on the Queen's first hit or at recovery end, never transfers the origin, and has no collision, targeting, sound, reward or mark.

### G7. Silver Footfall, The Gloaming Queen

- **When**: Any range, Phase III. Choose a legal destination up to 1.8 L toward the locked rider along a straight visible path; shorten to nearest legal stop. Lock a 1.1 L radius disk at the actual endpoint before moving. Two harmless copies track parallel at fixed 1.65 L left and right offsets, normal to the selected path. If stationary use the gate line. Omit each copy whose swept path is not entirely legal.
- **Tell**: One real 1.1 L Landing ring, 1.55 s. FX6-6 ticks converge on the endpoint of the true path. The copies have no floor treatment. One brittle heel click comes from the real Queen.
- **Wind-up**: Train lifts; walk starts; false trains slide out; real heel reaches the endpoint; foot rises over disk. Ease movement between the second and fourth keys over the actual marked distance. At zero distance replace steps with heel and hip shifts, keeping all five keys and the full tell.
- **Strike**: 1.25 s, Heavy once from 0.00 s. Her stamping heel and bent front knee drive the real disk live. She opens the mirror as the planted ankle flexes, then leans onto the opposite hip as the rail drops at strike end. If followed by G1 the disk itself remains live until 1.10 s after strike end; keep its live rim and original one-hit limit.
- **Recovery**: 0.53 s. Heel rises; thorn rail flexes; veil settles.
- **Keys**: Five wind-up keys. Three strike body keys: heel stamp at 0.00 s, mirror opening mid-hold and hip shift at 1.25 s. Give the real disk its own activation and cutoff. Three recovery keys.
- **Rider answer**: Read the true shadow then take the valid path around the life of the disk and the next fan.
- **What changes**: III only; no teleport or hidden target.

### G8. Last Court, The Gloaming Queen

- **When**: Any range, Phase III signature. About the rosette lock two 110-degree sectors to radius 5.5 L, axes 145 degrees apart, with center refuge radius 1.65 L. Rotate to keep a reachable clear seam through both; the 35-degree seam counts only from 3.5 L from the rosette outward, the 105-degree seam along its whole length (LR471 (11) point 11). For each gap use one fake torso outside both true marks if legal, otherwise omit it.
- **Tell**: Two real Cone marks, 1.75 s. One crescent identifies the first and two the second; both lock immediately. Only the Queen's solid shadow anchors the real body. Unmarked copies bow silently, with no weapon or ground effect. Hear one viola rasp and one mirror ring from the Queen.
- **Wind-up**: Sleeves open; shadow grows; copies bow; veil lifts; mirror turns; opposite thorn arm cocks.
- **Strike**: 1.85 s, Crushing once. At 0.00 s she bows into the lead shoulder and the true wand sends a 0.7 L deep front toward 5.5 L; at 0.75 s she closes the lead sleeve and that front cuts out. During the gap her stance unwinds as bodies bow harmlessly. At 1.10 s she bows from the opposite hip and launches the other front at the same pace. At 1.85 s elbows come together and the second front ends. Place legal full sectors or clip only edge pixels without stretching the time.
- **Recovery**: 0.53 s plain, 1.05 s open. Plain keys: Folds mirror and wand across her sternum; draws train close to heels; crown returns level. Open keys: Mirror hangs beside a low hand and the glass face is fully open; veil fragments and train breathe around the fixed shadow; she stands tall and raises both hands.
- **Keys**: Six wind-up keys. Four strike body keys: lead bow at 0.00 s, sleeve close at 0.75 s, opposite bow at 1.10 s and elbows close at 1.85 s. Two real front launch, travel and cutoff sets; harmless copy bows have no FX. Three keys for each distinct recovery pose set.
- **Rider answer**: Use the clear seam for both fronts, or refuge if already close. Ignore all unmarked bows.
- **What changes**: Phase III only; no relocking, origin swap or regular Fae Glamour.

## Highdawn Terrace: The Dawn Archon

The last lord commands a host that has kept watch so long it no longer admits anyone through. It brings the terrace itself to attention, holds the rider to its order, and only then steps down from the light.

- **Look and phases, to be drawn**: A severe living statue, dark-veined white marble in aged gold and blue-grey plate, no open human face. Closed rectangular visor with a single slit, heavy straight execution spear, two folded wings of thin stone blades and a detached double halo marked like a surveyor's circle. Pale stone wing structure must read above the ground even with its white colonnades. Phase I is upright and almost still, wings folded below the halo. Phase II opens the wings into two architecturally straight halves, halo rings side by side, with a darker under-wing. Phase III brings the wings low, splits the upper halo into three moving arcs, and crouches it on a wing and a knee between moves. The lower halo ring stays whole; only the upper ring becomes three separate arcs with clear gaps (drawn Round 5 EN41-3 kept two whole rings and is edited for this alone). Not a towering glowy human, baby angel or winged queen.
- **Arena**: MEASURED from LA8 reference: blue-grey marble with thin gold inlay, colonnades, azure pools, golden birch planters and balustrades over cloud. Put the Archon on the entrance steps at 15:00; the walk down is part of the warning, never an attack. Fight on the open marble. Pools, trees, columns and drop stay outside the arena. Paint the gold inlay much quieter than marks. Entrance sound: one held chord of a low choir that cuts to stone footfalls.
- **Fight order**: I: R1, R2, R7, R3. II: R4, R7, R3, R5. III: R8, R7, R2, R6. Plain fallback: R7. Signature: R6. First gate opens both wings and aligns the two survey rings. Second kneels it on one wing and splits the upper halo into three arcs. R6 comes from fixed inlay, not an instant move.
- **Phase pictures and layers**: Folded stone wings and stacked rings in I, squared wings with dark undersides and side-by-side rings in II, low wing and split arcs in III. Separate arms, spear, visor, wings and blade tips, halo segments and floor inlay.
- **Helpers**: None. R4 is the Archon's floor sentence, not living soldiers.
- **Test and first read**: Choir Cantors teach straight warning lines; Dawn Lancers teach committed lanes; Gate Prelates announce a formation before its bodies move. The [Judicator of the Gate](ENEMIES-elites.md#judgment-halberd-cross-judicator-of-the-gate) teaches the cardinal Shock-Cross and its veteran 45-degree follow-up. The [Chime Caller](ENEMIES-elites.md#resonant-chime-staff-chime-caller) teaches a different answer: use the open notch of the 240-degree Bell-Arc to break the planted Resonant Chime-Staff before it pulses. If the staff survives the first pulse, the veteran's separately warned 120-degree Harmonic Echo-Ring covers that notch. The Archon's patterns come from the arena itself and have no breakable support. Read the blank quadrant before R2's fixed cross fires; in Phase III, R6 asks the rider to reach the central refuge or cross a spent edge before the second pair fires. First-time readers need to see the phase break, strike order and unfilled route without memorizing the floor art.
- **Death and reward**: K1 Set the spear butt quietly on the inlay; K2 one wing braces; K3 the other wing bows to the floor; K4 three halo arcs settle above the lowered helm; K5 white stone flakes to soft gold-grey dust; K6 the wings and cloud shadows dissolve and the morning floor is still. No flare or fall into clouds. The fight pays its experience once when the ring breaks into gems. Pay the clear bonus. First clear: Gryphon, pale grey (MO12-3), and game completion. No ninth land.

### R1. Justiciar Point, The Dawn Archon

- **When**: Any range, on its slot or fallback. Lock the line from its front foot through the rider. The body steps up to 0.65 L inside that lane if the rim permits, and never crosses it.
- **Tell**: 1.1 L wide Bolt line to 5.2 L, 1.60 s. Straight rectangular arrowheads gather from spear to stop line. A two-note slide of metal on marble.
- **Wind-up**: Spear vertical; front heel sets; tip folds to waist height; tilts visor down over the line; braced wing rolls outward; head aligns exactly behind the shaft.
- **Strike**: 0.45 s, Heavy. Spear drives a bright straight head down the marked line, only the moving head (0.7 L deep, `lord_moving_head_depth_L`) hurts. Heel moves as light leaves the tip; arm drives into line; light runs on ahead; point falls. No additional wing hit.
- **Recovery**: 0.50 s. Elbows fold; front wing dips; body straightens.
- **Keys**: Six wind-up keys. At 0.00 s: light leaving spear tip. Three recovery keys. Separate precisely aimed shaft and light.
- **Rider answer**: Cross the line, then ride back toward the low wing and spear hand.
- **What changes**: Wings unfold at later gates but spear tracking, speed and hit class do not change.

### R2. Divide the Terrace, The Dawn Archon

- **When**: Any range, once per slot. Center on arena center, axes along and across the gate line. In Phase III rotate the full cross 45 degrees around the same center; never rotate after the tell starts. A blank quadrant counts as the way out only from 2.1 L from the centre outward (LR471 (11) point 13).
- **Tell**: Four radial 0.85 L Bolt lines, 1.60 s. Running tiles fill from center outward. Four soft choir notes rise together and stop.
- **Wind-up**: Holds the spear upright; lifts the free arm; halo tilts horizontal; locks the upper arc before the lower one falls; free palm sets the fourth light; four rays show exact alignments beneath the halo.
- **Strike**: 0.5 s, Heavy. At 0.25 s all four center-to-rim rays light together and stay live within the warned lines through strike end. Spear heel taps stone; halo flattens; rays reach the rim; halo turns upright.
- **Recovery**: 0.50 s. Wings ease down; free forearm falls; spear returns level.
- **Keys**: Six wind-up keys. At 0.25 s: all four rays igniting. Three recovery keys. With one ray art piece aimed on four axes.
- **Rider answer**: Step into any blank quadrant. In the final phase, read the mark instead of trusting the gold inlay.
- **What changes**: Final cross is rotated, never faster or broader. Still one damage event.

### R3. Procession of Blades, The Dawn Archon

- **When**: Any range, once per slot. Select the nearer of the fixed cardinal or diagonal arena axes that gives a legal safe route. Set a pair of parallel 1.25 L strips, each with its center 2 L off that axis, both traversing opposite ways across their rim-to-rim chords.
- **Tell**: Two Stampede lanes, 1.60 s. Dark outlines show both borders; stripes travel in opposite directions. The wide middle aisle stays clear. Hear a stone tread at each starting edge and show matching edge arrows if needed.
- **Wind-up**: Brings spear across the chest; looks to one end; spreads both hands around the shaft; pinches the free hand and lowers both wing tips; lower halo sets; wings tilt into matching slopes.
- **Strike**: 1.0 s, Heavy. Two rows of pale stone blades advance at steady pace through the lanes, from opposite ends. The moving fronts alone hurt, each 0.8 L deep. Hand opens as first blades rise at both entry edges; blades travel inward; both fronts cross the floor; last blades sink at the opposite rim. Blades are effects, not helper enemies.
- **Recovery**: 0.50 s plain, 0.84 s open. Plain keys: Closes the hand across the spear; wing edges fold across the visor; spear levels behind the blades. Open keys: Wing edges hang wide and expose the chest; lower ring turns and wing blades breathe; it lifts the spear back through center.
- **Keys**: Six wind-up keys. At 0.00 s: two leading rows break from the floor. Three keys for each distinct recovery pose set. Plus blades rising, traveling and sinking.
- **Rider answer**: Slip into the empty aisle or outside both lanes. Ride toward the Archon only after the nearer front goes by.
- **What changes**: In II use the diagonal instead of the I cardinal axis when safe. Always mark the full lanes first.

### R4. Marble Sentence, The Dawn Archon

- **When**: Any range, Phase II only. Lock four adjacent 2.25 L square slabs in a checkerboard around a legal interior point near the locked rider bearing. Pick a legal gate-aligned or diagonal layout. Opposite corners pair by beat; keep a verified exterior route as well as the marked off-beat squares. No part of a slab crosses the rim.
- **Tell**: Four square Landing patches, 1.60 s. FX6-5 fills each toward its corners: one bar for the first opposite pair, two slotted bars for the second. Hear two stone hammer strokes.
- **Wind-up**: Spear traces floor; wings open; lower halo squares; first wing lifts; opposite wing sets edge; spear points down.
- **Strike**: 1.45 s, Heavy once. At 0.00 s one wing stamps and the first opposite pair rises instantly, live through 0.65 s. At 0.65 s it lowers and the Archon turns the spear across its hips. At 0.78 s the other wing stamps, lifting the other pair through 1.45 s. At 1.45 s the second wing retracts and both slabs drop flush. A slab does not block bodies.
- **Recovery**: 0.50 s. Wing edges tuck; spear tip lifts; lower halo rolls level.
- **Keys**: Six wind-up keys. Four strike body keys: first stamp at 0.00 s, pivot at 0.65 s, second stamp at 0.78 s and wing retraction at 1.45 s. Each of four floor panels has a lift and a drop key tied to its pair. Three recovery keys.
- **Rider answer**: Exit the marked square toward dry exterior, or use a second-beat slab only if the first pair will be reachable before that slab activates. Staying outside all four is always valid.
- **What changes**: Phase II only. The Archon judges with four marble slabs, not a living guard or flier.

### R5. The Three Edicts, The Dawn Archon

- **When**: Any range, Phase II only. Mark three sides of an equilateral triangle centered in the arena, with vertices at radius 4.8 L. Align a vertex with the locked rider bearing, or with the gate if the rider is at center. Number sides clockwise from that vertex. Show all three before activation.
- **Tell**: Three 0.85 L Bolt line segments, 1.60 s. One, two, and three dashes travel toward their far vertex. A rising set of three different choir notes. Triangle interior and exterior are unfilled.
- **Wind-up**: Spear held low; first notch lights on the unbroken halo; second notch turns into line; spear heel centers over the first point; last notch locks as wings brace.
- **Strike**: 1.20 s, Heavy. S1, 0.00 to 0.25 s: spear points down and side one lights; S2, 0.25 to 0.45 s: halo turns, no side active; S3, 0.45 to 0.90 s: wings turn as side two lights, then it goes harmless at 0.70 s; S4, 0.90 to 1.20 s: spear roots as side three lights, harmless after 1.15 s. Live sides end at their vertices, not past them.
- **Recovery**: 0.50 s plain, 1.00 s open. Plain keys: Frees spear heel and turns it across the visor; wings square together; unbroken rings center. Open keys: One knee bends and both wings brace to the sides, exposing the visor; notches move slowly round the unbroken halo; it rises through the freed spear.
- **Keys**: Five wind-up keys. At 0.00, 0.45 and 0.90 s: three sides. Three keys for each distinct recovery pose set. Use named beats for 3 separately controlled line films.
- **Rider answer**: Get off your first line and hold a clear region until all three notes spend themselves. The boss can be reached from the stable triangle interior during recovery.
- **What changes**: Phase II only. The unbroken halo uses notches to show the order. There is no hidden fourth side.

### R6. First Light, The Dawn Archon

- **When**: Any range, Phase III slot. Use the fixed arena center and its floor inlay as the source, not the Archon's position. It plants where the slot starts. Align a four-sector fan along one of the four fixed arena axes (the gate line, the line across it, and the two diagonals): the one nearest the bearing from the arena's centre to the rider when the tell starts that still passes the room-to-answer check (LR29); a tie goes to the gate line, then clockwise. A rider exactly on the centre counts as a tie between all four axes. The axis never turns after the tell starts, and it is the centre line of the first pair (`LR100`). Four alternating sectors, each 90 degrees from center to rim. Mark the first opposite pair and outline the later opposite pair with separate dashes. The later pair is a preview (`mark_state` = `preview`) until the first pair has struck: its outline alone, at the footprint it will have when live, with no wash, no solid edge and no front, so it does not close floor on the first beat (LR471 (2) point 2). The first gaps, the floor under that preview, are the way out of the first beat, and they count from the refuge edge outward (LR471 (2) points 3 and 4). Leave a refuge of radius 1.5 L at the center, never marked and never damaging.
- **Tell**: Four Cone marks in two opposite pairs, 1.90 s before the first blow. Pair one has one set of moving ticks. Pair two has two sets of hollow ticks and a longer travel preview. The second pair starts filling only after the first has resolved. UNKNOWN until it is drawn: whether dashes at the grown footprint, lying 0.94 L inside the first pair's wash along each edge, read cleanly; it is judged on R6's own sheet before the build (LR471 (2)). Show both patterns at the start, with no pure white flash. Hear a low chord, a clear rest, then another chord a step higher.
- **Wind-up**: Raises spear haft; kneels on a wing; halo arcs align as gateposts; both wing hinges widen; spear point dips over the intact visor; visor lifts and the wings show both first gaps plainly.
- **Strike**: 2.70 s minimum, Crushing once. S1, 0.00 to 0.12 s: left wing stamps and the first sectors sweep from the refuge at the inlay; S2, 0.12 to 0.35 s: first fronts reach the rim and go out; S3, 0.35 to 2.35 s: both arms hang, spent sectors unfill, and the later pair retains two moving ticks; S4, 2.35 to 2.70 s: opposite wing stamps and the second sectors sweep out. The 2.00 s handover is fully harmless. Before locking the initial tell, take the longer of 2.00 s and the longest legal side-step at starting speed plus the read margin. Check from every point in the first safe pair, including the rim. If longer than 2.00 s, extend S3, delay S4 and show that timing from the initial tell.
- **Recovery**: 0.50 s plain, 1.40 s open. Plain keys: Tucks both wings against the spear; raises it across the visor; arcs settle behind the head. Open keys: Kneels with wing blades spread on the floor and bare visor; the arcs drift as the chest breathes; it pushes upright on the spear. No ray follows through the refuge.
- **Keys**: Six wind-up keys. At 0.00 s and at the first beat end plus the locked handover: two wing stamps. Loop a 0.20 s wing-tip and cloth breath between the first cutoff and the last 0.30 s of the handover; transition into the final arm reel over that last fixed 0.30 s. If the handover extends, repeat the breathing loop instead of stretching its keys. Three keys for each distinct recovery pose set. Separate wedge, live rim and unfilled refuge.
- **Rider answer**: Ride straight to the open refuge if close, or step into a first gap and cross back over a spent edge before its second pair fires. The sure test is the ordered movement, not finding a pixel on the floor.
- **What changes**: Final phase only. It has the longest read and return window, not the shortest. Nothing at the end of the attack can hit a full-health knight twice.

### R7. Hinge Line, The Dawn Archon

- **When**: Any range, all phases. From the inlaid hinge closest to the rider lock a 0.7 L wide, 4.4 L line along the nearest legal cardinal. Clip at rim; leave at least one clear side.
- **Tell**: 0.90 s. Rectangular tip runs along the Bolt line; hear a high stone click.
- **Wind-up**: Hinge brightens; spear heel rises; halo notch closes; heel holds over stone.
- **Strike**: Up to 0.94 s, Hit. At 0.00 s heel breaks the seam; a 0.60 L deep front runs at 4.4 L per 0.94 s. At a rim stop, end on arrival without slowing. Heel sets; seam advances; stone hinges; inlay shuts at the actual cutoff.
- **Recovery**: 0.50 s. Heel lifts; marble settles; halo opens.
- **Keys**: Four wind-up keys, ending with the heel poised over stone. Seam impact at 0.00 s, passage and cutoff keys. Three recovery keys.
- **Rider answer**: Cross the short side. After R8 stay clear of its already-live quarter.
- **What changes**: No mobility effect or calling soldiers.

### R8. A Terrace Apart, The Dawn Archon

- **When**: Any range, III. From the inlay lock two opposing 75-degree sectors from radius 2.1 to 7.8 L, on the fixed arena axis chosen as R6 chooses it (`LR100`); the axis is the centre line of the two sectors. The dotted sector, the one that lingers into R7, is the one on the rider's side at the lock; if the rider stands inside 2.1 L of the centre it is the sector nearer the gate, or, on the axis across the gate line, the one first met going clockwise from the gate. Empty connecting quarters stay open across the active pattern and following R7.
- **Tell**: Two opposed, hollow-centered Cone sectors, 1.60 s. Crescents run outward; dotted inner ticks mark the sector that lingers into R7. Hear a bass chord and two heel clicks.
- **Wind-up**: Spear braces; wings fold low; arcs align; dark membrane rises; first arc stops; second sets.
- **Strike**: 1.45 s, Heavy once. At 0.00 s both wing tips hit and the full sectors go live together. At mid-hold the Archon leans over a planted spear as the arc over the dotted sector settles. At 1.45 s it lifts the undotted wing and that sector drops away. The dotted sector stays live for another 1.24 s if followed by R7; its floor light unthreads on its own cutoff as the Archon recovers. Same one-hit cap, no push or blocker.
- **Recovery**: 0.50 s. Lower wing folds; hip rises; spear lifts to guard.
- **Keys**: Six wind-up keys. Three strike body keys: both tips at 0.00 s, spear lean mid-hold, undotted wing lift at 1.45 s. Three FX keys per sector: onset, live veneer and cutoff. The dotted cutoff is on the floor layer after the named hold, never a second body impact. Three recovery keys.
- **Rider answer**: Take the empty connector. If hinge line threatens one edge, use the checked edge that avoids marble.
- **What changes**: III only; live veneer has no collision.

## What each lord asks of the rider

| Lord | Main read and action | Expected difficulty, with suitable ranks |
|---|---|---|
| Castellan Vane | Lane edges and a gate in the pikes; cross, turn and punish. | The gentlest lord, still a step above the Keep's earlier bosses. |
| The Horned Warden | Flanking wolves, a root breach, and a late rooted fork; clear a flank or take the open notch. | More pressure than Vane, less room pressure than the Baron. |
| The Drowned Baron | Curved wakes, a two-way surge, and a branching gutter to take the long way around. | A step up in timing and route choice, slower than the Pharaoh. |
| Pharaoh of Dust | Pillar beams, one sand bank, then paired corridors turning at a right angle. | A step up in precision; fewer tight-space decisions than Frostpeak. |
| The Winter Sovereign | A permanently smaller arena, then short turns through ice paths. | Harder than Pharaoh because position matters sooner, slower than the Monarch. |
| The Ashen Monarch | A second attack beat after the first seems spent. | Fastest rhythm so far; a missed second beat is more costly than on Frostpeak. |
| The Gloaming Queen | Real shadow and mark versus false court; choose which threat to trust. | Later cues come with less down time, but the authentic mark always appears in full. |
| The Dawn Archon | Ordered geometry, formation lanes and a safe place for each beat. | The hardest fight in the game. Hardest decisions, clearest long tells. |

## Fight tempo

MEASURED from the planned schedule, not player data. The script runs four loops per phase, plus the 3.0 s entrance, both 2.0 s gate breaks, the first-loop tell extension, and one-time F3 and G4. It counts the union of the times when any harmful area is live or visibly warning for a future impact, never counting an overlapping floor twice. R6's handover does not deal damage; the later quarters are already under warning and count. Helper tells and strikes count, but their entry and recovery do not. Use one eligible helper attack per call for this comparable benchmark; the Warden can sometimes fit a second. Full-length travel is assumed for capped attacks, except G2 uses an 8 L reference line. No approach delays, dropped placements, menus, revives or victory animation. Real fight duration, threat share and actual health lost are UNKNOWN until play.

Use the exact evenly stepped base rest: 0.65 s less 0.25 s multiplied by the fraction of the seven steps between the Keep and the present land. The table rounds the durations only for display. Average tell includes neutral scene cues where scheduled and the first-loop extension. Open shares are for the repeating phases, without their one-time entry, break and first-loop extra warning. Target kill clocks are the total at right rounded to the nearest 5 s for balance tuning, not a win timer.

| Lord | Average tell, s | Base rest, s | Time under threat | Script clock, s | Loop seconds I / II / III | Loop open I / II / III |
|---|---:|---:|---:|---:|---|---|
| 1. Castellan Vane | 1.21 | 0.650 | 41.9% | 132.4 | 9.80 / 11.22 / 10.18 | 13.9% / 12.1% / 13.8% |
| 2. The Horned Warden | 1.23 | 0.614 | 43.9% | 135.6 | 9.43 / 11.71 / 10.85 | 11.9% / 9.7% / 11.5% |
| 3. The Drowned Baron | 1.28 | 0.579 | 54.7% | 132.3 | 9.38 / 10.71 / 11.09 | 11.8% / 10.5% / 10.5% |
| 4. Pharaoh of Dust | 1.34 | 0.543 | 60.4% | 155.3 | 9.98 / 12.36 / 14.58 | 10.2% / 8.1% / 8.1% |
| 5. The Winter Sovereign | 1.24 | 0.507 | 61.7% | 144.2 | 9.37 / 10.07 / 13.74 | 9.6% / 9.1% / 8.0% |
| 6. The Ashen Monarch | 1.40 | 0.471 | 67.0% | 160.6 | 9.30 / 13.49 / 15.47 | 9.4% / 6.7% / 7.2% |
| 7. The Gloaming Queen | 1.35 | 0.436 | 69.0% | 148.7 | 8.96 / 10.65 / 14.78 | 9.5% / 9.4% / 7.1% |
| 8. The Dawn Archon | 1.47 | 0.400 | 70.1% | 179.8 | 12.53 / 14.39 / 16.09 | 6.7% / 6.9% / 8.7% |

## What is to be drawn

MEASURED: Six lord bases are already drawn (EN6 and EN22 through EN26). EN6 alone shows three phase poses; republish those as turn references before adding the back view. Two whole lord bases are to be drawn (LA7 and LA8). None of the 55 complete keyed attack clips, end-of-fight shots or back three-quarter views is treated as drawn or approved. Draw march, phase-break and defeat sets as well as the attack-specific keys. Those clips use layered motion; the count of full sprites depends on Vane's facing trial.

Paint every planned contact and recovery, not an identical count for each attack. Do not shrink the warning or remove a visible pose to hit an art count. For the drawing team the list below identifies a distinct shot for every attack; the per-lord phase-and-layer line is the cut list.

For each attack ID below show its last wind-up pose with full tell, an early contact pose with the exact active mark, and its open or closed ending. For multi-beat strikes show each beat and its cutoff. For each dual-mode recovery card show a plain guard pose set and an open exposed pose set. Draw loose weapons, beams, haze and floor marks as separate parts. Include panels at actual phone game size with a mounted knight, crowded player effects, high-contrast ground, and no color to prove the silhouette and direction carry the read.

| Lord / drawing | Phase looks and changes to show | Attack moments to show beside the pose panels |
|---|---|---|
| Vane, EN6 passing take 2 | Full helm and plaque; face under cropped crest and low halberd; bare cropped hair, mail and short thrust; haft break. | V1 fan crossing the knee; V2 narrow thrust; V3 paving seam, pikes up and down with clear gap; V4 endpoint and skid; V5 reverse fill and hook; V6 hollow Rammer entries separate from the pikes. |
| Warden, EN22 | Upright poleaxe; rooted low mantle; shorn shoulder and buried crown. | W1 terminal fork notch and brake; W2 outer hook and inner pocket; W3 root breach and harmless flattening; W4 wolf entry; W5 soil split; W6 planted V-fork and buried crown. |
| Baron, EN23 | Shouldered anchor; half-sunk crown and dragging cape; exposed drained stone and knee. | B1 flukes in the disk; B2 wedge in closing water; B3 staggered mud jets; B4 bowed wakes from the visible anchor; B5 outward wake and inward drain; B6 dry branches around the T-gutter. |
| Pharaoh, EN24 | Upright pillars and broad funnel; canted pillars and low funnel; horizontal pillars and crossed light. | D1 static twin beams; D2 single sand bank; D3 seam and emergence; D4 sand jaw; D5 crossed beams; D6 two grit disks; D7 paired Bolt corridors, 90-degree pivot and both cutoffs. |
| Sovereign, EN25 | Upright staff and high diamonds; planted staff and low diamonds; split crown at fixed ice rim. | F1 travelling beam angle; F2 shadows and ice fragments; F3 inward brackets; F4 diverging diamond cuts; F5 right-angle faults; F6 Phase II broken snow arc; F7 shoulders and staff across the ordered ice bands. |
| Monarch, EN26 passing take 2 | Battlement grille and lance; raised censer and taut chain; lit low grille and open seams. | A1 stop and rear spark fan; A2 chain and censer swing; A3 inward bands; A4 scored basalt; A5 both ember drops; A6 wrist drop and lance turn; A7 tapered fronts and the dry hub. |
| Gloaming Queen, to be drawn | Solid dark shadow against three looks: grounded veil, split veil with train, unveiled glass mask. | G1 thorn bow; G2 true line and late torso bows; G3 open ring; G4 solid hounds; G5 true shutter and unmarked false hand; G6 Phase II mirror line and torso bow; G7 heel and parallel body offsets; G8 both real bows and cutoffs. Copies never get floor art. |
| Dawn Archon, to be drawn | Folded wings and stacked rings; squared wings with dark undersides; low knee and broken halo arcs. | R1 spear travel; R2 cardinal and diagonal crosses; R3 twin processions; R4 wing-stamped checkerboard slabs; R5 Phase II halo notches and numbered sides; R6 fixed center, looping handover and refuge; R7 marked hinge; R8 spent and lingering sectors with independent cutoff. |

Shared art, to be drawn: Cone and Arena ring references, including the ring breaking into experience gems; arrow and hollow entry variations that follow FX6; non-damaging reset hatch, distant source edge marker, and both stage clear and phase break treatment in portrait, sideways and iPad. UNKNOWN until play review: phone floor coverage and measured visible warning time at starting speed, loaded atlas limits, and whether extra lord facing improves the read enough to warrant painting it. Do not substitute a less readable pose for a smaller asset.

Attacks from behind (PROPOSAL): none are drawn until the Vane play review answers this. On the playable Vane build, upright phone, log every tell with the rider's bearing at lock (up-screen half or down-screen half) and whether the rider was hit; and show reviewers 12 Vane wind-up clips with marks hidden, 6 with the rider up-screen and 6 down-screen, each naming the strike direction as one of 8 compass points. Reopen attacks from behind if, over at least 200 tells in each half, the hit rate with the rider up-screen is 10 points or more above the down-screen rate, or if up-screen clips are named correctly 20 points or more less often than down-screen clips. Otherwise back views stay bodies only.

### Back-view size check and crosswalk

PROPOSAL, EN42 and later facing pairs: The rear body must be within 5% of the same phase's front body height when both are on the same authored scale. Match the pose and camera tilt, turn only the facing, and keep both on an untrimmed canvas with the same ground pivot and scale reference. Set one uniform scale factor from the front so the front body is 2.20 L (212.08 px on upright phone at 96.4 px/L); apply that same factor to the rear. Measure the vertical distance from the top of the head, headgear or attached crown to the lowest planted sole, or to the base of the central funnel or grounded hem for floating bodies. Mark the two endpoints on the clean asset; confirm they touch the body at alpha 128 or higher. Ignore separate gear, raised hands, detached effects and halos, wing-tip overhang and trailing roots. Pass when the absolute difference is at most 5% of the front body height (10.604 px at phone scale; 201.476 to 222.684 px before rounding). Never fit each cut-out to 212 px before comparing it. Without a shared scale, record UNKNOWN for the size gate and obtain an untrimmed registered pair; same canvas dimensions or a tight crop alone are not proof of matching scale. For the LB1 4:3 review export, expand both transparent canvases to the same 4:3 size around the shared ground pivot without stretching or separately zooming them.

PROPOSAL, separate greyscale read: Use the clean rear on its land floor beside KN1-1 at 165 by 91 px in a native-pixel upright-phone crop. Use `research/round6/tools/back_plate.py` for the static plates. For EN42 show the guard and wind-up in separate plates; without direction labels, a reviewer calls the projected halberd axis (upright on EN42-1; up-right on EN42-2). Tick the corresponding front's parts and handedness separately. The V2 lane is its own floor layer in the motion/play test, not painted into the EN42-2 cut-out; the static plate has no lane and cannot pass the timing or alignment test. Where a front/rear pair is available at registered scale, keep that scale on both views shown for the comparison. A single-body plate fitted to 212 px checks readability, not scale drift.

STATED, Round 5 decision report, `Lords from behind`: The artwork dispositions below are for body references, not a renewed EN42 pass or approval to draw rear attacks. Pass means keep the body reference. Fix is the agreed artwork change; the Winter Sovereign's fix waits for the playable trial. MEASURED, separate height screening: Compare at equal projected body length using the marked head-to-sole centreline (including the hip and knee where visible), or head-to-centre funnel/hem for floating bodies. `Sensitive` means moving landmark coordinates by up to 1% of their alpha-box axes can cross the 5% threshold. These screens cannot pass the registered height gate or trigger extra retakes by themselves. The raw spans, projected numbers and source files are in `research/round6/backs/height-results.csv`.

| LB set | Rear tile | Lord | Phase | Front tile | Height screen | Body reference |
|---|---|---|---|---|---|---|
| LB1 | LB1-1 | Castellan Vane | I | EN6-1 (take 2) | Within | Pass |
| LB1 | LB1-2 | Castellan Vane | II | EN6-2 (take 2) | Within | Pass |
| LB1 | LB1-3 | Castellan Vane | III | EN6-3 (take 2) | Outside, sensitive | Fix: battle-broken short haft |
| LB2 | LB2-1 | The Horned Warden | I | EN22-4 | Outside | Pass |
| LB2 | LB2-2 | The Horned Warden | II | EN59-1 | Outside | Fix: separate axe head from rooted mantle |
| LB2 | LB2-3 | The Horned Warden | III | EN59-2 | Outside | Fix: low crown and resting axe pose |
| LB3 | LB3-1 | The Drowned Baron | I | EN23-4 | Within, sensitive | Pass |
| LB3 | LB3-2 | The Drowned Baron | II | EN60-1 | Outside | Pass |
| LB3 | LB3-3 | The Drowned Baron | III | EN60-2 | Within, sensitive | Pass |
| LB4 | LB4-1 | Pharaoh of Dust | I | EN24-4 | Within | Pass |
| LB4 | LB4-2 | Pharaoh of Dust | II | EN61-1 | Within | Pass |
| LB4 | LB4-3 | Pharaoh of Dust | III | EN61-2 | Within | Pass |
| LB5 | LB5-1 | The Winter Sovereign | I | EN25-4 | Within, sensitive | Hold: staff-hand fix only if rear bodies pass play |
| LB5 | LB5-2 | The Winter Sovereign | II | EN62-1 | Outside | Hold: staff-hand fix only if rear bodies pass play |
| LB5 | LB5-3 | The Winter Sovereign | III | EN62-2 | Within, sensitive | Hold: staff-hand fix only if rear bodies pass play |
| LB6 | LB6-1 | The Ashen Monarch | I | EN26-4 (take 2) | Outside, sensitive | Pass |
| LB6 | LB6-2 | The Ashen Monarch | II | EN63-1 | Within, sensitive | Pass |
| LB6 | LB6-3 | The Ashen Monarch | III | EN63-2 | Within; raw same-size canvas is +10.61% | Fix: low stance and planted lance |
| LB7 | LB7-1 | The Gloaming Queen | I | EN35-1 | Within | Pass |
| LB7 | LB7-2 take 2 | The Gloaming Queen | II | EN35-2 | Within | Pass: use take 2 only |
| LB7 | LB7-3 | The Gloaming Queen | III | EN35-3 | Within | Pass |
| LB8 | LB8-1 | The Dawn Archon | I | EN41-1 | Within | Fix: clipped halo and rear plate read |
| LB8 | LB8-2 | The Dawn Archon | II | EN41-2 | Within | Pass |
| LB8 | LB8-3 | The Dawn Archon | III | EN41-3 | Within, sensitive | Pass |

### March and stop

Three keys per lord: K1 first weight transfer; K2 opposite transfer; K3 settles into the phase's neutral ready pose. Ease between K1 and K2 on the lord's walk cadence: each weight transfer lasts the drawn step length divided by the lord's speed, so a planted foot never slides (0.50 s at Walk, 2.4 L/s, and 0.67 s at Slow, 1.8 L/s, for a step of about 1.2 L on a 3x body; `LR108`, PROPOSAL). Play K3 once on stopping: it takes 0.30 s inside the state that follows, so it adds no time. Floating bodies shift weight through their vortex, cloth or wings instead of borrowing boot contact. Use each lord's own carried parts and phase silhouette. AT87 draws Vane in full (LR92); later lords use the same rule with their own body differences. March has no danger mark, no contact damage and adds no warning, recovery or rest time.

### Live lord overlays (UI51)

Draw one strip of two moments each on upright phone, sideways phone and iPad. `SCREENS-run.md` owns the exact HUD layout; this brief also applies in play on computer. Use a compact caption under the existing lord bar, centered on that bar (in the right-of-slots column on upright phone). Use neutral light letters on a small dark backing, no danger colour, no full-screen dimmer and no second seal (LR57). Keep the lord name, notch locations, rider, silhouette change, floor, parked `15:00`, rider health, level badge and slots readable.

- **Phase break**: At the gate, show the next phase in the existing badge using `run.boss.phase` (`Phase 2 of 3` or `Phase 3 of 3`). Hatch the held health fill without obscuring either notch; place `run.boss.phase_break` (`Guarded`) in the caption. On the upright phone the phase tag shares the caption's row under the bar: the tag ends on the bar's right end and `Guarded` starts at the bar's left end (`SCREENS-run.md`, Screen 3 layout table; `LR109`). The rider can steer and see the body change throughout `lord_phase_break_s` (2.0 s). Remove the hatch and caption on the next full tell; the badge remains. This adds no rest to the LR40 schedule (LR41, LR64).
- **Level clear**: Only at the final lord hit, remove all danger art and hold the lord's now-empty bar frame and notches. Replace the phase badge and any Guarded caption with `run.boss.stage_clear` (`Level clear`) in the caption row, where it stands alone, centred under the bar, on every shape (`LR109`). Hold through the visible six-pose death and ring release (`lord_death_s`, 3.0 s), then the `victory_settle_s` pickup cue, before opening Victory (exact rules F4). The rider does not move during the finish. The caption adds no input, wait or payout. A rider defeat does not show it; Defeat takes the actual remaining-health bar with both notches (LR68).
- **Reduce Motion**: Keep the same words, placement, timings and readable body change, using a steady hatch and cut or quiet opacity fade. No pulse, shake or zoom; replace the gem fly-in with the same-time still settlement cue and award (`GAME-PLAN-settings.md`, exact rules F4).

### Gate pose keys

The three descriptions in each cell are the before, change and after keys at 0.00, 0.85 and 1.70 s. Gate props and floor changes in this table are harmless.

| Lord | First gate: Phase I to II | Second gate: Phase II to III |
|---|---|---|
| Castellan Vane | Halberd upright with full face guard; unhooks mantle and lifts face guard; shortened crest and open face with low halberd. | Half helm tips forward; helmet and banner drop while he snaps the haft butt; bare grey hair above mail in a low short-hook stance. |
| The Horned Warden | Heavy cloak hangs behind upright axe; knees fold as roots pull the cloak tight; he tears it free into a low stance. | Rooted coat partly covers the shoulder; axe catches and strips the coat; he lowers the crown over bare plate, resting on the axe. |
| The Drowned Baron | Anchor sits on his shoulder; flukes slip and he sinks to his hips; he rises with cape stuck to armor and anchor dragging. | Crown rises above the higher waterline; flukes break the central seal; water drops to show the nearer knee, wet cloth and stone gutters. |
| Pharaoh of Dust | Upright pillars frame the crown; their upper caps touch and tip while the vortex narrows; both pillars cant over the low sand funnel. | Canted pillars flank the mask; one levels and the other turns across it; both hang horizontal as harmless etched axes catch light. |
| The Winter Sovereign | Staff stands high under the crown; he slants the staff as ice diamonds level and banners dim; low staff brace with still-open outer rim, before F3 starts. | Low diamonds frame the intact crown at the inner rim; a middle crack opens; independent crown blades float above his bowed brow and staff. |
| The Ashen Monarch | Lance stands wide and censer hangs low; censer rises on a taut chain; the chain crosses his chest and the cape drops behind him. | Chain is raised across the chest; lance plants and seams light from boot to grille; cape falls behind the low lance and exposed furnace back. |
| The Gloaming Queen | Broad veil above a grounded hem; face cloth splits and the brambles lift her train; two veil planes frame a single true shadow. | Split veil frames her face; cloth peels off as the train spreads; uncovered dark glass and the solid shadow settle over the rosette. |
| The Dawn Archon | Folded wings rest under stacked rings; tips separate as the rings slide sideways; squared wings show their dark undersides under side-by-side rings. | Straight wings frame the visor; one wing lowers under a bent knee and the upper halo cracks; the Archon takes weight on the wing as three arcs drift free. |

### Play review for the painter and build agent

- **First read**: Start each phase fresh on phone at normal riding speed with a modest weapon build and sound off. Enter beside the rim, near a side entry and close to the lord. Confirm the named route reads, the painted mark lies `mark_paint_outset_L` outside the hit boundary all round, so a hit lands only with the rider's ground point inside the paint (LR333 points 3 and 4), and the first move teaches the next one. Repeat with max weapon effects before approving the surface art.
- **Timing**: Step into and out of every exact shape during wind-up, at first contact and during recovery. Frame-step the ordered pulses: damage, pose, live floor effect and cutoff have the same clocks. Compare a full V4/W1/A1 charge and a rim-shortened one, with A1's rear fan lit at the actual endpoint in both cases. Test the Gloaming Queen with all unmarked copies on screen; no warning may read as coming from one. Freeze a lord on the last movement tick and on the first tell tick: only the former can hold, and any warning, motion-locked strike and live floor edge keep their committed clocks. Then compare G2 and W5 from near and far starting points. On R6 test both axis choices, phase-ready positions, and the centerlines of the first safe quarters at the outer rim. Neither a faster mount nor the central refuge is required for the outer exchange. Trigger each health notch just before the active beat with one large hit. Check that the threshold, old area effects, live helpers, HUD and fresh tell agree. Test close and ranged weapons in every phase rather than assuming the long-range answer feels good.
- **Timing review**: Rehearse all five allowed warning overlaps at starter speed with a late hazard still visible, then force an unreachable gap and confirm plain fallback. Compare the same open holds with and without the LR44 bonus using close-range and ranged builds. Simulate untrimmed and shortened travel. Check phone visibility and actual control response, not merely arithmetic.
- **Progress**: Try no, expected and many ranks with the same weapon seed. Test a rider death during the first and last phases, with and without the run revive. Check that LR34 removes missiles, preserves living helpers and temporarily blanks a live pool, then returns to the same phase's first slot. Kill a helper and see its on-kill weapon effect without a payout. Confirm the ring gives experience once per clear. On final defeat, check that the boss bar, both notches and the map's best result match the saved health snapshot and do not pay a reward. Check the banked gold, no mount on defeat, correct one-time reward on a first clear, no chest, and next land or credits only after the win.

## Decision records

Other games' examples are STATED by their linked guides, wikis or player reports. Where a cell gives a related example, it is not a claim that the other game has this exact move or rule. Our decisions below are PROPOSAL. The attack ID links the geometry, starting time, pose, cue, phase use and recovery in its card to the reasons in the table. Exact settings of the other games are not assumed.

### Rules shared by all lords

| ID / choice | Vampire Survivors | Survivor.io | Dusk Knight and why |
|---|---|---|---|
| D01 Final spawn and win condition | The Reaper arrives at the time limit to end a normal run; The Ender is a special killable closer ([Reaper][reaper]; [Ender][ender]). | Chapter 1's last boss arrives at 15:00; its boss must die to complete the level ([Level Winner][levels]; [PocketGamer.biz][pocket]). | Put a distinct lord at 900 s in each level 10 and require victory over it, not survival to the clock. The countdown gives anticipation and the boss earns the land clear. |
| D02 Entrance, field clear and parked timer | Ordinary opponents disappear before the Cappella Magna finale and there is a countdown and entrance scene ([Ender][ender]). | A boss announcement, field clear and enclosure distinguish the fight; a player reports the boss clock stops ([PocketGamer.biz][pocket]; [Survivor.io player report][clock]). | Keep the familiar wave break: show the harmless lord on cue, apply the shared field clearing (LR33) and park 15:00. Leave the gems and carried coin at the bodies (LR62), without a free pull or a burst of on-kill effects. A 3.0 s entrance lets the rider keep steering and see the lord without a long scripted wait. |
| D03 Rideable arena and edge behavior | The Directer uses its own stage area, which opens up in a later phase ([Directer][directer]). | The boss arena closes, stays still and cannot be escaped ([PocketGamer.biz][pocket]). | Use a readable solid circle with no damaging rim, no drive-off and no required prop cover. Give each land its own setting without making the background geometry a surprise mechanic. Frostpeak's boundary is a named exception (F3). |
| D04 Phase count and health gates | The Ender uses faster scythe fire and changes patterns as health falls ([Ender][ender]). | UFO Commander changes pattern at half health; a universal gate rule is UNKNOWN ([Chapter 200][ufo]). | Two notches at thirds across one continuous bar give every lord room to teach, change and test. See D19 for phase visuals. |
| D05 Safe phase break, one bar and reset | The Ender temporarily shields; The Directer changes floor and summons between phases ([Ender][ender]; [Directer][directer]). | The documented chapter field clear is at encounter entry; a mid-boss equivalent is UNKNOWN in that source ([PocketGamer.biz][pocket]). | A 2.0 s shielded, damage-free break clears attacks and helpers, not progress or steering. Clamp any excess through a gate so no phase is skipped; never refill the bar. Hades shows a visible pause and new move set, but restores its bar and opens the next phase with a damaging wave ([Hades combat wiki][hades]). Our rider gets a clean start into each new pattern. |
| D06 Telegraphs, color and sound | The Directer warns of some explosions with circular yellow zones ([Directer][directer]). | A late chapter charge uses a red path line ([Mturbogamer Chapter 200][ufo]). | Put a border, lighter fill, motion and distinct sound on every harmful card. Way A uses indicators to show a direction or ordered path; Way B uses the band or fill itself to show remaining time (LR17). Keep exact edges and beats without reliance on hue or sound. WildStar documents the three visible layers ([WildStar telegraph analysis][wild]); Diablo IV synchronizes moving damage to the effect ([Blizzard update][blizzard]); shape as a second channel follows [Xbox accessibility guidance][xag]. |
| D07 Tell floors, locked aim and reachable exits | The Ender varies attack pace as health falls ([Ender][ender]). | UFO Commander warns with a path line; a wrongly timed move can reportedly kill ([Chapter 200][ufo]). | A route must fit in the promised warning less the read margin. Move the shape to a legal placement or use the plain fallback, not a shorter tell or unavoidable hit. The Arbiter of Ash's gaps show why travel between beats needs its own check ([Mobalytics][arbiter]). |
| D08 Ordered loops and punish windows | The Ender repeats scythes and attack zones with a changing pattern ([Ender][ender]). | Boucebloom intervals and the repeated UFO pattern are documented ([AppGamer Chapter 1][streets]; [Chapter 200][ufo]). | Give the rider recurring patterns, normal recoveries and selectively open holds. Asterius visibly stops after a series and Theseus is defenseless after a spear throw ([Gamepressure][asterius]). The damage bonus has its own record in D20. |
| D09 Three exclusive helper calls | The Directer changes summoned groups as scenery shifts ([Directer][directer]). | The normal field clears; Mawflower is reported to summon smaller flowers ([PocketGamer.biz][pocket]; [The Clashify][mawflower]). | Keep Rammers separate from Vane's pike props, wolves as a choice of which flank to clear, and hounds as solid contrast to the Queen's fake court. Attack only during exclusive post-call time. No experience, gold or chests; keep on-kill triggers (LR1). Give the other five lords a distinctive attack instead. |
| D10 Hit cap, contact and failure safety | The normal end Reaper delivers a run-ending hit ([Reaper][reaper]). | Chapter 200's guide reports single mistakes can kill ([Mturbogamer Chapter 200][ufo]). | Crushing is the maximum, only one hit per card, with a short grace period against other sources. Body overlap, rim and stage dressing never hurt. Keep pressure on positioning, not hidden collision or a run ending at full health. |
| D11 Strength, gate shares and progression | Permanent stat improvements can be bought with gold; The Ender also has health based on player level ([PowerUps][powerups]; [Ender][ender]). | There is a separate upgrade tree with damage and armor purchases; a late chapter guide describes both damage and evasion as tests ([Level Winner][levels]; [Mturbogamer Chapter 200][ufo]). | Use class Lord and size 3x consistently. Do not scale the lord to purchases. Without ranks learn and earn; with ranks survive more and need fewer loops. Tune a physical hit and recovery against actual class settings. The upgrade experience matters only if the wall stays in place. |
| D12 HUD order, phase and shield state | A player asks for bigger bars with boss names when effects overload the view ([Steam discussion][vsbar]). | A battle announcement is documented and an event player reports a boss bar; that does not establish all mode layouts ([PocketGamer.biz][pocket]; [Survivor.io player report][siobar]). | Keep a large named bar, notches, a small phase indicator and shield hatch; keep rider health, run experience level and parked timer. Use the whole available phone strip and center the name above it, following HIS and LR11. Read the attack in the field, not in another bar. |
| D13 Land death and spectacle | The Directer shifts to a final visual scene and ends with credits ([Directer][directer]). | The chapter needs the kill to finish; a general death scene duration is UNKNOWN in the paper ([PocketGamer.biz][pocket]). | A 3.0 s, six-pose ending with the materials seen in that land makes the win distinct. Clear danger before it plays, never use gore, and do not make the main fight wait on the effect. |
| D14 Clear, mount and next land | Bosses may give chests; special closing fights give specific permanent unlocks, such as The Ender's reward; clearing a stage normally earns a separate payout ([Treasure Chest][chest]; [Ender][ender]; [Stages wiki][stages]). | Boss chests and milestone and chapter rewards are described separately ([Level Winner][levels]; [Survivor.io gold guide][siogold]). The cage breaking into ability energy is sourced in `GAME-PLAN-systems.md`, D28. | The fight pays its experience once when the ring breaks into gems (LR1). No chest after the last fight, because temporary items cannot be spent. Show clear and first-clear bonuses, one cosmetic mount in the first win, and the next land or completion. Visible progress without tying power to a mount silhouette. See D18 for the individual looks and mounts. |
| D15 Defeat and revive | Players report that collected gold remains on death ([Steam discussion][vsdeath]). | A guide reports gold banked and some rewards even when defeated ([BlueStacks][siodeath]). | Lose only the agreed share of this run's gold; keep earned survival and defeat pay and show each line. An available revive saves the attempt but not the cancelled attack; a final defeat restarts level 10 and no phase persists. This keeps the risk visible and the next attempt useful. |
| D16 Art timing, read, frame counts and facing | The Ender makes its entrance a distinct event with a changed background ([Ender][ender]). Exact painted frame counts are UNKNOWN there. | The target path is a gameplay warning in Chapter 200 ([Mturbogamer Chapter 200][ufo]); it does not document exact art frame counts. | Key damage to each impact, and ease separately painted parts between keys. Count pose keys from the base tell only; the first-loop extension holds the final wound-up pose with small motion (LR79). That exact extension is UNKNOWN in both baseline games. Test two mirrored angles on Vane first; fall back to one angle with a turning weapon layer if the hit read suffers. Diablo IV aligns moving hurt shapes with effects ([Blizzard update][blizzard]). |
| D17 Land lessons and rising difficulty | The Directer brings in earlier stages' locations and groups in a later phase ([Directer][directer]). | Chapter 13's Queen Papillon is described as combining earlier Papillon abilities ([The Clashify guide][mawflower]). | Carry a learned behavior forward with a new choice from the difficulty table, not a stat-only copy. Alternately ask for lanes, enemies, bands, line placement, room, timing, recognition, and order. Give the final lord the greatest set of choices, with longer tells and no additional instant threat. |
| D18 Identity and reward per fight | The five reapers form The Ender; winning it unlocks Game Killer and drops the Great Gospel ([Ender][ender]). | There is a reward for chapter completion, and the opening chapter uses distinct named bosses ([Survivor.io gold guide][siogold]; [Level Winner][levels]). | Keep Vane, Warden, Baron, Pharaoh, Sovereign and Monarch as their existing sheets portray them, with new phase motion to draw. Give lands 7 and 8 the new silhouettes above. Their rewards in order are Giant Boar, War Wolf, Aurochs, Sabre Cat, ivory War Bear, ember-red Wingless Drake, ivory-white White Hart (MO15-1, the working picture, LR233; working name, LR111), and pale grey Gryphon. Each is a recognizable souvenir, not stronger riding stats. War Wolf distinguishes the mount from the Dire Wolf enemy (LR16). |

| D19 Three visible phases and depth | The Directer's playable area opens and changes backdrops, enemies and attacks ([Directer][directer]). | The Chapter 200 UFO Commander changes its pattern at half health; Rushgnasher changes from eye lasers to a thrown laser head ([Chapter 200][ufo]; [Pro Game Guides][progame]). | Bring a new move and visible body, weapon or arena change to each gate. Lord of Pain trades mounted charges and scattered skulls for aimed lines on foot ([Gamepressure][pain]); Hades adds lasers and removes Darkness after a pause ([Hades][hades]). Let the rider see and learn the new stage cleanly. |
| D20 Bonus while visibly open | A post-attack damage multiplier is UNKNOWN for The Ender and The Directer; guides describe a damage-absorbing shield and phase-gated breakable objects, respectively ([Ender][ender]; [Directer][directer]). | A post-attack multiplier is UNKNOWN in Chapters 3 and 200; the UFO guide describes a stationary grenade-and-bullet pattern ([AppGamer][garage]; [Chapter 200][ufo]). | Use `open_bonus_lord` from `BALANCE.md` only while visibly spent (LR44). Brief earned windows pay ranged auto-fire and close-range builds alike. Theseus's spear throw gives a brief opening from behind ([Gamepressure][asterius]); ours pays every build and the review compares the same holds with no bonus. |
| D21 Faster rhythm without shorter heavy tells | The Ender shoots scythes more frequently as health falls and changes beam patterns ([Ender][ender]). | The UFO guide describes a repeated dash-and-laser pattern under half health with less warning time ([Chapter 200][ufo]). | Cut empty pauses; later one short warning can share time with one already marked area, if the route stays clear. Keep major tells uncut. Pressure the rider to choose a route, not guess at late hits. |
| D22 Entrance, reachable routes and revive | The Directer's area changes by phase, and it automatically revives the player in a later phase. A rider-locked preview ring is UNKNOWN there ([Directer][directer]). | A cage and warning are documented; a moving entry ring and a revive pattern reset are UNKNOWN there ([PocketGamer.biz][pocket]). | Follow LR29 and LR34: preview a moving ring, lock it around the rider, clear missiles and keep helpers on revive, then restart the current loop. If the gap cannot be reached, use the plain attack. |
| D23 Ring camera on four shapes | A fixed boss-fit zoom rule is UNKNOWN; `BALANCE-feel.md`, decision record Boss ring framing, cites the open stage camera. | `BALANCE-feel.md`, decision record Boss ring framing, cites the portrait enclosure; exact fit zoom is UNKNOWN. | Preserve true game size and continuous marks: full fit on iPad, capped follow on computer and sideways phone, ordinary rider follow upright. The rider can read an entering source without shrinking the whole arena on upright phone. |
| D24 Control effects and hit movement | `BALANCE-build.md` cites Freeze from Jail of Crystal and boss effect resistance; exact announced-strike handling is UNKNOWN. `BALANCE-feel.md` cites no player position knockback. | `BALANCE-build.md` cites Force Barrier slow and Guardian push; exact announced-strike Freeze and player displacement are UNKNOWN in the opened sources. | Let Freeze hold an uncommitted lord and extend the chance to attack, not cancel a floor warning. Leave knight movement under the rider throughout a hit, with visual recoil only (LR67, LR69). |

### Attack and land records

Attack comparisons below use the closest verified pattern. Where neither baseline provides the specific handling, the optional peer in the Dusk Knight column supplies a precedent, not a value to copy.

| Card | Vampire Survivors | Survivor.io | Dusk Knight and why |
|---|---|---|---|
| V1 | Health changes The Ender's hazard patterns ([Ender][ender]). | Devourer pressures up close ([Chapter 1][streets]). | Teach a single clean range fan before attacking with related shapes. Hades marks the area of a spear swing before it comes through ([Hades][hades]). |
| V2 | The Ender fires aimed scythes ([Ender][ender]). | Devourer dashes toward the player ([Chapter 1][streets]). | Give a short vector with a light enough cost to learn and a clear dropped-shaft rest. |
| V3 | The Ender creates temporary linear hazard zones ([Ender][ender]). | The boss boundary is fixed after it closes ([PocketGamer.biz][pocket]). | Let Vane change the near path with a rising pike row and a definite gap. Diablo Immortal's Blood Rose uses ground thorns in lines ([Icy Veins][rose]); Vane's iron stops damaging when it becomes a wall. |
| V4 | The Ender increases attack rate as its health falls ([Ender][ender]). | UFO Commander shows its charge line ([Chapter 200][ufo]). | The same lane language carries a much heavier thrust from visibly stripped armor. Lengthen the read rather than turning a faster hit into a guess. |
| V5 | The Ender's attack geometry changes as it takes damage ([Ender][ender]). | The Raging Bull uses a fast committed approach ([AppGamer Chapter 3][garage]). | Make the other side of the pole matter; the reversing fill and hand placement distinguish it from V1. Hades changes spear attacks between phases ([Hades][hades]). |
| V6 | The Directer summons recognizable groups at each stage of its fight ([Directer][directer]). | Mawflower calls small flowers ([The Clashify][mawflower]). | Call real Battering Rammers separately from iron pikes so the player sees which rule each event uses. |
| W1 | The Ender moves toward the player and has a recurring scythe volley ([Ender][ender]). | Raging Bull rushes ([AppGamer Chapter 3][garage]). | The straight approach teaches the basic sidestep, but the lifted tips open a marked terminal notch so the last length has a second answer without depending on a wall crash. |
| W2 | The Ender's scythes give its weapon a repeated visual identity ([Ender][ender]). | Devourer teaches stepping out of a forward threat ([Chapter 1][streets]). | Keep the slashing edge outside the haft pocket: a close rider can go inside the hook rather than always back out. A ground fan works like Hades' marked swipe ([Hades][hades]). |
| W3 | The Ender uses temporary damage zones ([Ender][ender]). | Toxinator leaves a dangerous trail of poison ([AppGamer Chapter 3][garage]). | A Landing ring marks the single root breach. The flattened roots are harmless, have no hatching or slow and leave a quick route back to the Warden. |
| W4 | The Directer calls timed swarms ([Directer][directer]). | Mawflower calls helpers ([The Clashify][mawflower]). | Let two wolves use familiar tells during an exclusive window. Kill one or pressure the lord, without two surprise lunges. |
| W5 | The Ender's straight hazard bands are a ranged positioning test ([Ender][ender]). | Rushgnasher attacks at range with a beam ([AppGamer Chapter 3][garage]). | Mark the traveling soil split and keep visible wolves idle until it ends. The axe drives the line, not their bodies. |
| B1 | The Directer marks some damage with circles ([Directer][directer]). | Sapper Worm drops soon-to-explode weapons ([AppGamer Chapter 3][garage]). | Put the ring under the rusted flukes, not under the whole Baron, and make the time to free the anchor a melee opening. |
| B2 | The Ender lays travel-blocking damage zones in geometric patterns ([Ender][ender]). | The boss space can be enclosed ([PocketGamer.biz][pocket]). | Move just a narrow mud crest, keep a whole wedge open and show its inward direction. Hecate's ring returns inward after expanding ([Game Vault][hecate]); the Baron's gap rewards riding rather than a dash. |
| B3 | The Directer sometimes uses circular explosions ([Directer][directer]). | Sapper Worm's explosives are distinct hazards across the field ([AppGamer Chapter 3][garage]). | Bubbles call out the two fixed times from the start. The runner learns to turn away from where they were headed instead of fleeing straight. |
| B4 | The Directer varies summons to suit the displayed stage ([Directer][directer]). | Mawflower summons helpers ([The Clashify][mawflower]). | Use a hittable anchor above a sinking body; let two bowed wakes curl away from the iron, leaving a crescent pocket instead of a straight aisle. No add or vanished target. |
| B5 | Changes in The Ender's zones raise pressure near defeat ([Ender][ender]). | Sapper Worm drops explosives that detonate shortly after ([AppGamer Chapter 3][garage]). | The outward wake and return to the newly exposed seal make a two-beat climax, not another B2. The dry notch is a clear way back to the Baron and the water never moves the knight. A dissipating traveling wave is a separate danger in Hades' skull attack ([Hades][hades]). |
| D1 | The Ender uses linear damage zones ([Ender][ender]). | Rushgnasher uses eye beams ([AppGamer Chapter 3][garage]). | Give each floating stone a real origin and leave a seam between them from the first warning. |
| D2 | The Ender lays horizontal or vertical hazards, depending on health ([Ender][ender]). | The fight zone itself confines the rider ([PocketGamer.biz][pocket]). | One broad sand bank asks for a short turn across its edge, not a second twin-pillar aisle. Clear separation of danger and safety follows the marked hallways of the Arbiter of Ash ([Mobalytics][arbiter]), not its short one-shot window. |
| D3 | The Directer uses indicated circular blast locations ([Directer][directer]). | Sapper Worm teaches following a moving body while watching explosive locations ([AppGamer Chapter 3][garage]). | Use the floor seam to follow the actual painted dust body, and mark just the exit. Hades leaves snow footprints while invisible and reappears preparing another attack ([Hades][hades]); ours keeps the body hittable and marks the actual exit from the start. |
| D4 | The Directer brings out ordinary enemies from the stage being shown ([Directer][directer]). | Mawflower uses distinct small summoned enemies ([The Clashify][mawflower]). | Keep the two stones as the real source. This compact sand jaw asks for a short side-step and contrasts with the hall-wide corridors. |
| D5 | A late Ender pattern combines several horizontal and vertical hazard types ([Ender][ender]). | Rushgnasher fires eye lasers, then throws its head, which fires additional lasers ([Pro Game Guides][progame]). | Show both diagonals and distinguish the timing without requiring a color match. The safe wedge remains. |
| F1 | The Ender creates beam-like zones ([Ender][ender]). | Rushgnasher's eye beams are a reason to stay mobile ([AppGamer Chapter 3][garage]). | The Blood Rose traces a sweeping beam arc ([Icy Veins][rose]); its warning duration is UNKNOWN in that source. Give our sweep a visible direction preview inside its fan so the staff and active ray agree. |
| F2 | The Directer shows some blast circles before impact ([Directer][directer]). | Sapper Worm spreads multiple explosive hazards ([AppGamer Chapter 3][garage]). | Show three shadows over three fixed rings. Turn a single dodge into reading a clean forward or diagonal route. |
| F3 | The Directer's playable area changes in a new phase; a shrinking ring also appears as a stage mechanic in the design account ([Directer][directer]; [PocketGamer.biz][pocket]). | The battle zone confines the player when the encounter starts, but the ring stays fixed ([PocketGamer.biz][pocket]). | Shrink once without dealing damage; open the next phase by teaching the new floor rather than punishing the old place. Keep visible boundary and hurt marks distinct. |
| F4 | Stage-themed groups arrive during The Directer ([Directer][directer]). | Mawflower adds recognizable little flowers ([The Clashify][mawflower]). | The staff launches two visibly diverging low diamonds. Choose the widening opening or an exterior edge. Don't reuse a summon where cold terrain and original ice weapons can teach the read. |
| F5 | The Ender makes paired directional hazard lines at lower health ([Ender][ender]). | A known chapter boss projects beams ([AppGamer Chapter 3][garage]). | Two ridges meet at a right angle. Leave a dry outside route that still reads while F2 begins; do not offer the junction as an exit. |
| A1 | The Ender moves toward the player ([Ender][ender]). | Late chapter charge paths are marked ([Chapter 200][ufo]). | Warn the rear censer fan with the lance lane and light it at the locked stop. Crossing early keeps the knight out of the delayed sparks. The recovery is plain. |
| A2 | Aimed scythes distinguish one of The Ender's attacks from its zones ([Ender][ender]). | Devourer differentiates rapid dash pressure from ranged foes ([Chapter 1][streets]). | Use the depicted second weapon, chain and off hand, to signal cadence. Hades uses the body and marked sweep to show where its weapon will pass ([Hades][hades]). |
| A3 | Health changes The Ender's arrangement of fire zones ([Ender][ender]). | Chapter 200's boss repeats in a learnable order ([Chapter 200][ufo]). | Two marked fronts and a clear belt add a second beat, not a fake end cue. Hecate's returning cast similarly gives a second pass ([Kotaku][hekotaku]). |
| A4 | The Directer changes the troops it summons between phases ([Directer][directer]). | Mawflower can summon smaller foes of its own theme ([The Clashify][mawflower]). | Use a short censer gash and a lateral answer while the ember disk still glows, only when a clear route can be proved. |
| A5 | The Directer sets off explosive hazards at marked positions ([Directer][directer]). | Sapper Worm uses burst hazards dotted around the field ([AppGamer Chapter 3][garage]). | One-stripe and two-stripe rain mark a first and second beat with a diagonal refuge. The Arbiter has sequential rings, but can make mobility gear important ([Mobalytics][arbiter]); this sequence must fit standard riding. |
| G1 | The Ender uses aimed scythes alongside floor zones ([Ender][ender]). | Devourer is a distinct close threat amid ranged chapter moves ([Chapter 1][streets]). | Make a fixed, easily read wand fan before introducing copies. Hades' sweep pairs a body pose and ground area ([Hades][hades]). |
| G2 | The Directer fights with surrounding masks ([Directer][directer]); copies of a boss are UNKNOWN in this source. | Rushgnasher can send a second apparent threat by throwing its head ([AppGamer Chapter 3][garage]); glamour copies are UNKNOWN in this source. | Hecate's two copies can mimic attacks ([Game Vault][hecate]). Ours mimic poses only, without a mark, light trail or damage. The true line is fixed from the first frame and auto-aim ignores decoys. |
| G3 | The Directer uses indicated zones for explosions ([Directer][directer]). | Other enemies can be cleared and the boss space enclosed ([PocketGamer.biz][pocket]). | A ring is a static warning, not a prison. Leave its center and gap safe so the glade asks the rider to read trickery instead of rush to flee every ring. |
| G4 | The Directer calls different familiar enemies between phases ([Directer][directer]). | Mawflower brings real extra targets into a boss fight ([The Clashify][mawflower]). | A queen that can mislead markers earns trust by showing that the pair of true hounds has normal shadows and clear entry rings. |
| G5 | The Directer uses marked circular hazards amid unusual spectacle ([Directer][directer]). | The UFO Commander route mark remains a danger cue in a busy fight ([Chapter 200][ufo]). | Hecate has a hex that can restrict movement ([Game Vault][hecate]). Use a false invitation to test judgment here, not a morph or a stolen controller. |
| R1 | The Ender uses recurring aimed scythes ([Ender][ender]). | Rushgnasher has aimed beams ([AppGamer Chapter 3][garage]). | State the rule with one straight line and a strong near-side opening before the floor gets complex. |
| R2 | Horizontal and vertical Ender zones combine at lower health ([Ender][ender]). | Rushgnasher separates beam pressure from other chapter threats ([AppGamer Chapter 3][garage]). | Teach a four-way safe quadrant, then rotate the exact same grammar clearly later. Hades' second-phase beams teach a distinct positional answer ([Hades][hades]). |
| R3 | The Ender uses horizontal Reaper Trainee zones ([Ender][ender]). | A late chapter charge previews a straight path ([Chapter 200][ufo]). | Two opposing marked processions and a broad aisle express formation. Footfalls and stripes let the rider tell where each front starts. |
| R4 | The Directer uses groups drawn from earlier stages ([Directer][directer]). | Survival bosses both clear the field and can have their own adds ([PocketGamer.biz][pocket]; [The Clashify][mawflower]). | Opposite square pairs rise on the two wing beats; go outside all four or cross through a spent cell if the path fits. This is not another pair of procession lanes. The Archon owns the order, not summoned troops. |
| R5 | The Ender combines geometric lines and zones ([Ender][ender]). | The UFO Commander uses recognizable repeated patterns ([Chapter 200][ufo]). | Three labeled sides let a player count out a geometric sequence by eye and ear. No line extends beyond its points or overlaps the next. |
| R6 | The Directer shifts hazards and scenery for a longer last encounter ([Directer][directer]). | Chapter 200 asks the player to learn the boss pattern but can kill on a single mistake ([Chapter 200][ufo]). | Show both ordered sets; leave one central refuge and a timed outer exchange. The Arbiter's successive safe areas show the challenge, but here the route always fits normal riding and a mistake cannot end a full-health run ([Mobalytics][arbiter]). |

| W6 | The Ender steps up pressure as health falls ([Ender][ender]). | UFO Commander commits to a warned charge line ([Chapter 200][ufo]). | Read the rooted antler fork rather than a second charge. Enter the widening notch or skirt a branch to reach the exposed shoulder. As loop end and signature it grants one opening. |
| B6 | The Directer changes the arena it presents ([Directer][directer]). | The Toxinator leaves floor danger along its route ([AppGamer][garage]). | Reveal a T-shaped drain. Its flooded crossbar closes the end of the stem, so use a dry side rather than follow the water. No pull or add. |
| D6 | The Ender's geometric beams change pattern as health falls ([Ender][ender]). | The Toxinator leaves a poison trail ([AppGamer][garage]). | Two stones pour two disks, keeping the second live into a smaller warning without closing the forward route. |
| D7 | The Directer opens the arena and fires a second projectile in a later phase ([Directer][directer]). | Rushgnasher's thrown head adds its own lasers ([Pro Game Guides][progame]). | Pivot the second stone-pair corridor a right angle around the shared crossing; Hades brings in direction-changing late lasers ([Hades][hades]). Both of our shapes are visible at lock. |
| F6 | The Ender changes its spatial pattern at lower health ([Ender][ender]). | UFO Commander warns of the direction of a charge ([Chapter 200][ufo]). | A movable snowbank with a break asks for earlier positioning in a reduced arena, not a shorter tell. |
| F7 | The Directer changes scenery and attacks ([Directer][directer]). | UFO Commander changes its rhythm at half health ([Chapter 200][ufo]). | Share one wedge through two timed ice bands and use it to return to the planted staff. |
| A6 | The Ender uses aimed scythes and geometric bands ([Ender][ender]). | Rushgnasher's eye beams and thrown head have distinct sources ([Pro Game Guides][progame]). | A hanging censer and lance call out separate impacts, each with its own shape. |
| A7 | Lower health changes The Ender's damage zones ([Ender][ender]). | UFO Commander repeats familiar moves in a different rhythm at lower health ([Chapter 200][ufo]). | Offset and taper the two inward furnace fronts so the rider takes the empty bend to a dry hub, not a straight aisle. |
| G6 | The Directer's masks surround it; glamour doubles are UNKNOWN there ([Directer][directer]). | Rushgnasher's thrown head deals its own real damage; harmless doubles are UNKNOWN there ([Pro Game Guides][progame]). | One true shadow and one real line govern. The copy is an unmarked body pose, never the source of a relocated attack under regular Fae Glamour. Hecate's copies can mimic attacks ([Game Vault][hecate]); ours never cause damage. |
| G7 | The Ender moves toward the player ([Ender][ender]). | The Toxinator leaves a movement trail that hurts ([AppGamer][garage]). | Let a visible heel name the real disk, and never let the fake footsteps choose a hit position. |
| G8 | The Directer's late phases change spectacle and danger patterns ([Directer][directer]). | Chapter 200 keeps a repeated late pattern ([Chapter 200][ufo]). | Combine the true shadow, an ordered pair of real bows, and a safe route through both beats. The empty torso bows warn of nothing and never add a mark. |
| R7 | The Ender uses straight geometric zones ([Ender][ender]). | UFO Commander telegraphs its path ([Chapter 200][ufo]). | A quick short-side step is distinct from reading a full terrace quarter. The rider sees this attack before using it as fallback. |
| R8 | The Ender combines directional hazards at lower health ([Ender][ender]). | Rushgnasher uses eyes and then more beams from its thrown head ([Pro Game Guides][progame]). | Preview the geometry needed for First Light, then use one live quarter and one small tell without an added living body. |

[reaper]: https://vampire.survivors.wiki/w/The_Reaper
[ender]: https://vampire.survivors.wiki/w/The_Ender
[directer]: https://vampire.survivors.wiki/w/The_Directer
[powerups]: https://vampire.survivors.wiki/w/PowerUps
[chest]: https://vampire.survivors.wiki/w/Treasure_Chest
[stages]: https://vampire.survivors.wiki/w/Stages
[vsbar]: https://steamcommunity.com/app/1794680/discussions/0/4634860720019804478/
[vsdeath]: https://steamcommunity.com/app/1794680/discussions/0/4131556827218069245/
[levels]: https://www.levelwinner.com/survivor-io-guide-tips-tricks-strategies-to-slay-hordes-of-zombies-and-save-the-city/
[pocket]: https://www.pocketgamer.biz/how-innovation-and-iteration-has-transformed-survivorio/
[clock]: https://www.reddit.com/r/Survivorio/comments/y78ark/15_minutes_of_game_play_why/
[siobar]: https://www.reddit.com/r/Survivorio/comments/1eziob7/boss_hp_bar_bugged_or_you_need_to_survive_certain/
[siodeath]: https://www.bluestacks.com/blog/game-guides/survivor-io/sio-tips-tricks-en.html
[siogold]: https://pocketgamer.io/best-ways-to-get-gold-all-methods-and-tips/
[ufo]: https://mturbogamer.com/2026/08/survivor-io-chapter-200-guide/
[streets]: https://www.appgamer.com/survivorio/chapter-1-wild-streets
[garage]: https://www.appgamer.com/survivorio/chapter-3-basement-parking
[progame]: https://progameguides.com/survivor-io/how-to-clear-chapters-1-10-in-survivor-io/
[mawflower]: https://theclashify.com/survivor-io-chapter-guide/
[hades]: https://hades.fandom.com/wiki/Hades/Combat
[pain]: https://www.gamepressure.com/newsroom/halls-of-torment-how-to-beat-lord-of-pain-first-final-boss-explai/zc5acc
[asterius]: https://www.gamepressure.com/hades/theseus-and-asterius/zeebbe
[dmd]: https://dmd.fandom.com/wiki/Monster
[hecate]: https://hades-2.game-vault.net/wiki/Hecate_Boss_Guide
[hekotaku]: https://kotaku.com/hades-2-hecate-boss-fight-guide-1851460602
[arbiter]: https://mobalytics.gg/poe-2/guides/arbiter-of-ash
[rose]: https://www.icy-veins.com/diablo-immortal/purify-the-corruption-zone-event-guide
[wild]: https://www.greenyneko.com/2019/07/wildstars-legacy-telegraph-based-combat.html
[blizzard]: https://news.blizzard.com/en-gb/article/23746639/diablo-iv-quarterly-updatedecember-2021
[xag]: https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/103
