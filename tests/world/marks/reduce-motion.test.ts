// The bit `reduceMotion` on a row of the marks (src/contracts/world.ts, WorldFlags, reduceMotion). The scene
// sets it on the two rings its model lays itself, the gold cue of an elite going off and of one coming back,
// while the player's Reduce Motion is on (the scene agent's mail of Dec 3, 2026, 8:07 PM MT: its rev 14, "the
// items of kind `ring` with look `going` and `coming` ... carry FLAG.reduceMotion while Reduce Motion is on").
// The marks' painters read the bit nowhere: both cues are steady already (paint.ts, going and coming:
// "nothing changes with `t` or with the moment"), so there is no motion of theirs to still, and a row paints
// the same with the bit and without it. The sizes here are the test's own.
// SINCE Dec 5, 2026, 4:06 PM MT the lane's way A chevrons read the bit (chevron-step.test.ts): the last test
// here is restated and says so; every row of this file still paints the same with the bit and without.
import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldPainter } from '../../../src/contracts/world';
import { FLAG, edgeMarkerInsetsL } from '../../../src/scenes/level/kinds';
import { COMING_LOOK, GOING_LOOK, coming, going, hazard, warning } from '../../../src/world/marks/paint';
import { item, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

const paint = (by: WorldPainter, it: WorldItem, now: number): Part[] => {
  const rec = recorder(1 / 32, now);
  by(it, rec.sink);
  return rec.parts;
};

const ROWS: readonly (readonly [string, WorldPainter, WorldItem])[] = [
  ['the going\'s cue', going, item('ring', { look: GOING_LOOK, form: 'elite', x: 3, y: 4, size: 0.5, angle: 0.7 })],
  ['the going\'s cue of a named elite', going, item('ring', { look: GOING_LOOK, form: 'namedElite', x: 3, y: 4, size: 0.6, angle: -2.2 })],
  // The second place as the scene lists it: on the plan's border (the lead's ruling of Dec 9, 2026, 4:55 AM MT; kinds.ts, edgeMarkerInsetsL).
  ['the coming\'s cue, outside the view', coming, item('ring', { look: COMING_LOOK, form: 'elite', x: -2, y: 5, x2: edgeMarkerInsetsL().sides, y2: 5, size: 0.5, angle: 0 })],
  ['the coming\'s cue, inside the view', coming, item('ring', { look: COMING_LOOK, form: 'elite', x: 6, y: 5, x2: 6, y2: 5, size: 0.5, size2: 1.1, angle: 0.4 })],
  ['a lane\'s tell', hazard, { ...item('hazard', { look: 'capsule.Hit', form: 'tell', x: 1, y: 1, x2: 5, y2: 2, size: 0.8 }), mark: 'lane' } as WorldItem],
  ['a circle\'s strike', hazard, item('hazard', { look: 'circle.Hit', form: 'live', x: 1, y: 1, size: 1.5, t: 1 })],
  ['a warning', warning, item('warning', { look: 'circle', form: 'tell', x: 2, y: 2, size: 1.2 })],
];

describe('the bit `reduceMotion` on a row of the marks', () => {
  for (const [name, by, row] of ROWS) {
    it(`${name}: the same paint with the bit and without it, at every share of its time and at every moment`, () => {
      for (const t of [0, 0.2, 0.5, 1]) {
        for (const now of [0, 7, 120.5]) {
          const plain = paint(by, { ...row, t } as WorldItem, now);
          const still = paint(by, { ...row, t, flags: row.flags | FLAG.reduceMotion } as WorldItem, now);
          expect(plain.length).toBeGreaterThan(0);
          expect(still).toEqual(plain);
        }
      }
    });
  }

  it('the two gold cues are steady: the same paint at every share of their time and at every moment', () => {
    for (const [name, by, row] of ROWS.filter(([, by]) => by === going || by === coming)) {
      const first = paint(by, row, 0);
      for (const t of [0.2, 0.5, 1]) for (const now of [7, 120.5]) expect(paint(by, { ...row, t } as WorldItem, now), name).toEqual(first);
    }
  });

  // RESTATED Dec 5, 2026, 4:06 PM MT (before: "no file of the marks reads the bit"; it went red, as it should,
  // when the lane's chevrons learnt their reduced-motion step, chevron-step.test.ts, the lead's ruling of
  // 4:02 PM MT): the bit is named once (numbers.ts) and read in one place, where a lane's tell is asked
  // whether it wears way A's chevrons (paint.ts, wayAOf); no other file of the marks names it.
  // RESTATED Dec 6, 2026, 2:54 AM MT (before: "read by the lane's chevrons alone", the bit named twice in
  // paint.ts; it went red, as it should, when a cone's swept edge learnt the same step, sweep.test.ts, the
  // mapper's row O1474): read in two places of paint.ts, where a lane's tell is asked whether it wears way
  // A's chevrons (wayAOf) and where a cone's tell is asked whether it wears a swept edge (sweepOf).
  // RESTATED Dec 6, 2026, 4:42 AM MT (before: "and a cone's swept edge alone", the bit named three times in
  // paint.ts; it went red, as it should, when a lane's teeth learnt the same step, teeth.test.ts, the
  // mapper's row O1474): read in three places of paint.ts, the third where a lane's tell is asked whether
  // it wears teeth (teethOf).
  // RESTATED Dec 9, 2026, 9:11 AM MT (before: "and a lane's teeth alone", the bit named four times in
  // paint.ts; it went red, as it should, when the turning pair of a Flier's Dive learnt the same step,
  // dive.test.ts, the lead's order of 8:42 AM MT; the step itself is PICK 77, not yet ruled): read in four
  // places of paint.ts, the fourth where a round mark's tell is asked whether it wears the Dive's pair (diveOf).
  // RESTATED Dec 9, 2026, 2:37 PM MT (before: "and a Dive's turning pair alone", the bit named five times in
  // paint.ts; it went red, as it should, when the ticks of a Shockwave ring learnt the same step,
  // shock-ticks.test.ts, MARKS 194; the step itself is PICK 78, mine until ruled): read in five places of
  // paint.ts, the fifth where a ring's tell is asked whether it wears the ticks (ticksOf).
  // RESTATED Dec 9, 2026, 3:11 PM MT (before: "and a Shockwave ring's ticks alone", the bit named six times
  // in paint.ts; it went red, as it should, when the pale head of a Fissure learnt the same step,
  // fissure.test.ts, MARKS 196; the step itself is PICK 81, mine by Rule 24): read in six places of
  // paint.ts, the sixth where a lane's tell is asked whether it wears the Fissure's crack and head (fissureOf).
  // RESTATED Dec 9, 2026, 3:44 PM MT (before: "and a Fissure's pale head alone", the bit named seven times in
  // paint.ts; it went red, as it should, when the two seams of a Clamp box learnt the same step,
  // clamp.test.ts, MARKS 198; the step itself is PICK 83, mine by Rule 24): read in seven places of
  // paint.ts, the seventh where a lane's tell is asked whether it wears the Clamp's seams (clampOf).
  // RESTATED Dec 10, 2026, 12:46 AM MT (before: "and a Clamp's two seams alone", the bit named eight times in
  // paint.ts; it went red, as it should, when the one stripe of B5 The Toll Returns learnt the same step,
  // toll-signs.test.ts, MARKS 206; the step itself is PICK 88 (f), mine by Rule 24): read in eight places of
  // paint.ts, the eighth where a front's tell is asked whether it wears the Toll's two signs (tollOf).
  // RESTATED Dec 10, 2026, 3:02 AM MT (before: "and the one stripe of the Toll alone", the bit named in no
  // file but numbers.ts and paint.ts; it went red, as it should, when the Sand-Khan's entry trails learnt a
  // step of their own, fork-trail.test.ts, MARKS 209; the step itself is PICK 96, mine by Rule 24): read in
  // ONE place of fork-trail.ts too (named twice there: where it is brought in, where it is read), the first
  // painter of a file of its own that reads it.
  it('the bit is named once and read by the lane\'s chevrons, a cone\'s swept edge, a lane\'s teeth, a Dive\'s turning pair, a Shockwave ring\'s ticks, a Fissure\'s pale head, a Clamp\'s two seams, the one stripe of the Toll and the Sand-Khan\'s entry trails alone', () => {
    const dir = new URL('../../../src/world/marks/', import.meta.url);
    const files = readdirSync(dir).filter((f) => f.endsWith('.ts'));
    expect(files.length).toBeGreaterThan(3);
    const count = (text: string, word: string): number => text.split(word).length - 1;
    for (const f of files) {
      const text = readFileSync(new URL(f, dir), 'utf8');
      const named = count(text, 'REDUCE_MOTION_BIT');
      if (f === 'numbers.ts') expect(named, f).toBe(1);
      else if (f === 'paint.ts') expect(named, f).toBe(9);
      else if (f === 'fork-trail.ts') {
        expect(named, f).toBe(2);
        expect(text, f).not.toContain('reduceMotion');
      } else {
        expect(named, f).toBe(0);
        expect(text, f).not.toContain('reduceMotion');
      }
    }
  });
});
