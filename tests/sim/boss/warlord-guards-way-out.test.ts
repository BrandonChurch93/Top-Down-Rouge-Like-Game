// NONE MAY CUT OFF THE RIDER'S WAY OUT, IN A RIDDEN GAME (game-plan/ENEMIES-bosses.md l.485, "How the guards
// behave": the guards "use their regular moves and tells" and "none may cut off the rider's way out").
//
// What the way out is, to this file (the lead's ruling of Dec 7, 2026, 10:10 AM MT, reading A): the
// regulars' own rule, game-plan/ENEMIES-behaviours.md l.39, "Keep a way out": "Check existing and new damage
// shapes plus solid bodies against reachable space", "If none exists, delay the later attack, or cancel it
// before showing any mark or wind-up", "A standstill answer counts if it remains safe and has that same open
// space to move out". The role builds nothing for it (src/sim/boss/warlord.ts gives the turn and no more):
// the guards are walked and played by their owner (src/sim/enemies/), which asks the rider's reader
// (RiderModule.wayOut, src/sim/rider/way-out.ts) where a card would begin and tells how the start went
// (RiderModule.tellWayOut). This file is the PROOF, and it has three parts.
//
//  1. THE RIDES. The real loop with every real module of the registry, the rider's two doors watched and
//     nothing answered for them: lands 1 and 3, both forms of the Warlord, both seeds of the bed, the bed's
//     kiter and the still knight. Every card a guard begins was asked of the way out on its own tick, with
//     a shape that starts at the guard, and was answered open; no start of the fight is told as begun with
//     none. The starts of the guards that were held (delayed) and how each ended (begun later, or given up:
//     cancelled) are printed with their count, a ride.
//  2. THE LAST GAP. A fixture cut from such a ride on the step a guard's card begins: the same step is
//     ridden again from a copy with a mark of the Warlord's own standing live as a ring about the knight,
//     its hole the least pocket that is a way out by itself. The guard's card would close it: the card
//     does not begin, no mark and no wind-up of it shows, and the start is told as delayed.
//  3. THE OTHER WAY ROUND (the lead's same ruling, reading C: "MEASURE it in the same rides and say it;
//     build nothing; the check is not yours"). A guard's card under way runs out into a tell of the
//     Warlord's. Where a mark of the Warlord's in its tell and a shape of a guard's that still hurts stand
//     on the field together, the rider's reader is asked once for the pair: printed, and no bar.
//
// The hand of the measure is that of tests/sim/boss/warlord-guards-turns.test.ts: the knight starts as a
// first ride starts, the wave's clock is put one tick before the fight and the fights before it are marked
// done, and his health is filled before every tick. Nothing else of the game is written but the ring of
// part 2, which the test names in its own words. No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { WARLORD_KEY, warlordOwn } from '../../../src/sim/boss/warlord';
import { addHazard, ticksOf } from '../../../src/sim/contract/index';
import type { BossFight, Ctx, Enemy, Hazard, HazardShape, LaidShape, Modules, State, WayOutOutcome } from '../../../src/sim/contract/index';
import { buildModules, createSim, resumeSim } from '../../../src/sim/index';
import { shapeGap } from '../../../src/sim/rider/geometry';
import { BED_SEEDS, EveryTickRider, data, start } from '../integration/bed';
import { fightOf } from './role-helpers';

/**
 * The time limit of a test of this file, in the machine's milliseconds: it rides the real loop with every
 * real module (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT: at least 240,000 for such a test). A named
 * number of the file's own, no number of the game.
 */
const REAL_RIDE_MS = 240_000;
vi.setConfig({ testTimeout: REAL_RIDE_MS });

/** The lands whose Warlord is ridden: places of the plan, no number of the game. */
const LANDS = [1, 3];

/** The arithmetic's own width: how near a shape's start lies to the body that laid it. No number of the game. */
const HAIR = 1e-9;

/** True for a body whose card is under way (Enemy.act, E15: absent = 'move'). */
const attacks = (e: Enemy) => e.act !== undefined && e.act.state !== 'move';

