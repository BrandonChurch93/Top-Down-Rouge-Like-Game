// The Skirmisher (game-plan/ENEMIES-behaviours.md l.236 to l.261): a body that keeps the FireBand, strafes in
// it and shoots. Its cards here: Single Bolt (the regular), Fan Shot (the elite) and the Venom Toad's Acid
// Glob and Puddle (l.263 to l.272: the Bolt's band, aim, cooldown and cap, and a pool where the glob stops).
// The LA8 Cantor's cardinal ray (l.603) and the land rules that hang on a Bolt's start or end (l.537,
// l.570, l.592) are no rule of this file: the hand asks them of the module (Host.aim, Host.ruleStart,
// Host.ended) and plays the plain card of its form where the land has none.
// A shot ends at the first wall and at a standing Sand Ridge (shotStops, openLen: l.246, l.257, l.268, l.564).
// Of the pool: its ring is "clipped against solid terrain" (l.266) by the contract's key of the walls, and
// "Recheck the safe route at that lock" (l.266) is the way out asked for the ring where the glob stopped
// (poolsFollow); "A boss boundary cancels both" (l.269) is the warning's clearing (shotsCleared). "A regular
// reveal teaches one pool before mixing it with other announced attacks" (l.272) is held of this hand's own
// attacks: in a lesson the cap is one and a pool holds that place to its last live tick (heldByPools); and
// of every other role's: while the Toad's beat teaches a pool no other body takes a counted place
// (teachesPool, asked by the module's takePlace; row O33). The other two carriers of the
// Lingering Bile (l.550: the Marsh Leech, the Bloat Corpse) are landrule.ts's; the three share one cap.
import { atan2, cos, hypot, sin } from '../../core/math';
import { addHazard, firstHit, lessonOf, solidsOf, stopsShot } from '../contract/index';
import type { AnyShape, Ctx, DataId, Enemy, Hazard, JsonObject, Solid, State, Vec } from '../contract/index';
import type { Hand, Host, Laid } from './frame';
import { bagOf, bearing, dist, enter, faceRider, hasRoom, hazardBy, headingFor, holdHazard, inLesson, inProgress, keysOf, lock, over, spendOwn, takePlace, tierOf } from './hand';
import { BILE_RULE, noteSnagShot, restSite, ruleCap, ruleInPlay, siteFree } from './landrule';
import { classOf, classesOf, has, marked, num, tierNum } from './reads';
import { radians } from './bodies';

const ROLE = 'Skirmisher';
const REGULAR = 'Single Bolt, Skirmisher';
const ELITE = 'Fan Shot, elite Skirmisher';

const ACID = 'Acid Glob and Puddle, LA3 Venom Toad';
/** The word a shot of this hand carries in Hazard.own.hand. */
const SHOT = 'skirmisher.shot';
/** The key of a shot that a wall or a standing ridge ended: it hurts on the tick of its last step and flies no more. */
const STOPPED = 'stopped';
/** The key of a spent shot for the word of its end (shotsNoted, shotsOver): whose step spent it; 'cast' when it went with its cast's one hit. */
const END = 'end';
/** In a shot's `own.end`: the warning's clearing took it (shotsCleared), so it did not end and says no word. */
const CLEARED = 'cleared';
/** The words a Toad's pool carries in Hazard.own.hand: its reservation until the glob stops, the ring after. */
const RESERVE = 'skirmisher.reserve';
const POOL = 'skirmisher.pool';
const isPool = (h: Hazard): boolean => (h.own['hand'] === POOL || h.own['hand'] === RESERVE) && h.phase !== 'spent';

/** True for the body the Acid Glob's card names (l.261: "LA3 Venom Toad uses Acid Glob and Puddle"). */
function isToad(ctx: Ctx, e: Enemy): boolean {
  return headingFor(ctx, e, REGULAR, ELITE, [ACID]) === ACID;
}

/**
 * The land rule's name on a deposit and on a reservation (Hazard.own.rule), whichever carrier laid it: the
 * rule's count (ruleInPlay) is of all three (l.265: the cap "covers pending and live deposits from all three
 * carriers"), under the cap of the level (ruleCap; l.523, "Levels 1 to 3 use a cap of one across the land").
 */
const DEPOSIT = BILE_RULE;

/**
 * The places of the Skirmisher cap that pools hold for bodies that stand in no attack (l.269: "Reserve the
 * original Skirmisher and warning place through the last live damage if there is a pool").
 */
function heldByPools(state: State): number {
  let n = 0;
  for (const h of state.hazards) {
    if (!isPool(h)) continue;
    const by = state.enemies.find((o) => o.id === h.ownerId && !o.gone);
    if (!by || keysOf(by).st === 'move') n += 1;
  }
  return n;
}

