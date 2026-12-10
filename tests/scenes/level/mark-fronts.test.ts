// A MARK KEPT WHOLE SAYS ITS FRONT (T53, src/contracts/world.ts, WorldItem.part: "five words more carry a
// part, and its keys are told word by word of the printed mark ... The item is the WHOLE mark in every phase
// (Hazard.mark.shape: its places and sizes, to the hazard's last tick), and `part` is what of it hurts,
// copied by the scene from the state of that tick"; the contract builder's mail of Dec 6, 2026, 10:25 AM MT;
// the lead's word of 11:42 AM MT: "The four of sweep-beam-wired wait on your reading of the five words").
// WHAT IS HELD, word by word, the words read from the contract's list by what their front is (markFrontOf of
// src/sim/contract/marks.ts: none is typed here):
//  - a BEAM ('sweep.beam'): `wide` from the tell's first tick (Hazard.mark.wide, as its maker wrote it); on
//    a LIVE item `angle` beside it, the bearing of the capsule that hurts; and the hazard, a capsule spent by
//    its first hit in the strike, is listed as a mark on the ground and never as a missile;
//  - a HEAD ('sweep.head', 'sweep.against.head'): on a LIVE item `angle` and `arc`, the shape's `dir` and
//    `halfAngle`;
//  - a BAND of a fan ('cone.front'): on a LIVE item `angle`, `arc`, `inner` and `outer`;
//  - a BAND of a ring ('ring.front'): on a LIVE item `inner` and `outer`;
//  - "A key that is not named for a word is absent on it": the keys of each part are exactly its word's;
//  - in every phase the item is the printed mark's own, whole; nothing is reckoned from ticks and nothing is
//    laid between two ticks; two marks in one picture say each its own; a mark gone leaves no part behind.
// Not a test of the view: the bed is laid at a view of 1 by name (ZOOM_NONE). Every number is read from the
// data or from the made state; the lengths and angles are the test's own, in the knight's radii and in shares
// of a turn, and are no number of the game.
import { describe, expect, it } from 'vitest';
import { atan2 } from '../../../src/core/math';
import { settingNumber } from '../../../src/data/index';
import type { WorldItem } from '../../../src/contracts/world';
import { DANGER_MARK_KINDS, ZOOM_NONE, addHazard } from '../../../src/sim/contract/index';
import type { AnyShape, Hazard, HazardMark, State } from '../../../src/sim/contract/index';
import { frontStrays, markFamilyOf, markFrontOf } from '../../../src/sim/contract/marks';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { modelLessEdges } from './less-edges';
import { PHASE_1_WINDOWS, aspectOf } from './run';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop (a named number of its own). */
const TEST_MS = 60_000;
const R = settingNumber('rider_body_radius_L');
/**
 * The made marks, in the knight's radii, in shares of a half turn and in ticks: the test's own. `off`: how
 * far the front's middle stands from the whole's, as a share of the whole's half angle; `band`: the front's
 * two radii as shares of the way from the whole's inner to its outer.
 */
const AT = { inner: 1, outer: 6, step: 14, half: 1 / 3, head: 1 / 12, off: 1 / 4, wide: 3 / 4, band: [1 / 4, 3 / 4], span: 30 } as const;

/** The words of a mark kept whole, as the contract's list holds them: every word that has a front. */
const FRONTS = DANGER_MARK_KINDS.filter((k) => markFrontOf(k) !== null);
/** The family whose whole is a ring (src/sim/contract/types.ts, DANGER_MARK_KINDS: 'ring'), read from the list. */
const isRing = (word: string): boolean => markFamilyOf(word) === 'ring';

type Word = HazardMark['kind'];
interface Lay { word: Word; live: boolean; /** The front's middle as a share of the whole's half angle off the whole's middle. */ off?: number }
interface Made { state: State; model: SceneModel; marks: Hazard[] }

/** The part of an item as a painter reads it (src/contracts/world.ts, WorldItem.part). */
const partOf = (o: DrawItem): WorldItem['part'] => (o as unknown as WorldItem).part;

/** The whole mark of a word at the i-th place of the row: a fan, or a ring for the ring's word. */
function wholeOf(state: State, word: Word, i: number): AnyShape {
  const { x, y } = state.rider.pos;
  const at = { x: x + i * AT.step * R, y };
  // A beam's fan begins at its point (src/sim/contract/marks.ts, frontStrays, the round after T53: "a beam's fan
  // begins at its point (`rInner` nought), as the beam does"); every other fan of the row begins off it.
  return isRing(word)
    ? { kind: 'ring', ...at, rInner: AT.inner * R, rOuter: AT.outer * R }
    : { kind: 'sector', ...at, rInner: markFrontOf(word) === 'beam' ? 0 : AT.inner * R, rOuter: AT.outer * R, dir: 0, halfAngle: Math.PI * AT.half };
}

