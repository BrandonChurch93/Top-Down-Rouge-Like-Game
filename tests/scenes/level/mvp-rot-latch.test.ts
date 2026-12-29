import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, type InputBody } from '../../../src/sim/index';
import { partnerRelic } from '../../../src/sim/cards/pool';
import { taughtBodies } from '../../../src/sim/director/index';
import { BED_SEEDS, data, level, start } from '../../sim/integration/bed';

it('carries live Curse Rot through Collect and jumps from the moving primary’s death point', () => {
  const curse = 'blight_curse', mire = 'plague_mire';
  const sim = createSim({ ...start, firstRun: false, poolUnlocks: [curse, mire] }, BED_SEEDS[0], 'computer', buildModules());
  const { state, modules, ctx } = sim;
  const scene = new SceneModel();
  state.build.weapons = [{ ...state.build.weapons[0]!, item: mire, rank: 2, own: {} }];
  modules.weapons.rebuild(state, ctx);
  const spawn = (x: number, y: number, hp: number) => modules.enemies.spawn(state, ctx, {
    body: taughtBodies(data, level)[0]!.id, form: 'regular', pos: { x, y }, hpMult: 1, hp, slot: -1,
  });
  const primary = spawn(2.6, 0, 21);
  let contact: typeof primary | undefined;
  for (const y of [0, .6, -.6, 1.2]) spawn(3.5, y, 500);
  const gap = ctx.ticks(data.number('w_curse_jump_gap_s'));
  let marked = -1, evolved = -1, dead = -1;
  let origin = { x: 0, y: 0 }, first = origin;
  const bursts: number[] = [], links: number[] = [], spread: number[] = [];
  const pending: number[] = [];
  for (let i = 0; i < ctx.ticks(5); i++) {
    const o = state.run.overlay;
    const inputs: InputBody[] = [];
    if (o?.kind === 'chest' && state.run.gateTick >= o.inputFrom) {
      if (o.stage === 'reveal') inputs.push({ type: 'skip' });
      else if (o.stage === 'choice') inputs.push({ type: 'prompt', prompt: 'chestChoice', choice: 'evolved_pestilence' });
      else inputs.push({ type: 'prompt', prompt: 'chestCollect' });
    }
    if (i === 3) {
      for (let n = 0; n < data.number('rank_cap'); n++) modules.cards.grant(state, ctx, curse);
      modules.cards.grant(state, ctx, partnerRelic(curse));
    }
    const { events } = sim.step(inputs);
    scene.tick(state, events);
    const now = state.clock.tick;
    for (const e of events) {
      if (e.type === 'enemyHit' && e.weapon === curse && e.id === primary.id) {
        marked = now;
        first = e.pos;
        contact = spawn(0, 0, 500);
        modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
      }
      if (e.type === 'evolved') {
        evolved = now;
        expect(contact?.status['rot']).toContainEqual(expect.objectContaining({ weapon: 'mutation_blight' }));
        const slot = state.build.weapons.find(s => s.item === curse)!;
        expect(slot.own['marks']).toEqual([expect.objectContaining({ id: primary.id })]);
      }
      if (e.type === 'enemyKilled' && e.id === primary.id) {
        expect(e.weapon).toBe(mire);
        dead = now;
        origin = e.pos;
      }
      if (e.type === 'weaponFired' && e.weapon === curse && e.beat === 'burst') {
        expect(e.form).toBe('evolved');
        expect(e.pos).toEqual(origin);
        bursts.push(now);
      }
    }
    if (dead < 0) continue;
    const rows = scene.list(state, 1).filter(r => r.look === curse && r.kind === 'shape' && r.stateSince === now);
    const hits = events.filter(e => e.type === 'enemyHit' && e.weapon === curse);
    expect(rows).toHaveLength(hits.length);
    for (const [index, hit] of hits.entries()) {
      if (hit.type !== 'enemyHit') continue;
      expect(state.enemies.some(e => e.id === hit.id && !e.gone && e.hp > 0)).toBe(true);
      const original = (now - marked) % gap === 0;
      const form = original ? 'base' : 'evolved';
      expect(rows[index]).toMatchObject({ form, x2: hit.pos.x, y2: hit.pos.y });
      expect(hit.castForm).toBe(original ? 'base' : undefined);
      if (original || now !== dead + 1 + gap) {
        expect(events).toContainEqual(expect.objectContaining({ type: 'weaponFired', weapon: curse, beat: 'jump', form, pos: hit.pos }));
      }
      if (original) pending.push(now);
      else {
        expect((now - dead - 1) % gap).toBe(0);
        spread.push(hit.id);
      }
    }
    for (const row of rows) {
      expect(hits).toContainEqual(expect.objectContaining({ pos: { x: row.x2, y: row.y2 } }));
      if (now === marked + gap || now === dead + 1 + gap) {
        expect({ x: row.x, y: row.y }).toEqual(origin);
        links.push(now);
      }
    }
    if (now >= dead + 1 + 4 * gap) break;
  }
  expect(marked).toBeGreaterThan(0);
  expect(evolved).toBeGreaterThan(marked);
  expect(dead).toBeGreaterThanOrEqual(evolved);
  expect(origin).not.toEqual(first);
  expect(bursts).toEqual([dead + 1]);
  expect(pending).toEqual([1, 2, 3, 4].map(n => marked + n * gap));
  expect(spread).toHaveLength(1 + data.number('w_curse_pest_jumps_evolved'));
  expect(new Set(spread).size).toBe(spread.length);
  expect(links).toEqual([marked + gap, dead + 1 + gap]);
});