/**
 * True while the Toad's reveal teaches a pool (l.272, "A regular reveal teaches one pool before mixing it
 * with other announced attacks"): the lesson's beat of the Toad's role runs, and either a pool of this hand
 * is in play, reserved, warned or live (isPool: from the Toad's tell through the pool's last live tick,
 * its Toad standing or fallen), or the role's first tell was not yet seen and a Toad of the waves stands
 * on the field. While it is true the module gives no counted place to a body that is not of the beat
 * (index.ts, takePlace): no other announced attack begins; a card under way goes on.
 * PICK (ENEMIES-behaviours.md l.272 names neither the reveal's length nor which pool is the one): the
 * reveal is the first lesson beat of the role, as the cap of l.242 reads it (skirmisherCap), and every
 * pool of that beat is taught so, one at a time by the beat's cap of one; between two pools the others
 * begin. To undo: this function returns false.
 * PICK (l.272, "before mixing it"): before the role's first tell the others wait for a Toad that stands
 * on the field, so that no card begun a moment earlier runs over the first pool; with no Toad on the
 * field, or once a first tell laid no pool (l.265, "a glob with a harmless splash instead"), nobody waits.
 * To undo: drop the second half of the return.
 */
export function teachesPool(state: State, ctx: Ctx): boolean {
  const lesson = lessonOf(state);
  if (lesson === null || lesson.role !== ROLE) return false;
  if (state.hazards.some(isPool)) return true;
  return !lesson.told && state.enemies.some((o) => o.owner === 'enemies' && !o.gone && o.role === ROLE && tierOf(o) !== 'elite' && isToad(ctx, o));
}

/**
 * Reserve a pool at the Toad's tell (l.265: "Reserve at the Venom Toad's original tell; if unavailable, it
 * fires a glob with a harmless splash instead"), under the land rule's cap. It outlives its Toad once the
 * glob is loosed (l.268).
 * PICK (the contract holds no reservation apart from a hazard, and a spent glob is gone from the list before
 * a hand can see it end): the reservation is a neutral hazard of no size that never goes live and follows
 * its glob's tip, so nothing is drawn and nothing hurts until the glob stops (l.266: "No ground mark for a
 * regular before release"); the ring is a hazard of its own, laid when the glob stops. The warning place of
 * l.268 is the module's budget: not held here.
 */
function reservePool(state: State, ctx: Ctx, e: Enemy, host: Host): void {
  if (ruleInPlay(state, DEPOSIT) >= ruleCap(state, ctx, 'LandRule.LingeringBileCap')) return;
  const cls = classesOf(ACID)[1]!;
  const never = Number.MAX_SAFE_INTEGER;
  addHazard(state, {
    ownerId: e.id, owner: 'enemies', attack: ACID.split(',')[0]!.trim(), class: cls, phase: 'tell',
    shape: { kind: 'circle', x: e.pos.x, y: e.pos.y, r: 0 }, liveAt: never, endAt: never, once: true, raw: host.raw(cls),
    effect: 'none',
    own: { hand: RESERVE, rule: DEPOSIT, claim: true, glob: -1, effect: 'none', stays: true },
  });
}

/** The hand's own bag on a body: the marks of the tell under way. */
interface Play extends JsonObject { marks: number[] }

function playOf(e: Enemy): Play {
  return bagOf<Play>(e, 'skirmisher', () => ({ marks: [] }));
}

function headingOf(e: Enemy): string {
  return tierOf(e) === 'elite' ? ELITE : REGULAR;
}

/**
 * The most Skirmishers attacking at once on this level (l.242): the lessons' count, the usual count through
 * the early lands and the later count from the land the card names.
 * PICK (ENEMIES-behaviours.md l.242, "in early lessons": the card names no time): the first lesson beat of
 * a role, the director's lessonUntil, as the Cut-in's lesson cap reads it today.
 * PICK (ENEMIES-behaviours.md l.242, "three from LA6 when the safe gap remains", names no measure of the
 * gap): the safe gap is Keep a way out (l.39, "This rule applies even when a difficulty cap would allow
 * another attack"), asked of the rider's way out with the bolt's own shapes when the start takes its place
 * (takePlace with shotLaid, below), as every start's is: with none the start is held under the cap, and no
 * second measure of a gap is made here (tests/sim/enemies/skirmisher-safe-gap.test.ts). To undo: a measure
 * of its own, read here for the later cap.
 * "A visible free line" (l.242) is lineFree's, below.
 */
export function skirmisherCap(state: State): number {
  if (inLesson(state)) return num(REGULAR, 'capInLessons');
  return state.meta.level.land >= num(REGULAR, 'capLaterFromLand') ? num(REGULAR, 'capLater') : num(REGULAR, 'cap');
}

