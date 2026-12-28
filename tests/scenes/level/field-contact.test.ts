import { expect, it } from 'vitest';
import { fieldContact } from '../../../src/scenes/level/field-contact';
import { bodyDef, bodyId } from '../../../src/sim/enemies/bodies';
import { charger } from '../../../src/sim/enemies/charger';
import { eliteNumber } from '../../../src/sim/enemies/elites/index';
import { besideLine, hazardsOf, makeBed, VIEW_OF_ONE } from '../../sim/enemies/driver';
import { makeEliteBed, start, stepWhile } from '../../sim/enemies/elites/bed';
import { makeHandBed } from '../../sim/enemies/handbed';
import { pairStartL } from '../../sim/enemies/pair-start';

it.each(['regular', 'elite'] as const)('follows the live %s charger, never its tell or a spent hit', form => {
  const bed = makeHandBed([charger]);
  bed.rider({ x: 2, y: 0 });
  const e = bed.put('LA1', 'Battering Rammer', form, { x: 0, y: 0 });
  bed.step();
  const h = bed.hazardsOf(e)[0]!;
  expect(fieldContact(h)).toBeUndefined();
  bed.until(() => h.phase === 'live');
  const front = structuredClone(h.shape);
  bed.step();
  expect(h.shape).not.toEqual(front);
  expect(fieldContact(h)).toBe(h.shape);
  expect(fieldContact({ ...h, phase: 'spent' })).toBeUndefined();
  expect(fieldContact({ ...h, seen: 'spent' })).toBeUndefined();
  expect(fieldContact({ ...h, mark: { ...h.mark!, preview: true } })).toBeUndefined();
  expect(fieldContact({ ...h, mark: { ...h.mark!, kind: 'none' } })).toBeUndefined();
  expect(fieldContact({ ...h, owner: 'boss' })).toBeUndefined();
});

it('follows both live cuts of Crossing Pair even as the mark shrinks with them', () => {
  const bed = makeBed(undefined, VIEW_OF_ONE);
  const id = bodyId(bed.data, 'LA1', 'Gargoyle Hound');
  const card = bodyDef(bed.data, id, 'elite').cards.find(c => c.name === 'Crossing Pair')!;
  const e = bed.put(id, 'elite', { ...bed.state.rider.pos });
  e.pos = besideLine(bed.state, e.ai['side'] as number, pairStartL(bed, e));
  e.prev = { ...e.pos };
  e.slowMult = 0;
  const cuts = new Set<number>();
  bed.step(bed.ctx.ticks(bed.data.number('arrival_grace_s') + 2 * (card.tellS + card.strikeS + card.recoveryS)) + 1, () => {
    if (e.ai['st'] === 'tell') e.slowMult = 1;
    for (const h of hazardsOf(bed, e)) if (h.attack === card.name && h.phase === 'live') {
      expect(fieldContact(h)).toBe(h.shape);
      cuts.add(h.id);
    }
  });
  expect(cuts.size).toBe(2);
});

it('uses the moving Acid Stampede box rather than the forecast and rejects strips and shots', () => {
  const heading = 'Acid Stampede, Bile-Belly Troll';
  const bed = makeEliteBed('Bile-Belly Troll');
  bed.rider((eliteNumber(heading, 'rangeFrom_L') + eliteNumber(heading, 'range_L')) / 2, 0);
  start(bed, heading);
  const h = bed.state.hazards.find(h => h.card === heading)!;
  stepWhile(bed, () => h.phase === 'tell', () => bed.step(), 'live stampede');
  expect(h.shape).not.toEqual(h.mark!.shape);
  expect(fieldContact(h)).toBe(h.shape);
  expect(fieldContact({ ...h, shape: h.mark!.shape })).toBeUndefined();
  expect(fieldContact({ ...h, own: { ...h.own, form: 'strip' } })).toBeUndefined();
  expect(fieldContact({ ...h, prev: { x: 0, y: 0 }, mark: { ...h.mark!, kind: 'boltLine' } })).toBeUndefined();
});
