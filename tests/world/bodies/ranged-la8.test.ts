import { expect, it } from 'vitest';
import { bodyId } from '../../../src/sim/enemies/index';
import { num } from '../../../src/sim/enemies/reads';
import { rangedLA8 } from '../../../src/world/bodies/ranged-la8';
import { FLAG } from '../../../src/world/sheets/words';
import { makeBed } from '../../sim/enemies/driver';
import { item, recorder } from '../marks/raster';

function primed(cantor: boolean) {
  const bed = makeBed(undefined, undefined, cantor ? 'LA8.2' : 'LA8.6');
  const name = cantor ? 'Choir Cantor' : 'Votive Censer';
  const card = cantor ? 'Single Bolt, Skirmisher' : 'Lit Fuse, Sapper';
  const distance = (num(card, 'range_L') + (cantor ? num(card, 'rangeFrom_L') : 0))/2;
  const rider = bed.state.rider.pos;
  const e = bed.put(bodyId(bed.data, 'LA8', name), 'regular', { x: rider.x+distance, y: rider.y });
  e.slowMult = 0;
  for (let i = 0; i < bed.ctx.ticks(3) && !e.act; i++) bed.step();
  const act = e.act!;
  expect(act).toMatchObject({ state: 'tell', card });
  function draw(now: number, beat = act, flags = 0, face = 1) {
    const body = item('enemy', { flags, card: beat.card, state: beat.state, stateSince: beat.since, until: beat.until });
    const key = cantor ? 'field-la8/enemy_la8_choir_cantor' : 'field-la8-tough/enemy_la8_votive_censer';
    const { sink, parts } = recorder(0, now);
    rangedLA8(body, sink, key+'_'+beat.state, 0, 0, face*(cantor ? 59 : 170)/192, 1, 0);
    return parts;
  }
  return { bed, e, act, draw };
}

it('charges the upright Single Bolt finial through the last tell tick and follows the lowered release grip', () => {
  const { bed, e, act, draw } = primed(true);
  expect(draw(act.until-1)[0]!.sy).toBeGreaterThan(draw(act.since)[0]!.sy);
  expect(draw(act.until)).toEqual([]);
  bed.step(act.until-bed.state.clock.tick);
  expect(e.act?.state).toBe('strike');
  const release = draw(act.until, e.act!);
  expect(release[0]!.x).toBeGreaterThan(0);
  expect(draw(act.until, e.act!, FLAG.reduceMotion, -1)[0]!.x).toBeCloseTo(-release[0]!.x);
  bed.step(e.act!.until-bed.state.clock.tick);
  expect(draw(bed.state.clock.tick, e.act!)).toEqual([]);
});

it('burns down the tough Censer fuse then breaks its cage only during the retained blast', () => {
  const { bed, e, act, draw } = primed(false);
  expect(draw(act.until-1).at(-1)!.y).toBeGreaterThan(draw(act.since).at(-1)!.y);
  bed.step(act.until-bed.state.clock.tick);
  const gone = bed.state.departed.find(d => d.enemyId === e.id)!;
  const blast = { ...act, state: 'strike' as const, since: gone.tick, until: gone.blast!.strikeUntil };
  expect(draw(gone.tick, blast).length).toBeGreaterThan(0);
  expect(draw(blast.until, blast)).toEqual([]);
  expect(draw(gone.tick, { ...blast, card: 'Dead Fuse, Sapper' })).toEqual([]);
});
