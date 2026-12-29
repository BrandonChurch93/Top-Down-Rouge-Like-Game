import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart } from '../../../src/sim';
import { lookFor } from '../../../src/world';
import { drop, showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { bodyId } from '../../../src/sim/enemies/index';
import { num } from '../../../src/sim/enemies/reads';
import { rangedLA6 } from '../../../src/world/bodies/ranged-la6';
import { FLAG } from '../../../src/world/sheets/words';
import { makeBed } from '../../sim/enemies/driver';
import { item, recorder } from '../marks/raster';

it('keeps the standing Magma Imp boiler lit until the LA6.3 blast tick', ({ onTestFinished }) => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la6/pack.json', 'utf8'));
  const look = 'enemy_la6_magma_imp', key = 'field-la6/' + look;
  showSheet(pack, pack.frames[key]!.sheet, true);
  onTestFinished(() => drop(pack));
  const sim = createSim({ ...firstRideStart(), level: 'LA6.3', firstRun: false }, 1, 'computer', buildModules());
  const { state, ctx } = sim, scene = new SceneModel();
  const imp = ctx.modules.enemies.spawn(state, ctx, { body: look, form: 'regular',
    pos: { x: 1, y: .2 }, hp: 200, hpMult: 1, slot: -1 });
  let lit = 0;
  for (let i = 0; i < ctx.ticks(3); i++) {
    const { events } = sim.step([]);
    scene.tick(state, events);
    const ring = state.hazards.find(q => q.ownerId === imp.id && q.attack === 'Lit Fuse');
    if (!ring) continue;
    const { sink, parts } = recorder(.01, state.clock.tick);
    let lip: { x: number; y: number } | undefined;
    sink.picture = (id, x, y, w, h, rot, _rgb, alpha) => {
      if (id !== key || !alpha) return;
      const u = (73/178-.5)*w, v = (37/192-1)*h;
      lip = { x: x + u*Math.cos(rot) - v*Math.sin(rot), y: y + u*Math.sin(rot) + v*Math.cos(rot) };
    };
    const row = scene.list(state, 1).find(q => q.kind === 'enemy' && q.id === imp.id);
    if (row) lookFor(row.kind, row.look, row.form)!(row, sink);
    const jet = parts.filter(p => p.colour === 0xffeb91);
    if (ring.phase === 'live') {
      expect(events.some(e => e.type === 'attackBeat' && e.id === imp.id && e.beat === 'strike')).toBe(true);
      expect(lit).toBeGreaterThan(0);
      expect(jet).toHaveLength(0);
      return;
    }
    expect(lip).toBeDefined();
    expect(jet).toHaveLength(1);
    expect(jet[0]!.x).toBeCloseTo(lip!.x);
    expect(jet[0]!.y).toBeCloseTo(lip!.y);
    lit++;
  }
  throw Error('Missing Lit Fuse blast');
});

function tell(name: string, range: number) {
  const bed = makeBed();
  const p = bed.state.rider.pos;
  const e = bed.put(bodyId(bed.data, 'LA6', name), 'regular', { x: p.x + range, y: p.y });
  e.slowMult = 0;
  for (let i = 0; i < bed.ctx.ticks(3) && !e.act; i++) bed.step();
  expect(e.act?.state).toBe('tell');
  const act = e.act!;
  const look = name === 'Magma Imp' ? 'enemy_la6_magma_imp' : 'enemy_la6_cinder_acolyte';
  function draw(now: number, tough = false, flags = 0, deadAt?: number) {
    const { sink, parts } = recorder(0, now);
    const actor = item('enemy', { look, form: 'regular', state: act.state, card: act.card,
      angle: Math.atan2(act.dir.y, act.dir.x), stateSince: act.since, until: act.until, flags, deadAt });
    const key = (tough ? 'field-la6-tough/' : 'field-la6/') + look + '_tell';
    rangedLA6(actor, sink, key, 0, 0, name === 'Magma Imp' ? -178 : -175, 192, 0);
    return parts;
  }
  return { bed, e, act, draw };
}

it('charges the mirrored palm down the unmarked Single Bolt bearing only until release', () => {
  const card = 'Single Bolt, Skirmisher';
  const { bed, e, act, draw } = tell('Cinder Acolyte', (num(card, 'rangeFrom_L') + num(card, 'range_L'))/2);
  expect(bed.state.hazards.some(h => h.ownerId === e.id)).toBe(false);
  const start = draw(act.since), end = draw(act.until - 1, true);
  expect(start[0]).toMatchObject({ x: -52.5, y: -145 });
  expect(end[0]!.sx).toBeGreaterThan(start[0]!.sx);
  expect(end.at(-1)!.x).toBeLessThan(end[0]!.x);
  expect(draw(act.until)).toEqual([]);
});

it('primes the boiler above the Imp during Lit Fuse but never continues into Dead Fuse', () => {
  const { act, draw } = tell('Magma Imp', num('Lit Fuse, Sapper', 'range_L')*.8);
  const first = draw(act.since, true);
  expect(first[0]).toMatchObject({ x: 16, y: -155 });
  expect(first.every(p => p.y <= -155)).toBe(true);
  expect(draw(act.until - 1)).not.toEqual(first);
  expect(draw(act.since, true, FLAG.reduceMotion)).toEqual(draw(act.until - 1, true, FLAG.reduceMotion));
  expect(draw(act.since, false, 0, act.since)).toEqual([]);
  expect(draw(act.until)).toEqual([]);
});
