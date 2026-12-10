// THE SWING OF THE RAISED WINGS BETWEEN THE GAITS, SLOWED (the lead's order of Dec 9, 2026, 4:26 PM MT, kp3 (2), on the
// sheet of the halt, the gallop and the halt: `THE SNAP of the wing between raised and laid, inside the 5 steps of the
// setting off and the 4 of the stop, is cured now and not shown first: a pop you name yourself is not kept for Brandons
// eye. Slow the swing in the rig (the time is your pick), a failing test first, the gait keys untouched`; and his
// ruling R54 of 4:37 PM MT: `The scene keeps the memory, as turnFrom and sweepAt were: one optional word on the item
// of the rider for the step at which he last set off or stopped ... read by no rule; the swing is a plain function of
// that step and sink.now, with the time of the swing in the rig, your pick, marked ... The first line of the painter
// stays as it is`).
// The rules bring him to the whole riding speed over `rider_accel_s` and to a stand over `rider_stop_s`, and the
// wings of Holy stage 3 turned between laid and raised with that speed alone: the whole swing inside those steps.
// Now the rig tells a length of the swing (`wing.raised.swingS`, the painter's eye, no number of the game) and the
// item a tick (`gaitFrom`: the tick a whole swing to the gait he is in would have begun for the wings to stand where
// they stand now; the scene's count), and the painter lays the three pictures by that tick and the sink's alone. The
// painter keeps nothing: a picture drawn cold, or the pictures of a ride drawn in any order, are those of the ride.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { settingNumber } from '../../../src/data/index';
import { stepHz } from '../../../src/sim/contract/ticks';
import { FLAG } from '../../../src/world/index';
import * as riderOwn from '../../../src/world/rider/index';
import { HOLY, MOUNT, poseAt, riderPainter, riderPlan } from '../../../src/world/rider/index';
import type { FrameBook } from '../../../src/world/rider/index';
import rig from '../../../src/world/rider/rig.json';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own, and none stands on
// vitest's. This file's tests read carried files and ride no loop of the rules.
const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const ROOT = join(__dirname, '..', '..', '..');
type Place = [number, number, number];
type Raised = { fromStage: number; near: string; far: string; ring: string; swingS?: number; at: Record<string, Record<string, Place>>; stop: Record<string, Place>; sweep: Record<string, Record<string, Place>>; sweepStop: Record<string, Place> };
const wing = (rig as unknown as { wing: { cueS: number; beat: [string, number][]; raised: Raised } }).wing;
const raised = wing.raised;
const NAMES = [raised.far, raised.near, raised.ring];
const HIGH = `${HOLY}${raised.fromStage}`;
const HZ = stepHz();
/** The swing's length in the rules' ticks, as the rig tells it. */
const SWING = (raised.swingS ?? Number.NaN) * HZ;
/** The ticks the rules take to bring him to the whole riding speed, and to a stand. */
const ACCEL = Math.ceil(settingNumber('rider_accel_s') * HZ), STOP = Math.ceil(settingNumber('rider_stop_s') * HZ);
const RIDE = riderPlan().rideSpeed;
/** The near wing's whole turn between laid and raised: the rig's `stop` of it. */
const WHOLE = raised.stop[raised.near]![2];
const smooth = (share: number): number => share * share * (3 - 2 * share);
/** The fastest step of a smooth swing of the rig's length, a share of the whole a tick (the slope of a smooth step in its middle). */
const FASTEST = 3 / 2 / SWING;
const NIGH = 1e-9;
/** The word of the rider's item the swing is told by (src/contracts/world.ts). */
type Told = Partial<WorldItem> & { gaitFrom?: number };

