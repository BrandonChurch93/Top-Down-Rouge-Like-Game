/**
 * A helper's blow that is told and not yet laid when the helpers' window shuts (ENEMIES-lords.md l.41).
 *
 *   "Reserve one helper at a time through its full regular tell, strike and recovery ...; no reservation
 *    crosses the next lord tell."
 *   "Outside that window helpers never attack, deal contact damage or block the rider's escape."
 *
 * FOUND on the real loop (the lords' builder, Dec 9, 2026): the helper let go may begin the tell of a card
 * that lays no mark (the Cut-in of a Dire Wolf) on the last tick of the post-call rest. The frame stopped at
 * the window's shut only a helper whose own hazard stood, so this one was not stopped: its tell ran on and
 * its strike was laid, live, while the lord approached for his next tell. The contract says such a blow
 * before it is laid (EnemiesModule.toldBlows: "A blow that is told and not yet laid").
 *
 * The rides are the real loop's (union-ride.ts), a lord a ride, the three phases through: nothing is laid
 * by the test but the knight's steer and the hit that takes the lord to his next gate.
 *
 * And what the lord's own way-out check stands on (frame.ts, `answerable`: it asks a way out of his own marks
 * and reads no mark of another owner): on these rides no hazard but his own stands unspent on a tick he
 * tells or strikes, in any of the lands, with helpers or with none.
 */
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { lordOf } from '../../../../src/sim/boss/lords/index';
import { LANDS, lordRide } from './union-ride';

/** A file of real-loop rides names its own time limit. A test's own number. */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS, hookTimeout: FILE_LIMIT_MS });

/** The ticks ridden in a phase before the lord is taken to his next gate. A test's own number. */
const PHASE_TICKS = 7200;
/** The knight rides in for this many ticks, then stands for as many, over and over. A test's own number. */
const TURN_TICKS = 300;
/**
 * Further lengths of that turn, ridden on the lands whose lord calls helpers. The case of the second test
 * falls on ONE tick (a helper begins a tell of a card that lays no mark on the last tick the window is open),
 * so whether a ride sees it rests on every step the helpers walked before it. One turn length saw it until the
 * helpers' walk moved (the enemies' builder's movers, Dec 10, 2026: the ride of 300 then came no nearer than
 * some ticks before a shut, and the case stood unseen though the frame was as it was). So the case is looked
 * for on more than one ride, and every clause below is held on each of them. A test's own numbers.
 */
const MORE_TURNS = [240, 450];

interface Stopped {
  tick: number;
  helper: number;
  /** The tick its blow was said to be laid, by the enemies' word on the tick of the shut. */
  liveAt: number;
  stunUntil: number;
  holdAttackUntil: number;
}

interface Seen {
  land: number;
  /** The turn length of the ride. */
  turn: number;
  helper: string;
  /** The times the helpers' window shut. */
  shuts: number;
  /** Each helper whose told blow stood on the tick the window shut. */
  told: Stopped[];
  /** Each tick the window was shut and a helper's hazard stood unspent: the first few, in words. */
  outside: string[];
  /** How many such ticks there were. */
  outsideTicks: number;
}

interface Alone {
  land: number;
  /** The ticks the lord told or struck. */
  ticks: number;
  /** Each such tick a hazard of another owner than the boss stood unspent: the first few, in words. */
  others: string[];
}

const seen: Seen[] = [];
const alone: Alone[] = [];

