// The Runner (game-plan/ENEMIES-bosses.md, section 2.6, l.530 to l.595): a boss that flees the rider round a
// larger ring with two gates, and leaves through one of them when its escape time runs out. Its kit cards:
// R1 Caltrop Spill, R2 Knife Flick, R3 Wheel and Gore and, on the stronger form, R4 Cart Fishtail.
//
// The loop (l.550): Caltrop Spill, rest, Knife Flick, rest, Wheel and Gore, opening. The stronger form plays
// the Cart Fishtail after the Knife Flick (l.587). No opening while it is running for the gate (l.550).
//
// Every number is read by its name from src/data/ (the settings `runner.*`, the land's Runner card's own
// settings, the kit cards R1 to R4). What a card's field holds without a measure of its own is read by the
// data's view of the kit cards' numbers (kitNumber).
//
// A land's signature changes this role only through RunnerSeams below (role.ts, Signature): the fight of a
// land with no signature handed in, and every seam a signature leaves out, plays the plain kit.
//
// Named by the data since DV15 (main d8ad8b5b): `runner.burst_s` (l.541 "it bursts to Sprint for 1.0 s") and
// `runner.helpers_at_s` (l.546 "let loose at 15 s").
// Named by the data since DV47 (main 739c642a): what the stronger form's cart spills as it thumps down, land
// by land (the view `runnerStrongerSpill`; `runnerKit`, the cart).
// Named by the data for every land (src/data/settings.json on main 739c642a holds the eight): the time out of
// reach, `<runner>.unreachable_max_s`, under the Runner's word of the view `runnerLand`. It is the card's
// statement (l.542 "Every Runner card states the longest time it can be out of reach in one go") and no
// number of this role: the clock stands on every tick the body is no target, however long (LR63), and the
// plan writes no cap on the standing bar, so the kit carries none (the keeper's row O1553). That no Runner
// breaks its card's statement is held on the real loop (tests/sim/boss/runner-out-of-reach-lands-ride.test.ts).
// The names once asked for here are all held; nothing of this role waits for a name.
//
// ON CONTRACT 3:
// - The two gates in the ring wall and the gate that unbars: `fight.ring.gates` (B6 (b)), written by this
//   role on every tick it moves (`sayFight`), both barred until the gate it rides for unbars. The place of
//   that gate stands in this role's bag too (`gate`).
// - The escape bar: `fight.escapeLeft` (B5), the ticks left of runner.escape_s by this role's clock (`lived`).
//   The frame calls `move` only on a live tick, and the clock counts the ticks on which its body is in reach
//   (l.542, LR63), so the bar stands as the contract says it does.
// - The Runner that got away [the event `bossEscaped`, the frame's]: this role sets `escaped` in its bag on
//   the tick it reaches the gate and stands; the frame takes the body out, fades its helpers and pays (l.543).
// - A ride taken up from the store (O158; exact-rules l.125, H4; role.ts, Role.resumed): the role gives the
//   frame its escape clock, whether it is leaving, the spills paid and the gold spilled (`resumed`), and
//   reads them back into the bag of the fight made anew (`begin`, `budgetOf`).
// - The solid props (GAME-PLAN-systems.md l.449, LR71: they "stop bodies (the knight, ground enemies,
//   bosses)" and stay when a ring forms; a ring locks with props whole inside it, kit/addenda/007): the body
//   rides round them by role.ts's footing, in its flight (fleeStep), on its way to the gate (l.542 "If its
//   way to the gate is blocked by a solid block, it steers round it along the wall") and in its charge
//   (l.154 "A travelling body stops with its front edge at the first solid thing on its lane").
// - The walls of a map (l.154 "a map wall"; contract 3, S3: state.field.bounds, the field's to write on a
//   walled map): the body is held inside them, flees along one as along the ring's wall, and its charge
//   stops at one (role.ts's footing carries them). Where the field has written none the role knows none.
// - Lingering ground's one shared clock (l.158 "touching any number of patches of the same attack is one
//   Graze at most once a second, on one shared clock"): the caltrops of one spill are hazards that stay
//   (`once` false), one group, landing again at most once in lingering_ground_every_s (role.ts, lingering).
// - A wall its land's signature makes of a Caltrop Spill (RunnerSeams.spill; boss-cards/LA2-blackwood-weald.md
//   l.168 "solid to both riders while live"): each ring is a barrier of the field (S1, field.raise) from the
//   tick its tell ends to its time (`raiseWall`); the bag's `solids` keeps where each stands and the field's id.
// RULED, no wait:
// - A gate of the ring that lies beyond a map's wall, or under a solid. A ring that lies whole on its map
//   has no such gate (BALANCE-feel.md l.306: the Bridge is wider than the Runner's ring); one lies beyond a
//   wall only where the ring was locked across it, and the ring's place off the walls is the frame's
//   (kit/addenda/007, rule 5). The lead's ruling of Dec 4, 2026, 10:11 PM MT (`toGate`, below): where the
//   gate farthest from the knight is shut so and the other is not, the other unbars; where both are shut
//   the farthest unbars and the ride ends on the nearest free place to it (role.ts, freeSpot). The gates
//   stay at the top and the bottom of the ring (LR277), but for one place, by the lead's bb59 of Dec 10,
//   2026, 10:39 PM MT (the keeper's row O2683, a working pick of his): "where no spot the lock may take has
//   a top or a bottom gate to leave by without a pocket more for the knight, the two gates lie left and
//   right. Everywhere else LR277 stands to the letter". The lock says so (index.ts, ringSides), by writing
//   `ring.gates` at the ring's left and right on its tick; this role reads the gates' places off that word
//   and keeps it (`runnerGates`, `runnerGatePoints`, `sayGates`). Built by the boss' builder, lent by name.
//   A gate that opens onto a wall (the lead's br168 of Dec 10, 2026): a ring at rule 5's limit beside a wall
//   of its map leaves the band's width behind that gate; such a gate, with no room for the Runner's whole
//   body beyond the band, is blind and gives way to a gate that is neither shut nor blind
//   (`runnerGateBlind`, `toGate`); a shut gate stays the worst of the three.
// WAITS:
// - The weapon point of the body card (l.153): the data names none; the knives leave the edge of its body
//   (`startFlick`) and the cart is hitched at its back edge (`startCart`).
import { TAU } from '../../core/math';
import { bossCards, bossHelperCap, kitCard, kitCardDurationS, kitCardNumber, kitNumber, proseNumber, runnerStrongerSpill } from '../../data/index';
import { addHazard } from '../contract/index';
import type { AnyShape, BarrierWhat, BossFight, BoxShape, Ctx, DamageClass, Enemy, JsonObject, Shape, SimData, State, Tick, Vec } from '../contract/index';
import { beats, beatsOwn } from './beat';
import type { BeatSeams, BeatsOwn } from './beat';
import { sayMoment } from './beats';
import { rad } from './kit';
import { angleTo, boltMark, boltTold, dist, entryKeyBegins, fleeStep, flownPart, footingOf, freeSpot, held, holdOnGround, laneBox, laneTold, layOwn, leadingBand, lingering, lyingOf, momentCount, noRound, ownOf, rideGoal, rideToward, samePlace, sayCaltrops, seamsOf, setOpen, spendButLying, stepBody, strongerForm, tellSeconds, toFirstWall, toRingWall, toSolid, unitOf, stamped } from './role';
import type { Flight, Footing, Frame, LoopOwn, Ring, Role, RoleKit, Round, Signature } from './role';
import { committedOf, takeKept } from './role';

/** The key of fight.own this role keeps its state under. */
export const RUNNER_KEY = 'runner';

/** The helpers, by the roster's word for their behaviour (l.546 "the land's Pack Flankers"; l.105). */
const HELPER = 'Pack Flanker';

export type RunnerAttack = 'caltrop' | 'flick' | 'gore' | 'cart';

export type RunnerPhase =
  /** The tick before its first attack: the entry has ended. */
  | 'start'
  /** It flees, and plays the attack of the loop's place once that card's When holds. */
  | 'run'
  | 'tell'
  | 'strike'
  | 'recovery'
  | 'rest'
  | 'opening'
  /** The escape time has run out: it rides for the gate (l.542). */
  | 'gate'
  /** It reached the gate: the frame takes it out. */
  | 'gone'
  /** A beat or a stand of the land's signature (beat.ts). */
  | 'beat';

interface Card {
  /** The attack's name on its card. */
  name: string;
  tellS: number;
  recoveryS: number;
}

interface Line {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  length: number;
}

export interface RunnerKit extends RoleKit {
  ringR: number;
  /** The width of a ring's band outside its wall (`boss_arena_band_L`; kit/addenda/007, rule 5): the ground a ring locked beside a wall of its map leaves behind a gate. */
  bandL: number;
  /** The land's rest between two attacks and the opening after the Wheel and Gore. */
  restS: number;
  openingS: number;
  /** Its gaits, in L a second (Run, and Sprint in a burst, l.541). */
  runLs: number;
  sprintLs: number;
  /** A burst starts every so many seconds and lasts so long. */
  burstEveryS: number;
  burstS: number;
  /** The live seconds of the fight after which it leaves (l.542). */
  escapeS: number;
  helperCap: number;
  helper: string;
  /** The live seconds of the fight at which the helpers are let loose. */
  helpersAtS: number;
  /** The gold spill (l.545; LR91): the share of its health between two spills, what one spill holds, the sizes and the cap. */
  spill: { share: number; pouches: number; coins: number; pouchGold: number; coinGold: number; capGold: number };
  caltrop: Card & { class: DamageClass; withinL: number; count: number; radiusL: number; spacingL: number; lifeS: number };
  flick: Card & { class: DamageClass; withinL: number; count: number; fan: number; wideL: number; strikeS: number };
  gore: Card & { class: DamageClass; withinL: number; wideL: number; longL: number; travelS: number; leadingL: number };
  cart: Card & { class: DamageClass; withinL: number; reachL: number; halfAngle: number; strikeS: number; pouches: number; coins: number };
}

const cache = new WeakMap<SimData, Map<number, RunnerKit>>();

/** One of the land's Runner card's own settings, by the end of its name (`<runner>.spill.coins`, LR91); null when the card names none. */
function ofLandCardOrNull(data: SimData, land: number, ending: string): number | null {
  const card = (bossCards[`LA${land}`] ?? []).find((c) => c.role === 'Runner');
  const name = card?.settings.find((s) => s.endsWith(ending));
  return name === undefined ? null : data.number(name);
}

/**
 * T49: the contract's word for a disc of the wall (types.ts, BARRIER_WHATS: "'bramble', the Bramble Cutoff of
 * the Runner's land (boss-cards/LA2-blackwood-weald.md l.166 to l.168)").
 * PICK (LA2-blackwood-weald.md l.168 "they are solid to both riders while live" is the one wall a card of
 * the plan makes of a Caltrop Spill, and the seam's answer of today names no word): a wall whose signature
 * names none is a bramble. To undo: the signature says the word in its answer (RunnerSeams.spill, `what`)
 * and the role says none of its own.
 */
const WALL_WHAT: BarrierWhat = 'bramble';

/**
 * The wall of a Caltrop Spill its land's signature made neutral (RunnerSeams.spill; the bag's `solids`) is a
 * solid of the field from the tick its tell ends to its time (boss-cards/LA2-blackwood-weald.md l.168 "The
 * linked discs are R1's five rings ... they are solid to both riders while live, for `hart.bramble.life_s`"):
 * each ring a barrier, which blocks and never hurts and stops no shot (the same line: "No damage, slow or
 * contact pull"). Raised once, on the first tick at or past the ring's `from`; the bag keeps the field's id. The field
 * takes it off at its `until`; a rest the frame orders takes it off at once (`rest`). Whoever stands on a ring
 * at the raise passes it until he is once clear of it (the barrier's `passUntilClear`): kit/addenda/008, no
 * body is pinned and a role shoves nobody; the card lets no disc be laid under the knight when the tell
 * starts, and he may have ridden onto one in the tell.
 * A wall whose Runner dies before that time goes with it on that step (`died`, `lowerWall`;
 * ENEMIES-bosses.md l.161 "When a boss dies, everything it made is cleared at once"; the lead's ruling of
 * Dec 7, 2026, 5:18 PM MT: "At the death of the Runner the wall goes at once").
 * A wall whose Runner is through its gate before that time goes on the step the ring breaks (the tick it is
 * through, `toGate`): the lead's ruling of the same mail, his own and of no line of the plan (l.543 names
 * the helpers, the ring and the coins at an escape and no wall): "the wall goes at the step the ring
 * breaks, as the helpers fade there by line 111; the spilled coins stay".
 */
function raiseWall(state: State, ctx: Ctx, body: Enemy, own: RunnerOwn): void {
  const tick = state.clock.tick;
  for (const r of own.solids) {
    if (r.solid !== undefined || tick < r.from || tick >= r.until) continue;
    const id = ctx.modules.field.raise?.(state, ctx, { shape: { kind: 'circle', x: r.x, y: r.y, r: r.r }, until: r.until, owner: 'boss', ownerId: body.id, passUntilClear: true, what: r.what ?? WALL_WHAT });
    if (id !== undefined) r.solid = id;
  }
}

