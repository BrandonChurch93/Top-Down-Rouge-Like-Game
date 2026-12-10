// The card's rectangle as the mark of a lane, a box and a strip (the manager's BUILD-36: "a lane hurts and
// is painted as its card's rectangle, square at its two ends"; the lead's order of Dec 3, 2026, 5:27 PM MT:
// "the card's rectangle is carried in the hazard's mark as a box for the paint"). What hurts is that same
// rectangle, corner to corner (the keeper's rows O778, O780: the stand-in capsule that lay in it is gone).
// Every size is the card's own measure by its name.
import { describe, expect, it } from 'vitest';
import type { AnyShape, Enemy, Hazard, Vec } from '../../../src/sim/contract/index';
import { bodyDef, bodyId } from '../../../src/sim/enemies/bodies';
import { burrower, stripSize } from '../../../src/sim/enemies/burrower';
import { keysOf } from '../../../src/sim/enemies/hand';
import { HANDS } from '../../../src/sim/enemies/hands';
import { num } from '../../../src/sim/enemies/reads';
import { hazardsOf, makeBed } from './driver';
import { makeHandBed } from './handbed';

/** A float's slack in a comparison of two places, in L: no number of the game. */
const SLACK = 1e-9;
const ORIGIN: Vec = { x: 0, y: 0 };

/** A box's two sides, the longer first. */
function sidesOf(shape: AnyShape): [number, number] {
  if (shape.kind !== 'box') throw new Error(`the mark's shape is a ${shape.kind}`);
  const a = 2 * Math.sqrt(shape.hx * shape.hx + shape.hy * shape.hy);
  const b = 2 * shape.w;
  return a >= b ? [a, b] : [b, a];
}

/** How far a place lies beyond a box along its two axes; nought or less inside. */
function beyond(box: AnyShape, p: Vec): number {
  if (box.kind !== 'box') throw new Error(`the mark's shape is a ${box.kind}`);
  const half = Math.sqrt(box.hx * box.hx + box.hy * box.hy);
  const ux = box.hx / half;
  const uy = box.hy / half;
  const along = Math.abs((p.x - box.x) * ux + (p.y - box.y) * uy) - half;
  const across = Math.abs((p.y - box.y) * ux - (p.x - box.x) * uy) - box.w;
  return Math.max(along, across);
}

/** What hurts is the mark's own rectangle, side for side. */
function fills(h: Hazard, label: string): void {
  expect(h.shape.kind, label).toBe('box');
  expect(h.shape, label).toEqual(h.mark!.shape);
}

