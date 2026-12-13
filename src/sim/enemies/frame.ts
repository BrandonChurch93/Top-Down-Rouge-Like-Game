// The frame of the enemies' second hand (Phase 2, wave 0; work/PHASE-2-MAP.md, 3.1, rows D1 and D2): what a
// file of cards outside index.ts gives the enemies' module, and what the module gives it back. Types only:
// no number of the game and no rule stands here. A hand keeps the cards of some bodies (the sixteen named
// elites in ./elites/, a behaviour's own file beside this one); the module keeps the body: its place, its
// motion between attacks, the push, the guard, the freeze, the stun, the leaving. A hand imports this file,
// the folder's shared parts (hand.ts, reads.ts, radians of bodies.ts), the contract, the data and the core's
// rng and math, and nothing else of this folder: never index.ts.
import type { Ctx, DamageClass, DataId, Enemy, EnemyHit, Hazard, HazardShape, JsonObject, State, Tick, Vec } from '../contract/index';

/** The words of the gaits (BALANCE.md, the speed classes), slowest first. */
export type Gait = 'Slow' | 'Walk' | 'Run' | 'Sprint';

/** What a hand answers for one body on one tick. */
export type HandSays = 'busy' | 'free';

/**
 * The words of the module's own machine, kept in `enemy.ai.st`. A hand that plays a card writes them, so
 * that the guard, the push share and the crowd read the body as they read every other: `tell` from the
 * tell's first tick, `strike` while the strike lasts, `recover` through the recovery, `move` when it ends.
 */
export type CardStage = 'move' | 'tell' | 'strike' | 'recover';

/**
 * The keys of `enemy.ai` a hand writes beside its own bag: the stage, the tick it ends, the locked bearing
 * (dx, dy), the facing (fx, fy: a unit vector, still from the tell on unless the card says it turns) and
 * `hz`, the id of the first hazard of the attack under way or -1. The module shifts `until` and the hazard
 * of `hz` by a tick on a tick the body is frozen or stunned, and calls `hold` for the rest.
 */
export interface CardKeys {
  st: CardStage;
  until: Tick;
  dx: number;
  dy: number;
  fx: number;
  fy: number;
  hz: number;
}

/** The pose of a guard a card names for this tick; the module reads it in enemies.damage. */
export type GuardPose = 'up' | 'down';

/** What the module lends a hand. Every call is the module's own rule, so that each is kept in one place. */
/** A Small Child of a body (ENEMIES-behaviours.md l.343): its health class and the id of the parent it broke from. */
/**
 * `tough`: the child is the tougher form, as the body it broke from was (./splitter.ts, childClassOf); the
 * module writes the word on it at its birth (./reads.ts, markTougher). Absent on a plain brood's child.
 */
export interface SmallChild { hpClass: string; of: number; tough?: true }

/**
 * A damage shape of a card that would begin, as Keep a way out reads it (ENEMIES-behaviours.md l.39; the
 * rider's wayOut): where it lies, the tick it first hurts, and the tick it ends (it hurts on every tick from
 * `from` and before `to`). A thing that travels is laid as the whole ground it crosses.
 */
export interface Laid {
  shape: HazardShape;
  from: Tick;
  to: Tick;
}

