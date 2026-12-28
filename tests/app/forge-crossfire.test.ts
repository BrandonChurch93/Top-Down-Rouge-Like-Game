import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { makeCore, SEED } from './helpers';
import { buildModules, ticksOf } from '../../src/sim/index';
import { STEER_GRID } from '../../src/sim/contract/index';
import { CROSSFIRE_KEY, crossfireOwn, hammerOf } from '../../src/sim/boss/bombardier-la6';
import { SceneModel } from '../../src/scenes/level/model';
import { layItem } from '../../src/scenes/level/table';
import { hold, drop } from '../../src/world/sheets/pack';
import { recorder } from '../world/marks/raster';

it('marks Hammer under Cannon fire, then ends both Wardens and pays once during the volley', () => {
  let kill = false, warned = false, collected = 0, drops = 0, fell = 0, last = 0;
  const core = makeCore('wide', SEED, () => {
    const m = buildModules();
    return { ...m, weapons: { ...m.weapons, fire(s, ctx) {
      const f = s.boss;
      if (!kill || !f) return;
      const gun = s.enemies.find(e => e.id === f.enemyId)!;
      expect(m.boss.damage(s, ctx, gun, { enemyId: gun.id, amount: gun.maxHp * 2,
        weapon: s.meta.start.loadout.starter, crit: false }).killed).toBe(true);
    } } };
  });
  core.rideAt('LA6.7');
  const s = core.state()!;
  s.clock.wave = ticksOf(core.data.level('LA6.7').fights[0]!.atS) - 1;
  const scene = new SceneModel();
  const pack = JSON.parse(readFileSync('public/assets/la6/pack.json', 'utf8'));
  hold(pack);
  try {
    core.onStep = (state, events) => {
      scene.tick(state, events);
      for (const e of events) {
        if (e.type === 'chestCollected') collected++;
        if (e.type === 'chestDropped' && e.source === 'boss') drops++;
        if (e.type === 'ringFell') fell++;
        if (kill && state.clock.tick <= last) expect(e.type).not.toBe('riderHit');
      }
      const f = state.boss;
      if (!f?.own[CROSSFIRE_KEY]) return;
      const hammer = hammerOf(state, f);
      if (!hammer) return;
      if (!warned) {
        const rows = scene.list(state, 0);
        const body = rows.find(i => i.kind === 'enemy' && i.id === hammer.id);
        if (body?.forgeRim !== 'tell') return;
        expect(rows.find(i => i.kind === 'enemy' && i.id === f.enemyId)?.forgeRim).toBeUndefined();
        const { sink, parts } = recorder(0, state.clock.tick);
        const edges: string[] = [];
        sink.shapeOf = key => { edges.push(key); };
        sink.picture = () => {};
        layItem(body, sink);
        expect(edges.some(k => k.endsWith('_hammer'))).toBe(true);
        expect(parts.filter(p => p.colour === 0xffe7a0)).toHaveLength(8);
        warned = true;
      }
      if (crossfireOwn(f).struck !== hammer.id) return;
      expect(f.openIds).toContain(hammer.id);
      const pending = state.hazards.filter(h => h.owner === 'boss' && h.phase === 'tell');
      expect(pending.length).toBeGreaterThan(0);
      last = Math.max(...pending.map(h => h.liveAt));
      kill = true;
    };
    for (let i = 0; i < ticksOf(25) && !drops; i++) if (!core.step()) break;
    expect({ warned, kill, drops, fell }).toEqual({ warned: true, kill: true, drops: 1, fell: 1 });
    expect(s.boss).toBeNull();
    expect(s.hazards.some(h => h.owner === 'boss' && h.phase !== 'spent')).toBe(false);
    expect(scene.list(s, 0).some(i => i.forgeRim)).toBe(false);
    const wave = s.clock.wave;
    const chest = s.field.chests.find(c => c.source === 'boss')!;
    const falls = new Set<string>();
    for (let i = 0; i < ticksOf(12) && !collected; i++) {
      if (falls.size < 2) {
        const { sink } = recorder(0, s.clock.tick);
        sink.picture = key => { if (key.endsWith('_fall')) falls.add(key); };
        for (const it of scene.list(s, 0)) {
          if (it.kind === 'enemy' && it.look === 'enemy_la6_twin_forge_wardens') layItem(it, sink);
        }
      }
      const o = s.run.overlay;
      if (o?.kind === 'hand') core.press({ type: 'pick', position: 1 });
      if (!o) {
        const a = Math.atan2(chest.pos.y - s.rider.pos.y, chest.pos.x - s.rider.pos.x);
        core.press({ type: 'steer', x: Math.round(STEER_GRID*Math.cos(a)), y: Math.round(STEER_GRID*Math.sin(a)) });
      }
      if (o?.kind === 'chest' && s.run.gateTick >= o.inputFrom) {
        if (o.stage === 'reveal') core.press({ type: 'skip' });
        else core.act('run.chest.collect');
      }
      core.step();
    }
    expect([...falls].sort()).toEqual([expect.stringMatching(/_cannon_fall$/), expect.stringMatching(/_hammer_fall$/)]);
    expect(core.act('run.chest.collect')).not.toBe('input');
    expect({ drops, collected }).toEqual({ drops: 1, collected: 1 });
    expect(s.field.chests.filter(c => c.source === 'boss' && !c.opened)).toHaveLength(0);
    expect(s.clock.tick).toBeGreaterThan(last);
    expect(s.clock.wave).toBeGreaterThan(wave);
  } finally { drop(pack); }
});
