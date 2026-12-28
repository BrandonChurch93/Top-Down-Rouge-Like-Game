import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { bodyId } from '../../../src/sim/enemies/index';
import { num } from '../../../src/sim/enemies/reads';
import { rangedLA8 } from '../../../src/world/bodies/ranged-la8';
import { FLAG } from '../../../src/world/sheets/words';
import { hazardsOf, makeBed } from '../../sim/enemies/driver';
import { item, recorder } from '../marks/raster';

it('aims the unmarked Cantor chime along the actual locked bolt after a sidestep', () => {
  const bed = makeBed(undefined, undefined, 'LA8.2'), scene = new SceneModel();
  const rider = bed.state.rider.pos;
  const card = 'Single Bolt, Skirmisher';
  const distance = (num(card, 'range_L')+num(card, 'rangeFrom_L'))/2;
  const e = bed.put(bodyId(bed.data, 'LA8', 'Choir Cantor'), 'regular',
    { x: rider.x+.15, y: rider.y+distance });
  e.slowMult = 0;
  for (let i = 0; i < bed.ctx.ticks(3) && !e.act; i++) bed.step();
  const act = e.act!;
  expect(act.state).toBe('tell');
  function glint(w: number, rot: number, tough: boolean) {
    scene.tick(bed.state, []);
    const body = scene.list(bed.state, 1).find(o => o.kind === 'enemy' && o.id === e.id)!;
    const { sink, parts } = recorder(0, bed.state.clock.tick);
    const key = (tough ? 'field-la8-tough/' : 'field-la8/')+body.look+'_tell';
    rangedLA8(body, sink, key, 0, 0, w, 1, rot);
    const p = parts.at(-1)!;
    const dx = p.x-(1-18/192)*Math.sin(rot), dy = p.y+(1-18/192)*Math.cos(rot);
    expect(Math.hypot(dx, dy)).toBeLessThan(.071);
    expect(hazardsOf(bed, e)).toHaveLength(0);
    return Math.atan2(dy, dx);
  }
  const lock = glint(59/192, 0, false);
  rider.x += 1;
  bed.step(act.until-bed.state.clock.tick-1);
  expect(glint(-59/192, .16, true)).toBeCloseTo(lock);
  bed.step();
  const shot = hazardsOf(bed, e).find(h => h.phase === 'live')!;
  expect(lock).toBeCloseTo(-Math.PI/2);
  expect(Math.atan2(shot.own['vy'] as number, shot.own['vx'] as number)).toBeCloseTo(lock);
});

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
