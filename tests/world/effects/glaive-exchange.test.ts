import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { settingNumbers } from '../../../src/data/index';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, STEER_GRID, type InputBody } from '../../../src/sim/index';
import { partnerRelic } from '../../../src/sim/cards/pool';
import { taughtBodies } from '../../../src/sim/director/index';
import { statusRow } from '../../../src/sim/weapons/frame';
import { weaponLines } from '../../../src/world/effects/index';
import { GLAIVE_FRAME, GLAIVE_LOOK as item } from '../../../src/world/effects/glaive';
import { BED_SEEDS, data, level, start } from '../../sim/integration/bed';

it('keeps the returning Rime blade through Collect but retimes the first twin launch', () => {
  const sim = createSim({ ...start, firstRun: false, loadout: { ...start.loadout, starter: item } },
    BED_SEEDS[0], 'computer', buildModules());
  const { state, ctx, modules } = sim;
  const cap = data.number('rank_cap');
  for (let i = 1; i < cap; i++) modules.cards.grant(state, ctx, item);
  modules.cards.grant(state, ctx, partnerRelic(item));
  const scene = new SceneModel();
  const frames = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')).frames;
  const paint = weaponLines(key => frames[key]).find(l => l.look === item)!.painter;
  const rider = state.rider;
  const foe = modules.enemies.spawn(state, ctx, { body: taughtBodies(data, level)[0]!.id, form: 'regular',
    pos: { x: rider.pos.x + 3.7, y: rider.pos.y }, hpMult: 1, hp: 500, slot: -1 });
  const speed = settingNumbers('w_glaive_speed_L_s')[cap - 1]!;
  const damage = settingNumbers('w_glaive_damage')[cap - 1]!;
  const oldPeriodTicks = ctx.ticks(settingNumbers('w_glaive_cooldown_s')[cap - 1]!);
  const evolvedPeriodTicks = ctx.ticks(data.number('w_glaive_cooldown_s_evolved'));
  let thrown = -1, collect = -1, caught = -1, twins = -1, old = -1;
  const hits: number[] = [];
  for (let i = 0; i < ctx.ticks(6) && twins < 0; i++) {
    const o = state.run.overlay;
    const inputs: InputBody[] = [];
    if (o?.kind === 'chest' && state.run.gateTick >= o.inputFrom) {
      if (o.stage === 'reveal') inputs.push({ type: 'skip' });
      else if (o.stage === 'choice') inputs.push({ type: 'prompt', prompt: 'chestChoice', choice: 'evolved_winters_crescent' });
      else inputs.push({ type: 'prompt', prompt: 'chestCollect' });
    }
    inputs.push({ type: 'steer', x: STEER_GRID, y: 0 });
    const { events } = sim.step(inputs);
    scene.tick(state, events);
    const now = state.clock.tick;
    const blades = state.shapes.filter(s => s.weapon === item);
    const rows = scene.list(state, 1).filter(s => s.kind === 'shape' && s.look === item);
    const pics: number[] = [];
    for (const row of rows) paint(row, { now, add() {}, picture(key, x) { if (key === GLAIVE_FRAME) pics.push(x); } });
    for (const e of events) {
      if (e.type === 'evolved') collect = now;
      if (e.type === 'enemyHit' && e.weapon === item && e.id === foe.id) {
        hits.push(now);
        expect(e.amount).toBe(damage);
        expect(statusRow(foe, now).chill).toBe(hits.length);
      }
      if (e.type === 'weaponFired' && e.weapon === item && e.beat === 'catch') {
        expect(e.form).toBe('base');
        expect(rows[0]!.form).toBe('base');
        expect(caught).toBe(-1);
        caught = now;
        expect(rider.pos).not.toEqual(rider.prev);
        expect(rows[0]!.state).toBe('catch');
        expect([rows[0]!.x, rows[0]!.y]).toEqual([rider.pos.x, rider.pos.y]);
        expect(pics).toHaveLength(1);
      }
    }
    if (!blades.length) continue;
    if (thrown < 0) { thrown = now; old = blades[0]!.id; }
    // Open the chest two steps into the return, before crossing the same foe again.
    if (!o && now === thrown + 29) modules.chests.drop(state, ctx, { ...rider.pos }, 'elite');
    expect(pics).toHaveLength(blades.length);
    if (caught === -1) {
      expect(blades.map(b => b.id)).toEqual([old]);
      if (collect >= 0) {
        expect(blades[0]!.form).toBe('base');
        expect(rows[0]!.form).toBe('base');
        expect(rows[0]!.size2).toBeCloseTo(speed / ctx.ticks(1));
        expect(Math.cos(rows[0]!.angle)).toBeCloseTo(-1);
      }
    } else {
      twins = now;
      expect(blades).toHaveLength(2);
      expect(blades.map(b => b.form)).toEqual(['evolved', 'evolved']);
      expect(Math.cos(rows[0]!.angle - rows[1]!.angle)).toBeCloseTo(-1);
      for (const row of rows) expect(row.size2).toBeCloseTo(data.number('w_glaive_speed_L_s_evolved') / ctx.ticks(1));
    }
  }
  expect(hits).toHaveLength(2);
  expect(hits[0]!).toBeLessThan(collect);
  expect(hits[1]!).toBeGreaterThanOrEqual(collect);
  expect(caught).toBeGreaterThan(collect);
  expect(twins).toBeGreaterThan(caught);
  // Both forms have the same windup. Compare actual blade releases, not windup beats.
  const due = thrown + oldPeriodTicks;
  expect(twins).toBe(collect + Math.ceil((due - collect) * evolvedPeriodTicks / oldPeriodTicks));
});
