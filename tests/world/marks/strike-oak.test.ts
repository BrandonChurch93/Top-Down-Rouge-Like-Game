import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { asWorldItem, blankItem } from '../../../src/scenes/level/kinds';
import { head } from '../../../src/sim/boss/lords/geometry';
import { paintNumbers } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import type { Card } from '../../../src/world/marks/shapes';
import { oakStrike } from '../../../src/world/marks/strike-oak';

const n = paintNumbers(), w = widths(n, .018);
const live: WorldItem = { ...asWorldItem(blankItem()), kind: 'hazard', form: 'live', lordMark: true, card: 'W6' };
const root = { kind: 'round', x: 2, y: -3, r: .65, hole: 0 } as const;
const lane = { kind: 'lane', x: 2, y: -3, x2: 6.8, y2: -3, r: .4, square: true } as const;

it('fits Warden antler paint exactly to each W6 stroke, without duplicating horns or moving the knot', () => {
  const pack = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8')) as PackJson;
  const key = 'field-la2/enemy_la2_the_horned_warden_phase3';
  const cut = { ...pack, frames: { [key]: pack.frames[key]! } };
  const strokes: number[][] = [];
  const marks: Parameters<WorldSink['add']>[] = [];
  const sink: PictureSink = {
    add: (...args) => marks.push(args),
    picture() { throw Error('whole Warden at the strike'); },
    part(name, x, y, _sx, _sy, rot, _tint, _alpha, _ax, _ay, _add, x0, y0, x1, y1) {
      expect(name).toBe(key);
      strokes.push([x, y, y1 - y0, x1 - x0, rot - Math.PI / 2]);
    },
  };
  hold(cut);
  try {
    for (const angle of [0, -Math.PI / 8, Math.PI / 8]) {
      const state = angle ? { ...live, liveBox: head(root, angle, 4.8, .8, .7, 4.8) } : live;
      const card = angle ? lane : root;
      const original = draw(state, card);
      const inside = original.filter(p => p[0] === 'box' && p[6] !== n.edge);
      marks.length = strokes.length = 0;
      oakStrike(state, card, sink, n, w);
      expect(strokes).toHaveLength(angle ? 7 : 6);
      expect(marks).toEqual(original.filter(p => p[0] !== 'box' || p[6] === n.edge));
      inside.forEach((p, i) => strokes[i]!.forEach((value, j) => expect(value).toBeCloseTo(p[j+1] as number, 8)));
    }
    marks.length = strokes.length = 0;
    oakStrike(live, root, cutSink(sink, lessOf([[1, 0, root.x]]), .001), n, w);
    expect(strokes.every(([x]) => x! > root.x)).toBe(true);
    expect(marks.length).toBeGreaterThan(0);
  } finally { drop(cut); }
});

function draw(item: WorldItem, card: Card) {
  const pieces: Parameters<WorldSink['add']>[] = [];
  oakStrike(item, card, { add: (...a) => pieces.push(a), picture: () => { throw Error('unexpected sprite'); } }, n, w);
  return pieces;
}

it('W6 keeps every antler corner in its own moving head, clear of the notch and crest', () => {
  for (const sign of [-1, 1]) {
    const angle = sign * Math.PI / 8, c = Math.cos(angle), s = Math.sin(angle);
    for (const front of [.1, .4, 4.8]) {
      const box = head(root, angle, 4.8, .8, .7, front);
      const strokes = draw({ ...live, liveBox: box }, lane);
      if (front >= .4) {
        expect(strokes.filter(a => a[6] === n.edge).length).toBeGreaterThan(2);
        expect(strokes.some(a => a[6] !== n.edge)).toBe(true);
      }
      for (const [shape, x, y, width, height, rot] of strokes) {
        expect(shape).toBe('box');
        for (const u of [-width / 2, width / 2]) for (const v of [-height / 2, height / 2]) {
          const dx = x + u * Math.cos(rot) - v * Math.sin(rot) - box.x;
          const dy = y + u * Math.sin(rot) + v * Math.cos(rot) - box.y;
          expect(Math.abs(dx * c + dy * s)).toBeLessThan(Math.hypot(box.hx, box.hy) - w.pale);
          expect(Math.abs(dy * c - dx * s)).toBeLessThan(box.w);
          if (front === 4.8) expect(sign * (dy + box.y - root.y)).toBeGreaterThan(1.05);
        }
      }
    }
  }
});

it('only a real live W6 disk gets a knot; no spent, preview or missing-front paint', () => {
  const pieces = draw(live, root);
  expect(pieces.some(a => a[0] === 'disc')).toBe(true);
  for (const [shape, x, y, sx, sy] of pieces) {
    const bound = shape === 'disc' ? sx : Math.hypot(sx, sy) / 2;
    expect(Math.hypot(x - root.x, y - root.y) + bound).toBeLessThan(root.r);
  }
  expect(draw(live, lane)).toEqual([]);
  expect(draw(live, { ...root, hole: .1 })).toEqual([]);
  for (const skip of [{ seen: 'spent' }, { form: 'tell' }, { card: 'W1' }, { lordMark: undefined }, { kind: 'warning' }] as const) {
    expect(draw({ ...live, ...skip }, root)).toEqual([]);
    expect(draw({ ...live, ...skip, liveBox: head(root, 0, 4.8, .8, .7, 2) }, lane)).toEqual([]);
  }
});
