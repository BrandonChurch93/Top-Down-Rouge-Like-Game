# CONTRACT 3: the asks, kept in one list

Kept by the mapper (`/root/phase1_mapper`) for the lead, on `agent/phase2-map`. A reads this file and cuts CONTRACT 3 once, after T21 LANDED; an ask that comes later waits for CONTRACT 4 (STATED: the lead's mail of Dec 3, 2026, 12:27 AM MT, rule 4 of wave 0).

## How to read it

- The list began as section 3.3 of `work/PHASE-2-MAP.md`: 11 asks that the mapper read out of the gap. Each owner then mailed the mapper its word. Section 1 is the list as A can cut it, by the part of the contract it touches; section 5 says what became of each of the 11.
- Every line of an owner is STATED by that owner's mail (the plan's file and line are the owner's reading, not checked by the mapper line by line). Where the mapper measured something on main `7d93ec3d`, the cell says MEASURED.
- A name in code marks (`Hazard.group`) is the asker's proposal. The names are A's to settle; what the line must carry is the ask.
- States:
  - `CONFIRMED`: the owner whose module writes or reads it asks for it or agrees, and no owner differs.
  - `CONFIRMED, FORM OPEN`: the need is agreed by every owner who spoke; they propose different shapes. The mapper's pick stands in the line; A settles the form at the cut.
  - `OPEN`: it waits on a word of the owner named.
  - Struck asks are in section 2; things that are not the contract's are in section 3.
- Plan files are in `game-plan/` unless a path says otherwise. EB = `ENEMIES-behaviours.md`; EL = `ENEMIES-elites.md`; EBo = `ENEMIES-bosses.md`; ELo = `ENEMIES-lords.md`; BW = `BALANCE-weapons.md`; BB = `BALANCE-build.md`; XR = `GAME-PLAN-exact-rules.md`; SYS = `GAME-PLAN-systems.md`; SR = `SCREENS-run.md`.
- Owners: A contract; B rider and field; C weapons; C2 the weapons helper; D enemies; D2 the elites; E cards and chests; F the scene; G screens and app; G2, G3 the screens' helpers (G3 holds the lessons); H the riders; I capture; J bosses; J2 the boss roles (Skylord, Warlord, Runner); L1 the lords of lands 1 to 4; S1 the sound events; V1 the saves; K1 the store seams and the packs; DATA the data agent; T1 tools.

State of the list: rev 2, Dec 3, 2026, 12:44 AM MT. 19 owners have answered; J (the bosses) has not, and is chased once at 1:15 AM MT. Counted by the ids of section 1: 62 lines; section 4 says which wait on a word and whose.

## 1. The list as A can cut it

### 1.1 The hazard (`Hazard`, `Shape`; `src/sim/contract/types.ts` l.446 to l.534, MEASURED)

| Id | The cut | Asked by | Writes, reads | Plan | State |
|---|---|---|---|---|---|
| H1 | A new `Shape`, `box`: an oriented rectangle (D: `{ x, y, hx, hy (half spine), w (half width) }`; L1: centre, half length, half width, dir), with the swept test the rider's step 10 has for the other shapes. A lane today is a capsule, whose round ends the plan does not draw | D (2e), L1 (2f) | D, J, L1 lay it; B's rider tests it; F draws it | EB l.117, l.208, l.321, l.332, l.469, l.478, l.562; ELo l.28, l.77, l.88, l.99 | CONFIRMED. The two forms say the same thing; pick: D's (hx, hy as the capsule has them, so no reader works an angle: `types.ts` l.598 to l.601) |
| H2 | `Hazard.group?: number`: the hazards of one cast share one hit; a landed hit spends every live hazard of the group. Today `once` spends one hazard only | D (2h), D2, L1 (2a), J2 (2b) | D, D2, J, J2, L1 write; B's rider reads | EB l.257, l.294, l.575; EL l.142, l.308, l.340, l.385, l.485, l.520; ELo l.34; EBo l.158 | CONFIRMED (four owners, one form) |
| H3 | A hazard that stays and may land again: (a) once an overlap, armed again when the rider has left (EL l.176, the Troll Bile Pool: "Graze once per rider overlap"); (b) at most once a second, the clock shared by the group (EBo l.158, the Caltrop Spill). Today `once: boolean` is all there is (true: spent by its first hit; false: it stays) | D2, J2 (2b) | D2, J2 write; B's rider reads | EL l.176; EBo l.554 to l.563, l.158 | CONFIRMED, FORM OPEN. Pick: `Hazard.again?: 'overlap' \| { every: Tick }`, absent = as today. D's own pools need nothing (EB l.553: `once` true) |
| H4 | A mark on the ground that never hurts and is no danger: spawn circles, entry circles, the Rally's outline, the ridge's bracket, a gust, the director's event warnings. Never hit-tested; the scene draws it in the neutral family; M9 does not count it as a danger mark | D (2i: `Hazard.effect?: 'none'`), D2 (`harm: false` with its colour family), F (2c: `Hazard.warning?: true`; read today as `raw === 0`, a PICK), J2 (2d: no class), L1 (2b: `Hazard.neutral?: true`) | D, D2, J, J2, L1, the director write; B's rider skips it; F draws it | EB l.302, l.341, l.367, l.414, l.561; EL l.42, l.76, l.121, l.153, l.208, l.274, l.351, l.417, l.553; EBo l.108, l.487 to l.505; ELo l.32, l.41; `BALANCE.md` l.324 to l.327 | CONFIRMED (five owners), FORM OPEN: one word. Pick: D's one field with H5, `Hazard.effect?: 'none' \| 'slow'` |
| H5 | A patch that slows the rider only while his ground pivot is inside it, harms nothing, leaves nothing on the rider (so nothing to save): a speed share on the hazard, live while its phase is live. This is what ask 4 (a status on the rider) became | B (4a: `Hazard.slow?: number`), D (#4: `Hazard.effect?: 'slow'` with `share`), D2 | D, D2 lay it; B's rider reads it in his move | EB l.541, l.542 (Briar Snags, `BriarSpeedShare`); EL l.102, l.110, l.142, l.146; `ENEMIES-rosters.md` l.146; LR46 (`LEAD-RULINGS.md` l.72) | CONFIRMED (B, D, D2), FORM OPEN with H4. Pick: `effect: 'slow'` and `share: number` |
| H6 | `Hazard.tellAt: Tick`, the tick its tell began. Today the scene takes the first tick it sees the hazard (`model.ts`, `hazardSeen`), which is wrong after a load | F (2a); DATA says the same of the tick | D, J, L1 write; F reads | EB l.37; `ENEMIES-animation.md` l.76 | CONFIRMED |
| H7 | The printed footprint apart from the shape that hurts, and no mark at all for a regular's card: `Hazard.mark?: { kind: 'none' \| 'cone' \| 'lane' \| 'ring' \| 'boltLine' \| 'fissure' \| 'clamp' \| 'stampede'; shape: Shape; from: Tick }`; absent = as today (the shape, from the tell). M9 reads it | D (2f). Other forms: F (2e) `mark: boolean`; J2 (2c) `Hazard.mark: 'none' \| 'preview' \| 'tell'`, which may change while the hazard stands (S4's `mark_state` preview, EBo l.465); L1 (2c) `mark: 'A' \| 'B' \| 'cone' \| 'line' \| 'neutral'` (FX6, ELo l.32) or the card's id; DATA: the mark comes from the data by the card's name, no yes or no typed in the contract | D, J, J2, L1 write; F and M9 read | EB l.81, l.82, l.117, l.130, l.168, l.208, l.243, l.266, l.318, l.493 ("No ground mark for a regular (LR467 (1))"); EB l.53, l.54 | CONFIRMED, FORM OPEN (five forms). Pick: D's object, since "only this moving front hurts, never the whole rectangle" (EB l.208) is a thing of the run and not of the data; J2's `preview` as one more word of when it shows; L1's FX6 family and DATA's yes or no read from the data by H8's key, not typed in the contract |
| H8 | The hazard names its card by a key the data's tables are read by (DATA2: form, measures and ground mark for each of the 128 + 72 + 28 cards). `Hazard.attack` is there today ("the attack's name on its card", `types.ts` l.515, MEASURED); the cut is one sentence of the contract that says which key it holds. For a boss the sound needs it to tell the kit card's code or the card's own name | DATA, S1 (5c), L1 (2c) | D, J, J2, L1 write; F, S1, M9 read | `kit/07-QUALITY-BAR.md` l.41 | OPEN: DATA names the key when DATA2 lands; J says what a boss writes there today |
| H9 | A word of the card's form on the hazard, so that the scene and M9 need not guess it from the shape (F guesses a shot today: `model.ts`, `isShot`): F `Hazard.form: 'strike' \| 'shot' \| 'fuse' \| 'pool' \| 'dive' \| 'burst'`; D2 the card's form (cone, lane, strip, disk, donut, band, shot, arc) | F (2b), D2 | D, J write; F, M9 read | EL l.142, l.285, l.308, l.340, l.406, l.485 | OPEN between F, D2 and DATA: with H7 and H8 the form can be read from the data by the card's key. Pick: no field; strike H9 when H8 is cut. F says if a shot must still be told from the state alone |
| H10 | The ring event's gap as named fields of the shape (`gapDir`, `gapL`), read today from the director's own bag (`own.gapDir`, `own.gapL`) | F (2d) | the director (D) writes; F reads | `BALANCE.md` l.325 | OPEN: D did not answer this line. Pick: keep, on the ring shape |
| H11 | A hazard that outlives the body that laid it (Ashen Finality on death; shots loosed fly on): a word on the hazard, or D's frame keeps them | D2 (iv) | D's frame | EL l.20, l.389 | OPEN: D says. Pick: D's frame keeps them, no contract word |
| H12 | A landed hit of a lord holds the rider safe from every damaging source for `lord_hit_grace_s`, which is longer than `safety_after_hit_s` (MEASURED by L1: 0.75 s against 0.5 s in `src/data/settings.json`) | L1 (2d) | B's rider | ELo l.34; `src/sim/rider/index.ts` l.500 | OPEN: B has not seen it. L1's pick until then: its own hazards stay harmless for the difference |
| H13 | A hit on an ENEMY that no weapon of the rider dealt (the Sapper's blast hurts enemies; the Dead Fuse hurts enemies only): `EnemyHit.weapon` and the event `enemyHit.weapon` may be null, with `source?: 'enemy'` | D (2b) | D writes; S1, H, the cards and F read `enemyHit.weapon` | EB l.283, l.305 | CONFIRMED by D. Every reader of `enemyHit.weapon` must take a null: C, S1, H, F see this line |
| H14 | A shot that travels: no new shape. The contract's words stay: a shot is a capsule from where it was to where it is (`types.ts` l.448, MEASURED), laid again each tick by its owner; it stops at the first solid by its owner's rule (EBo l.156) | D (2a), D2, L1 (2e), J2 (2a), F (2b) | | | CONFIRMED: nothing to cut but the sentence |

### 1.2 The enemy and the spawn (`Enemy`, `EnemyForm`, `SpawnRequest`; `types.ts` l.367, l.396, `modules.ts` l.121, MEASURED)

| Id | The cut | Asked by | Writes, reads | Plan | State |
|---|---|---|---|---|---|
| E1 | `SpawnRequest.heading?: Vec`: the way a body rides in from its edge. Today the director writes `e.vel` on the spawn tick, a stand-in | D (3a) | the director writes; the enemies read | EB l.117 | CONFIRMED |
| E2 | `SpawnRequest.parent?: number` and `Enemy.parent?: number`, and a form for a summoned child that pays nothing: `EnemyForm` gains `child` (no experience, gold or chest; counted against its caster's `LiveAdds`). Today only `helper` pays nothing, and it counts as a boss's helper in the kill kinds | D (3b), D2 | D, D2 write; the field's pay, the cards, the results read the form | EB l.343, l.366, l.369; EL l.24, l.74 | CONFIRMED (D, D2). D's QUESTION for A: the kill kind of a child; D's pick: `kill` in the tallies, no pay |
| E3 | Where a body is, for the scene and the weapons: `Enemy.pose?: 'ground' \| 'air' \| 'under'` (the Flier above its shadow, the Burrower under the ground), and for a boss that climbs out of the view a fourth word (J2: ground, air, out of view). The rule that no weapon may hit it stays `Enemy.targetable` and `contact`, which are there | D (3f), F (3b: `Enemy.under?: true`, the same for a body in the air), J2 (1a) | D, J2 write; F draws the mound or the shadow; the weapons read `targetable` as today | EB l.436, l.460 to l.475; EBo l.421, l.433; LR63 | CONFIRMED, FORM OPEN: three or four words. Pick: `'ground' \| 'air' \| 'under' \| 'out'`. With it goes one sentence: a body in the air passes over solids (EBo l.444) |
| E4 | `Enemy.facing`: the way a body looks or aims, locked at its tell. Today the scene takes the sign of `vel.x`, wrong for a body that stands and aims; a guard's arc is drawn on it | F (3a: a number, radians), D (3f: `facing?: Vec`, a unit vector), D2 | D writes; F reads | `ENEMIES-animation.md` l.29; EB l.37; EL l.35, l.233, l.499 | CONFIRMED, FORM OPEN: a number or a vector. Pick: D's vector (the contract's own habit: no reader works an angle) |
| E5 | The rally shown: `Enemy.rallyUntil?: Tick` on each body the War Banner reaches, for the scene's pennant; the rule stays in the enemies' own bag | D (3d), F (3d: `Enemy.rallied?: true`) | D writes; F reads | EB l.417 | CONFIRMED (D's form; it gives F what it asked) |
| E6 | The link of the elites' cards (five cards link bodies: speed, strike raised, a push cap, a refresh) as one record on the linked body the scene can read | D2 | D2 writes; F reads | EL l.44, l.121, l.208, l.274, l.553 | OPEN: D and D2 work in the same module; D says whether E5 carries it or the record is the contract's. Pick: E5 for the scene, the record stays in the enemies' bag |
| E7 | What a boss does to its helpers through the enemies' module: (a) a speed step for a time, no stack (the Warlord's roar); (b) a damage share on helpers near a point (the banner's guards): `Enemy.takenMult` or a call; (c) a hold on helpers' attacks: `Enemy.holdAttackUntil?: Tick` (L1: a helper paces and starts no tell before that tick; the lord reserves one at a time) or `BossFight.helperHold` (J2: one guard attack at a time, guards keep 2 L off during the Warlord's tells) | J2 (3a, 3b, 3c), L1 (1e) | J2, L1 write; D's enemies honour | EBo l.477, l.485, l.502; ELo l.41, l.56 | OPEN: D has not seen these three; they are calls on D's module. Pick: (c) `Enemy.holdAttackUntil` (one field serves both askers, by body); (a) the same field or call as the rally's; (b) `Enemy.takenMult?: number`, read in `enemies.damage` |
| E8 | A helper asked for by its role of the land and in a given order (the Warlord: two each of Swarmer, Pack Flanker, Heavy) | J2 (3e) | J2 asks; D spawns | EBo l.421, l.477, l.546 | OPEN, likely struck: `SpawnRequest` is there (`modules.ts` l.121, MEASURED); J2 or D says whether its body id is enough |
| E9 | A copy of a body that a weapon's sweep or the rider's ride pops, no damage, no proc (the Fae Glamour): D's pick, an `Enemy` of form `copy`, `targetable` false, that the weapons' overlap tests pass to `enemies.damage`, which pops it and answers not landed | D (L2), D2 (iii) | D writes; C's overlap tests must find it | EB l.597; EL l.439 to l.441 | OPEN: C has not seen it (it changes what the weapons' sweep tests). D's pick if too much for one cut: CONTRACT 4, LA7's copy unbuilt and named |
| E10 | A prop an enemy plants: targetable, breakable (Light health), not solid, no contact, no drops (the Chime-Staff) | D2 (ii) | D2 writes; C's weapons hit it | EL l.542 to l.544 | OPEN: D says whether it is an `Enemy` with `contact` false (then nothing to cut) |
| E11 | Words, no field: a lord is `form: 'boss'` with `hpClass: 'Lord'` (which is there); no new `EnemyForm` for a lord. The weapons' "elites, giants, bosses and lords first" and Smite read it as big | L1 (1f), C2 | L1 writes; C, C2 read | BW l.69, l.90 to l.94 | CONFIRMED (L1 and C2 picked the same) |
| E12 | Words, no field: what a status standing on a body does while the body is untargetable. C's pick: the timers run on, a tick deals nothing (`enemies.damage` turns it away), a push or a root asked of it is dropped | C | C, D | EB l.462 | CONFIRMED by C; D reads the sentence |
| E13 | `pos` on the event `eliteWithdrawn`, as `enemyKilled` has it | F (L3) | D emits; F reads | | OPEN, small: the lead said "not now" for t20. Pick: keep, it is one field |

### 1.3 The boss fight and the lords (`BossFight`; `types.ts` l.665, l.667, MEASURED)

J (the bosses' owner) has not answered. Every line here that is J2's or L1's is confirmed for their own bodies; J confirms the frame they stand on.

| Id | The cut | Asked by | Writes, reads | Plan | State |
|---|---|---|---|---|---|
| B1 | `BossFight.phase: number` (from 1) and `phases: number` (the setting `lord_phases`); 1 and 1 for a boss or a giant | L1 (1a) | L1 writes; the HUD's notches and the defeat's receipt read | ELo l.38, l.42; XR l.105 (G7) | CONFIRMED by L1 |
| B2 | `BossFight.stage` gains `'break'` (the phase break: unhittable and harmless for `lord_phase_break_s`) and `'dying'` (`lord_death_s` after victory locks, damage stopped). Today `'warning' \| 'fight' \| 'dead'` | L1 (1b) | L1 writes; G, F read | ELo l.38, l.42, l.43 | CONFIRMED by L1. With it L1's L2: `clock.held` stays `'fight'` through both and `'cleared'` at the end of `lord_death_s`; no new value |
| B3 | Event `lordPhase { fight, card, phase }` on the tick a gate is reached | L1 (1c), S1 (5g) | L1 emits; S1, G read | ELo l.38 | CONFIRMED |
| B4 | Event `lordKilled { fight, card, land, mount: DataId \| null, opensLand: number \| null }` on the tick victory locks (`bossKilled` stays for the ring's end), and the same three values kept in the state (L1's pick: `state.stats.lordKilled?: { card, mount, opensLand }`) so that Results, `mount_won` and the save's receipt read the state and not a past event. Whether it is the first win is the account's | L1 (1d), G2, S1 (5g), V1 (L3: the mount awarded at the run's end) | L1 writes; G2, V1, S1 read | ELo l.43; XR l.89 (F6), l.127 (H5: `mount_awarded_id`) | CONFIRMED (L1, G2, V1 ask the same) |
| B5 | A boss that leaves: event `bossEscaped { fight, card, pos }` for a fight that ends without a kill; an escape clock on `BossFight` the HUD reads (`runner.escape_s`; it pauses in overlays and while the boss is unreachable); the rules of that end as the contract's words (helpers fade with no reward, half pay by `runner.escape_payout_levels`, no chest, no pile, waves and clock resume) | J2 (1b), S1 (5g: the Runner's leaving) | J2 writes; G's HUD, S1, the results read | EBo l.540 to l.543 | CONFIRMED by J2; the clock's name is A's |
| B6 | The ring's gates and its entry side: (a) L1: `ring.gate: number`, the entry side of a lord (V3's wall and V6's marks stand on it; the scene draws the gate); (b) J2: the Runner's ring has two gates, top and bottom, one of which unbars; (c) F (L2): the side a boss's edge marker shows, as a field of the fight through the warning; (d) F (L1): where the ring would lock, before it locks (the lead's ruling (b) of tonight; J names the field after J WEDGE) | L1 (1g), J2 (1b), F (L1, L2) | J, J2, L1 write; F draws | ELo l.87, l.119; EBo l.79, l.540 | OPEN: J. Pick: one field of the fight for the entry side from the warning's first tick (it serves a, c and d: the ring's place before it locks is the fight's centre and radius, which are there), and `ring.gates?: { dir: number; open: boolean }[]` for b |
| B7 | A fight's kind in the contract: `BossKind` is `'giant' \| 'breaker'` and private to `src/sim/boss/kit.ts` l.30 (MEASURED for the map). The sound asks the fight's kind and land on `bossWarning` or `ringLocked`, to tell a lord's entrance and a land's ring wall apart without a lookup by shown name | the map's ask 1, S1 (5g) | J writes; S1, F read | | OPEN: J |
| B8 | Words: during a lord's warning `enemyId` is not -1, since the lord's body stands harmless at the gate from the warning's first tick. The comment of `types.ts` l.665 says "-1 during the warning" | L1 (1f) | | ELo l.26 | CONFIRMED by L1; one comment |
| B9 | Gold spilled by a boss while it lives (the Runner), with its cap | J2 | J2 calls `field.place`; the cap's count lives in `BossFight.own` | EBo l.545 | No cut if `field.place` is free for the boss to call: B says so in one line |

### 1.4 Solids and the ground (`Solid`, `SolidClass`, `Field`; `types.ts` l.595 to l.629, MEASURED)

| Id | The cut | Asked by | Writes, reads | Plan | State |
|---|---|---|---|---|---|
| S1 | A solid another module lays for a time, which blocks and never hurts. Five askers, one thing: B (4b) `state.barriers?: { id, shape: SolidShape, until: Tick, owner }[]`, hashed when not empty, with `solidsOf(state)` giving the field's solids and the live barriers by one call; D (L1) `field.raise?(state, ctx, shape, until): number`, the weapons' shots ending at it; J2 (3d) `field.block(pos, r, untilTick)`; L1 (1h) `BossFight.solids?: Solid[]`, each with `passUntilClear?: boolean` (a segment is not solid to a rider who stands inside it until he leaves); D2 (i) | B, D, D2, J2, L1 | D, D2, J2, L1 lay; B's rider and `freePlace`, the enemies' way round, the boss's way-out check, C's shots read | EB l.510, l.562, l.564; EL l.242, l.253; EBo l.444; ELo l.87; `boss-cards/LA4-scorched-wastes.md` l.128; `BALANCE-feel.md` l.251 | CONFIRMED (five owners), FORM OPEN. Pick: B's list and B's one reading call (B owns the readers), raised by one call of the field (D's and J2's are the same call), with L1's `passUntilClear` on a barrier. D's pick if it is too much for one cut: CONTRACT 4 and LA4's ridge named unbuilt; L1's: the pikes block nothing in Phase 2 |
| S2 | The walled maps (levels 3, 6, 9 Walled Courtyard; 5, 8 Bridge): `SolidClass` gains `'wall'`, `'pillar'`, `'gate'`; an escape gate is solid to the knight and to ordinary enemies and passable only by an escaping Plunderer (`passableBy?: 'plunderer'`, or the class `gate` read so by D) | B (L1 i) | B writes; D, J read | SYS l.437 to l.449; `BALANCE-feel.md` l.303 to l.307; LR91 | CONFIRMED by B; D reads the gate |
| S3 | The legal ground as a field of the state: `state.field.bounds?: { x0: number \| null; y0; x1; y1 }` (null = open that way), written by the field at init; read by the camera's clamp, the director's spawn points, the ring's slide and `freePlace` | B (L1 ii) | B writes; F, G, D, J read | EBo l.78 | CONFIRMED by B |
| S4 | `Pickup.kind` typed `'food' \| 'horn' \| 'keg' \| 'phial'` in place of `string` (`types.ts` l.560, MEASURED) | B (L2) | B | SYS l.118 to l.129; BB l.116 to l.134 | CONFIRMED by B |

### 1.5 The weapons (`Slot`, the state)

| Id | The cut | Asked by | Writes, reads | Plan | State |
|---|---|---|---|---|---|
| W1 | A weapon's shapes in the state, for the scene (this is what ask 11 became): `state.shapes: WeaponShape[]`, written again by the weapons at the end of step 7, in slot order; `WeaponShape = { weapon: DataId; form: Slot['form']; n: number; kind: 'circle' \| 'ring' \| 'sector' \| 'capsule'; phase: 'tell' \| 'armed' \| 'live'; x; y; r; r0?; a0?; a1?; x1?; y1?; since: Tick; until?: Tick }`. A mutation line's shapes go in the same list under its id `mutation_<line>` | C. C2's pick was no new state (a typed reader over `Slot.own`, or `Slot.shapes?: Json`) and "C rules where we differ". F asked the swing as an event with its geometry, and a thing in the state for a weapon that stays | C writes; F reads | BW l.83 to l.86, l.122 to l.141, l.617, l.943 | CONFIRMED in C's form. F draws from the state alone, so a list of the state serves a swing as well (a shape with `since` and `until`); F says if it still needs the geometry on the event W3 |
| W2 | `state.build.own: JsonObject`: a bag of the weapons' own that is no slot's. Today a mutation line's timers live in a carried slot's `own` (`src/sim/weapons/mutation.ts` l.7), and a thing on the ground dies with its slot when its weapon is fused | C | C | BW l.1104; BB l.138 to l.196 | CONFIRMED by C |
| W3 | Event `weaponFired`: C `{ weapon: DataId; form: Slot['form']; pos: Vec }` on the tick an attack starts (the frame's cycle); C2 the same without `pos`, one a dive for the Storm Falcons; F `{ slot, weapon, form, pos, angle, reach, arc, lasts }`; S1 `{ weapon, beat: string }` with the weapon's named moments beyond the start (fire, couched, couchedThrust, pass, land, burst, catch, block, ready, snap, pull, bite, jump, bounce, summon, end, shatter), since a weapon fires with or without a foe | C, C2, F, S1 (5a) | C emits; S1, F read | BW l.118, l.124, l.137; `SOUND.md` l.271 to l.382 | CONFIRMED, FORM OPEN. Pick: `{ slot, weapon, form, beat, pos }`: C's event with S1's `beat` (79 cues hang on the beats; `fire` is the start), the geometry left to W1. C says which beats each weapon can emit |
| W4 | Event `statusLaid`: C `{ id: number; status: 'bleed' \| 'burn' \| 'chill' \| 'freeze' \| 'shock' \| 'rot' \| 'root'; weapon: DataId }`, only on the tick a body that did not hold the status takes it; S1 `{ id, status, source: DataId, first: boolean }`, and Shock spent as `shockSpent?: true` on `enemyHit` | C, S1 (5b) | C emits; S1 reads | BB l.85 to l.90 | CONFIRMED, FORM OPEN, small: with C's "first time only" S1's `first` is not needed, unless a cue plays on a renewal (S1 says). `shockSpent` is S1's alone: C says |
| W5 | The rear hoof point for the Fire trail: `Rider.rearHoof: Vec` written by the rider module (C's pick), or a named setting of the offset (the data's) | C (lacking 2) | B writes; C reads | BB l.149 | OPEN: B has not seen it |

### 1.6 The rider, the rise and the run

| Id | The cut | Asked by | Writes, reads | Plan | State |
|---|---|---|---|---|---|
| R1 | `state.run.extraTryUsed: boolean`, false in `createState`, hashed and saved. It stays false in the showcase | B (7a), V1 (7a), K1 | B writes; the save writes the state whole | `STORES.md` l.184, l.620, l.655; SYS l.116; XR l.119 (H1) | CONFIRMED (three owners) |
| R2 | One rise routine that takes its source: `RiderModule.rise(state, ctx, source: RiseSource)`, with `RiseSource = 'revive' \| 'extraTry'` an exported type of the contract. The rise is the same for both; `'revive'` takes one of `rider.reviveLeft`, `'extraTry'` sets `extraTryUsed` true before the rise and leaves `reviveLeft` | B (7b), K1, V1 (7b) | B writes; K1's doorway test calls it with each source | `STORES.md` l.184, l.621, l.630, l.645, l.655; XR l.95 (G2) | CONFIRMED (B and K1 name the same) |
| R3 | The event `revived` gains `source: RiseSource` | B (7c), K1, G (4) | B emits; K1, G read | `STORES.md` l.184 | CONFIRMED |
| R4 | `state.stats.rises: number`, the rises of the run by any source: the Unbroken Oath counts a rise by an ad as a use, while Pause's "Revives left" counts bought charges only, so `reviveLeft` alone cannot say it | B (7d); K1 says the same of the Oath | B writes; the account's achievements read | `STORES.md` l.630, l.631; `SCREENS-menus.md` l.289 | CONFIRMED |
| R5 | A named tick of the revive's own safety: `rider.reviveSafetyUntil: Tick` (the golden aura of `post_revive` lasts exactly `revive_safety_s`). Today `rider.safetyUntil` is shared with the hit's and the overlay's safety and `riseTick` is private to the rider module | G (5) | B writes; G reads | SR l.1128, l.1147; `types.ts` l.270 to l.271; `src/sim/rider/index.ts` l.43, l.757 | OPEN: B has not seen it. Pick: keep, one field |
| R6 | The rider's own moments for the sound: `riderMoved { moving }` on each change, `riderTurned { facing }`, `riderBumped { into: 'small' \| 'heavy' \| 'ringWall' \| 'boss', id? }` | S1 (5d) | B emits; S1 reads | `SOUND.md` section 6 (M001 to M009, A031, B004) | OPEN: B has not seen it |
| R7 | The field's moments for the sound: `propBroken { pos }`, `itemDropped { kind, pos }`, `freezeEnded` | S1 (5f) | B emits; S1 reads | `SOUND.md` (P011, P013, P014) | OPEN: B has not seen it |
| R8 | The end of a run, for the save's receipt and records: `RunEnd` holds route, tick, bankedGold, runLevel, kills (`types.ts` l.248). Lacking: the fight's identity and remaining health at a loss in a ring (G7), the kills by Bestiary id, the mount awarded (B4 carries the mount) | V1 (L3) | B writes `RunEnd`; V1 reads | XR l.99 to l.105 (G4, G5, G7), l.127 (H5) | OPEN: B names what the field can give. V1's pick until then: the receipt holds `RunEnd` whole |
| R9 | A resume as H4 has it: enemies set again at the screen's edge by their saved counts, a boss begun again at full health with its warning, no shots or tells taken up. MEASURED by V1: `resumeSim` takes the saved state up exactly as it stood (`src/sim/loop/sim.ts` l.439) | V1 (L2) | A's loop, B, D, J | XR l.119, l.125 | OPEN: B and A say whether it is CONTRACT 3 or 4. Pick: CONTRACT 4; it is a rule of the loop and of three modules, and the save needs no change either way (V1) |

### 1.7 The screens and the lessons

| Id | The cut | Asked by | Writes, reads | Plan | State |
|---|---|---|---|---|---|
| G1 | A land's rule first met: event `landRuleMet { land }` on the tick a land's rule first acts on this run (G's pick if A prefers a field: `run.landRuleFrom: Tick \| null`). "Once" over the save is the save's flag, on the app's side | G (2) | D's director or the land rule's owner emits; G reads | SR l.1026 | CONFIRMED by G; D reads this line (the land rules are cards of EB) |
| G2 | `RunStart.lessonsSeen: string[]`: the teaching events the save holds as reached, so that a frame of a replay drawn alone shows the captions that run showed. Today's `firstRun` (`types.ts` l.92) cannot say it: a caption missed on run 1 is owed on run 2 | G3 | the app writes it from the save; G3 reads | XR l.143 (I2); SYS l.552 | CONFIRMED by G3 |
| G3 | `Stats.firstSteerTick` (-1 until the first steering that moves the knight), beside `firstCardTick` and `firstChestTick`: "Hold to ride" fades as soon as the player steers | G3 | B writes; G3 reads | SR l.907 | CONFIRMED by G3, optional: if A strikes it, G3 reads `rider.pos` off its start |
| G4 | The lesson beat of a role's first minute as a named field (today `director.own.lessonUntil`, `src/sim/director/index.ts` l.54, read only by `src/sim/enemies/index.ts` l.128 for the Cut-in's cap: MEASURED by G3) | D (L3), G (3) | D writes, D reads | EB l.517, l.646 | CONFIRMED as D's own; no screen reads it (G3). Both ends are D's folders, so A may leave it in D's bag |

### 1.8 The cards

| Id | The cut | Asked by | Writes, reads | Plan | State |
|---|---|---|---|---|---|
| C1 | `CardsModule.atClear?(state: State, ctx: Ctx): void`, optional. The field calls it once in `beginClear`, right after it sets `run.phase = 'settling'` and before it settles a gem; the cards empty `xp.handQueue` in it and do nothing else. It replaces the chests' call `cards.gainXp(state, ctx, 0, 'clear')` (`src/sim/chests/index.ts` l.375) | E (8) | A one line of `modules.ts` and the stub; B one call in `src/sim/field/index.ts`; E fills it | XR l.85 (F4) | CONFIRMED by E. Striking it loses no behaviour (the stand-in is held by `tests/sim/cards/real.test.ts`). B takes one call |
| C2 | The lord's pay: L1 passes the source `'boss'` to `cards.gainXp` as the two bosses do, unless E wants `'lord'` | L1 (L3) | L1, E | ELo (`lord_payout_levels`) | No cut unless E asks `'lord'`. Pick: `'boss'` |

### 1.9 The events of the attacks and the bodies (for the sound and the scene)

| Id | The cut | Asked by | Writes, reads | Plan | State |
|---|---|---|---|---|---|
| V1 | An attack's beats as events. S1: one event `attackBeat { id (the owner's enemy id), body: DataId, attack (as `Hazard.attack`), beat: 'tell' \| 'strike' \| 'recovery' }`, the strike on the tick the hazard goes live or the shot leaves, hit or miss (`riderHit` fires only on a hit). D: `tellStarted { id, attack, class, hazard }`. L1: `tellStarted { hazard, card, attack }`. D2: the tell with card name, body id, form. F: `hazardStruck { id, attack, pos }` for the mark at the strike; for the tell F reads the field H6 | S1 (5c), D (2g), L1 (2c), D2, F (5) | D, J, J2, L1 emit; S1, F read | EB l.81; `SOUND.md` section 6 (S1's first pass: tell 362 cues, strike 279, recovery 19) | CONFIRMED, FORM OPEN: one event with a beat, or three events. Pick: S1's one event with the union of the fields, `{ id, hazard, body, attack, class, beat, pos }`; S1 takes three events as well if A prefers them |
| V2 | A body's own moments that are no attack: `enemyBeat { id, body, beat: 'dig' \| 'under' \| 'surface' \| 'escape' \| 'split' \| 'linksSnap' \| 'copyStep' \| 'staffBroken' \| 'summon' \| 'helperRemoved' }`; and a missed shot's end, `hazardEnded { attack, hit: boolean }` | S1 (5e) | D, D2 emit; S1 reads | `SOUND.md` (E031, E032, E034, E066, E076, E077, E087, E097 to E099, L007, L078, L079, D006, B002) | OPEN: D has not seen it. Pick: keep, with the beats D can emit; E3's `pose` gives dig, under and surface as a change the sound could read, but the sound counts events only (M10) |

## 2. Struck

| What | Struck by | Why |
|---|---|---|
| A status an enemy or a boss lays on the rider (ask 4) | B, D, J2 (its three roles), L1 (the lords of lands 1 to 4) | No card lays a status on the rider: the six statuses are the weapons' on enemies (SYS l.169; LR46; EBo l.674; ELo l.34, l.166, l.277, l.359). What the cards do to his riding is the slow patch H5 and the timed solid S1. UNKNOWN for the lords of lands 5 to 8 (not read by L1) and for the six signature bosses |
| New hazard forms for a shot that travels, a fuse and blast, a pool that stays, a dive (ask 2) | D, D2, L1, J2 | Today's shapes carry them: a capsule laid again each tick; a circle that goes live at the fuse's end; a circle with a long live window; a circle whose `liveAt` is after the harmless descent (EB l.246, l.268, l.283, l.443, l.553). What is new is the box (H1), the group (H2), the hit again (H3) |
| A new field for a body no weapon may hit (ask 3) | C, C2, D, D2 | `Enemy.targetable` (`types.ts` l.396, MEASURED) and `contact` carry it; `enemies.damage` turns the hit away (`modules.ts` l.305); the weapons read it through `frame.ts`, `foes()`. What the scene needs is E3 |
| An enemy's size for the scene (ask 3) | F, D | `Enemy.radius` is there and is what the scene draws |
| The Plunderer's gold (ask 3) | D | `field.drop`'s coin with `gold` and `line` carries the pile (EB l.488) |
| What a mount changes in the rules (ask 10) | B; G2 keeps the mount in `RunStart` as it stands | Nothing: "All mounts are cosmetic with the same stats" (SYS l.378; `SPINE.md` l.74; `GAME-PLAN-catalogue.md` l.152). The mount stays a look id; the mount won is B4 |
| `run_schema_version` in the state (ask 7) | V1, DATA | Not a field of `State`: the save's own wrapper (`src/app/save/`) carries it beside the state's text, so the state's hash and the committed replays do not move (XR l.135, H9); DATA makes it a setting, read by name (`GAME-PLAN-settings.md` l.333) |
| The banner found (ask 6) | G | `state.meta.loan` carries it (`types.ts` l.90 to l.91; XR A3); the banner shows while the loan is not null, for `found_weapon_banner_s` from the level's start (SR l.927) |
| The lesson's window as a field for the screens (ask 6) | G3 | No caption reads it; the captions are due at moments the state carries today. It stays as D's own (G4) |
| "Hurt holds" among the rider's events (ask 5) | S1 | `riderHit` is emitted once a taken hit already |
| Whether the extra try is on offer, as an input of the run and a field of `RunStart` | K1 asked it and offered the strike; B says it is not CONTRACT 3 | The showcase's doorway answers no (`STORES.md` l.930) and its prompt opens only on a charge. It waits for CONTRACT 4 |
| A run's unique id in the state | V1 asked it and gave the strike's pick | The save mints the id at the Ride's start and keeps it in its wrapper; V1 builds that now (XR l.119, l.127) |
| A lord as a new `EnemyForm` | C2 asked it; L1 and C2 pick the same | A lord is form `boss` (E11) |
| The cap rows (ask 9) | H keeps it as "nothing new" | `createSim` takes the row by name and `data.capRow(name)` gives `ordinary` and `event` (`src/sim/contract/data.ts` l.129 to l.131) |

## 3. Not the contract's (sent on to its owner by this list)

| What | Whose | From |
|---|---|---|
| Three settings the screens need by name are not in `src/data/settings.json`: `found_weapon_banner_s` (SR l.927), `land_rule_caption_s` (l.1026), `teach_ride_caption_s` (l.69). MEASURED by G with `rg` | DATA | G |
| The drawn size of a gem, a coin, a pickup and a chest on the ground (the scene draws all four at the collect radius, a stand-in). UNKNOWN whether the plan gives one; if it does, a view of the data | DATA | F (3c) |
| Each card's form, measures and ground mark by the card's name (DATA2); the table of which event fires each cue (DATA2, from `sound/coverage.tsv` and `SOUND.md` sections 6 and 8); `run_schema_version` and `account_schema_version` as settings (DATA1) | DATA, in work, no rev yet | DATA |
| `src/contracts/level-scene.ts` (the lead's file): a setter for the shake slider (`screen_shake_pct`, `BALANCE-feel.md` l.177 to l.178), and the window's family for the field numbers, which the app hands today by resize | the lead | F (L4) |
| A replay is bound to the window it was recorded in (its `view` inputs hold the camera's rectangle), so a view of `units.<id>.views` needs a replay recorded in that view's window. No field of the contract | whoever sets the judged list's views; H | I |
| The 1.1 revive prompt's states and an input for the ad | the store build, after the showcase | B (7e) |
| The sound pairs against the names of this list now as stand-ins and marks each `waits on CONTRACT 3`; when A cuts, A mails S1 the names chosen | A to S1 | S1 |

## 4. Open, by whose word it waits on

A line is here when one more owner must say a word before A cuts it. Each has a pick, so A can cut the pick if the word does not come. The mapper mailed B, C and D their lines at 12:45 AM MT and chases J at 1:15 AM MT.

| Whose word | Lines | What is asked of it |
|---|---|---|
| J (silent) | B6, B7, H8, and the frame under B1 to B5 | The entry side and the gates of a ring; the fight's kind in the contract and on `bossWarning`; what a boss writes in `Hazard.attack`; whether any of the six signature bosses lays a status on the rider (ask 4: UNKNOWN for them), needs a new hazard form, a second body or a solid of its own |
| B | H12, W5, R5, R6, R7, R8, R9, B9; reads H1 to H5, S1, C1 | A lord's longer grace; the rear hoof point; the revive's own safety tick; the rider's and the field's events for the sound; what `RunEnd` can give; H4 at a resume, CONTRACT 3 or 4; whether `field.place` is free for a boss; and a yes to the one call of C1 |
| D | H10, H11, E6, E7, E8, E10, V2, G1; reads E12, S2 | The ring's gap as fields; a hazard that outlives its body; the link's record; the three calls of the boss on helpers; a helper by role; the planted prop; the bodies' beats for the sound; who emits `landRuleMet` |
| C | E9, W3, W4; reads H13 | The Fae copy in the weapons' sweep, CONTRACT 3 or 4; the beats each weapon can emit; `shockSpent`; a null `enemyHit.weapon` |
| F | H9, W1 | Whether a form word is still needed once the data gives it by the card's key; whether the list `state.shapes` serves a swing without the geometry on the event |
| DATA | H8 | The key the cards' tables are read by |
| E | C2 | `'boss'` or `'lord'` as the source of a lord's pay |
| The owner of the lords of lands 5 to 8 (L1 names it L2; no mail of it reached the mapper) | ask 4 | Whether a lord of lands 5 to 8 lays a status on the rider. UNKNOWN |
| A, at the cut | H3, H4, H5, H7, E3, E4, S1, W3, W4, V1 | The form, where the owners agree on the need and differ in the shape; the names everywhere |

## 5. What became of the first 11

| # | The map's ask (section 3.3) | Now |
|---|---|---|
| 1 | A fight's kind beyond the two; more than one body; a boss in the air; a boss that may leave; a lord's phases; `lordKilled`, the mount won, the land opened | B1 to B8, E3, E7, E11. J has not answered for the frame |
| 2 | Hazard forms beyond the three; the ground mark; the tell's start as an event | New forms struck; H1 to H11, H14; the event is V1 |
| 3 | On an enemy: heading, parent, untargetable, the rally, the Plunderer's gold, facing and size | E1 to E6; untargetable, size and the gold struck |
| 4 | A status laid on the rider | Struck; it became H5 and S1 |
| 5 | Events the cues need | W3, W4, V1, V2, R6, R7, B3 to B5, B7, H13 |
| 6 | The banner found, the land's rules, the lesson's window, the source on `revived` | G1 to G4, R3, R5; the banner struck |
| 7 | `extra_try_used`, one raise routine, `run_schema_version` | R1 to R4; the version struck from the state |
| 8 | A call of the cards at a Clear | C1 |
| 9 | The cap rows: nothing new | Kept as nothing new |
| 10 | What a mount changes in the rules | Struck: nothing |
| 11 | A weapon's swing visible to the scene | W1, with W3 |

## 6. Who has answered

Times are Mountain Time, Dec 3, 2026, by the mapper's clock at receipt unless the owner stated its own.

| Owner | Agent | Answered | In one line |
|---|---|---|---|
| A | `/root/contract_builder` | not asked | Reads this file; cuts once after T21 LANDED |
| B | `/root/rider_field_builder` | 12:32 AM | 7 kept with names; 10 struck; 4 changed to a slow patch and a timed solid; lacks: walled maps, bounds, `Pickup.kind` |
| C | `/root/weapons_builder` | 12:31 AM | 3 struck for its part; 5 kept, emits two events; 11 changed to a list of the state; lacks: `state.build.own`, the rear hoof |
| C2 | `/root/weapons_helper` | 12:31 AM | As C, and C rules where they differ; a lord is form `boss` |
| D | `/root/enemies_builder` | 12:38 AM | 2: new forms struck, the box, the mark, the group, the harmless cue; 3: heading, parent and child, facing and pose; 4 changed to the slow patch; lacks: a raised solid, the copy |
| D2 | `/root/elites_builder` | about 12:35 AM | The group, the pool once an overlap, the mark that never hurts, the child, the link's record; lacks: raised solid, planted prop, the copy, a hazard that outlives its body |
| E | `/root/cards_chests_builder` | 12:29 AM | 8 changed to `CardsModule.atClear?`; lacks none |
| F | `/root/scene_builder` | 12:33 AM | A field where a thing lasts, an event only for one tick; 2, 3, 5, 11 kept with changes; lacks: the ring before it locks, the entry side, `pos` on `eliteWithdrawn` |
| G | `/root/screens_app_builder` | 12:39 AM | 6: the banner struck, `landRuleMet`, the revive's safety tick; three settings missing from the data |
| G2 | `/root/screens_helper_2` | 12:35 AM | The tail of 1 kept (the mount won, the land opened); 10 and 7 kept as they stand; lacks none |
| G3 | `/root/screens_helper_3` | 12:31 AM | The lesson's window struck as the screens'; `RunStart.lessonsSeen`, `Stats.firstSteerTick` |
| H | `/root/riders_builder` | 12:30 AM | 9 kept as nothing new; lacks none |
| I | `/root/capture_replay_builder` | 12:42 AM | No ask; a replay is bound to its window |
| J | `/root/boss_builder` | silent | Chased once at 1:15 AM MT |
| J2 | `/root/boss_roles_builder` | 12:36 AM, lines corrected after | 1: the air, the leaving, the gates; 2: the shared clock, the preview mark, the mark that is no danger; 3: three calls on helpers, a solid laid by a boss; 4 struck for its three roles |
| L1 | `/root/lords_builder` | 12:40 AM, addendum after | 1 made exact (phases, stages, two events, the gate, the pikes); 2: the group, the neutral mark, the longer grace, the box; 4 struck for lands 1 to 4 |
| S1 | `/root/core_math_builder` | about 12:35 AM | 5 kept as seven lines: `weaponFired` with a beat, `statusLaid`, one attack event, the rider's, the bodies', the field's, the lords' |
| V1 | `/root/scaffold_builder` | 12:34 AM | 7a, 7b kept; the version not in the state; lacks: the run's id, H4 at a resume, the run's end |
| K1 | `/root/sandbox_prober` | 12:40 AM | 7 kept, the rise's source an exported type; lacks: the extra try on offer, or struck |
| DATA | `/root/pipeline_builder` | 12:37 AM | Asks nothing; the mark and the cue's event come from the data |
| T1 | `/root/tools_builder` | 12:50 AM by its clock | "tools: none" |