/** The front that hurts inside a whole, by what the word's front is (marks.ts, frontStrays: the rule of each). */
function frontOf(word: Word, whole: AnyShape, off: number): AnyShape {
  const front = markFrontOf(word);
  if (whole.kind === 'ring') return { ...whole, rInner: bandAt(whole, 0), rOuter: bandAt(whole, 1) };
  if (whole.kind !== 'sector') throw new Error(`the made whole of ${word} is a ${whole.kind}`);
  const dir = whole.dir + off * whole.halfAngle;
  if (front === 'beam') {
    // The rules' lane from the fan's point, drawn in at its first end by half its breadth (frontStrays: "`x0`,
    // `y0` half the breadth from the fan's point on the beam's own middle line, so that the round end begins AT
    // the point"); its far end the test's own share of the fan's reach, short of the rim.
    const half = (AT.wide * R) / 2;
    return { kind: 'capsule', x0: whole.x + Math.cos(dir) * half, y0: whole.y + Math.sin(dir) * half, x1: whole.x + Math.cos(dir) * whole.rOuter * AT.wide, y1: whole.y + Math.sin(dir) * whole.rOuter * AT.wide, r: half };
  }
  if (front === 'head') return { ...whole, dir, halfAngle: Math.PI * AT.head };
  return { ...whole, dir, halfAngle: Math.PI * AT.head, rInner: bandAt(whole, 0), rOuter: bandAt(whole, 1) };
}
function bandAt(whole: { rInner: number; rOuter: number }, k: 0 | 1): number {
  return whole.rInner + (whole.rOuter - whole.rInner) * AT.band[k];
}

/** A state whose only hazards are the made marks: each a whole printed mark with its word, live (its front hurts) or in its tell. */
function made(lays: readonly Lay[]): Made {
  const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]), undefined, ZOOM_NONE);
  const state = dev.state;
  const marks = lay(state, lays);
  const model = modelLessEdges();
  model.tick(state, []);
  return { state, model, marks };
}

/** The state's hazards made anew: the made marks alone, in the order given. */
function lay(state: State, lays: readonly Lay[]): Hazard[] {
  state.hazards = [];
  const tick = state.clock.tick;
  const out: Hazard[] = [];
  lays.forEach((f, i) => {
    const whole = wholeOf(state, f.word, i);
    const beam = markFrontOf(f.word) === 'beam';
    const front = frontOf(f.word, whole, f.off ?? AT.off);
    out.push(addHazard(state, {
      ownerId: -1, owner: 'boss', attack: 'a kept mark of the test', class: 'Hit', phase: f.live ? 'live' : 'tell',
      // A beam is spent by its first hit (once), as the Sovereign's is (src/sim/boss/lords/sovereign.ts): with no printed mark it would be a missile.
      shape: f.live ? front : { ...whole }, liveAt: f.live ? tick : tick + AT.span, endAt: tick + AT.span * 2, once: beam, own: {}, tellAt: tick - AT.span,
      mark: { kind: f.word, shape: { ...whole }, from: tick - AT.span, ...(beam ? { wide: AT.wide * R } : {}) },
    }));
  });
  return out;
}

const itemsOf = (list: readonly DrawItem[], h: Hazard): DrawItem[] => list.filter((o) => o.id === h.id && (o.kind === 'hazard' || o.kind === 'warning' || o.kind === 'shot'));

/** The part the contract names for a word, from the hazard as the rules hold it on this tick. */
function wanted(h: Hazard): WorldItem['part'] {
  const front = markFrontOf(h.mark!.kind);
  const s = h.shape;
  const live = h.phase === 'live';
  if (front === 'beam') {
    if (!live) return { wide: h.mark!.wide };
    if (s.kind !== 'capsule') throw new Error('the made beam is no capsule');
    return { wide: h.mark!.wide, angle: atan2(s.y1 - s.y0, s.x1 - s.x0) };
  }
  if (!live) return undefined;
  if (s.kind === 'ring') return { inner: s.rInner, outer: s.rOuter };
  if (s.kind !== 'sector') throw new Error(`the made front is a ${s.kind}`);
  return front === 'head' ? { angle: s.dir, arc: s.halfAngle } : { angle: s.dir, arc: s.halfAngle, inner: s.rInner, outer: s.rOuter };
}

/** An item is the printed mark's own, whole. */
function whole(item: DrawItem, h: Hazard, what: string): void {
  const w = h.mark!.shape;
  if (w.kind === 'sector') expect([item.x, item.y, item.size, item.size2, item.angle, item.arc], what).toEqual([w.x, w.y, w.rOuter, w.rInner, w.dir, w.halfAngle]);
  else if (w.kind === 'ring') expect([item.x, item.y, item.size, item.size2], what).toEqual([w.x, w.y, w.rOuter, w.rInner]);
  else throw new Error(`the made whole is a ${w.kind}`);
}