export interface Host {
  /**
   * The arrival grace is over, the body is on screen and no boss or lord holds it back from a new tell. The
   * behaviour's own cap ("at most two ...") is its card's and its hand's to count; the land's place is
   * `place`. (For the second hand while it does not say `places`, also: a place of the land is free.)
   */
  mayStart(e: Enemy): boolean;
  /**
   * The one reading of the arrival grace (BALANCE-feel.md l.399; ENEMIES-behaviours.md l.29), for every file
   * that asks after it alone (a land rule's bracket; the lead, Dec 4, 2026, 1:19 PM MT: "the land rules' file
   * keeps no reading of its own of the grace"): false until the body has been on screen for the grace, the
   * ticks it was held inside it (a Freeze, a stun: BALANCE-build.md l.94, LR80) not counted; true from the
   * tick the grace ends. Nothing of the screen now or of a boss's hold, which `mayStart` adds. The module's
   * host (hostOf) always gives it; optional as the frame's later words are, for a bed's stand-in host.
   */
  graceOver?(e: Enemy): boolean;
  /**
   * The land's WarningBudget (ENEMIES-behaviours.md l.38; BALANCE.md l.331): one count of places for every
   * card of the module and of every hand. A hand asks it on the tick a card would begin, after `mayStart` and
   * after every condition of its own: true, and one place is the body's from this tick, the tell's first,
   * and the card begins now; asking again while it holds one is true and changes nothing. False: none is
   * its on this tick, because none is free, or a better claim waits for the free one (an elite before an
   * ordinary body, then the one refused first, ties by arrival), or StartGap stands (another body of the
   * same behaviour took a place within the gap). A refusal for want of a place notes the body's claim, which
   * lives while it asks again each tick. One place a body, whatever the card and its linked attacks.
   * `laid`: the damage shapes the card would lay, asked for only when a place is the body's to take: Keep a
   * way out (l.39) is asked of them before the place is taken, and with no way out the answer is false, no
   * place is taken and no claim noted (the start is held, and asked again no sooner than one step of the
   * probe later; given up when the body no longer asks).
   * Optional in the type alone, for a bed that builds a host of its own: the module's host always has it.
   */
  place?(e: Enemy, laid?: () => readonly Laid[]): boolean;
  /**
   * Keep a way out for a later warning of a card under way (ENEMIES-behaviours.md l.39, "delay the later
   * attack, or cancel it before showing any mark or wind-up"; l.141, "recheck range, terrain and safe route;
   * skip the follow-up if any fail"; l.216): the shapes the warning would lay are asked of the rider's way
   * out, once. True: he keeps one, and the warning begins now. False: none, and the hand gives the warning
   * up. The module tells the rider how the start went. The body is null for a warning
   * that outlives its body (a pool where its glob stops). `place` asks the same for a card's first warning, of
   * the shapes its `laid` gives, and holds the start while there is none.
   * Optional in the type alone, as `place` is.
   */
  room?(e: Enemy | null, laid: readonly Laid[]): boolean;
  /**
   * Keep a way out for a start that takes no place of the land (an event's, whose place is its own;
   * ENEMIES-behaviours.md l.38, l.39): the shapes the warning would lay are asked of the rider's way out.
   * True: he keeps one, and the warning begins now. False: none; the start is held as `place` holds one
   * (told as delayed once, asked again no sooner than one step of the probe later, given up on the first
   * tick the body asks no more).
   * Optional in the type alone, as `place` is.
   */
  hold?(e: Enemy, laid: readonly Laid[]): boolean;
  /**
   * The HUD's guard alone (ENEMIES-behaviours.md l.37: "Attack attempts ... obscured by UI ... do not enter
   * wind-up"), for a card's START by a body that still holds its place of the land, where `place` is not
   * asked again (a start while its last card's marks still warn; a landing that kept the place). `laid`: the
   * shapes the card would lay that hurt. True: the card may begin as far as the HUD goes (no part of the
   * body's box is under the HUD, or the card lays nothing that hurts: a support cast is no attack attempt).
   * False: it does not begin on this tick. Nothing is taken, noted or told: the body is not ready, and asks
   * again on a later tick. `place` asks the same itself of a body that holds no place yet. Not for a later
   * act or a follow-up of a card under way (`room` is theirs).
   * Optional in the type alone, as `place` is.
   */
  clear?(e: Enemy, laid: readonly Laid[]): boolean;
  /**
   * A land rule's follow-up of the body's attack that just ended (Shared placement, ENEMIES-behaviours.md
   * l.519: "A delayed follow-up consumes one `WarningBudget` place from its tell to the last possible
   * harmful hit, slow or block, transferring the parent place when one is still held rather than counting
   * twice. An already warned effect keeps its place; never evict it for a new one ... the rider must keep a
   * reachable `EscapeGap` ... If a follow-up cannot meet the tests, use the plain parent result"). The
   * effect is laid as given, with `own.place: true`, and is the answer; null, and nothing is laid, when no
   * place of the land is its to take or the rider would keep no way out with it on the ground. The place
   * the body holds passes to the effect; a body that holds none takes a free one. The module tells the
   * rider how the asking went.
   * Optional in the type alone, as `place` is: a hand of a bed with none lays its effect itself.
   */
  follow?(e: Enemy, init: Omit<Hazard, 'id'>): Hazard | null;
  /**
   * A follow-up of several hazards that are ONE instance of their rule (l.523: "A cast with multiple rays or
   * a file with several bodies counts as one instance"; Shatter Shards' three rays, l.572): as `follow`, with one place
   * of the land, held by the first of them, and the way out asked once with all of them on the ground. The
   * hazards as laid, in the order given; null, and none laid, when the place or the way out says no.
   */
  cast?(e: Enemy, inits: readonly Omit<Hazard, 'id'>[]): Hazard[] | null;
  /**
   * The rest of the site of a rule's effect that a hand laid itself (through `follow` or `cast`), asked by
   * the hand once the effect is on the ground (ENEMIES-behaviours.md l.523: "use `LandRule.SiteRest` 1.50 s
   * from the end of the live phase before the same footprint may host another instance (any intersection of
   * shapes counts as the same site)"). The module keeps the hazard's footprint at rest from the hazard's
   * `endAt`, as it keeps the sites of the land's own effects (./landrule.ts, restSite), so that every
   * rule's `siteFree` sees it: the land's and every hand's. The hazard names its rule in `own.rule`; one
   * that names none is no rule's effect, and nothing rests. The rest shows nothing, hurts nothing and holds
   * no place of the land.
   */
  rest?(e: Enemy, hazard: Hazard): void;
  /**
   * A carrier's authored attack ended (LandRule.ended): said by a hand of its own file where its card's
   * last strike is over, and passed by the module to every land rule of its list.
   */
  ended?(e: Enemy, end: RuleEnd): void;
  /**
   * The land rules' say of a card's aim (LandRule.aim), asked by a hand where it takes its aim: absent
   * while no rule of the list has one, and in a bed of one hand.
   */
  aim?(e: Enemy, heading: string, plain: Vec): Vec | null;
  /**
   * A land rule's start before the hand's own (LandRule.start): absent while no rule of the list has one.
   * A hand asks it once its card is ready but for the feet's own "When", the place and the way out.
   * 'none': no rule took the tick, the hand goes on as ever. 'step': a rule took the body's place and began
   * a step; the hand does nothing more and says `busy`. 'wait': a rule took the tick with no place (it
   * waits for one); the hand begins no card on this tick and moves as ever, but a hand that would hold its
   * distance goes on toward the rider instead (the Skirmisher in its band: the lead's ruling of Dec 4, 2026,
   * 6:12 AM MT, "the carrier goes on approaching until the point is in range").
   */
  ruleStart?(e: Enemy, ready: () => readonly Laid[] | null): 'none' | 'wait' | 'step';
  /**
   * The place is given back: said by a hand with `places` on the tick the last possible damage of the card
   * is over; twice does nothing. The module gives it back itself when the body is gone, and for every body
   * of a hand without `places` by its own rule (the stage, the hazards that can still hurt, `keeps`).
   */
  free?(e: Enemy): void;
  /** How far the body goes on this tick at a gait, in L: the gait's speed times what slows the body. */
  stride(e: Enemy, gait: Gait): number;
  /** The damage of a class on this level, before armour: what every hazard carries in `raw`. */
  raw(cls: DamageClass): number;
  /**
   * Move the body by (dx, dy) L on this tick under the solids' rule (a charge, a march). It gives back the
   * share of the way it went, 1 when nothing stood in it: a hand never writes `pos` across a solid itself.
   */
  step(e: Enemy, dx: number, dy: number): number;
  /**
   * The share of the way (dx, dy) the body could go from where it stands before a solid or a ring's wall
   * stops it, 1 when the way is clear. It moves nothing: a card asks it of a lane before it commits.
   */
  way(e: Enemy, dx: number, dy: number): number;
  /**
   * One step of a walk to a place, the way round a solid as the module's own walk takes it (the keeper's row
   * O3765; BALANCE-feel.md l.326: props "stop ground bodies only"): the body goes `len` L toward `to`, or
   * onto `to` where it lies nearer than that; with `past` the whole `len` along the same way, beyond `to`.
   * Straight where the way is clear; along the edge of a solid that stands in it, on the side the module
   * keeps for the body until the place opens again, and never into it (the pursuit's own two rules, read
   * and not written anew). The wall of a locked ring ends the step of a body that stood whole inside it, as
   * it ends a stride of the module's. A body that flies is stopped by what stops a flier alone.
   * It gives back the share of `len` the body went: 1 for the whole, 0 where `len` is not over 0 or the body
   * stands on `to`. Of the body it writes the place (`pos`) alone, and in the module's own bag the turn it
   * keeps round a solid, which the pursuit shares: the speed told (`vel`) and the facing are the hand's to
   * write, as after `step`. Not asked of it: the room of the crowd and the knight in the way.
   * `to` is also how far ahead the way is felt for a solid (no farther than the place): a hand that walks
   * along a bearing names a place well ahead on it, with `past` or without.
   * Optional in the type alone, as `place` is: a hand of a bed with none falls back to `step`.
   */
  walk?(e: Enemy, to: Vec, len: number, past?: boolean): number;
  /**
   * A rally: link the targets to `by` until the tick; `speedOnly` leaves their next Graze as it is.
   * `pushCap`, where the rally's card names one (ENEMIES-elites.md l.45, `CaptainBraceKnockback`): the most of
   * a push a linked body that is no elite takes while the link lasts; the hand reads it from its card.
   */
  link(by: Enemy, targets: Enemy[], until: Tick, speedOnly: boolean, pushCap?: number): void;
  /** End every link `by` holds; with `targets`, its links to those bodies alone (a body that leaves a zone). */
  unlink(by: Enemy, targets?: readonly Enemy[]): void;
  /**
   * Put a child of `parent` on the field; null when the cap is full or the place is not legal. The parent is
   * null when it is dead and gone by the birth (a Splitter's brood rises after its tell). With `small` the
   * child is a Small Child of the body (ENEMIES-behaviours.md l.343: the health class given, Walk, Graze on
   * touch only, no card of its own, no experience and no loot); without it, a body as the roster has it.
   * With `hpClass` (and no `small`) the child is the roster's body in all but its health class: the class
   * word given and that class's health of the data, times the share its living parent came with, the whole
   * when none lives (ENEMIES-elites.md l.77, "Kennel Call raises Fodder Gargoyle Hounds at Run speed with Pack
   * Flanker pursuit and Cut-in"). The hand reads the word from its card. Both words together are a fault.
   */
  spawnChild(body: DataId, pos: Vec, parent: Enemy | null, small?: SmallChild, hpClass?: string): Enemy | null;
  /**
   * The births a cast may tell (the manager's BUILD-53, point 10, as the lead told it on Dec 4, 2026, 8:47 AM
   * MT; kit/addenda/023, rule 1, "No warning is shown for a body that is not born"; ENEMIES-elites.md l.21,
   * "marking only the exact count of circles that will actually spawn"; ENEMIES-behaviours.md l.366, "skip if
   * cap or spawn budget is full, or use fewer valid positions"): of `sites`, in the asker's order, those where
   * a child of the body `child` may be born as `spawnChild` judges a place, and no more of them than the cap
   * has room for; with room for k of n legal sites, the first k (never none because all n do not fit). The
   * room is the cap's over the bodies on the field, the bodies the director's warnings have promised and the
   * births every OTHER caster has promised; `e`'s own promise is not held against it. It asks, and takes
   * nothing: a hand asks it in its card's "When" and skips the cast when the answer is empty.
   * Optional in the type alone, as `place` is: a bed of one hand may have none.
   */
  births?(e: Enemy, child: DataId, sites: readonly Vec[]): Vec[];
  /**
   * The same answer as `births`, taken: from this call on the cap holds a place for each site of the answer
   * ("THE PROMISE IS OF THE BIRTH: the count told is the count born (told places count as taken from the tell
   * on)"), so no arrival, no event and no child of another body is born into them. A caster holds one
   * promise: a new call takes the old one's place, and `promise(e, child, [])` ends it. `spawnChild(child, p,
   * e)` of a promising parent spends one place of it and is not refused by the cap. A caster that leaves the
   * field takes its promise with it ("A caster killed in its tell ends the cast").
   * Optional in the type alone, as `place` is.
   */
  promise?(e: Enemy, child: DataId, sites: readonly Vec[]): Vec[];
  /**
   * True for a Small Child (ENEMIES-behaviours.md l.343): a body `spawnChild` made with `small`, and no
   * other; a child born as its roster has it is none, nor is any body the waves or a fight brought.
   * Optional in the type alone, as `place` is: a bed of one hand may have none.
   */
  small?(e: Enemy): boolean;
  /**
   * A strike of a body lands on another body (a Sapper's blast, "Heavy to rider and enemies"): the class's
   * damage of the level is dealt to `target`; true when it died of it. The module rules what such a death
   * pays; it calls the dead body's hand (`died`, weapon null) as for a kill.
   * R113 (src/sim/contract/events.ts, enemyHit.from: "the middle of the blast or of the body that dealt it
   * on the tick of the hit"): `from` is the blast's middle, where the strike has one; without it the place
   * is `by`'s; with neither the hit that is told names no place.
   */
  hurt(target: Enemy, cls: DamageClass, by: Enemy | null, from?: Vec): boolean;
  /** The body dies by its own card (a Sapper at its blast): what it leaves is the module's rule; no `died` is called. */
  perish(e: Enemy): void;
  /** The body leaves the field alive by its own card (a Plunderer that got away): no kill, nothing left. */
  escape(e: Enemy): void;
}

