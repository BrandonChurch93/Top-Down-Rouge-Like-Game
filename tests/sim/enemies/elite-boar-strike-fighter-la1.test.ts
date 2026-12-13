/**
 * THE ELITE BOAR RAIDER'S STRIKE ON THE KNIGHT WHO IS CAUGHT, THE FIRST RIDE'S LEVEL, THE REAL LOOP (the
 * keeper's row O2916, what was left of it: "the strike's clauses on the knight who is caught, tests alone",
 * the keeper's PICK 2000 (3) of Dec 12, 2026, 11:30 PM MT). A HOLDING TEST: it holds the card as written and
 * as built; nothing of src/ is touched.
 *
 * THE ROW'S OTHER FILES: ./elite-boar-la1.test.ts (row O645, his tell), ./elite-boar-first-tell-la1.test.ts
 * (the time of his first tell; its clause 4 holds that the knight who fights is told within the card's
 * range) and ./elite-boar-strike-la1.test.ts (the strike on the knight who stands, and on the knight who
 * steers by chance, of whom it asks no cut). THIS FILE asks the strike's clauses of the knight who is
 * caught: the bed's fighter (tests/sim/integration/bed.ts, FightRider), who steers at the nearest body at
 * every asking, on each of the bed's seeds.
 * PICK (the row names "the knight who is caught" and no rider): the bed's fighter, the rider the row's
 * second file calls so. To undo: RIDES below.
 * THE READER IS THE STRIKE FILE'S, clause by clause and line by line but for the riders and for clause 8,
 * which is asked here of every ride: the two files are to be made one where they stand in one tree.
 *
 * THE PLAN'S LINES, game-plan/ENEMIES-behaviours.md, Raking Pair, elite Swarmer:
 *   l.93, Tell: "Two fresh 0.76 s Cones ... never track after lock."
 *   l.95, Strike: "Each cut is a stationary 0.75 L, 55-degree Cone for 0.10 s, Graze once."
 *   l.37, Lock and resolve: "A stationary impact hurts only in its stated window".
 *   l.28, Push and hit: "Freeze on a regular or elite pauses the body and its clocks, including warning fill
 *   and attack poses"; game-plan/BALANCE-build.md l.94, LR80: "Its danger marks stay as they are and stop
 *   filling. At the thaw the body, clocks and marks resume from the same point."
 * The rider's side, read and not held here: game-plan/BALANCE.md D2, `safety_after_hit_s` (no hit of any kind
 * lands on a knight who was hit that lately); kit/addenda/042-no-hurt-before-the-first-steer.md.
 *
 * WHAT IS RIDDEN: the first Ride's level from its first step on the real loop and every real module
 * (createSim, buildModules), the cap row `computer`, to the tick the level's first elite of the name is gone
 * (the director brings him by the level's own slot; nothing is made due by hand). Beside it THE ONE SWITCH OF A
 * TEST, RunStart.keptAlive, so that the ride reaches him and outlasts him. The seeds are the integration
 * bed's own (BED_SEEDS). THE VIEW: the card's Strike reads no view; the rides stand at a view of 1 BY NAME
 * (./driver VIEW_OF_ONE). The loop's bound is twice the level's own length in steps.
 *
 * A CUT is one hazard of his own that carries his card's name: laid in its tell, live for its window, then
 * spent. A HIT OF HIS is the event riderHit that names him (`from`) and his card (`attack`).
 *
 * WHAT IS HELD, each ride:
 * 1. an elite of the name came, by the level's own slot;
 * 8. THE KNIGHT WHO IS CAUGHT MEETS A CUT: the level's first elite of the name lays at least one cut on him.
 *    Asked before clauses 2 to 7, which run over the cuts found and would hold nothing of a ride with none;
 * 2. EVERY CUT IS THE CARD'S CONE: a sector from a point with no inner edge, of the card's reach and of half
 *    the card's angle, laid no farther from his centre than his own radius;
 * 3. EVERY CUT IS STATIONARY: its shape on every tick it stands is the shape it was laid with;
 * 4. EVERY CUT KEEPS THE CARD'S TIMES: as laid it goes live the card's tell after the tick it was laid on;
 *    on every tick it stands its window is the card's strike time long; and its window moves only as LR80
 *    says: one tick later on a tick, both ends together, and only on a tick its owner is held (Enemy.stunUntil,
 *    read before the step or after it);
 * 5. EVERY HIT OF HIS FALLS IN A CUT'S WINDOW, ON A KNIGHT IN ITS CONE, OF THE CARD'S CLASS: on a tick of the
 *    cut's window as it stood before the step or after it, the knight's hurt circle touching the cone as he
 *    stood before the step or as he moved in it;
 * 6. A CUT HITS ONCE AT THE MOST;
 * 7. A CUT THAT MUST LAND LANDS: one whose owner stood through its whole window and that had a tick of its
 *    window, by both readings and not a tick it moved on or its owner was held on, with the knight's hurt
 *    circle touching its cone both as he stood before the step and as he moved in it, no safety on him before
 *    the step and no other hit on him in it, has its hit.
 * PRINTED and not held: the cuts, the ones that stood their whole window, the ones with the knight in the
 * cone on a tick of the window, the ones that must land, the hits, the ticks of the hits, the ticks the
 * windows stood with a held owner; and, cut by cut, why a tick of its window with the knight in the cone was
 * no tick the cut must land on (by one reading alone, the owner held, the safety after a hit, another hit in
 * the step). Clause 7 holds nothing on a ride with no cut that must land (the count is printed).
 * NOT HELD HERE: the law of the pair (l.92, l.93, l.96: the second cut's start, its turn, the Recovery
 * between the cuts): each cut is held alone, whichever of the two it is. The amount a hit takes.
 * No number of the game is typed: the name's body, his card's reach, angle, tell and strike are read from the
 * data.
 */
