// The Pharaoh of Dust's fight as a whole (game-plan/ENEMIES-lords.md l.283 to l.293): the tests every lord is
// put to (lord-suite.ts), and what is his alone: no helpers, and no reset at a gate.
import { describe, expect, it, vi } from 'vitest';
import { at, enter, lordFixture, own, toGate, until } from './helpers';
import { inRange, lordSuite } from './lord-suite';
import { pharaohAnswer } from './pharaoh-answers';
import { planCard } from './plan-lords';

/**
 * The limit of one test of this file on the machine's own clock, named (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT; O1000). Of the test alone: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const SECTION = 'Scorched Wastes: Pharaoh of Dust';
const LAND = 4;

lordSuite({ land: LAND, section: SECTION, name: 'Pharaoh of Dust', answer: pharaohAnswer });

describe('what is the Pharaoh\'s alone', () => {
  it('he calls no helpers: the plan\'s line is "None", and no body steps out in a whole fight\'s loops', () => {
    expect(planCard(SECTION)['Helpers']!.text.startsWith('None.')).toBe(true);
    const f = lordFixture({ land: LAND });
    enter(f);
    for (const phase of [1, 2, 3]) {
      const loop = own(f).loop + 2;
      until(f, () => { inRange(f); return own(f).loop === loop; }, `two loops of phase ${phase}`);
      if (phase < 3) toGate(f);
      until(f, () => own(f).step !== 'break', 'the break ends');
    }
    expect(f.calls.spawned).toHaveLength(0);
    expect(own(f).helpers).toHaveLength(0);
  });

  it('at a gate he stands where it caught him: his Fight order names no reset', () => {
    expect(planCard(SECTION)['Fight order']!.text).not.toMatch(/Reset/);
    const f = lordFixture({ land: LAND });
    const body = enter(f);
    // The test's hand: he is put off his stand before the gate.
    const ring = f.state.boss!.ring!;
    body.pos = at(ring, 0, 2);
    body.prev = { ...body.pos };
    toGate(f);
    expect(own(f).step).toBe('break');
    const stood = { ...body.pos };
    until(f, () => own(f).step !== 'break', 'the break ends');
    expect(body.pos).toEqual(stood);
  });
});