/**
 * A blow to come of a hand's card, for EnemiesModule.toldBlows: the shape the strike will lay from where the
 * body stands along its locked bearing, and the ticks it hurts from the tick the tell ends. A thing that
 * travels is said as the whole ground it crosses, as `Laid` says it.
 */
export interface Told {
  shape: HazardShape;
  ticks: number;
}

/** A file of cards the module hands some of its bodies to. */
export interface Hand {
  /** True for a body whose cards this hand holds. */
  plays(e: Enemy): boolean;
  /**
   * One tick of the body's cards, called in the module's `think` in place of its own choice of a card.
   * `busy`: an attack is under way and the module does not steer the body. `free`: the module moves it.
   */
  think(state: State, ctx: Ctx, e: Enemy, host: Host): HandSays;
  /** A tick the body is frozen or stunned: shift every clock of the hand's own and its other hazards by one. */
  hold(state: State, ctx: Ctx, e: Enemy): void;
  /**
   * EnemiesModule.toldBlows (the lead's order of Dec 7, 2026, 7:19 PM MT): asked of a body whose stage is
   * `tell`. What the strike of the card under way will lay that hurts and that the tell did not lay: a
   * card that lays no mark for the body (ENEMIES-behaviours.md l.81, "The wind-up is the warning"), a shot
   * that is laid at its release. Nothing for a card whose hazard stands in state.hazards through its tell:
   * its reader finds it there. It reads only: it writes nothing and draws from no stream. A hand that has
   * no such card says nothing.
   */
  told?(state: State, ctx: Ctx, e: Enemy): readonly Told[];
  /** The body is killed, removed or withdrawn: spend its hazards and links, keep what is left of each cooldown. */
  leave(state: State, ctx: Ctx, e: Enemy): void;
  /**
   * Once a tick, before any body thinks: what lives apart from a body (a shot in flight, a pool, a brood
   * that rises where its parent fell). A hand that keeps no such thing has none.
   */
  tick?(state: State, ctx: Ctx, host: Host): void;
  /**
   * The body was killed (a kill, never a removal), called before `leave`: the cards a death plays (a Split,
   * a Dead Fuse). `weapon` is the kill's, null when no weapon of the rider dealt it.
   */
  died?(state: State, ctx: Ctx, e: Enemy, host: Host, weapon: DataId | null): void;
  /**
   * True for a hand whose body goes by a walk of the hand's own between two cards (a strafe, an orbit, a
   * seeking, a flight from the rider), where the hand answers `busy` with no card under way (the stage is
   * `move`). OWED O297 (the contract's Enemy.goTo and Enemy.pausedUntil, read through sentTo and pausedAt of
   * sent.ts; the lead's order of Dec 6, 2026, 11:17 PM MT): on a tick such a body is stood still or sent by
   * its boss the module asks the hand as on any tick, and where the hand began and holds no card it puts the
   * body back where it stood and walks it by its own pursuit, which hears the two words (index.ts, thinkHand).
   * A hand that says nothing keeps every step of its own: one whose bodies the module's pursuit walks
   * (`free`) is bound there already.
   */
  walks?: true;
  /**
   * The heading of the card the body has under way, as the data's tables of the cards are keyed: the module
   * asks it while the body's stage is not `move` and copies it into `Enemy.act.card` (contract 3, E15). A
   * hand without it writes its bodies' `act` itself (the second hand).
   */
  card?(ctx: Ctx, e: Enemy): string;
  /**
   * True while the card under way keeps its place of the land's WarningBudget though neither its stage nor a
   * hazard says so: a dig toward its tell, a recovery that a linked attack of the same card may follow ("One
   * reserved place for both", ENEMIES-behaviours.md l.92, l.216, l.451, l.477).
   */
  keeps?(state: State, ctx: Ctx, e: Enemy): boolean;
  /**
   * True while no push moves a body of this hand that is no elite: the tell of a card whose body stays planted
   * for it, and the travel of an authored strike (ENEMIES-behaviours.md l.28, l.36). Asked only of a body in
   * its tell or its strike; a hand that says nothing takes every push as before.
   */
  planted?(e: Enemy): boolean;
  /**
   * Contract 3A3 (src/sim/contract/types.ts, EnemyForm, 'part'): a hit of the rider's landed on a part this
   * hand's body holds (`part.parent` is `holder.id`). The hand keeps the part's own health in its card's
   * state and gives back how much of `amount` landed; the module tells that as the hit and never takes the
   * part off the field by its `hp`: the hand does (Host.escape) when its card says the part is broken.
   */
  partHit?(state: State, ctx: Ctx, holder: Enemy, part: Enemy, amount: number, hit: EnemyHit, host: Host): number;
  /**
   * This hand says `host.free` itself for the places its bodies took by `host.place`: the module gives such a
   * place back only when the body is gone.
   */
  places?: true;
  /**
   * O158 (the module's door `resumed`, ./index.ts): a ride was taken up from the store and the module has
   * laid the body's bag anew, as a body's is at its birth. `old` is the bag as it was saved. The hand copies
   * from it what the body IS by its cards (a Small Child of a brood, a runner that has kicked) and leaves
   * every word of a card under way behind: no hazard of the hand's stands any more. It draws from no stream
   * and sends no event. A hand that says nothing starts its body as one newly born.
   */
  anew?(state: State, ctx: Ctx, e: Enemy, old: JsonObject): void;
}