const item = (over: Told = {}): WorldItem => ({ kind: 'rider', id: 0, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: HIGH, form: '', t: 0, value: 1, flags: 0, ...over });
type Laid = { by: 'picture' | 'shapeOf'; frame: string; x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number };
const every: FrameBook = () => ({ wL: 1, hL: 2, ax: 0.5, ay: 0.9 });
type Draw = (over: Told, now: number, sinceEnd?: number) => Laid[];
/** ONE painter, as the game names it once: every call is a draw at the sink's tick `now`. */
const painter = (): Draw => {
  const one = riderPainter(every);
  return (over, now, sinceEnd) => {
    const laid: Laid[] = [];
    const sink: WorldSink = { now, ...(sinceEnd === undefined ? {} : { sinceEnd }), add: () => { throw new Error('the painted rider lays no stand-in shape'); }, picture: (frame, x, y, sx, sy, rot, tint, alpha) => { laid.push({ by: 'picture', frame, x, y, sx, sy, rot, tint, alpha }); }, shapeOf: (frame, x, y, sx, sy, rot, tint, alpha) => { laid.push({ by: 'shapeOf', frame, x, y, sx, sy, rot, tint, alpha }); } };
    one(item(over), sink);
    return laid;
  };
};
/** One draw of a painter that has drawn nothing before: a still. */
const cold: Draw = (over, now, sinceEnd) => painter()(over, now, sinceEnd);
const of = (laid: Laid[], name: string): Laid => laid.filter((l) => l.by === 'picture' && l.frame === `${MOUNT}/${name}`)[0]!;
const keyAt = (over: Told, now: number): string => poseAt(item(over), now).state;
/**
 * How far the wings are raised on a draw, a share (none: laid as at the whole riding speed; whole: raised as at a
 * stand), read off the near wing's turn: on a key of the gallop the rig's `stop` is added by it, on a key of the halt
 * taken off by what is left of it.
 */
const raise = (laid: Laid[], key: string): number => {
  const more = (of(laid, raised.near).rot - raised.at[key]![raised.near]![2]) / WHOLE;
  return rig.halt.includes(key) ? 1 + more : more;
};
/** Where a picture lies from the horse's own place, and its turn. */
const placed = (laid: Laid[], key: string, name: string): Place => { const h = of(laid, `horse-${key}`), g = of(laid, name); return [g.x - h.x, g.y - h.y, g.rot]; };
/** His speed `k` ticks after the steering is given from a stand, and `k` ticks after it is let go at the whole speed. */
const up = (k: number): number => RIDE * Math.min(1, Math.max(0, k) / ACCEL), down = (k: number): number => RIDE * Math.max(0, 1 - Math.max(0, k) / STOP);
/** The painter's own function of the swing (src/world/rider/index.ts). */
const wingRaised = (halted: boolean, slack: number, from: number | undefined, now: number): number => (riderOwn as unknown as { wingRaised: (halted: boolean, slack: number, from: number | undefined, now: number) => number }).wingRaised(halted, slack, from, now);
const T = 400;
/**
 * A RIDE AS THE SCENE TELLS IT: a speed a tick from tick `T` on, he standing before it, and the item's `gaitFrom` by
 * the contract's words: on a tick where he stands and did not, or rides and did not, the tick a whole swing to that
 * gait would have begun for the wings to stand where they stand: the tick itself where no swing was running, earlier
 * by what the unfinished swing before it still lacked.
 */
const ride = (speeds: number[], rode = false): Told[] => {
  // `rode`: he has ridden at the whole speed long since, and the item tells the tick of that setting off
  let from: number | undefined = rode ? T - 10 * Math.ceil(SWING) : undefined, stood = !rode;
  return speeds.map((speed, i) => {
    const tick = T + i, stands = speed === 0;
    if (stands !== stood) { from = from === undefined ? tick : tick - SWING + Math.min(SWING, tick - from); stood = stands; }
    return { speed, ...(from === undefined ? {} : { gaitFrom: from }) };
  });
};
const LAST = (): number => Math.ceil(SWING) + ACCEL + STOP + 3;
/** A stand, then the steering given: he rides from tick T + 1. The rows of the ride from T on. */
const setOff = (): Told[] => ride(Array.from({ length: LAST() + 1 }, (_, k) => up(k)));
/** A gallop at the whole speed long since, then the stick let go at tick T: he stands from tick T + STOP. */
const comeToStand = (): Told[] => ride(Array.from({ length: LAST() + 1 }, (_, k) => down(k)), true);
/** The shares the wings are raised on every tick of a ride, each drawn cold. */
const shares = (rows: Told[]): number[] => rows.map((row, k) => raise(cold(row, T + k), keyAt(row, T + k)));

