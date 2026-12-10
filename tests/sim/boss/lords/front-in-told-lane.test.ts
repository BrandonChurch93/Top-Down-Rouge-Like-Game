// O823 (the keeper's list, rev 245): "A moving front of a lord's lane hurts in the four short corners of the
// told capsule, and the way out does not know that corner" (the lords' builder's own finding, STATED by him
// "by the arithmetic of two capsules; no ride measures it": "a moving front as wide as its lane hurts inside
// the card's rectangle, but at the lane's start and at its far end it reaches into the four short corners of
// the told capsule ... The paint shows it (the box holds it); the way out asks the told capsule and so does
// not know that corner. It ends with the box as what hurts"). RULED by the lead, Dec 3, 2026, 6:17 PM MT:
// "the lords' corners are left until a box may hurt ... it ends with the box"; by the lead's mail of Dec 10,
// 2026, 4:45 AM MT the table of the readers of a box reads right on main (tests/sim/integration/
// box-readers.test.ts) and the row waits on him no more.
//
// THE PLAN (game-plan/ENEMIES-lords.md): "Room to answer: Preserve a clear floor route, including the rider
// footprint, from the actual point at lock to safety ... This check, like every test of what the game does
// (hits, triggers, ranges), uses the card's shape and the circles, as written" (l.30); "Every card marks its
// exact reachable danger" (l.31); "Marks never track after lock" (l.28).
// THE CODE AS IT STANDS (src/sim/boss/lords/frame.ts, layLane: "what hurts, what is told and what the way out
// asks is the capsule as wide as the lane, drawn in at both ends ... its four corners short"; geometry.ts,
// `lane` and `head`: a head wider than it is deep is a capsule ACROSS the lane).
//
// THIS FILE RIDES IT: every lane of every lord (a hazard of the boss whose shape is a capsule and whose mark
// carries a box), on rides through every phase; the capsule the hazard had on the last tick of its tell is
// what was told and what the way-out check was asked; on every live tick the capsule that hurts is held to
// lie inside what was told, the told capsules of every lane of the same card taken together while one stands (a
// wake laid in pieces is told as its pieces, and its front runs from one into the next). It is asked at
// places round the outline of what hurts, so a reach it prints is the least the reach can be. The first test is the control (green): the rides hold fronts that
// are no longer the told lane. The others are red where a front reaches out of what was told, and print the
// measure. What is painted (the box) is NOT asked here: tests/sim/boss/lords/lane-marks.test.ts holds it.
//
// No number of the game is typed here: the rides' counts and places are the test's own, as lane-marks's are.
import { describe, expect, it, vi } from 'vitest';
import type { Hazard, Shape } from '../../../../src/sim/contract/index';
import { hasLord } from '../../../../src/sim/boss/lords/index';
import { enter, kit, lordFixture, rideRound, tick, toPhase } from './helpers';

/** The limit of one test of this file on the machine's own clock, named. Of the test alone. */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

/** The lands that have a lord, by the lords' own word. */
const LANDS: number[] = [];
for (let land = 1; hasLord(land); land++) LANDS.push(land);

/** The rides: how far from the lord the rider circles, in parts of the ring, and his turn a tick, in parts of a turn (lane-marks.test.ts). */
const RIDES: readonly (readonly [number, number])[] = [[3 / 8, 1 / 480], [3 / 4, -1 / 300], [3 / 16, 1 / 125]];
const TICKS = 2500;
const TURN = 2 * Math.PI;
/** The slack of a sum of floats, far under any measure of the game. */
const EPS = 1e-9;
/** How many faults a red test shows of all it found. */
const SHOWN = 8;

type Capsule = Shape & { kind: 'capsule' };

/** How far a place lies from a capsule's middle line. */
function fromLine(x: number, y: number, c: Capsule): number {
  const [dx, dy] = [c.x1 - c.x0, c.y1 - c.y0];
  const long = dx * dx + dy * dy;
  const t = long > 0 ? Math.max(0, Math.min(1, ((x - c.x0) * dx + (y - c.y0) * dy) / long)) : 0;
  return Math.hypot(x - (c.x0 + dx * t), y - (c.y0 + dy * t));
}

/** The places round a capsule's outline that are asked: so many round each end, so many along each side. The test's own. */
const ROUND = 96;
const ALONG = 16;

/** Places on the outline of a capsule: round its two ends and along its two sides. */
function outline(c: Capsule): [number, number][] {
  const aim = Math.atan2(c.y1 - c.y0, c.x1 - c.x0);
  const out: [number, number][] = [];
  for (let i = 0; i <= ROUND; i++) {
    const turn = (i / ROUND - 1 / 2) * (TURN / 2);
    out.push([c.x1 + Math.cos(aim + turn) * c.r, c.y1 + Math.sin(aim + turn) * c.r]);
    out.push([c.x0 - Math.cos(aim + turn) * c.r, c.y0 - Math.sin(aim + turn) * c.r]);
  }
  for (let i = 1; i < ALONG; i++) {
    const [x, y] = [c.x0 + ((c.x1 - c.x0) * i) / ALONG, c.y0 + ((c.y1 - c.y0) * i) / ALONG];
    for (const side of [1, -1]) out.push([x - Math.sin(aim) * c.r * side, y + Math.cos(aim) * c.r * side]);
  }
  return out;
}

/**
 * How far a capsule reaches out of the capsules that were told, taken together: over 0 where some asked place
 * of its outline lies in none of them. Asked at places, so it is the least the reach can be.
 */
