// S1 of work/PHASE-1-MAP.md, 3.8: the accumulator of game-plan/BALANCE-feel.md, section 7. A frame longer than
// sim_max_frame_dt_s runs at most the ticks the plan states (derived, ruling O9); a stall pauses by
// pause_on_focus_loss.
//
// OPEN SOURCE: the stall's length stands in the plan's prose only (game-plan/BALANCE-feel.md l.412) and no
// setting holds it. By the lead's word (Dec 2, 2026, 6:25 PM MT) it is an argument of the accumulator with no
// default, and this test uses lengths built from sim_max_frame_dt_s until src/data/ holds a view of it.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { maxStepsPerFrame, stepHz, stepSeconds, stubModules } from '../../../src/sim/contract/index';
import { frame, frameRules } from '../../../src/sim/loop/index';
import type { FrameRules } from '../../../src/sim/loop/index';
import { data, testSim } from './doubles';
import { rideLimit } from '../integration/limits';

rideLimit();

const DATA = join(import.meta.dirname, '..', '..', '..', 'src', 'data');
const settingRows = JSON.parse(readFileSync(join(DATA, 'provenance', 'settings.json'), 'utf8')) as Record<string, { columns?: Record<string, string> }>;

const maxFrameS = settingNumber('sim_max_frame_dt_s');
/** Stall lengths of the test, built from the clamp (see OPEN SOURCE above). */
const STALLS = [maxFrameS * 2, maxFrameS * 5, maxFrameS * 10];
const rules = (stallS: number | null): FrameRules => frameRules(data, stallS);

/** The count the plan states in the note of the row of sim_max_frame_dt_s. */
function statedSteps(): number {
  const text = Object.values(settingRows['sim_max_frame_dt_s']!.columns ?? {}).join(' ');
  const m = /caps at (\d+) ticks?\/frame/.exec(text);
  if (!m) throw new Error(`The note of sim_max_frame_dt_s no longer states the ticks a frame: ${text}`);
  return Number(m[1]);
}

describe('the rules of the accumulator', () => {
  it('are read from the data; the most ticks a frame is derived and equals the count the plan states', () => {
    const r = rules(null);
    expect(r.hz).toBe(stepHz());
    expect(r.maxFrameS).toBe(maxFrameS);
    expect(r.maxSteps).toBe(maxStepsPerFrame());
    expect(r.maxSteps).toBe(statedSteps());
    expect(r.pauseOnStall).toBe(data.on('pause_on_focus_loss'));
    expect(r.stallS).toBeNull();
  });
});