beforeAll(() => {
  for (const land of LANDS) for (const turn of [TURN_TICKS, ...MORE_TURNS]) {
    const r = lordRide(land, 1);
    const helpers = lordOf(r.ctx, land).helpers;
    if (turn !== TURN_TICKS && helpers === null) continue;
    const s: Seen = { land, turn, helper: helpers?.name ?? '', shuts: 0, told: [], outside: [], outsideTicks: 0 };
    const a: Alone = { land, ticks: 0, others: [] };
    let was = false;
    for (let phase = 1; phase <= r.phases && r.state.boss !== null; phase += 1) {
      for (let i = 0; i < PHASE_TICKS; i += 1) {
        r.step(i % (turn * 2) < turn ? 'in' : 'still');
        if (r.state.boss === null) break;
        const own = r.own();
        const tick = r.state.clock.tick;
        const ids = new Set(own.helpers.map((h) => h.id));
        if (own.step === 'tell' || own.step === 'strike') {
          a.ticks += 1;
          const others = r.state.hazards.filter((h) => h.owner !== 'boss' && h.phase !== 'spent');
          if (others.length > 0 && a.others.length < 4) a.others.push(`tick ${tick}, his ${own.step} of ${own.card}: ${others.map((m) => `${m.attack} of ${m.owner} ${m.ownerId}, ${m.phase}`).join(', ')}`);
        }
        if (was && !own.window) {
          s.shuts += 1;
          for (const blow of r.ctx.modules.enemies.toldBlows?.(r.state, r.ctx) ?? []) {
            if (!ids.has(blow.ownerId)) continue;
            const e = r.state.enemies.find((x) => x.id === blow.ownerId)!;
            s.told.push({ tick, helper: e.id, liveAt: blow.liveAt, stunUntil: e.stunUntil, holdAttackUntil: e.holdAttackUntil ?? 0 });
          }
        }
        was = own.window;
        if (own.window) continue;
        const marks = r.state.hazards.filter((h) => ids.has(h.ownerId) && h.phase !== 'spent');
        if (marks.length === 0) continue;
        s.outsideTicks += 1;
        if (s.outside.length < 4) s.outside.push(`tick ${tick}, the lord in his ${own.step} of ${own.card}: ${marks.map((m) => `${m.attack} ${m.phase} ${m.liveAt} to ${m.endAt}`).join(', ')}`);
      }
      if (r.state.boss === null) break;
      if (phase < r.phases) {
        r.strike();
        r.until(() => r.own().step !== 'break', 'the end of the break');
      }
    }
    if (turn === TURN_TICKS) alone.push(a);
    if (helpers !== null) seen.push(s);
  }
});

describe('a helper\'s told blow at the shut of the helpers\' window (ENEMIES-lords.md l.41)', () => {
  it('the lords who call helpers are ridden, more than one, and each ride sees the window shut', () => {
    expect(new Set(seen.map((s) => s.land)).size).toBeGreaterThan(1);
    for (const s of seen) expect(s.shuts, `land ${s.land}, a turn of ${s.turn}`).toBeGreaterThan(0);
  });

  it('a ride sees the case: a helper in the tell of a card that lays no mark on the tick the window shuts', () => {
    expect(seen.flatMap((s) => s.told).length).toBeGreaterThan(0);
  });

  it('"no reservation crosses the next lord tell": that helper is stopped to the end of its hold, before its blow is laid', () => {
    for (const s of seen) {
      for (const t of s.told) {
        const where = `land ${s.land}, a turn of ${s.turn}, the ${s.helper} ${t.helper} at tick ${t.tick}`;
        expect(t.stunUntil, `${where}: stopped to the end of its hold`).toBeGreaterThanOrEqual(t.holdAttackUntil);
        expect(t.holdAttackUntil, `${where}: the hold stands past the shut`).toBeGreaterThan(t.tick);
        expect(t.liveAt, `${where}: the blow is said for no tick before the hold ends`).toBeGreaterThanOrEqual(t.holdAttackUntil);
      }
    }
  });

  it('"Outside that window helpers never attack": on no tick the window is shut does a helper\'s hazard stand unspent', () => {
    for (const s of seen) expect(s.outside, `land ${s.land}, a turn of ${s.turn}, the ${s.helper}: ${s.outsideTicks} ticks`).toEqual([]);
  });
});

describe('what a lord\'s way-out check stands on: his tells and strikes are alone on the field', () => {
  it('every lord is ridden, and tells and strikes on his ride', () => {
    expect(alone.map((a) => a.land)).toEqual(LANDS);
    for (const a of alone) expect(a.ticks, `land ${a.land}`).toBeGreaterThan(0);
  });

  it('on no tick a lord tells or strikes does a hazard of another owner than the boss stand unspent', () => {
    for (const a of alone) expect(a.others, `land ${a.land}`).toEqual([]);
  });
});
