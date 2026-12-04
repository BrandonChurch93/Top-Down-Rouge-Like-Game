// What a lord's field clearing takes of the hazards on the ground (game-plan/ENEMIES-lords.md l.26: "Clear
// existing hostile shots and damaging ground"; ENEMIES-bosses.md l.72: "Enemy shots and harmful ground marks
// still on screen vanish, and marks not yet released are dropped"), and the one kind it leaves to its maker:
// a hazard that stands as a wall (contract 3B, Hazard.effect 'solid': a Sand Ridge), which its maker drops on
// the tick the ring locks (ENEMIES-behaviours.md l.517; tests/sim/enemies/sand-ridges-arena.test.ts).
// The lords of lands 1 to 4; the frame is one for all eight.
import { describe, expect, it, vi } from 'vitest';
import { HAZARD_EFFECTS } from '../../../../src/sim/contract/index';
import type { Hazard, HazardEffect } from '../../../../src/sim/contract/index';
import { hasLord } from '../../../../src/sim/boss/lords/frame';
import { events, lordFixture, tick, warn } from './helpers';
import type { LordFixture } from './helpers';
import { SHARED_SPACE, take } from './plan-lords';

/**
 * The limit of one test of this file on the machine's own clock, named (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT; O1000). Of the test alone: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const LANDS = [1, 2, 3, 4].filter((land) => hasLord(land));

/** A hazard of another module's on the ground beside the rider: an id of the test, no number of the game. */
function lay(f: LordFixture, id: number, phase: 'tell' | 'live', effect?: HazardEffect, owner: Hazard['owner'] = 'enemies'): Hazard {
  const tickNow = f.state.clock.tick;
  const far = f.ctx.ticks(f.data.number('lord_entry_warning_s')) * 2;
  const h: Hazard = {
    id, ownerId: 0, owner, attack: 'A hazard of the test', class: 'Hit', phase,
    shape: { kind: 'circle', x: f.state.rider.pos.x + 2, y: f.state.rider.pos.y + id, r: 1 },
    liveAt: phase === 'live' ? tickNow : tickNow + far, endAt: tickNow + far * 2, once: false, raw: effect === undefined ? 1 : 0, own: {},
    ...(effect === undefined ? {} : { effect }),
  };
  f.state.hazards.push(h);
  return h;
}

describe('a lord\'s field clearing and the hazards on the ground (ENEMIES-lords.md l.26)', () => {
  for (const land of LANDS) {
    it(`land ${land}: on the clearing's tick every shot, mark and patch is spent, in its tell or live, whoever laid it; none before that tick`, () => {
      const f = lordFixture({ land });
      warn(f);
      const clearAt = f.ctx.ticks(take(SHARED_SPACE, 'Arrival', 'At NUM s into the warning')[0]!);
      const others = HAZARD_EFFECTS.filter((e) => e !== 'solid');
      expect(others.length).toBe(HAZARD_EFFECTS.length - 1);
      const laid: Hazard[] = [];
      let id = 900000;
      for (const phase of ['tell', 'live'] as const) {
        laid.push(lay(f, id++, phase));
        laid.push(lay(f, id++, phase, undefined, 'boss'));
        for (const effect of others) laid.push(lay(f, id++, phase, effect));
      }
      for (let i = 0; i < clearAt - 1; i++) tick(f);
      expect(events(f, 'fieldCleared')).toHaveLength(0);
      expect(laid.every((h) => h.phase !== 'spent' && f.state.hazards.includes(h))).toBe(true);
      tick(f);
      expect(events(f, 'fieldCleared')).toHaveLength(1);
      expect(laid.map((h) => h.phase)).toEqual(laid.map(() => 'spent'));
      expect(f.state.hazards.filter((h) => laid.includes(h))).toEqual([]);
    });

    it(`land ${land}: a hazard that stands as a wall is left to its maker, in its tell and live, and the barrier that stands for it with it`, () => {
      const f = lordFixture({ land });
      warn(f);
      const clearAt = f.ctx.ticks(take(SHARED_SPACE, 'Arrival', 'At NUM s into the warning')[0]!);
      const pending = lay(f, 900100, 'tell', 'solid');
      const live = lay(f, 900101, 'live', 'solid');
      const hurts = lay(f, 900102, 'live');
      if (live.shape.kind !== 'circle') throw new Error('the test lays circles');
      const barrier = f.modules.field.raise!(f.state, f.ctx, { shape: { kind: 'circle', x: live.shape.x, y: live.shape.y, r: live.shape.r }, until: live.endAt, owner: 'enemies', ownerId: live.ownerId, stopsShots: true });
      for (let i = 0; i < clearAt; i++) tick(f);
      expect(events(f, 'fieldCleared')).toHaveLength(1);
      expect([pending.phase, live.phase, hurts.phase]).toEqual(['tell', 'live', 'spent']);
      expect(f.state.hazards.includes(pending) && f.state.hazards.includes(live)).toBe(true);
      expect((f.state.field.barriers ?? []).map((b) => b.id)).toEqual([barrier]);
    });
  }
});