/**
 * What ends a shot of this hand: "stopped at first wall or rider impact" (l.246); "clipped individually at
 * walls" (l.257); "At wall, rider impact or maximum range stop" (l.268); and a Sand Ridge that stands (l.564:
 * "Straight floor-level projectiles from either side, including the rider's arrows, terminate at the near
 * edge with a small sand puff, no bounce or penetration"). Which solid ends one is the contract's word
 * (the walls' seam, stopsShot: a map's wall, a gate as the wall, and a barrier that says it stops shots);
 * no prop and no pillar of the field does (BALANCE-feel.md l.326: solids "never block shots").
 */
export function shotStops(state: State): Solid[] {
  return solidsOf(state).filter(stopsShot);
}

/**
 * How far a disk of radius `r` flies from (x, y) along the unit way (ux, uy) before it first meets one of
 * `stops`, `len` at the most: the whole `len` when the way is clear. The disk's own radius is in the test,
 * so a shot ends where its rim meets the near edge (l.564, "terminate at the near edge").
 */
export function openLen(stops: readonly Solid[], x: number, y: number, ux: number, uy: number, len: number, r: number): number {
  if (stops.length === 0 || !(len > 0)) return len;
  const hit = firstHit(stops, x, y, x + ux * len, y + uy * len, r);
  return hit ? hit.t * len : len;
}

/**
 * "Only in `FireBand` with a visible free line" (l.242): true when the card's disk, flown from the body
 * along its aim, comes as far along it as the rider lies (its reach at the most) before a wall or a
 * standing ridge ends it.
 * PICK (l.242 names the free line and no test of it; l.37, "Attack attempts blocked by walls ... do not
 * enter wind-up"; l.564, "New attack previews treat the ridge as solid terrain"): the line is the centre
 * ray's, with the shot's own width, to the rider's place along the aim; a wall behind the rider hides
 * nothing. To undo: the call in the hand's think.
 */
export function lineFree(state: State, e: Enemy, heading: string, aim: Vec): boolean {
  const stops = shotStops(state);
  if (stops.length === 0) return true;
  const rider = state.rider.pos;
  const need = Math.min(num(heading, 'shotReach_L'), (rider.x - e.pos.x) * aim.x + (rider.y - e.pos.y) * aim.y);
  return openLen(stops, e.pos.x, e.pos.y, aim.x, aim.y, num(heading, 'shotReach_L'), num(heading, 'shotDiameter_L') / 2) >= need;
}

/**
 * The ground a ray's shot may cross from the body: a capsule to its reach, or to where a wall or a
 * standing ridge would end it now (l.257, "clipped individually at walls"; l.564: a preview takes the ridge
 * as solid terrain).
 */
function rayShape(stops: readonly Solid[], e: Enemy, heading: string, dir: Vec): Extract<AnyShape, { kind: 'capsule' }> {
  const r = num(heading, 'shotDiameter_L') / 2;
  const open = openLen(stops, e.pos.x, e.pos.y, dir.x, dir.y, num(heading, 'shotReach_L'), r);
  return { kind: 'capsule', x0: e.pos.x, y0: e.pos.y, x1: e.pos.x + dir.x * open, y1: e.pos.y + dir.y * open, r };
}

/** The bearings of a card's rays round the locked aim: the centre, then a pair to each side for a fan. */
export function rayBearings(heading: string, aim: Vec): Vec[] {
  const out = [aim];
  if (!has(heading, 'raySpread_deg')) return out;
  const spread = radians(num(heading, 'raySpread_deg'));
  const centre = atan2(aim.y, aim.x);
  const pairs = (num(heading, 'rays') - out.length) / (out.length + out.length);
  for (let i = 1; i <= pairs; i++) {
    out.push({ x: cos(centre - spread * i), y: sin(centre - spread * i) });
    out.push({ x: cos(centre + spread * i), y: sin(centre + spread * i) });
  }
  return out;
}

/**
 * What a shot's card would lay if its tell began on this tick, for Keep a way out (l.39): the whole ground
 * each ray's shot crosses, from its release to the end of its travel. A Toad's pool is a warning of its own,
 * asked for where its glob stops (poolsFollow).
 */
function shotLaid(state: State, ctx: Ctx, e: Enemy, heading: string, aim: Vec): Laid[] {
  const stops = shotStops(state);
  const from = state.clock.tick + ctx.ticks(num(heading, 'tell_s'));
  const to = from + ctx.ticks(num(heading, 'shotTravel_s'));
  return rayBearings(heading, aim).map((dir) => ({ shape: rayShape(stops, e, heading, dir), from, to }));
}

