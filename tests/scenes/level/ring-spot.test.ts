// The warning's faint ring stands where the rules say the ring is (`state.boss.ring`), not where the knight
// is: when the boss's rule offers the would-be spot of the lock through the warning (the lead's ruling (b):
// at the lock the ring slides off solid props; J writes the spot into the same field on every warning tick),
// the faint ring follows that spot from tick to tick and nothing jumps at the lock. The spots here are the
// test's own, made from the ring's radius; no rule of the boss runs.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { FLAG, arenaBandL, arenaWarningShare } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { ALPHA } from '../../../src/scenes/level/standin-style';
import { rowOf } from '../../../src/scenes/level/table';
import { PHASE_1_WINDOWS, aspectOf, copy, recorder } from './run';

const ALPHAS = [0, 0.5, 1];

function arenaOf(model: SceneModel, state: Parameters<SceneModel['list']>[0], alpha: number): DrawItem {
  const found = copy(model.list(state, alpha)).filter((it) => it.kind === 'arena');
  expect(found.length).toBe(1);
  return found[0]!;
}

describe('the faint ring of a boss\'s warning', () => {
  it('stands at the spot the state gives, off the knight, follows it, and does not jump at the lock', () => {
    for (const name of PHASE_1_WINDOWS) {
      const dev = demoScene(aspectOf(name));
      const state = dev.state;
      const fight = state.boss;
      if (!fight || !fight.ring) throw new Error('the demo state holds no fight with a ring');
      const r = settingNumber('boss_arena_radius_L');
      const hz = settingNumber('sim_step_hz');
      const warning = Math.round(settingNumber('boss_warning_s') * hz);
      const knight = state.rider.pos;
      // The would-be spots of three ticks on end: each off the knight by a share of the ring's radius.
      const spots = [3, 2, 1].map((n) => ({ x: knight.x + r / (n + 1), y: knight.y - r / (n + 2) }));
      fight.stage = 'warning';
      fight.warningUntil = state.clock.tick + warning;
      const model = new SceneModel();
      let last: DrawItem | null = null;
      for (const spot of spots) {
        fight.ring = { x: spot.x, y: spot.y, r, locked: false };
        model.tick(state, []);
        for (const alpha of ALPHAS) {
          const it = arenaOf(model, state, alpha);
          expect({ x: it.x, y: it.y, size: it.size, form: it.form }).toEqual({ x: spot.x, y: spot.y, size: r, form: 'warning' });
          expect(it.flags & FLAG.set).toBe(0);
          expect(Math.hypot(it.x - knight.x, it.y - knight.y)).toBeGreaterThan(0);
          // Faint: the band alone at the plan's share of its strength, and no wall.
          const { sink, parts } = recorder();
          rowOf('arena').parts(it, sink);
          expect(parts.map((p) => p.shape)).toEqual(['annulus']);
          expect(parts[0]).toMatchObject({ x: spot.x, y: spot.y, sx: r + arenaBandL() });
          expect(parts[0]!.alpha).toBeCloseTo(ALPHA.arenaBand * arenaWarningShare(), 9);
          last = it;
        }
        state.clock.tick++;
      }
      // The lock, at the last spot offered: the same place, the same size, the wall beginning to rise.
      const at = spots[spots.length - 1]!;
      state.clock.tick = fight.warningUntil;
      fight.stage = 'fight';
      fight.ring = { x: at.x, y: at.y, r, locked: true };
      model.tick(state, []);
      for (const alpha of ALPHAS) {
        const it = arenaOf(model, state, alpha);
        expect({ x: it.x, y: it.y, size: it.size }).toEqual({ x: last!.x, y: last!.y, size: last!.size });
        expect(it.flags & FLAG.set).toBe(FLAG.set);
        expect(it.form).toBe('fight');
      }
    }
  });
});
