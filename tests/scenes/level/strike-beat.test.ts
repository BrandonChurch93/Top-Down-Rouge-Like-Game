// THE BEAT A MARK STRIKES ON, ON ITS ITEM, strikeBeat (the mapper's row O2229; the lead's word of Dec 9, 2026,
// 3:31 AM MT: "the scene hands a slabs beat"; the contract's builder's word at
// 8e47081d215cc9b95c3385c205e1af86dd51e500, read by git show: src/contracts/world.ts, WorldItem.strikeBeat,
// "kinds hazard and warning ...: the beat of its card's strike the mark strikes on, as the rules say it
// (src/sim/contract/types.ts, Hazard.strikeBeat) ... The hazard's own number, unchanged, on every picture that
// lists the mark, from its tell to its end, and on the line of the mark"; "Absent: a hazard that says none
// ... and every other item").
// The word of the rules and the word of the item are not under this branch yet, and no maker writes the
// number yet (STATED by the contract's builder): the test lays the one by a cast on the hazards of the
// scene's demo state and reads the other by its name. It is no ride. The beats are the test's own, counted
// from one as the word counts them; no number of the game.
import { describe, expect, it } from 'vitest';
import type { Hazard } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

const said = (it: DrawItem): number | undefined => (it as unknown as { strikeBeat?: number }).strikeBeat;
const give = (h: Hazard, beat: number): void => { (h as unknown as { strikeBeat?: number }).strikeBeat = beat; };
const take = (h: Hazard): void => { delete (h as unknown as { strikeBeat?: number }).strikeBeat; };
/** The beat the test gives the hazard at `k` of the state's list: the first and the second by turns. */
const beatAt = (k: number): number => 1 + (k % 2);
/** The items of a mark: the kinds the word names, by the hazard's number. */
const marksOf = (list: readonly DrawItem[], h: Hazard): DrawItem[] => list.filter((it) => (it.kind === 'hazard' || it.kind === 'warning') && it.id === h.id);

describe('the beat a mark strikes on, on its item (row O2229)', () => {
  it('every listing of a mark says its hazard\'s number unchanged, the mark, its line and its edges, in the tell and live; a shot and every other item say none', () => {
    for (const name of PHASE_1_WINDOWS) {
      const state = demoScene(aspectOf(name)).state;
      const model = new SceneModel();
      state.hazards.forEach((h, k) => give(h, beatAt(k)));
      model.tick(state, []);
      for (const alpha of [0, 0.5]) {
        const list = copy(model.list(state, alpha));
        const mine = new Set<DrawItem>();
        const phases = new Set<string>();
        let lines = 0;
        let warnings = 0;
        state.hazards.forEach((h, k) => {
          const shot = list.some((it) => it.kind === 'shot' && it.id === h.id);
          const marks = marksOf(list, h);
          if (shot) return;
          expect(marks.length, `${name}: hazard ${h.id} is listed`).toBeGreaterThan(0);
          for (const it of marks) {
            expect(said(it), `${name}: hazard ${h.id}, ${it.kind}${it.line === true ? ', its line' : ''}`).toBe(beatAt(k));
            mine.add(it);
            phases.add(h.phase);
            if (it.line === true) lines++;
            if (it.kind === 'warning') warnings++;
          }
        });
        // The demo state holds what the sentence names: marks in the tell and live, lines of marks, notices, a shot.
        expect([...phases].sort()).toEqual(['live', 'tell']);
        expect(lines).toBeGreaterThan(0);
        expect(warnings).toBeGreaterThan(0);
        expect(list.some((it) => it.kind === 'shot')).toBe(true);
        for (const it of list) if (!mine.has(it)) expect(said(it), `${name}: ${it.kind} ${it.look} ${it.id}`).toBeUndefined();
      }
    }
  });

  it('a hazard that says none has no number on its item, and none is left on an item from the picture before', () => {
    const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
    const model = new SceneModel();
    state.hazards.forEach((h, k) => give(h, beatAt(k)));
    model.tick(state, []);
    expect(copy(model.list(state, 0)).some((it) => said(it) !== undefined)).toBe(true);
    // Every second hazard says none now: its items say none, the others' theirs.
    state.hazards.forEach((h, k) => { if (k % 2 === 0) take(h); });
    state.clock.tick++;
    model.tick(state, []);
    const half = copy(model.list(state, 0));
    let none = 0;
    let some = 0;
    state.hazards.forEach((h, k) => {
      for (const it of marksOf(half, h)) {
        if (k % 2 === 0) { expect(said(it), `hazard ${h.id}`).toBeUndefined(); none++; } else { expect(said(it), `hazard ${h.id}`).toBe(beatAt(k)); some++; }
      }
    });
    expect(none).toBeGreaterThan(0);
    expect(some).toBeGreaterThan(0);
    // None says one: no item of the picture says a number.
    state.hazards.forEach(take);
    state.clock.tick++;
    model.tick(state, []);
    for (const it of copy(model.list(state, 0))) expect(said(it), `${it.kind} ${it.look} ${it.id}`).toBeUndefined();
  });
});
