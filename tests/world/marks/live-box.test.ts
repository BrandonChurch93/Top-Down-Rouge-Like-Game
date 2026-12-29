import { expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { head, laneBox } from '../../../src/sim/boss/lords/geometry';
import { keptLane, laneOf } from '../../../src/scenes/level/footprint';
import { liveBoxFront, liveCapsuleFront } from '../../../src/world/marks/live-box';
import { paintNumbers } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import { inPart, item, recorder } from './raster';
import { makeBed } from '../../sim/enemies/driver';
import { SceneModel } from '../../../src/scenes/level/model';

const n = paintNumbers();
const w = widths(n, 0.02);
const hurt = settingNumber('rider_hurt_radius_L');

it('keeps the Dawn Lancer crest on the leading edge as the launch box lengthens', () => {
  const bed = makeBed(undefined, undefined, 'LA8.4');
  const { state } = bed;
  const lancer = bed.put('enemy_la8_dawn_lancer', 'regular', { x: .15, y: 2.5 });
  const scene = new SceneModel();
  const axes = new Set<string>();
  for (let i = 0; i < 200 && axes.size < 2; i++) {
    bed.step();
    scene.tick(state, bed.events.splice(0));
    const hit = state.hazards.find(h => h.ownerId === lancer.id && h.phase === 'live');
    if (!hit || hit.shape.kind !== 'box') continue;
    expect(lancer.act?.dir).toEqual({ x: 0, y: -1 });
    const row = scene.list(state, 1).find(q => q.kind === 'hazard' && q.id === hit.id && !q.line && !q.edges)!;
    expect(row.contactLand).toBe('LA8');
    const box = hit.shape;
    const short = Math.abs(box.hx) > Math.abs(box.hy);
    axes.add(short ? 'across' : 'along');
    const { sink, parts } = recorder(.02, state.clock.tick);
    expect(liveBoxFront(row, { kind: 'lane', x: .15, y: 2.5, x2: .15, y2: 0, r: .375 }, sink, n, w)).toBe(true);
    const crest = parts.at(-1)!;
    expect(crest.x).toBeCloseTo(box.x);
    expect(crest.y - crest.sx/2).toBeCloseTo(box.y - (short ? box.w : Math.abs(box.hy)));
    expect(crest.sy).toBeCloseTo(2 * (short ? Math.abs(box.hx) : box.w));
  }
  expect(axes.size).toBe(2);
});

it.each([0.12, 5, 10])('D2 shows only the current bank and rider contact at %s L', front => {
  const from = { x: 3, y: 8 };
  const angle = -Math.PI / 2;
  const box = head(from, angle, 10, 2.4, 0.75, front);
  const printed = laneOf(laneBox(from, angle, 10, 2.4))!;
  // A stationary Pharaoh can hold the wash back even as the crest advances.
  const lane = keptLane(printed, box, { ...from, r: 0.8 });
  const { sink, parts } = recorder();
  const used = liveBoxFront({ ...item('hazard', { form: 'live' }), liveBox: box },
    { kind: 'lane', x: lane.x0, y: lane.y0, x2: lane.x1, y2: lane.y1, r: lane.r,
      square: true, way: angle, reach: lane.r }, sink, n, w);
  expect(used).toBe(true);
  const core = parts.find(p => p.colour === n.palette.core && p.alpha === n.stripeStrength)!;
  expect(core.sx).toBeCloseTo(Math.min(front, 0.75));
  expect(core.sy).toBeCloseTo(2.4);
  expect(core.y - core.sx / 2).toBeCloseTo(from.y - front);
  const lit = (along: number, across = 0) => parts.some(p => inPart(p, from.x + across, from.y - along));
  expect(lit(front + hurt - 0.01)).toBe(true);
  expect(lit(front + hurt + 0.01)).toBe(false);
  expect(lit(front - core.sx - hurt - 0.01)).toBe(false);
  expect(lit(front, 1.2 + hurt + 0.01)).toBe(false);
  expect(lit(front + 0.8 * hurt, 1.2 + 0.8 * hurt)).toBe(false);
});

it('leaves the regular front alone without a live damage box', () => {
  const { sink, parts } = recorder();
  const lane = { kind: 'lane', x: 0, y: 0, x2: 10, y2: 0, r: 1.2 } as const;
  expect(liveBoxFront(item('hazard', { form: 'live' }), lane, sink, n, w)).toBe(false);
  expect(parts).toHaveLength(0);
});

it.each([0, .34])('keeps round rushes to the current step and rider margin, including takeoff (%s L)', step => {
  const { sink, parts } = recorder();
  const lane = { kind: 'lane', x: 3, y: 4, x2: 3, y2: -6, r: .6, square: true, way: -Math.PI / 2 } as const;
  const liveCapsule = { x0: 3, y0: 4, x1: 3, y1: 4 - step, r: .6 };
  const row = item('hazard', { form: 'live', liveCapsule });
  expect(liveCapsuleFront(row, lane, sink, n, w)).toBe(true);
  const lit = (x: number, y: number) => parts.some(p => inPart(p, 3 + x, 4 - y));
  const margin = .6 + hurt;
  expect(lit(0, step + margin - .005)).toBe(true);
  expect(lit(0, step + margin + .005)).toBe(false);
  expect(lit(.8*margin, step + .8*margin)).toBe(false);
  expect(lit(.01, -margin - .005)).toBe(false);
  const edge = parts.find(p => p.colour === n.palette.bright)!;
  expect(inPart(edge, 3, 4 - step - .6 + .5*w.pale)).toBe(true);
  expect(inPart(edge, 3, 4 - step + .6 - .5*w.pale)).toBe(false);
  expect(parts.some(p => p.alpha === n.stripeStrength && inPart(p, 3.05, 4 - step - .02))).toBe(true);
  const count = parts.length;
  for (const extra of [{ line: true }, { form: 'tell' }, { seen: 'spent' }, { edges: true }] as const)
    expect(liveCapsuleFront({ ...row, ...extra }, lane, sink, n, w)).toBe(false);
  expect(parts).toHaveLength(count);
});
