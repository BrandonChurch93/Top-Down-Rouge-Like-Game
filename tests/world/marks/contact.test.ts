import { expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { contact } from '../../../src/world/marks/contact';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { rush } from '../../../src/world/marks/rush';
import type { Card } from '../../../src/world/marks/shapes';
import { spill } from '../../../src/world/marks/spill';
import { item, outside, outline, recorder, type Part } from './raster';

const circle = { kind: 'round', x: 0, y: 0, r: 1.6, hole: 0 } as const;
const cone = { ...circle, kind: 'wedge', dir: 2.98, half: Math.PI * 55 / 360 } as const;
const hook = 'Giant Hook, inherited giant Swarmer move';
const push = 'Giant Shield Shove, inherited giant Heavy Shieldbearer move';

function paint(more: Partial<WorldItem>, card: Card, now: number, clip = false) {
  const row = item('hazard', { form: 'live', liveAt: 30, endAt: 50, ...more });
  const { sink, parts } = recorder(.01, now);
  sink.picture = (_frame, x, y, sx, sy, rot, tint, alpha) => sink.add('box', x, y, sx, sy, rot, tint, alpha);
  const into = clip ? cutSink(sink, lessOf([[1, 0, 0]]), .001) : sink;
  if (more.rushLand) rush(row, into);
  else if (more.spillLand) spill(row, circle, into, (now - 30) / 20);
  else contact(row, card, into);
  return parts;
}

// Include the actual vertices: the tall corners of a diamond are not on
// its short axis, and the point of a wedge may straddle the -pi seam.
function rim(p: Part) {
  if (p.shape === 'box' || p.shape === 'disc') return outline(p, 32);
  const at = (u: number, v: number) => ({
    x: p.x + u*p.sx*Math.cos(p.rot) - v*p.sy*Math.sin(p.rot),
    y: p.y + u*p.sx*Math.sin(p.rot) + v*p.sy*Math.cos(p.rot),
  });
  if (p.shape === 'tri') return [at(.5, 0), at(-.5, -.5), at(-.5, .5)];
  if (p.shape === 'diamond') return [at(0, -.5), at(.36, 0), at(0, .5), at(-.36, 0)];
  if (p.shape !== 'sector') throw new Error(p.shape);
  return Array.from({ length: 25 }, (_, i) => {
    const a = (i/12 - 1)*p.p0;
    return at(Math.cos(a), Math.sin(a));
  });
}

function inside(parts: Part[], card: Card) {
  expect(parts.length).toBeGreaterThan(0);
  const points = parts.flatMap(rim);
  expect(Math.max(...points.map(p => outside(card, p.x, p.y)))).toBeLessThan(1e-7);
}

it('keeps real cuts, shields, cart weights and landing debris in the hitting shape', () => {
  for (const land of ['LA1','LA2','LA3','LA4','LA5','LA6','LA7','LA8']) {
    for (const tick of [30, 40, 49.99]) {
      inside(paint({ contactLand: land, card: hook }, cone, tick), cone);
      if (land !== 'LA1') {
        const rear = { ...cone, half: Math.PI / 3 };
        inside(paint({ swingLand: land, card: 'R4' }, rear, tick), rear);
        inside(paint({ spillLand: land, card: 'R1' }, circle, tick), circle);
        inside(paint({ spillLand: land, card: 'M3' }, circle, tick), circle);
      }
      if (['LA2','LA3','LA4','LA7'].includes(land)) {
        const shield = { ...cone, half: Math.PI * 70 / 360 };
        inside(paint({ contactLand: land, card: push }, shield, tick), shield);
      } else inside(paint({ contactLand: land, card: 'G3' }, circle, tick), circle);
    }
  }
});

it('leaves the hole and safe angles open as Warcry, Slam and split Quake advance', () => {
  for (const crestLand of ['LA1','LA2','LA3','LA4','LA5','LA6','LA7','LA8']) {
    for (const [inner, outer] of [[0, .04], [1.1, 1.7], [4.2, 4.33]] as const) {
      const band = { ...circle, hole: inner, r: outer };
      inside(paint({ crestLand, card: 'G1' }, band, 34), band);
      const dir = -2.89, half = .75 * Math.PI;
      const slam = { ...cone, r: outer, hole: inner, dir, half };
      inside(paint({ crestLand, card: 'G4', part: { inner, outer, angle: dir, arc: half } },
        { ...cone, r: 5, dir, half }, 45), slam);
      const piece = { ...slam, half: .54 };
      inside(paint({ crestLand, card: 'B3', mark: 'ticks' }, piece, 43), piece);
    }
  }
});

const rushLane = { kind: 'lane', x: 7, y: 5, x2: -7, y2: -9, r: .7 } as const;
const angle = -2.37, c = Math.cos(angle), s = Math.sin(angle);
const liveCapsule = { x0: 2 - .6*c, y0: 1 - .6*s, x1: 2, y1: 1, r: .7 };

it('keeps the claws on the cap and the charge, gore and swoop art inside even a clipped first step', () => {
  for (const rushLand of ['LA1','LA2','LA3','LA4','LA5','LA6','LA7','LA8']) {
    for (const tick of [30, 40, 49.9]) {
      inside(paint({ rushLand, card: 'G2', liveCapsule, pounceAngle: angle }, rushLane, tick),
        { kind: 'round', x: 2, y: 1, r: .7, hole: 0 });
      for (const half of [.025, .5]) for (const card of ['B1', 'R3', 'S4']) {
        const liveBox = { x: 2, y: 1, hx: half*c, hy: half*s, w: .7 };
        const parts = paint({ rushLand, card, liveBox }, rushLane, tick);
        expect(parts.length).toBeGreaterThan(0);
        const ends = parts.flatMap(rim);
        const what = rushLand + ' ' + card + ' at ' + tick;
        expect(Math.max(...ends.map(p => Math.abs((p.x-2)*c + (p.y-1)*s))), what).toBeLessThan(half + 1e-7);
        expect(Math.max(...ends.map(p => Math.abs((p.y-1)*c - (p.x-2)*s))), what).toBeLessThan(.7 + 1e-7);
      }
    }
  }
});

it('paints only the live ground pass and stills the accents, not the simulation clock', () => {
  for (const [meta, card] of [
    [{ contactLand: 'LA1', card: hook }, cone],
    [{ spillLand: 'LA8', card: 'M3' }, circle],
    [{ crestLand: 'LA2', card: 'G1' }, circle],
    [{ swingLand: 'LA3', card: 'R4' }, { ...cone, half: Math.PI / 3 }],
    [{ rushLand: 'LA1', card: 'G2', liveCapsule, pounceAngle: angle }, rushLane],
    [{ rushLand: 'LA8', card: 'B4', liveBox: { x: 1, y: 3, hx: .2, hy: .4, w: .7 } }, rushLane],
  ] as const) {
    expect(paint(meta, card, 29)).toHaveLength(0);
    expect(paint(meta, card, 50)).toHaveLength(0);
    for (const extra of [{ seen: 'spent' }, { form: 'tell' }, { edges: true }, { line: true }, { lordMark: true }] as const)
      expect(paint({ ...meta, ...extra }, card, 40)).toHaveLength(0);
    expect(paint(meta, card, 30)).not.toEqual(paint(meta, card, 40));
    expect(paint({ ...meta, flags: REDUCE_MOTION_BIT }, card, 31)).toEqual(paint(meta, card, 40));
  }
});

it('clips the diamond tips and withholds uncuttable pictures along walls and cast seams', () => {
  for (const meta of [{ spillLand: 'LA8', card: 'M3' }, { contactLand: 'LA1', card: 'G3' }]) {
    const clipped = paint(meta, circle, 40, true);
    inside(clipped, circle);
    expect(Math.min(...clipped.flatMap(rim).map(p => p.x))).toBeGreaterThanOrEqual(-1e-7);
  }
  const { sink, parts } = recorder(.01, 40);
  cutSink(sink, lessOf([[1, 0, 0]]), .001).add('diamond', 0, 0, 2, 1, 0, 0, 1);
  const points = parts.flatMap(rim);
  expect(Math.min(...points.map(p => p.x))).toBeCloseTo(0);
  expect(Math.max(...points.map(p => p.x))).toBeCloseTo(.72);
  expect(Math.max(...points.map(p => p.y))).toBeCloseTo(.5);
});
