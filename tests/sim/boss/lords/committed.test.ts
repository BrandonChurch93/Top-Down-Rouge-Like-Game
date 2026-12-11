// What a lord's body answers at the boss module's door `committed` (src/sim/contract/modules.ts,
// BossModule.committed; the lead's ruling ct77 of Dec 10, 2026, 5:43 PM MT: "A WINDUP IS COMMITTED").
// game-plan/BALANCE-build.md l.96, LR67: "A giant, boss or lord may hard-freeze only in a move, rest or
// recovery without a committed hostile tell or strike."
// The contract's form: "true from the first step of a windup to the end of its strike ...; false while the
// fight says the body walks, rests or recovers (an opening with them) ...; undefined where the fight of this
// body says nothing, and for a body that is not the module's, gone or unknown. ... It writes nothing of the
// state, sends no event and draws from no stream; asked twice of one body on one tick it answers the same."
// Asked through the module's own door for the lord of each land: the eight ride one frame. No number typed.
import { describe, expect, it, vi } from 'vitest';
import { hasLord, lords } from '../../../../src/sim/boss/lords/index';
import type { LordStep } from '../../../../src/sim/boss/lords/index';
import { enter, kit, lordBody, lordFixture, own, regular, rideRound, tick, toGate, until, warn } from './helpers';
import type { LordFixture } from './helpers';

/**
 * The limit of one test of this file on the machine's own clock, named (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT; O1000). Of the test alone: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

/** The lands that have a lord, as the registry answers: asked, not typed. */
const LANDS: number[] = [];
for (let land = 1; hasLord(land); land++) LANDS.push(land);

/**
 * The contract's form by the lord's own steps. Every step has its word here: a step more breaks the compile.
 * A lord has no windup apart from his tell: the tell is the first step of his card.
 */
const FORM: Record<LordStep, boolean> = {
  // "the body walks": the march in from the gate, and the walk up to a card's range.
  warning: false,
  approach: false,
  // "a windup, a tell, a strike".
  tell: true,
  strike: true,
  // "rests or recovers (an opening with them)"; the wait for a mark to drain and the phase break are rests.
  recovery: false,
  rest: false,
  wait: false,
  break: false,
  // Victory is locked: he attacks no more.
  dying: false,
};

/** The door, as a rule outside the boss module would be handed it. */
function asked(f: LordFixture, id: number): boolean | undefined {
  return f.modules.boss.committed?.(f.state, f.ctx, id);
}

/** The answer for the lord on this tick is his step's word. Gives the step. */
function holds(f: LordFixture): LordStep {
  const step = own(f).step;
  expect(asked(f, lordBody(f).id), `step ${step} at tick ${f.state.clock.tick}`).toBe(FORM[step]);
  return step;
}

describe("the door `committed` on the lords' frame (LR67; the lead's ct77)", () => {
  it("the lords' module holds the door", () => {
    expect(typeof lords.committed).toBe('function');
  });

  for (const land of LANDS) {
    it(`land ${land}: on every tick from the entrance to the death the lord answers by his step: true in a tell and a strike, false in every other`, () => {
      const f = lordFixture({ land });
      const seen = new Set<LordStep>();
      warn(f);
      until(f, () => { seen.add(holds(f)); return f.state.boss!.stage === 'fight'; }, 'the ring locks');
      const last = kit(f).phases;
      for (let phase = 1; phase <= last; phase++) {
        let opened = false;
        // A whole loop of the phase and one opening of it: the rider beside him, so that each card is cast.
        until(f, () => {
          rideRound(f, lordBody(f).hurtRadius + 1, Math.PI / 2);
          const step = holds(f);
          seen.add(step);
          if (f.state.boss!.open) {
            opened = true;
            // "false ... (an opening with them: the places where a Freeze holds the body and stops that clock)".
            expect(asked(f, lordBody(f).id)).toBe(false);
          }
          // A tell on which a hit lands: no shield of a card's own up, so that the gate is reached below.
          return opened && own(f).step === 'tell' && !own(f).shielded;
        }, `an opening and a tell after it, phase ${phase}`);
        // On the first tick of a tell the answer is true whether a hazard of his is laid yet or not.
        expect(asked(f, lordBody(f).id)).toBe(true);
        toGate(f);
        seen.add(holds(f));
        if (phase < last) until(f, () => { seen.add(holds(f)); return own(f).step !== 'break'; }, 'the break ends');
      }
      for (const step of ['warning', 'tell', 'strike', 'recovery', 'break', 'dying'] as const) expect([...seen], `the ride met ${step}`).toContain(step);
      // Dying to the end: false while his body stands, nothing once it is gone.
      const id = f.state.boss!.enemyId;
      const there = () => f.state.enemies.some((e) => e.id === id && !e.gone);
      until(f, () => { if (there() && f.state.boss) holds(f); return !there(); }, 'the body is gone');
      expect(asked(f, id)).toBeUndefined();
    });

    it(`land ${land}: the door is read only, and says nothing for a body that is not the lord`, () => {
      const f = lordFixture({ land });
      const body = enter(f);
      until(f, () => own(f).step === 'tell', 'a tell');
      const other = regular(f, { x: body.pos.x + body.hurtRadius + body.hurtRadius, y: body.pos.y });
      const before = JSON.stringify(f.state);
      const said = f.ctx.events.length;
      expect(asked(f, body.id)).toBe(true);
      expect(asked(f, body.id)).toBe(true);
      expect(asked(f, other.id)).toBeUndefined();
      expect(asked(f, -1)).toBeUndefined();
      expect(JSON.stringify(f.state)).toBe(before);
      expect(f.ctx.events.length).toBe(said);
      // The fight goes on as one never asked: the twin, asked on no tick, stands in the same state after.
      const twin = lordFixture({ land });
      enter(twin);
      until(twin, () => own(twin).step === 'tell', 'a tell');
      regular(twin, { x: body.pos.x + body.hurtRadius + body.hurtRadius, y: body.pos.y });
      const span = f.ctx.ticks(f.data.number('lord_phase_break_s'));
      for (let i = 0; i < span; i++) { asked(f, body.id); tick(f); tick(twin); }
      expect(JSON.stringify(f.state)).toBe(JSON.stringify(twin.state));
    });
  }

  it('outside a lord\'s fight the door says nothing of its own', () => {
    const f = lordFixture();
    const other = regular(f, { x: 0, y: 0 });
    expect(f.state.boss).toBeNull();
    expect(asked(f, other.id)).toBeUndefined();
  });
});
