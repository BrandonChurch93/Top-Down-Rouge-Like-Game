// THE LOOSE DRUM'S "CAN DO", ON THE REAL LOOP (the keeper's row O476, its first half: "no run of the Loose
// Drum with the real field and the real rider"). The signature of the Gold-Seam Titan, the Breaker of
// Dawnreach Terrace (src/sim/boss/breaker-la8.ts; game-plan/boss-cards/LA8-dawnreach-terrace.md l.55 to
// l.60). Its card's payoff (l.58): "after a Smash, ride round so the drum lies between you and the Titan on
// the drum's roll line. The Titan walks at you along that line; push the drum into it and punish the
// stagger"; (l.57) "If it hits the Titan, the statue is knocked off balance for `titan.drum_stagger_open_s`
// = 1.8 s, open (`open_bonus_boss`)".
//
// tests/sim/boss/breaker-la8.test.ts holds every sentence of the card on the boss's fixture (the contract's
// stub of the field), and tests/sim/boss/barrier-id-real-field.test.ts holds on the real loop that a drum
// is raised, pushed and rolls. NOT HELD before this file: that a knight who does what the card says gets the
// stagger on the real loop, where the Titan chooses its own attacks and the field lays the real barrier.
//
// THE RIDE: a Titan's fight on every real module (buildModules), the clock set to the fight's second as
// barrier-id-real-field.test.ts sets it. The knight is steered by this file (the bed's kiter answers the
// screens alone) and KEPT ALIVE (his health is written full on every step): what is measured is whether the
// card's play can be done; every hit he took is counted, and on the held rides there may be none.
// HIS WAY, the card's words and no more:
//  - with no drum on the floor he keeps within the Overhead Smash's range of the Titan (ENEMIES-bosses.md
//    l.253 "Overhead Smash (if the rider is within 3.5 L; otherwise a second Charge)"), so that a Smash is
//    told at all; `onAxis`: he keeps to the compass point of the Titan he is nearest, so that the Titan's
//    line lies on a compass axis and the drum's roll axis runs back through the Titan (l.56 "its long axis
//    on the compass axis nearest to across the Titan's line");
//  - with no drum lying and no Smash over him he rides out of a mark of the Titan's he stands in by the
//    shortest of sixteen ways, and waits clear of it until it is spent (ENEMIES-bosses.md l.264 "ride out of
//    the lane sideways"). A lane is read as its card's rectangle, which its mark carries (lane.ts);
//  - in a Smash he rides out of its Landing ring sideways;
//  - with a drum lying he rides round its end to the far side from the Titan, onto its roll line, and rides
//    into its side once the Titan stands on that line; he never rides into its side from the Titan's side.
//
// HELD, on every Titan's fight of the data and both seeds of the bed, for the knight who keeps to a compass
// point: the ride ends by the drums asked; every drum laid is pushed, breaks on the Titan and staggers it;
// the Titan stands open in the stagger's pose for `titan.drum_stagger_open_s` a drum; and the knight is hit
// by nothing. PRINTED, read and not held (`READING ...`): the same figures of every ride, and those of the
// knight who keeps straight before the Titan off the compass (his drum's roll line need not run through the
// Titan: he gets fewer staggers and is hit; a reading of this file's simple knight, no clause of the card).
// Held of him too: every drum that broke on the Titan staggered it, for the stagger's time.
//
// No number of the game is typed: the range, the stagger's seconds and the knight's body are read by name.
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { looseDrumOwn } from '../../../src/sim/boss/breaker-la8';
import { laneAway, laneOfMark } from '../../../src/sim/boss/lane';
import type { LooseDrumOwn } from '../../../src/sim/boss/breaker-la8';
import { STEER_GRID, ticksOf } from '../../../src/sim/contract/index';
import type { Barrier, Enemy, InputBody, LevelId, State, Vec } from '../../../src/sim/contract/index';
import { buildModules, createSim } from '../../../src/sim/index';
import { BED_SEEDS, EveryTickRider, data, start } from '../integration/bed';
import { inside } from './helpers';