/** Where and how a body's authored attack ended, as a land rule is told of it (LandRule.ended). */
export interface RuleEnd {
  /**
   * The ground point the attack ended at: the stopped feet of a rush (Cut-in, Ram), the tip of a standing
   * cone (Hook, Shield Shove), the far face of a Shell Snap, the tip of a shot where it stopped (of a fan
   * the centre ray's), the centre of a live Lit Fuse blast.
   */
  at: Vec;
  /** The attack's bearing as it was locked, a unit vector. */
  dir: Vec;
  /** The heading of the attack's card, as the data's tables are read by it. */
  card: string;
  /** True for a rush that a solid or a root stopped short of its lane's end. */
  blocked: boolean;
}

/**
 * A land rule that lives in a file of its own (ENEMIES-behaviours.md l.502 to l.535), as the module's list
 * of them (rules.ts) calls it. A rule tests its carrier itself (the three bodies of its row, regular or
 * elite), lays its effects through landrule.ts (layRule: the cap, the site, the place, the way out, the
 * site's rest) and writes no line of another file.
 */
export interface LandRule {
  /** The rule's name, as its hazards carry it in `attack` and `own.rule`. */
  rule: string;
  /**
   * The name of an entry of a carrier's own bag (`e.ai`) that the rule keeps there and that an elite
   * withdrawn at a boss's warning takes with it (ENEMIES-bosses.md l.71: the elites return "each keeping its
   * own health and attack timers"; the lead's O548). Where the body carries the entry as it is withdrawn,
   * the module writes it into the bag's `note` (`{ [keep]: entry }`), the director keeps the note beside
   * the timers and hands it back, and the module puts the entry back under its own name, the note gone,
   * before any rule or hand thinks of the body that returned. A body without the entry leaves with no note.
   */
  keep?: string;
  /**
   * A body's authored attack ended, once for each completed sequence (of a linked pair the last completed
   * movement alone; never a cancelled one, never a shot that went with its shooter, never a Dead Fuse).
   * Every body of the module is passed: the rule answers for its own carriers.
   */
  ended?(state: State, ctx: Ctx, host: Host, e: Enemy, end: RuleEnd): void;
  /**
   * A giant called helpers (the contract's EnemiesModule.landRuleCalled, src/sim/contract/modules.ts; the
   * keeper's row O2391; game-plan/boss-cards/LA8-dawnreach-terrace.md l.219: "Called Acolytes: they carry
   * the land rule as their regular does"): said by the boss once a call, on the tick the helpers are born
   * and after the last of them is born. `body` is the giant, `born` the helpers of that call in the order
   * born, each in state.enemies already and each where the boss put it. Every call of every giant is
   * passed: the rule answers for its own giants and its own carriers among those born, and what it makes
   * of them is its own (a word in a helper's bag; the rule's file says it). The door keeps no state.
   */
  called?(state: State, ctx: Ctx, host: Host, body: Enemy, born: readonly Enemy[]): void;
  /**
   * A body was killed (by the rider, or by another body's strike), after it let its own hazards go: never
   * on a clear, a despawn or a helper's removal.
   */
  died?(state: State, ctx: Ctx, host: Host, e: Enemy): void;
  /** Once a tick, before any body thinks, beside the hands' own tick; whether bodies stand or none. */
  tick?(state: State, ctx: Ctx, host: Host): void;
  /**
   * The aim of a card, asked where the body takes it and before its lane, its place and its way out are
   * asked (a Skirmisher's shot, each leg of a Charger's Ram, the return from its landed feet): `plain` is the body's own unit
   * bearing to the rider. A rule answers `plain` for a body it has no say of, a unit bearing of its own, or
   * null: the card does not begin on this tick. The rules of the list are asked in the list's order, each
   * with the answer of the one before it.
   */
  aim?(state: State, ctx: Ctx, host: Host, e: Enemy, heading: string, plain: Vec): Vec | null;
  /**
   * True while a step of the rule carries the body (asked once a tick for a body that is between its cards,
   * after the push, the freeze and the stun): the rule moved it on this tick, the body's own think is not
   * run, the body gives no touch and the place it holds stays its own. On the first tick the rule says
   * false the body thinks as ever, from where it stands, with the place still its own: a card that begins
   * keeps it, and the module gives it back on that tick's end otherwise. Through a freeze or a stun the rule
   * is not asked: the place is kept, and the step goes on at the thaw if the rule says true again.
   */
  step?(state: State, ctx: Ctx, host: Host, e: Enemy): boolean;
  /**
   * A card of the body is ready to make an attempt (its cooldown over, its behaviour's cap free, the grace
   * over, on screen, not held back), asked before the body's own feet are tested and before its place:
   * `ready` reads the card's own "When" at `e.pos` as it stands when called and gives the shapes the card
   * would lay from there, or null when it would not begin. A rule may set `e.pos` for the call and must set
   * it back. True with the body's place taken by the rule itself (Host.place): a step began; the body does
   * nothing more on this tick, gives no touch, and `step` is asked from the next tick on. True with no
   * place taken: the rule waits (for a place); no card begins on this tick and the body moves as ever.
   * False: the body goes on as ever.
   */
  start?(state: State, ctx: Ctx, host: Host, e: Enemy, ready: () => readonly Laid[] | null): boolean;
  /**
   * Asked once a tick for a body of the module's own think that is between its cards, before a card may
   * begin: true, and the rule marched the body on this tick (Host.step), so its cards and its pursuit are
   * not run; the body's touch stands as the module wrote it.
   */
  march?(state: State, ctx: Ctx, host: Host, e: Enemy): boolean;
  /**
   * A hazard that carries the rule's name (`own.rule`) is spent and leaves the list at this tick's end:
   * called in the module's clean-up, once for each, before the spent leave, whoever spent it (the rule, the
   * module, or another hand after the enemies' move, which the rule's own tick would never see: O771). The
   * hazard is still on the list; a rest and a claim of the rule's are named too (`own.rest`, `own.claim`).
   */
  spent?(state: State, ctx: Ctx, host: Host, h: Hazard): void;
}

