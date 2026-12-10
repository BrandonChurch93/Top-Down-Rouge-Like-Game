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
// THE CARD'S SECOND PLAY (l.58, the keeper's row O476 again): "or push it in the middle of a Charge tell to
// stop the Charge before its lane goes live". The same knight on a compass point HOLDS the drum he has come
// behind and rides into its side only in a tell of a Charge lane of the Titan's (cards B1 and B4).
// HELD, on every Titan's fight and both seeds, for the knight who sets off as the tell begins: he pushes in
// a tell and at no other time; every drum he pushed breaks on the Titan before the lane's live tick, the
// lane never goes live, and the Titan stands open for the stagger's time. PRINTED, not held: how many drums
// he got to push (a drum lies `titan.drum_life_s` and the next Charge's tell may come after it), the ticks
// each tell had run and had left at the push, the ticks the drum rolled, and his hits (he stands in the
// lane he stops and does not ride out of marks while he holds a drum). A READING beside it: the knight whose
// push lands on the tell's MIDDLE TICK. Whether that drum is in time depends on how far the Titan stands
// from it, which the card does not name; the rides print it.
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
/** The kit's cards whose mark is a Charge lane: the Charge and the stronger form's Twin Charge (ENEMIES-bosses.md, cards B1 and B4): names. */
const CHARGE_CARDS: readonly string[] = ['B1', 'B4'];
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
/**
 * When the knight pushes a drum he has come behind: 'no', at once (the card's first play); 'start', he holds it
 * and sets off as a Charge's tell begins; 'middle', he holds it and sets off so that his push lands on the
 * middle tick of a Charge's tell.
 */
type Hold = 'no' | 'start' | 'middle';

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
  /** The knight who holds the drum for a Charge's tell (`hold`): what each drum he pushed came to. */
  hold: Hold;
  /** Drums that broke on the Titan while a Charge's lane was in its tell, the lane spent before its live tick: the Charge stopped. */
  stopped: number;
  /** Drums that broke on the Titan otherwise (the lane was live, or gone). */
  late: number;
  /** Drums gone unpushed: their time ran out with no Charge told and the Titan on the roll line. */
  unpushed: number;
  /** For each drum pushed in a Charge's tell: the ticks the tell had run, the ticks it had left, the ticks from the push to the break, and the Titan's distance from the drum's middle at the push in lengths of the knight's body. */
  pushes: { ran: number; left: number; rolled: number; away: number }[];
  /** The Charge lanes of the Titan that went live. */
  ran: number;
}

/**
 * The knight's way for the next step, as a way of length one; null: he stands. The card's words (the head of
 * the file).
 */
function wayOf(
  state: State, titan: Enemy, own: LooseDrumOwn, drum: Barrier | undefined, laidAt: Map<number, number>,
  range: number, body: number, onAxis: boolean, may: boolean, pushes: (ticksSinceLaid: number) => void,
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
      if (Math.abs(titanAcross) > titan.radius || !may) return null;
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

function ride(where: Where, seed: number, onAxis: boolean, hold: Hold = 'no'): Reading {
  const row = data.level(where.level);
  const sim = createSim({ ...start, level: where.level, firstRun: false }, seed, 'computer', buildModules());
  const state: State = sim.state;
  state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < where.fight);
  state.clock.wave = ticksOf(row.fights[where.fight]!.atS) - 1;
  const rider = new EveryTickRider(seed);
  const range = data.number('breaker.smash.range_L');
  const body = data.number('rider_body_radius_L');
  const out: Reading = { where, seed, onAxis, steps: 0, ended: 'the guard', smashes: 0, told: new Map(), laid: 0, pushed: 0, broke: new Map(), staggers: 0, openTicks: 0, toPush: [], dodged: 0, hits: new Map(), hold, stopped: 0, late: 0, unpushed: 0, pushes: [], ran: 0 };
  /** The tick each Charge lane of the Titan's was first seen in its tell; those seen live. */
  const toldAt = new Map<number, number>();
  const live = new Set<number>();
  /** The Charge lane in its tell when the drum rolling now was pushed, and the push's tick. */
  let held: { id: number; liveAt: number; at: number; ran: number; away: number } | null = null;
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
    // The Charge lanes of the Titan's: the tick each was told at, and those that went live.
    const lanes = state.hazards.filter((h) => h.owner === 'boss' && h.ownerId === fight.enemyId && h.card !== undefined && CHARGE_CARDS.includes(h.card));
    for (const h of lanes) {
      if (h.phase === 'tell' && !toldAt.has(h.id)) toldAt.set(h.id, state.clock.tick);
      if (h.phase === 'live' && !live.has(h.id)) {
        live.add(h.id);
        out.ran += 1;
      }
    }
    const telling = lanes.find((h) => h.phase === 'tell');
    for (const d of own.drums) {
      if (d.way === 0 || rolling.has(d)) continue;
      rolling.add(d);
      out.pushed += 1;
      held = telling === undefined ? null : { id: telling.id, liveAt: telling.liveAt, at: state.clock.tick, ran: state.clock.tick - toldAt.get(telling.id)!, away: Math.hypot(titan.pos.x - d.x, titan.pos.y - d.y) / body };
    }
    if (own.brokeAt >= 0 && own.brokeAt !== lastBroke) {
      lastBroke = own.brokeAt;
      out.broke.set(own.brokeOn, (out.broke.get(own.brokeOn) ?? 0) + 1);
      if (own.brokeOn === 'titan' && pushedLaidAt >= 0) out.toPush.push(pushedLaidAt);
      if (own.brokeOn === 'titan') {
        // Stopped: the lane that was in its tell at the push never went live, and the drum broke before its live tick.
        const stopped = held !== null && !live.has(held.id) && state.clock.tick < held.liveAt;
        if (stopped) out.stopped += 1;
        else out.late += 1;
        if (held !== null) out.pushes.push({ ran: held.ran, left: held.liveAt - held.at, rolled: state.clock.tick - held.at, away: held.away });
      }
      held = null;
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
    // The knight who holds the drum pushes it in the middle of a Charge's tell, and at no other time: he sets
    // off as many ticks before the tell's middle as his ride to the drum's side takes at his ride's speed.
    const drum = lying[lying.length - 1];
    const gap = drum === undefined ? 0 : Math.max(0, Math.hypot(p.x - drum.shape.x, p.y - drum.shape.y) - (drum.shape.kind === 'capsule' ? drum.shape.r : 0) - body);
    const lead = Math.ceil(gap / (data.number('knight_ride_speed_L_s') / ticksOf(1)));
    const may = hold === 'no' || (telling !== undefined && (hold === 'start' || 2 * (state.clock.tick + lead) >= toldAt.get(telling.id)! + telling.liveAt));
    const want = wayOf(state, titan, own, lying[lying.length - 1], laidAt, range, body, onAxis, may, (ticks) => { pushedLaidAt = ticks; });
    // With no drum lying and no Smash over him he waits clear of a mark of the Titan's until it is spent.
    steer = want === null || (calm && marks.length > 0) ? STAND : steerTo(want.x, want.y);
  }
  out.unpushed = out.laid - out.pushed;
  return out;
}

