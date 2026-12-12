// Delete Save's binder: the two steps and their moments. The prompts' words are fixed, so the binder lays no
// value. Every expectation is read from the data or from the layout as carried.
import '../fit/limit-files';
import { describe, expect, it } from 'vitest';
import { byKey } from '../../../src/ui/bind';
import { BINDERS, bound } from '../../../src/ui/bound';
import { GO_ON, STEPS, TITLES, bind, deleteMoment, screens, stepAfter, stepBefore } from '../../../src/ui/binders/delete_save';
import { freshRunUi } from '../../../src/ui/flow';
import { WINDOWS, boundBy, everyFile, fileOf, inWindow, momentsOf, ownMomentOf, ownMoments, wordFaults } from './screens3_helpers';
import * as reducer from '../../../src/ui/binders/delete_save';
import { liveControls, pressFaults } from './screens3_helpers';
import type { Dead } from './screens3_helpers';
import { ruled } from './g3-rules';

const SCREEN = 'delete_save';
const files = everyFile(SCREEN);
const CANCEL = 'menu.common.cancel';
/** The moment a moment of a device stands for (the data's builder's `<moment>_keys_not_approved`, `<moment>_pad_not_approved`); itself where it is no device's. */
const own = ownMomentOf(SCREEN);

describe('the binder of Delete Save', () => {
  it('is found by its file; each step has its moment, and the folder holds no other', () => {
    for (const id of screens) expect(BINDERS[id]).toBe(bind);
    expect(STEPS.map(deleteMoment).sort()).toEqual(ownMoments(SCREEN).sort());
  });

  it('the steps follow one another: on from the first to the second, back from the second to the first, and out at both ends', () => {
    const [first, last] = [STEPS[0], STEPS[STEPS.length - 1]!];
    expect(stepBefore(first)).toBeNull();
    expect(stepAfter(last)).toBeNull();
    STEPS.slice(0, -1).forEach((step, i) => { expect(stepAfter(step)).toBe(STEPS[i + 1]); expect(stepBefore(STEPS[i + 1]!)).toBe(step); });
  });

  it('each step\'s files hold its title, CANCEL and its own button to go on, and no other step\'s; the binder changes nothing', () => {
    for (const step of STEPS) {
      const mine = files.filter((f) => f.moment === deleteMoment(step));
      expect(mine.length).toBeGreaterThan(0);
      for (const { file } of mine) {
        const elements = boundBy(bind, SCREEN, file);
        expect(elements).toEqual(ruled(file.elements));
        expect(byKey(elements, TITLES[step]).length).toBe(1);
        expect(byKey(elements, GO_ON[step]).length).toBe(1);
        expect(byKey(elements, CANCEL).length).toBe(1);
        for (const other of STEPS.filter((s) => s !== step)) expect(byKey(elements, TITLES[other]).length).toBe(0);
      }
    }
  });

  it('every word is a text key the data holds; it composes in the four windows with CANCEL and the step\'s button as controls', () => {
    for (const { file } of files) expect(wordFaults(boundBy(bind, SCREEN, file))).toEqual([]);
    for (const window of WINDOWS) {
      for (const step of STEPS) {
        const made = inWindow(bind, SCREEN, deleteMoment(step), window);
        expect(made).not.toBeNull();
        for (const id of [CANCEL, GO_ON[step]]) expect(made!.controls.filter((k) => k.id === id).length).toBe(1);
      }
    }
  });

  it('leaves the file untouched, and a screen opened from outside as its file stands', () => {
    const file = fileOf(SCREEN, deleteMoment(STEPS[0]));
    const before = JSON.stringify(file);
    expect(bound(SCREEN, file, null, freshRunUi(), true)).not.toBe(file);
    expect(JSON.stringify(file)).toBe(before);
    expect(bound(SCREEN, file, null, freshRunUi(), false)).toBe(file);
  });
});

describe('Delete Save\'s reducer', () => {
  const DEAD: Dead[] = [];

  it('takes every control a composed moment leaves live', () => {
    for (const moment of momentsOf(SCREEN)) {
      const step = STEPS.find((s) => deleteMoment(s) === own(moment))!;
      const ids = liveControls(bind, SCREEN, moment);
      expect(ids.sort(), moment).toEqual([CANCEL, GO_ON[step]].sort());
      expect(pressFaults((id) => reducer.press({ step }, id) !== null, ids, DEAD), moment).toEqual([]);
    }
  });

  it('goes on step by step to the deed, and CANCEL goes back step by step to the opener', () => {
    for (const step of STEPS) {
      const [after, before] = [stepAfter(step), stepBefore(step)];
      const on = reducer.press({ step }, GO_ON[step])!;
      if (after === null) expect(on).toEqual({ kind: 'deed', view: { step }, deed: { type: 'delete_all' }, then: { screen: reducer.TITLE } });
      else expect(on).toEqual({ kind: 'stay', view: { step: after } });
      const off = reducer.press({ step }, CANCEL)!;
      if (before === null) expect(off).toEqual({ kind: 'back', view: { step } });
      else expect(off).toEqual({ kind: 'stay', view: { step: before } });
      for (const other of STEPS) if (GO_ON[other] !== GO_ON[step]) expect(reducer.press({ step }, GO_ON[other])).toBeNull();
    }
  });
});