/** True for a body whose card began on this tick. */
const began = (e: Enemy, tick: number) => e.act !== undefined && e.act.state === 'tell' && e.act.since === tick;

/**
 * True for a body whose start is held for want of a way out, by its owner's own word (src/sim/enemies/
 * index.ts, the bag's `way`: "a start of the body's is held for want of one"; the sum of them is that
 * file's wayHeld). Read and never written.
 */
const held = (e: Enemy) => (e.ai as { way?: number }).way !== undefined;

/** True for a hazard that hurts and has not ended: a damage shape of the way out (l.39). */
const hurtsAt = (h: Hazard, tick: number) => h.effect === undefined && h.phase !== 'spent' && h.endAt > tick;

/** The Warlord's living guards, by its own bag. */
function guardsOf(state: State, fight: BossFight): Enemy[] {
  const out: Enemy[] = [];
  for (const g of warlordOwn(fight).guards) {
    const e = state.enemies.find((x) => x.id === g.id && !x.gone && x.hp > 0);
    if (e !== undefined) out.push(e);
  }
  return out;
}

/** The fight of this file's Warlord under way in the state, or null. */
function fightIn(state: State, who: number): BossFight | null {
  const fight = state.boss;
  return fight === null || fight.fight !== who || fight.stage !== 'fight' || fight.own[WARLORD_KEY] === undefined ? null : fight;
}

/**
 * Where a laid shape starts: the place of the body that would lay it. A fan starts at its point; a lane at
 * the middle of its back end (a box, src/sim/enemies/index.ts, cardShape and laneShape; a capsule half its
 * width behind its first middle, along its own line). Null for a shape that names no start.
 */
function startOfShape(shape: HazardShape): { x: number; y: number } | null {
  if (shape.kind === 'sector' || shape.kind === 'circle') return { x: shape.x, y: shape.y };
  if (shape.kind === 'capsule') {
    const dx = shape.x1 - shape.x0;
    const dy = shape.y1 - shape.y0;
    const d = Math.sqrt(dx * dx + dy * dy);
    return d > 0 ? { x: shape.x0 - (dx / d) * shape.r, y: shape.y0 - (dy / d) * shape.r } : { x: shape.x0, y: shape.y0 };
  }
  // A lane as its card's box (the keeper's row O778; the contract's BoxShape: (x, y) its middle, (hx, hy) the
  // half length as a vector): the middle of its back end, where the capsule's reading above gave the same
  // place. Turned by the enemies' builder on the roles' builder's yes by name (Dec 10, 2026, 3:40 PM MT).
  if (shape.kind === 'box') return { x: shape.x - shape.hx, y: shape.y - shape.hy };
  return null;
}

/** An asking of the way out, as the watch saw it. */
interface Asking {
  tick: number;
  laid: readonly LaidShape[];
  open: boolean;
  /** Where and when the reader answered, as it answered; null for none. */
  place: { x: number; y: number; at: number; still: boolean } | null;
  /** The guard at whose place the first laid shape starts, or null. */
  guard: number | null;
  /** The shapes of the Warlord's that hurt and had not ended as it was asked. */
  beside: number;
  /**
   * Asked once more at the same moment with nothing laid, where the watch is told to (`bare`) and the
   * answer was none: true where the way out stood until the asker's own shape was laid over it.
   */
  openBare: boolean | null;
}

/** A pair of part 3: a mark of the Warlord's in its tell beside a guard's shape that still hurts. */
interface Pair {
  tick: number;
  open: boolean;
  /** Asked again on a copy with the guards' shapes spent: null where the first asking was open. */
  openWithout: boolean | null;
  /** True where the knight's hurt circle lay over the guard's shape as it was asked: he stood in the card. */
  inShape: boolean;
}