/**
 * The wall is taken off the field on this tick, every ring of it that was raised, and the bag keeps none: a
 * ring whose tell has not ended is never raised.
 */
function lowerWall(state: State, ctx: Ctx, own: RunnerOwn): void {
  for (const r of own.solids) if (r.solid !== undefined) ctx.modules.field.lower?.(state, ctx, r.solid);
  own.solids = [];
}

function ofLandCard(data: SimData, land: number, ending: string): number {
  const value = ofLandCardOrNull(data, land, ending);
  if (value === null) throw new Error(`the Runner's card of land ${land} names no setting that ends in ${ending}`);
  return value;
}

/**
 * The Runner's two gates (l.540 "two gates on opposite sides, at the top and the bottom of the ring (LR277),
 * drawn as barred gaps in the wall"), as the contract's `ring.gates` holds them: each at its angle from the
 * ring's centre, the top of the screen first (where y is least). `open` names the one that unbarred, if any.
 */
export function runnerGates(open: 'top' | 'bottom' | null = null, sides = false): { dir: number; open: boolean }[] {
  // The lead's bb59: the two at the ring's left and right, the left first (where x is least), under the same two names.
  if (sides) return [{ dir: TAU / 2, open: open === 'top' }, { dir: 0, open: open === 'bottom' }];
  return [{ dir: -TAU / 4 + 0, open: open === 'top' }, { dir: TAU / 4, open: open === 'bottom' }];
}

/**
 * Do a ring's gates lie left and right (the lead's bb59 of Dec 10, 2026; index.ts, ringSides): true where
 * the contract's list holds the two angles `runnerGates` says for the sides. A ring with no list, or with
 * the top and the bottom, has them as the card does (LR277).
 */
export function runnerGatesTurned(gates: readonly { dir: number }[] | undefined): boolean {
  if (gates === undefined) return false;
  const sides = runnerGates(null, true);
  return gates.length === sides.length && gates.every((g, k) => g.dir === sides[k]!.dir);
}


/**
 * The poses a Runner says beside its phase (role.ts, LoopOwn.pose), for its body's painter: three stretches
 * that share a phase's word with another and are drawn otherwise (the giants painter's line of Dec 5, 2026,
 * 11:41 AM MT for kit/REQUESTS.md, on the Fox Plunder-Rider: "`gored` for the opening that follows Wheel and
 * Gore, `shied` for a shy's opening, `spilled` for the rest that follows Caltrop Spill"). The phase's word,
 * its ticks and the open flag stay as they were; no rule reads a pose.
 * PICK (the line names the three stretches and no case beside them): the word is said only where that very
 * stretch runs. An opening that follows a Knife Flick played in the gore's place, a rest that a signature's
 * beat takes, and every other rest and opening say none, and the phase is the pose there as before.
 */
const POSES = { gored: 'gored', shied: 'shied', spilled: 'spilled' } as const;
/** The phase the bag holds now, read anew: what a call made of it since the phase was last asked. */
const phaseNow = (own: { phase: RunnerPhase }): RunnerPhase => own.phase;
/** The phase each pose is said in: the word leaves with it. */
const POSE_PHASE: Record<string, RunnerPhase> = { [POSES.gored]: 'opening', [POSES.shied]: 'opening', [POSES.spilled]: 'rest' };

// The moments of every Runner that no attack's beat carries (beats.ts, sayMoment): the words the data's sound
// triggers key them by, each named here once.
/** The escape bar comes to a whole second left, in its last seconds. */
const LAST = 'lastSeconds';
/** A Sprint burst begins. */
const SPRINT = 'sprint';
/** The Gold-Thief's own sound of its Sprint (LA4), on the same tick. */
const SPRINT_HISS = 'B196';
/** A fifth of its health is lost and its chest spills. */
const COINS = 'coins';
/** The escape bar is empty: the gate unbars and the bar says Escaping. */
const GATE = 'gate';
/** The Toadback Smuggler's throat pulse (LA3): a rest or an opening begins. */
const THROAT = 'B150';
/** The Smuggler's box chain (LA3): the stronger form's added attack begins. */
const BOX_CHAIN = 'B153';
/** The Smuggler's pouches drop behind it (LA3): a coin event that pays. */
const POUCHES = 'B559';
/** The Gold-Thief's pouch and coins drop behind it (LA4): a coin event that pays. */
const PURSE = 'B660';
/** The Gold-Thief passes the gate (LA4). */
const THROUGH = 'B201';
/** The seconds of the bar's end in which it ticks ("last five seconds"): the number the data names in the cue's row (views.cueNumbers). */
const LAST_SECONDS = /* @__PURE__ */ (() => momentCount(LAST, 'lastSeconds'))();

/**
 * The two gates' points on the ring's wall (l.540): the top of the screen is where y is least. These are
 * the very places the Runner's own state holds as its gate.
 * WHERE THE RING'S GATES LIE LEFT AND RIGHT (the lead's bb59; `runnerGatesTurned` of the ring's own list):
 * the key `top` holds the LEFT point (where x is least) and the key `bottom` the RIGHT one, the first and
 * the second of `ring.gates` as `top` and `bottom` are where they are not turned. A ring with no list (a
 * place asked of before a lock) has the top and the bottom, bit for bit as before.
 */
export function runnerGatePoints(ring: Ring & { gates?: readonly { dir: number }[] }): { top: Vec; bottom: Vec } {
  if (runnerGatesTurned(ring.gates)) return { top: { x: ring.x - ring.r, y: ring.y }, bottom: { x: ring.x + ring.r, y: ring.y } };
  return { top: { x: ring.x, y: ring.y - ring.r }, bottom: { x: ring.x, y: ring.y + ring.r } };
}

/** The place a body of radius `r` stands on when it touches the ring's wall at a gate's point: the point drawn in by `r`. */
function gateStand(ring: Ring, r: number, gate: Vec): Vec {
  const out = ring.r - r;
  return { x: ring.x + ((gate.x - ring.x) / ring.r) * out, y: ring.y + ((gate.y - ring.y) / ring.r) * out };
}

/**
 * Where a Runner of radius `r` passes the ring's wall at a gate (l.542, l.543): the place its ride for the
 * gate heads for and is through on. `gate` is the gate's point on the wall (`runnerGatePoints`); `from`,
 * where the body stands: a place that body cannot come to is passed over for the nearest it can.
 * On a ground with no prop and no wall of a map it is the gate's point drawn in by `r`; else the nearest
 * free place to that which the body can come to (role.ts, `rideGoal`, `freeSpot`, `reachOf`). The ride
 * itself heads for this place by the same reckoning (`rideToward` calls `rideGoal`), so a lock that keeps
 * this place on the gate's own keeps the gate open.
 * PICK (work/manager/BUILD-57.md l.10 "A RUNNER'S RING IS NOT LOCKED WHERE A SOLID MAKES THE RUNNER LEAVE
 * OUTSIDE THE DRAWN GAP OF A GATE" names no place the Runner stands on when the lock asks): with no `from`
 * the body is taken to stand at the ring's middle, on the nearest free place to it, so the word is of a
 * Runner on the ring's open ground. MEASURED before it (tests/sim/boss/runner-gap-hunt.test.ts, ABOUT THE
 * GATE, red first): with no `from` a place that is clear was taken for one the Runner can come to, the
 * lock took a gate for open in the room over the middle of a long prop along the wall, and the Runner
 * passed the wall beside the prop, outside the gap. To undo: hand `from` on to rideGoal as it comes.
 */
export function runnerLeaves(g: Footing, ring: Ring, r: number, gate: Vec, from?: Vec): Vec {
  return rideGoal(g, ring, r, gateStand(ring, r, gate), from ?? rideGoal(g, ring, r, { x: ring.x, y: ring.y }));
}

/**
 * Is a gate of a Runner's ring shut to a body of radius `r`: true where the place the Runner passes the
 * wall at there (`runnerLeaves`, as the ring's lock asks it: of a Runner on the ring's open ground) is not
 * the gate's own place, its point on the wall drawn in by the body. So a gate is shut where it lies beyond
 * a wall of the map, where a solid stands on its place, and where a room no way leads into holds its place.
 * PICK (the lead's ruling of Dec 4, 2026, 10:11 PM MT on ENEMIES-bosses.md l.542 names "beyond a wall of
 * the map, or a solid stands on its place" and no width of the gap a gate is drawn with; the frame's
 * stand-in, index.ts ringGates, takes half the gap for the Runner's own body radius): a gate is shut where
 * the Runner would pass the wall anywhere but on the gate's own place, the same reading as the lock's with
 * that stand-in. To undo: hand the room the drawn gap leaves the body in here, once the data names the width.
 */
export function runnerGateShut(g: Footing, ring: Ring, r: number, gate: Vec): boolean {
  return !samePlace(runnerLeaves(g, ring, r, gate), gateStand(ring, r, gate));
}

/**
 * Is a gate of a Runner's ring blind to a body of radius `r`: true where the ground behind the gate holds
 * no room for that whole body beyond the ring's band (`bandL`, the band's width outside the ring's wall).
 * Asked from the gate's point on, where the body's middle crosses the wall's line: the body rides straight
 * out from there, along the line from the ring's middle through the gate's point, as far as takes its whole
 * body beyond the band, and the gate is blind where a wall of the map or a solid stops it sooner (role.ts,
 * toSolid: its front edge and its body's own circle). The ring's own wall stops nothing here: the gate is
 * its gap. The ground inside the wall is not asked here: it is the stand's, which `runnerGateShut` asks.
 * PICK (ENEMIES-bosses.md l.543 "it rides through the gate and is gone" and l.540 "drawn as barred gaps in
 * the wall" name no room behind a gate; kit/addenda/007, rule 5, locks a ring "whole inside the map's walls,
 * measured at the outer edge of its band", which leaves the band's width behind a gate beside a wall, and
 * rule 8 does not rule a gate that faces a wall; BALANCE-feel.md l.132 has the band as the ring's "outer
 * stake/wall band", so the gap of a gate is as deep as the band): "through the gate" is read as its whole
 * body beyond that band, so the room is the band and the body's own width, the least in which nothing of
 * the body lies in the ring's wall when it is gone. The scene carries the fading body on through the gap
 * (the scene's builder's O2632, "gone one radius past the line"); with less room than its own width that
 * draws it into the stone, and with less than this it fades inside the wall's band.
 * To undo: `toGate`'s one word `blind(gate)`.
 * PICK (the same lines; the floors' builder's count of Dec 10, 2026, 6:21 AM MT with this rule laid over
 * his lattice: the lock slides a ring until the Runner's stand at a gate is free by a hair, index.ts
 * ringSpot, so a prop often touches the stand from beside; a body ridden out from the stand grazed such a
 * prop by a hundredth of an L and 161 gates of his Bridges read blind with 3.60 L of clear ground behind
 * them): the way is asked from the gate's point and not from the stand, so a solid that touches the stand
 * from beside is none in its way out; one that the body with its middle on the gate's point lies over is.
 * To undo: start the way at `gateStand` with its own radius more of length.
 */
export function runnerGateBlind(g: Footing, ring: Ring, r: number, bandL: number, gate: Vec): boolean {
  const ux = (gate.x - ring.x) / ring.r;
  const uy = (gate.y - ring.y) / ring.r;
  // From its middle on the wall's line to its whole body beyond the band: its own radius and the band.
  const whole = r + bandL;
  const goes = toSolid(g, gate, ux, uy, r, r, whole);
  return !samePlace({ x: gate.x + ux * goes, y: gate.y + uy * goes }, { x: gate.x + ux * whole, y: gate.y + uy * whole });
}

/**
 * The contract's words of a Runner's fight, as they stand after this tick: the ring's two gates, the one it
 * rides for open (B6 (b)), and the ticks left before it leaves (B5, `escapeLeft`).
 */
function sayFight(ctx: Ctx, fight: BossFight, own: { gate: { x: number; y: number } | null; lived: number }, escapeS: number): void {
  sayGates(fight, own.gate);
  fight.escapeLeft = Math.max(0, ctx.ticks(escapeS) - own.lived);
}

/**
 * The ring's two gates as they stand now (B6 (b)): both barred, or the one it rides for open. Said on the
 * tick its body stands in the ring too, which is the tick of the lock (`begin`): the wall that rises is the
 * wall of l.540, "drawn as barred gaps", so its gaps are its own from its first tick and not from the first
 * tick of the loop (the lead's row of Dec 5, 2026, 1:19 PM MT; tests/sim/boss/runner-gates-from-lock.test.ts).
 */
