import { expect, it } from 'vitest';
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