describe('the card\'s rectangle is the mark, and what hurts is that rectangle itself (BUILD-36; the keeper\'s rows O778, O780)', () => {
  it('Crossing Pair, an elite Pack Flanker\'s lane: the whole lane in the tell, the moving front in the strike, the word chevrons (way A, ENEMIES-behaviours.md l.48, l.142; chevrons.test.ts)', () => {
    const bed = makeBed();
    const id = bodyId(bed.data, 'LA1', 'Gargoyle Hound');
    const card = bodyDef(bed.data, id, 'elite').cards.find((c) => c.name === 'Crossing Pair')!;
    expect([card.kind, card.mark]).toEqual(['lane', true]);
    const rider = bed.state.rider.pos;
    const e = bed.put(id, 'elite', { x: rider.x + (card.minL + card.rangeL) / 2, y: rider.y });
    let tells = 0;
    let strikes = 0;
    const fronts = new Set<number>();
    const note = (): void => {
      for (const h of hazardsOf(bed, e)) {
        if (h.attack !== card.name || h.phase === 'spent') continue;
        expect(h.mark?.kind).toBe('chevrons');
        const [long, short] = sidesOf(h.mark!.shape);
        if (h.phase === 'tell') {
          tells += 1;
          expect([long, short][0]).toBeCloseTo(card.reachL);
          expect([long, short][1]).toBeCloseTo(card.widthL);
          fills(h, 'tell');
        } else {
          strikes += 1;
          // The front's rectangle is the lane's whole width across, however short it is along the lane.
          expect([long, short].some((s) => Math.abs(s - card.widthL) < SLACK), `strike ${long} ${short}`).toBe(true);
          fills(h, 'strike');
          fronts.add(h.mark!.shape.kind === 'box' ? h.mark!.shape.x : 0);
        }
      }
    };
    note();
    bed.step(bed.ctx.ticks(bed.data.number('arrival_grace_s') + 2 * (card.tellS + card.strikeS + card.recoveryS)) + 1, note);
    expect(tells).toBeGreaterThan(0);
    expect(strikes).toBeGreaterThan(1);
    // The mark moves with the front.
    expect(fronts.size).toBeGreaterThan(1);
  });

  it('Elite Shell Snap, an elite Splitter\'s box: the card\'s box from the feet in the tell, kind clamp', () => {
    const heading = 'Elite Shell Snap, elite Splitter';
    const bed = makeHandBed(HANDS.map((h) => h.hand));
    bed.rider({ x: num('Shell Snap, Splitter', 'range_L') / 2, y: 0 });
    const e = bed.put('LA4', 'Sand Wraith', 'elite', ORIGIN);
    expect(bed.until(() => keysOf(e).st === 'tell')).toBe(true);
    const told = bed.hazardsOf(e).filter((h) => h.attack === heading.split(',')[0]);
    expect(told.length).toBe(1);
    const h = told[0]!;
    expect([h.phase, h.mark?.kind, h.mark?.from]).toEqual(['tell', 'clamp', bed.state.clock.tick]);
    const want = [num(heading, 'boxLength_L'), num(heading, 'boxWidth_L')].sort((a, b) => b - a);
    const got = sidesOf(h.mark!.shape);
    expect(got[0]).toBeCloseTo(want[0]!);
    expect(got[1]).toBeCloseTo(want[1]!);
    fills(h, heading);
    // The feet's edge: the feet are on the box's rim, nothing of it behind them.
    expect(beyond(h.mark!.shape, e.pos)).toBeCloseTo(0);
  });

  for (const [form, land, name] of [['regular', 'LA2', 'Root Creeper'], ['elite', 'LA2', 'Root Creeper']] as const) {
    it(`the Burrower's strip, ${form}: the strip's own rectangle in the tell, kind fissure, on every break`, () => {
      const bed = makeHandBed([burrower]);
      const heading = form === 'elite' ? 'Double Break, elite Burrower' : 'Erupt, Burrower';
      bed.rider({ x: (num(heading, 'digFrom_L') + num(heading, 'digTo_L')) / 2, y: 0 });
      const e: Enemy = bed.put(land, name, form, ORIGIN);
      const breaks = form === 'elite' ? 2 : 1;
      for (let nth = 0; nth < breaks; nth += 1) {
        expect(bed.until(() => keysOf(e).st === 'tell'), `break ${nth}`).toBe(true);
        const h = bed.hazardsOf(e)[0]!;
        expect([h.phase, h.mark?.kind, h.mark?.from], `break ${nth}`).toEqual(['tell', 'fissure', bed.state.clock.tick]);
        const { len, width } = stripSize(bed.state, bed.ctx, e, nth);
        const got = sidesOf(h.mark!.shape);
        expect(got[0], `break ${nth}`).toBeCloseTo(Math.max(len, width));
        expect(got[1], `break ${nth}`).toBeCloseTo(Math.min(len, width));
        fills(h, `break ${nth}`);
        // The strip starts behind the seam by the card's measure: the seam lies that far inside the rim.
        expect(beyond(h.mark!.shape, e.pos), `break ${nth}`).toBeCloseTo(0 - Math.min(num(heading, 'seamBack_L'), width / 2));
        if (nth + 1 < breaks) expect(bed.until(() => keysOf(e).st !== 'tell' && keysOf(e).st !== 'strike'), `after break ${nth}`).toBe(true);
      }
    });
  }
});
