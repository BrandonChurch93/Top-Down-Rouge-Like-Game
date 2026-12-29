import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { layItem } from '../../src/scenes/level/table';
import { marksmanOwn } from '../../src/sim/boss/marksman';
import { STEER_GRID } from '../../src/sim/contract/inputs';
import { drop, hold, type PackJson } from '../../src/world/sheets/pack';
import { recorder } from '../scenes/level/run';
import { made, step } from '../sim/weapons/made_loop';

it('reloads toward the next Cinder Bead when the horse crosses behind the stock', () => {
  const run = made('LA6.5', null);
  const { state, ctx } = run.sim, scene = new SceneModel();
  const packs = ['common', 'la6'].map(p => JSON.parse(readFileSync('public/assets/' + p + '/pack.json', 'utf8')) as PackJson);
  state.due.bossWarning = ctx.data.level('LA6.5').fights.findIndex(f => f.card.includes('Ruin Arbalester'));
  run.modules.boss.warning(state, ctx);
  let staged = false, x = 0, crossed = false;
  const releases: number[] = [], draws = new Set<number>();
  try {
    for (const pack of packs) hold(pack);
    for (let i = 0; i < ctx.ticks(15); i++) {
      scene.tick(state, step(run, [{ type: 'steer', x, y: 0 }]));
      const f = state.boss;
      if (f?.stage !== 'fight') continue;
      const role = marksmanOwn(f), now = state.clock.tick;
      if (!staged && role.phase === 'start') {
        // Start just inside the burst substitution range, offset from the bow.
        const boss = state.enemies.find(e => e.id === f.enemyId)!;
        boss.pos.x = boss.prev.x = f.ring!.x + 1;
        state.rider.pos.x = state.rider.prev.x = boss.pos.x - 2.35;
        state.rider.pos.y = state.rider.prev.y = boss.pos.y + .65;
        staged = true;
      }
      if (role.attack !== 'burst') continue;
      x = STEER_GRID;
      const shots = role.shots.filter(s => s.attack === 'burst');
      const firing = shots.find(s => s.liveAt <= now && now < s.endAt);
      const pending = shots.filter(s => s.liveAt > now).sort((a, b) => a.liveAt - b.liveAt);
      if (!firing && role.phase !== 'strike') continue;
      const next = firing ?? pending[0]!;
      const rows = scene.list(state, .5);
      const body = rows.find(r => r.kind === 'enemy' && r.id === f.enemyId)!;
      const rec = recorder();
      layItem(body, { ...rec.sink, now }, undefined, false, state);
      const cut = rec.pictures.find(p => p.frame.includes('ruin_arbalester'))!;
      if (!firing) {
        if (pending.length === 2 && pending[0]!.x1 < pending[0]!.x0 && pending[1]!.x1 > pending[1]!.x0) crossed = true;
        draws.add(next.nth);
      } else if (now === firing.liveAt) {
        releases.push(firing.nth);
        expect(rows.some(q => q.kind === 'shot' && q.id === firing.id)).toBe(true);
      }
      expect(body.angle).toBeCloseTo(Math.atan2(next.y1 - next.y0, next.x1 - next.x0));
      expect(Math.sign(cut.sx)).toBe(Math.sign(next.x1 - next.x0));
      expect(cut.frame).toContain(firing ? 'arbalester_strike' : 'arbalester_tell');
      if (releases.length === 3) break;
    }
    expect(crossed).toBe(true);
    expect([...draws]).toEqual([1, 2]);
    expect(releases).toEqual([0, 1, 2]);
  } finally {
    for (const pack of packs) drop(pack);
  }
});