/** The limit of a test that rides the real loop (the lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 240,000 for a test that rides the real loop"). */
const RIDE_MS = 240_000;
vi.setConfig({ testTimeout: RIDE_MS });

/** The land of the Titan (LA8-dawnreach-terrace.md), read off the plan's file name; the kit's card of the Overhead Smash (ENEMIES-bosses.md l.267, "Card B2"); the pose of the stagger (breaker-la8.ts): names. */
const LAND = 8;
const SMASH_CARD = 'B2';
const STAGGER_POSE = 'drumStagger';
/** Where the knight keeps, as a share of the Smash's range from the Titan's middle: a limit of the test. */
const KEEP_SHARE = 0.6;
/** How many drums a ride asks before it ends: a limit of the test. */
const DRUMS_ASKED = 6;
/** The compass's four ways on the ground. Geometry. */
const COMPASS: readonly Vec[] = [{ x: 1, y: 0 }, { x: 0, y: 1 }, { x: -1, y: 0 }, { x: 0, y: -1 }];
/** The ways round the knight a place is tried in: sixteen, evenly. A limit of the test. */
const WAYS = 16;
const ROUND: readonly Vec[] = Array.from({ length: WAYS }, (_, n) => ({ x: Math.cos((n * 2 * Math.PI) / WAYS), y: Math.sin((n * 2 * Math.PI) / WAYS) }));
/** How far a way out of a mark is looked for, in lengths of the knight's body: a limit of the test. */
const REACH = 60;

interface Where { level: LevelId; fight: number; stronger: boolean }

/** The Titan's fights, in the data's order. */
const TITANS: Where[] = levels.find((l) => l.number === LAND)!.levels.flatMap((lv) =>
  lv.fights.flatMap((x, fight) => (x.role === 'Breaker' ? [{ level: `LA${LAND}.${lv.level}` as LevelId, fight, stronger: x.strongerForm }] : [])));

/** The steering of a way, on the grid the riders steer on; a way of no length stands still. */
function steerTo(x: number, y: number): InputBody[] {
  const len = Math.hypot(x, y);
  if (!(len > 0)) return [{ type: 'steer', x: 0, y: 0 }];
  return [{ type: 'steer', x: Math.round((x / len) * STEER_GRID), y: Math.round((y / len) * STEER_GRID) }];
}
const STAND = steerTo(0, 0);

interface Reading {
  where: Where;
  seed: number;
  onAxis: boolean;
  /** The steps of the fight ridden, and how the ride ended. */
  steps: number;
  ended: string;
  /** The Smashes told. */
  smashes: number;
  /** Every tell of the fight, by the kit card of its mark. */
  told: Map<string, number>;
  /** The drums laid, those pushed, and what each drum that broke broke on. */
  laid: number;
  pushed: number;
  broke: Map<string, number>;
  /** The times the Titan began the stagger's pose, and the ticks it stood open in it. */
  staggers: number;
  openTicks: number;
  /** The ticks from a drum's laying to its push, for the drums that broke on the Titan. */
  toPush: number[];
  /** The steps he rode out of a mark he stood in. */
  dodged: number;
  /** The hits the knight took in the fight, by the kit card of the mark that hit him. */
  hits: Map<string, number>;
}

/**
 * The knight's way for the next step, as a way of length one; null: he stands. The card's words (the head of
 * the file).
 */