/** The registry's modules with the rider's two doors and the boss's step watched; nothing is answered for them. */
interface Watch {
  modules: Modules;
  askings: Asking[];
  told: Record<WayOutOutcome, number>;
  pairs: Pair[];
  /** The Warlord's marks that locked (a hazard of the boss's new in its tell), and those beside a guard's card under way. */
  locks: number;
  locksBesideCard: number;
  /** The fight watched, and every guard it ever held; set by the ride. */
  who: number;
  ever: Set<number>;
  /** True where an asking answered none is asked once more with nothing laid (part 2). */
  bare: boolean;
}

/** The radius of the knight's hurt circle, by its name in the data. */
const HURT_R = data.number('rider_hurt_radius_L');

function watch(who: number): Watch {
  const modules = buildModules();
  const ask = modules.rider.wayOut;
  const tell = modules.rider.tellWayOut;
  if (ask === undefined || tell === undefined) throw new Error('the rider of the registry has no way out');
  const w: Watch = {
    modules, askings: [], told: { begun: 0, delayed: 0, cancelled: 0, begunWithNone: 0 }, pairs: [], locks: 0, locksBesideCard: 0, who, ever: new Set(), bare: false,
  };
  const seenPairs = new Set<string>();
  const seenLocks = new Set<number>();
  w.modules = {
    ...modules,
    rider: {
      ...modules.rider,
      wayOut(state: State, ctx: Ctx, laid: readonly LaidShape[]) {
        const way = ask(state, ctx, laid);
        const fight = fightIn(state, w.who);
        if (fight !== null) {
          const tick = state.clock.tick;
          const at = laid.length > 0 ? startOfShape(laid[0]!.shape) : null;
          const guard = at === null ? undefined : guardsOf(state, fight).find((e) => Math.abs(e.pos.x - at.x) <= HAIR && Math.abs(e.pos.y - at.y) <= HAIR);
          w.askings.push({
            tick, laid, open: way !== null, guard: guard?.id ?? null,
            place: way === null ? null : { x: way.place.x, y: way.place.y, at: way.at, still: way.still },
            beside: state.hazards.filter((h) => h.owner === 'boss' && hurtsAt(h, tick)).length,
            openBare: w.bare && way === null ? ask(state, ctx, []) !== null : null,
          });
        }
        return way;
      },
      tellWayOut(state: State, outcome: WayOutOutcome) {
        if (fightIn(state, w.who) !== null) w.told[outcome] += 1;
        tell(state, outcome);
      },
    },
    boss: {
      ...modules.boss,
      move(state: State, ctx: Ctx) {
        modules.boss.move(state, ctx);
        const fight = fightIn(state, w.who);
        if (fight === null) return;
        const tick = state.clock.tick;
        const marks = state.hazards.filter((h) => h.owner === 'boss' && h.phase === 'tell' && hurtsAt(h, tick));
        const fresh = marks.filter((h) => !seenLocks.has(h.id));
        if (fresh.length > 0) {
          w.locks += 1;
          if (guardsOf(state, fight).some(attacks)) w.locksBesideCard += 1;
          for (const h of fresh) seenLocks.add(h.id);
        }
        if (marks.length === 0) return;
        const shapes = state.hazards.filter((h) => h.owner === 'enemies' && w.ever.has(h.ownerId) && hurtsAt(h, tick));
        for (const g of shapes) {
          const key = `${marks[0]!.id}:${g.id}`;
          if (seenPairs.has(key)) continue;
          seenPairs.add(key);
          const open = ask(state, ctx, []) !== null;
          let openWithout: boolean | null = null;
          if (!open) {
            const copy = structuredClone(state);
            for (const h of copy.hazards) if (h.owner === 'enemies' && w.ever.has(h.ownerId)) h.phase = 'spent';
            openWithout = ask(copy, ctx, []) !== null;
          }
          w.pairs.push({ tick, open, openWithout, inShape: shapeGap(g.shape, state.rider.pos.x, state.rider.pos.y) <= HURT_R });
        }
      },
    },
  };
  return w;
}

