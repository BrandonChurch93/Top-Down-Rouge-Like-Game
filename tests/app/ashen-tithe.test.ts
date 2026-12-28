import { expect, it } from 'vitest';
import { makeCore } from './helpers';
import { ticksOf } from '../../src/sim/index';
import { STEER_GRID } from '../../src/sim/contract/index';
import { runnerOwn } from '../../src/sim/boss/runner';
import { MOLTEN_TRAIL_KEY, moltenTrailOwn } from '../../src/sim/boss/runner-la6';
import { greedTurn } from '../../src/world/greed-turn';
import { fightOf } from '../sim/boss/role-helpers';

it('banks cooled Tithe coins once, then leaves no trap at the Runner exit', () => {
  const { level, fight } = fightOf('Runner', false, 6);
  const core = makeCore();
  core.rideAt(level);
  const s = core.state()!;
  const row = core.data.level(level);
  s.clock.wave = ticksOf(row.fights[fight]!.atS) - 1;
  let cool = 0, banked = 0, openings = 0, fallen = 0, escaped = 0, exit = false;
  core.onStep = (state, events) => {
    const beforeCollection = banked;
    for (const e of events) {
      if (e.type === 'checkpoint' && e.why === 'runnerExit') exit = true;
      if (e.type === 'ringFell') fallen++;
      if (e.type === 'bossEscaped') escaped++;
      if (!cool || state.clock.tick > cool + ticksOf(2)) continue;
      if (e.type === 'pickupCollected' && e.kind === 'coin') banked++;
      if (e.type === 'bossOpen' && e.open) {
        expect(banked).toBe(3);
        openings++;
      }
    }
    const b = state.boss;
    if (!b?.own[MOLTEN_TRAIL_KEY]) return;
    cool ||= runnerOwn(b).patches[0]?.until ?? 0;
    const age = state.clock.tick - cool;
    if (!cool || age < 0 || age > ticksOf(2)) return;
    // One pays immediately; its neighbour moves on the same tick but is still flying on the next.
    if (age <= 1) expect(banked).toBe(1);
    if (banked < 3) {
      expect(greedTurn(s).map(c => c.swept)).toEqual([banked]);
      const trail = moltenTrailOwn(b);
      expect(trail.puddles.reduce((n, p) => n + p.swept, 0)).toBe(beforeCollection);
      expect(trail.heard).toBe(false);
    } else expect(greedTurn(s)).toEqual([]);
    expect(state.field.coins.length + banked).toBe(5);
  };
  for (let t = 0; t < ticksOf(90) && !exit; t++) {
    const boss = s.enemies.find(e => e.id === s.boss?.enemyId);
    if (boss && s.boss?.own[MOLTEN_TRAIL_KEY]) {
      // Chase, wait, ride into the second ring as it cools, sweep and circle until escape.
      const h = s.hazards.filter(h => h.card === 'R1')[1];
      const at = h?.shape.kind === 'circle' ? h.shape : null;
      const age = s.clock.tick - cool;
      const target = !at && !cool ? boss.pos : at && cool && age >= -22 ? at : s.field.coins[0]?.pos;
      const angle = cool && age > 95 ? age * .025 : target
        ? Math.atan2(target.y - s.rider.pos.y, target.x - s.rider.pos.x) : null;
      core.press({
        type: 'steer',
        x: angle === null ? 0 : Math.round(STEER_GRID * Math.cos(angle)),
        y: angle === null ? 0 : Math.round(STEER_GRID * Math.sin(angle)),
      });
    }
    if (!core.step()) break;
  }
  expect({ banked, openings }).toEqual({ banked: 5, openings: 1 });
  expect({ exit, fallen, escaped }).toEqual({ exit: true, fallen: 1, escaped: 1 });
  expect(s.boss).toBeNull();
  expect(s.hazards.filter(h => h.card === 'R1' && h.phase !== 'spent')).toEqual([]);
  expect(greedTurn(s)).toEqual([]);
  const wave = s.clock.wave;
  for (let i = 0; i < ticksOf(1); i++) core.step();
  expect(s.clock.wave).toBeGreaterThan(wave);
});
