// The events that come out of the rules (work/PHASE-1-MAP.md, 3.4): for the screens, the sound counts and
// the riders. One tagged union; each event carries the world tick it happened on. The sound events of
// game-plan/sound/cues.tsv are mapped from these outside the rules.
import type { BarrierEndHow, BarrierWhat, ChestPlace, ChestSource, CheckpointWhy, DamageClass, DataId, EndRoute, EnemyForm, HandCard, PickupKind, RiseSource, Slot, Tick, Vec } from './types';

/** The tools of a hand (exact-rules C). */
export type Tool = 'reroll' | 'banish' | 'hold';

/**
 * Contract 3 (V1, V6; ENEMIES-behaviours.md l.81; SOUND.md, section 6): the beats of an attack. 'tell' when
 * its tell starts (for a lane shown as a preview first: when its fill starts); 'preview' when such an
 * outline is first shown (ENEMIES-bosses.md l.465); 'lock' when a tell locks; 'strike' on the tick the
 * hazard goes live or the shot leaves, hit or miss; 'recovery' when the recovery starts; 'end' when the
 * attack's travelling or standing thing is over. 'lock' and 'end' are sent only by a card whose cue needs them.
 */
export const ATTACK_BEATS = ['tell', 'preview', 'lock', 'strike', 'recovery', 'end'] as const;
export type AttackBeat = (typeof ATTACK_BEATS)[number];

/**
 * Contract 3 (V2; SOUND.md, E031 to E099, L007, L075 to L080, D006, B002): a body's own moments that are no
 * attack. 'surface' is the burrower coming up. The asks' rev 19: 'glyph' and 'snag' are sent on the tick
 * their slow patch is laid (ENEMIES-elites.md l.143, l.111), 'cadence' once a cast, on the tick of its
 * refresh pulse (l.554).
 */
export const ENEMY_BEATS = [
  'dig', 'under', 'surface', 'escape', 'split', 'linksSnap', 'copyStep', 'staffBroken', 'summon', 'helperRemoved',
  'glyph', 'snag', 'cadence',
] as const;
export type EnemyBeat = (typeof ENEMY_BEATS)[number];

/**
 * Contract 3 (W3; BALANCE-weapons.md l.118, l.124, l.137; SOUND.md l.271 to l.382): the named moments of a
 * weapon. 'fire' is the tick an attack starts, sent from the weapons' frame for every weapon, with or
 * without a foe; the others are each weapon's own. A closed list, so that tsc holds the names. The asks'
 * rev 19: 'second' (the Pyre of Kings' second ring) and 'burn' (the Censer's circle when it burns).
 * Contract 3B (the manager's BUILD-30, 1; SOUND.md l.318, l.350, l.351, l.1775, l.1807): 'volley', the tick
 * The Wild Hunt's two arrows leave. The Hunt has two attacks and each tells its own start: a falcon's dive
 * sends 'fire' on the tick it begins, as the Storm Falcons' does (W044 is the dive's, for all three weapons
 * of its row), the arrows send 'volley' (W076, the Hunt's alone) on the tick they are loosed and no 'fire'
 * at their cycle's start, and a dive that lands sends 'land' (W077).
 * PICK (SOUND.md l.1775, W044 lists `the_wild_hunt` beside the falcons; l.1807, W076 is the Hunt's alone;
 * the manager's reading and the lead's pick of Dec 3, 2026, 10:35 AM MT): the dive keeps 'fire' and the
 * arrows take the new name, so no row of the sound's table moves but W076. To undo: one word here, and
 * the Hunt's two senders.
 */
export const WEAPON_BEATS = [
  'fire', 'couched', 'couchedThrust', 'pass', 'land', 'burst', 'catch', 'block', 'ready', 'snap', 'pull', 'bite', 'jump', 'bounce', 'summon',
  'end', 'shatter', 'second', 'burn', 'volley',
] as const;
export type WeaponBeat = (typeof WEAPON_BEATS)[number];

/** Contract 3 (W4; BALANCE-build.md l.85 to l.90): the statuses whose first laying on a body is told. */
export const LAID_STATUSES = ['bleed', 'burn', 'chill', 'freeze', 'shock', 'rot', 'root'] as const;
export type LaidStatus = (typeof LAID_STATUSES)[number];

