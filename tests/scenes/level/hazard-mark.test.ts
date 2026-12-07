// A hazard's printed footprint in the picture (src/sim/contract/types.ts, Hazard.mark, H7; the lead's ruling
// of Dec 3, 2026, 7:59 AM MT, point 2; his order of 7:21 AM MT for the live lane): a hazard that carries one
// is drawn from it and says its kind on the item; a live `once` capsule with one is ground and no missile
// (a `boltLine` is both: footprint.ts, GROUND_AND_SHOT); a box is given as the capsule that lies in it; a
// lane of a run that is live is kept from the back of the body to its far end. The state is the scene's
// demo state with hazards put on it by hand; every length is the test's own, in the knight's radii, and no
// number of the game is typed.
import { describe, expect, it } from 'vitest';
import { addHazard, shapeBox, ticksOf } from '../../../src/sim/contract/index';
import type { AnyShape, Hazard, HazardMark, Shape, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { CUT_BEHIND, GROUND_AND_SHOT, isGround, isShot, keptLane, laneOf } from '../../../src/scenes/level/footprint';
import { hazardLook, riderRadius } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { LIFE_S } from '../../../src/scenes/level/standin-style';
import { modelLessEdges } from './less-edges';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

const R = riderRadius();
const SPAN = ticksOf(LIFE_S.number);

interface Bed { state: State; model: SceneModel; x: number; y: number }
function bed(): Bed {
  const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
  return { state, model: modelLessEdges(), x: state.rider.pos.x, y: state.rider.pos.y };
}
/** A hazard of the test: a tell of SPAN ticks from this tick, then a strike of SPAN ticks. */
function lay(b: Bed, shape: Shape, once: boolean, more: Partial<Hazard> = {}): Hazard {
  const tick = b.state.clock.tick;
  return addHazard(b.state, { ownerId: -1, owner: 'boss', attack: 'a test', class: 'Hit', phase: 'tell', shape, liveAt: tick + SPAN, endAt: tick + SPAN * 2, once, own: {}, ...more });
}
function itemsOf(b: Bed, h: Hazard, alpha = 0): DrawItem[] {
  b.model.tick(b.state, []);
  return copy(b.model.list(b.state, alpha)).filter((it) => it.id === h.id && (it.kind === 'hazard' || it.kind === 'shot' || it.kind === 'warning'));
}
/** A lane along x from the knight, `len` long on its middle line. */
function capsule(b: Bed, from: number, to: number, r = R): Shape {
  return { kind: 'capsule', x0: b.x + from, y0: b.y, x1: b.x + to, y1: b.y, r };
}
// `chevrons` (the lead's order of Dec 5, 2026, 8:05 PM MT; the contract's word, last of DANGER_MARK_KINDS on
// agent/contract-t50: a lane told the plan's way A, its shape a lane's): said here by its own word until the
// contract's list holds it on this tree; the day it does, the word below is one of the type and stands as it is.
const CHEVRONS = 'chevrons' as HazardMark['kind'];
const OTHER_KINDS: HazardMark['kind'][] = ['cone', 'lane', 'ring', 'fissure', 'clamp', 'stampede', CHEVRONS];

describe('a hazard\'s printed footprint in the picture', () => {
  it('lists a live `once` capsule with no footprint as a shot, as before, and says no kind on it', () => {
    const b = bed();
    const h = lay(b, capsule(b, R, R * 2), true);
    let got = itemsOf(b, h);
    expect(got.map((it) => it.kind)).toEqual(['hazard']);
    expect(got[0]!.mark).toBeUndefined();
    h.phase = 'live';
    got = itemsOf(b, h);
    expect(got.map((it) => it.kind)).toEqual(['shot']);
    expect(got[0]!.mark).toBeUndefined();
    expect(isShot(h)).toBe(true);
  });

  it('lists a live `once` capsule with a footprint as ground and no missile, drawn from the footprint, its kind on the item', () => {
    for (const kind of OTHER_KINDS) {
      const b = bed();
      const told = capsule(b, R, R * 9);
      const h = lay(b, capsule(b, R, R * 2), true, { tellAt: b.state.clock.tick, mark: { kind, shape: told, from: b.state.clock.tick } });
      for (const phase of ['tell', 'live'] as const) {
        h.phase = phase;
        // A lane that is live is cut behind the body: its own test is below. Here the body stands at the lane's start.
        h.shape = capsule(b, R, R);
        const got = itemsOf(b, h);
        expect(got.map((it) => it.kind), `${kind} ${phase}`).toEqual(['hazard']);
        expect(got[0]!).toMatchObject({ mark: kind, look: hazardLook('capsule', 'Hit'), form: phase, x: b.x + R, y: b.y, x2: b.x + R * 9, y2: b.y, size: R });
      }
      expect(isShot(h)).toBe(false);
    }
  });

  it('lists a swept shot (the kinds of GROUND_AND_SHOT) as the ground of its footprint and, live, the shot of its own shape as well', () => {
    expect(GROUND_AND_SHOT.length).toBeGreaterThan(0);
    for (const kind of GROUND_AND_SHOT) {
      const b = bed();
      const swept = capsule(b, R, R * 9);
      const h = lay(b, swept, true, { mark: { kind, shape: swept, from: b.state.clock.tick } });
      expect(itemsOf(b, h).map((it) => [it.kind, it.mark])).toEqual([['hazard', kind]]);
      h.phase = 'live';
      h.shape = capsule(b, R * 3, R * 4);
      const got = itemsOf(b, h, 1);
      expect(got.map((it) => it.kind).sort()).toEqual(['hazard', 'shot']);
      const ground = got.find((it) => it.kind === 'hazard')!;
      const shot = got.find((it) => it.kind === 'shot')!;
      // The ground is the whole swept line; the shot is where the shape that hurts is now, with no kind on it.
      expect(ground).toMatchObject({ mark: kind, x: b.x + R, x2: b.x + R * 9, size: R, form: 'live' });
      expect(shot).toMatchObject({ x: b.x + R * 4, x2: b.x + R * 3, size: R });
      expect(shot.mark).toBeUndefined();
      // The ground lies under the bodies and the shot over them: the ground comes first in the list.
      b.model.tick(b.state, []);
      const order = copy(b.model.list(b.state, 0)).filter((it) => it.id === h.id && (it.kind === 'hazard' || it.kind === 'shot')).map((it) => it.kind);
      expect(order).toEqual(['hazard', 'shot']);
    }
  });

  it('lays nothing on the ground for the kind `none`, and nothing before the tick the footprint shows from', () => {
    const b = bed();
    const tick = b.state.clock.tick;
    const none = lay(b, capsule(b, R, R * 2), true, { mark: { kind: 'none', shape: capsule(b, R, R * 9), from: tick } });
    expect(itemsOf(b, none)).toEqual([]);
    expect(isGround(none, tick)).toBe(false);
    // Live, a `once` capsule of it is no shot either (the lead's ruling of Dec 3, 2026, 12:10 PM MT: "a
    // hazard of mark kind none is listed as nothing at all, a missile neither"): a Hound's Cut-in.
    none.phase = 'live';
    expect(itemsOf(b, none)).toEqual([]);
    expect(isShot(none)).toBe(false);
    expect(isGround(none, tick)).toBe(false);
    // A staying hazard of the kind `none` is not drawn, live either.
    const stays = lay(b, { kind: 'circle', x: b.x, y: b.y, r: R }, false, { mark: { kind: 'none', shape: { kind: 'circle', x: b.x, y: b.y, r: R }, from: tick } });
    stays.phase = 'live';
    expect(itemsOf(b, stays)).toEqual([]);
    const later = lay(b, { kind: 'circle', x: b.x, y: b.y, r: R }, false, { mark: { kind: 'ring', shape: { kind: 'ring', x: b.x, y: b.y, rInner: R, rOuter: R * 2 }, from: tick + SPAN } });
    expect(itemsOf(b, later)).toEqual([]);
    b.state.clock.tick = tick + SPAN;
    // From that tick it is drawn, from the footprint and not from the shape that hurts.
    expect(itemsOf(b, later)[0]!).toMatchObject({ kind: 'hazard', mark: 'ring', look: hazardLook('ring', 'Hit'), size: R * 2, size2: R });
  });

  it('lists nothing at all for a hazard of the kind `none`, in its tell and live, whatever its shape and whether it is spent by its first hit', () => {
    const tick = bed().state.clock.tick;
    const shapes = (b: Bed): Shape[] => [
      capsule(b, R, R * 2),
      { kind: 'circle', x: b.x, y: b.y, r: R },
      { kind: 'sector', x: b.x, y: b.y, rInner: 0, rOuter: R * 2, dir: 0, halfAngle: Math.PI / 4 },
      { kind: 'ring', x: b.x, y: b.y, rInner: R, rOuter: R * 2 },
    ];
    let controls = 0;
    for (const once of [true, false]) {
      for (let i = 0; i < shapes(bed()).length; i++) {
        for (const phase of ['tell', 'live'] as const) {
          const b = bed();
          const shape = shapes(b)[i]!;
          const h = lay(b, shape, once, { mark: { kind: 'none', shape, from: tick } });
          h.phase = phase;
          // Every item a hazard can be listed as (itemsOf: on the ground, a shot, a warning of it at the edge).
          const all = (): DrawItem[] => itemsOf(b, h);
          expect(all(), `${shape.kind} ${phase} once ${once}`).toEqual([]);
          expect(isShot(h)).toBe(false);
          expect(isGround(h, tick)).toBe(false);
          // RED CONTROL: the same hazard with no footprint is listed, on the ground or as a shot.
          delete h.mark;
          const kinds = all().map((it) => it.kind);
          expect(kinds.length, `${shape.kind} ${phase} once ${once}, no mark`).toBeGreaterThan(0);
          controls += 1;
        }
      }
    }
    expect(controls).toBeGreaterThan(0);
  });

  it('gives a box as the capsule that lies in it: the rectangle that holds the capsule is the box', () => {
    const b = bed();
    const box = shapeBox(b.x + R, b.y, b.x + R * 9, b.y + R * 6, R);
    const lane = laneOf(box)!;
    const len = Math.hypot(R * 8, R * 6);
    const ux = (R * 8) / len;
    const uy = (R * 6) / len;
    expect(lane.r).toBe(R);
    // Each end of the capsule stands the half width inside the box's end.
    expect(lane.x0).toBeCloseTo(b.x + R + ux * R);
    expect(lane.y0).toBeCloseTo(b.y + uy * R);
    expect(lane.x1).toBeCloseTo(b.x + R * 9 - ux * R);
    expect(lane.y1).toBeCloseTo(b.y + R * 6 - uy * R);
    // On the item: a capsule's look, the footprint's kind, the capsule's two ends.
    const h = lay(b, capsule(b, R, R * 2), true, { mark: { kind: 'lane', shape: box, from: b.state.clock.tick } });
    const got = itemsOf(b, h)[0]!;
    expect(got).toMatchObject({ kind: 'hazard', mark: 'lane', look: hazardLook('capsule', 'Hit'), size: R });
    expect([got.x, got.y, got.x2, got.y2]).toEqual([lane.x0, lane.y0, lane.x1, lane.y1]);
    // A box shorter than it is wide: both ends at its middle. No other shape is a lane.
    const short = laneOf(shapeBox(b.x, b.y, b.x + R, b.y, R))!;
    expect([short.x0, short.x1]).toEqual([b.x + R / 2, b.x + R / 2]);
    expect(laneOf({ kind: 'circle', x: b.x, y: b.y, r: R })).toBeNull();
  });

  it('keeps a live lane from the back of the body that runs it to its far end, and the whole lane in the tell', () => {
    const b = bed();
    const told = capsule(b, R, R * 21);
    const h = lay(b, told, true, { tellAt: b.state.clock.tick, mark: { kind: 'lane', shape: { ...told }, from: b.state.clock.tick } });
    // The tell: whole.
    expect(itemsOf(b, h)[0]!).toMatchObject({ x: b.x + R, x2: b.x + R * 21, form: 'tell' });
    h.phase = 'live';
    let before = b.x + R;
    // The body runs the lane: what hurts in a tick is the ground it swept, a capsule along the lane.
    for (let k = 2; k < 20; k++) {
      h.shape = capsule(b, R * (k - 1), R * k);
      const got = itemsOf(b, h)[0]!;
      // The body's back is one radius behind where it was; the lane's back edge is one radius behind its first end.
      expect(got.x).toBeCloseTo(b.x + R * (k - 1));
      expect(got.x).toBeGreaterThanOrEqual(before);
      before = got.x;
      // The part ahead is kept: the far end, the width, the kind and the look stand.
      expect(got).toMatchObject({ kind: 'hazard', mark: 'lane', y: b.y, x2: b.x + R * 21, y2: b.y, size: R, form: 'live', look: hazardLook('capsule', 'Hit') });
    }
    // A body across the lane (a leading edge: a capsule from side to side) clears to its back as well.
    h.shape = { kind: 'capsule', x0: b.x + R * 10, y0: b.y - R, x1: b.x + R * 10, y1: b.y + R, r: R / 2 };
    expect(itemsOf(b, h)[0]!.x).toBeCloseTo(b.x + R * 10 - R / 2 + R);
    // Past the far end nothing is left to cut: the two ends are one place. Behind the start nothing is cut.
    expect(keptLane(laneOf(told)!, capsule(b, R * 40, R * 41))).toMatchObject({ x0: b.x + R * 21, x1: b.x + R * 21 });
    expect(keptLane(laneOf(told)!, capsule(b, -R * 9, -R * 8))).toEqual(laneOf(told));
    // What hurts as a box (the lead's order of Dec 3, 2026, 10:12 AM MT: "a box is not skipped in silence"):
    // the cut lies at its hindmost corner along the lane. Along the lane: its middle less its half length.
    const box = (x: number, hx: number, hy: number, w: number): AnyShape => ({ kind: 'box', x, y: b.y, hx, hy, w });
    const lane0 = laneOf(told)!;
    expect(keptLane(lane0, box(b.x + R * 10.5, R / 2, 0, R)).x0).toBeCloseTo(b.x + R * 10 + R);
    // As a capsule whose back lies at the same place.
    expect(keptLane(lane0, box(b.x + R * 10.5, R / 2, 0, R)).x0).toBeCloseTo(keptLane(lane0, capsule(b, R * 11, R * 11)).x0);
    // Across the lane (its half vector from side to side): its middle less its half width.
    expect(keptLane(lane0, box(b.x + R * 10, 0, R * 2, R / 2)).x0).toBeCloseTo(b.x + R * 10 - R / 2 + R);
    // Askew, at a right angle's half: the reach of its half vector and of its half width along the lane, each by its share.
    const askew = Math.SQRT1_2;
    expect(keptLane(lane0, box(b.x + R * 10, R * 2 * askew, R * 2 * askew, R)).x0).toBeCloseTo(b.x + R * 10 - R * 2 * askew - R * askew + R);
    // The same box turned end for end is the same box: the same cut.
    expect(keptLane(lane0, box(b.x + R * 10, -R * 2 * askew, -R * 2 * askew, R))).toEqual(keptLane(lane0, box(b.x + R * 10, R * 2 * askew, R * 2 * askew, R)));
    // A box with no length is its own middle only (box-no-length.test.ts): nothing of its half width is taken.
    expect(keptLane(lane0, box(b.x + R * 10, 0, 0, R))).toEqual(keptLane(lane0, { kind: 'circle', x: b.x + R * 10, y: b.y, r: 0 }));
    // Past the far end, and behind the start, as a capsule there. The body's circle is read with a box too.
    expect(keptLane(lane0, box(b.x + R * 40, R, 0, R))).toMatchObject({ x0: b.x + R * 21, x1: b.x + R * 21 });
    expect(keptLane(lane0, box(b.x - R * 8, R, 0, R))).toEqual(lane0);
    expect(keptLane(lane0, box(b.x + R * 10.5, R / 2, 0, R), { x: b.x + R * 10.5, y: b.y, r: R * 2 }).x0).toBeCloseTo(b.x + R * 10.5 - R * 2 + R);
    // In the picture: a live lane whose hurt shape is a box (a strip of ground struck, src/sim/contract/types.ts, BoxShape).
    h.shape = box(b.x + R * 10.5, R / 2, 0, R) as Hazard['shape'];
    expect(itemsOf(b, h)[0]!).toMatchObject({ kind: 'hazard', mark: 'lane', x2: b.x + R * 21, size: R, form: 'live' });
    expect(itemsOf(b, h)[0]!.x).toBeCloseTo(b.x + R * 10 + R);
    // A shape that lies along no lane (a sector, a ring) clears nothing: the lane whole.
    expect(keptLane(lane0, { kind: 'ring', x: b.x + R * 10, y: b.y, rInner: 0, rOuter: R })).toEqual(lane0);
    expect(keptLane(lane0, { kind: 'sector', x: b.x + R * 10, y: b.y, rInner: 0, rOuter: R, dir: 0, halfAngle: askew })).toEqual(lane0);
    // The body that runs it (the lead's ruling of Dec 3, 2026, 8:41 AM MT): where its circle's back lies
    // farther back than the back of what hurts, the cut lies there, so it never crosses the body.
    const whole = laneOf(told)!;
    const hurt = capsule(b, R * 10, R * 11);
    const bare = keptLane(whole, hurt);
    expect(bare.x0).toBeCloseTo(b.x + R * 10);
    // A body twice as wide as what hurts, its middle at the middle of what hurts: its back is farther back.
    expect(keptLane(whole, hurt, { x: b.x + R * 10.5, y: b.y, r: R * 2 }).x0).toBeCloseTo(b.x + R * 10.5 - R * 2 + R);
    // A body ahead of the back of what hurts moves nothing.
    expect(keptLane(whole, hurt, { x: b.x + R * 14, y: b.y, r: R })).toEqual(bare);
    // A body off the lane's band, or past either end of it, is not read.
    expect(keptLane(whole, hurt, { x: b.x + R * 5, y: b.y + R * 3, r: R })).toEqual(bare);
    expect(keptLane(whole, hurt, { x: b.x - R * 4, y: b.y, r: R })).toEqual(bare);
    expect(keptLane(whole, hurt, { x: b.x + R * 30, y: b.y, r: R })).toEqual(bare);
    // A body touching the band from the side, behind what hurts: the cut is at its back.
    expect(keptLane(whole, hurt, { x: b.x + R * 5, y: b.y + R * 1.5, r: R }).x0).toBeCloseTo(b.x + R * 5);
    // In the picture: the hazard's owner is a living body of the state, drawn where the picture has it.
    const runner = b.state.enemies.find((e) => !e.gone)!;
    const kept = { pos: { ...runner.pos }, prev: { ...runner.prev } };
    h.ownerId = runner.id;
    h.shape = hurt;
    runner.pos = { x: b.x + R * 6, y: b.y };
    runner.prev = { x: b.x + R * 4, y: b.y };
    expect(itemsOf(b, h, 0)[0]!.x).toBeCloseTo(b.x + R * 4 - runner.radius + R);
    expect(itemsOf(b, h, 1 / 2)[0]!.x).toBeCloseTo(b.x + R * 5 - runner.radius + R);
    // A body that is gone, and a hazard of no body, are cut at the back of what hurts.
    runner.gone = true;
    expect(itemsOf(b, h, 0)[0]!.x).toBeCloseTo(bare.x0);
    runner.gone = false;
    h.ownerId = -1;
    expect(itemsOf(b, h, 0)[0]!.x).toBeCloseTo(bare.x0);
    runner.pos = kept.pos;
    runner.prev = kept.prev;
    // What hurts as a disc that travels (a capsule of no length, as the Skylord's herd is kept): the lane's
    // way is the footprint's, the back is the disc's middle less its radius.
    h.shape = { kind: 'capsule', x0: b.x + R * 12, y0: b.y, x1: b.x + R * 12, y1: b.y, r: R };
    expect(itemsOf(b, h)[0]!).toMatchObject({ x: b.x + R * 12, x2: b.x + R * 21, size: R });
    // Every kind of CUT_BEHIND is cut by the one rule; where what hurts is the whole lane nothing is cut;
    // a preview is drawn whole, whatever its phase says; no other kind of footprint is cut while it is live.
    // A lane that says chevrons is cut behind its runner as a lane is.
    expect([...CUT_BEHIND].sort()).toEqual([CHEVRONS, 'lane', 'stampede']);
    for (const kind of OTHER_KINDS) {
      const cut = CUT_BEHIND.includes(kind);
      h.mark = { kind, shape: { ...told }, from: h.mark!.from };
      h.shape = capsule(b, R * 9, R * 10);
      expect(itemsOf(b, h)[0]!, kind).toMatchObject({ mark: kind, x: cut ? b.x + R * 9 : b.x + R, x2: b.x + R * 21 });
      h.shape = { ...told };
      expect(itemsOf(b, h)[0]!, kind).toMatchObject({ mark: kind, x: b.x + R, x2: b.x + R * 21 });
      h.shape = capsule(b, R * 9, R * 10);
      h.mark.preview = true;
      expect(itemsOf(b, h)[0]!, kind).toMatchObject({ mark: kind, x: b.x + R, x2: b.x + R * 21 });
    }
  });

  it('reads the tick a tell began from the hazard where its maker wrote it, and shows a preview at the first moment of its tell', () => {
    const b = bed();
    const tick = b.state.clock.tick;
    const circle: Shape = { kind: 'circle', x: b.x, y: b.y, r: R };
    // Made SPAN ticks into a tell of twice SPAN: the scene sees it now for the first time.
    const h = lay(b, circle, false, { tellAt: tick - SPAN, liveAt: tick + SPAN, endAt: tick + SPAN * 2 });
    expect(itemsOf(b, h)[0]!.t).toBe(SPAN / (SPAN * 2));
    // Without it: from the first tick the scene saw it, as before.
    const unsaid = lay(b, circle, false);
    expect(itemsOf(b, unsaid)[0]!.t).toBe(0);
    // A preview: no share of the tell has run, whatever the ticks say; when its owner clears the key the tell runs.
    const second = lay(b, circle, false, { tellAt: tick - SPAN, liveAt: tick + SPAN, endAt: tick + SPAN * 2, mark: { kind: 'stampede', shape: circle, from: tick, preview: true } });
    expect(itemsOf(b, second)[0]!).toMatchObject({ t: 0, form: 'tell', mark: 'stampede' });
    delete second.mark!.preview;
    expect(itemsOf(b, second)[0]!.t).toBe(SPAN / (SPAN * 2));
  });
});
