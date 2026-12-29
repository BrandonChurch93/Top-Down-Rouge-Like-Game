import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { DEAD_FUSE_CARD, siegeLink } from '../../../src/scenes/level/dead-fuse';
import { bodyId } from '../../../src/sim/enemies/index';
import { keysOf } from '../../../src/sim/enemies/hand';
import { num } from '../../../src/sim/enemies/reads';
import { register, unregister } from '../../../src/world/index';
import { regularBody, regularPainter } from '../../../src/world/bodies/regular';
import { makeBed } from './driver';

it('keeps a fallen Siege Sapper under the neutral chain spark until the pop, not a second live keg', ({ onTestFinished }) => {
  const bed = makeBed(undefined, undefined, 'LA1.3'), state = bed.state;
  const id = bodyId(bed.data, 'LA1', 'Siege Sapper'), part = 'body-la1-siege-sapper';
  const { frames } = JSON.parse(readFileSync('public/assets/la1/pack.json', 'utf8'));
  const paint = regularPainter(regularBody(id, part), key => frames[key]);
  register('enemy', id, 'regular', paint);
  onTestFinished(() => unregister('enemy', id, 'regular'));
  const lit = bed.put(id, 'regular', { x: 1, y: 0 });
  for (let i = 0; i < bed.ctx.ticks(2) && keysOf(lit).st !== 'tell'; i++) bed.step();
  expect(keysOf(lit).st).toBe('tell');
  const link = bed.put(id, 'regular', { x: lit.pos.x + .86, y: lit.pos.y });
  link.slowMult = 0;
  const scene = new SceneModel();
  const step = () => { bed.step(); scene.tick(state, bed.events.splice(0)); };
  const due = keysOf(lit).until;
  while (state.clock.tick < due) step();
  const pop = state.hazards.find(h => h.ownerId === link.id && siegeLink(h))!;
  expect(pop.effect).toBe('none');
  const delay = bed.ctx.ticks(num(DEAD_FUSE_CARD, 'chainDelay_s'));
  for (let i = 0; i <= delay; i++) {
    const rows = scene.list(state, .5);
    const cuts = (who: number) => {
      const keys: string[] = [];
      for (const row of rows) if (row.kind === 'enemy' && row.id === who)
        paint(row, { now: state.clock.tick + .5, add() {}, picture(key) {
          if (key.startsWith(part + '/')) keys.push(key);
        } });
      return keys;
    };
    if (i === 0) expect(cuts(lit.id)).toContain(part + '/strike-1');
    expect(rows.some(q => q.kind === 'hazard' && q.id === pop.id)).toBe(false);
    if (i === delay) {
      expect(cuts(link.id)).toEqual([]);
      break;
    }
    expect(rows.some(q => q.kind === 'warning' && q.id === pop.id && q.look === 'neutral')).toBe(true);
    expect(cuts(link.id)).toEqual([part + '/death-1']);
    step();
  }
});