function wayOf(
  state: State, titan: Enemy, own: LooseDrumOwn, drum: Barrier | undefined, laidAt: Map<number, number>,
  range: number, body: number, onAxis: boolean, pushes: (ticksSinceLaid: number) => void,
): Vec | null {
  const p = state.rider.pos;
  const unit = (x: number, y: number): Vec | null => {
    const len = Math.hypot(x, y);
    return len > 0 ? { x: x / len, y: y / len } : null;
  };
  if (drum !== undefined && drum.shape.kind === 'capsule') {
    const shape = drum.shape;
    const half = Math.hypot(shape.hx, shape.hy);
    const long = { x: shape.hx / half, y: shape.hy / half };
    const roll = { x: -long.y, y: long.x };
    // The far side from the Titan, along the roll axis.
    const side = (titan.pos.x - shape.x) * roll.x + (titan.pos.y - shape.y) * roll.y > 0 ? -1 : 1;
    const along = ((p.x - shape.x) * roll.x + (p.y - shape.y) * roll.y) * side;
    const across = (p.x - shape.x) * long.x + (p.y - shape.y) * long.y;
    const titanAcross = (titan.pos.x - shape.x) * long.x + (titan.pos.y - shape.y) * long.y;
    if (along >= shape.r + body) {
      if (Math.abs(across) > body / 2) {
        const off = shape.r + body + body + body;
        return unit(shape.x + roll.x * side * off - p.x, shape.y + roll.y * side * off - p.y);
      }
      // On its roll line, behind it: into its side once the Titan stands on the line.
      if (Math.abs(titanAcross) > titan.radius) return null;
      pushes(state.clock.tick - (laidAt.get(drum.id) ?? state.clock.tick));
      return { x: -roll.x * side, y: -roll.y * side };
    }
    // Round its end: sideways along it until clear of its end, then past it.
    const past = half + shape.r + body + body;
    const way = across >= 0 ? 1 : -1;
    return Math.abs(across) < past ? { x: long.x * way, y: long.y * way } : { x: roll.x * side, y: roll.y * side };
  }
  if (own.armed) {
    // Out of the Smash's Landing ring, sideways of the Titan's line.
    const perp = { x: -Math.sin(own.line), y: Math.cos(own.line) };
    const vx = p.x - own.x;
    const vy = p.y - own.y;
    const way = vx * perp.x + vy * perp.y >= 0 ? 1 : -1;
    return Math.hypot(vx, vy) < own.r + body + body ? { x: perp.x * way, y: perp.y * way } : null;
  }
  // Near the Titan, inside the Smash's range.
  const dx = p.x - titan.pos.x;
  const dy = p.y - titan.pos.y;
  let u = unit(dx, dy) ?? COMPASS[0]!;
  if (onAxis) u = COMPASS.reduce((a, b) => (b.x * dx + b.y * dy > a.x * dx + a.y * dy ? b : a));
  const keep = Math.max(range * KEEP_SHARE, titan.radius + body + body);
  const tx = titan.pos.x + u.x * keep - p.x;
  const ty = titan.pos.y + u.y * keep - p.y;
  return Math.hypot(tx, ty) > body / 2 ? unit(tx, ty) : null;
}