/** What a ride showed of its guards' cards and the way out. */
interface Got {
  /** The ticks of the fight that were read. */
  fought: number;
  /** The cards the guards began; those asked of the way out on their own tick and answered open; the ticks of the others. */
  begun: number;
  asked: number;
  unasked: number[];
  /** The guards' cards begun on a tick their own asking was answered none: the plan's line broken. */
  begunShut: number;
  /** The cards begun while a shape of the Warlord's hurt and had not ended. */
  besideWarlord: number;
  /** The guards' starts held for want of a way out; how they ended; the steps they were held in all. */
  delayed: number;
  begunLater: number;
  givenUp: number;
  stillHeld: number;
  heldSteps: number;
  /** The askings of the fight, those answered none, and those of them that were a guard's. */
  askings: number;
  none: number;
  noneOfGuards: number;
  /** What every body of the fight told of its starts. */
  told: Record<WayOutOutcome, number>;
  /** Part 3. */
  locks: number;
  locksBesideCard: number;
  pairs: number;
  pairsShut: number;
  pairsShutByGuard: number;
  pairsShutStoodIn: number;
}

/** A ride's beginning: the sim at one tick before the fight, as the turns' file has it. */
function rideOf(land: number, strong: boolean, seed: number) {
  const where = fightOf('Warlord', strong, land);
  const row = data.level(where.level);
  const who = where.fight;
  const w = watch(who);
  const sim = createSim({ ...start, level: where.level, firstRun: false }, seed, 'computer', w.modules);
  const state = sim.state;
  state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < who);
  state.clock.wave = ticksOf(row.fights[who]!.atS) - 1;
  // The guard of the ride: half as long as the level's waves last, a length of the data.
  return { w, sim, state, who, cap: ticksOf(row.lengthS) / 2, rider: new EveryTickRider(seed) };
}

/** A ridden fight of a land's Warlord through half the level's length of fight, or to its death. */
function wayOf(land: number, strong: boolean, seed: number, still: boolean): Got {
  const { w, sim, state, who, cap, rider } = rideOf(land, strong, seed);
  const got: Got = {
    fought: 0, begun: 0, asked: 0, unasked: [], begunShut: 0, besideWarlord: 0, delayed: 0, begunLater: 0, givenUp: 0, stillHeld: 0, heldSteps: 0,
    askings: 0, none: 0, noneOfGuards: 0, told: w.told, locks: 0, locksBesideCard: 0, pairs: 0, pairsShut: 0, pairsShutByGuard: 0, pairsShutStoodIn: 0,
  };
  let heldBefore = new Set<number>();
  // The steps of the gate (a reward's pause is a step and no tick), as the bed has it.
  for (let steps = 0; state.run.end === null && got.fought < cap && steps < 4 * cap; steps++) {
    state.rider.hp = state.rider.maxHp;
    const tick = state.clock.tick;
    const first = w.askings.length;
    const inputs = still && state.run.overlay === null ? [] : rider.inputs(state);
    const events = sim.step(inputs).events;
    if (events.some((e) => e.type === 'bossKilled' && e.fight === who)) break;
    const fight = fightIn(state, who);
    if (fight === null || state.clock.tick === tick) continue;
    const now = state.clock.tick;
    got.fought += 1;
    const guards = guardsOf(state, fight);
    for (const e of guards) w.ever.add(e.id);
    const asked = w.askings.slice(first);
    for (const e of guards) {
      if (!began(e, now)) continue;
      got.begun += 1;
      const mine = asked.filter((a) => a.guard === e.id && a.tick === now);
      if (mine.some((a) => a.open)) got.asked += 1;
      else got.unasked.push(now);
      if (mine.length > 0 && mine.every((a) => !a.open)) got.begunShut += 1;
      if (mine.some((a) => a.open && a.beside > 0)) got.besideWarlord += 1;
    }
    // The starts held: a guard newly held is delayed; one held no more began its card or gave the start up.
    const heldNow = new Set<number>(guards.filter(held).map((e) => e.id));
    for (const id of heldNow) if (!heldBefore.has(id)) got.delayed += 1;
    for (const id of heldBefore) {
      if (heldNow.has(id)) continue;
      const e = guards.find((x) => x.id === id);
      if (e !== undefined && began(e, now)) got.begunLater += 1;
      else got.givenUp += 1;
    }
    got.heldSteps += heldNow.size;
    heldBefore = heldNow;
  }
  got.stillHeld = heldBefore.size;
  got.askings = w.askings.length;
  got.none = w.askings.filter((a) => !a.open).length;
  got.noneOfGuards = w.askings.filter((a) => !a.open && a.guard !== null).length;
  got.locks = w.locks;
  got.locksBesideCard = w.locksBesideCard;
  got.pairs = w.pairs.length;
  got.pairsShut = w.pairs.filter((p) => !p.open).length;
  got.pairsShutByGuard = w.pairs.filter((p) => !p.open && p.openWithout === true).length;
  got.pairsShutStoodIn = w.pairs.filter((p) => !p.open && p.openWithout === true && p.inShape).length;
  return got;
}