import { describe, expect, it } from 'vitest';
import { hypot } from '../../../src/core/math';
import { buildData, firstRideStart } from '../../../src/sim/contract/index';
import type { HazardShape, RunStart, Vec } from '../../../src/sim/contract/index';
import { bodyDef } from '../../../src/sim/enemies/bodies';
import type { CardDef } from '../../../src/sim/enemies/bodies';
import { buildModules, createSim } from '../../../src/sim/index';
import { shapeTouchesRider } from '../../../src/sim/rider/geometry';
import { BED_SEEDS, FightRider } from '../integration/bed';
import type { BedRider } from '../integration/bed';
import { RIDE_LIMIT_MS, VIEW_OF_ONE } from './driver';

const NAME = 'Boar Raider';
const FORM = 'elite';
const data = buildData();
/** The knight's hurt circle, the data's own (the rider's module reads the same name for its test of a hazard). */
const HURT_R = data.number('rider_hurt_radius_L');
const WHO = 'fights';
const RIDES: readonly { seed: number; rider: () => BedRider }[] = BED_SEEDS.map((seed) => ({ seed, rider: () => new FightRider() }));

interface Cut {
  hazard: number;
  owner: number;
  /** The tick it was first seen on (the tick it was laid: the list is read after every step). */
  laid: number;
  /** Its window as laid, and as it stands (a held owner's window stands with him, LR80). */
  liveAt0: number;
  liveAt: number;
  endAt: number;
  /** True while its window was the same length on every tick it stood. */
  sameLength: boolean;
  /** The ticks its window moved on, one tick later, both ends together; and the moves that were anything else, or on a tick its owner was not held. */
  held: number;
  wrongMoves: string[];
  cls: string;
  /** Its shape as laid, and how far its point lay from his centre, in his radii. */
  shape: HazardShape;
  off: number;
  /** True while its shape on every tick it stood was the shape it was laid with. */
  still: boolean;
  /** The ticks of its window, not ticks it moved on, on which its owner stood. */
  stood: number;
  /** The ticks of its window on which the knight's hurt circle touched it. */
  inCone: number;
  /** The ticks of its window on which he touched it before the step and in it, had no safety before it and took no other hit in it. */
  open: number;
  /** Why a tick of its window with the knight in the cone was not such a tick: each cause and its ticks (printed, not held). */
  shut: Record<string, number>;
  hits: number[];
}
interface Stray { tick: number; why: string }
interface Ridden { came: number; card: CardDef | null; radius: number; cuts: Cut[]; strays: Stray[] }

