import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { SceneModel } from '../../../src/scenes/level/model';
import { layItem } from '../../../src/scenes/level/table';
import { entryBendLA6 } from '../../../src/world/bodies/entry-la6';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { FLAG } from '../../../src/world/sheets/words';
import { bossFixture, enter, ticks } from '../../sim/boss/helpers';
import { item, recorder } from '../marks/raster';

it('keeps the Cannon entry on its real clock and bends the hit mask with the painted cannon', () => {
  const f = bossFixture({ level: 'LA6.7' });
  const cannon = enter(f, 0);
  const { state } = f;
  const model = new SceneModel();
  const pack = JSON.parse(readFileSync('public/assets/la6/pack.json', 'utf8')) as PackJson;
  hold(pack);
  try {
    model.tick(state, f.ctx.takeEvents());
    const row = model.list(state, 0).find(i => i.kind === 'enemy' && i.id === cannon.id)!;
    expect(row).toMatchObject({ state: 'entry', stateSince: cannon.act!.since, until: cannon.act!.until, form: 'boss' });
    const { sink } = recorder(0, state.clock.tick);
    const bodies: Parameters<WorldSink['picture']>[] = [];
    const masks: Parameters<NonNullable<WorldSink['shapeOf']>>[] = [];
    sink.picture = (...args) => { bodies.push(args); };
    sink.shapeOf = (...args) => { masks.push(args); };
    expect(layItem({ ...row, flags: row.flags | FLAG.flash }, sink)).toBe(true);
    const body = bodies.find(b => b[0].endsWith('_cannon'))!;
    expect(body[12]!.dy).toBeGreaterThan(0);
    expect(masks.find(m => m[0] === body[0])![11]).toBe(body[12]);
    expect(bodies.some(b => b[0].endsWith('_hammer'))).toBe(false);
  } finally { drop(pack); }
});

it('braces the real Dread Cannon at ring lock and never replays its arrival on a late sighting', () => {
  const f = bossFixture({ level: 'LA6.7' });
  const body = enter(f, 0);
  const fight = f.state.boss!;
  const { since, until } = body.act!;
  const key = 'field-la6-dread/' + body.body + '_cannon';
  const actor = item('enemy', { form: 'boss', look: body.body, picture: 2, state: fight.pose,
    stateSince: since, until });
  function bend(a = actor, width = 320) {
    return entryBendLA6(a, recorder(0, f.state.clock.tick).sink, key, 0, 0, width, 247, 0);
  }
  expect(bend()!.dy).toBeGreaterThan(0);
  ticks(f, f.ctx.ticks(2*f.data.number('boss_entry_key_s')));
  expect(bend()!.dy).toBeLessThan(0);
  ticks(f, f.ctx.ticks(f.data.number('boss_entry_key_s')));
  const back = bend()!;
  expect(back.dx).toBeLessThan(0);
  expect(back.from).toBeLessThan(0);
  expect(bend(actor, -320)!.dx).toBe(-back.dx);
  expect(bend({ ...actor, since: f.state.clock.tick })).toEqual(back);
  for (const flags of [FLAG.stunned, FLAG.untargetable, FLAG.reduceMotion]) {
    expect(bend({ ...actor, flags })).toBeUndefined();
  }
  expect(bend({ ...actor, pale: 0 })).toBeUndefined();
  expect(bend({ ...actor, deadAt: f.state.clock.tick })).toBeUndefined();
  expect(bend({ ...actor, pose: 'out' })).toBeUndefined();
  ticks(f, until - f.state.clock.tick);
  expect(fight.pose).not.toBe('entry');
  expect(bend()).toBeUndefined();
  expect(bend({ ...actor, state: fight.pose, until: until + 1 })).toBeUndefined();
});