const RIDES = LANDS.flatMap((land) => [false, true].flatMap((strong) => BED_SEEDS.flatMap((seed) => [false, true].map((still) => ({
  land, strong, seed, still, name: `land ${land}, ${strong ? 'the stronger form' : 'the plain form'}, seed ${seed}, the knight who ${still ? 'stands still' : 'rides'}`,
})))));

describe('no guard\'s attack cuts off the rider\'s way out, in a ridden game (ENEMIES-bosses.md l.485; ENEMIES-behaviours.md l.39)', () => {
  for (const r of RIDES) {
    it(`${r.name}: every card a guard begins was asked of the way out on its own tick and answered open, and no start of the fight is told as begun with none`, () => {
      const got = wayOf(r.land, r.strong, r.seed, r.still);
      console.log(`THE GUARDS AND THE WAY OUT, ${r.name}: ${got.fought} ticks of fight; the guards began ${got.begun} cards, ${got.asked} of them asked and answered open (${got.besideWarlord} beside a shape of the Warlord's that still hurt), ${got.unasked.length} not; their starts held for want of a way out (delayed) ${got.delayed}, begun later ${got.begunLater}, given up (cancelled) ${got.givenUp}, held at the ride's end ${got.stillHeld}, ${got.heldSteps} steps held in all; the fight's askings ${got.askings}, answered none ${got.none} (${got.noneOfGuards} of a guard's); told by every body of the fight: begun ${got.told.begun}, delayed ${got.told.delayed}, cancelled ${got.told.cancelled}, begun with none ${got.told.begunWithNone}. THE OTHER WAY ROUND (a measure, no bar): the Warlord's marks locked ${got.locks} times, ${got.locksBesideCard} beside a guard's card under way; a mark of its in the tell stood beside a guard's shape that still hurt in ${got.pairs} pairs, the rider's reader answered none for ${got.pairsShut} of them, ${got.pairsShutByGuard} of those open with the guards' shapes taken away, in ${got.pairsShutStoodIn} of which his hurt circle lay over the guard's shape as it was asked`);
      // The ride is a ride of guards' cards.
      expect(got.begun).toBeGreaterThan(0);
      // The plan's line: every card of a guard's asked the way, and was answered open.
      expect(got.unasked, `the ticks of the cards begun with no open answer`).toEqual([]);
      expect(got.asked).toBe(got.begun);
      expect(got.begunShut).toBe(0);
      // No body of the fight, a guard or another, began with none.
      expect(got.told.begunWithNone).toBe(0);
      // The held starts are all accounted for: each began later, was given up, or is held still.
      expect(got.begunLater + got.givenUp + got.stillHeld).toBe(got.delayed);
    }, REAL_RIDE_MS);
  }
});

