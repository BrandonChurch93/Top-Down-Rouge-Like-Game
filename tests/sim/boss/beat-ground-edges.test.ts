// THREE EDGES OF A SIGNATURE'S GROUND (src/sim/boss/beat.ts: keepGround, layGround), found by the sweep the
// lead asked for (br176 of Dec 10, 2026, 3:28 PM MT: "a sweep of small changes over your own src against its
// fast tests: name each change no test catches and write the missing test, tests alone").
//
// The sweep: every small change of one sign of beat.ts from keepGround to the end of layGround, one at a
// time, against the fast tests that read beat.ts. Three of sixty-two stood with every fast test green (and
// with tests/sim/boss/beat-ground-tell.test.ts, which watches the built signatures and lays no ground of its
// own). Each is held here, on the Marksman's fixture with a signature of the test's own that answers the
// role's `flown` once with a ground (as tests/sim/boss/beat-travel-mouth.test.ts lays its grounds):
//   1. A WAY OF NO LENGTH (beat.ts, keepGround: "a mark that travels laid as the piece of its lane of this
//      tick", asked only of a lane with a length): a mark sent from a place to the same place, as a shot and
//      as a roll, is through its whole life the mark as it was laid, shape for shape (the change: it was laid
//      anew on each tick as a piece of a lane with no bearing);
//   2. SHARED GROUND THAT STAYS, WITH MARKS THAT TRAVEL (Ground.shared: "they are one group, the first
//      mark's"; Ground.travels: "It is no ground that stays: no lingering clock is laid on it"): every mark
//      that travels is of the first mark's group, the first of them too (the change: all but the first);
//   3. A TELL OF NO LENGTH, NOT `told`, WITH A MARK THAT STAYS BESIDE ONE THAT TRAVELS (layGround's PICK: "a
//      mark of the same ground that does not travel keeps its tick: laid with a tell of no length it is 'tell'
//      on this tick and live on the next"): the mark that travels is live on the tick it is laid, the mark
//      that stays is 'tell' on it and live on the next (the change: both live at once).
// No number of the game is typed here: the ground's seconds and lengths are the test's own stand-ins.
import { describe, expect, it, vi } from 'vitest';
import { TAU, hypot } from '../../../src/core/math';
import type { AnyShape, Hazard, Vec } from '../../../src/sim/contract/index';
import type { Ground, Travel } from '../../../src/sim/boss/beat';
import { marksman } from '../../../src/sim/boss/marksman';
import type { MarksmanKit, MarksmanSeams } from '../../../src/sim/boss/marksman';
import { at, fightOf, loopOf, rideTo, roleFixture, tick, toldOfLane, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';

/**
 * The time limit of every test of this file, in the machine's milliseconds: a named number of its own (the
 * lead's rule 1 of Dec 4, 2026, 1:22 AM MT). These tests ride the role's fixture, not the real loop, for a
 * loop or two, and read no carried file. No number of the game.
 */
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

/** The test's own seconds and lengths of its ground: stand-ins, no number of the game. */
const T = { tell: 1 / 2, life: 1 / 4, wide: 1 };
/** The name of the test's own ground: no card's. */
const NAME = 'a shard of the test';
const NONE = 0;
const ONE = 1;
const TWICE = 2;

type F = RoleFixture<MarksmanKit>;
const fixture = (seams: MarksmanSeams): F =>
  roleFixture((frame) => marksman(frame, [{ land: fightOf('Marksman', false).land, role: 'Marksman', name: 'a test', key: 'test', seams }]), 'Marksman', false);
const middle = (f: F): Vec => ({ x: f.fight.ring!.x, y: f.fight.ring!.y });
const marksOf = (f: F): Hazard[] => f.state.hazards.filter((h) => h.attack === NAME);

/** The rider keeps the role's own keep from the Marksman, on its side of the ring's middle (tests/sim/boss/marksman.test.ts, `park`). */
function park(f: F): void {
  const b = f.body.pos;
  const m = middle(f);
  const far = hypot(m.x - b.x, m.y - b.y);
  const keep = f.data.number('marksman.keep_L');
  rideTo(f, far > NONE ? { x: b.x + ((m.x - b.x) * keep) / far, y: b.y + ((m.y - b.y) * keep) / far } : { x: b.x + keep, y: b.y });
}

/** Two lanes across the ring's middle, each its own way, and a place that stays: the test's own (as beat-travel-mouth.test.ts). */
function lanesOf(f: F): { ends: { from: Vec; to: Vec }[]; still: Vec } {
  return { ends: [NONE, ONE].map((k) => ({ from: at(middle(f), TWICE + k, ONE), to: at(middle(f), TWICE + k + TAU / TWICE, TWICE) })), still: at(middle(f), TWICE + TWICE, TWICE) };
}
const capsuleOf = (e: { from: Vec; to: Vec }) => toldOfLane({ kind: 'capsule', x0: e.from.x, y0: e.from.y, x1: e.to.x, y1: e.to.y, r: T.wide / TWICE });
const circleAt = (p: Vec): AnyShape => ({ kind: 'circle', x: p.x, y: p.y, r: T.wide / TWICE });

/** What one mark of the ground was on a tick. */
interface Seen { tick: number; id: number; phase: string; shape: AnyShape; group: number | undefined; liveAt: number; endAt: number }

/**
 * A fight whose signature answers the role's `flown` once with the ground `make` gives (the Marksman asks it
 * on the tick a line's strike is over; `late`: only once it holds): played, the rider parked, to the tick
 * the ground is laid, then on to two ticks after its life's end. Gives the tick it was laid on and what each
 * of its marks was on every tick from that one.
 */
function play(make: (f: F) => Ground, late?: (f: F) => boolean): { f: F; laidOn: number; seen: Seen[]; ids: number[] } {
  const seams: MarksmanSeams = {};
  const f = fixture(seams);
  let askedOn = -ONE;
  seams.flown = () => {
    if (askedOn >= NONE || (late !== undefined && !late(f))) return null;
    askedOn = f.state.clock.tick;
    return make(f);
  };
  until(f, () => {
    park(f);
    return askedOn >= NONE;
  }, 'the end of a line that struck');
  const laid = marksOf(f);
  expect(laid.length, 'the ground was laid').toBeGreaterThan(NONE);
  const seen: Seen[] = [];
  const read = (): void => {
    for (const h of marksOf(f)) seen.push({ tick: f.state.clock.tick, id: h.id, phase: h.phase, shape: structuredClone(h.shape) as AnyShape, group: h.group, liveAt: h.liveAt, endAt: h.endAt });
  };
  read();
  const endAt = laid[NONE]!.endAt;
  while (f.state.clock.tick < endAt + TWICE) {
    park(f);
    tick(f);
    read();
  }
  return { f, laidOn: askedOn, seen, ids: laid.map((h) => h.id) };
}

describe('three edges of a signature\'s ground (beat.ts, keepGround and layGround; ENEMIES-bosses.md l.155, l.156, l.158)', () => {
  for (const as of ['shot', 'roll'] as const) {
    it(`1. a mark sent from a place to the same place, as a ${as}: through its whole life it is the mark as it was laid`, () => {
      let mark: AnyShape = circleAt({ x: NONE, y: NONE });
      const { seen, ids } = play((fx) => {
        const here = lanesOf(fx).still;
        mark = circleAt(here);
        fx.answer = () => true;
        return { name: NAME, class: 'Graze', tellS: T.tell, lifeS: T.life, once: true, marks: [mark], travels: { from: { ...here }, to: { ...here }, wideL: T.wide, as } };
      });
      expect(ids).toHaveLength(ONE);
      const live = seen.filter((s) => s.phase === 'live');
      expect(live.length, 'it was live for more than two ticks').toBeGreaterThan(TWICE);
      for (const s of seen.filter((x) => x.phase !== 'spent')) expect(s.shape, `tick ${s.tick}, ${s.phase}`).toEqual(mark);
    });
  }

  it('2. shared ground that stays, with two marks that travel: each mark that travels is of the first mark\'s group, the first of them too', () => {
    const { f, laidOn, seen, ids } = play((fx) => {
      const lanes = lanesOf(fx);
      fx.answer = () => true;
      return {
        name: NAME, class: 'Graze', tellS: T.tell, lifeS: T.life, once: false, shared: true,
        marks: [circleAt(lanes.still), ...lanes.ends.map(capsuleOf)],
        travels: lanes.ends.map((e): Travel => ({ from: { ...e.from }, to: { ...e.to }, wideL: T.wide, as: 'roll' })),
      };
    });
    expect(ids).toHaveLength(ONE + TWICE);
    const [first, ...travel] = ids as [number, number, number];
    for (const id of travel) {
      const rows = seen.filter((s) => s.id === id);
      expect(rows.length, `mark ${id}: a row on each tick ridden, from the tick it is laid on`).toBe(f.state.clock.tick - laidOn + ONE);
      for (const s of rows) expect(s.group, `mark ${id}, tick ${s.tick}`).toBe(first);
    }
  });

  it('3. a tell of no length, not told, a mark that stays beside one that travels: the one that travels is live on the tick it is laid; the one that stays is \'tell\' on it and live on the next', () => {
    const { laidOn, seen, ids } = play((fx) => {
      const lanes = lanesOf(fx);
      const end = lanes.ends[NONE]!;
      // A tell of no length leaves the knight no time to leave: the way-out check is answered by the test.
      fx.answer = () => true;
      return {
        name: NAME, class: 'Graze', tellS: NONE, lifeS: T.life, once: true,
        marks: [circleAt(lanes.still), capsuleOf(end)],
        travels: { from: { ...end.from }, to: { ...end.to }, wideL: T.wide, as: 'roll' },
      };
      // A tell of no length is none only after the first loop (role.ts, tellSeconds: the first loop's is longer).
    }, (fx) => loopOf(fx).loop >= ONE);
    expect(ids).toHaveLength(TWICE);
    const [stays, travels] = ids as [number, number];
    const on = (id: number, t: number): Seen => seen.find((s) => s.id === id && s.tick === t)!;
    expect(on(stays, laidOn).liveAt, 'no tell: its life begins on the tick it is laid').toBe(laidOn);
    expect(on(travels, laidOn).phase, 'the mark that travels, on the tick it is laid').toBe('live');
    expect(on(stays, laidOn).phase, 'the mark that stays, on the tick it is laid').toBe('tell');
    expect(on(stays, laidOn + ONE).phase, 'the mark that stays, on the next tick').toBe('live');
  });
});
