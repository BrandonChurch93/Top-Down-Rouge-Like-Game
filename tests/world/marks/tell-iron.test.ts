import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { holedSink } from '../../../src/world/marks/hole';
import { hold, drop, type PackJson } from '../../../src/world/sheets/pack';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import type { Card } from '../../../src/world/marks/shapes';
import { ironTell } from '../../../src/world/marks/tell-iron';
import { item, outline, outside, recorder } from './raster';

const n = paintNumbers(true);
const w = widths(n, .025, true, .0125);
const fan = { kind: 'wedge', x: -1, y: 2, dir: 2.9, half: Math.PI / 3, r: 3, hole: 0 } as const;
const rake = { kind: 'lane', square: true, x: 1, y: 1, x2: 1, y2: 2.3, r: .35, reach: .35, way: Math.PI / 2 } as const;

function draw(card: Card, t: number, flags = 0, form = 'tell', spent = false) {
  const { parts, sink } = recorder();
  const row = item('hazard', { form, t, flags, card: card.kind === 'lane' ? 'A4' : 'A2',
    seen: spent ? 'spent' : undefined });
  const painted = ironTell(row, card, sink, n, w);
  return { painted, parts };
}

describe('Ashen Monarch censer tells', () => {
  it('fits the strike grille inside the moving weight without covering the rim, rider or wall', () => {
    const pack: PackJson = JSON.parse(readFileSync('public/assets/la6/pack.json', 'utf8'));
    function paint(card: Card, t: number, flags = 0, block = '') {
      const { sink, parts } = recorder();
      const part = vi.fn();
      const centre = draw(card,t,flags).parts.find(p => p.shape === 'disc')!;
      const { x, y } = centre;
      const out = { ...sink, part, riderBox: () => block === 'rider' ? { x0:x-.1, x1:x+.1, y0:y-.1, y1:y+.1 } : null };
      const target = block === 'wall' ? holedSink(out, { x, y, ux:1, uy:0, half:.03, wide:.03 }, .001) : out;
      ironTell(item('hazard', { lordMark:true, form:'tell', t, flags, card:card.kind === 'lane' ? 'A4' : 'A2' }),
        card, target, n, w);
      return { parts, cuts:part.mock.calls, centre };
    }
    const cards = [fan, rake, { ...rake, y2:1, reach:.28 }];
    const flat = cards.map(c => paint(c,.5));
    expect(flat.every(f => !f.cuts.length)).toBe(true);
    hold(pack);
    try {
      for (const [i,card] of cards.entries()) {
        for (const t of [0,.5,1]) {
          const { parts,cuts,centre } = paint(card,t);
          expect(parts).toEqual(draw(card,t).parts);
          expect(cuts).toHaveLength(1);
          const [key,x,y,width,height,angle,,,ax,ay,,l,top,r,b] = cuts[0]!;
          expect(key).toBe('field-la6/enemy_la6_the_ashen_monarch_phase3_open');
          expect([x,y,angle]).toEqual([centre.x,centre.y,centre.rot]);
          expect(width/320).toBeCloseTo(height/166,8);
          expect([ax*320,ay*166]).toEqual([262,139]);
          expect(Math.hypot(r-l,b-top)/2).toBeLessThan(card.kind === 'lane' ? centre.sy : parts.at(-1)!.sx);
        }
        expect(paint(card,.7,REDUCE_MOTION_BIT).cuts).toEqual(paint(card,.5).cuts);
        expect(paint(card,.5,0,'rider')).toEqual(flat[i]);
        expect(paint(card,.5,0,'wall').cuts).toHaveLength(0);
      }
    } finally { drop(pack); }
  });

  it('swings a weighted curved fill through the locked fan in increasing-angle order', () => {
    let previous = -Infinity;
    for (const t of [0, .5, 1]) {
      const { parts, painted } = draw(fan, t);
      expect(painted).toBe(true);
      const arc = parts[0]!;
      expect(arc.shape).toBe('sector');
      expect(arc.p1).toBeGreaterThan(0);
      const angle = arc.rot + arc.p0;
      expect(angle).toBeGreaterThan(previous);
      previous = angle;
      const ball = parts.find(p => p.shape === 'disc')!;
      expect(ball.sx).toBeCloseTo(.3);
      expect(ball.x).toBeCloseTo(fan.x + 2.7 * Math.cos(angle));
      expect(ball.y).toBeCloseTo(fan.y + 2.7 * Math.sin(angle));
      expect(Math.max(...outline(ball).map(p => outside(fan, p.x, p.y)))).toBeLessThan(1e-8);
    }
    expect(previous).toBeGreaterThan(fan.dir);
  });

  it('keeps one running tip on its shadow, including a shortened gash with no spine', () => {
    for (const card of [rake, { ...rake, y2: 1, reach: .28 }]) {
      let last = -Infinity;
      for (const t of [0, .5, 1]) {
        const { parts } = draw(card, t);
        expect(parts.map(p => p.shape)).toEqual(['box', 'box', 'disc', 'tri']);
        const shadow = parts[2]!, tip = parts[3]!;
        expect(shadow.y).toBeGreaterThan(last);
        last = shadow.y;
        expect(shadow.y - shadow.sx).toBeGreaterThanOrEqual(1 - card.reach - 1e-9);
        expect(shadow.y + shadow.sx).toBeLessThanOrEqual(card.y2 + card.reach + 1e-9);
        expect(tip.y).toBeGreaterThan(shadow.y);
        expect(tip.y + tip.sx / 2).toBeLessThan(shadow.y + shadow.sx);
      }
    }
  });

  it('steps both tells and leaves live or spent marks untouched', () => {
    for (const card of [fan, rake]) {
      expect(draw(card, .7, REDUCE_MOTION_BIT)).toEqual(draw(card, .5));
      expect(draw(card, 1, 0, 'live')).toEqual({ painted: false, parts: [] });
      expect(draw(card, 1, 0, 'tell', true)).toEqual({ painted: false, parts: [] });
    }
  });
});