/**
 * The fixture of the last gap. A ride of the stronger form with the still knight (the form that lays a mark
 * that hurts beside its guards: the lines of its muster), ridden until a mark of the Warlord's has been
 * seen and a guard's card begins on a step. That step is ridden again from two copies of the state as it
 * stood before it:
 *  - the plain copy, untouched: the guard's card begins, as in the ride;
 *  - the ringed copy: a mark of the Warlord's own stands live as a ring about the knight from that tick to
 *    the tick the guard's card would end. It is the mark the ride saw, word for word (its attack, its class
 *    and its damage), but for its shape and its times: a ring whose hole is a pocket about the knight's
 *    pivot one ClearancePad wider than the half of an EscapeGap, the least distance the middle of a clear
 *    disk keeps from a damage shape (ENEMIES-behaviours.md l.39), and whose outer rim lies beyond the
 *    fight's ring. So the pocket is a way out by itself, the last one, and a shape laid into it closes it.
 * The cut is taken on the first such step at which the guard asked in the ringed copy, was answered none,
 * and the way out stood with nothing laid (the watch asks it at the same moment): that is the fixture's own
 * ground. What the guard's owner then does is the bar; and a reader that did not count the Warlord's mark,
 * or an owner that did not ask, would find no such step in the whole ride.
 */
interface LastGap {
  found: boolean;
  /** The tick of the cut, the guard's behaviour, and the attack of the mark that was copied. */
  tick: number;
  kind: string;
  mark: string;
  /** The plain copy: the guard's card began, asked and answered open. */
  plainBegan: boolean;
  plainOpen: boolean;
  /** The ringed copy, on the step of the cut: the guard's asking, and what its owner did. */
  ringedAnswer: boolean | null;
  ringedBare: boolean | null;
  ringedBegan: boolean;
  ringedActs: boolean;
  ringedShapes: number;
  ringedHeld: boolean;
  ringedTold: Record<WayOutOutcome, number>;
  /** The ringed copy ridden on while the ring stood: the guards' cards begun, those with no open answer, the guards' askings answered none. */
  whileBegun: number;
  whileUnasked: number;
  whileNone: number;
  /**
   * Of those cards, the ones whose answer was a disk in the ring's own band while the ring still stood
   * (nearer to the ring's shape than a disk's half, at the answer's own tick); and for each card what
   * the reader was asked and what it answered, to be read.
   */
  whileInBand: number;
  whileLeft: string[];
  /** And after the ring ended: the ticks until a guard's card began again, or null. */
  after: number | null;
}