/** One ride to the tick the level's first elite of the name is gone (or the level's end): his cuts and his hits. */
function ride(rider: BedRider, seed: number): Ridden {
  const start: RunStart = { ...firstRideStart(data), keptAlive: true, fieldZoomStart: VIEW_OF_ONE };
  const sim = createSim(start, seed, 'computer', buildModules());
  const state = sim.state;
  const cuts = new Map<number, Cut>();
  const strays: Stray[] = [];
  const ids = new Set<number>();
  let card: CardDef | null = null;
  let radius = 0;
  let steps = 0;
  // The loop's bound: twice the level's own length in steps (a hand holds the clock, never so long).
  const most = 2 * Math.ceil(data.level(start.level).lengthS * data.stepHz);
  let firstGone = false;
  while (state.run.end === null && steps < most && !firstGone) {
    const tickBefore = state.clock.tick;
    const safeBefore = state.rider.safetyUntil;
    const stunBefore = new Map<number, number>();
    for (const e of state.enemies) if (ids.has(e.id)) stunBefore.set(e.id, e.stunUntil);
    const posBefore: Vec = { x: state.rider.pos.x, y: state.rider.pos.y };
    const prevBefore: Vec = { x: state.rider.prev.x, y: state.rider.prev.y };
    const report = sim.step(rider.inputs(state));
    steps += 1;
    const tick = state.clock.tick;
    if (tick === tickBefore) continue;
    const live = new Set<number>();
    for (const e of state.enemies) {
      if (e.form !== FORM || e.gone) continue;
      const def = bodyDef(data, e.body, e.form);
      if (def.name !== NAME) continue;
      live.add(e.id);
      ids.add(e.id);
      card = def.cards[0]!;
      radius = e.radius;
    }
    const r = state.rider;
    const hitsOnHim = report.events.flatMap((ev) => (ev.type === 'riderHit' ? [ev] : []));
    // The cuts whose window, as it stood before this step, holds this tick; and the ones whose window moved on it.
    const wasLive = new Set<number>();
    for (const cut of cuts.values()) if (tick >= cut.liveAt && tick < cut.endAt) wasLive.add(cut.hazard);
    const moved = new Set<number>();
    for (const h of state.hazards) {
      if (h.owner !== 'enemies' || !ids.has(h.ownerId) || card === null || h.attack !== card.name) continue;
      const owner = state.enemies.find((e) => e.id === h.ownerId);
      let cut = cuts.get(h.id);
      if (cut === undefined) {
        const point = h.shape.kind === 'sector' ? { x: h.shape.x, y: h.shape.y } : null;
        const off = owner !== undefined && point !== null ? hypot(point.x - owner.pos.x, point.y - owner.pos.y) / owner.radius : Infinity;
        cut = { hazard: h.id, owner: h.ownerId, laid: tick, liveAt0: h.liveAt, liveAt: h.liveAt, endAt: h.endAt, sameLength: true, held: 0, wrongMoves: [], cls: h.class, shape: structuredClone(h.shape), off, still: true, stood: 0, inCone: 0, open: 0, shut: {}, hits: [] };
        cuts.set(h.id, cut);
      }
      if (JSON.stringify(h.shape) !== JSON.stringify(cut.shape)) cut.still = false;
      if (h.endAt - h.liveAt !== cut.endAt - cut.liveAt) cut.sameLength = false;
      if (h.liveAt !== cut.liveAt || h.endAt !== cut.endAt) {
        moved.add(h.id);
        const isHeld = tick < (stunBefore.get(h.ownerId) ?? 0) || (owner !== undefined && tick < owner.stunUntil);
        if (h.liveAt - cut.liveAt === 1 && h.endAt - cut.endAt === 1 && isHeld) cut.held += 1;
        else cut.wrongMoves.push(`tick ${tick}: from ${cut.liveAt} to ${cut.endAt}, then from ${h.liveAt} to ${h.endAt}, its owner ${isHeld ? 'held' : 'not held'}`);
        cut.liveAt = h.liveAt;
        cut.endAt = h.endAt;
      }
    }
    const heldNow = (id: number): boolean => tick < (stunBefore.get(id) ?? 0) || state.enemies.some((e) => e.id === id && tick < e.stunUntil);
    for (const cut of cuts.values()) {
      if (tick < cut.liveAt || tick >= cut.endAt || moved.has(cut.hazard)) continue;
      if (live.has(cut.owner)) cut.stood += 1;
      const touches = shapeTouchesRider(cut.shape, r.prev, r.pos, HURT_R) || shapeTouchesRider(cut.shape, prevBefore, posBefore, HURT_R);
      const both = shapeTouchesRider(cut.shape, r.prev, r.pos, HURT_R) && shapeTouchesRider(cut.shape, prevBefore, posBefore, HURT_R);
      if (touches) cut.inCone += 1;
      const others = hitsOnHim.filter((ev) => !(ev.from === cut.owner && card !== null && ev.attack === card.name)).length;
      const isOpen = both && wasLive.has(cut.hazard) && !heldNow(cut.owner) && tick >= safeBefore && others === 0 && state.run.phase === 'live';
      if (isOpen) cut.open += 1;
      else if (touches) {
        const why = !both ? 'in the cone by one reading alone' : !wasLive.has(cut.hazard) ? 'no tick of the window before the step' : heldNow(cut.owner) ? 'the owner held' : tick < safeBefore ? 'the safety after a hit' : others > 0 ? 'another hit in the step' : 'the run not live';
        cut.shut[why] = (cut.shut[why] ?? 0) + 1;
      }
    }
    for (const ev of hitsOnHim) {
      if (!ids.has(ev.from) || card === null || ev.attack !== card.name) continue;
      const of = [...cuts.values()].filter((c) => c.owner === ev.from && (wasLive.has(c.hazard) || (tick >= c.liveAt && tick < c.endAt)));
      if (of.length === 0) { strays.push({ tick, why: 'a hit of his in no cut\'s window' }); continue; }
      const cut = of[0]!;
      cut.hits.push(tick);
      if (ev.class !== cut.cls) strays.push({ tick, why: `a hit of the class ${ev.class}, its cut's ${cut.cls}` });
      const touched = shapeTouchesRider(cut.shape, r.prev, r.pos, HURT_R) || shapeTouchesRider(cut.shape, prevBefore, posBefore, HURT_R);
      if (!touched) strays.push({ tick, why: 'a hit of his on a knight outside the cone' });
    }
    if ([...ids].some((id) => !live.has(id))) firstGone = true;
  }
  const first = [...ids].sort((a, b) => a - b)[0];
  return { came: ids.size, card, radius, cuts: [...cuts.values()].filter((c) => c.owner === first), strays };
}