describe('a mark kept whole says its front (WorldItem.part, the five words of T53)', () => {
  it('the contract names words with a front of each kind, and the made marks break none of its rule', () => {
    expect(new Set(FRONTS.map((w) => markFrontOf(w)))).toEqual(new Set(['beam', 'head', 'band']));
    expect(FRONTS.some(isRing)).toBe(true);
    for (const word of FRONTS) for (const live of [true, false]) expect(frontStrays(made([{ word, live }]).marks[0]!), `${word}, live ${live}`).toEqual([]);
  }, TEST_MS);

  it('RED FIRST: a live mark of each word is one item on the ground, the whole printed mark with its word, and `part` is the front that hurts, with the keys of its word and no other', () => {
    for (const word of FRONTS) {
      const m = made([{ word, live: true }]);
      const h = m.marks[0]!;
      for (const share of [0, 1 / 2, 1]) {
        const what = `${word}, the picture at ${share}`;
        const items = itemsOf(m.model.list(m.state, share), h);
        expect(items.map((o) => o.kind), what).toEqual(['hazard']);
        const item = items[0]!;
        expect(item.mark, what).toBe(word);
        expect(item.form, what).toBe('live');
        whole(item, h, what);
        const part = partOf(item);
        const want = wanted(h)!;
        expect(part, what).toEqual(want);
        // "A key that is not named for a word is absent on it."
        expect(Object.keys(part!).sort(), what).toEqual(Object.keys(want).sort());
      }
    }
  }, TEST_MS);

  it('in the tell: a beam says its breadth from the first tick and no way; every other word carries none', () => {
    for (const word of FRONTS) {
      const m = made([{ word, live: false }]);
      const h = m.marks[0]!;
      const items = itemsOf(m.model.list(m.state, 0), h);
      expect(items.map((o) => o.kind), word).toEqual(['hazard']);
      const item = items[0]!;
      expect(item.mark, word).toBe(word);
      whole(item, h, word);
      const part = partOf(item);
      const want = wanted(h);
      if (want === undefined) expect(part, word).toBeUndefined();
      else {
        expect(part, word).toEqual(want);
        expect(Object.keys(part!), word).toEqual(Object.keys(want));
      }
    }
  }, TEST_MS);

  it("the part of the next picture is the next tick's: moved with the front, and gone with the mark", () => {
    for (const word of FRONTS) {
      const m = made([{ word, live: true }]);
      const h = m.marks[0]!;
      const before = { ...partOf(itemsOf(m.model.list(m.state, 0), h)[0]!)! };
      // The rules move the front (its maker's): the hazard's own shape, a tick on.
      h.shape = isRing(word)
        ? { ...(h.shape as AnyShape & { kind: 'ring' }), rInner: (h.mark!.shape as { rInner: number }).rInner }
        : frontOf(word, h.mark!.shape, -AT.off);
      expect(frontStrays(h), word).toEqual([]);
      m.state.clock.tick += 1;
      m.model.tick(m.state, []);
      const after = partOf(itemsOf(m.model.list(m.state, 0), h)[0]!)!;
      expect(after, word).toEqual(wanted(h));
      expect(after, word).not.toEqual(before);
      // The mark gone: no item of the next picture carries a part.
      m.state.hazards = [];
      m.state.clock.tick += 1;
      m.model.tick(m.state, []);
      for (const o of m.model.list(m.state, 0)) expect(partOf(o), `${word}: ${o.kind} ${o.id}`).toBeUndefined();
    }
  }, TEST_MS);

  it('the marks of one picture say each its own part, and a word after another leaves no key of the other behind', () => {
    // Every word twice, live, the second with its front on the other side; then the same marks laid anew in the other order, on the same model.
    const lays: Lay[] = FRONTS.flatMap((word) => [{ word, live: true }, { word, live: true, off: -AT.off }]);
    const m = made(lays);
    const check = (): void => {
      const list = m.model.list(m.state, 0);
      const seen: WorldItem['part'][] = [];
      for (const h of m.state.hazards) {
        const items = itemsOf(list, h);
        expect(items.length, h.mark!.kind).toBe(1);
        const part = partOf(items[0]!);
        const want = wanted(h)!;
        expect(part, h.mark!.kind).toEqual(want);
        expect(Object.keys(part!).sort(), h.mark!.kind).toEqual(Object.keys(want).sort());
        seen.push(part);
      }
      // No object is shared by two marks.
      expect(new Set(seen).size).toBe(m.state.hazards.length);
    };
    check();
    m.state.clock.tick += 1;
    lay(m.state, [...lays].reverse());
    m.model.tick(m.state, []);
    check();
  }, TEST_MS);
});
