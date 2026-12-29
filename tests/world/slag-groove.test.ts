import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { layItem } from '../../src/scenes/level/table';
import { marksmanOwn } from '../../src/sim/boss/marksman';
import { slagGrooveOwn } from '../../src/sim/boss/marksman-la6';
import { STEER_GRID, type InputBody } from '../../src/sim/contract/inputs';
import { fusedBand } from '../../src/world/fused-groove';
import { hold, drop, type PackJson } from '../../src/world/sheets/pack';
import { recorder } from '../scenes/level/run';
import { made, step } from '../sim/weapons/made_loop';

it('sidesteps three Cinder Beads along one bearing and earns the full fused opening', () => {
  const run = made('LA6.5', null);
  const { state, ctx } = run.sim;
  const model = new SceneModel();
  const packs = ['common', 'la6'].map(p => JSON.parse(readFileSync('public/assets/' + p + '/pack.json', 'utf8')) as PackJson);
  state.due.bossWarning = ctx.data.level('LA6.5').fights.findIndex(f => f.card.includes('Ruin Arbalester'));
  run.modules.boss.warning(state, ctx);
  let inputs: InputBody[] = [];
  let start = -1, dir = 0, open = 0, last = 0;
  const flights = [0, 0, 0];
  try {
    for (const pack of packs) hold(pack);
    for (let i = 0; i < ctx.ticks(25); i++) {
      const events = step(run, inputs);
      inputs = [];
      model.tick(state, events);
      const fight = state.boss;
      if (fight?.stage !== 'fight') continue;
      const own = marksmanOwn(fight), slag = slagGrooveOwn(fight);
      const now = state.clock.tick;
      if (start < 0) {
        if (!slag.wedge) continue;
        start = now;
        dir = slag.wedge.dir;
      }
      const rows = model.list(state, .5);
      const body = rows.find(r => r.kind === 'enemy' && r.id === fight.enemyId)!;
      const rec = recorder(), band = recorder();
      layItem(body, {...rec.sink, now}, undefined, false, state);
      fusedBand(state, band.sink);
      const cut = rec.pictures.find(p => p.frame.includes('ruin_arbalester'))!;
      expect(events.filter(e => e.type === 'riderHit')).toHaveLength(0);
      if (fight.open) {
        if (!open) inputs.push({ type: 'steer', x: 0, y: 0 });
        expect(now).toBe(last + open++);
        expect(body.groove).toBe('fused');
        expect(cut.frame).toContain('arbalester_open');
        expect(rec.parts.some(p => p.colour === 0xfff5cf)).toBe(true);
        expect(band.parts).toHaveLength(0);
        continue;
      }
      if (open) {
        expect(open).toBe(ctx.ticks(1.8));
        expect(flights).toEqual([15, 15, 15]);
        expect(body.groove).toBeUndefined();
        return;
      }
      expect(slag.wedge!.dir).toBe(dir);
      expect(band.parts.length).toBeGreaterThan(0);
      expect(slag.inside).toBe(own.burst.shown);
      const firingLast = own.shots.some(s => s.nth === 2 && s.liveAt <= now);
      expect(body.groove).toBe(firingLast ? 'fused' : slag.inside === 1 ? 'glow' : 'flare');
      expect(rec.parts.some(p => p.colour === 0xfff5cf)).toBe(firingLast);
      for (const s of own.shots) {
        if (s.attack !== 'burst') continue;
        const age = now - s.liveAt;
        if (s.nth === 2) last = s.endAt;
        // Break sideways just before release, snap back after it passes.
        if (age === -7 || age === 8) {
          const steer = age === -7 ? STEER_GRID : -STEER_GRID;
          inputs.push({ type: 'steer', x: Math.round(-Math.sin(dir) * steer), y: Math.round(Math.cos(dir) * steer) });
        }
        if (age < 0) continue;
        const bolt = rows.find(r => r.kind === 'shot' && r.id === s.id)!;
        expect(bolt.angle).toBeCloseTo(Math.atan2(s.y1 - s.y0, s.x1 - s.x0));
        expect(cut.frame).toContain('arbalester_strike');
        expect(state.rider.safetyUntil).toBeLessThanOrEqual(now);
        flights[s.nth]!++;
      }
    }
    expect.fail('no jam');
  } finally { for (const pack of packs) drop(pack); }
});