describe('a frame', () => {
  it('of one tick runs one tick; of less runs none and carries it', () => {
    expect(frame(0, stepSeconds(), rules(null))).toEqual({ ticks: 1, carry: 0, clamped: false, stalled: false });
    const half = frame(0, stepSeconds() / 2, rules(null));
    expect(half.ticks).toBe(0);
    expect(half.carry).toBeCloseTo(1 / 2);
    const next = frame(half.carry, stepSeconds() / 2, rules(null));
    expect(next.ticks).toBe(1);
    expect(next.carry).toBeCloseTo(0);
  });

  it('of the clamp\'s own length runs the stated ticks and is not clamped', () => {
    expect(frame(0, maxFrameS, rules(null))).toEqual({ ticks: statedSteps(), carry: 0, clamped: false, stalled: false });
  });

  it.each([2, 3, 10, 1000])('%i times longer than sim_max_frame_dt_s runs at most the stated ticks, whatever was carried', (times) => {
    const most = statedSteps();
    for (const carry of [0, 1 / 4, 1 / 2, 1 - Number.EPSILON]) {
      const f = frame(carry, maxFrameS * times, rules(null));
      expect(f.clamped).toBe(true);
      expect(f.stalled).toBe(false);
      expect(f.ticks).toBeLessThanOrEqual(most);
      expect(f.ticks).toBeGreaterThanOrEqual(most - 1);
      expect(f.carry).toBeGreaterThanOrEqual(0);
      expect(f.carry).toBeLessThan(1);
    }
    expect(frame(0, maxFrameS * times, rules(null)).ticks).toBe(most);
  });

  it('never runs more than the stated ticks in a long row of slow frames, and never spirals', () => {
    let carry = 0;
    for (let i = 0; i < stepHz(); i++) {
      const f = frame(carry, maxFrameS * (1 + (i % 3)), rules(null));
      expect(f.ticks).toBeLessThanOrEqual(statedSteps());
      carry = f.carry;
    }
    expect(carry).toBeLessThan(1);
  });

  it('gives a second of ticks for a second of pictures, at any even pace', () => {
    for (const perSecond of [stepHz() / 2, stepHz(), stepHz() * 2]) {
      let carry = 0;
      let ticks = 0;
      for (let i = 0; i < perSecond; i++) {
        const f = frame(carry, 1 / perSecond, rules(null));
        ticks += f.ticks;
        carry = f.carry;
      }
      expect(Math.abs(ticks - stepHz()), `${perSecond} pictures a second`).toBeLessThanOrEqual(1);
    }
  });

  it('is a pure function: the same frame gives the same answer and changes nothing it was given', () => {
    const r = rules(STALLS[0]!);
    const before = structuredClone(r);
    expect(frame(1 / 3, maxFrameS / 3, r)).toEqual(frame(1 / 3, maxFrameS / 3, r));
    expect(r).toEqual(before);
  });

  it('refuses a length under zero and a carry that is no part of a tick', () => {
    expect(() => frame(0, -stepSeconds(), rules(null))).toThrow(/zero or more/);
    expect(() => frame(0, Number.NaN, rules(null))).toThrow(/zero or more/);
    expect(() => frame(1, stepSeconds(), rules(null))).toThrow(/carry/);
  });
});

describe('a stall', () => {
  it('pause_on_focus_loss is on in the plan', () => {
    expect(data.on('pause_on_focus_loss')).toBe(true);
  });

  it.each(STALLS)('a single frame longer than the stall length of %f s runs no tick, carries nothing and asks for the pause', (stallS) => {
    const longer = frame(1 / 2, stallS + stepSeconds(), rules(stallS));
    expect(longer).toEqual({ ticks: 0, carry: 0, clamped: true, stalled: true });
    // A frame of the stall's own length or under is no stall: it is cut to the clamp and runs.
    const at = frame(0, stallS, rules(stallS));
    expect(at.stalled).toBe(false);
    expect(at.clamped).toBe(true);
    expect(at.ticks).toBe(statedSteps());
  });

  it('pauses only by pause_on_focus_loss: with the switch off, or with no stall length, the frame is cut and runs', () => {
    const stallS = STALLS[0]!;
    const off: FrameRules = { ...rules(stallS), pauseOnStall: false };
    expect(frame(0, stallS * 2, off)).toEqual({ ticks: statedSteps(), carry: 0, clamped: true, stalled: false });
    expect(frame(0, stallS * 2, rules(null)).stalled).toBe(false);
  });

  it('given to the sim as the input `focusLost`, pauses the run with Pause\'s checkpoint and runs no world tick', () => {
    const sim = testSim(stubModules());
    sim.step();
    const tick = sim.state.clock.tick;
    const f = frame(0, STALLS[0]! * 2, rules(STALLS[0]!));
    expect(f.stalled).toBe(true);
    const report = sim.step([{ type: 'focusLost' }]);
    expect(report.worldTick).toBe(false);
    expect(sim.state.run.pause).toEqual({ stage: 'menu' });
    expect(report.checkpoints.map((c) => c.why)).toEqual(['pause']);
    expect(sim.state.clock.tick).toBe(tick);
    // Resume, and the world goes on.
    expect(sim.step([{ type: 'resume' }]).worldTick).toBe(true);
    expect(sim.state.clock.tick).toBe(tick + 1);
  });
});