function sayGates(fight: BossFight, gate: { x: number; y: number } | null): void {
  const ring = fight.ring;
  if (!ring) return;
  // Turned gates (the lead's bb59) are kept as the lock wrote them: the first is the left one, where x is least.
  const turned = runnerGatesTurned(ring.gates);
  const open = gate === null ? null : (turned ? gate.x < ring.x : gate.y < ring.y) ? 'top' : 'bottom';
  const gates = runnerGates(open, turned);
  const now = ring.gates;
  if (!now || now.length !== gates.length || now.some((g, k) => g.dir !== gates[k]!.dir || g.open !== gates[k]!.open)) ring.gates = gates;
}

/**
 * The whole parts of its health a Runner has lost, of `parts` in all, no fewer than `from`: the count the
 * spill's turns reach one by one (`lost * parts >= k * whole`), found at once. The floor of the quotient,
 * set right by the turns' own test where the division rounds the other way.
 */
function partsLost(from: number, lost: number, parts: number, whole: number): number {
  const near = Math.min(parts, Math.floor((lost * parts) / whole));
  let k = Number.isFinite(near) ? Math.max(from, near) : from;
  if (k > from && !(lost * parts >= k * whole)) k -= 1;
  if (k < parts && lost * parts >= (k + 1) * whole) k += 1;
  return k;
}

/** The Runner's kit in a land (the rest between attacks and the spill are the land's). */
export function runnerKit(data: SimData, land: number): RunnerKit {
  let byLand = cache.get(data);
  if (!byLand) {
    byLand = new Map();
    cache.set(data, byLand);
  }
  const kept = byLand.get(land);
  if (kept) return kept;
  const rest = data.numbers('boss_rest_by_land_s')[land - 1];
  if (rest === undefined) throw new Error(`boss_rest_by_land_s holds no rest for land ${land}`);
  const ride = data.number('knight_ride_speed_L_s');
  // What the stronger form's cart spills as it thumps down (card R4, Recovery, l.593 "spilling extra coins"),
  // by the land's own card: the data's view names the settings (LA1-borderland-keep.md l.181,
  // `fox.cart_thump.coins`; LA2-blackwood-weald.md l.172 "Shrine Swing recovery uses the same spill", the
  // kit health spill's pouches and coins both). Names of the data, no number; a word the card leaves out is none.
  const cartSpill = runnerStrongerSpill(`LA${land}`).settings;
  const kit: RunnerKit = {
    entryS: proseNumber('boss_entry_s'),
    bodyR: data.number('enemy_boss_body_radius_L'),
    hurtR: data.number('enemy_boss_hurt_radius_L'),
    openBonus: data.number('open_bonus_boss'),
    ringR: data.number('boss_arena_radius_runner_L'),
    bandL: proseNumber('boss_arena_band_L'),
    restS: rest,
    openingS: data.number('runner.opening_s'),
    runLs: data.number('speed_run') * ride,
    sprintLs: data.number('speed_sprint') * ride,
    burstEveryS: data.number('runner.burst_every_s'),
    burstS: data.number('runner.burst_s'),
    escapeS: data.number('runner.escape_s'),
    helperCap: bossHelperCap('Runner'),
    helper: HELPER,
    helpersAtS: data.number('runner.helpers_at_s'),
    spill: {
      share: data.number('runner.spill_every_share'),
      pouches: ofLandCard(data, land, '.spill.pouches'),
      coins: ofLandCard(data, land, '.spill.coins'),
      pouchGold: data.number('pouch'),
      coinGold: data.number('coin'),
      capGold: data.number('runner.trail_gold_cap'),
    },
    caltrop: {
      name: kitCard('R1').name,
      // Card R1, Strike (l.558): "Graze each touch".
      class: 'Graze',
      withinL: kitCardNumber('R1', 'When', 'within_L'),
      tellS: kitCardNumber('R1', 'Tell', 'time_s'),
      // "Recovery: none; the run goes on" (l.559).
      recoveryS: 0,
      // "five Landing rings" (l.556).
      count: kitNumber('R1', 'Tell', 'count'),
      radiusL: kitCardNumber('R1', 'Tell', 'radius_L'),
      spacingL: data.number('runner.caltrop.spacing_L'),
      lifeS: kitCardNumber('R1', 'Strike', 'for_s'),
    },
    flick: {
      name: kitCard('R2').name,
      // Card R2, Strike (l.570): "the knives fly. Hit each."
      class: 'Hit',
      withinL: kitCardNumber('R2', 'When', 'within_L'),
      tellS: kitCardNumber('R2', 'Tell', 'time_s'),
      recoveryS: kitCardDurationS('R2', 'Recovery'),
      // "three Bolt lines in a fan of 30 degrees" (l.568).
      count: kitNumber('R2', 'Tell', 'count'),
      fan: rad(kitNumber('R2', 'Tell', 'fan_deg')),
      wideL: kitCardNumber('R2', 'Tell', 'wide_L'),
      strikeS: kitCardDurationS('R2', 'Strike'),
    },
    gore: {
      name: kitCard('R3').name,
      // Card R3, Strike (l.580): "Leading edge Heavy."
      class: 'Heavy',
      withinL: kitCardNumber('R3', 'When', 'within_L'),
      tellS: data.number('runner.gore.tell_s'),
      // "Recovery: the opening (1.5 s), then it turns and runs" (l.581): the opening is runner.opening_s.
      recoveryS: 0,
      wideL: kitCardNumber('R3', 'Tell', 'wide_L'),
      longL: kitCardNumber('R3', 'Tell', 'long_L'),
      travelS: data.number('runner.gore.travel_s'),
      leadingL: data.number('boss_leading_edge_L'),
    },
    cart: {
      name: kitCard('R4').name,
      // Card R4, Strike (l.592): "the cart swings through the cone. Heavy."
      class: 'Heavy',
      withinL: kitCardNumber('R4', 'When', 'within_L'),
      tellS: kitCardNumber('R4', 'Tell', 'time_s'),
      recoveryS: kitCardDurationS('R4', 'Recovery'),
      reachL: kitCardNumber('R4', 'Tell', 'reach_L'),
      // "Cone of 120 degrees" (l.590).
      halfAngle: rad(kitNumber('R4', 'Tell', 'cone_deg')) / 2,
      strikeS: kitCardDurationS('R4', 'Strike'),
      pouches: cartSpill.pouches === undefined ? 0 : data.number(cartSpill.pouches),
      coins: cartSpill.coins === undefined ? 0 : data.number(cartSpill.coins),
    },
  };
  byLand.set(land, kit);
  return kit;
}

export type RunnerOwn = LoopOwn & BeatsOwn & {
  phase: RunnerPhase;
  /** A RunnerAttack, the name of a signature's beat under way, or ''. */
  attack: string;
  /**
   * The rings of a Caltrop Spill its signature made neutral and solid: where, from which tick, to which.
   * `solid` is the field's id of the barrier that makes the ring a solid (field.raise of CONTRACT 3), from
   * the tick it is raised; absent before that tick and where the field has no such call. `what` is the
   * word its signature's answer named (RunnerSeams.spill); absent where it named none.
   */
  solids: { x: number; y: number; r: number; from: Tick; until: Tick; solid?: number; what?: BarrierWhat }[];
  /** True while it rides on open because its signature says it tips (RunnerSeams.tips). */
  tipped: boolean;
  /** True in a fight of the stronger form: the loop has the Cart Fishtail. */
  strong: boolean;
  /** The ids of the hazards of the attack under way. */
  hazards: number[];
  /** The caltrops that lie: the id of each patch's hazard and the tick it ends (card R1). */
  patches: { id: number; until: Tick }[];
  /** Knife Flick: the knives' lines, locked with the tell. */
  knives: Line[];
  /** Wheel and Gore: the lane, locked with the tell, and where the body stood at the lock. */
  lane: Line;
  stood: { x: number; y: number };
  /** Where it heads, in radians. */
  head: number;
  /** The way it curves along the ring wall: one with the angle growing, minus one against it; and whether it rode along the wall on its last stride. */
  turn: number;
  wall: boolean;
  /** The turn it keeps round a solid prop in its way (role.ts, roundSolids). */
  round: Round;
  /** The ticks the escape clock has run (l.542). */
  lived: number;
  /** True once the escape time ran out: it finishes the attack under way and starts no other. */
  leaving: boolean;
  /** The gate that unbarred, the one it rides for: its place on the ring wall; null while both are barred. */
  gate: { x: number; y: number } | null;
  /** True from the tick it reached the gate: it got away (l.543). */
  escaped: boolean;
  /** The ticks since its last burst began, and the ticks of the burst that are left. */
  sinceBurst: number;
  burstLeft: number;
  /** True once its helpers were let loose (l.546). */
  helped: boolean;
  /** The spills its lost health has paid, and the gold of every coin this fight spilled (land 1 gold, before the field's factors). */
  spills: number;
  spilt: number;
  /** True while it stands open because its signature made it shy; and the place of the loop it takes up after. */
  shied: boolean;
  resume: number;
  /**
   * The ring a land's signature laid at the end of this Wheel and Gore's lane (RunnerSeams.landing): its
   * hazard's id, the tick it goes live (the charge's arrival), the tick it ends, and the neutral marks kept
   * for the picture. Null with no such ring: none was asked, there was no way out of lane and ring together,
   * or the opening after the charge has ended.
   */
  landing: { id: number; liveAt: Tick; endAt: Tick; neutral: AnyShape[] } | null;
};

/** The lane of a Wheel and Gore as it locked: from the front edge of its body to the lane's end. */
export type GoreLane = { x0: number; y0: number; x1: number; y1: number };

/** A ring at the end of a Wheel and Gore's lane, as a land's signature gives it (RunnerSeams.landing). */
export type LandingMark = {
  /** The hazard's `attack`. */
  name: string;
  class: DamageClass;
  /** The ring, locked with the lane: any shape of the contract, a box among them. */
  ring: AnyShape;
  /** How long the ring hurts from the charge's arrival, in seconds. */
  lifeS: number;
  /** Marks of no class beside it: no hazard, kept in the bag's `landing` for the picture. */
  neutral: AnyShape[];
};

export function runnerOwn(fight: BossFight): RunnerOwn {
  return ownOf<RunnerOwn>(fight, RUNNER_KEY);
}

/** The family's spilled coins (game-plan/sound/cues.tsv, coin_spill), as a Runner's entry says them: the cue's id, no measure. */
const ENTRY_COINS = 'B430';

/**
 * The coins of a Runner's entry (the map of the shared entry sound, game-plan/sound/coverage.tsv: "<card>
 * (<land>) with coin_spill at entry key <n>"): the family's cue, said once under the cue's own id for this
 * body, on the first tick of the key its row names, of the entry begun on the bag's `from`. No coin is
 * spilled by it: the coins of a fifth of its health are the role's own (`coins`). The kit says nothing on
 * an entry key by itself: a land's signature whose card the map names calls this from its `entry`
 * (beat.ts, BeatSeams.entry), and the cue is named here alone (the lead's ruling of Dec 4, 2026, 8:58 PM
 * MT: a cue at one place of the folder).
 */
export function sayEntryCoins(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
  if (entryKeyBegins(ctx, ENTRY_COINS, state.clock.tick, runnerOwn(fight).from)) sayMoment(ctx, body, ENTRY_COINS);
}

/**
 * O158, WHAT OF A RUNNER OUTLIVES A FIGHT MADE ANEW AT A TAKE-UP FROM THE STORE (game-plan/
 * GAME-PLAN-exact-rules.md l.125, H4: "Preserve the saved Runner live-time budget: a running countdown
 * continues at live play, and an already escaping Runner goes to its exit after the warning without a new
 * attack ... prevent any repeated phase from paying a one-time grant again"): four words of the bag.
 *  - `lived`, the escape clock (l.542): the budget. It counts on from here on the first tick of the new
 *    fight's loop on which the body can be hit, as in any fight (`move`); through the warning and the walk
 *    in it stands.
 *  - `leaving`: an escaping Runner. The new fight's loop then begins with the ride for the gate (`move`:
 *    a Runner that is leaving at its run takes `toGate` before it seeks an attack), with no attack, no
 *    opening and no helpers (l.546 lets them loose only while it is not leaving).
 *  - `spills` and `spilt`, the gold spill (l.545).
 * PICK (H4 "prevent any repeated phase from paying a one-time grant again" names no grant of the Runner;
 * l.545 "each time it loses a fifth of its health its chest spills a spray of coins" and the cap
 * runner.trail_gold_cap are one fight's): a fifth of its health that paid its spill before the save pays
 * none when the boss, at full health again, loses it again, and the gold of the coins the fight spilled
 * still counts against the cap. The coins that lie stay the field's. To undo: keep neither word, and the
 * new fight spills from its first fifth with a whole cap.
 * PICK (H4 "not its recorded tell or old helper positions"; the row's clause 4, "none of an old helper's
 * places is kept"; l.546 names the helpers by the escape clock's seconds, runner.helpers_at_s): whether
 * the helpers were let loose is NOT kept. They went with the old fight, and a Runner that is not leaving
 * and whose kept clock stands past their time lets them loose anew on the first tick of its new loop, at
 * the rider's flanks of that tick. To undo: keep `helped` beside the four.
 * Read back word by word: a word that is no count (a save of another making) is read as none.
 */