function lastGap(land: number, seed: number): LastGap {
  const { w, sim, state, who, cap } = rideOf(land, true, seed);
  const got: LastGap = {
    found: false, tick: 0, kind: '', mark: '', plainBegan: false, plainOpen: false, ringedAnswer: null, ringedBare: null, ringedBegan: false, ringedActs: false,
    ringedShapes: 0, ringedHeld: false, ringedTold: { begun: 0, delayed: 0, cancelled: 0, begunWithNone: 0 }, whileBegun: 0, whileUnasked: 0, whileNone: 0, whileInBand: 0, whileLeft: [], after: null,
  };
  const half = data.number('EscapeGap') / 2;
  const pocket = half + data.number('ClearancePad');
  let seen: Hazard | null = null;
  let fought = 0;
  for (let steps = 0; state.run.end === null && fought < cap && steps < 4 * cap; steps++) {
    state.rider.hp = state.rider.maxHp;
    const tick = state.clock.tick;
    const before = seen === null ? null : structuredClone(state);
    const first = w.askings.length;
    // The still knight: no input but his answers to a hand or a chest.
    const inputs = state.run.overlay === null ? [] : new EveryTickRider(seed).inputs(state);
    sim.step(inputs);
    const fight = fightIn(state, who);
    if (fight === null || state.clock.tick === tick) continue;
    const now = state.clock.tick;
    fought += 1;
    for (const e of guardsOf(state, fight)) w.ever.add(e.id);
    const guard = guardsOf(state, fight).find((e) => began(e, now));
    if (before !== null && guard !== undefined) {
      const asking = w.askings.slice(first).find((a) => a.guard === guard.id && a.tick === now && a.open);
      const was = fightIn(before, who);
      if (asking !== undefined && was !== null) {
        // The plain copy.
        const plain = structuredClone(before);
        const wp = watch(who);
        resumeSim(plain, wp.modules).step(inputs);
        const pg = plain.enemies.find((e) => e.id === guard.id);
        // The ringed copy.
        const ringed = structuredClone(before);
        const at = ringed.rider.pos;
        const shape = { kind: 'ring' as const, x: at.x, y: at.y, rInner: pocket, rOuter: pocket + was.ring!.r + was.ring!.r };
        const ring = addHazard(ringed, {
          ownerId: was.enemyId, owner: 'boss', attack: seen!.attack, class: seen!.class, phase: 'live', shape,
          liveAt: ringed.clock.tick, endAt: asking.laid[0]!.to, once: false, own: {},
          ...(seen!.raw === undefined ? {} : { raw: seen!.raw }),
          mark: { kind: 'ring', shape, from: ringed.clock.tick },
        });
        const wr = watch(who);
        wr.bare = true;
        for (const id of w.ever) wr.ever.add(id);
        const shapesBefore = new Set(ringed.hazards.map((h) => h.id));
        const twin = resumeSim(ringed, wr.modules);
        twin.step(inputs);
        const mine = wr.askings.find((a) => a.guard === guard.id && a.tick === now);
        // The fixture's own ground: the guard asked, its shape left no way, and the pocket was a way out
        // with nothing laid. (A card whose shape leaves the pocket a way is no card of this fixture.)
        if (mine !== undefined && !mine.open && mine.openBare === true) {
          const rg = ringed.enemies.find((e) => e.id === guard.id);
          got.found = true;
          got.tick = now;
          got.kind = warlordOwn(was).guards.find((g) => g.id === guard.id)?.kind ?? '';
          got.mark = seen!.attack;
          got.plainBegan = pg !== undefined && began(pg, now);
          got.plainOpen = wp.askings.some((a) => a.guard === guard.id && a.tick === now && a.open);
          got.ringedAnswer = mine.open;
          got.ringedBare = mine.openBare;
          got.ringedBegan = rg !== undefined && began(rg, now);
          got.ringedActs = rg !== undefined && attacks(rg);
          got.ringedShapes = ringed.hazards.filter((h) => !shapesBefore.has(h.id) && h.ownerId === guard.id).length;
          got.ringedHeld = rg !== undefined && held(rg);
          got.ringedTold = { ...wr.told };
          // Ridden on while the ring stands, and after it until a guard's card begins again.
          for (let more = 0; ringed.run.end === null && more < cap; more++) {
            ringed.rider.hp = ringed.rider.maxHp;
            const t = ringed.clock.tick;
            const from = wr.askings.length;
            twin.step(ringed.run.overlay === null ? [] : new EveryTickRider(seed).inputs(ringed));
            const f = fightIn(ringed, who);
            if (f === null) break;
            if (ringed.clock.tick === t) continue;
            const then = ringed.clock.tick;
            const stands = then < ring.endAt;
            const asked = wr.askings.slice(from);
            let again = false;
            for (const e of guardsOf(ringed, f)) {
              if (!began(e, then)) continue;
              again = true;
              if (!stands) continue;
              got.whileBegun += 1;
              const answer = asked.find((a) => a.guard === e.id && a.tick === then && a.open);
              if (answer === undefined || answer.place === null) {
                got.whileUnasked += 1;
                got.whileLeft.push(`the ring ${ring.endAt - then} ticks from its end, no open answer`);
                continue;
              }
              const way = answer.place;
              const first = answer.laid[0]!;
              const far = Math.min(...answer.laid.map((l) => shapeGap(l.shape, ringed.rider.pos.x, ringed.rider.pos.y)));
              const room = shapeGap(shape, way.x, way.y);
              if (way.at < ring.endAt && room < half - HAIR) got.whileInBand += 1;
              got.whileLeft.push(`the ring ${ring.endAt - then} ticks from its end, the card's shape to hurt from ${first.from - then} to ${first.to - then} ticks on and ${far.toFixed(2)} L from his pivot, the answer a disk ${way.at - then} ticks on (${way.at < ring.endAt ? 'the ring still standing' : 'the ring ended'}, ${way.still ? 'where he stands' : 'ridden to'}) with its middle ${room.toFixed(2)} L from the ring's shape`);
            }
            if (stands) got.whileNone += asked.filter((a) => a.guard !== null && !a.open).length;
            else if (again) {
              got.after = then - ring.endAt;
              break;
            }
          }
          return got;
        }
      }
    }
    // A mark of the Warlord's own that hurts, as the ride shows it: the first one seen is the one copied.
    if (seen === null) seen = state.hazards.find((h) => h.owner === 'boss' && h.ownerId === fight.enemyId && hurtsAt(h, now)) ?? null;
  }
  return got;
}

