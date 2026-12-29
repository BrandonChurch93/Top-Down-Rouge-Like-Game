import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { SceneModel } from '../../../src/scenes/level/model';
import { cardOf, hazard } from '../../../src/world/marks/paint';
import { at, bossBody, bossFixture, enter, own, rideTo, tick, until } from '../../sim/boss/helpers';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { rush } from '../../../src/world/marks/rush';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, outline, recorder } from './raster';

it('keeps the Dire Wolf muzzle and both rims on a diagonal G2 box up to the fence', ({ onTestFinished }) => {
  const f = bossFixture({ level: 'LA2.1' });
  enter(f, 0);
  const s = f.state, ring = s.boss!.ring!, wolf = bossBody(f);
  until(f, () => {
    rideTo(f, wolf.pos);
    const o = own(f);
    return o.phase === 'rest' && o.step === 1 && o.until === s.clock.tick + 1;
  }, 'before the chain');
  const angle = Math.PI/4;
  wolf.pos = at(ring, angle, ring.r - wolf.hurtRadius - 5.5);
  wolf.prev = { ...wolf.pos };
  rideTo(f, at(ring, angle, ring.r - .55));
  until(f, () => own(f).chain.length === 3, 'third lock');
  const third = own(f).chain[2]!;
  const scene = new SceneModel();
  const pack = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8')) as PackJson;
  hold(pack);
  onTestFinished(() => drop(pack));
  scene.tick(s, []);
  until(f, () => s.clock.tick === third.liveAt, 'launch');
  const h = s.hazards.find(v => v.id === third.hazard)!;
  do {
    scene.tick(s, []);
    const layers = scene.list(s, 0).filter(i => i.kind === 'hazard' && i.id === h.id);
    const hit = h.shape;
    if (hit.kind !== 'box') throw Error('expected the shortened G2 box');
    expect(layers.some(it => it.edges)).toBe(true);
    const jaws: string[] = [];
    const draw: PictureSink = { ...recorder(.02, s.clock.tick).sink, part(key, x, y) {
      expect([x, y]).toEqual([hit.x, hit.y]);
      jaws.push(key);
    } };
    for (const layer of layers) {
      expect(cardOf(layer)).toMatchObject({ kind: 'lane', x: hit.x, y: hit.y, reach: Math.hypot(hit.hx, hit.hy) });
      hazard(layer, draw);
    }
    expect(jaws).toEqual([expect.stringMatching(/^body-la2-giant-dire-wolf\/pounce-strike-/)]);
    tick(f);
  } while (s.clock.tick < h.endAt);
});

it('closes the painted Dire Wolf jaws inside the live cap and clips the teeth at cover', () => {
  const pack = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8')) as PackJson;
  const prefix = 'body-la2-giant-dire-wolf/pounce-strike-';
  const cut = { ...pack, frames: Object.fromEntries(Object.entries(pack.frames).filter(([k]) => k.startsWith(prefix))) };
  const liveCapsule = { x0: 2.4, y0: 1.4, x1: 2, y1: 1, r: .7 };
  const attack = item('hazard', { form: 'live', rushLand: 'LA2', card: 'G2', pounceAngle: -2.37,
    liveCapsule, liveAt: 30, endAt: 36 });
  const { sink, parts } = recorder(.01, 33);
  const jaws: number[][] = [];
  const draw: PictureSink = { ...sink,
    picture() { throw Error('whole wolf at the bite'); },
    part(name, x, y, sx, sy, rot, tint, alpha, ax, ay, _add, x0, y0, x1, y1) {
      const { w, h } = cut.frames[name]!;
      jaws.push([Number(name.slice(prefix.length)),
        ...[x0, x1].map(u => Math.round(w * (ax! + (u - x) / sx))),
        ...[y0, y1].map(v => Math.round(h * (ay! + (v - y) / sy)))]);
      sink.add('box', x, y, x1 - x0, y1 - y0, rot, tint, alpha);
    },
  };
  hold(cut);
  try {
    for (const now of [29, 30, 33, 35, 36]) rush(attack, { ...draw, now });
    expect(jaws).toEqual([[2, 142, 171, 29, 55], [1, 146, 169, 32, 51], [3, 152, 175, 50, 65]]);
    for (const p of parts) for (const v of outline(p, 16)) expect(Math.hypot(v.x - 2, v.y - 1)).toBeLessThan(.7);
    parts.length = 0;
    rush(attack, cutSink(draw, lessOf([[1, 0, 2]]), .001));
    expect(parts.length).toBeGreaterThan(0);
    for (const p of parts) {
      const dx = .5 * p.sx * Math.cos(p.rot), dy = .5 * p.sy * Math.sin(p.rot);
      expect(Math.min(p.x + dx, p.x - dx + dy, p.x - dx - dy)).toBeGreaterThanOrEqual(2 - 1e-7);
    }
  } finally { drop(cut); }
  parts.length = 0;
  rush(attack, draw);
  expect(parts.some(p => p.shape === 'tri')).toBe(true);
  expect(jaws).toHaveLength(3);
});