function ride(where: Where, seed: number, onAxis: boolean): Reading {
  const row = data.level(where.level);
  const sim = createSim({ ...start, level: where.level, firstRun: false }, seed, 'computer', buildModules());
  const state: State = sim.state;
  state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < where.fight);
  state.clock.wave = ticksOf(row.fights[where.fight]!.atS) - 1;
  const rider = new EveryTickRider(seed);
  const range = data.number('breaker.smash.range_L');
  const body = data.number('rider_body_radius_L');
  const out: Reading = { where, seed, onAxis, steps: 0, ended: 'the guard', smashes: 0, told: new Map(), laid: 0, pushed: 0, broke: new Map(), staggers: 0, openTicks: 0, toPush: [], dodged: 0, hits: new Map() };
  /** The lying drums seen, by the field's id, with the tick each was first seen; those seen rolling. */
  const laidAt = new Map<number, number>();
  const rolling = new Set<object>();
  /** The tick the drum pushed last was laid at. */
  let pushedLaidAt = -1;
  /** The kit card of each attack of the boss's whose mark was seen, by the attack's name. */
  const cardOf = new Map<string, string>();
  let lastBroke = -1;
  let inPose = false;
  let steer: InputBody[] | null = null;
  // The guard of the ride: half as long as the level's waves last, a length of the data.
  const cap = ticksOf(row.lengthS) / 2;
  for (let steps = 0; state.run.end === null && out.steps < cap && steps < 4 * cap; steps++) {
    state.rider.hp = state.rider.maxHp;
    const tick = state.clock.tick;
    const his = rider.inputs(state);
    const events = sim.step(steer === null ? his : [...his.filter((i) => i.type !== 'steer'), ...steer]).events;
    steer = null;
    if (state.clock.tick === tick) continue;
    const fight = state.boss;
    if (events.some((e) => e.type === 'bossKilled' && e.fight === where.fight)) {
      out.ended = 'the Titan killed';
      break;
    }
    if (fight === null || fight.fight !== where.fight || fight.stage !== 'fight') continue;
    const titan = state.enemies.find((e) => e.id === fight.enemyId && !e.gone);
    if (!titan) continue;
    out.steps += 1;
    const own = looseDrumOwn(fight);
    // What the step told.
    for (const h of state.hazards) if (h.owner === 'boss' && h.card !== undefined) cardOf.set(h.attack, h.card);
    for (const e of events) {
      if (e.type === 'riderHit') {
        const by = cardOf.get(e.attack) ?? 'no card';
        out.hits.set(by, (out.hits.get(by) ?? 0) + 1);
      }
      if (e.type !== 'attackBeat' || e.id !== fight.enemyId || e.beat !== 'tell') continue;
      const card = state.hazards.find((h) => h.id === e.hazard)?.card;
      if (card === undefined) continue;
      out.told.set(card, (out.told.get(card) ?? 0) + 1);
      if (card === SMASH_CARD) out.smashes += 1;
    }
    const lying: Barrier[] = (state.field.barriers ?? []).filter((b) => b.owner === 'boss' && b.ownerId === fight.enemyId && b.what === 'drum');
    for (const b of lying) {
      if (laidAt.has(b.id)) continue;
      laidAt.set(b.id, state.clock.tick);
      out.laid += 1;
    }
    for (const d of own.drums) {
      if (d.way === 0 || rolling.has(d)) continue;
      rolling.add(d);
      out.pushed += 1;
    }
    if (own.brokeAt >= 0 && own.brokeAt !== lastBroke) {
      lastBroke = own.brokeAt;
      out.broke.set(own.brokeOn, (out.broke.get(own.brokeOn) ?? 0) + 1);
      if (own.brokeOn === 'titan' && pushedLaidAt >= 0) out.toPush.push(pushedLaidAt);
    }
    const pose = fight.pose === STAGGER_POSE;
    if (pose && !inPose) out.staggers += 1;
    if (pose && fight.open) out.openTicks += 1;
    inPose = pose;
    // The ride ends when the drums asked are laid and gone, and no stagger is owed or under way (a drum that
    // breaks on the Titan in a live strike staggers it on the tick after the strike's last: breaker-la8.ts).
    if (out.laid >= DRUMS_ASKED && lying.length === 0 && own.drums.length === 0 && !own.hit && !pose) {
      out.ended = `${DRUMS_ASKED} drums`;
      break;
    }

    // HIS WAY for the next step.
    const p = state.rider.pos;
    const marks = state.hazards.filter((h) => h.owner === 'boss' && h.ownerId === fight.enemyId && h.phase !== 'spent');
    /** True where a knight's body would lie clear of every mark of the Titan's that stands. */
    const clear = (q: Vec): boolean => !marks.some((h) => {
      // A lane is its card's rectangle, which its mark carries (lane.ts): the shape is a stand-in inside it.
      const lane = laneOfMark(h);
      if (lane !== null) return laneAway(lane, q.x, q.y) < body;
      return inside(h.shape, q) || ROUND.some((r) => inside(h.shape, { x: q.x + r.x * body, y: q.y + r.y * body }));
    });
    const calm = lying.length === 0 && !own.armed;
    if (calm && !clear(p)) {
      // With no drum lying and no Smash over him: out of a mark he stands in, by the shortest way out of the ways tried.
      let best: Vec | null = null;
      for (let n = 1; n <= REACH && best === null; n++) {
        for (const r of ROUND) {
          const q = { x: p.x + r.x * body * n, y: p.y + r.y * body * n };
          if (clear(q)) {
            best = r;
            break;
          }
        }
      }
      out.dodged += 1;
      steer = best === null ? STAND : steerTo(best.x, best.y);
      continue;
    }
    const want = wayOf(state, titan, own, lying[lying.length - 1], laidAt, range, body, onAxis, (ticks) => { pushedLaidAt = ticks; });
    // With no drum lying and no Smash over him he waits clear of a mark of the Titan's until it is spent.
    steer = want === null || (calm && marks.length > 0) ? STAND : steerTo(want.x, want.y);
  }
  return out;
}

