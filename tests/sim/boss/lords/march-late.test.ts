// THE LORDS OF LANDS 5 TO 8. This file is the second lords' agent's copy of the first agent's march.test.ts
// (agent/lords 95e9b783, LORD MARCH), word for word but for the lands it names: the march is the frame's (its
// walk in, its walk up, a reset through a break), and no card of the lords of lands 5 to 8 marches. Where
// that file moves, this one is to be copied again.
// But one line of that file is not carried: its `if (land === 1) expect(went).toBeGreaterThan(0);` (Vane's
// reset, in its last case) could never be asked here, where no land is 1, and the last case's title says
// what this file asks. A copy made again leaves that line there.
//
// The march's step (game-plan/ENEMIES-lords.md l.838 to l.840, "March and stop"; game-plan/SOUND.md D009, D026, D043,
// D061: "one sound on each weight transfer"): the moment `step` of bossBeat, said at each weight transfer of a
// lord who marches, the step's length apart whatever his speed. The step's length is the setting
// lord_march_step_L; the plan's own sentence is read again here. No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import type { SimEvent } from '../../../../src/sim/contract/index';
import { hasLord } from '../../../../src/sim/boss/lords/frame';
import { lordSection } from '../../../../src/sim/boss/lords/index';
import { enter, kit, lordBody, lordFixture, own, rideTo, tick, toGate, warn } from './helpers';
import type { LordFixture } from './helpers';
import { takeLine } from './plan-lords';

/**
 * The time limit of one test of this file that names none of its own, in the machine's milliseconds (the
 * lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 240,000 for a test that rides the real loop ...; none
 * stands on vitest's own 5,000").
 * PICK (no line of the plan): the least the rule names. MEASURED Dec 4, 2026, 2:15 to 2:39 AM MT, in a whole
 * npm test: this file's longest test took 599 ms. A limit of the clock only: no rule of the game reads it
 * and no expect is moved.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const LANDS = [5, 6, 7, 8].filter((land) => hasLord(land));

/** The ticks on which the lord said `step`, from an event's place in the fixture's list on. */
const steps = (f: LordFixture, from = 0): Extract<SimEvent, { type: 'bossBeat' }>[] =>
  f.ctx.events.slice(from).filter((e: SimEvent): e is Extract<SimEvent, { type: 'bossBeat' }> => e.type === 'bossBeat' && e.moment === 'step');

/** One tick, with what it told: the step he is in after it (the step that moved him), the length his body went in the world, the steps said. */
function told(f: LordFixture, place?: (f: LordFixture) => void): { step: string; said: number; went: number } {
  const body = lordBody(f);
  const at = { x: body.pos.x, y: body.pos.y };
  const before = f.ctx.events.length;
  place?.(f);
  tick(f);
  return { step: own(f).step, said: steps(f, before).length, went: Math.hypot(body.pos.x - at.x, body.pos.y - at.y) };
}

/** The rider held across the ring's middle from him, as far as the wall lets: out of the reach of every card that asks a range. */
function away(g: LordFixture): void {
  const ring = g.state.boss!.ring!;
  const b = lordBody(g);
  const d = Math.hypot(b.pos.x - ring.x, b.pos.y - ring.y);
  const u = d > 0 ? { x: (ring.x - b.pos.x) / d, y: (ring.y - b.pos.y) / d } : { x: 0, y: 1 };
  rideTo(g, { x: ring.x + u.x * (ring.r - kit(g).riderBodyR), y: ring.y + u.y * (ring.r - kit(g).riderBodyR) });
}

