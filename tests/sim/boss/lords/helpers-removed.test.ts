// A called helper that is taken off says so (contract 3, V2: enemyBeat, the beat `helperRemoved`;
// game-plan/SOUND.md D006, l.1290: "A helper reaches 9.0 s after it emerged, or a gate or revive resets the
// fight: it disappears, which is not a kill"). Said by the lords' frame, which takes the helper off: at the end
// of its life and at a gate; at the final blow no helper says it (the pick of frame.ts, removeHelpers; D007's
// row carries that moment), and a helper that is killed never does.
//
// The lords of lands 1 to 4 who call helpers: Castellan Vane (V6) and the Horned Warden (W4), both in their
// second phase. Every number is read from the data by its name.
import { describe, expect, it, vi } from 'vitest';
import type { Enemy, SimEvent } from '../../../../src/sim/contract/index';
import { enter, events, kit, lordFixture, own, toGate, toPhase, until } from './helpers';
import type { LordFixture } from './helpers';
import { inRange } from './lord-suite';

/**
 * The limit of one test of this file on the machine's own clock, named (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT; O1000). Of the test alone: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

type Beat = Extract<SimEvent, { type: 'enemyBeat' }>;

const removedSaid = (f: LordFixture): Beat[] => events(f, 'enemyBeat').filter((e) => e.beat === 'helperRemoved');

/** The fight in its second phase with the lord's helpers called and alive. */
function withHelpers(land: number): { f: LordFixture; helpers: Enemy[] } {
  const f = lordFixture({ land });
  enter(f);
  toPhase(f, 2);
  until(f, () => { inRange(f); return own(f).helpers.length > 0; }, 'a call lands its helpers');
  const helpers = own(f).helpers.map((h) => f.state.enemies.find((e) => e.id === h.id)!);
  expect(helpers.length).toBeGreaterThan(0);
  expect(removedSaid(f)).toHaveLength(0);
  return { f, helpers };
}

describe('a called helper taken off says helperRemoved (SOUND.md D006)', () => {
  for (const land of [1, 2]) {
    it(`land ${land}: at the end of its life each helper says it once, by its own id and body, on the tick it goes`, () => {
      const { f, helpers } = withHelpers(land);
      const born = own(f).helpers[0]!.born;
      until(f, () => { inRange(f); return removedSaid(f).length > 0; }, 'a helper says it is removed');
      expect(f.state.clock.tick - born).toBe(f.ctx.ticks(kit(f).helperLifeS));
      expect(removedSaid(f).map((e) => ({ id: e.id, body: e.body }))).toEqual(helpers.map((h) => ({ id: h.id, body: h.body })));
      expect(f.calls.removed).toEqual(helpers.map((h) => ({ id: h.id, how: 'faded' })));
      expect(own(f).helpers).toHaveLength(0);
      expect(f.calls.killed).toHaveLength(0);
    });

    it(`land ${land}: at a gate each living helper says it once, on the tick of the hit`, () => {
      const { f, helpers } = withHelpers(land);
      const phase = own(f).phase;
      toGate(f);
      expect(own(f).phase).toBe(phase + 1);
      expect(removedSaid(f).map((e) => ({ id: e.id, body: e.body }))).toEqual(helpers.map((h) => ({ id: h.id, body: h.body })));
      expect(f.calls.removed).toEqual(helpers.map((h) => ({ id: h.id, how: 'faded' })));
      // Nothing more is said in the break or after it: the helpers are gone.
      until(f, () => own(f).step !== 'break', 'the break ends');
      expect(removedSaid(f)).toHaveLength(helpers.length);
    });

    it(`land ${land}: a helper that is killed says nothing, and the one beside it still says its own end`, () => {
      const { f, helpers } = withHelpers(land);
      const dead = helpers[0]!;
      f.modules.enemies.kill(f.state, f.ctx, dead.id, null);
      until(f, () => { inRange(f); return own(f).helpers.length === 0; }, 'the helpers are gone');
      expect(removedSaid(f).map((e) => e.id)).toEqual(helpers.slice(1).map((h) => h.id));
    });

    it(`land ${land}: at the final blow the helpers are cleared and none says it (the pick of removeHelpers)`, () => {
      const { f, helpers } = withHelpers(land);
      // The test's hand: the lord's last phase with helpers alive (no lord of lands 1 to 4 calls in it).
      own(f).phase = kit(f).phases;
      toGate(f);
      expect(own(f).step).toBe('dying');
      expect(f.calls.removed).toEqual(helpers.map((h) => ({ id: h.id, how: 'faded' })));
      expect(removedSaid(f)).toHaveLength(0);
    });
  }
});