function budgetOf(kept: JsonObject | undefined): { lived: number; leaving: boolean; spills: number; spilt: number } {
  const count = (word: string): number => {
    const said = kept?.[word];
    return typeof said === 'number' && Number.isFinite(said) && said > 0 ? said : 0;
  };
  return { lived: count('lived'), leaving: kept?.['leaving'] === true, spills: count('spills'), spilt: count('spilt') };
}

/**
 * The attacks of a loop, in order (l.550; the stronger form's Cart Fishtail "after Knife Flick", l.587).
 * PICK (l.550 writes a rest between every two attacks and l.587 names none for the slotted card): the land's
 * rest follows the Cart Fishtail as it follows the Knife Flick.
 */
export function orderOf(own: RunnerOwn): RunnerAttack[] {
  return own.strong ? ['caltrop', 'flick', 'cart', 'gore'] : ['caltrop', 'flick', 'gore'];
}

const NO_LINE: Line = { x0: 0, y0: 0, x1: 0, y1: 0, length: 0 };

/**
 * The seams a land's signature may fill (role.ts, Signature). Every seam is optional and answers in plain
 * data; the role does the motion, the opening and the gold.
 */
export interface RunnerSeams extends BeatSeams {
  /**
   * A Caltrop Spill locks its rings (`tellS` is the tell they would have). An answer makes them neutral:
   * the role lays no hazard for them and no way-out check is run; from the tell's end they stand for
   * `solidS` seconds in the bag's `solids`, and for that time each is a barrier of the field (`raiseWall`):
   * solid to the rider, to the Runner and to every body on the ground. `what` is the contract's word for
   * what the wall is (T49, BARRIER_WHATS), said in the ask of each disc's raise; an answer that names none
   * leaves the role's own word (`WALL_WHAT`).
   */
  spill?(state: State, ctx: Ctx, fight: BossFight, body: Enemy, rings: { x: number; y: number; r: number }[], tellS: number): { neutral: true; solidS: number; what?: BarrierWhat } | null;
  /** How long a Caltrop Spill's patches lie in this land, in seconds; null for the kit's. */
  patchLifeS?(state: State, ctx: Ctx, fight: BossFight): number | null;
  /**
   * A Caltrop Spill's patch has lain its time, at `at`: so many coins at its middle, counted in the fight's
   * gold cap (l.545).
   */
  cooled?(state: State, ctx: Ctx, fight: BossFight, body: Enemy, at: Vec): { coins: number } | null;
  /** The field pickup that actually received a cooled coin, before the rider pulls it. */
  cooledCoin?(fight: BossFight, id: number): void;
  /** Asked when a rest ends: true keeps it in its rest another tick, fleeing. */
  holds?(state: State, ctx: Ctx, fight: BossFight, body: Enemy): boolean;
  /** Its stride's pace in L a second in place of its Run and its bursts; null for the kit's. */
  pace?(state: State, ctx: Ctx, fight: BossFight, body: Enemy): number | null;
  /**
   * Asked on every tick it flees with no attack under way and has not left for the gate: while true it
   * rides on, open, and begins no attack of its loop (an attack under way when it would tip is played out
   * first, and it is asked again after).
   */
  tips?(state: State, ctx: Ctx, fight: BossFight, body: Enemy): boolean;
  /**
   * One stride of its flight, of `stride` L from where it stands (`from`): where it stands after it. Null
   * leaves the stride to the role's own rule (fleeStep).
   */
  stride?(state: State, ctx: Ctx, fight: BossFight, body: Enemy, from: Flight, stride: number): Flight | null;
  /**
   * Asked on every tick it flees with no attack under way and has not left for the gate: an answer makes it
   * shy. It stops, open for `openS` seconds, and spills `coins` coins (counted in runner.trail_gold_cap);
   * after it the loop goes on from its place.
   */
  shies?(state: State, ctx: Ctx, fight: BossFight, body: Enemy): { openS: number; coins: number } | null;
  /** A tick on which it does not flee: it stands in a tell or an opening, charges, or rides for the gate. */
  halt?(state: State, ctx: Ctx, fight: BossFight): void;
  /**
   * Asked at the lock of a Wheel and Gore whose lane has a way out, with the lane: a ring at the lane's end
   * (LA3-blighted-mire.md l.168, l.169). The role lays it as a hazard of its own beside the lane: told from
   * the lock through the lane's tell and its travel, live from the tick the charge arrives for `lifeS`,
   * spent by its first landed hit. Lane and ring are checked for a way out as one mark; with none the lane
   * is laid alone and no ring (`laid` says which). A rider the lane hit in this charge is not hit by the
   * ring. It is not asked where the lane itself has no way out (the Knife Flick is played in its place).
   */
  landing?(state: State, ctx: Ctx, fight: BossFight, body: Enemy, lane: GoreLane): LandingMark | null;
  /**
   * Told on the tick `landing` answered: true, the ring is laid (the bag's `landing` holds it); false,
   * there was no way out of lane and ring together and the lane is laid alone.
   */
  laid?(state: State, ctx: Ctx, fight: BossFight, body: Enemy, ring: boolean): void;
}

// The Runner's flight is role.ts's fleeStep: one stride away from the rider, along the ring wall where the wall
// is in its way. It is given on from here for the signatures that reckon by it.
export { fleeStep } from './role';
export type { Flight } from './role';