function startTell(state: State, ctx: Ctx, e: Enemy, host: Host, heading: string, aim: Vec): void {
  // The aim is taken once, at the rider's ground centre, and never steered after (l.242, l.245, l.256): it
  // is the one the place was asked with (a land rule's, when one has a say of it: Host.aim).
  const k = keysOf(e);
  lock(e, aim);
  enter(state, ctx, e, 'tell', num(heading, 'tell_s'));
  e.vel = { x: 0, y: 0 };
  const play = playOf(e);
  play.marks = [];
  k.hz = -1;
  if (isToad(ctx, e)) reservePool(state, ctx, e, host);
  // A regular's wind-up is its only warning (l.243: "No ground mark for a regular before release"). Any other
  // body lays a Bolt line for each ray, as wide as the bolt's damage, to the bolt's far end (l.244, l.255).
  // PICK (the contract holds no mark apart from a hazard): a line is a hazard that is spent on the tick its
  // tell ends, so it is drawn as a tell and never hurts; the shots are laid at the release.
  if (!marked(heading, tierOf(e) === 'regular', 'Bolt line')) return;
  const cls = classOf(heading);
  // Each line is locked as long as its shot may fly on this tick: to a wall or a standing ridge, or to its
  // reach. A ridge that rises after the lock makes the shot shorter and moves no line (l.564, "an already
  // warned Bolt or Ram can only become shorter, never change direction"; l.519, "Never slide a locked mark").
  const stops = shotStops(state);
  for (const dir of rayBearings(heading, aim)) {
    const h = addHazard(state, {
      ownerId: e.id, owner: 'enemies', attack: (isToad(ctx, e) ? ACID : heading).split(',')[0]!.trim(), class: cls, phase: 'tell',
      shape: rayShape(stops, e, heading, dir),
      liveAt: k.until, endAt: k.until, once: true, raw: host.raw(cls), own: { hand: 'skirmisher.line' },
    });
    play.marks.push(h.id);
  }
  k.hz = play.marks[0] ?? -1;
}

/** The release (l.246, l.257): a disk a ray, each flying its whole reach in the travel's time. */
function release(state: State, ctx: Ctx, e: Enemy, host: Host, heading: string): void {
  const k = keysOf(e);
  const cls = classOf(heading);
  const ticks = ctx.ticks(num(heading, 'shotTravel_s'));
  const step = num(heading, 'shotReach_L') / ticks;
  const dirs = rayBearings(heading, { x: k.dx, y: k.dy });
  const toad = isToad(ctx, e);
  const attack = (toad ? ACID : heading).split(',')[0]!.trim();
  const stops = shotStops(state);
  const r = num(heading, 'shotDiameter_L') / 2;
  let group = -1;
  for (const dir of dirs) {
    // The shot's first step is flown on the tick of its release, so that its last ends at the reach; a wall
    // or a standing ridge within that step ends it there (flown).
    const open = openLen(stops, e.pos.x, e.pos.y, dir.x, dir.y, step, r);
    const h = addHazard(state, {
      ownerId: e.id, owner: 'enemies', attack, class: cls, phase: 'live',
      shape: { kind: 'capsule', x0: e.pos.x, y0: e.pos.y, x1: e.pos.x + dir.x * open, y1: e.pos.y + dir.y * open, r },
      liveAt: state.clock.tick, endAt: state.clock.tick + ticks, once: true, raw: host.raw(cls),
      // Contract 3 (H9): the shot's place one tick before, for the picture between two ticks.
      prev: { x: e.pos.x, y: e.pos.y },
      // T49 (src/sim/contract/types.ts, Hazard.mouth and Hazard.flown): the place the shot left its shooter,
      // a point of its own written here once, and the way behind it, nought at the release (this tick's
      // piece runs from the mouth).
      mouth: { x: e.pos.x, y: e.pos.y },
      flown: 0,
      // "Shooter death does not cancel a warned released glob" (l.269).
      // `by` and `rises` are for the word of its end: its shooter's body (a glob may outlive its Toad) and
      // the rises of the run at its release (a rise clears the shots in flight).
      own: { hand: SHOT, vx: dir.x * step, vy: dir.y * step, group: -1, rays: dirs.length, stays: toad, by: e.body, rises: state.stats.rises },
    });
    if (group < 0) {
      group = h.id;
      // Briar Snags (l.539): a Thorn Archer's bolt leaves a snag where it ends; of a fan, the centre bolt.
      noteSnagShot(ctx, e, h);
      // "Only the centre glob can reserve and make a puddle" (l.270): the reservation rides the first ray.
      const pool = state.hazards.find((p) => p.own['hand'] === RESERVE && p.ownerId === e.id && p.own['glob'] === -1 && p.phase !== 'spent');
      if (pool && h.shape.kind === 'capsule') {
        pool.own['glob'] = h.id;
        pool.shape = { kind: 'circle', x: h.shape.x1, y: h.shape.y1, r: 0 };
      }
    }
    h.own['group'] = group;
    if (open < step) h.own[STOPPED] = true;
  }
}

/**
 * The pools that wait for a glob (l.266, l.268): "At wall, rider impact or maximum range stop and begin the
 * pool tell": a ring of the pool's size where the glob was last, filling for its tell, then live for its
 * window, "Graze once to the first eligible rider overlap". Until then the mark follows its glob's tip.
 * PICK (ENEMIES-behaviours.md l.272, "The fan as a group still deals at most one Hit", names no end for a
 * centre glob whose side glob landed): it stops with its group, and its pool is laid where it was.
 * Keep a way out (l.39): the pool is a warning of its own, asked for where the glob stopped, before its ring;
 * with none there is no pool (l.265, "it fires a glob with a harmless splash instead").
 */