describe('the march\'s step, against the plan', () => {
  // "each weight transfer lasts the drawn step length divided by the lord's speed, so a planted foot never
  // slides (0.50 s at Walk, 2.4 L/s, and 0.67 s at Slow, 1.8 L/s, for a step of about 1.2 L on a 3x body"
  const { groups } = takeLine('each weight transfer lasts the drawn step length divided by the lord.s speed, so a planted foot never slides \\(NUM s at Walk, NUM L/s, and NUM s at Slow, NUM L/s, for a step of about NUM L on a 3x body');
  const [walkS, walkLs, slowS, slowLs, stepL] = groups.map(Number);

  it('the step is the plan\'s length, and at the plan\'s Walk and Slow it lasts the plan\'s times', () => {
    const f = lordFixture();
    expect(kit(f).marchStepL).toBe(stepL);
    expect(kit(f).marchStepL).toBe(f.data.number('lord_march_step_L'));
    expect(kit(f).walkLs).toBeCloseTo(walkLs!, 9);
    // The plan prints the two times to a hundredth of a second.
    expect((stepL! / walkLs!).toFixed(2)).toBe(walkS!.toFixed(2));
    expect((stepL! / slowLs!).toFixed(2)).toBe(slowS!.toFixed(2));
  });

  for (const land of LANDS) {
    it(`land ${land}: on his walk up at Walk he says a step on the first tick he moves and then one each time he has gone a step's length, the plan's time apart`, () => {
      const f = lordFixture({ land });
      warn(f);
      // His walk in, to the tick the ring locks (the entrance's steps are another test's). A walk up that
      // follows it with no tick's stop is the same march: it opens with no step of its own.
      let last = 0;
      for (let n = f.ctx.ticks(kit(f).warningS) + f.ctx.ticks(kit(f).warningS); f.state.boss!.stage === 'warning'; n--) {
        if (n < 0) throw new Error('the ring does not lock');
        last = told(f).went;
      }
      const every = f.ctx.ticks(stepL! / kit(f).walkLs);
      const limit = f.ctx.ticks(f.data.number('lord_level_length_s'));
      let marches = 0;
      let run: number[] = [];
      let wasMarching = last > 0;
      let walked = 0;
      let saidInAll = 0;
      for (let n = 0; n < limit && marches < 3; n++) {
        const now = f.state.clock.tick + 1;
        const t = told(f, away);
        const o = t.step;
        const marching = o === 'approach' && t.went > 0;
        // A step is said on a tick he marches and on no other (a reset through a break is another test's).
        if (!marching && o !== 'break') expect(t.said, `tick ${now}, step ${o}`).toBe(0);
        if (marching && !wasMarching) {
          // The first tick of a march: one step (K1).
          expect(t.said, `tick ${now}: the march's first tick`).toBe(1);
          run = [now];
          walked = 0;
        } else if (marching && t.said > 0) {
          expect(t.said).toBe(1);
          run.push(now);
        }
        if (marching) walked += 1;
        if (!marching && wasMarching && walked > 0) {
          marches += 1;
          // Each later step comes the plan's time after the one before it, at Walk.
          for (let i = 1; i < run.length; i++) expect(run[i]! - run[i - 1]!, `march ${marches}, step ${i}`).toBe(every);
        }
        saidInAll += t.said;
        wasMarching = marching;
      }
      // PICK of the test: three marches of his, or the level's length; a lord every card of whose first phase
      // strikes at any range walks up to none, and then says none.
      expect(marches > 0 ? saidInAll : 0).toBeGreaterThanOrEqual(marches);
      console.log(`LORD MARCH, land ${land}: ${marches} walks up seen in phase I, ${saidInAll} steps said, a step every ${every} ticks at Walk`);
    });

    it(`land ${land}: he marches in through the entrance: a step on the first tick he moves down the gate line and one for each step's length of it, however the rider rides`, () => {
      const f = lordFixture({ land });
      warn(f);
      const k = kit(f);
      // The length of the walk in: from the gate at the ring's rim to his stand (frame.ts, the entrance).
      const whole = Math.abs(k.ringR - k.bodyR - k.standL);
      let said = steps(f).length;
      let n = 0;
      const limit = f.ctx.ticks(k.warningS) + f.ctx.ticks(k.warningS);
      // The rider rides on through the warning; the ring rides with him and that is no step of the lord's.
      while (f.state.boss!.stage === 'warning') {
        if (n++ > limit) throw new Error('the ring does not lock');
        said += told(f, (g) => rideTo(g, { x: g.state.rider.pos.x + k.rideLs / g.data.stepHz, y: g.state.rider.pos.y })).said;
      }
      // One as he sets off, and one more for each step's length he had gone when a tick of the walk began
      // (the walk is even: its last tick's stride is the whole over the ticks).
      expect(n).toBeGreaterThan(0);
      expect(said).toBe(1 + Math.floor((whole - whole / n) / k.marchStepL + 1e-6));
      expect(said).toBeGreaterThan(0);
    });

    it(`land ${land}: in a tell, a strike, a recovery, a rest and the dying he says no step`, () => {
      const f = lordFixture({ land });
      enter(f);
      const limit = f.ctx.ticks(f.data.number('lord_level_length_s') / 10);
      const seen = new Set<string>();
      for (let n = 0; n < limit; n++) {
        const t = told(f);
        seen.add(t.step);
        if (t.step !== 'approach' && t.step !== 'break') expect(t.said, `step ${t.step}`).toBe(0);
      }
      expect([...seen]).toEqual(expect.arrayContaining(['tell', 'strike', 'recovery', 'rest']));
    });
  }

  it('through a break a lord moves if his Fight order resets him and no other does: he who marches there says his steps; a lord who stands through the break says none', () => {
    for (const land of LANDS) {
      const f = lordFixture({ land });
      enter(f);
      // He is walked off his stand first: the rider far from him for the length of an approach.
      for (let n = f.ctx.ticks(kit(f).approachS); n > 0; n--) told(f, away);
      toGate(f);
      expect(own(f).step).toBe('break');
      let said = 0;
      let went = 0;
      let moved = 0;
      const limit = f.ctx.ticks(kit(f).breakS) + f.ctx.ticks(kit(f).breakS);
      for (let n = 0; own(f).step === 'break'; n++) {
        if (n > limit) throw new Error('the break does not end');
        const t = told(f);
        if (t.step === 'break') { said += t.said; went += t.went; if (t.went > 0) moved += 1; }
      }
      // One as he sets off, and one more for each step's length he had gone when a tick began.
      if (went > 0) expect(said).toBe(1 + Math.floor((went - went / moved) / kit(f).marchStepL + 1e-6));
      else expect(said).toBe(0);
      // He moves through his break who resets (his Fight order's word, numbers.test.ts), and no other.
      expect(went > 0, `land ${land}`).toBe(lordSection(f.data, land).resets);
      // That a lord who resets does move is asked of Vane, land 1, in the like case of march.test.ts; no land of this file is 1.
    }
  });
});
