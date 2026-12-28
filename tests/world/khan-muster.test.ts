import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { layItem } from '../../src/scenes/level/table';
import { warlordOwn } from '../../src/sim/boss/warlord';
import { forkOwn } from '../../src/sim/boss/warlord-la4';
import { ANY, register, unregister } from '../../src/world/index';
import { outriderRibbon, outriderSnap } from '../../src/world/effects/outrider';
import { drop, hold, type PackJson } from '../../src/world/sheets/pack';
import { made, step } from '../sim/weapons/made_loop';
import { recorder } from './marks/raster';

it('shows the Sand-Khan’s guard and Sun-Disc Flare on the linked Jackals until the Khan falls', () => {
  const packs = ['common', 'la4'].map(p =>
    JSON.parse(readFileSync('public/assets/' + p + '/pack.json', 'utf8')) as PackJson);
  const run = made('LA4.4', null);
  const { state, ctx } = run.sim;
  const scene = new SceneModel();
  state.due.bossWarning = ctx.data.level(state.meta.start.level).fights.findIndex(f => f.card.includes('Sand-Khan'));
  expect(state.due.bossWarning).toBeGreaterThanOrEqual(0);
  run.modules.boss.warning(state, ctx);
  const seen = new Set<string>();
  try {
    for (const pack of packs) hold(pack);
    register('burst', 'outrider_ribbon', ANY, outriderRibbon());
    register('burst', 'outrider_snap', ANY, outriderSnap());
    for (let i = 0; i < ctx.ticks(20); i++) {
      scene.tick(state, step(run));
      const fight = state.boss;
      if (fight?.stage !== 'fight') continue;
      const role = warlordOwn(fight);
      const ids = forkOwn(fight).riders;
      if (!ids.length) continue;
      const rows = scene.list(state, .5);
      expect(rows.filter(r => r.look === 'outrider_ribbon').map(r => r.id)).toEqual(ids);
      for (const id of ids) {
        const e = state.enemies.find(g => g.id === id)!;
        const row = rows.find(r => r.kind === 'enemy' && r.id === id)!;
        const guarded = (e.takenMult ?? 1) < 1;
        const haste = role.hasted.some(g => g.id === id && g.until > state.clock.tick);
        const phase = haste ? 'haste' : guarded ? 'guard' : 'plain';
        if (seen.has(phase)) continue;
        const { sink } = recorder(1/64, state.clock.tick);
        const contours = new Set<string>();
        let body = '';
        layItem(row, { ...sink,
          picture(key) { if (key.includes(e.body)) body = key; },
          shapeOf(key, _x, _y, _w, _h, _rot, tint) {
            if (key.includes(e.body)) contours.add(key + ':' + tint);
          },
        }, undefined, false, state);
        expect(body).toContain(e.body);
        expect([...contours], phase).toEqual(guarded || haste ? [body + ':' + (haste ? 0xffefb2 : 0xe8a941)] : []);
        seen.add(phase);
      }
      if (ids.every(id => role.hasted.some(g => g.id === id))) break;
    }
    expect(seen).toEqual(new Set(['plain', 'guard', 'haste']));
    // After Flare the broken link is local: the other Outrider still has haste.
    const [first, second] = forkOwn(state.boss!).riders;
    const jackal = state.enemies.find(e => e.id === first)!;
    const before = ctx.events.length;
    expect(run.modules.enemies.damage(state, ctx, {
      enemyId: jackal.id, amount: jackal.maxHp * 2, weapon: state.meta.start.loadout.starter, crit: false,
    }).killed).toBe(true);
    scene.tick(state, ctx.events.slice(before));
    const cut = scene.list(state, .5);
    expect(cut.filter(r => r.look === 'outrider_snap').map(r => r.id)).toEqual([first]);
    expect(cut.filter(r => r.look === 'outrider_ribbon').map(r => r.id)).toEqual([second]);
    expect(cut.find(r => r.kind === 'enemy' && r.id === second)?.emptyBanner).toMatchObject({ haste: true });
    expect(cut.some(r => r.id === first && r.emptyBanner)).toBe(false);
    const boss = state.enemies.find(e => e.id === state.boss!.enemyId)!;
    const hit = { enemyId: boss.id, amount: boss.maxHp * 2, weapon: state.meta.start.loadout.starter, crit: false };
    expect(run.modules.boss.damage(state, ctx, boss, hit).killed).toBe(true);
    scene.tick(state, step(run));
    expect(scene.list(state, 0).filter(r => r.look === 'outrider_ribbon' || r.emptyBanner).map(r => r.look)).toEqual([]);
  } finally {
    unregister('burst', 'outrider_ribbon', ANY);
    unregister('burst', 'outrider_snap', ANY);
    for (const pack of packs) drop(pack);
  }
});
