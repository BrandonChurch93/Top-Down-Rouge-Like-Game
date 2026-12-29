import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { settingNumber, settingNumbers } from '../../../src/data/index';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, type InputBody } from '../../../src/sim/index';
import { ticksOf } from '../../../src/sim/contract/index';
import { taughtBodies } from '../../../src/sim/director/index';
import { factsOf } from '../../../src/sim/weapons/recipes';
import { weaponLines } from '../../../src/world/effects/index';
import { FEN_FRAME, POOL_FRAME } from '../../../src/world/effects/mire';
import { BED_SEEDS, data, level, start } from '../../sim/integration/bed';
import { recorder } from './run';

it('keeps installed Mire pools intact through Collect while new Fen pools grow beside them', () => {
  const item = 'plague_mire';
  const sim = createSim({ ...start, firstRun: false, loadout: { ...start.loadout, starter: item } }, BED_SEEDS[0], 'computer', buildModules());
  const { state, ctx, modules } = sim;
  for (let i = 1; i < settingNumber('rank_cap'); i++) modules.cards.grant(state, ctx, item);
  modules.cards.grant(state, ctx, factsOf(item)!.relic);
  const crowd = Array.from({ length: 8 }, (_, i) => modules.enemies.spawn(state, ctx, {
    body: taughtBodies(data, level)[0]!.id, form: 'regular', hp: 1000, hpMult: 1, slot: -1,
    pos: { x: state.rider.pos.x + 1 + i % 2 * .2, y: state.rider.pos.y + (i - 4) * .18 },
  }));
  const frames = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')).frames;
  const paint = weaponLines(key => frames[key]).find(line => line.look === item)!.painter;
  const model = new SceneModel();
  const wind = ticksOf(settingNumber('w_mire_windup_s'));
  const every = ticksOf(settingNumber('w_mire_tick_s'));
  const life = ticksOf(settingNumbers('w_mire_life_s').at(-1)! * state.build.derived.durationMult);
  let opens = -1, collected = false, mixed = false;
  const originalIds = new Set<number>();
  let liveAlpha = 0;
  for (let i = 0; i < wind + life + ticksOf(5); i++) {
    const o = state.run.overlay;
    const inputs: InputBody[] = [];
    if (o?.kind === 'chest' && state.run.gateTick >= o.inputFrom) {
      if (o.stage === 'reveal') inputs.push({ type: 'skip' });
      else if (o.stage === 'choice') inputs.push({ type: 'prompt', prompt: 'chestChoice', choice: factsOf(item)!.evolvedId });
      else inputs.push({ type: 'prompt', prompt: 'chestCollect' });
    }
    const { events } = sim.step(inputs);
    model.tick(state, events);
    if (events.some(e => e.type === 'evolved')) collected = true;
    const now = state.clock.tick;
    const pools = state.shapes.filter(sh => sh.weapon === item);
    if (opens < 0 && pools.length) opens = pools[0]!.from + wind;
    if (opens < 0 || now < opens) continue;
    const originals = pools.filter(sh => sh.from === opens - wind);
    const scene = model.list(state, 1);
    if (now === opens + life) {
      expect(collected).toBe(true);
      expect(pools).toHaveLength(settingNumber('w_mire_count_evolved'));
      expect(originals).toHaveLength(0);
      const ends = events.filter(e => e.type === 'weaponFired' && e.weapon === item && e.beat === 'end');
      expect(ends).toHaveLength(originalIds.size);
      for (const end of ends) expect(end).toMatchObject({ form: 'base', last: false });
      for (const id of originalIds) {
        const row = scene.find(it => it.kind === 'shape' && it.id === id)!;
        expect(row).toMatchObject({ form: 'base', endAt: now - 1 });
        const rec = recorder();
        paint(row, { ...rec.sink, now });
        const pool = rec.pictures.find(p => p.frame === POOL_FRAME)!;
        expect(pool.alpha).toBeGreaterThan(0);
        expect(pool.alpha).toBeLessThan(liveAlpha);
      }
      expect(mixed).toBe(true);
      return;
    }
    expect(originals).toHaveLength(3);
    for (const pool of pools) {
      const original = originals.includes(pool);
      const row = scene.find(it => it.kind === 'shape' && it.id === pool.id)!;
      const rec = recorder();
      paint(row, { ...rec.sink, now });
      expect(rec.pictures.map(p => p.frame)).toEqual([original ? POOL_FRAME : FEN_FRAME]);
      if (original) {
        liveAlpha = rec.pictures[0]!.alpha;
        originalIds.add(pool.id);
        expect(pool.until).toBe(opens + life - 1);
        expect(row.size).toBeCloseTo(settingNumbers('w_mire_radius_L').at(-1)!);
      }
    }
    for (const foe of crowd) {
      const touching = pools.filter(p => p.phase === 'live' && (now - p.from - wind) % every === 0 &&
        p.shape.kind === 'circle' && Math.hypot(foe.pos.x - p.shape.x, foe.pos.y - p.shape.y) <= p.shape.r + foe.hurtRadius);
      const hits = events.flatMap(e => e.type === 'enemyHit' && e.weapon === item && e.id === foe.id ? [e] : []);
      expect(hits).toHaveLength(touching.length);
      // Big Hits falls back to the equipped form unless this pool says otherwise.
      if (collected) for (const [index, hit] of hits.entries()) {
        expect(hit.castForm ?? 'evolved').toBe(touching[index]!.form);
      }
      // Both hits see the same Rot. Only their placement rows should differ.
      const base = touching.findIndex(p => originals.includes(p));
      const fen = touching.findIndex(p => !originals.includes(p));
      if (base >= 0 && fen >= 0 && !hits[base]!.crit && !hits[fen]!.crit) {
        expect(hits[base]!.amount / hits[fen]!.amount).toBeCloseTo(
          settingNumbers('w_mire_damage').at(-1)! / settingNumber('w_mire_damage_evolved'));
        mixed = true;
      }
    }
    if (!o && now === opens + every + 1) {
      modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
    }
  }
  throw Error('Mire never expired');
});