describe('the swing of the raised wings between the gaits as the rig tells it', () => {
  it('has a length of its own, the marks\' pick, longer than the rules take to bring him to the whole speed and longer than they take to bring him to a stand', () => {
    const marks = JSON.parse(readFileSync(join(ROOT, 'assets-src/mount-destrier/holy-three-rig-marks.json'), 'utf8')) as { swing?: { seconds?: number } };
    expect(raised.swingS).toBe(marks.swing?.seconds);
    expect(SWING).toBeGreaterThan(ACCEL);
    expect(SWING).toBeGreaterThan(STOP);
  });

  it('joins where the key changes: a whole `stop` on a key of the gallop is each wing\'s own turn on the keys of the halt', () => {
    for (const n of [raised.near, raised.far]) for (const g of rig.gallop) for (const h of rig.halt) expect(raised.at[g]![n]![2] + raised.stop[n]![2], `${n} ${g} ${h}`).toBeCloseTo(raised.at[h]![n]![2], 4);
  });
});

describe('how far the wings are raised (wingRaised): a plain function of the item\'s tick and the sink\'s', () => {
  beforeEach(() => { expect(SWING, 'the rig tells no length of the swing').toBeGreaterThan(0); });

  it('is whole at a stand and the share of his speed lost at a ride where the item tells no tick: as before', () => {
    expect(wingRaised(true, 0, undefined, T)).toBe(1);
    for (const slack of [0, 1 / 4, 1 / 2, 3 / 4]) expect(wingRaised(false, slack, undefined, T)).toBe(slack);
  });

  it('runs at a stand from laid to raised, and at a ride from raised to laid, over the swing\'s ticks from the item\'s tick: nothing done on that tick, all done on the swing\'s last and after it', () => {
    for (let k = -3; k <= SWING + 3; k++) {
      const done = smooth(Math.min(1, Math.max(0, k / SWING)));
      expect(wingRaised(true, 0, T, T + k), `stand ${k}`).toBeCloseTo(done, 12);
      expect(wingRaised(false, 0, T, T + k), `ride ${k}`).toBeCloseTo(1 - done, 12);
    }
    expect(wingRaised(true, 0, T, T)).toBe(0);
    expect(wingRaised(true, 0, T, T + SWING)).toBe(1);
    expect(wingRaised(false, 0, T, T + SWING)).toBe(0);
  });

  it('follows the item\'s tick and not his speed where a tick is told: a ride that slows keeps the wings on their swing', () => {
    for (const slack of [1 / 4, 1 / 2, 3 / 4]) for (const k of [0, 1, Math.floor(SWING / 2), Math.ceil(SWING)]) expect(wingRaised(false, slack, T, T + k), `${slack} ${k}`).toBe(wingRaised(false, 0, T, T + k));
  });

  it('starts and ends slowly: its first tick and its last move it less than its middle tick (the curve of a smooth step, a form)', () => {
    const at = (k: number): number => wingRaised(true, 0, T, T + k);
    const mid = Math.floor(SWING / 2);
    expect(at(1) - at(0)).toBeLessThan(at(mid + 1) - at(mid));
    expect(at(SWING) - at(SWING - 1)).toBeLessThan(at(mid + 1) - at(mid));
  });

  it('runs on between two ticks by the part of the tick: a draw between ticks stands between the two ticks\' own', () => {
    const k = Math.floor(SWING / 2);
    const a = wingRaised(true, 0, T, T + k), half = wingRaised(true, 0, T, T + k + 1 / 2), b = wingRaised(true, 0, T, T + k + 1);
    expect(half).toBeGreaterThan(a);
    expect(half).toBeLessThan(b);
  });
});