describe('the last gap beside a live mark of the Warlord\'s: a guard\'s card that would close it is delayed (ENEMIES-bosses.md l.485; ENEMIES-behaviours.md l.39)', () => {
  for (const land of LANDS) {
    for (const seed of BED_SEEDS) {
      it(`land ${land}, the stronger form, seed ${seed}, the still knight: with a mark of the Warlord's standing live as a ring about the knight, its hole the last way out, the guard whose card began on that step begins none, lays no shape and shows no wind-up, and its start is told as delayed`, () => {
        const got = lastGap(land, seed);
        console.log(`THE LAST GAP, land ${land}, the stronger form, seed ${seed}: cut on tick ${got.tick}, the guard a ${got.kind}, the mark copied the Warlord's ${got.mark}; the plain copy: its card began ${got.plainBegan}, asked and answered open ${got.plainOpen}; the ringed copy: its asking answered ${got.ringedAnswer === null ? 'not asked' : got.ringedAnswer ? 'open' : 'none'} (with nothing laid ${got.ringedBare ? 'open' : 'none'}), its card began ${got.ringedBegan}, under way ${got.ringedActs}, shapes of its laid ${got.ringedShapes}, its start held ${got.ringedHeld}, told on the step: begun ${got.ringedTold.begun}, delayed ${got.ringedTold.delayed}, cancelled ${got.ringedTold.cancelled}, begun with none ${got.ringedTold.begunWithNone}; while the ring stood on: ${got.whileBegun} cards of guards begun (${got.whileUnasked} with no open answer, ${got.whileInBand} answered with a disk in the ring's band while it stood; each: ${got.whileLeft.join('; ') || 'none'}), ${got.whileNone} askings of guards answered none; after the ring ended a guard's card began again ${got.after === null ? 'never' : `${got.after} ticks later`}`);
        // The fixture stands: a cut was found, and the plain copy is the ride.
        expect(got.found).toBe(true);
        expect(got.plainBegan).toBe(true);
        expect(got.plainOpen).toBe(true);
        // The way out stood with nothing laid, and the guard's own shape closed it.
        expect(got.ringedBare).toBe(true);
        expect(got.ringedAnswer).toBe(false);
        // "delay the later attack, or cancel it before showing any mark or wind-up" (l.39).
        expect(got.ringedBegan).toBe(false);
        expect(got.ringedActs).toBe(false);
        expect(got.ringedShapes).toBe(0);
        expect(got.ringedHeld).toBe(true);
        expect(got.ringedTold.delayed).toBeGreaterThan(0);
        expect(got.ringedTold.begunWithNone).toBe(0);
        // While the ring stands no guard's card begins without an open answer, and no answer it begins on
        // is a disk in the ring's own band while the ring stands (the reader counts a shape "not ended as
        // he comes", src/sim/rider/way-out.ts: a way may be the pocket again once the card's shape has
        // ended, or a ride out once the ring has); after it the guards attack again.
        expect(got.whileUnasked).toBe(0);
        expect(got.whileInBand).toBe(0);
        expect(got.after).not.toBeNull();
      }, REAL_RIDE_MS);
    }
  }
});