export function runner(frame: Frame, signs: readonly Signature<RunnerSeams>[] = []): Role<RunnerKit> {
  function kitFor(state: State, ctx: Ctx): RunnerKit {
    return runnerKit(ctx.data, state.meta.level.land);
  }

  /** The seams of the land's signature, if one was handed in for this land. */
  function seamsFor(state: State): RunnerSeams | null {
    return seamsOf(signs, 'Runner', state.meta.level.land);
  }

  /** The helpers alive in the ring: the cap counts them all (l.107). */
  function liveHelpers(state: State): number {
    let live = 0;
    for (const e of state.enemies) if (e.form === 'helper' && !e.gone) live += 1;
    return live;
  }

  function spendAll(state: State, own: RunnerOwn): void {
    for (const h of state.hazards) if (own.hazards.includes(h.id)) h.phase = 'spent';
    own.hazards = [];
  }

  function phase(state: State, ctx: Ctx, own: RunnerOwn, name: RunnerPhase, seconds: number): void {
    // A phase that begins says no pose of its own: the one who began it says one after this, where it has one.
    delete own.pose;
    own.phase = name;
    own.from = state.clock.tick;
    own.until = state.clock.tick + ctx.ticks(seconds);
  }

  function tell(state: State, ctx: Ctx, own: RunnerOwn, attack: RunnerAttack, tellS: number): Tick {
    own.attack = attack;
    own.played[attack] = (own.played[attack] ?? 0) + 1;
    own.last = attack;
    phase(state, ctx, own, 'tell', tellS);
    return own.until;
  }

  /**
   * True when the rider is behind it (cards R1 and R2, When).
   * PICK (l.555 and l.567 "the rider is behind it" name no angle): behind is the half of the floor at its
   * back, across the line through its middle at right angles to where it heads.
   */
  function behind(state: State, body: Enemy, own: RunnerOwn): boolean {
    const u = unitOf(own.head);
    const rider = state.rider.pos;
    return (rider.x - body.pos.x) * u.x + (rider.y - body.pos.y) * u.y < 0;
  }

  /** The back edge of its body: the hurt radius from its middle, against where it heads (as the front edge, l.153). */
  function backEdge(body: Enemy, own: RunnerOwn): Vec {
    const u = unitOf(own.head);
    return { x: body.pos.x - u.x * body.hurtRadius, y: body.pos.y - u.y * body.hurtRadius };
  }

  // -------------------------------------------------------------------------------------------------
  // The gold

  /** True when a coin event of so many pouches and coins spills a thing: it holds one, and the cap has room for it whole (spill's PICK). */
  function spillPays(kit: RunnerKit, own: RunnerOwn, pouches: number, coins: number): boolean {
    const gold = pouches * kit.spill.pouchGold + coins * kit.spill.coinGold;
    return !(pouches + coins <= 0 || own.spilt + gold > kit.spill.capGold);
  }

  /**
   * One coin event: so many pouches and coins fall behind it (l.545; LR91). All the coins one Runner fight
   * spills are capped by runner.trail_gold_cap; "a coin event past the cap spills nothing" (l.545). The gold
   * is land 1 gold: the field alone multiplies by the land's factor, so the cap holds in the same gold.
   * PICK (l.545 "a coin event past the cap spills nothing" names no part spill): an event that would carry
   * the fight's coins past the cap spills nothing at all.
   * PICK (l.545 "a spray of coins behind it" names no places): evenly along the back half of its body's rim.
   */
  function spill(state: State, ctx: Ctx, fight: BossFight, body: Enemy, pouches: number, coins: number, at: Vec | null = null): void {
    const kit = kitFor(state, ctx);
    const own = runnerOwn(fight);
    const gold = pouches * kit.spill.pouchGold + coins * kit.spill.coinGold;
    const things = pouches + coins;
    if (!spillPays(kit, own, pouches, coins)) return;
    own.spilt += gold;
    // The land's own sound of a coin event that pays (game-plan/sound/cues.tsv): the Smuggler's "each fifth of
    // health lost (and the R4 recovery): two pouches drop behind it, no coins", the Gold-Thief's "each fifth
    // of health lost: one pouch and five coins drop behind it (also the five coins of the collapse and of the
    // sledge thump)". Every coin event of a Runner is paid here, so each is said here once.
    sayMoment(ctx, body, POUCHES, PURSE);
    const back = own.head + TAU / 2;
    for (let k = 0; k < things; k++) {
      const u = unitOf(back + ((k + 1 / 2) / things - 1 / 2) * (TAU / 2));
      // Behind its body; or, for a signature's coins at a place, at that place.
      const pos = at ? { x: at.x + 0, y: at.y + 0 } : { x: body.pos.x + u.x * body.radius + 0, y: body.pos.y + u.y * body.radius + 0 };
      if (k < pouches) ctx.modules.field.place(state, ctx, { kind: 'coin', pos, gold: kit.spill.pouchGold, line: 'pouch' });
      else {
        const placed = at && seamsFor(state)?.cooledCoin;
        const loose = state.field.coins;
        const count = loose.length;
        // At the field cap the value joins an existing pickup instead.
        const before = placed && count >= ctx.data.number('gold_pickup_field_cap') ? loose.map(c => c.gold) : null;
        ctx.modules.field.place(state, ctx, { kind: 'coin', pos, gold: kit.spill.coinGold, line: 'coin' });
        if (placed) {
          const coin = before ? loose.find((c, i) => c.gold > before[i]!) : loose[count];
          if (coin) placed(fight, coin.id);
        }
      }
    }
  }

  // -------------------------------------------------------------------------------------------------
  // The tells

  /**
   * Card R1, Caltrop Spill (l.553 to l.562): the card's count of Landing rings in a line behind it, rim to
   * rim (runner.caltrop.spacing_L from centre to centre), locked where it stands; the run goes on.
   * HIS RULING (the manager's mail BUILD-22, Dec 3, 2026, 3:39 AM MT, on l.154): "the wall stands; ... a ring
   * that lies across the ring's wall is laid up to the wall and is solid, not dropped whole." So a ring is
   * laid while any of it lies inside the wall, a danger ring as a ring its signature makes solid, and a ring
   * that lies wholly beyond the wall is not laid. Its shape is the whole circle: what of it lies beyond the
   * wall nobody reaches, and the picture draws a mark only up to the wall (l.154).
   * PICK (l.556 "in a line behind it" names no start): the first ring's rim touches the back edge of its body.
   */
  function startCaltrop(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const kit = kitFor(state, ctx);
    const own = runnerOwn(fight);
    const ring = fight.ring!;
    const c = kit.caltrop;
    const u = unitOf(own.head);
    const from = backEdge(body, own);
    const marks: Shape[] = [];
    for (let k = 0; k < c.count; k++) {
      const away = c.radiusL + k * c.spacingL;
      const at = { x: from.x - u.x * away + 0, y: from.y - u.y * away + 0 };
      if (dist(at, ring) < ring.r + c.radiusL) marks.push({ kind: 'circle', x: at.x, y: at.y, r: c.radiusL });
    }
    const tellS = tellSeconds(ctx.data, own, c.tellS);
    const seams = seamsFor(state);
    // The land's signature may make the rings neutral and solid: no hazard, nothing to find a way out of.
    const rings = marks.map((m) => (m.kind === 'circle' ? { x: m.x, y: m.y, r: m.r } : { x: 0, y: 0, r: 0 }));
    const neutral = marks.length > 0 ? seams?.spill?.(state, ctx, fight, body, rings, tellS) ?? null : null;
    if (neutral) {
      own.aim = own.head;
      const from = tell(state, ctx, own, 'caltrop', tellS);
      const until = from + ctx.ticks(neutral.solidS);
      for (const ring of rings) own.solids.push({ x: ring.x, y: ring.y, r: ring.r, from, until, ...(neutral.what === undefined ? {} : { what: neutral.what }) });
      return;
    }
    // The way-out check (LR29; l.144): the rings lock together and are checked as one mark.
    if (marks.length === 0 || !frame.wayOut(state, ctx, fight, state.rider.pos, tellS, marks)) return plainInstead(state, ctx, fight, body);
    own.aim = own.head;
    const liveAt = tell(state, ctx, own, 'caltrop', tellS);
    const endAt = liveAt + Math.max(1, ctx.ticks(seams?.patchLifeS?.(state, ctx, fight) ?? c.lifeS));
    const raw = frame.raw(state, ctx, c.class);
    // The word of each caltrop's footprint is its maker's to write (the keeper's row O1467; the contract's
    // types.ts, DANGER_MARK_KINDS, 'patch': "lingering ground, printed as a disc"): the ring itself, a thing of
    // the mark's own, from the tick its tell begins. The marks' painter paints a patch only where the word
    // stands; without it the caltrops were the generic live circle.
    const patches = marks.map((shape) =>
      addHazard(state, {
        ownerId: body.id, owner: 'boss', attack: c.name, class: c.class, phase: 'tell', shape, liveAt, endAt, once: false, raw, own: {},
        mark: { kind: 'patch', shape: { ...shape }, from: state.clock.tick },
      }),
    );
    // The patches of one spill are lingering ground on one shared clock (l.158): one cast, which the scene
    // hands a painter together (Hazard.group).
    lingering(ctx, patches);
    own.hazards = patches.map((h) => h.id);
  }

  /**
   * Card R2, Knife Flick (l.565 to l.573), the Runner's plain attack: the card's count of Bolt lines in a fan
   * of the card's angle, backward at the rider, from its body's edge to the first wall, the ring's or the
   * map's (l.153, l.154, l.156).
   * `failed` says what follows when the check finds no way out of it: the rest (l.145).
   * PICK (l.568 "a fan of 30 degrees" names no reading of the angle): the angle is the whole fan, from its
   * first line to its last, and the middle of the fan is on the rider.
   * PICK (l.153 "a shot leaves from the weapon point the body card names (... the hand)"; the body card's
   * point WAITS for the data): the knives leave the edge of its body on the line to the rider.
   * PICK (card R2, l.565 to l.573, names no stand and no run of the boar; R1 says "inside the run", l.557,
   * R3 "plants its forefeet", l.579, and the opening pose stops it by name; l.541 "always away from the
   * rider", l.571 "while keeping up the chase"): the boar runs on through the Knife Flick's tell and strike
   * while the fox twists round in the saddle (`act` stands it for the Wheel and Gore alone). The lines stay
   * where they locked (l.152), so the knives leave the locked root and not the place the Fox has run to: the
   * lead's ruling of Dec 5, 2026, 12:39 PM MT, which made this reading his PICK and keeps the look open.
   */
  function startFlick(state: State, ctx: Ctx, fight: BossFight, body: Enemy, failed: () => void): void {
    const kit = kitFor(state, ctx);
    const own = runnerOwn(fight);
    const ring = fight.ring!;
    const rider = state.rider.pos;
    const k2 = kit.flick;
    const aim = angleTo(body.pos, rider, own.head + TAU / 2);
    const u = unitOf(aim);
    const from = { x: body.pos.x + u.x * body.hurtRadius, y: body.pos.y + u.y * body.hurtRadius };
    const knives: Line[] = [];
    for (let k = 0; k < k2.count; k++) {
      const a = aim + (k2.count > 1 ? k / (k2.count - 1) - 1 / 2 : 0) * k2.fan;
      const d = unitOf(a);
      // A knife's line ends at the first wall, the ring's or the map's (l.154, l.156; role.ts, toFirstWall).
      const length = toFirstWall(state.field.bounds ?? null, ring, from, a);
      knives.push({ x0: from.x + 0, y0: from.y + 0, x1: from.x + d.x * length + 0, y1: from.y + d.y * length + 0, length });
    }
    // A knife's line as it is told and checked: as wide as the card, past neither of its ends (BUILD-36;
    // role.ts, boltOn). No box, told or in a mark: a Bolt's track is painted with round ends (LR490 l.45).
    // Each knife says its line as its printed footprint, a Bolt line ("three Bolt lines in a fan", l.568; the
    // keeper's row O2442; role.ts, boltMark, has the why): a thing of the mark's own, from this tick.
    const marks: Shape[] = knives.map((l) => boltTold(l, k2.wideL));
    const tellS = tellSeconds(ctx.data, own, k2.tellS);
    // The knives lock together and are checked as one mark: "the gaps between them are too tight to count as
    // a way out" (l.572; LR471 (3) point 2).
    if (!frame.wayOut(state, ctx, fight, rider, tellS, marks)) return failed();
    own.aim = aim + 0;
    own.knives = knives;
    const liveAt = tell(state, ctx, own, 'flick', tellS);
    const endAt = liveAt + Math.max(1, ctx.ticks(k2.strikeS));
    const raw = frame.raw(state, ctx, k2.class);
    // A shot is spent by its first landed hit (l.156 "A volley is one attack: it can hit the knight once").
    own.hazards = marks.map((shape) =>
      addHazard(state, {
        ownerId: body.id, owner: 'boss', attack: k2.name, class: k2.class, phase: 'tell', shape, liveAt, endAt, once: true, raw, own: {},
        mark: boltMark(shape, state.clock.tick),
      }).id,
    );
  }

  /** The plain attack in the place of an attack with no way out (l.144), or the rest if it has none either (l.145). */
  function plainInstead(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    startFlick(state, ctx, fight, body, () => restNow(state, ctx, fight, body));
  }

  /** The land's rest (l.550). The joint `rest` is asked first. */
  function restNow(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const own = runnerOwn(fight);
    own.attack = '';
    if (bt.joint(state, ctx, fight, body, 'rest')) return;
    phase(state, ctx, own, 'rest', kitFor(state, ctx).restS);
    throat(ctx, body);
  }

  /**
   * The Toadback Smuggler's throat pulse (game-plan/sound/cues.tsv: "the rest (`front toes tap with throat
   * pulse`) and the opening (`throat pumps`)"; LA3-blighted-mire.md l.155, l.156). Named here once.
   * PICK (the cue's row names no tick of the rest or of the opening): the tick each begins, once.
   */
  function throat(ctx: Ctx, body: Enemy): void {
    sayMoment(ctx, body, THROAT);
  }

  // -------------------------------------------------------------------------------------------------
  // The signature's beats and stands (beat.ts)

  /**
   * The Runner's words of its loop, as a joint names them: an attack by its name (`caltrop`, `flick`, `cart`,
   * `gore`; asked on the tick its When holds), `rest`, `opening`. Through a beat it stands, as in a tell of
   * its Wheel and Gore. `run` is the word of its flight at a place of the loop: after a stand that broke the
   * flight off it flees on at that place.
   */
  const bt = beats({
    frame,
    bag: runnerOwn,
    seams: seamsFor,
    round: (fight) => runnerOwn(fight).round,
    go(state, ctx, fight, body, next, instead) {
      const own = runnerOwn(fight);
      // "When it runs out, the Runner finishes the attack under way and starts no other" (l.542).
      if (own.leaving) return toGate(state, ctx, fight, body);
      switch (next) {
        case 'run':
          return beginStep(state, ctx, fight, body, Math.max(0, own.step));
        case 'rest':
          if (!instead) return restNow(state, ctx, fight, body);
          return beginStep(state, ctx, fight, body, own.step + 1);
        case 'opening':
          if (!instead) return open(state, ctx, fight, body);
          own.loop += 1;
          bt.fresh(fight);
          return beginStep(state, ctx, fight, body, 0);
        default:
          // An attack, by its name.
          if (!instead) return beginStep(state, ctx, fight, body, Math.max(0, own.step));
          return after(state, ctx, fight, body);
      }
    },
    cut(state, ctx, fight) {
      const own = runnerOwn(fight);
      let word = own.phase === 'opening' ? 'opening' : own.phase === 'rest' ? 'rest' : own.phase === 'run' || own.attack === '' ? 'run' : own.attack;
      if (own.phase === 'opening' && own.shied) {
        // The opening of a shy is no loop's end: the loop goes on from its place.
        own.shied = false;
        own.step = own.resume;
        word = 'run';
      }
      spendAll(state, own);
      own.knives = [];
      if (fight.open) setOpen(state, ctx, fight, false, state.clock.tick);
      own.tipped = false;
      return word;
    },
    busy(_state, fight) {
      const own = runnerOwn(fight);
      return own.phase === 'start' || own.phase === 'tell' || own.phase === 'strike' || own.phase === 'gate' || own.phase === 'gone';
    },
    stride: (state, ctx, _fight, body) => (kitFor(state, ctx).runLs * body.slowMult) / ctx.data.stepHz,
    plain(state, ctx, fight, body, next) {
      if (next === 'rest' || next === 'opening') return false;
      plainInstead(state, ctx, fight, body);
      return true;
    },
    helpers(state, ctx, fight, body, behaviour, count, at) {
      // PICK (l.546 "let loose at 15 s" names one call of the kit and no call of a land's signature;
      // LA5-frostpeak-pass.md l.160 "replacing the 15 s helper call if not yet used", l.162 "never spawns more
      // than 2 Snow Stalker helpers in the fight"): a beat's call is the Runner's one call.
      runnerOwn(fight).helped = true;
      let room = Math.min(count, kitFor(state, ctx).helperCap - liveHelpers(state));
      // The role's own marks: where its helpers are let loose, on the rider's two flanks.
      for (const mark of at ?? flanks(state, fight, body)) {
        if (room <= 0) break;
        if (frame.helper(state, ctx, fight, behaviour, mark)) room -= 1;
      }
    },
    spill(state, ctx, fight, body, coins) {
      spill(state, ctx, fight, body, 0, coins);
    },
  });

  /**
   * Card R3, Wheel and Gore (l.575 to l.583): it plants its feet and wheels round; a Charge lane of the
   * card's width and length from the front edge of its body toward the rider, drawn only up to the ring wall
   * (l.153, l.154).
   * What is told and checked is the card's rectangle, square at its ends and no longer than the card's lane
   * (l.578 "Charge lane 1.4 L wide and 5 L long"; role.ts, laneTold: the contract's box, the keeper's row
   * O783); the same rectangle rides in the hazard's mark for the paint (laneBox; BUILD-36 1 (e)).
   */
  function startGore(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const kit = kitFor(state, ctx);
    const own = runnerOwn(fight);
    const ring = fight.ring!;
    const rider = state.rider.pos;
    const g = kit.gore;
    const aim = angleTo(body.pos, rider, own.head + TAU / 2);
    const u = unitOf(aim);
    const from = { x: body.pos.x + u.x * body.hurtRadius, y: body.pos.y + u.y * body.hurtRadius };
    // The lane is drawn up to the ring wall or a solid block, and the boar stops there (l.154).
    const length = toSolid(footingOf(state), body.pos, u.x, u.y, body.hurtRadius, body.radius, Math.min(g.longL, toRingWall(ring, from, aim)));
    const lane: Line = { x0: from.x + 0, y0: from.y + 0, x1: from.x + u.x * length + 0, y1: from.y + u.y * length + 0, length };
    // The lane as it is told and checked: the card's rectangle (role.ts, laneTold), past neither end of the card.
    const mark: BoxShape = laneTold(lane, g.wideL);
    const tellS = tellSeconds(ctx.data, own, g.tellS);
    if (!frame.wayOut(state, ctx, fight, rider, tellS, [mark])) return plainInstead(state, ctx, fight, body);
    // The land's signature may lay a ring at the lane's end (RunnerSeams.landing): lane and ring are one
    // mark for the way-out check, and with no way out of both the lane is laid alone.
    const seams = seamsFor(state);
    const landing = seams?.landing?.(state, ctx, fight, body, { x0: lane.x0, y0: lane.y0, x1: lane.x1, y1: lane.y1 }) ?? null;
    const ringed = landing !== null && frame.wayOut(state, ctx, fight, rider, tellS, [mark, landing.ring]);
    if (landing) seams?.laid?.(state, ctx, fight, body, ringed);
    own.aim = aim + 0;
    own.head = own.aim;
    own.lane = lane;
    own.stood = { x: body.pos.x, y: body.pos.y };
    const liveAt = tell(state, ctx, own, 'gore', tellS);
    // "Its travel time is the clipped length divided by the card's pace" (l.154): the card's lane in
    // runner.gore.travel_s, a shorter lane in its share of that.
    const endAt = liveAt + Math.max(1, ctx.ticks((g.travelS * length) / g.longL));
    /**
     * PICK (LA3-blighted-mire.md l.169 "That impact cannot catch the rider a second time after a lane hit"
     * names no way to know of the lane's hit): on a charge with a ring at its end the lane is spent by its
     * first landed hit (`once`), and a lane found spent when the charge arrives says the lane hit him. The
     * plain charge's lane is as it was.
     */
    const hazard = addHazard(state, {
      ownerId: body.id, owner: 'boss', attack: g.name, class: g.class, phase: 'tell', shape: mark, liveAt, endAt, once: ringed, raw: frame.raw(state, ctx, g.class), own: {},
      // The card's rectangle for the paint ("Charge lane 1.4 L wide and 5 L long", l.578; BUILD-36 1 (e)).
      mark: { kind: 'lane', shape: laneBox(lane, g.wideL), from: state.clock.tick },
    });
    own.hazards = [hazard.id];
    own.landing = null;
    if (landing && ringed) {
      const end = addHazard(state, {
        ownerId: body.id, owner: 'boss', attack: landing.name, class: landing.class, phase: 'tell', shape: landing.ring,
        liveAt: endAt, endAt: endAt + Math.max(1, ctx.ticks(landing.lifeS)), once: true, raw: frame.raw(state, ctx, landing.class), own: {},
      });
      own.landing = { id: end.id, liveAt: end.liveAt, endAt: end.endAt, neutral: landing.neutral };
    }
  }

  /**
   * The ring at the end of a Wheel and Gore's lane, on its own clock (the hazard is none of the attack's
   * `hazards`: the charge's end does not spend it). On the tick the charge arrives it goes live, and it is
   * spent when its time has run. It is spent with no hurt where the lane hit the rider in this charge
   * (LA3-blighted-mire.md l.169; the lane's hazard is found spent, or gone).
   * PICK (LA3-blighted-mire.md l.171 "Omit the end ring and special opening if ... escape has begun" names
   * no ring that was warned before the escape time ran out): a ring whose charge arrives with the escape
   * begun is spent with no hurt; it rides for the gate from its lane's end.
   * It is asked on every tick before the phase's end, so the lane is read before the charge's end spends it.
   */
  function landingClock(state: State, own: RunnerOwn): void {
    const landing = own.landing;
    if (!landing) return;
    const tick = state.clock.tick;
    const ring = state.hazards.find((h) => h.id === landing.id);
    if (!ring || ring.phase === 'spent') return;
    if (ring.phase === 'tell' && tick >= landing.liveAt) {
      const lane = state.hazards.find((h) => h.id === own.hazards[0]);
      const laneHit = own.attack !== 'gore' || !lane || lane.phase === 'spent';
      ring.phase = laneHit || own.leaving ? 'spent' : 'live';
    }
    if (ring.phase === 'live' && tick >= landing.endAt) ring.phase = 'spent';
  }

  /**
   * Card R4, Cart Fishtail (the stronger form; l.587 to l.595): a cone of the card's angle and reach behind
   * the cart, locked where it stands; the run goes on.
   * PICK (l.589 "within 3 L of the cart" and l.590 "behind the cart" name no place of the cart; the body
   * card's WAITS for the data): the cart is hitched at the back edge of its body, and the range and the cone
   * are measured from there.
   */
  function startCart(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const kit = kitFor(state, ctx);
    const own = runnerOwn(fight);
    const c = kit.cart;
    const from = backEdge(body, own);
    const dir = angleTo(body.pos, from, own.head + TAU / 2);
    const mark: Shape = { kind: 'sector', x: from.x + 0, y: from.y + 0, rInner: 0, rOuter: c.reachL, dir: dir + 0, halfAngle: c.halfAngle };
    const tellS = tellSeconds(ctx.data, own, c.tellS);
    if (!frame.wayOut(state, ctx, fight, state.rider.pos, tellS, [mark])) return plainInstead(state, ctx, fight, body);
    own.aim = dir + 0;
    const liveAt = tell(state, ctx, own, 'cart', tellS);
    // PICK (game-plan/sound/cues.tsv, the Smuggler's box chain, "Dread (stronger) form only: added attack R4",
    // names no tick of the attack; LA3-blighted-mire.md l.167, its tell "chains stretch broad behind chest"):
    // the tick the tell begins.
    sayMoment(ctx, body, BOX_CHAIN);
    const hazard = addHazard(state, {
      ownerId: body.id, owner: 'boss', attack: c.name, class: c.class, phase: 'tell', shape: mark,
      liveAt, endAt: liveAt + Math.max(1, ctx.ticks(c.strikeS)), once: false, raw: frame.raw(state, ctx, c.class), own: {},
    });
    own.hazards = [hazard.id];
  }

  // -------------------------------------------------------------------------------------------------
  // The loop

  /** The place of the loop is taken: it flees until that card's When holds. */
  function beginStep(state: State, ctx: Ctx, fight: BossFight, body: Enemy, step: number): void {
    const own = runnerOwn(fight);
    own.step = step;
    own.attack = '';
    if (step >= orderOf(own).length) return open(state, ctx, fight, body);
    own.phase = 'run';
    own.from = state.clock.tick;
    own.until = state.clock.tick;
  }

  /**
   * The attack of the loop's place is played once its card's When holds.
   * PICK (l.550 gives the loop's order and each card's When a range, and no line says what the Runner does
   * at a place of the loop while that card's When does not hold; l.136 "a fixed order of attacks ... never a
   * random pick"): it flees on at that place and plays the card on the first tick its When holds. No attack
   * is skipped and none is played out of its range.
   * PICK (the cards' When name no points the ranges are measured between; the frame's pick for the Giant
   * Hook): from middle to middle, but for the Cart Fishtail, measured from the cart.
   */
  function seek(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const kit = kitFor(state, ctx);
    const own = runnerOwn(fight);
    const away = dist(body.pos, state.rider.pos);
    switch (orderOf(own)[own.step]) {
      case 'caltrop':
        if (away <= kit.caltrop.withinL && behind(state, body, own) && !bt.joint(state, ctx, fight, body, 'caltrop')) startCaltrop(state, ctx, fight, body);
        return;
      case 'flick':
        if (away <= kit.flick.withinL && behind(state, body, own) && !bt.joint(state, ctx, fight, body, 'flick')) plainInstead(state, ctx, fight, body);
        return;
      case 'cart':
        if (dist(backEdge(body, own), state.rider.pos) <= kit.cart.withinL && !bt.joint(state, ctx, fight, body, 'cart')) startCart(state, ctx, fight, body);
        return;
      case 'gore':
        if (away <= kit.gore.withinL && !bt.joint(state, ctx, fight, body, 'gore')) startGore(state, ctx, fight, body);
        return;
      default:
        return;
    }
  }

  /** The opening (l.552): it skids to a halt, open, for runner.opening_s. */
  function open(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const own = runnerOwn(fight);
    own.attack = '';
    // "No opening while it is running for the gate" (l.550).
    if (own.leaving) return toGate(state, ctx, fight, body);
    if (bt.joint(state, ctx, fight, body, 'opening')) return;
    phase(state, ctx, own, 'opening', kitFor(state, ctx).openingS);
    setOpen(state, ctx, fight, true, own.until);
    throat(ctx, body);
  }

  /** What follows an attack: the land's rest, or after the loop's last attack the opening (l.550). */
  function after(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const own = runnerOwn(fight);
    own.attack = '';
    if (own.leaving) return toGate(state, ctx, fight, body);
    if (own.step + 1 >= orderOf(own).length) return open(state, ctx, fight, body);
    restNow(state, ctx, fight, body);
  }

  /**
   * The escape time has run out and no attack is under way (l.542): "The gate farthest from the knight
   * unbars ... and the Runner rides for it". The gates stand at the top and the bottom of the ring (LR277).
   * PICK (l.550 "No opening while it is running for the gate" names no end of an opening under way when the
   * time runs out): the opening closes at once and it rides.
   * PICK (l.542 "The gate farthest from the knight unbars, an edge marker points to it, and the Runner rides
   * for it" names no gate that lies beyond a wall of the map or under a solid; the lead's ruling of Dec 4,
   * 2026, 10:11 PM MT: "where the gate farthest from the knight lies beyond a wall of the map, or a solid
   * stands on its place (the Bridges 77), THE OTHER GATE UNBARS, the edge marker points to it and the Runner
   * rides for it ... a body gone at a wall where no gap is drawn reads as a fault of the game, and that
   * weighs more than the longest last chance"): where the farthest gate is shut on this tick's ground
   * (`runnerGateShut`) and the other is not, the other unbars; `ring.gates` says the one that did
   * (`sayFight`). Where both are shut the farthest unbars, as l.542 has it, and the ride ends on the nearest
   * free place to it. To undo: the one line that takes `other`.
   * PICK (the same ruling's reason, "a body gone at a wall where no gap is drawn reads as a fault of the
   * game, and that weighs more than the longest last chance", names a gate beyond a wall and not one that
   * opens onto a wall; the lead's br168 of Dec 10, 2026, 5:43 AM MT: on LA1.6 the ring stood against the
   * level's lower wall, its lower gate unbarred and the Runner rode out at the stone; "a cure that keeps the
   * words of the plan and of the addendum is yours to build"): a gate with no room behind it for the
   * Runner's whole body beyond the ring's band (`runnerGateBlind`, a blind gate) gives way as a shut one
   * does: the other unbars where the farthest is blind and the other is neither shut nor blind. A shut gate
   * stays the worst, as the ruling weighs it: where the farthest is shut and the other is blind the other
   * unbars as before, and where the farthest is blind and the other is shut the farthest unbars. Where the
   * two are alike (both shut, both blind, both neither) the farthest unbars, as l.542 has it.
   * Where a ring locks is not moved by it (the lock's own count of shut gates, index.ts shutGates, is the
   * boss' builder's). To undo: the word `blind(gate)` in `worse`, read as false.
   */
  function toGate(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const own = runnerOwn(fight);
    // The gate unbars once a fight: its moment is said on that tick (GATE).
    if (own.gate === null) sayMoment(ctx, body, GATE);
    const ring = fight.ring!;
    const tick = state.clock.tick;
    const rider = state.rider.pos;
    // The top of the screen is where y is least.
    const { top, bottom } = runnerGatePoints(ring);
    const farthest = dist(bottom, rider) > dist(top, rider) ? bottom : top;
    const other = farthest === bottom ? top : bottom;
    const footing = footingOf(state);
    const r = kitFor(state, ctx).bodyR;
    const band = kitFor(state, ctx).bandL;
    const blind = (gate: Vec): boolean => runnerGateBlind(footing, ring, r, band, gate);
    // How bad a gate is to leave by: a shut one the worst, then a blind one, then one that is neither.
    const worse = (gate: Vec): number => (runnerGateShut(footing, ring, r, gate) ? 2 : blind(gate) ? 1 : 0);
    own.gate = worse(other) < worse(farthest) ? other : farthest;
    if (fight.open) setOpen(state, ctx, fight, false, tick);
    /**
     * PICK (l.542 "If its way to the gate is blocked by a solid block, it steers round it along the wall"
     * names no word of a prop it was already rounding as it fled): the ride for the gate begins its round
     * anew. The side kept round a prop is kept for a way (role.ts, steer: the solid's edge, to the kept hand
     * of the way it wishes), and the gate's way is another: the hand that led it round the prop as it fled
     * leads it into the wall on the way to the gate, and a round the wall has turned once is not turned
     * again. MEASURED before it (tests/sim/boss/flee-prop-by-wall.test.ts (D), red first, and
     * runner-ring.test.ts on LA5.5: with the flight's round kept, row O3339) it stood beside a prop by its
     * gate until the level ended. To undo: this one line.
     */
    own.round = noRound();
    own.attack = '';
    own.phase = 'gate';
    own.from = tick;
    own.until = tick;
  }

  /** The phase ends: what follows it. */
  function next(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const kit = kitFor(state, ctx);
    const own = runnerOwn(fight);
    const tick = state.clock.tick;
    switch (own.phase) {
      case 'start':
        return beginStep(state, ctx, fight, body, 0);
      case 'tell': {
        for (const h of state.hazards) if (own.hazards.includes(h.id)) h.phase = 'live';
        switch (own.attack) {
          case 'caltrop': {
            // "the caltrops land in the rings and stay ... Recovery: none; the run goes on" (l.558, l.559): the
            // patches lie on their own clock and what follows the attack follows at once.
            let landed = false;
            for (const id of own.hazards) {
              const h = state.hazards.find((x) => x.id === id);
              if (!h) continue;
              own.patches.push({ id, until: h.endAt });
              landed = true;
            }
            own.hazards = [];
            // The family's cue of the caltrops (role.ts, sayCaltrops): "the patch is thrown and lands"
            // (game-plan/sound/cues.tsv), on the tick "the caltrops land in the rings" (l.558).
            if (landed) sayCaltrops(ctx, body);
            after(state, ctx, fight, body);
            // The rest that follows a Caltrop Spill (POSES): where a rest it is, and no beat of a signature.
            if (phaseNow(own) === 'rest') own.pose = POSES.spilled;
            return;
          }
          case 'flick':
            return phase(state, ctx, own, 'strike', kit.flick.strikeS);
          case 'cart':
            return phase(state, ctx, own, 'strike', kit.cart.strikeS);
          case 'gore': {
            const hazard = state.hazards.find((h) => h.id === own.hazards[0]);
            own.phase = 'strike';
            own.from = tick;
            own.until = hazard ? hazard.endAt : tick;
            return;
          }
          default:
            return;
        }
      }
      case 'strike':
        spendAll(state, own);
        if (own.attack === 'flick') return phase(state, ctx, own, 'recovery', kit.flick.recoveryS);
        if (own.attack === 'cart') {
          // "then thumps down, spilling extra coins (counted in runner.trail_gold_cap)" (l.593).
          spill(state, ctx, fight, body, kit.cart.pouches, kit.cart.coins);
          return phase(state, ctx, own, 'recovery', kit.cart.recoveryS);
        }
        // Wheel and Gore: "Recovery: the opening" (l.581).
        open(state, ctx, fight, body);
        // The opening that follows a Wheel and Gore (POSES): where an opening it is.
        if (phaseNow(own) === 'opening') own.pose = POSES.gored;
        return;
      case 'recovery':
        return after(state, ctx, fight, body);
      case 'rest':
        // The land's signature may hold it in its rest, fleeing, a tick at a time.
        if (seamsFor(state)?.holds?.(state, ctx, fight, body)) {
          own.until = tick + 1;
          return;
        }
        return beginStep(state, ctx, fight, body, own.step + 1);
      case 'opening':
        setOpen(state, ctx, fight, false, tick);
        own.landing = null;
        if (own.shied) {
          // The opening of a shy is no loop's end: the loop goes on from its place.
          own.shied = false;
          return beginStep(state, ctx, fight, body, own.resume);
        }
        own.loop += 1;
        bt.fresh(fight);
        return beginStep(state, ctx, fight, body, 0);
      default:
        return;
    }
  }

  // -------------------------------------------------------------------------------------------------
  // The run

  /**
   * One stride of its flight: by the land's signature where it has a say (RunnerSeams.stride), else by the
   * role's own rule (fleeStep).
   */
  function flee(state: State, ctx: Ctx, fight: BossFight, body: Enemy, own: RunnerOwn, stride: number): void {
    const from: Flight = { x: body.pos.x, y: body.pos.y, head: own.head, turn: own.turn, wall: own.wall, round: own.round };
    const footing = footingOf(state);
    const to = seamsFor(state)?.stride?.(state, ctx, fight, body, from, stride) ?? fleeStep(fight.ring!, body.radius, state.rider.pos, from, stride, footing);
    // A signature's stride may end between two places of its own reckoning (a trail's): where that place
    // touches a prop's edge the body is put clear of it.
    const clear = freeSpot(footing, fight.ring!, body.radius, to);
    body.pos.x = clear.x;
    body.pos.y = clear.y;
    own.head = to.head;
    own.turn = to.turn;
    own.wall = to.wall;
    if (to.round) own.round = { of: to.round.of, turn: to.round.turn, turned: to.round.turned };
  }

  /**
   * Its signature makes it shy (RunnerSeams.shies): it stops in the opening pose, open for the seconds
   * given, and spills the coins given behind it, counted in the fight's gold (l.545).
   * PICK (LA1-borderland-keep.md l.176 "then stops in the opening pose ..., open" names no place of the
   * shy in the loop; l.550 writes the loop's one opening after the Wheel and Gore): a shy is no part of
   * the loop. After it the Runner takes the loop up where it was: the place it fled at, or the place after
   * the rest it was in.
   */
  function shy(state: State, ctx: Ctx, fight: BossFight, body: Enemy, openS: number, coins: number): void {
    const own = runnerOwn(fight);
    own.resume = own.phase === 'rest' ? own.step + 1 : own.step;
    own.shied = true;
    own.attack = '';
    phase(state, ctx, own, 'opening', openS);
    own.pose = POSES.shied;
    setOpen(state, ctx, fight, true, own.until);
    spill(state, ctx, fight, body, 0, coins);
  }

  /** What the body does in its phase on this tick. */
  function act(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const kit = kitFor(state, ctx);
    const own = runnerOwn(fight);
    const ring = fight.ring!;
    const tick = state.clock.tick;
    const share = (tick - own.from + 1) / Math.max(1, own.until - own.from);
    if (own.phase === 'opening' || own.phase === 'gone' || own.phase === 'start' || own.phase === 'gate' || own.phase === 'beat' || own.attack === 'gore') seamsFor(state)?.halt?.(state, ctx, fight);
    if (own.phase === 'opening' || own.phase === 'gone' || own.phase === 'start' || own.phase === 'beat') return;
    if (own.attack === 'gore') {
      // It stands through the tell ("the boar plants its forefeet", l.579) and charges its lane in the
      // strike: its front edge leads, and only the leading part hurts (l.155).
      if (own.phase !== 'strike') return;
      const lane = own.lane;
      const u = unitOf(own.aim);
      const front = lane.length * Math.min(1, share);
      body.pos.x = own.stood.x + u.x * front;
      body.pos.y = own.stood.y + u.y * front;
      holdOnGround(footingOf(state), ring, body);
      const hazard = state.hazards.find((h) => h.id === own.hazards[0]);
      if (hazard) hazard.shape = leadingBand(lane, kit.gore.wideL, Math.min(kit.gore.leadingL, lane.length), front);
      return;
    }
    if (own.attack === 'flick' && own.phase === 'strike') {
      // A knife covers its whole line in the strike's time (l.156) and hurts where it is on this tick: the
      // part of its line it flew through since the last.
      const before = Math.max(0, (tick - own.from) / Math.max(1, own.until - own.from));
      own.knives.forEach((l, k) => {
        const hazard = state.hazards.find((h) => h.id === own.hazards[k]);
        if (!hazard || hazard.phase === 'spent') return;
        // T49 (src/sim/contract/types.ts, Hazard.mouth and Hazard.flown): the knife's mouth, the place it left
        // the Runner, is its line's first point (`startFlick`), written once, on the tick of the release, as
        // a point of the hazard's own; and the way behind it, nought at the release and a tick's step more on
        // each tick it is laid again. A knife a hit has spent is laid no more and keeps both as they stood.
        // PICK (src/sim/contract/types.ts l.1129 to 1131, "nought at the release, and its maker adds each
        // tick's step on the tick it lays the shot again", does not say whether a tick's own step is behind
        // the shot on that tick; game-plan/ENEMIES-bosses.md l.156, "a shot covers its whole line in the
        // card's strike time"): `flown` is the way to the near end of this tick's piece, where the knife
        // stood as the tick began, so on the strike's last tick it is the line less the last step. The
        // contract's builder's word of Dec 6, 2026, 1:41 AM MT: it stands. To undo: `share` in the place of
        // `before`, the far end.
        hazard.mouth ??= { x: l.x0 + 0, y: l.y0 + 0 };
        hazard.flown = l.length * before + 0;
        if (l.length <= 0) return;
        // Nothing of it hurts behind the line's start or beyond its end (BUILD-36; role.ts, flownPart).
        hazard.shape = flownPart(l, kit.flick.wideL, l.length * before, l.length * Math.min(1, share));
      });
    }
    // The burst (l.541): every runner.burst_every_s it rides at Sprint for the burst's time (runner.burst_s,
    // named by the data since DV15), on its way to the gate too (l.542 "with its usual Sprint bursts").
    own.sinceBurst += 1;
    if (own.burstLeft > 0) own.burstLeft -= 1;
    let bursts = false;
    if (own.sinceBurst >= ctx.ticks(kit.burstEveryS)) {
      own.sinceBurst = 0;
      own.burstLeft = ctx.ticks(kit.burstS);
      bursts = true;
    }
    // Its gait; a slow of the weapons slows it (LR67).
    const pace = seamsFor(state)?.pace?.(state, ctx, fight, body) ?? own.pace;
    /**
     * The burst's moment (game-plan/sound/cues.tsv, "every 5.0 s it bursts to Sprint for 1.0 s, kicking up
     * dust"; the Gold-Thief's own, "release or travel of Sprint"), on the tick a burst begins.
     * PICK (l.541 names no burst of a Runner that a land's signature holds to a gait of its own): it is said
     * only where the body rides the burst at Sprint on this tick; a burst whose time passes under another
     * gait (RunnerSeams.pace, `own.pace`) kicks up no dust and says nothing.
     */
    if (bursts && (pace ?? null) === null) sayMoment(ctx, body, SPRINT, SPRINT_HISS);
    const stride = ((pace ?? (own.burstLeft > 0 ? kit.sprintLs : kit.runLs)) * body.slowMult) / ctx.data.stepHz;
    if (own.phase === 'gate' && own.gate) {
      // It rides for the gate (l.542) and is through it when its body stands at the wall there: where a
      // prop leaves it no room there, at the nearest free place to its gate that it can come to (role.ts,
      // freeSpot, nearestFree, reachOf; tests/sim/boss/runner-gate-prop.test.ts).
      /**
       * PICK (l.542 "If its way to the gate is blocked by a solid block, it steers round it along the wall"
       * names no rule of the steering): it rounds the block as every ground body does (ENEMIES-behaviours.md
       * l.25: along the block's own edge, on its nearer free side, until its way to the gate opens), and
       * where the ring's wall shuts that side it takes the other. The other reading, a ride along the ring's
       * wall to the gate, is not built: a prop may stand way_out_clear_L from that wall, which is less than
       * the boar is wide. It keeps to the block's edge itself (rideToward, `hug`): MEASURED in THE FINE
       * SWEEP of tests/sim/boss/runner-gate-prop.test.ts, a feeler's length off a long prop the ring's wall
       * held it on the prop's open side, it took that side for shut and stood for ever on the other.
       */
      const at = gateStand(ring, body.radius, own.gate);
      const stood = { x: body.pos.x, y: body.pos.y };
      const footing = footingOf(state);
      const straight = angleTo(stood, at, own.head);
      const through = rideToward(footing, ring, body, at, stride, own.round, true);
      // It heads the way it rode: straight for the gate where no prop is about.
      own.head = (footing.solids.length === 0 ? straight : angleTo(stood, body.pos, straight)) + 0;
      if (through) {
        // "the escape: third key pose, as it passes the gate" (game-plan/sound/cues.tsv, the Gold-Thief's gate
        // escape; LA4-scorched-wastes.md l.193 "3, darts through the gate"): the tick it is through.
        sayMoment(ctx, body, THROUGH);
        // The wall its spill left goes on the step the ring breaks (`raiseWall`, the lead's ruling); the
        // frame breaks the ring on this step, on the word below (index.ts, gotAway).
        lowerWall(state, ctx, own);
        own.escaped = true;
        own.phase = 'gone';
        own.from = tick;
        own.until = tick;
      }
      return;
    }
    flee(state, ctx, fight, body, own, stride);
    holdOnGround(footingOf(state), ring, body);
  }

  /** The helpers are let loose (l.546): up to the cap of the land's Pack Flankers, "to run at the rider's flank". */
  function loose(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const kit = kitFor(state, ctx);
    let room = kit.helperCap - liveHelpers(state);
    for (const mark of flanks(state, fight, body)) {
      if (room <= 0) break;
      if (frame.helper(state, ctx, fight, kit.helper, mark)) room -= 1;
    }
  }

  /** Where its helpers enter: the ring wall on the rider's two flanks. */
  function flanks(state: State, fight: BossFight, body: Enemy): Vec[] {
    const ring = fight.ring!;
    const rider = state.rider.pos;
    // PICK (l.546 names no place they enter at; l.107 "through the ring wall or on an entry mark"): through
    // the ring wall at the two ends of the line through the rider at right angles to the line from the Runner
    // to him, one on each of his flanks.
    const u = unitOf(angleTo(body.pos, rider, runnerOwn(fight).head));
    return [1, -1].map((side) => {
      const a = angleTo({ x: 0, y: 0 }, { x: -u.y * side, y: u.x * side }, 0);
      const reach = toRingWall(ring, rider, a);
      const d = unitOf(a);
      return { x: rider.x + d.x * reach + 0, y: rider.y + d.y * reach + 0 };
    });
  }

  return stamped({
    role: 'Runner',
    key: RUNNER_KEY,
    kitOf: runnerKit,
    ringR: (data) => data.number('boss_arena_radius_runner_L'),
    bodySize: (data, land) => {
      const kit = runnerKit(data, land);
      return { bodyR: kit.bodyR, hurtR: kit.hurtR };
    },

    begin(state, ctx, fight, body) {
      // O158: what a take-up from the store kept of the fight before this one, read once (`budgetOf`).
      const kept = budgetOf(takeKept(fight, RUNNER_KEY));
      layOwn<RunnerOwn>(fight, RUNNER_KEY, {
        phase: 'start',
        attack: '',
        step: 0,
        loop: 0,
        from: state.clock.tick,
        until: 0,
        aim: 0,
        rose: false,
        unheld: 0,
        strong: strongerForm(state, ctx, fight),
        hazards: [],
        patches: [],
        knives: [],
        lane: { ...NO_LINE },
        stood: { x: body.pos.x, y: body.pos.y },
        // It heads away from the rider from the first.
        head: angleTo(state.rider.pos, body.pos, 0) + 0,
        turn: 1,
        wall: false,
        round: noRound(),
        lived: kept.lived,
        leaving: kept.leaving,
        gate: null,
        escaped: false,
        sinceBurst: 0,
        burstLeft: 0,
        helped: false,
        spills: kept.spills,
        spilt: kept.spilt,
        shied: false,
        resume: 0,
        solids: [],
        tipped: false,
        landing: null,
        ...beatsOwn(),
      });
      // The wall rises with its two gates in it: both barred, from the tick of the lock.
      sayGates(fight, null);
      seamsFor(state)?.begin?.(state, ctx, fight, body);
    },

    /**
     * A tick of the entry (role.ts, `entry`; ENEMIES-bosses.md l.227): the kit itself says nothing on an entry
     * key; the land's signature is asked, and says the moments its card's sounds name by one (beat.ts,
     * BeatSeams.entry).
     */
    entry(state, ctx, fight, body) {
      seamsFor(state)?.entry?.(state, ctx, fight, body);
    },

    move(state, ctx, fight, body) {
      const kit = kitFor(state, ctx);
      const own = runnerOwn(fight);
      const tick = state.clock.tick;
      stepBody(ctx, body, () => {
        bt.pre(state, ctx, fight, body);
        // The caltrops that lay their time are taken up; the land's signature may leave coins where one lay.
        if (own.patches.some((p) => tick >= p.until)) {
          for (const h of state.hazards) {
            if (!own.patches.some((p) => p.id === h.id && tick >= p.until)) continue;
            h.phase = 'spent';
            if (h.shape.kind !== 'circle') continue;
            const at = { x: h.shape.x, y: h.shape.y };
            const cooled = seamsFor(state)?.cooled?.(state, ctx, fight, body, at) ?? null;
            if (cooled) spill(state, ctx, fight, body, 0, cooled.coins, at);
          }
          own.patches = own.patches.filter((p) => tick < p.until);
        }
        if (own.solids.some((r) => tick >= r.until)) own.solids = own.solids.filter((r) => tick < r.until);
        raiseWall(state, ctx, body, own);
        landingClock(state, own);
        if (own.phase === 'gone') return;
        // A Freeze holds its run, its rest, its recovery and its opening, and no tell and no strike (LR67).
        const frozen = own.phase !== 'start' && held(state, fight, body, own, committedOf(own));
        // Sand-Plunge can take the body under at the dig's end or surface it at the breach.
        // Count the targetability of this tick, not the last. Expiry still preempts a new dive.
        const resolvesDive = own.phase === 'beat' && own.inter?.part === 'tell' && tick >= own.until &&
          (own.inter.under != null || (own.inter.again && own.lived + 1 < ctx.ticks(kit.escapeS)));
        if (resolvesDive) bt.step(state, ctx, fight, body);
        // The escape clock (l.542): it runs on every live tick on which the Runner can be hit (LR63).
        const lived = own.lived;
        if (own.phase !== 'start' && body.targetable) own.lived += 1;
        if (!own.leaving && own.lived >= ctx.ticks(kit.escapeS)) own.leaving = true;
        /**
         * The escape bar's last seconds (game-plan/sound/cues.tsv, "Runner: escape bar, last five seconds,
         * one tick": "one tick each time the bar's clock steps, faster as the bar empties"; SOUND.md l.169
         * "the escape bar's tick is played by the bar's clock, one tick a step").
         * PICK (the cue's row and SOUND.md l.169 name no length of a step of the bar's clock): a step is a
         * whole second of the bar's own time (`runner.escape_s` is told in seconds, l.542), so the moment is
         * said on the tick the bar comes to each whole second left, from the count of seconds the cue's
         * name holds down to one; on a tick the bar stands (LR63) nothing is said. "faster as the bar
         * empties" names no rate: not built (a test marked todo holds its place).
         */
        const left = ctx.ticks(kit.escapeS) - own.lived;
        if (own.lived > lived && left > 0 && left <= LAST_SECONDS * ctx.data.stepHz && left % ctx.data.stepHz === 0) sayMoment(ctx, body, LAST);
        // The helpers (l.546), at runner.helpers_at_s (named by the data since DV15).
        if (!own.helped && !own.leaving && own.lived >= ctx.ticks(kit.helpersAtS)) {
          own.helped = true;
          loose(state, ctx, fight, body);
        }
        if (frozen) return;
        // G2: a rise mid-exit pauses the ride, not the choice of gate or the way round a prop.
        if (own.phase === 'rest' && own.gate) {
          if (tick < own.until) return;
          phase(state, ctx, own, 'gate', 0);
        }
        if (!resolvesDive) {
          if (own.phase === 'beat') bt.step(state, ctx, fight, body);
          else if (own.phase !== 'run' && own.phase !== 'gate' && tick >= own.until) next(state, ctx, fight, body);
        }
        // "When it runs out, the Runner finishes the attack under way and starts no other" (l.542).
        if (own.leaving && (own.phase === 'run' || own.phase === 'rest' || own.phase === 'opening')) toGate(state, ctx, fight, body);
        // The land's signature may make it shy while it flees with no attack under way. "It never takes
        // away a tell" (l.674): an attack under way is played out first.
        if (!own.leaving && (own.phase === 'run' || own.phase === 'rest')) {
          const shies = seamsFor(state)?.shies?.(state, ctx, fight, body);
          if (shies) shy(state, ctx, fight, body, shies.openS, shies.coins);
        }
        // The land's signature may have it ride on open while it flees (RunnerSeams.tips). While it tips it
        // begins no attack: no tell is taken away and none is begun, so the opening is whole
        // (LA8-dawnreach-terrace.md l.199 "open ... for as long as it stays on the inner rail").
        const tips = !own.leaving && (own.phase === 'run' || own.phase === 'rest') && seamsFor(state)?.tips?.(state, ctx, fight, body) === true;
        if (own.phase === 'run' && !tips) seek(state, ctx, fight, body);
        if (tips) {
          own.tipped = true;
          setOpen(state, ctx, fight, true, tick + 1);
        } else if (own.tipped) {
          own.tipped = false;
          if (own.phase !== 'opening' && own.phase !== 'beat') setOpen(state, ctx, fight, false, tick);
        }
        act(state, ctx, fight, body);
      });
      // A pose ends with the phase it was said in, however that phase ended (the ride for the gate, a beat).
      if (own.pose !== undefined && own.phase !== POSE_PHASE[own.pose]) delete own.pose;
      sayFight(ctx, fight, own, kit.escapeS);
    },

    /**
     * A Rise again (LR34; l.196): its marks are spent and its caltrops that landed lie on (row O3173), an
     * opening closes, it rests for the seconds given and starts its loop again from the first attack, with
     * plain tells. The escape clock keeps its count; after resting, an escaping Runner resumes its exit instead.
     */
    rest(state, ctx, fight, body, seconds) {
      const own = runnerOwn(fight);
      const tick = state.clock.tick;
      if (own.phase === 'start') return;
      // What lies stays (l.196 "Lingering pools, clouds and caltrop patches stay"; role.ts, lyingOf): its caltrops
      // that landed, on their own clock as before; a spill still in its tell is a mark and goes. (The Runner
      // lays no ground of a signature beside its loop: beat.ts, `ground`, has no caller here.)
      const stays = lyingOf(state, own.patches.map((p) => p.id));
      spendButLying(state, body, stays);
      own.hazards = [];
      own.patches = own.patches.filter((p) => stays.includes(p.id));
      // The wall goes with the marks: its barriers are taken off the field on this tick (`raiseWall`).
      // PICK (ENEMIES-bosses.md l.196 names pools, clouds and caltrop patches as what stays; the wall of a
      // neutral spill is a solid that never hurts, boss-cards/LA2-blackwood-weald.md l.168, and no patch):
      // the wall goes at a Rise again, as it did before the row O3173, so that no solid of the boss stands
      // about a knight who has just risen. To undo: lower it only where its rings are not yet raised.
      lowerWall(state, ctx, own);
      own.knives = [];
      own.tipped = false;
      own.landing = null;
      bt.clear(state, fight);
      own.rose = true;
      if (own.phase === 'gone') return;
      if (fight.open) setOpen(state, ctx, fight, false, tick);
      own.attack = '';
      own.shied = false;
      phase(state, ctx, own, 'rest', seconds);
      // The place before the loop's first: the rest's end begins the place after it.
      own.step = -1;
      body.vel.x = 0;
      body.vel.y = 0;
    },

    /**
     * The Runner dies: the wall its spill left goes with it on this step (ENEMIES-bosses.md l.161 "When a
     * boss dies, everything it made is cleared at once"; the lead's ruling of Dec 7, 2026, 5:18 PM MT). Its
     * marks are the frame's to spend (index.ts, clearMade), and the coins it spilled stay where they lie.
     */
    died(state, ctx, fight) {
      lowerWall(state, ctx, runnerOwn(fight));
    },

    /**
     * O158, a ride taken up from the store in a fight under way (Role.resumed, role.ts): the Runner gives
     * back its budget (`budgetOf`), under its own key of the frame's `kept`. Its wall is lowered with every
     * solid of the boss before this is asked (`stamped`, lowerRaised); the bag is the frame's to drop.
     */
    resumed(_state, _ctx, fight) {
      const own = runnerOwn(fight);
      return { [RUNNER_KEY]: { lived: own.lived, leaving: own.leaving, spills: own.spills, spilt: own.spilt } };
    },

    /** The body is shut while a beat holds it under (Role.shut, role.ts; beat.ts): no tick of a status pays. */
    shut(_state, _ctx, fight) {
      return bt.shut(fight);
    },

    /**
     * The gold spill (l.545): "each time it loses a fifth of its health its chest spills a spray of coins
     * behind it" (runner.spill_every_share), the land's own pouches and coins (LR91). The fifths are counted
     * as whole parts of its health, so that no rounding of the share loses one.
     */
    hit(state, ctx, fight, body, dealt, hit) {
      const kit = kitFor(state, ctx);
      const own = runnerOwn(fight);
      if (body.id !== fight.enemyId) return;
      const parts = Math.round(1 / kit.spill.share);
      const lost = body.maxHp - body.hp;
      /**
       * THE COUNT ENDS BY ITS OWN BOUND, whatever the data says of the share (the lead's order of Dec 4,
       * 2026, 2:02 PM MT: a share of 0 gave parts without end, and this loop never ended on the first hit).
       * A turn of it is one spill that pays: the cap has room for it whole and it adds gold. The first
       * part that pays nothing, or adds none, ends it, and the parts lost beyond it are counted at once
       * (partsLost), as the turns one by one counted them: past the cap "a coin event ... spills nothing"
       * (l.545), and the gold spilled never falls. So one hit takes no more turns than the cap holds
       * spills, and one.
       * PICK (l.545 "each time it loses a fifth of its health" names a share that makes a whole count of
       * parts; none is named for a share of nothing or of no number): such a share makes no part, and
       * nothing spills by it.
       */
      if (Number.isFinite(parts)) {
        while (own.spills < parts && lost * parts >= (own.spills + 1) * body.maxHp) {
          const had = own.spilt;
          if (!spillPays(kit, own, kit.spill.pouches, kit.spill.coins)) {
            own.spills = partsLost(own.spills, lost, parts, body.maxHp);
            break;
          }
          own.spills += 1;
          spill(state, ctx, fight, body, kit.spill.pouches, kit.spill.coins);
          if (!(own.spilt > had)) {
            own.spills = partsLost(own.spills, lost, parts, body.maxHp);
            break;
          }
          /**
           * The spill's moment (game-plan/sound/cues.tsv, the family coin_spill: "the Runner loses a fifth
           * of its health"; "A spray of coins spills from a chest onto hard ground"), once a spill.
           * PICK (l.545 "past the cap a coin event ... spills nothing" names no sound of a fifth lost past
           * the cap): the moment is the spill's, said for a fifth whose spill paid and for no other.
           */
          sayMoment(ctx, body, COINS);
        }
      }
      // The land's signature hears every hit that leaves it alive (beat.ts).
      if (own.phase !== 'start' && own.phase !== 'gone') bt.hit(state, ctx, fight, body, dealt, hit);
    },
  }, { caltrop: 'R1', flick: 'R2', gore: 'R3', cart: 'R4' });
}
