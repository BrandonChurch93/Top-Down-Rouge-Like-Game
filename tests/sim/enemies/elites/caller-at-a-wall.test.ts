// THE CALLER AT A WALL (row O3320, the 41 steps of tests/lands/la5/elite-cards.test.ts, "steps inside the
// retreat that did not back off"; the lead's el57 of Dec 12, 2026, 6:11 AM MT: question 1, "yours stands as a
// working pick": she stands at a wall, as built; question 2 (b), "by your own made case").
// The plan: "Blizzard Caller ... retreats at Slow if rider closes inside 2.00 L" (ENEMIES-elites.md l.331); it
// names no wall. As built (src/sim/enemies/elites/play.ts, `keepBand`): the hand steps her directly away from
// the rider by the module's step, which goes the share of the way that is clear, with no slide
// (src/sim/enemies/index.ts, `host.way` and `host.step`). So with a solid at her back she stands, and with her
// way open she backs off. MEASURED by a scratch probe of Dec 12 (ELITES 154), STATED until this file held it.
// The real enemies module, one placed Caller, no card under way (every cooldown out of reach), the window
// itself by name. No size of the game is typed: her band is the data's, the wall is made of her own radius.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../../src/data/index';
import type { Solid, Vec } from '../../../../src/sim/contract/index';
import { solidGap } from '../../../../src/sim/contract/index';
import { eliteBand } from '../../../../src/sim/enemies/elites/index';
import { makeBed } from '../driver';
import { atWindowItself, half, idByName, NEVER } from './bed';

const CALLER = 'Blizzard Caller';
/** This file's own limit: it rides no loop of a land; a bed of the real module, a second of ticks four times. */
const LIMIT_MS = 60_000;
/** A length below which two places are one (the sum of a step's floats). */
const SLACK = 1e-9;

interface Step { moved: number; toward: number; away: number; gap: number; d: number; card: number; back: boolean }

/** The Caller placed, her cards held off, then the rider set inside her retreat distance, `off` beside the line from the wall through her. */
function play(walled: boolean, off: number): { steps: Step[]; stride: number } {
  const bed = atWindowItself(makeBed());
  const band = eliteBand(CALLER)!;
  bed.state.field.solids = [];
  delete bed.state.field.barriers;
  const r0 = { ...bed.state.rider.pos };
  const e = bed.put(idByName(CALLER).id, 'namedElite', { x: r0.x - half(band.from + band.to), y: r0.y });
  const grace = bed.ctx.ticks(settingNumber('arrival_grace_s'));
  bed.step();
  const bag = (e.ai as unknown as Record<string, { back?: boolean; card?: number; cds?: number[] }>)['elite']!;
  const hold = (): void => { if (bag.cds) bag.cds = bag.cds.map(() => NEVER); };
  hold();
  bed.step(grace + grace);
  // A card under way is played out first; the bound is the whole of her cards' own cooldowns and more.
  const bound = bed.ctx.ticks(settingNumber('arrival_grace_s')) * bed.ctx.ticks(1);
  for (let i = 0; i < bound && (bag.card ?? -1) >= 0; i++) bed.step();
  expect(bag.card ?? -1, 'no card under way').toBeLessThan(0);
  hold();
  const thin = half(e.radius);
  const wall: Solid = { id: 1, class: 'wall', shape: { kind: 'capsule', x: e.pos.x - e.radius - thin, y: e.pos.y, hx: 0, hy: band.to, r: thin } };
  if (walled) {
    bed.state.field.solids = [wall];
    expect(Math.abs(solidGap(wall.shape, e.pos.x, e.pos.y, e.radius)), 'the wall is laid at her back, touching').toBeLessThanOrEqual(SLACK);
  }
  bed.state.rider.pos = { x: e.pos.x + half(band.retreat), y: e.pos.y + off };
  const stride = (settingNumber('speed_slow') * settingNumber('knight_ride_speed_L_s')) / bed.ctx.ticks(1);
  const steps: Step[] = [];
  const n = bed.ctx.ticks(1);
  for (let i = 0; i < n; i++) {
    const before: Vec = { ...e.pos };
    const rider = { ...bed.state.rider.pos };
    const d = Math.hypot(rider.x - before.x, rider.y - before.y);
    bed.step();
    const step = { x: e.pos.x - before.x, y: e.pos.y - before.y };
    const toward = (step.x * (rider.x - before.x) + step.y * (rider.y - before.y)) / d;
    steps.push({ moved: Math.hypot(step.x, step.y), toward, away: -toward, gap: walled ? solidGap(wall.shape, e.pos.x, e.pos.y, e.radius) : Infinity, d, card: bag.card ?? -1, back: bag.back === true });
  }
  return { steps, stride };
}

describe('the Caller at a wall: with her way away from the rider shut by a solid she stands, and with it open she backs off (ENEMIES-elites.md l.331; play.ts `keepBand`)', () => {
  const band = eliteBand(CALLER)!;
  // Beside the line: a quarter of her retreat distance, so that he is inside it still.
  const beside = half(half(band.retreat));

  for (const [name, off] of [['straight before her', 0], ['beside that line', beside]] as const) {
    it(`no wall, the rider inside her retreat distance, ${name}: every step that begins with him inside it is a stride at Slow straight away from him`, () => {
      const { steps, stride } = play(false, off);
      // He stands, so she walks out of her retreat distance within the second: the steps that begin with him
      // inside it are the first of the ride, with none after them.
      const out = steps.findIndex((s) => s.d >= band.retreat);
      const inside = out < 0 ? steps : steps.slice(0, out);
      expect(inside.length, 'steps that begin with him inside her retreat distance').toBeGreaterThan(0);
      expect(steps.filter((s) => s.d < band.retreat).length, 'and none after she is out of it').toBe(inside.length);
      for (const [i, s] of inside.entries()) {
        expect([s.card, s.back], `step ${i}`).toEqual([-1, true]);
        expect(s.moved, `step ${i}: a stride`).toBeCloseTo(stride, 9);
        expect(s.away, `step ${i}: straight away`).toBeCloseTo(stride, 9);
      }
    }, LIMIT_MS);

    it(`a wall at her back, the rider inside her retreat distance, ${name}: her hand says back on every step, she takes no step toward him and does not leave the wall, and she goes no farther than what the wall leaves her`, () => {
      const { steps, stride } = play(true, off);
      expect(steps.length).toBeGreaterThan(0);
      let stood = 0;
      for (const [i, s] of steps.entries()) {
        expect(s.d, `step ${i}: he is inside her retreat distance`).toBeLessThan(band.retreat);
        expect([s.card, s.back], `step ${i}`).toEqual([-1, true]);
        expect(s.toward, `step ${i}: no step toward him`).toBeLessThanOrEqual(SLACK);
        // Held by the module and not by her hand alone: a step of hers that asked no solid is put out of the
        // wall again within the tick (MEASURED by a proof ride with a change by hand, Dec 12).
        expect(s.gap, `step ${i}: not into the wall`).toBeGreaterThanOrEqual(-SLACK);
        expect(s.moved, `step ${i}: no more than a stride`).toBeLessThanOrEqual(stride + SLACK);
        if (s.moved <= SLACK) stood += 1;
      }
      // AS BUILT: no slide. Her way away from him leads into the wall, straight or aslant, and the wall takes
      // the whole of it on every step.
      expect(stood, 'steps on which she stood').toBe(steps.length);
    }, LIMIT_MS);
  }
});
