import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { layItem } from '../../src/scenes/level/table';
import { warlordOwn } from '../../src/sim/boss/warlord';
import { drop, hold, type PackJson } from '../../src/world/sheets/pack';
import { made, step } from '../sim/weapons/made_loop';
import { recorder } from './marks/raster';

it.each([
  { level: 'LA2.3', land: 'la2', boss: 'Thane' },
  { level: 'LA7.4', land: 'la7', boss: 'Hollow Herald' },
] as const)('rims the $boss’s guards individually as the gust reaches them and clears on death', ({ level, land }) => {
  const packs = ['common', land].map(p =>
    JSON.parse(readFileSync('public/assets/' + p + '/pack.json', 'utf8')) as PackJson);
  const run = made(level, null);
  const { state, ctx } = run.sim;
  const scene = new SceneModel();
  state.due.bossWarning = 1;
  run.modules.boss.warning(state, ctx);
  const seen = new Set<string>();
  const ids = new Set<number>();
  try {
    for (const pack of packs) hold(pack);
    for (let i = 0; i < ctx.ticks(20); i++) {
      scene.tick(state, step(run));
      const fight = state.boss;
      if (fight?.stage !== 'fight') continue;
      const role = warlordOwn(fight);
      const rows = scene.list(state, .5);
      for (const guard of role.guards) {
        const e = state.enemies.find(g => g.id === guard.id)!;
        const row = rows.find(r => r.kind === 'enemy' && r.id === e.id)!;
        if (!ids.size) {
          // Keep one recruit near the pole before the gust reaches the others.
          e.pos = { x: role.banner.x + 1, y: role.banner.y };
          e.prev = { ...e.pos };
        }
        ids.add(e.id);
        const guarded = (e.takenMult ?? 1) < 1;
        const haste = role.hasted.some(g => g.id === e.id && g.until > state.clock.tick);
        expect(row.emptyBanner).toEqual(guarded || haste ? { guarded, haste } : undefined);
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
        expect([...contours]).toEqual(guarded || haste ? [body + ':' + (haste ? 0xffefb2 : 0xe8a941)] : []);
        seen.add(phase);
      }
      if (seen.size === 3 && role.phase === 'strike' && role.attack === 'roar') break;
    }
    expect(seen).toEqual(new Set(['plain', 'guard', 'haste']));
    const boss = state.enemies.find(e => e.id === state.boss!.enemyId)!;
    const hit = { enemyId: boss.id, amount: boss.maxHp * 2, weapon: 'test-weapon', crit: false };
    expect(run.modules.boss.damage(state, ctx, boss, hit).killed).toBe(true);
    scene.tick(state, step(run));
    expect(scene.list(state, 0).some(r => ids.has(r.id) && r.emptyBanner)).toBe(false);
  } finally {
    for (const pack of packs) drop(pack);
  }
});
