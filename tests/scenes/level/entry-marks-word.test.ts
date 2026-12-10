// The entry marks of a call read from the contract's own word (T49: src/sim/contract/types.ts,
// BossFight.entryMarks, read with entryMarksOf of state.ts), not from the boss module's bag (the lead's yes of
// Dec 5, 2026, 11:11 AM MT, on the scene's need). Where a fight carries the word the scene lists its points
// and its ticks and reads no bag for the marks; where it carries none the reading of the bag stands (no boss
// module of main writes the word yet: STATED, so this is laid by hand on the scene's demo state; it is no
// ride). The lengths are the test's own (the scene's longest mark lived), no number of the game.
import { describe, expect, it } from 'vitest';
import { entryMarksOf, ticksOf } from '../../../src/sim/contract/index';
import { PHASE_1_BODIES, demoScene } from '../../../src/scenes/level/dev/demo-state';
import { ENTRY_MARK_LOOK, riderRadius } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { LIFE_S } from '../../../src/scenes/level/standin-style';
import { PHASE_1_WINDOWS, aspectOf } from './run';

/** A made-up call walked tick by tick in four windows: the machine's time for it under a loaded whole run (the lead's rule of Dec 4, 2026, 1:22 AM MT). No number of the game. */
const HEAVY_TEST_MS = 60_000;

const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);

describe('the entry marks of a call, read from the contract\'s word', () => {
  it('lists the word\'s points with the word\'s ticks, in the tell and in the strike, and none once the word is gone; the bag is not read beside it', () => {
    for (const name of PHASE_1_WINDOWS) {
      const dev = demoScene(aspectOf(name));
      const model = new SceneModel();
      const state = dev.state;
      const fight = state.boss!;
      const ring = fight.ring!;
      const span = ticksOf(LIFE_S.number);
      const from = state.clock.tick;
      const liveAt = from + span;
      const endAt = liveAt + span;
      const n = PHASE_1_BODIES.length;
      const marks = Array.from({ length: n }, (_, k) => ({ x: ring.x + Math.cos((k * 2 * Math.PI) / n) * ring.r, y: ring.y + Math.sin((k * 2 * Math.PI) / n) * ring.r }));
      // A bag of other points beside the word, as a module that writes both would keep it: never listed.
      const other = marks.map((m) => ({ x: ring.x + (ring.x - m.x) / 2, y: ring.y + (ring.y - m.y) / 2 }));
      fight.own = { ...fight.own, attack: 'warcry', hazard: -1, marks: other };
      fight.entryMarks = { marks, from, liveAt, endAt };
      expect(entryMarksOf(fight)).toBe(fight.entryMarks);
      let seen = 0;
      for (let tick = from; tick < endAt; tick++) {
        state.clock.tick = tick;
        model.tick(state, []);
        for (const alpha of [0, 0.5]) {
          const entries = model.list(state, alpha).filter((it) => it.kind === 'warning' && it.look === ENTRY_MARK_LOOK);
          expect(entries.length, `${name}, tick ${tick}, alpha ${alpha}: one mark a point`).toBe(n);
          const tell = tick < liveAt;
          entries.forEach((it, k) => {
            expect(it.id).toBe(k);
            expect(it.x).toBe(marks[k]!.x);
            expect(it.y).toBe(marks[k]!.y);
            expect(it.size).toBe(riderRadius());
            expect(it.form).toBe(tell ? 'tell' : 'live');
            expect(it.t).toBe(tell ? clamp01((tick + alpha - from) / (liveAt - from)) : 1);
            expect(it.liveAt).toBe(liveAt);
            expect(it.endAt).toBe(endAt);
            expect(it.x2).toBe(ring.x);
            expect(it.y2).toBe(ring.y);
            expect(it.size2).toBe(ring.r);
            seen++;
          });
        }
      }
      expect(seen).toBe((endAt - from) * 2 * n);
      // The word taken off (the module deletes the key once the marks are over) and the bag emptied: no mark.
      delete fight.entryMarks;
      fight.own = { ...fight.own, attack: '', marks: [] };
      state.clock.tick = endAt;
      model.tick(state, []);
      expect(model.list(state, 0).filter((it) => it.kind === 'warning' && it.look === ENTRY_MARK_LOOK).length).toBe(0);
    }
  }, HEAVY_TEST_MS);
});