function poolsFollow(state: State, ctx: Ctx, host: Host): void {
  // The list as it stands: the rings are added to it below.
  for (const held of [...state.hazards]) {
    if (held.own['hand'] !== RESERVE || held.phase === 'spent') continue;
    const id = held.own['glob'] as number;
    if (id < 0 || held.shape.kind !== 'circle') continue;
    const glob = hazardBy(state, id);
    if (glob && glob.phase !== 'spent' && glob.shape.kind === 'capsule') {
      held.shape = { kind: 'circle', x: glob.shape.x1, y: glob.shape.y1, r: 0 };
      continue;
    }
    held.phase = 'spent';
    const liveAt = state.clock.tick + ctx.ticks(num(ACID, 'poolTell_s'));
    const endAt = liveAt + ctx.ticks(num(ACID, 'poolLive_s'));
    const pool: AnyShape = { kind: 'circle', x: held.shape.x, y: held.shape.y, r: num(ACID, 'poolDiameter_L') / 2 };
    // The shared placement (l.519): no pool over another rule's footprint, a site at rest or a mark in its
    // tell; then the rest of its own site from its live window's end (l.523).
    if (!siteFree(state, pool)) continue;
    if (!hasRoom(host, null, [{ shape: pool, from: liveAt, to: endAt }])) continue;
    const ring = addHazard(state, {
      ownerId: held.ownerId, owner: 'enemies', attack: held.attack, class: held.class, phase: 'tell',
      shape: pool,
      liveAt, endAt, once: true, raw: held.raw ?? 0,
      // The word of lingering ground (the lead's rulings of Dec 5, 2026, 7:12 and 7:14 AM MT, "the maker
      // of the hazard writes the word"; the contract's DANGER_MARK_KINDS, 'patch'): the pool's own disc,
      // from the tick it is warned. No Hazard.group: it is its cast alone.
      mark: { kind: 'patch', shape: { ...pool }, from: state.clock.tick },
      // "Clipped against solid terrain" (l.266): the contract's key on a circle; its middle is where the
      // glob stopped, clear of the wall that stopped it by the glob's own half width (openLen).
      // PICK (ENEMIES-behaviours.md l.266 says "solid terrain" and names no class of a solid): the solids
      // the contract's key is cut by, a map's wall and a gate as the wall (clip.ts, clipWalls), as the
      // Sapper's blast. To undo: this one line, and another word of Hazard.clip when the contract holds one.
      clip: 'walls',
      own: { hand: POOL, rule: DEPOSIT, stays: true },
    });
    restSite(state, ctx, { id: held.ownerId }, DEPOSIT, undefined, pool, endAt, ring.id);
  }
}

/**
 * The warning's clearing (ENEMIES-bosses.md l.72, "Enemy shots and harmful ground marks still on screen
 * vanish, and marks not yet released are dropped"; ENEMIES-behaviours.md l.269, "Shooter death does not cancel
 * a warned released glob or a warned pool. A boss boundary cancels both"): every shot of this hand, every
 * reservation and every pool is spent, in its tell or live. A glob and a pool outlive their Toad (own.stays),
 * so the body's leaving at the clearing does not take them: this does. A shot that went so was cancelled and
 * did not end: it says no word (shotsOver), and no land rule hears of it, its shooter gone with the field
 * (shotsEnded tells a living shooter's alone).
 */
export function shotsCleared(state: State): void {
  for (const h of state.hazards) {
    const hand = h.own['hand'];
    if (h.phase === 'spent' || (hand !== SHOT && hand !== RESERVE && hand !== POOL)) continue;
    h.phase = 'spent';
    if (hand === SHOT) h.own[END] = CLEARED;
  }
}

/**
 * The shots that ended on this tick (on the rider, at their reach, or with their group), before the spent
 * leave the list: each is told to the land rules of the list (Host.ended) with its tip and its bearing; of
 * a fan the centre ray alone (the first laid, whose number is its group's). A shot that went with its
 * shooter was cancelled, not ended, and is told to none.
 */
export function shotsEnded(state: State, ctx: Ctx, host: Host): void {
  for (const h of [...state.hazards]) {
    if (h.own['hand'] !== SHOT || h.phase !== 'spent' || h.own['group'] !== h.id || h.shape.kind !== 'capsule') continue;
    const by = state.enemies.find((o) => o.id === h.ownerId && !o.gone);
    if (!by) continue;
    // The bearing is the shot's own, as it was locked: a step of its flight, made a unit.
    const vx = h.own['vx'] as number;
    const vy = h.own['vy'] as number;
    const step = hypot(vx, vy);
    if (step <= 0) continue;
    host.ended?.(by, { at: { x: h.shape.x1, y: h.shape.y1 }, dir: { x: vx / step, y: vy / step }, card: isToad(ctx, by) ? ACID : headingOf(by), blocked: false });
  }
}