function say(r: Reading): string {
  const list = (m: Map<string, number>): string => [...m.entries()].sort().map(([k, n]) => `${k} ${n}`).join(', ') || 'none';
  return `READING the Loose Drum's "can do", ${r.where.level} fight ${r.where.fight}${r.where.stronger ? ' (stronger form)' : ''}, seed ${r.seed}, the knight ${r.onAxis ? 'on a compass point of the Titan' : 'straight at the Titan'}: ${r.steps} steps of the fight, ended by ${r.ended}; tells by kit card: ${list(r.told)}; Smashes ${r.smashes}; drums laid ${r.laid}, pushed ${r.pushed}, broke on: ${list(r.broke)}; staggers ${r.staggers}, ${r.openTicks} ticks open in the pose; ticks from a drum's laying to its push, the drums that broke on the Titan: ${JSON.stringify(r.toPush)}; steps he rode out of a mark he stood in ${r.dodged}; hits on the knight (kept alive), by kit card: ${list(r.hits)}`;
}

describe('the Loose Drum\'s "can do" on the real loop (breaker-la8.ts; LA8-dawnreach-terrace.md l.57, l.58)', () => {
  const RIDES = TITANS.flatMap((where) => BED_SEEDS.map((seed) => ({ ...where, seed })));

  it('the data holds a Titan\'s fight', () => {
    expect(TITANS.length).toBeGreaterThan(0);
  });

  it.each(RIDES)('$level, fight $fight (the stronger form: $stronger), seed $seed: the knight who keeps to a compass point of the Titan pushes every drum into it, the Titan stands open for the stagger\'s time a drum, and he is hit by nothing', (ride0) => {
    const r = ride({ level: ride0.level, fight: ride0.fight, stronger: ride0.stronger }, ride0.seed, true);
    console.log(say(r));
    expect(r.ended).toBe(`${DRUMS_ASKED} drums`);
    // A Smash is told for every drum, and a drum lies after every Smash.
    expect(r.smashes).toBe(DRUMS_ASKED);
    expect(r.laid).toBe(DRUMS_ASKED);
    // The card's payoff (l.58): every drum is pushed, and breaks on the Titan and on nothing else.
    expect(r.pushed).toBe(r.laid);
    expect([...r.broke.entries()]).toEqual([['titan', r.laid]]);
    // l.57: knocked off balance, open, for the stagger's time: once a drum.
    expect(r.staggers).toBe(r.laid);
    expect(r.openTicks).toBe(r.laid * ticksOf(data.number('titan.drum_stagger_open_s')));
    // The play costs him no hit.
    expect([...r.hits.entries()]).toEqual([]);
  });

  it('READING: the knight who keeps straight before the Titan, off the compass', () => {
    for (const where of TITANS) {
      for (const seed of BED_SEEDS) {
        const r = ride(where, seed, false);
        console.log(say(r));
        // Not held: what he gets. Held of him too: the ride ends by its drums, and every drum that broke on
        // the Titan staggered it (l.57 "If it hits the Titan, the statue is knocked off balance").
        expect(r.ended).toBe(`${DRUMS_ASKED} drums`);
        expect(r.staggers).toBe(r.broke.get('titan') ?? 0);
        expect(r.openTicks).toBe(r.staggers * ticksOf(data.number('titan.drum_stagger_open_s')));
      }
    }
  });
});