describe('the painter of a ride as the scene tells it: the wings swing over the rig\'s length', () => {
  beforeEach(() => { expect(SWING, 'the rig tells no length of the swing').toBeGreaterThan(0); });

  it('lays the wings down over the swing\'s whole length when the steering is given at a stand: still raised by more than half on the tick he reaches the whole speed, laid on the swing\'s last tick and not before', () => {
    const got = shares(setOff());
    expect(got[0]).toBeCloseTo(1, 9);
    expect(got[1]).toBeCloseTo(1, 9);
    expect(got[ACCEL]!).toBeGreaterThan(1 / 2);
    for (let k = 2; k < 1 + SWING; k++) { expect(got[k]!, `tick ${k}`).toBeGreaterThan(0); expect(got[k]!, `tick ${k}`).toBeLessThan(got[k - 1]!); }
    for (let k = 1 + Math.ceil(SWING); k < got.length; k++) expect(got[k]!, `tick ${k}`).toBeCloseTo(0, 9);
  });

  it('raises them over the swing\'s whole length from the tick he stands when the stick is let go: laid while he still rides, raised whole on the swing\'s last tick and not before', () => {
    const got = shares(comeToStand());
    for (let k = 0; k <= STOP; k++) expect(got[k]!, `tick ${k}`).toBeCloseTo(0, 9);
    for (let k = STOP + 1; k < STOP + SWING; k++) { expect(got[k]!, `tick ${k}`).toBeLessThan(1); expect(got[k]!, `tick ${k}`).toBeGreaterThan(got[k - 1]!); }
    for (let k = STOP + Math.ceil(SWING); k < got.length; k++) expect(got[k]!, `tick ${k}`).toBeCloseTo(1, 9);
  });

  it('turns the near wing on no tick further than the fastest step of a smooth swing of that length, down as up: no snap', () => {
    for (const [name, got] of [['setting off', shares(setOff())], ['stop', shares(comeToStand())]] as const) {
      expect(got.length).toBeGreaterThan(SWING);
      for (let k = 1; k < got.length; k++) expect(Math.abs(got[k]! - got[k - 1]!), `${name}, tick ${k}`).toBeLessThanOrEqual(FASTEST + NIGH);
    }
  });

  it('moves the far wing and the ring by the same share as the near wing on every tick of the swing, on the keys of the gallop and of the halt', () => {
    for (const rows of [setOff(), comeToStand()]) {
      rows.forEach((row, k) => {
        const l = cold(row, T + k), key = keyAt(row, T + k);
        const share = raise(l, key), added = rig.halt.includes(key) ? share - 1 : share;
        for (const n of NAMES) {
          const [x, y, rot] = raised.at[key]![n]!, [dx, dy, drot] = raised.stop[n]!;
          const [gx, gy, grot] = placed(l, key, n);
          expect(gx, `${n} ${k}`).toBeCloseTo(x + dx * added, 9);
          expect(gy, `${n} ${k}`).toBeCloseTo(y + dy * added, 9);
          expect(grot, `${n} ${k}`).toBeCloseTo(rot + drot * added, 9);
        }
      });
    }
  });

  it('turns the wings back from where they stand when his gait changes inside a swing, the item\'s tick counted as the contract says: no tick moves them further than the fastest step, and they end raised', () => {
    const back = Math.floor(SWING / 3);
    const speeds = [...Array.from({ length: back + 1 }, (_, k) => up(k)), ...Array.from({ length: Math.ceil(SWING) + STOP + 2 }, (_, k) => up(back) * down(k + 1) / RIDE)];
    const got = shares(ride(speeds));
    const low = Math.min(...got);
    expect(low).toBeGreaterThan(0);
    expect(low).toBeLessThan(1);
    for (let k = 1; k < got.length; k++) expect(Math.abs(got[k]! - got[k - 1]!), `tick ${k}`).toBeLessThanOrEqual(FASTEST + NIGH);
    expect(got[got.length - 1]).toBeCloseTo(1, 9);
  });

  it('carries the beat of a sweep with the swing: what the rig\'s `sweepStop` adds to a key of the gallop goes by the share the wings are raised', () => {
    const cue = wing.cueS * HZ, whole = Math.ceil(wing.beat[0]![1] * cue);
    setOff().forEach((row, k) => {
      const key = keyAt(row, T + k);
      const a = cold(row, T + k), b = cold({ ...row, sweepAt: T + k - whole }, T + k);
      const share = raise(a, key), added = rig.halt.includes(key) ? share - 1 : share;
      for (const n of NAMES) {
        const [sx, sy, srot] = raised.sweep[key]![n]!, [mx, my, mrot] = raised.sweepStop[n]!;
        const [ax, ay, arot] = placed(a, key, n), [bx, by, brot] = placed(b, key, n);
        expect(bx - ax, `${n} ${k}`).toBeCloseTo(sx + mx * added, 9);
        expect(by - ay, `${n} ${k}`).toBeCloseTo(sy + my * added, 9);
        expect(brot - arot, `${n} ${k}`).toBeCloseTo(srot + mrot * added, 9);
      }
    });
  });
});