/**
 * Why a field event that fell due was not held (eventNotHeld below). 'noPlace': its window closed with no
 * place inside the walls for it; 'walled': the level is walled (Field.bounds is no null) and the event is
 * the gold runner's, who is not sent there until the gates ride with him; 'noRoom': its window closed with
 * no room under the event's cap for one body of it (the manager's BUILD-47 (b): "An event with room for
 * none waits unsaid in its window, as one with no place does (BUILD-40 1 (b)), and is counted not held,
 * under a name of its own, if the window closes"), on an open level as on a walled one.
 */
export const NOT_HELD_WHYS = ['noPlace', 'walled', 'noRoom'] as const;
export type NotHeldWhy = (typeof NOT_HELD_WHYS)[number];

/** What a module hands to ctx.emit: an event without its tick (the context stamps it). */
export type SimEventBody =
  | { type: 'enemySpawned'; id: number; body: DataId; form: EnemyForm; pos: Vec }
  /**
   * Revision 1 says who sends it: enemies.damage for a body the enemies own, boss.damage for a body the
   * boss owns; one for each hit that lands (none for a hit on a gone body, none for a blow on a body that is
   * not to be hit); the weapons never.
   * The manager's BUILD-55, point 5 (work/manager/BUILD-55.md l.39), and BUILD-57, point 3 (BUILD-57.md
   * l.20): a tick of a status (EnemyHit.kind 'status') is no blow. Where it pays on a body that is not to
   * be hit (enemies.damage, modules.ts, says where) it has landed, and it is told as every hit that lands.
   * H13, who sends it by which door (the lead's yes of Dec 4, 2026, 10:30 AM MT): the module that owns the
   * struck body sends it, once for each hit that lands, by whichever door the hit came in. For a body of the
   * enemies' that is enemies.damage for a hit asked of the module, and the enemies' own door for a strike of
   * one body on another that asks nothing of `damage` (the Sapper's blast, the Dead Fuse: Host.hurt of
   * src/sim/enemies; held by tests/sim/enemies/hurt-hit.test.ts). What such a death pays is not the event's
   * to say: no kill is told by it and no credit given.
   * Contract 2: `smite` is true when Smite acted on this hit (EnemyHit.smite as the weapons gave it), so the
   * scene can give it a number of its own (GAME-PLAN-settings.md l.38); absent when it did not.
   * `guarded` is true for a hit a frontal guard halved (hitGuarded, hits.ts): the scene shows a shield spark
   * and no flinch of the body (ENEMIES-behaviours.md l.163); `amount` is what landed after the guard. Absent
   * for every other hit.
   * Contract 3 (H13; ENEMIES-behaviours.md l.283, l.305): a hit no weapon of the rider dealt (the Sapper's
   * blast, the Dead Fuse) says `source: 'enemy'`; such a hit is credited to no weapon, whatever `weapon` holds.
   * Contract 3B: `weapon` may be null on such a hit (EnemyHit.weapon, modules.ts); a reader credits a weapon
   * only where `source` is absent and `weapon` is no null.
   * (W4) `shockSpent` is true when this hit spent a Shock that stood on the body; absent else.
   * Contract 3A2: it is copied from the request's EnemyHit.shockSpent by whoever lands the hit, as `smite` is.
   * R113 (kit/REQUESTS.md; the lead's order of Dec 4, 2026, 1:09 PM MT; the scene's line of 1:09 PM MT):
   * `from` is the place a FOE'S blow came from, on a hit that says `source: 'enemy'` alone: the middle of the
   * blast or of the body that dealt it on the tick of the hit, in L on the state's ground, as `pos` is. It is
   * the request's own word (EnemyHit.from, modules.ts), copied by whoever lands the hit into a place of the
   * event's own (never the request's object), and filled by a sender that lands a foe's hit with no request
   * (the body that hurt another: its own place). Absent when the hit has no place of its own to come from,
   * and on every hit whose source is not an enemy, whatever its request holds: there the blow's way is from
   * the knight, as before, so no event of the knight's hits moves. The scene makes the spark's way from it
   * (atan2 of `pos` less `from`).
   * T51 (the lead's yes of Dec 5, 2026, 10:05 PM MT to the sound builder's ask, and its order of Dec 6,
   * 1:48 AM MT; game-plan/SOUND.md l.166: "a status sound only when the status takes hold; no sound for a
   * tick of damage"): `kind` is the request's own word (EnemyHit.kind, modules.ts), copied by whoever lands
   * the hit only where it says 'status': a tick of a status (a Bleed, a Burn) that has landed. It is absent
   * on every blow, whatever kind the request says or leaves unsaid; there is no other word. Every sender
   * spreads hitKindTold(hit) of hits.ts into its event and writes the key in no other way, so the three
   * (the enemies, the boss, the lords) say it alike; a hit landed with no request carries none. A reader
   * that gives a cue for a blow gives none where the key stands. An event is logged and not hashed: no
   * state and no stored ride moves by it. hitKindStrays (hits.ts) names an event that carries another word.
   * O235, the state's part (ASKS N1 of work/CONTRACT-3-ASKS.md; the effects' painter's ask by
   * kit/REQUESTS.md R15: "The spark's and the burst's item carry the direction of the blow"): `blowFrom` is
   * the place a KNIGHT'S blow came from, on a hit whose source is no enemy and that is a blow: the request's
   * own word (EnemyHit.from, modules.ts: the place of the body that flew or turned, at the hit; the knight's
   * place for a cut or a thrust made from him), copied by whoever lands the hit into a place of the event's
   * own (never the request's object). Absent where the request names no place (a bolt from the sky, a curse,
   * a hit that fills nothing): a reader then reads the knight's place, as before. Absent on a tick of a
   * status, which is no blow, and on every hit whose source is an enemy: that blow's place is `from`, whose
   * word above stands as it stood. Every sender spreads hitFromTold(hit) of hits.ts into its event and
   * writes the key in no other way; a hit landed with no request carries none. Logged and not hashed, as
   * the event's every key. blowFromStrays (hits.ts) names an event that carries a place that is none, or
   * the key beside `source: 'enemy'` or `kind: 'status'`. The scene makes the spark's way from it (atan2
   * of `pos` less `blowFrom`) where it stands.
   * PICK (rule 24, an additive door; R113's word says `from` absent on every hit of the knight's, "so no
   * event of the knight's hits moves", and a word is not changed without the lead's yes): a key of its own
   * beside `from`. Until a sender spreads the reading no event carries it. To undo: the key, hitFromTold,
   * blowFromStrays and the bed's row; nothing else moves.
   */
  | { type: 'enemyHit'; id: number; weapon: DataId | null; amount: number; crit: boolean; pos: Vec; smite?: boolean; guarded?: boolean; source?: 'enemy'; shockSpent?: true; from?: Vec; kind?: 'status'; blowFrom?: Vec }
  /**
   * `credit` (revision 1, the lead's ruling): true for every kill the rider earned, by a weapon or an effect
   * of his, a boss and a boss-owned body included; false only for a removal he did not earn: the field
   * clearing at a boss warning, the far removal, helpers removed with their boss, the level's end.
   * `helper` (revision 1, the manager's ruling): the body was a boss's or a lord's helper. The three kinds
   * (KillKind of types.ts; read them with killKind(event) of state.ts): a true kill counts everywhere; a
   * helper's kill counts for on-kill effects and the run's raw kills, not for lifetime kills, the Bestiary
   * or progress achievements, and pays no XP, gold or chest (LR1); a removal counts for nothing. A boss's
   * kill-equivalent event (boss_kill_proc_every_share) sends no enemyKilled: it is a kill in no tally.
   * Optional in revision 1 (killKind reads the form when it is absent); the sender sets it from the form.
   * Contract 2: `burning` is the Departure's (the record noteDeparture gives back): true when the body died
   * burning (the Fire death, BALANCE-build.md l.92); absent when it did not.
   */
  | { type: 'enemyKilled'; id: number; body: DataId; form: EnemyForm; weapon: DataId | null; credit: boolean; helper?: boolean; burning?: boolean; pos: Vec }
  /**
   * `from`: the id of the enemy that struck; -1 when none (RiderHit.from).
   * O199 (ASKS N3, the scene builder's ask; the lead's yes of Dec 6, 2026, 9:00 PM MT): `pos` is the place
   * the hit came from, on the state's ground, as the hit handed to rider.hurt names it (RiderHit.pos): the
   * place of the body whose touch it was; for a mark or a shot, hitPlace(shape, x, y) of hits.ts, the one
   * reading, at his place on the tick it lands. Absent where the hit names none: a reader then reads
   * `from` as before. The plan: his flinch is "away from the attacker" (BALANCE-feel.md l.252); the kit's
   * request for the rider's item says of its angle "or from the hit's place" (REQUESTS.md l.25, R9).
   * An event is no part of the state: the key moves no hash. riderHitPosStrays(event) of hits.ts names a
   * place that is none (no pair of finite numbers); the bed asks it of every event of every ride.
   * PICK (BALANCE-feel.md l.252 says "the attacker" and names no place for a hit with no body): the place
   * is where the hurt came from on the ground, not the body that owns it, so a shot throws him away
   * from itself and a lane to its side, whoever laid it and whether that body still stands. To
   * undo: the sender hands the owner's place where one stands; no reader changes.
   */
  | { type: 'riderHit'; class: DamageClass; raw: number; taken: number; attack: string; from: number; pos?: Vec }
  | { type: 'riderHealed'; amount: number; source: string }
  /**
   * Contract 3 (V5; SOUND.md, P002): `size` is a gem's tier by gem_tier_breaks, 0 the small one; absent on a thing that is no gem.
   * The lead's ruling of Dec 9, 2026, 2:35 AM MT (the scene lays the ring of a take at `pos`, src/scenes/level/model.ts;
   * the three places are held in tests/sim/integration/take-places.test.ts):
   * `pos` of a gem or of a line of gold taken in play is the knight's place at the take: where he stands when field.collect runs.
   * `pos` of a pickup (a kind of PICKUP_KINDS) is where the pickup lay.
   * `pos` of a gem or of a coin that the Clear settles (field.beginClear) is that thing's own place, where it lay.
   * `amount` of a line of gold is the gold as credited, the land's factor and the knight's Gold gain in it, and not the
   * raw coin (held in tests/data/first-level-defeat-in-play.test.ts, on a land whose factor is over one).
   */
  | { type: 'pickupCollected'; kind: string; amount: number; pos: Vec; size?: number }
  | { type: 'xpGained'; amount: number; source: string }
  | { type: 'levelEarned'; level: number }
  | { type: 'handOpened'; handNo: number; cards: HandCard[] }
  | { type: 'toolUsed'; tool: Tool; handNo: number; position: number | null }
  /**
   * O3218 (exact-rules C3, GAME-PLAN-exact-rules.md l.37: "Validate after each committed change and just before
   * that hand opens. If no longer legal, release and refund the charge, show why, and draw normally"): the
   * cards let a carried Hold go because its item is no longer a legal pick. `item` is the item let go;
   * `charges` the Hold charges left once the one came back (state.charges.hold as the cards leave it). Sent
   * by the cards, once for each such release, in the tick the reserve is taken off; the showing of why is
   * its reader's. A reserve the player takes as his pick now is no such release, and handPicked tells it.
   * PICK (the cards' builder's ask of Dec 11, 2026, 7:51 PM MT, on the lead's order cch210 as he gives it; the
   * plan names the showing and no word for it): one event more and no state, so the word alone moves no
   * hash. To undo: this row, its name in EVENT_TYPES, the sound's row of it (tests/sound/events.ts), the
   * cards' sending. None is sent until the cards send it.
   */
  | { type: 'holdReleased'; item: DataId; charges: number }
  | { type: 'handPicked'; handNo: number; position: number; card: HandCard }
  | { type: 'handSkipped'; handNo: number; xp: number }
  | { type: 'chestDropped'; id: number; source: ChestSource; pos: Vec }
  | { type: 'chestOpened'; id: number; count: number }
  | { type: 'chestChoice'; id: number; choice: DataId | null }
  | { type: 'chestRedrawn'; id: number; redraw: number }
  | { type: 'chestCollected'; id: number; places: ChestPlace[]; gold: number }
  | { type: 'evolved'; item: DataId; into: DataId }
  | { type: 'fused'; parents: DataId[]; into: DataId }
  | { type: 'mutationStage'; element: string; stage: number }
  /** Contract 3 (V5; SOUND.md, L081): `veteran` is true when the elites' data names this one the veteran; absent else. */
  | { type: 'eliteArrived'; id: number; body: DataId; slot: number; veteran?: boolean }
  /** Contract 3 (E13): `pos` is where it stood, as enemyKilled has it. Optional until the director sends it. */
  | { type: 'eliteWithdrawn'; id: number; body: DataId; hp: number; pos?: Vec }
  | { type: 'eliteReturned'; id: number; body: DataId; hp: number }
  | { type: 'eventStarted'; kind: string }
  /**
   * A field event that fell due and was NOT held, said once, so that a count of it needs no key of State
   * and no look into the director's own (the manager's BUILD-40, points 1 to 3: "counted not held"; the
   * lead's yes of Dec 4, 2026, 12:18 AM MT). `kind` is the word eventStarted would have said. The director
   * sends it once for an event: with 'noPlace' on the tick the event's window closes, where it waited unsaid
   * through the window because no place inside the walls would take its whole count (an event at a wall
   * keeps its whole count on the arc inside; it is never thinned to fit); with 'walled' once for the gold
   * runner's event, on the tick his row falls due on a walled level, where he is not sent and no gold event
   * is said until the escape gates ride with him (BALANCE-feel.md l.307); with 'noRoom' on the tick the
   * event's window closes, where it waited unsaid through the window because the event's cap had room for
   * no body of it (the enemies' ask of Dec 4, 2026, 6:16 AM MT, on the manager's BUILD-47 (b)). An event
   * told by eventNotHeld is never also told by eventStarted. On an open level neither 'noPlace' nor
   * 'walled' is sent; 'noRoom' can be, wherever a cap is full through a whole window.
   * (PICK, the lead's, ENEMIES-behaviours.md l.648: the plan gives an event its time and no word for one that
   * cannot be held; the reading is one event more and no state. To undo: this row, its name in EVENT_TYPES,
   * NOT_HELD_WHYS, and the director's senders.)
   * None is sent until the director sends it (its walls' rev).
   */
  | { type: 'eventNotHeld'; kind: string; why: NotHeldWhy }
  /** Contract 3: `role` is BossFight.role (B7); `dread` is true for a warning with the Dread look (V5; SOUND.md, B006). Absent = not told. */
  | { type: 'bossWarning'; fight: number; card: string; role?: string; dread?: boolean }
  /** Revision 1 says the two counts: `left` the on-screen bodies that left their loot; `removed` all taken off. */
  | { type: 'fieldCleared'; left: number; removed: number }
  /** Contract 3 (B7): `role` is BossFight.role; absent = not told. */
  | { type: 'ringLocked'; fight: number; role?: string }
  | { type: 'bossOpen'; fight: number; open: boolean }
  | { type: 'bossKilled'; fight: number; card: string; last: boolean }
  | { type: 'quarterReached'; quarter: number }
  | { type: 'checkpoint'; why: CheckpointWhy; hash: string }
  | { type: 'revivePrompt' }
  /** Contract 3 (R3; STORES.md l.184): `source` is what paid the rise; absent = 'revive', as before. */
  | { type: 'revived'; source?: RiseSource }
  | { type: 'runEnded'; route: EndRoute; bankedGold: number }
  // -------------------------------------------------------------------------------------------------
  // Contract 3: the events it adds. None is sent until its owner sends it.
  /**
   * V1, V6: one beat of an attack, one event a hazard. `id` is the body's number, as enemySpawned.id, and is
   * never left out (a loop that several bodies share ends with the last of them). `hazard` is the hazard's
   * id, -1 on a beat that lays none. `body` is the body's data id, `attack` the name Hazard.attack holds.
   * `pos` at 'strike' is where the strike lands, not where the body stands. `liveAt` is the tick the strike
   * goes live, on a 'tell' whose sender knows it. It stands in place of every module's own tellStarted and
   * hazardStruck.
   * PICK (work/CONTRACT-3-ASKS.md, V1 and section 4; ENEMIES-bosses.md l.487 to l.505): `class` is the hit's
   * class, or 'none' for a mark that hurts nothing (a hazard with `effect`). To undo: drop the word and let
   * a reader ask the hazard.
   */
  | { type: 'attackBeat'; id: number; hazard: number; body: DataId; attack: string; class: DamageClass | 'none'; beat: AttackBeat; pos: Vec; liveAt?: Tick }
  /** V2: a body's own moment that is no attack. `id` is the body's number and is never left out. */
  | { type: 'enemyBeat'; id: number; body: DataId; beat: EnemyBeat }
  /**
   * V2, V7: a hazard is over: a shot ended, hit or missed; a lasting thing is gone. The enemies send it for
   * their hazards, a boss for its own. `id` is the owner's body number and `body` its data id, so that the
   * end of a boss's lasting thing ends its loop of the sound; both optional.
   */
  | { type: 'hazardEnded'; attack: string; hit: boolean; id?: number; body?: DataId }
  /**
   * V3 (SOUND.md, section 6.6, l.580 on): a boss card's own moment that no attack's beat carries. `id` is the
   * body's number, `body` its data id, `moment` a short name its owner gives. The names so far, each owner's
   * list: the Skylord 'climb', 'perch', 'land', 'takeoff', 'blockCrumble', 'crash'; the Warlord 'guardsIn',
   * 'stepBack', 'topple', 'raise'; the Runner 'coins', 'gate', 'lastSeconds', 'sprint', 'helpersIn'; the
   * lords of lands 1 to 4 'lordEnters', 'gateReached', 'breakEnds', 'victoryLocked', 'ringBreaks',
   * 'helpersCalled', 'helperReleased', 'helpersMoved', 'propsRise', 'propsSink', 'bodySinks', 'bodyRises',
   * 'pivot'; the lords of lands 5 to 8 'rimWarned', 'rimRises', 'figuresAppear', 'figureVanishes',
   * 'figuresFold', 'lordSteps', 'handover'; a lord's march 'step', on each weight transfer (the asks' rev 19).
   * The Skylord 'cloudGone', of his land 7 signature (src/sim/boss/skylord-la7.ts, not built on Dec 3, 2026;
   * its owner's name of 2:10 PM MT, the lead's yes of 2:00 PM MT). The Breaker (src/sim/boss/beats.ts,
   * `sayMoment`; its owner's list of Dec 3, 2026, 2:33 PM MT): the moment is the id of its cue in the plan's
   * sound list, sent only where the data's sound triggers pair it with that body: 'B016', 'B017', 'B083',
   * 'B166', 'B241', 'B251', 'B252', 'B285', 'B358', 'B359', 'B440', 'B454', 'B507', 'B553', 'B566', 'B633',
   * 'B650', 'B666'. The same owner names one attackBeat beside them by the data's key (body, attack, beat):
   * `enemy_la7_briar_boggart|Standing Stone|tell`.
   * A string, since the list grows with each card (the mapper's pick).
   */
  | { type: 'bossBeat'; id: number; body: DataId; moment: string }
  /**
   * B3 (ENEMIES-lords.md l.38): a lord reached a gate of his health, on the tick it is reached; `phase` is
   * the phase just entered, a number as BossFight.phase is: 2 at the first gate, 3 at the second.
   * PICK (work/CONTRACT-3-ASKS.md, B3 and section 4; ENEMIES-lords.md l.38): one name, `lordPhase`, beside
   * lordKilled. To undo: rename it.
   */
  | { type: 'lordPhase'; fight: number; card: string; phase: number }
  /**
   * B4 (ENEMIES-lords.md l.43; exact-rules F6, H5): a lord's victory locked, on that tick. `mount` is the
   * mount awarded, `opensLand` the land it opens; null when none. The same three values are kept in
   * state.stats.lordKilled. bossKilled stays for the ring's end, lord_death_s later, with the payout.
   */
  | { type: 'lordKilled'; fight: number; card: string; land: number; mount: DataId | null; opensLand: number | null }
  /** B5 (ENEMIES-bosses.md l.540 to l.543): a fight ended without a kill: the boss left. `pos` is where it left the ring. */
  | { type: 'bossEscaped'; fight: number; card: string; pos: Vec }
  /**
   * B13 (ENEMIES-lords.md l.377): the ring's radius changed; `r` is the new one.
   * PICK (work/CONTRACT-3-ASKS.md, B13, names the event and not its tick; ENEMIES-lords.md l.377): it is
   * sent once for each change, on the tick ring.r stands on ring.next.r. To undo: send it elsewhere.
   */
  | { type: 'ringChanged'; fight: number; r: number }
  /**
   * V9 (SOUND.md, S018, A054; ENEMIES-bosses.md l.540 to l.543): the ring is over, sent once at every end of
   * a ring: the boss's death, an escape, a fight that a revive or a gate resets. The fight's frame sends it.
   */
  | { type: 'ringFell'; fight: number }
  /**
   * W3, V8: a named moment of a weapon. `slot` is its index in build.weapons, -1 for a mutation line, whose
   * `weapon` is then `mutation_<line>`; `pos` is where it happens. `last` is written only on the beat
   * 'end': true when none of that weapon's things is open on the field after it. The geometry is state.shapes.
   * T52 (the scene's builder's need of Dec 6, 2026, 5:14 AM MT, for the effects' painter's ring of a stone
   * that bounced, src/contracts/world.ts, `look`): `way`: the way the weapon's thing goes AFTER the beat,
   * in radians as a sector's `dir` (Math.atan2(y, x) of its step in the state's own axes), from -PI to PI.
   * Its MAKER writes it on a beat that turns a thing, where `pos` alone tells a reader no way: the Rune
   * Stones' beat 'bounce' (game-plan/SOUND.md l.313, "turns to the next ... or turns at the edge of the
   * 10 L box round the knight"), the stone's NEW way. Absent: no way is told, and a reader makes none up
   * (the scene lays the ring with `size2` 0). The bed names a way that is no number of that span.
   * PICK (SOUND.md l.313 names the beat and no way): one optional number on this event, no second event
   * and no word of state. To undo: take the key out; nothing is hashed with it.
   * The weapons' builder writes it on a stone's turn at a foe and at the box's edge; a return on a lone
   * target tells none (his PICK at the beat, src/sim/weapons/rune_stones.ts). Read against the tree by
   * tests/sim/contract/writers-named.test.ts:
   * WRITER of weaponFired.way: `beatWay(` in src/sim/weapons/rune_stones.ts.
   */
  | { type: 'weaponFired'; slot: number; weapon: DataId; form: Slot['form']; beat: WeaponBeat; pos: Vec; last?: boolean; way?: number }
  /** W4: a status was laid on a body that did not hold it; sent on that tick only, by the weapons. `weapon` is what laid it. */
  | { type: 'statusLaid'; id: number; status: LaidStatus; weapon: DataId }
  /** R6 (SOUND.md, section 6, M001 to M009): the knight started or stopped moving; sent on the change only. */
  | { type: 'riderMoved'; moving: boolean }
  /** R6: the knight's facing flipped; sent on the change only. */
  | { type: 'riderTurned'; facing: 1 | -1 }
  /** R6 (SOUND.md, A031, B004): the first tick of the knight's touch with a solid, the ring's wall or a boss's body. `id` is the solid's or the body's, where it has one. */
  | { type: 'riderBumped'; into: 'small' | 'heavy' | 'ringWall' | 'boss'; id?: number }
  /** R7 (SOUND.md, P011): the field broke a prop. */
  | { type: 'propBroken'; pos: Vec }
  /**
   * T49 (the lead's yes of Dec 5, 2026, 11:11 AM MT, on the scene's ask of 8:41 AM MT, "the end's own word";
   * the field's builder's words of 11:14 AM MT): a raised barrier was taken off, sent by the field in that
   * tick, once for each: `id` the barrier's, `how` a word of BARRIER_ENDS ('spent' at its `until`; by
   * field.lower 'lowered', or its owner's word, 'shattered', 'sunk' or 'moved' (R181: types.ts, BARRIER_ENDS; on 'moved' nothing ended)), `pos` the middle of its shape (it is off the list when the word is read), `what` its
   * word where it had one. Made by barrierEnd of state.ts.
   * PICK (types.ts, Field.barriers: a barrier that is taken off is dropped from the list; the scene's ask
   * names "an event with the barrier's id and how it went, or the barrier kept in the list with the tick
   * and the word"): an event, so that no reader of the solids moves and no state is kept for a picture.
   * To undo: this row, its name in EVENT_TYPES, the field's two sendings.
   */
  | { type: 'barrierEnded'; id: number; how: BarrierEndHow; pos: Vec; what?: BarrierWhat }
  /** R7 (SOUND.md, P013): the field dropped a pickup. */
  | { type: 'itemDropped'; kind: PickupKind; pos: Vec }
  /** R7 (SOUND.md, P014): the Phial's freeze is over: one event, sent by the field phial_freeze_s after the touch. A body's own thaw is not told. */
  | { type: 'freezeEnded' }
  /** R10 (SOUND.md, R028): the revive's safety aura ended: sent by the rider once, on the first tick at or past rider.reviveSafetyUntil, and not when the run ended first. */
  | { type: 'auraEnded' }
  /** G1 (SCREENS-run.md l.1026): a land's rule first acted on this run, on that tick. "Once" over the save is the app's. */
  | { type: 'landRuleMet'; land: number };