describe(`O2916, the strike on the knight who is caught: the elite ${NAME} on the first Ride's level, the real loop, the level's own slot: the card as written`, () => {
  for (const { seed, rider } of RIDES) {
    it(`the knight who ${WHO}, seed ${seed}: every cut is the card's cone, stationary, for the card's times; a hit of his falls in a cut's window on a knight in its cone, once; a cut that must land lands`, { timeout: RIDE_LIMIT_MS }, () => {
      const { came, card, cuts, strays } = ride(rider(), seed);
      expect(came, 'an elite of the name came').toBeGreaterThan(0);
      expect(card, 'his card').not.toBeNull();
      const c = card!;
      // 8. the knight who is caught meets a cut (asked before the clauses that run over the cuts).
      expect(cuts.length, 'the cuts the level\'s first elite of the name laid on the knight who fights').toBeGreaterThan(0);
      const tell = Math.round(c.tellS * data.stepHz);
      const strike = Math.round(c.strikeS * data.stepHz);
      const whole = cuts.filter((x) => x.stood === x.endAt - x.liveAt);
      const must = whole.filter((x) => x.open > 0);
      console.log(`O2916, the caught knight  ${WHO}, seed ${seed}, view ${VIEW_OF_ONE}: card ${c.name}, reach ${c.reachL} L, half angle ${c.halfAngle}, tell ${tell} ticks, strike ${strike} ticks; cuts ${cuts.length}, stood their whole window ${whole.length}, with the knight in the cone on a tick of the window ${cuts.filter((x) => x.inCone > 0).length}, must land ${must.length}, hits ${cuts.reduce((n, x) => n + x.hits.length, 0)} at ticks ${cuts.flatMap((x) => x.hits).join(' ') || 'none'}; ticks the windows stood with a held owner ${cuts.reduce((n, x) => n + x.held, 0)}; strays ${strays.length}; the ticks in the cone that were no tick a cut must land on, by cause: ${cuts.map((x) => `cut ${x.laid}: ${Object.entries(x.shut).map(([k, n]) => `${k} ${n}`).join(', ') || 'none'}`).join('; ')}`);
      for (const cut of cuts) {
        const at = `the cut laid on tick ${cut.laid}`;
        // 2. the card's cone.
        expect(cut.shape.kind, `${at}: a sector`).toBe('sector');
        if (cut.shape.kind !== 'sector') continue;
        expect(cut.shape.rInner, `${at}: from a point`).toBe(0);
        expect(cut.shape.rOuter, `${at}: the card's reach`).toBe(c.reachL);
        expect(cut.shape.halfAngle, `${at}: half the card's angle`).toBe(c.halfAngle);
        expect(cut.off, `${at}: laid within his own radius of his centre`).toBeLessThanOrEqual(1);
        // 3. stationary.
        expect(cut.still, `${at}: the shape it was laid with on every tick it stood`).toBe(true);
        // 4. the card's times, and a window that stands with a held owner and moves for nothing else.
        expect(cut.liveAt0 - cut.laid, `${at}: as laid, live the card's tell after`).toBe(tell);
        expect(cut.endAt - cut.liveAt, `${at}: for the card's strike time`).toBe(strike);
        expect(cut.sameLength, `${at}: the same length on every tick it stood`).toBe(true);
        expect(cut.wrongMoves, `${at}: moves of its window that are not one tick later on a tick its owner is held`).toEqual([]);
        expect(cut.liveAt - cut.liveAt0, `${at}: its window later by the ticks it stood with its held owner`).toBe(cut.held);
        expect(cut.cls, `${at}: the card's class`).toBe(c.class);
        // 6. once at the most.
        expect(cut.hits.length, `${at}: hits`).toBeLessThanOrEqual(1);
      }
      // 5. a hit of his: in a window, in the cone, of the class.
      expect(strays, 'hits of his that are in no window, outside the cone or of another class').toEqual([]);
      // 7. a cut that must land lands.
      for (const cut of must) expect(cut.hits.length, `the cut laid on tick ${cut.laid}: it must land`).toBe(1);
    });
  }
});