describe('the painter keeps nothing: a picture is the state\'s and the tick\'s, in whatever order it is drawn', () => {
  beforeEach(() => { expect(SWING, 'the rig tells no length of the swing').toBeGreaterThan(0); });

  it('lays a ride drawn its even ticks first and its odd ticks after (the house rule of the films), and a ride drawn backwards, as the ride drawn tick by tick, and a still drawn cold as the tick of the ride', () => {
    const rows = setOff();
    expect(shares(rows).some((share) => share > 1 / 4 && share < 3 / 4)).toBe(true);
    const inOrder = painter(), twoPasses = painter(), backwards = painter();
    const straight = rows.map((row, k) => inOrder(row, T + k));
    const passes: Laid[][] = [];
    for (const odd of [0, 1]) rows.forEach((row, k) => { if (k % 2 === odd) passes[k] = twoPasses(row, T + k); });
    const back: Laid[][] = [];
    for (let k = rows.length - 1; k >= 0; k--) back[k] = backwards(rows[k]!, T + k);
    rows.forEach((row, k) => {
      expect(passes[k], `two passes, tick ${k}`).toEqual(straight[k]);
      expect(back[k], `backwards, tick ${k}`).toEqual(straight[k]);
      expect(cold(row, T + k), `cold, tick ${k}`).toEqual(straight[k]);
    });
  });

  it('lays the same picture again while the world stands on a tick inside the swing, as under a pause', () => {
    const rows = setOff(), k = 1 + Math.floor(SWING / 2);
    const draw = painter();
    const first = draw(rows[k]!, T + k);
    expect(raise(first, keyAt(rows[k]!, T + k))).toBeGreaterThan(0);
    for (let again = 0; again < 3; again++) expect(draw(rows[k]!, T + k)).toEqual(first);
  });

  it('lays an item that tells no tick as before: raised whole at a stand, and on a key of the gallop by the share of his speed he has lost', () => {
    expect(raise(cold({ speed: 0 }, T), keyAt({ speed: 0 }, T))).toBeCloseTo(1, 9);
    for (const share of [1, 3 / 4, 1 / 2, 1 / 4]) {
      const over = { speed: RIDE * share };
      expect(raise(cold(over, T), keyAt(over, T)), `${share}`).toBeCloseTo(1 - share, 9);
    }
  });

  it('lays the death moment as before: while he falls nothing of the swing is added, whatever tick the item tells', () => {
    const plan = riderPlan();
    const fallen = { state: 'down', stateSince: T, flags: FLAG.down } as Told;
    for (const since of [plan.flashTicks + 1, plan.deathTicks / 2, plan.deathTicks]) {
      expect(poseAt(item(fallen), T + 4, plan, undefined, since).fall, `${since}`).not.toBeNull();
      expect(cold({ ...fallen, gaitFrom: T + 2 }, T + 4, since), `${since}`).toEqual(cold(fallen, T + 4, since));
    }
  });
});
