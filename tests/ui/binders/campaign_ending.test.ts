// The ending's binder: the title, CONTINUE and no prose. Every expectation is read from the data or from the
// layout as carried.
import '../fit/limit-files';
import { describe, expect, it } from 'vitest';
import { byKey } from '../../../src/ui/bind';
import { BINDERS, bound } from '../../../src/ui/bound';
import { CONTINUE, MOMENT, TITLE, bind, screens } from '../../../src/ui/binders/campaign_ending';
import { freshRunUi } from '../../../src/ui/flow';
import { words } from '../../../src/ui/words';
import { FAMILIES, TEXT_SIZES, WINDOWS, boundBy, everyFile, fileOf, inWindow, keysOf, momentsOf, ownMoments, said, wordFaults } from './screens3_helpers';
import * as reducer from '../../../src/ui/binders/campaign_ending';
import { liveControls, pressFaults } from './screens3_helpers';
import type { Dead } from './screens3_helpers';
import { creditsMoment } from '../../../src/ui/binders/credits';

const SCREEN = 'campaign_ending';
const files = everyFile(SCREEN);
/** The keys a file may hold beside the title and the button: the words of the key legend. */
const LEGEND = 'menu.common.back';

describe('the binder of the campaign\'s ending', () => {
  it('is found by its file; the folder holds its one moment in every family and text size', () => {
    for (const id of screens) expect(BINDERS[id]).toBe(bind);
    // The moments the data's builder lays beside it for a device are not counted: each is this one moment again, with that device's caps.
    expect(ownMoments(SCREEN)).toEqual([MOMENT]);
    expect(files.filter((of) => of.moment === MOMENT).length).toBe(FAMILIES.length * TEXT_SIZES.length);
  });

  it('says the title once and CONTINUE, and no prose: no other key stands in any file, and the binder changes nothing', () => {
    for (const { file } of files) {
      const elements = boundBy(bind, SCREEN, file);
      expect(elements).toEqual(file.elements);
      expect(byKey(elements, TITLE).length).toBe(1);
      expect(said(byKey(elements, TITLE)[0]!)).toBe(words(TITLE));
      expect([...keysOf(elements)].filter((k) => k !== TITLE && k !== CONTINUE && k !== LEGEND)).toEqual([]);
      expect(wordFaults(elements)).toEqual([]);
    }
  });

  it('composes in the four windows with CONTINUE as its one control', () => {
    for (const window of WINDOWS) {
      const made = inWindow(bind, SCREEN, MOMENT, window);
      expect(made).not.toBeNull();
      expect(made!.items.length).toBeGreaterThan(0);
      expect(made!.controls.map((k) => k.id)).toEqual([CONTINUE]);
    }
  });

  it('leaves the file untouched, and a screen opened from outside as its file stands', () => {
    const file = fileOf(SCREEN, MOMENT);
    const before = JSON.stringify(file);
    expect(bound(SCREEN, file, null, freshRunUi(), true)).not.toBe(file);
    expect(JSON.stringify(file)).toBe(before);
    expect(bound(SCREEN, file, null, freshRunUi(), false)).toBe(file);
  });
});

describe('the ending\'s reducer', () => {
  const DEAD: Dead[] = [];
  const view: reducer.EndingView = {};

  it('takes the one control the ending leaves live: CONTINUE opens the Credits\' first viewing', () => {
    for (const moment of momentsOf(SCREEN)) {
      const ids = liveControls(bind, SCREEN, moment);
      expect(ids, moment).toEqual([CONTINUE]);
      expect(pressFaults((id) => reducer.press(view, id) !== null, ids, DEAD), moment).toEqual([]);
    }
    const step = reducer.press(view, CONTINUE)!;
    expect(step.kind).toBe('open');
    if (step.kind !== 'open') return;
    expect(step.screen).toBe(reducer.CREDITS);
    expect(BINDERS[step.screen]).toBeDefined();
    expect(momentsOf(step.screen)).toContain(creditsMoment(step.with as Parameters<typeof creditsMoment>[0]));
    expect((step.with as { finale: boolean }).finale).toBe(true);
    expect(reducer.press(view, SCREEN)).toBeNull();
  });
});