function reachOut(hurts: Capsule, told: readonly Capsule[]): number {
  let worst = -Infinity;
  for (const [x, y] of outline(hurts)) {
    let least = Infinity;
    for (const c of told) least = Math.min(least, fromLine(x, y, c) - c.r);
    worst = Math.max(worst, least);
  }
  return worst;
}

interface Measure {
  /** Live ticks of the card's lanes whose tell was seen. */
  live: number;
  /** Of them, the ticks on which what hurts was no longer the told capsule itself. */
  moved: number;
  /** Of them, the ticks on which what hurts reached out of the told capsule. */
  out: number;
  /** The farthest it reached out, in L, and the told lane's full width on that tick. */
  deepest: number;
  wide: number;
  first: string;
}

/** The measure of one land, by card, on every ride through every phase. */
function measure(land: number): Map<string, Measure> {
  const by = new Map<string, Measure>();
  for (const [away, turn] of RIDES) {
    const f = lordFixture({ land });
    enter(f);
    const ring = f.state.boss!.ring!;
    const told = new Map<number, { card: Hazard['attack']; shape: Capsule }>();
    let angle = 0;
    for (let phase = 1; phase <= kit(f).phases; phase++) {
      toPhase(f, phase);
      for (let i = 0; i < TICKS; i++) {
        angle += turn * TURN;
        rideRound(f, away * ring.r, angle);
        tick(f);
        // What was told: the capsule each lane of the lord had on the last tick of its tell. It stays told
        // while any lane of its card stands: a piece a front has left is spent, and was told all the same.
        const lanes = (f.state.hazards as Hazard[]).filter((h) => h.owner === 'boss' && h.phase !== 'spent' && h.shape.kind === 'capsule' && h.mark?.shape.kind === 'box');
        for (const h of lanes) if (h.phase === 'tell') told.set(h.id, { card: h.attack, shape: { ...(h.shape as Capsule) } });
        for (const [id, t] of [...told]) if (!lanes.some((h) => h.attack === t.card)) told.delete(id);
        for (const h of lanes) {
          const lane = told.get(h.id)?.shape;
          if (h.phase === 'tell' || lane === undefined) continue;
          const name = h.attack ?? 'a lane with no name';
          const m = by.get(name) ?? { live: 0, moved: 0, out: 0, deepest: 0, wide: 0, first: '' };
          by.set(name, m);
          m.live += 1;
          const hurts = h.shape as Capsule;
          if (hurts.x0 !== lane.x0 || hurts.y0 !== lane.y0 || hurts.x1 !== lane.x1 || hurts.y1 !== lane.y1 || hurts.r !== lane.r) m.moved += 1;
          // Every lane of the same card was told with it: a front may run from one piece of a wake into the
          // next (baron.ts), and that is inside what was told.
          const all = [...told.values()].filter((t) => t.card === h.attack).map((t) => t.shape);
          const reach = reachOut(hurts, all);
          if (reach > EPS) {
            m.out += 1;
            if (m.first === '') m.first = `${name}, phase ${phase}, tick ${f.state.clock.tick}, hazard ${h.id}`;
            if (reach > m.deepest) { m.deepest = reach; m.wide = lane.r + lane.r; }
          }
        }
      }
    }
  }
  return by;
}

const kept = new Map<number, Map<string, Measure>>();
const of = (land: number): Map<string, Measure> => {
  let m = kept.get(land);
  if (m === undefined) { m = measure(land); kept.set(land, m); }
  return m;
};

describe('O823: what hurts of a lord\'s lane lies inside what was told and what the way-out check was asked (ENEMIES-lords.md l.30, l.31)', () => {
  it('the rides hold the case: there are lords, and on some land a lane\'s live ticks hold a front that is no longer the told lane itself', () => {
    expect(LANDS.length).toBeGreaterThan(0);
    let live = 0, moved = 0, out = 0, cards = 0, cardsOut = 0;
    for (const land of LANDS) for (const m of of(land).values()) { live += m.live; moved += m.moved; out += m.out; cards += 1; cardsOut += m.out > 0 ? 1 : 0; }
    console.log(`O823 THE SUM: ${LANDS.length} lands, ${RIDES.length} rides a land through every phase, ${cards} cards with a lane; ${live} live ticks of a lane, ${moved} with a front that is not the told lane, ${out} with the front out of the told lane, on ${cardsOut} cards`);
    expect(live).toBeGreaterThan(0);
    expect(moved).toBeGreaterThan(0);
  });

  for (const land of LANDS) {
    it(`land ${land}, ${RIDES.length} rides through every phase: on every live tick of a lane the capsule that hurts lies inside the capsule that was told`, () => {
      const faults: string[] = [];
      const lines: string[] = [];
      for (const [name, m] of of(land)) {
        lines.push(`${name}: ${m.live} live ticks, ${m.moved} with a front, ${m.out} out${m.out > 0 ? `, at the most ${m.deepest.toFixed(4)} L, ${(m.deepest / m.wide).toFixed(4)} of a lane ${m.wide.toFixed(4)} L wide` : ''}`);
        if (m.out > 0) faults.push(`${m.first}: what hurts reaches out of what was told on ${m.out} of ${m.live} live ticks, at the most ${m.deepest} L`);
      }
      console.log(`O823 land ${land}: ${lines.length > 0 ? lines.join('; ') : 'no lane seen'}`);
      expect(faults.slice(0, SHOWN)).toEqual([]);
    });
  }
});
