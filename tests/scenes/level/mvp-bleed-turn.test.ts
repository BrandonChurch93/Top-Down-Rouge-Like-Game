import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { proseNumber } from '../../../src/data/index';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, type InputBody } from '../../../src/sim/index';
import { partnerRelic } from '../../../src/sim/cards/pool';
import { taughtBodies } from '../../../src/sim/director/index';
import { weaponLines } from '../../../src/world/effects/index';
import { BED_SEEDS, data, level, start } from '../../sim/integration/bed';

it('finishes the first Crimson Oath circle after Collect and credits a late entrant’s Bleed kill', () => {
  const sword = 'greatsword';
  const sim = createSim({ ...start, firstRun: false }, BED_SEEDS[0], 'computer', buildModules());
  const { state, ctx, modules } = sim;
  for (let i = 1; i < data.number('rank_cap'); i++) modules.cards.grant(state, ctx, sword);
  modules.cards.grant(state, ctx, partnerRelic(sword));
  const scene = new SceneModel();
  const frames = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')).frames;
  const paint = weaponLines(key => frames[key]).find(l => l.look === sword)!.painter;
  const damage = data.number('w_greatsword_damage_evolved') * state.build.derived.damageMult;
  const tick = ctx.ticks(data.number('status_dot_tick_s'));
  const foe = modules.enemies.spawn(state, ctx, { body: taughtBodies(data, level)[0]!.id, form: 'regular',
    pos: { x: state.rider.pos.x - 4.42, y: state.rider.pos.y }, hpMult: 1, hp: damage * 1.005, slot: -1 });
  const hits: number[] = [], cuts: number[] = [];
  const kills = state.stats.kills;
  let collected = -1, kill = -1, last = -1;
  for (let i = 0; i < ctx.ticks(4); i++) {
    const inputs: InputBody[] = [];
    const o = state.run.overlay;
    if (!o && state.clock.tick === 9) modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
    if (o?.kind === 'chest' && state.run.gateTick >= o.inputFrom) {
      if (o.stage === 'reveal') inputs.push({ type: 'skip' });
      else if (o.stage === 'choice') inputs.push({ type: 'prompt', prompt: 'chestChoice', choice: 'evolved_crimson_oath' });
      else inputs.push({ type: 'prompt', prompt: 'chestCollect' });
    }
    const { events } = sim.step(inputs);
    scene.tick(state, events);
    const now = state.clock.tick;
    for (const e of events) {
      if (e.type === 'evolved') collected = now;
      if (e.type === 'enemyHit' && e.id === foe.id && e.weapon === sword) {
        hits.push(now);
        if (e.kind !== 'status') {
          expect(e.amount).toBeCloseTo(damage);
          expect(foe.shown).toContain('bleed');
        }
      }
      if (e.type === 'enemyKilled' && e.id === foe.id) {
        expect(e).toMatchObject({ credit: true, weapon: sword });
        expect(events).toContainEqual(expect.objectContaining({ type: 'enemyHit', id: foe.id, weapon: sword, kind: 'status' }));
        const rows = scene.list(state, 1);
        expect(rows.some(r => r.kind === 'spark' && r.x === e.pos.x && r.y === e.pos.y)).toBe(false);
        expect(rows.some(r => r.kind === 'burst' && r.x === e.pos.x && r.y === e.pos.y)).toBe(true);
        kill = now;
      }
    }
    const ring = state.shapes.find(s => s.weapon === sword && s.phase === 'live' && s.shape.kind === 'sector' && s.shape.halfAngle > 3);
    if (ring) {
      last = ring.until;
      const row = scene.list(state, 1).find(r => r.kind === 'shape' && r.id === ring.id && r.state === 'live')!;
      let drawn = false;
      paint(row, { now, add() {}, picture() { drawn = true; } });
      expect(drawn).toBe(true);
      cuts.push(now);
    }
    if (now >= ctx.ticks(1.4) || kill >= 0) break;
  }
  expect(collected).toBeGreaterThan(0);
  expect(cuts).toHaveLength(ctx.ticks(proseNumber('w_greatsword_cut3_hit_to_s')) - ctx.ticks(proseNumber('w_greatsword_cut3_hit_from_s')));
  expect(cuts.at(-1)).toBe(last);
  expect(cuts).toContain(hits[0]);
  expect(hits).toEqual([kill - tick, kill]);
  expect(state.stats.kills).toBe(kills + 1);
});
