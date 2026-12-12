// A lord's gate ends the old phase's damage over time on him (game-plan/ENEMIES-lords.md l.38: "Stop damage at
// the gate and discard excess; cancel every tell, strike, pool, helper and old-phase damage over time on the
// lord"; the manager's BUILD-57, question 4, in Brandon's place, passed on by the lead on Dec 4, 2026, 12:17 PM
// MT: "Bleed and Burn end on the lord at each gate (ENEMIES-lords.md l.38), red first ... how the gate and the
// weapons' status bag meet is yours and the weapons' builder's, through the contract").
// HOW THEY MEET (the contract's R111, src/sim/contract/modules.ts, WeaponsModule.endDots): the Bleed and the
// Burn stand in the weapons' own bag, so the frame's gate asks the weapons to end them, by
// `ctx.modules.weapons.endDots?.(state, ctx, body.id)`. This file holds the lords' half: the call, where and
// when. What the call ends is the weapons' own test.
import { describe, expect, it, onTestFinished, vi } from 'vitest';
import type { Ctx, State } from '../../../../src/sim/contract/index';
import { enter, hit, kit, lordBody, lordFixture, own, tick, toGate, until } from './helpers';
import type { LordFixture } from './helpers';
import { gateHealth } from '../../../../src/sim/boss/lords/index';

/**
 * The time limit of one test of this file, in the machine's milliseconds (the lead's rule of Dec 4, 2026,
 * 1:22 AM MT: "at least 240,000 for a test that rides the real loop ...; none stands on vitest's own 5,000").
 * PICK (no line of the plan): the least the rule names. A limit of the clock only: no rule of the game reads
 * it and no expect is moved.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

/** The lands of the game, by the data's own table of levels. */
const LANDS = lordFixture().data.tables.levels.map((l) => l.number);

/** One call of endDots as the fixture's weapons heard it. */
interface Heard {
  state: State;
  ctx: Ctx;
  id: number;
  tick: number;
  step: string;
  phase: number;
  targetable: boolean;
  hp: number;
}

/** What each weapons module had for an endDots before a test of this file laid its listener: given back at the test's end. */
const hadEndDots = new Map<LordFixture['modules']['weapons'], LordFixture['modules']['weapons']['endDots']>();

/** A lord's fight at the lock, with a weapons module that writes down every call of endDots. */
function listening(land: number): { f: LordFixture; heard: Heard[] } {
  const f = lordFixture({ land });
  const heard: Heard[] = [];
  // A module may be handed to more than one bed: the test that lays the listener takes it off again when it
  // ends (the keeper's row O3282), so the weapons are left as the test found them.
  const weapons = f.modules.weapons;
  if (!hadEndDots.has(weapons)) {
    hadEndDots.set(weapons, weapons.endDots);
    onTestFinished(() => {
      const had = hadEndDots.get(weapons);
      hadEndDots.delete(weapons);
      if (had === undefined) delete weapons.endDots;
      else weapons.endDots = had;
    });
  }
  weapons.endDots = (state, ctx, id) => {
    const body = lordBody(f);
    heard.push({ state, ctx, id, tick: state.clock.tick, step: own(f).step, phase: own(f).phase, targetable: body.targetable, hp: body.hp });
  };
  enter(f);
  return { f, heard };
}

describe('a lord\'s gate ends the Bleed and the Burn on him: the frame\'s gate calls weapons.endDots (ENEMIES-lords.md l.38; the contract\'s R111)', () => {
  for (const land of LANDS) {
    it(`land ${land}: the hit that reaches a gate calls it once, for the lord's own body, inside that hit, and each gate does`, () => {
      const { f, heard } = listening(land);
      const body = lordBody(f);
      const phases = kit(f).phases;
      for (let phase = 1; phase < phases; phase++) {
        until(f, () => own(f).step !== 'break', 'the break ends');
        expect(heard).toHaveLength(phase - 1);
        const at = f.state.clock.tick;
        toGate(f);
        // By the time the hit comes back the call is made: nothing waits for a tick.
        expect(heard).toHaveLength(phase);
        expect(heard[phase - 1]).toMatchObject({ id: body.id, tick: at });
        expect(heard[phase - 1]!.state).toBe(f.state);
        expect(heard[phase - 1]!.ctx).toBe(f.ctx);
      }
    });
  }

  it('it is called when the gate stands: the lord is in his break, of the new phase, no target, his health at the gate', () => {
    const { f, heard } = listening(LANDS[0]!);
    const body = lordBody(f);
    const gate = gateHealth(body.maxHp, own(f).phase, kit(f).phases);
    toGate(f);
    expect(heard).toHaveLength(1);
    expect(heard[0]).toMatchObject({ step: 'break', phase: 2, targetable: false, hp: gate });
  });

  it('a hit that reaches no gate does not call it, nor a hit turned away in the break, nor a tick of the break', () => {
    const { f, heard } = listening(LANDS[0]!);
    const body = lordBody(f);
    expect(hit(f, 1).dealt).toBe(1);
    expect(heard).toHaveLength(0);
    toGate(f);
    expect(heard).toHaveLength(1);
    expect(hit(f, body.maxHp)).toEqual({ dealt: 0, killed: false });
    until(f, () => own(f).step !== 'break', 'the break ends');
    tick(f);
    expect(heard).toHaveLength(1);
  });

  // The lords' pick, said to the weapons' builder on Dec 4, 2026, 12:24 PM MT and agreed at 12:29 PM MT: "NOT
  // at the death (dying): nothing asked, I call nothing there"; l.38 names the gate, and a Rise again's line
  // (l.43) names no damage over time.
  it('the death does not call it, nor does a Rise again (PICK)', () => {
    const { f, heard } = listening(LANDS[0]!);
    const phases = kit(f).phases;
    f.modules.boss.rest!(f.state, f.ctx, f.data.number('revive_boss_rest_s'));
    tick(f);
    expect(heard).toHaveLength(0);
    for (let phase = 1; phase < phases; phase++) {
      until(f, () => own(f).step !== 'break', 'the break ends');
      toGate(f);
    }
    until(f, () => own(f).step !== 'break', 'the break ends');
    expect(heard).toHaveLength(phases - 1);
    expect(toGate(f).killed).toBe(true);
    expect(own(f).step).toBe('dying');
    until(f, () => f.state.boss === null || f.state.boss.stage !== 'fight', 'the fight ends');
    expect(heard).toHaveLength(phases - 1);
  });

  it('with no endDots on the weapons (the word is optional: "Absent = nothing ends, as before") the gate stands as ever', () => {
    const f = lordFixture({ land: LANDS[0]! });
    delete f.modules.weapons.endDots;
    enter(f);
    const body = lordBody(f);
    const gate = gateHealth(body.maxHp, own(f).phase, kit(f).phases);
    expect(() => toGate(f)).not.toThrow();
    expect(own(f)).toMatchObject({ step: 'break', phase: 2 });
    expect(body.hp).toBe(gate);
  });
});
