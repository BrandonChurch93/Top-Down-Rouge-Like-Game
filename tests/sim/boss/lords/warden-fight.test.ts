// The Horned Warden's fight as a whole (game-plan/ENEMIES-lords.md l.127 to l.137): the tests every lord is
// put to (lord-suite.ts), and what is his alone: his wolves.
import { describe, expect, it, vi } from 'vitest';
import { enter, kit, lordFixture, own, toPhase, until, untilStep } from './helpers';
import { inRange, lordSuite } from './lord-suite';
import { take, takeWords } from './plan-lords';

/**
 * The limit of one test of this file on the machine's own clock, named (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT; O1000). Of the test alone: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const SECTION = 'Blackwood Weald: The Horned Warden';

lordSuite({ land: 2, section: SECTION, name: 'The Horned Warden' });

describe("the Warden's wolves", () => {
  const [count, pack] = takeWords(SECTION, 'Helpers', '^(\\w+) base (.+?) at once\\.');
  const [postCall] = take(SECTION, 'Helpers', 'Post-call rest: NUM s');

  it("are the land's base Dire Wolves, two at once, and the rest after the call is the post-call rest", () => {
    const f = lordFixture({ land: 2 });
    enter(f);
    toPhase(f, 2);
    until(f, () => { inRange(f); return own(f).step === 'rest' && own(f).card === 'W4'; }, "W4's rest");
    expect(count).toBe('Two');
    expect(f.calls.spawned).toHaveLength(2);
    const wolf = f.calls.spawned[0]!;
    expect(wolf.form).toBe('helper');
    const item = Object.values(f.data.tables.catalogue).map((g) => g.items[wolf.body]).find((x) => x !== undefined)!;
    // The plan names the pack ("Dire Wolves"); the catalogue names one of it.
    expect(pack).toBe('Dire Wolves');
    expect(item['Shown name']!.raw).toBe('Dire Wolf');
    expect(item['Land']!.raw).toBe(f.data.tables.rosters.find((l) => l.number === 2)!.code);
    const o = own(f);
    expect(o.until - o.from).toBe(f.ctx.ticks(postCall!));
    expect(o.window).toBe(true);
  });

  it('W4 at the cap summons none and still shows its pose; a helper lives lord_helper_lifetime_s', () => {
    const f = lordFixture({ land: 2 });
    enter(f);
    toPhase(f, 2);
    until(f, () => { inRange(f); return own(f).helpers.length === 2; }, 'two wolves');
    const born = own(f).helpers[0]!.born;
    until(f, () => { inRange(f); return own(f).helpers.length === 0; }, 'the wolves fade');
    expect(f.state.clock.tick - born).toBe(f.ctx.ticks(kit(f).helperLifeS));
    expect(f.calls.killed).toHaveLength(0);
    // The loop of Phase II is longer than a wolf's life: the next W4 calls two again, never a third.
    untilStep(f, 'rest', 'W4');
    expect(f.calls.spawned).toHaveLength(4);
    expect(own(f).helpers).toHaveLength(2);
  });
});
