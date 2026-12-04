// The elites withdraw on the first tick of a lord's warning, as at a middle boss's (the lead's order of Dec 3,
// 2026, 4:12 PM MT, on the enemies' agent's measure at LA1.10 and LA4.10: as built before, a living elite
// stayed to the field's clearing and withdrew with it).
//
// The plan's lines: game-plan/ENEMIES-elites.md l.19 "The instant a boss or lord `boss_warning_s` 3.00 s
// warning begins ... every living elite halts, cancels any in-progress attack tell, active ground hazard,
// rally link or pending summon, and withdraws cleanly off the nearest edge"; ENEMIES-lords.md l.26 "Living
// elites withdraw without a chest and do not return in this terminal fight (LR4)", which names no moment of
// its own for them (its "At 1.0 s into the warning" is the shared field clearing's: the ordinary bodies, the
// shots and the damaging ground); the contract's word at DirectorModule.withdrawElites, "a warning starts".
// The middle boss's half of this is tests/sim/boss/elites-t0.test.ts.
//
// The first half holds the lords' frame alone to the tick of its one call, for the lords of lands 1 to 4 (the
// frame is one for all eight). The second half rides the game's own modules at level 10 of each of those
// lands to an elite on the field and starts the lord's warning over him.
import { describe, expect, it, vi } from 'vitest';
import { buildData, buildModules, createSim, enemyById, firstRideStart } from '../../../../src/sim/index';
import type { LevelId, SimEvent } from '../../../../src/sim/index';
import { hasLord } from '../../../../src/sim/boss/lords/frame';
import { EveryTickRider } from '../../integration/bed';
import { events, lordFixture, regular, tick, ticks, until, warn } from './helpers';
import { SHARED_SPACE, take } from './plan-lords';

/**
 * The limit of one test of this file on the machine's own clock, named (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT; O1000). Of the test alone: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const LANDS = [1, 2, 3, 4].filter((land) => hasLord(land));
/** The seed of the rides: the test's own, no number of the game. */
const SEED = 20261203;

describe('the lords\' one call of the director\'s withdrawal (ENEMIES-elites.md l.19)', () => {
  for (const land of LANDS) {
    it(`land ${land}: it is made on the tick the warning starts, after the warning's event and before its checkpoint, and never again through the clearing, the lock and the fight`, () => {
      const f = lordFixture({ land });
      ticks(f, 2);
      const order: string[] = [];
      const at: number[] = [];
      const withdraw = f.ctx.modules.director.withdrawElites;
      f.ctx.modules.director.withdrawElites = (state, ctx) => {
        order.push(`withdraw with ${f.ctx.asks.length} checkpoints and ${events(f, 'bossWarning').length} warning`);
        at.push(state.clock.tick);
        withdraw(state, ctx);
      };
      expect(f.calls.withdrawals).toBe(0);
      const first = f.state.clock.tick;
      warn(f);
      expect(at).toEqual([first]);
      expect(f.calls.withdrawals).toBe(1);
      // The warning's event is out and the checkpoint not yet asked: a run resumed from it holds no elite.
      expect(order).toEqual(['withdraw with 0 checkpoints and 1 warning']);
      expect(f.ctx.asks).toEqual(['bossWarning']);
      until(f, () => f.state.boss!.stage === 'fight', 'the fight starts');
      expect(events(f, 'fieldCleared')).toHaveLength(1);
      ticks(f, f.ctx.ticks(f.data.number('lord_entry_warning_s')));
      expect(at).toEqual([first]);
      expect(f.calls.withdrawals).toBe(1);
    });

    it(`land ${land}: the ordinary bodies stay through the first second and leave at the clearing, as before; an elite still on the field then is not the clearing's to take`, () => {
      const f = lordFixture({ land });
      const v = f.state.view;
      const near = regular(f, { x: v.x + v.w / 4, y: v.y - v.h / 4 });
      const far = regular(f, { x: v.x, y: v.y + v.h * 2 });
      const elite = regular(f, { x: v.x, y: v.y + v.h / 4 }, 'elite');
      warn(f);
      expect(f.calls.withdrawals).toBe(1);
      const clearAt = f.ctx.ticks(take(SHARED_SPACE, 'Arrival', 'At NUM s into the warning')[0]!);
      ticks(f, clearAt - 1);
      expect(f.calls.removed).toEqual([]);
      tick(f);
      expect(f.calls.removed).toEqual([{ id: near.id, how: 'clearedOnScreen' }, { id: far.id, how: 'silent' }]);
      expect(elite.gone).toBe(false);
      expect(f.calls.withdrawals).toBe(1);
    });
  }
});

