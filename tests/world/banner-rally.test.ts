import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { markOver } from '../../src/scenes/level/in-mark';
import { SceneModel } from '../../src/scenes/level/model';
import { layItem } from '../../src/scenes/level/table';
import { bodyId, enemies } from '../../src/sim/enemies/index';
import { rallyRise } from '../../src/world/bodies/rally-rise';
import { installEffects } from '../../src/world/effects/index';
import { ANY, register, unregister } from '../../src/world/index';
import { drop, frameInfo, hold, type PackJson } from '../../src/world/sheets/pack';
import { recorder } from '../scenes/level/run';
import { makeBed } from '../sim/enemies/driver';

it('shows the planted Swamp Hag, then only the linked Drowned’s pennant, and clears either on her death', () => {
  const packs = ['common', 'la3'].map(name =>
    JSON.parse(readFileSync(`public/assets/${name}/pack.json`, 'utf8')) as PackJson);
  try {
    for (const pack of packs) hold(pack);
    installEffects({ frameInfo, ANY, paint(pack, kind, look, form, painter) {
      if (pack === 'common' && (look === 'rally' || look === 'rallied')) register(kind, look, form, painter);
    } });
    for (const interrupt of [true, false]) {
      const bed = makeBed(0, undefined, 'LA3.4');
      const { state, ctx, data } = bed;
      const model = new SceneModel();
      const { x, y } = state.rider.pos;
      const hag = bed.put(bodyId(data, 'LA3', 'Swamp Hag'), 'regular', { x: x + 3, y });
      const ally = bed.put(bodyId(data, 'LA3', 'Bog Drowned'), 'regular', { x: x + 3, y: y + 1 });
      let sent = 0;
      function step() {
        bed.step();
        model.tick(state, bed.events.slice(sent));
        sent = bed.events.length;
      }
      for (let i = 0; i < ctx.ticks(5) && !state.hazards.length; i++) step();
      const aura = state.hazards.find(h => h.own['hand'] === 'banner.outline')!;
      expect(aura.ownerId).toBe(hag.id);
      const planted = { ...hag.pos };
      while (state.clock.tick < aura.liveAt - 1) step();
      expect(hag.pos).toEqual(planted);
      let rows = model.list(state, 0);
      function paint(look: string, covered = false) {
        const row = rows.find(r => r.look === look)!;
        const rec = recorder();
        const sink = { ...rec.sink, now: state.clock.tick, pointL: 1 / 64, pixelL: 1 / 64,
          markOver: (a: number, b: number, c: number, d: number) => covered || markOver(rows, a, b, c, d) };
        expect(layItem(row, sink, undefined, false, state)).toBe(true);
        return rec;
      }
      expect(paint('rally').parts.some(p => p.alpha > 0)).toBe(true);
      expect(paint('rally', true).parts).toHaveLength(0);
      expect(paint(hag.body).pictures.some(p => p.frame.endsWith('swamp_hag_tell') && p.alpha > 0)).toBe(true);
      expect(rows.some(r => r.look === 'rallied')).toBe(false);
      expect(rallyRise(ally, state.clock.tick)).toBeUndefined();
      if (!interrupt) {
        step();
        rows = model.list(state, 0);
        expect(rows.some(r => r.look === 'rally')).toBe(false);
        expect(rows.find(r => r.look === 'rallied')?.id).toBe(ally.id);
        expect(paint('rallied').parts.some(p => p.shape === 'tri' && p.alpha > 0)).toBe(true);
        expect(paint(ally.body).pictures.some(p => p.frame.includes('enemy_la3_bog_drowned') && p.alpha > 0)).toBe(true);
        expect(paint(hag.body).pictures.some(p => p.frame.endsWith('swamp_hag_strike') && p.alpha > 0)).toBe(true);
        expect(rallyRise(ally, state.clock.tick)).toBeGreaterThan(1);
        expect(rows.find(r => r.kind === 'enemy' && r.id === ally.id)?.rallyRise).toBe(1.06);
        expect(rallyRise(ally, ally.rallyUntil!)).toBeUndefined();
        expect(rallyRise(hag, state.clock.tick)).toBeUndefined();
      }
      enemies.kill(state, ctx, hag.id, null);
      model.tick(state, ctx.takeEvents());
      rows = model.list(state, 0);
      expect(rows.some(r => r.look === 'rally' || r.look === 'rallied')).toBe(false);
      expect(rows.find(r => r.kind === 'enemy' && r.id === ally.id)?.rallyRise).toBeUndefined();
      expect(rallyRise(ally, state.clock.tick)).toBeUndefined();
    }
  } finally {
    unregister('warning', 'rally', ANY);
    unregister('status', 'rallied', ANY);
    for (const pack of packs) drop(pack);
  }
});