/**
 * A shot that was cancelled and did not end: one a rise of the rider cleared ("Every enemy shot in flight
 * and every tell or mark is cleared", the rider's rise), and one that went with its shooter.
 */
function cancelled(state: State, h: Hazard): boolean {
  if (h.own['rises'] !== state.stats.rises || h.own[END] === CLEARED) return true;
  return h.own['stays'] !== true && !state.enemies.some((o) => o.id === h.ownerId && !o.gone);
}

/**
 * The word of a shot's end (the contract's event `hazardEnded`, V2 and V7: "a hazard is over: a shot ended,
 * hit or missed"; SOUND.md l.453, E066, "A shot stops on the ground or a wall": "A bolt, javelin, glob or
 * bolt of light that missed ends at a wall or at its longest reach"). Whose step spent a shot says how it
 * ended, so the module's move notes it twice (shotsNoted): before anything of the move, a shot found spent
 * was spent by a step that is not this module's; at the move's end, one spent since was ended by the move:
 * at a wall or a standing ridge, at its reach, or with its cast.
 */
export function shotsNoted(state: State, by: 'other' | 'move'): void {
  for (const h of state.hazards) if (h.own['hand'] === SHOT && h.phase === 'spent' && h.own[END] === undefined) h.own[END] = by;
}

/**
 * The word itself, at the clean-up, before the spent leave the list: each ray says its own end, once, in
 * its shooter's name (a glob that outlived its Toad in the dead Toad's). A shot the move ended at a wall or
 * at its reach missed (E066). A shot a step that is not this module's spent, in the tick after the move
 * (the rider's takeHits) or before it, landed on him: a hit.
 * PICK (the contract's `hazardEnded` names every hazard of the enemies; src/sound/signals.ts l.288 keys a
 * miss by the body alone, and SOUND.md l.453 names the shots alone): the shots of this hand say it and no
 * other hazard does, so that a Toad's pool that ends sounds no shot stopping.
 * PICK (ENEMIES-behaviours.md l.257, "The fan deals one Hit maximum to the rider, not one per ray", names no
 * word for the rays that go with the one that landed): each says a hit, the cast's, and none sounds a
 * shot stopping on the ground.
 * PICK (ENEMIES-lords.md l.26, "Clear existing hostile shots and damaging ground", names no word for a glob
 * the lord's entrance cleared after its Toad was gone): it reads as a step that is not this module's, and
 * so as a hit.
 */
export function shotsOver(state: State, ctx: Ctx): void {
  for (const h of state.hazards) {
    if (h.own['hand'] !== SHOT || h.phase !== 'spent' || cancelled(state, h)) continue;
    ctx.emit({ type: 'hazardEnded', attack: h.attack, hit: h.own[END] !== 'move', id: h.ownerId, body: h.own['by'] as DataId });
  }
}