describe('an elite alive at a lord\'s warning, on the game\'s own modules', () => {
  const data = buildData();

  for (const land of LANDS) {
    const levels = data.tables.levels.find((l) => l.number === land)!.levels;
    const ID = `LA${land}.${levels.find((l) => l.fights.some((x) => x.lord === true))!.level}` as LevelId;

    it(`${ID}: he is off the field on the warning's first tick with his health kept and strikes nothing after it; the ordinary bodies clear at the clearing; he does not return in the fight`, () => {
      const level = data.level(ID);
      const lordAt = level.fights.findIndex((x) => x.row.lord === true);
      const sim = createSim({ ...firstRideStart(data), level: ID, firstRun: false }, SEED, 'computer', buildModules());
      const state = sim.state;
      const rider = new EveryTickRider(SEED);
      // THE TEST'S HANDS (as tests/sim/boss/lords/ride-suite.ts): the minutes before are not ridden, so the
      // fights before the lord's are written down as done and the wave clock is set one tick before the
      // level's first elite; the rider's health is filled before every tick (no rider of tests/ reads a tell).
      state.fightsDone = level.fights.map((_, i) => i).filter((i) => i < lordAt);
      state.clock.wave = sim.ctx.ticks(level.eliteTimesS[0]!) - 1;
      const step = (): SimEvent[] => {
        state.rider.hp = state.rider.maxHp;
        return sim.step(rider.inputs(state)).events;
      };
      const second = sim.ctx.ticks(1);
      let id = -1;
      for (let i = 0; i < second && id < 0; i++) for (const e of step()) if (e.type === 'eliteArrived') id = e.id;
      expect(id, 'an elite arrived').toBeGreaterThanOrEqual(0);
      // On until he has a mark of his own laid, or a warning's length has passed.
      for (let i = 0; i < sim.ctx.ticks(data.number('lord_entry_warning_s')); i++) {
        if (state.hazards.some((h) => h.ownerId === id && h.phase !== 'spent')) break;
        step();
      }
      const elite = enemyById(state, id);
      if (!elite || elite.gone) throw new Error('the elite did not live to the warning');
      const hp = elite.hp;
      const ordinary = (): number => state.enemies.filter((e) => !e.gone && e.owner === 'enemies' && e.form === 'regular').length;
      expect(state.boss).toBeNull();
      expect(ordinary()).toBeGreaterThan(0);
      // The warning is due: the boss module takes it on this step.
      state.due.bossWarning = lordAt;
      const first = step();
      const tick0 = state.clock.tick;
      expect(first.some((e) => e.type === 'bossWarning')).toBe(true);
      expect(state.boss?.last).toBe(true);
      // The warning comes after the enemies' step in a tick (src/sim/loop/sim.ts): the place the event names
      // is where his own step of this tick left him, and it is a copy, not the body's own place.
      const gone = first.filter((e): e is Extract<SimEvent, { type: 'eliteWithdrawn' }> => e.type === 'eliteWithdrawn');
      expect(gone).toEqual([{ type: 'eliteWithdrawn', id, body: elite.body, hp, pos: { x: elite.pos.x, y: elite.pos.y }, tick: tick0 }]);
      expect(gone[0]!.pos).not.toBe(elite.pos);
      const off = enemyById(state, id);
      expect(off === undefined || off.gone).toBe(true);
      expect(state.director.heldElites.map((h) => h.hp)).toEqual([hp]);
      // Not one mark or shot of his is live from that tick on.
      expect(state.hazards.filter((h) => h.ownerId === id && h.phase !== 'spent')).toEqual([]);
      // The ordinary bodies are still on the field: their clearing is the plan's second.
      expect(ordinary()).toBeGreaterThan(0);
      expect(first.some((e) => e.type === 'fieldCleared')).toBe(false);
      const clearAt = sim.ctx.ticks(take(SHARED_SPACE, 'Arrival', 'At NUM s into the warning')[0]!);
      const lockAt = sim.ctx.ticks(data.number('lord_entry_warning_s'));
      let cleared = -1;
      let locked = -1;
      const seen: SimEvent[] = [];
      // To the lock and a warning's length of the fight on.
      for (let i = 1; i <= lockAt * 2 && state.run.end === null; i++) {
        for (const e of step()) {
          if (e.type === 'fieldCleared') cleared = state.clock.tick - tick0;
          if (e.type === 'ringLocked') locked = state.clock.tick - tick0;
          if (e.type === 'riderHit' && e.from === id) seen.push(e);
          if (e.type === 'eliteWithdrawn' || e.type === 'eliteArrived' || e.type === 'eliteReturned') seen.push(e);
        }
        expect(state.hazards.filter((h) => h.ownerId === id && h.phase !== 'spent')).toEqual([]);
        expect(state.enemies.filter((e) => !e.gone && (e.form === 'elite' || e.form === 'namedElite'))).toEqual([]);
      }
      expect(cleared).toBe(clearAt);
      expect(locked).toBe(lockAt);
      expect(seen).toEqual([]);
      expect(state.run.end).toBeNull();
      expect(state.boss?.stage).toBe('fight');
    });
  }
});