/** An event as it leaves the rules: with the world tick it happened on. */
export type SimEvent = SimEventBody & { tick: Tick };

/** Every event name, for the counts of the riders and the sound map. */
export const EVENT_TYPES = [
  'enemySpawned', 'enemyHit', 'enemyKilled', 'riderHit', 'riderHealed', 'pickupCollected', 'xpGained',
  'levelEarned', 'handOpened', 'toolUsed', 'handPicked', 'handSkipped', 'chestDropped', 'chestOpened',
  'chestChoice', 'chestRedrawn', 'chestCollected', 'evolved', 'fused', 'mutationStage', 'eliteArrived',
  'eliteWithdrawn', 'eliteReturned', 'eventStarted', 'bossWarning', 'fieldCleared', 'ringLocked', 'bossOpen',
  'bossKilled', 'quarterReached', 'checkpoint', 'revivePrompt', 'revived', 'runEnded',
  // Contract 3B: the names contract 3 added (CONTRACT_3_EVENTS below), in its order.
  'attackBeat', 'enemyBeat', 'hazardEnded', 'bossBeat', 'lordPhase', 'lordKilled', 'bossEscaped', 'ringChanged', 'ringFell',
  'weaponFired', 'statusLaid', 'riderMoved', 'riderTurned', 'riderBumped', 'propBroken', 'itemDropped', 'freezeEnded', 'auraEnded',
  'landRuleMet',
  // The walls' seam (BUILD-40): a field event that could not be held.
  'eventNotHeld',
  // T49: a raised barrier was taken off.
  'barrierEnded',
  // O3218: a carried Hold was let go, its item no longer a legal pick.
  'holdReleased',
] as const satisfies readonly SimEvent['type'][];

/**
 * Contract 3: the names of the events this cut added; none is sent until its owner sends it.
 * Contract 3B: every one stands in EVENT_TYPES too (the sound makes one of each now), so EVENT_TYPES is
 * every event name once. This list stays for a reader that asks which names contract 3 brought.
 */
export const CONTRACT_3_EVENTS = [
  'attackBeat', 'enemyBeat', 'hazardEnded', 'bossBeat', 'lordPhase', 'lordKilled', 'bossEscaped', 'ringChanged', 'ringFell',
  'weaponFired', 'statusLaid', 'riderMoved', 'riderTurned', 'riderBumped', 'propBroken', 'itemDropped', 'freezeEnded', 'auraEnded',
  'landRuleMet',
] as const satisfies readonly SimEvent['type'][];