export const skirmisher: Hand = {
  // O297 (Hand.walks): the retreat and the strafe (l.238) are the body's walk between two shots; its boss's
  // pause and sending take them.
  walks: true,

  // The body stays planted for the tell of its close strike or its shot (ENEMIES-behaviours.md l.36), and
  // for the strike after it (the manager's BUILD-34, point 2: "a push moves no regular through the tell and
  // the strike of the moves l.36 names, the close strikes and the shots whose wind-up is the warning"; the
  // keeper's row O708: the hand said the tell alone, and a push moved a Single Bolt's or an Acid Glob's body
  // in its strike).
  planted: (e: Enemy): boolean => keysOf(e).st === 'tell' || keysOf(e).st === 'strike',

  // The card under way, for the module's copy into Enemy.act (contract 3, E15).
  card: (ctx: Ctx, e: Enemy): string => isToad(ctx, e) ? ACID : headingOf(e),

  plays(e: Enemy): boolean {
    return e.role === ROLE && tierOf(e) !== null;
  },

  // A shot is laid at its release and never in its tell (the Bolt line of a body that is no regular is a
  // hazard that never hurts, startTell): a ray an entry, each the whole ground its shot crosses from the
  // release to the end of its travel, as far as a wall or a standing ridge would let it fly now.
  // PICK (the lead's working pick of Dec 7, 2026, 7:25 PM MT; ENEMIES-behaviours.md l.39, "check existing
  // and new damage shapes ... with hazard start/end times", says nothing of a shape that flies): the whole
  // ground of the flight for the whole of its time, the one reading shotLaid gives this hand's own Keep a
  // way out; the piece the release lays is the first step of it and flies on. To undo: the first step's
  // piece, as `release` lays it.
  told(state: State, ctx: Ctx, e: Enemy) {
    const k = keysOf(e);
    if (k.st !== 'tell') return [];
    const heading = headingOf(e);
    const stops = shotStops(state);
    const ticks = ctx.ticks(num(heading, 'shotTravel_s'));
    return rayBearings(heading, { x: k.dx, y: k.dy }).map((dir) => ({ shape: rayShape(stops, e, heading, dir), ticks }));
  },

  /** The shots in flight: each a capsule from where it was to where it is (the swept test). */
  tick(state: State, ctx: Ctx, host: Host): void {
    // A shot that a wall or a standing ridge ended on the tick before (l.246, "stopped at first wall"): it
    // stood live for that tick, where its last step could still land; it is spent now, alone ("clipped
    // individually at walls", l.257), and the rays that flew with it count one ray fewer. One that landed
    // on the rider in that last step is live no more and is not seen here: its fan goes with it, below.
    for (const h of state.hazards) {
      if (h.own['hand'] !== SHOT || h.phase !== 'live' || h.own[STOPPED] !== true) continue;
      h.phase = 'spent';
      for (const o of state.hazards) {
        if (o !== h && o.own['hand'] === SHOT && o.phase === 'live' && o.own['group'] === h.own['group']) o.own['rays'] = (o.own['rays'] as number) - 1;
      }
    }
    const left = new Map<number, number>();
    let stops: Solid[] | null = null;
    for (const h of state.hazards) {
      if (h.own['hand'] !== SHOT || h.phase !== 'live') continue;
      const group = h.own['group'] as number;
      left.set(group, (left.get(group) ?? 0) + 1);
    }
    for (const h of state.hazards) {
      if (h.own['hand'] !== SHOT || h.phase !== 'live' || h.shape.kind !== 'capsule') continue;
      // "The fan deals one Hit maximum to the rider, not one per ray" (l.257): a ray that landed is gone from
      // the list, and the rays that flew with it go with it.
      if ((left.get(h.own['group'] as number) ?? 0) < (h.own['rays'] as number)) {
        h.phase = 'spent';
        h.own[END] = 'cast';
        continue;
      }
      const { x0, y0, x1, y1, r } = h.shape;
      const vx = h.own['vx'] as number;
      const vy = h.own['vy'] as number;
      // The share of this tick's step that is open: the whole of it, or as far as the first wall or ridge
      // that stands on this tick (one raised after the lock as well: the shot is made shorter, l.564).
      stops ??= shotStops(state);
      const hit = stops.length > 0 ? firstHit(stops, x1, y1, x1 + vx, y1 + vy, r) : null;
      const share = hit ? hit.t : 1;
      if (hit) h.own[STOPPED] = true;
      h.shape = { kind: 'capsule', x0: x1, y0: y1, x1: x1 + vx * share, y1: y1 + vy * share, r };
      h.prev = { x: x1, y: y1 };
      // T49, T51 (Hazard.flown): the way from the mouth to the first end of the piece laid on this tick, so
      // the piece of the tick before is added now. The mouth is never moved.
      h.flown = (h.flown ?? 0) + hypot(x1 - x0, y1 - y0);
    }
    poolsFollow(state, ctx, host);
  },

  think(state: State, ctx: Ctx, e: Enemy, host: Host) {
    const k = keysOf(e);
    const heading = headingOf(e);
    const tick = state.clock.tick;
    if (k.st === 'tell' && over(state, e)) {
      enter(state, ctx, e, 'strike', num(heading, 'strike_s'));
      release(state, ctx, e, host, heading);
      k.hz = -1;
      playOf(e).marks = [];
    } else if (k.st === 'strike' && over(state, e)) {
      enter(state, ctx, e, 'recover', num(heading, 'recovery_s'));
    } else if (k.st === 'recover' && over(state, e)) {
      k.st = 'move';
      // The cooldown runs from the recovery's end (l.254); the tougher tier's is the regular's alone (l.250).
      k.cds[0] = tick + ctx.ticks(tierOf(e) === 'regular' ? tierNum(e, heading, 'cooldown_s') : num(heading, 'cooldown_s'));
    }
    if (k.st !== 'move') {
      e.vel = { x: 0, y: 0 };
      return 'busy';
    }

    const d = dist(e.pos, state.rider.pos);
    const from = num(heading, 'rangeFrom_L');
    const to = num(heading, 'range_L');
    // "Wait for the projectile to leave play before starting its next tell" (l.247, l.258).
    // PICK (ENEMIES-behaviours.md l.269, "Reserve the original Skirmisher and warning place through the
    // last live damage if there is a pool", names no rule for the Toad's own next tell): the Toad whose
    // place its pool holds starts no tell until that pool is over, so one Toad never holds two places.
    const able = (): boolean => {
      const inPlay = state.hazards.some((h) => h.ownerId === e.id && ((h.own['hand'] === SHOT && h.phase !== 'spent') || isPool(h)));
      return !inPlay && host.mayStart(e) && tick >= (k.cds[0] ?? 0) && inProgress(state, ROLE) + heldByPools(state) < skirmisherCap(state);
    };
    // The aim, taken at the rider's ground centre from where the body stands; a land rule may have a say
    // of it (Host.aim; Geometric Formation, l.605), and null is no shot on this tick.
    const aimed = (): Vec | null => {
      const plain = bearing(e.pos, state.rider.pos, { x: k.fx, y: k.fy });
      const aim = host.aim ? host.aim(e, heading, plain) : plain;
      // "Only in `FireBand` with a visible free line" (l.242).
      return aim !== null && lineFree(state, e, heading, aim) ? aim : null;
    };
    // A land rule's start, before the body's own feet are tested (Host.ruleStart; Fae Glamour, l.593): the
    // card's "When" and the shapes it would lay, read where the body stands when the rule asks.
    const took = host.ruleStart !== undefined && able() ? host.ruleStart(e, () => {
      const at = dist(e.pos, state.rider.pos);
      const dir = at < from || at > to ? null : aimed();
      return dir ? shotLaid(state, ctx, e, heading, dir) : null;
    }) : 'none';
    if (took === 'step') {
      e.vel = { x: 0, y: 0 };
      return 'busy';
    }
    // Farther than the band: the module's pursuit at the body's gait brings it in.
    if (d > to) return 'free';
    // A rule that waits for a place (Host.ruleStart, 'wait'; Fae Glamour, a Will-o'-Wisp whose copy's point is
    // out of its card's range): "the carrier goes on approaching until the point is in range" (the lead's
    // ruling of Dec 4, 2026, 6:12 AM MT, the mapper's rows O1029 and O1099). In its band the body goes on at
    // the module's pursuit toward the rider, not at its strafe, until the rule steps or lets go; nearer than
    // the band it backs away as ever (l.238).
    if (took === 'wait' && d >= from) return 'free';
    const away = bearing(state.rider.pos, e.pos, { x: -k.fx, y: -k.fy });
    let stepLen = 0;
    let dir = away;
    if (d < from) {
      // Nearer than the band: "retreat at Run directly away" (l.238).
      stepLen = host.stride(e, 'Run');
    } else {
      // A rule that waits for a place (Host.ruleStart, 'wait'): no shot on this tick, the body moves as ever.
      const aim = took === 'none' && able() ? aimed() : null;
      if (aim !== null && takePlace(host, e, () => shotLaid(state, ctx, e, heading, aim))) {
        startTell(state, ctx, e, host, heading, aim);
        return 'busy';
      }
      // In the band with no place to shoot from: "strafe with assigned side" (l.238), at its Walk.
      stepLen = host.stride(e, 'Walk');
      dir = { x: -away.y * k.side, y: away.x * k.side };
    }
    const went = host.step(e, dir.x * stepLen, dir.y * stepLen);
    const dt = 1 / ctx.data.stepHz;
    e.vel = { x: dir.x * stepLen * went / dt, y: dir.y * stepLen * went / dt };
    faceRider(state, e);
    return 'busy';
  },

  hold(state: State, _ctx: Ctx, e: Enemy): void {
    // The module shifts the first line (ai.hz); the fan's other lines are shifted here.
    for (const id of playOf(e).marks.slice(1)) holdHazard(state, id);
  },

  leave(state: State, _ctx: Ctx, e: Enemy): void {
    // Lock and resolve: a visible missile survives a kill, not withdrawal.
    // Toad globs already persist from release. A fallen Javelineer keeps
    // only the spear: shotsEnded requires a living caster for new shards.
    const thorn = e.body === 'enemy_la2_thorn_archer' && e.form === 'regular';
    const spear = e.body === 'enemy_la5_rime_javelineer' && e.form === 'regular';
    const bolt = e.form === 'regular' && (e.body === 'enemy_la1_brigand_crossbowman' || e.body === 'enemy_la6_cinder_acolyte' ||
      e.body === 'enemy_la7_will_o_wisp' || e.body === 'enemy_la8_choir_cantor');
    if ((thorn || spear || bolt || e.body === 'enemy_la4_sun_cult_archer') && e.hp === 0) {
      for (const h of state.hazards) {
        if (h.ownerId === e.id && h.own['hand'] === SHOT && h.phase === 'live' && h.liveAt < state.clock.tick) {
          h.own['stays'] = true;
          if (thorn) h.own['snagRadius'] = e.radius;
        }
      }
    }
    spendOwn(state, e);
    // A Toad that falls in its tell loosed no glob: its reservation goes with it. A loosed glob and its pool stay (l.268).
    for (const h of state.hazards) if (h.own['hand'] === RESERVE && h.ownerId === e.id && h.own['glob'] === -1) h.phase = 'spent';
  },
};