function say(r: Reading): string {
  const list = (m: Map<string, number>): string => [...m.entries()].sort().map(([k, n]) => `${k} ${n}`).join(', ') || 'none';
  return `READING the Loose Drum's "can do", ${r.where.level} fight ${r.where.fight}${r.where.stronger ? ' (stronger form)' : ''}, seed ${r.seed}, the knight ${r.onAxis ? 'on a compass point of the Titan' : 'straight at the Titan'}: ${r.steps} steps of the fight, ended by ${r.ended}; tells by kit card: ${list(r.told)}; Smashes ${r.smashes}; drums laid ${r.laid}, pushed ${r.pushed}, broke on: ${list(r.broke)}; staggers ${r.staggers}, ${r.openTicks} ticks open in the pose; ticks from a drum's laying to its push, the drums that broke on the Titan: ${JSON.stringify(r.toPush)}; steps he rode out of a mark he stood in ${r.dodged}; hits on the knight (kept alive), by kit card: ${list(r.hits)}${r.hold !== 'no' ? `; HOLDING THE DRUM FOR A CHARGE'S TELL (he sets off ${r.hold === 'start' ? 'as the tell begins' : 'for its middle tick'}): Charges stopped in their tell ${r.stopped}, drums that broke on the Titan otherwise ${r.late}, drums gone unpushed ${r.unpushed}, Charge lanes that went live ${r.ran}; each push in a tell (ticks the tell had run, ticks it had left, ticks the drum rolled, the Titan's distance in knight's bodies): ${JSON.stringify(r.pushes.map((x) => [x.ran, x.left, x.rolled, Math.round(x.away)]))}` : ''}`;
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

  // THE CARD'S SECOND PLAY (l.58): "or push it in the middle of a Charge tell to stop the Charge before its
  // lane goes live"; (l.57) "any of its marks not yet live are cleared".
  it.each(RIDES)('$level, fight $fight (the stronger form: $stronger), seed $seed: the knight who holds the drum and pushes it as a Charge\'s tell begins stops every such Charge before its lane goes live, and the Titan stands open for the stagger\'s time', (ride0) => {
    const r = ride({ level: ride0.level, fight: ride0.fight, stronger: ride0.stronger }, ride0.seed, true, 'start');
    console.log(say(r));
    expect(r.ended).toBe(`${DRUMS_ASKED} drums`);
    // He pushes in a Charge's tell and at no other time, and the play is done in the ride.
    expect(r.pushed).toBeGreaterThan(0);
    expect(r.pushes.length).toBe(r.pushed);
    // Every drum he pushed broke on the Titan before the lane's live tick, and that lane never went live.
    expect([...r.broke.entries()]).toEqual([['titan', r.pushed]]);
    expect(r.stopped).toBe(r.pushed);
    expect(r.late).toBe(0);
    for (const push of r.pushes) expect(push.rolled).toBeLessThan(push.left);
    // l.57: knocked off balance, open, for the stagger's time: once a Charge stopped.
    expect(r.staggers).toBe(r.stopped);
    expect(r.openTicks).toBe(r.stopped * ticksOf(data.number('titan.drum_stagger_open_s')));
  });

  it('READING: the knight who holds the drum and lands his push on the middle tick of a Charge\'s tell', () => {
    for (const where of TITANS) {
      for (const seed of BED_SEEDS) {
        const r = ride(where, seed, true, 'middle');
        console.log(say(r));
        // Not held: whether the drum reaches the Titan before the lane goes live (it depends on how far the
        // Titan stands from the drum). Held of him too: every drum that broke on the Titan staggered it,
        // in the tell or, the lane live, when the strike was over (breaker-la8.ts).
        expect(r.ended).toBe(`${DRUMS_ASKED} drums`);
        expect(r.stopped + r.late).toBe(r.broke.get('titan') ?? 0);
        expect(r.staggers).toBe(r.broke.get('titan') ?? 0);
        expect(r.openTicks).toBe(r.staggers * ticksOf(data.number('titan.drum_stagger_open_s')));
      }
    }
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
