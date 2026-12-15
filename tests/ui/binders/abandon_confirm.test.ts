// The Abandon prompt's binder: the gold the saved run keeps, on both roads, over the view behind.
// Every expectation is read from the data, from the fixture or from the layout as carried.
import '../fit/limit-files';
import { describe, expect, it } from 'vitest';
import { byKey, count, each, named } from '../../../src/ui/bind';
import { BINDERS, bound } from '../../../src/ui/bound';
import { BODY, TITLES, abandonMoment, bind, roadOf, screens, show, shownView } from '../../../src/ui/binders/abandon_confirm';
import type { AbandonRoad } from '../../../src/ui/binders/abandon_confirm';
import { freshRunUi } from '../../../src/ui/flow';
import { levels } from '../../../src/data/index';
import { words } from '../../../src/ui/words';
import { WINDOWS, boundBy, everyFile, fileOf, inWindow, momentsOf, said, wordFaults } from './screens3_helpers';
import * as reducer from '../../../src/ui/binders/abandon_confirm';
import { liveControls, pressFaults } from './screens3_helpers';
import type { Dead } from './screens3_helpers';
import { ruled } from './g3-rules';

const SCREEN = 'abandon_confirm';
const files = everyFile(SCREEN);
const ROADS: AbandonRoad[] = ['resume', 'ride'];
const CANCEL = 'menu.common.cancel';
const ACTION = 'menu.abandon.action';
const says = (elements: Parameters<typeof byKey>[0]): string[] => [...each(elements)].filter((el) => el.hidden !== true && (el.text_key !== undefined || el.name_id !== undefined || el.text !== undefined)).map(said);

describe('the binder of the Abandon prompt', () => {
  it('is found by its file; each road has its moment and its title, and every moment of the folder is a road\'s or the focus\'s', () => {
    for (const id of screens) expect(BINDERS[id]).toBe(bind);
    const ofRoads = ROADS.map(abandonMoment);
    expect(new Set(ofRoads).size).toBe(ROADS.length);
    for (const moment of momentsOf(SCREEN)) {
      const road = roadOf(fileOf(SCREEN, moment).elements);
      // A moment that is not a road's own (where the focus starts) is still a view of one road.
      for (const c of files.filter((f) => f.moment === moment)) {
        expect(roadOf(c.file.elements)).toBe(road);
        expect(byKey(c.file.elements, TITLES[road]).length).toBe(1);
        expect(byKey(c.file.elements, TITLES[ROADS.find((r) => r !== road)!]).length).toBe(0);
      }
    }
    for (const road of ROADS) expect(roadOf(fileOf(SCREEN, abandonMoment(road)).elements)).toBe(road);
  });

  it('says the gold the saved run keeps, in every file, and Save A says what the file as carried says', () => {
    for (const { file } of files) {
      const road = roadOf(file.elements);
      const view = shownView(road);
      const elements = boundBy(bind, SCREEN, file);
      const body = byKey(elements, BODY);
      expect(body.length).toBe(1);
      expect(said(body[0]!)).toBe(words(BODY, { amount: count(view.run.kept) }));
      // The lists composed these files for Save A: the binder's Save A changes no word of them.
      expect(says(elements)).toEqual(says(file.elements));
    }
  });

  it('another run keeps another sum, and the view behind shows that account: its wallet, its open level, its run', () => {
    for (const { file } of files) {
      const road = roadOf(file.elements);
      const a = shownView(road);
      const land = levels.find((l) => l.code !== a.run.land)!;
      const view = { ...a, wallet: a.wallet + a.run.kept, open: { land: land.code!, level: a.open.level + 1 }, run: { ...a.run, land: land.code!, kept: a.run.kept + a.wallet } };
      const elements = structuredClone(file.elements);
      show(elements, view);
      expect(said(byKey(elements, BODY)[0]!)).toBe(words(BODY, { amount: count(view.run.kept) }));
      expect(said(named(elements, 'wallet')!)).toBe(count(view.wallet));
      // ROW O4075: each loop runs over as many lines as the file as carried holds of that key, so a laying that
      // drops a key does not pass its loop on nothing.
      const lines = byKey(elements, 'menu.main.land_line');
      expect(lines.length).toBe(byKey(file.elements, 'menu.main.land_line').length);
      for (const el of lines) expect(said(el)).toBe(words('menu.main.land_line', { land: land.name, level: view.open.level }));
      const lands = byKey(elements, 'menu.resume.land');
      expect(lands.length).toBe(byKey(file.elements, 'menu.resume.land').length);
      for (const el of lands) expect(said(el)).toBe(words('menu.resume.land', { land: land.name }));
    }
  });

  it('lays the view the road hands it, on every file, and the fixture where the road hands none', () => {
    for (const { file } of files) {
      const road = roadOf(file.elements);
      const a = shownView(road);
      const land = levels.find((l) => l.code !== a.run.land)!;
      const view = { ...a, wallet: a.wallet + a.run.kept, open: { land: land.code!, level: a.open.level + 1 }, run: { ...a.run, land: land.code!, kept: a.run.kept + a.wallet } };
      const elements = structuredClone(file.elements);
      bind(elements, { screen: SCREEN, state: null, ui: freshRunUi(), file, view });
      const laid = structuredClone(file.elements);
      show(laid, view);
      const fixture = structuredClone(file.elements);
      show(fixture, a);
      // ROW O4075, THE PREMISE, like against like (both copies by `show` alone, no rule laid on either): the view
      // made here lays another copy than the fixture, so the two lines that set the binder's copies beside them
      // do not pass on one and the same copy.
      expect(laid).not.toEqual(fixture);
      expect(elements).toEqual(ruled(laid));
      expect(said(byKey(elements, BODY)[0]!)).toBe(words(BODY, { amount: count(view.run.kept) }));
      expect(said(named(elements, 'wallet')!)).toBe(count(view.wallet));
      expect(boundBy(bind, SCREEN, file)).toEqual(ruled(fixture));
    }
  });

  it('every word is a text key the data holds; it composes in the four windows with CANCEL and ABANDON as its controls', () => {
    for (const { file } of files) expect(wordFaults(boundBy(bind, SCREEN, file))).toEqual([]);
    for (const window of WINDOWS) {
      for (const moment of momentsOf(SCREEN)) {
        const made = inWindow(bind, SCREEN, moment, window);
        expect(made).not.toBeNull();
        expect(made!.items.length).toBeGreaterThan(0);
        for (const id of [CANCEL, ACTION]) expect(made!.controls.filter((k) => k.id === id).length).toBe(1);
      }
    }
  });

  it('leaves the file untouched, and a screen opened from outside as its file stands', () => {
    const file = fileOf(SCREEN, abandonMoment('resume'));
    const before = JSON.stringify(file);
    expect(bound(SCREEN, file, null, freshRunUi(), true)).not.toBe(file);
    expect(JSON.stringify(file)).toBe(before);
    expect(bound(SCREEN, file, null, freshRunUi(), false)).toBe(file);
  });
});

describe('the Abandon prompt\'s reducer', () => {
  const DEAD: Dead[] = [];

  it('takes every control a composed moment leaves live', () => {
    for (const moment of momentsOf(SCREEN)) {
      const view = shownView(roadOf(fileOf(SCREEN, moment).elements));
      const ids = liveControls(bind, SCREEN, moment);
      expect(ids.sort(), moment).toEqual([ACTION, CANCEL].sort());
      expect(pressFaults((id) => reducer.press(view, id) !== null, ids, DEAD), moment).toEqual([]);
    }
  });

  it('CANCEL returns with the run kept; ABANDON asks the save to end the run, then the Main Menu from Resume and the ride from Ride', () => {
    for (const road of ROADS) {
      const view = shownView(road);
      expect(reducer.press(view, CANCEL)).toEqual({ kind: 'back', view });
      const step = reducer.press(view, ACTION)!;
      expect(step).toEqual({ kind: 'deed', view, deed: { type: 'abandon', road }, then: { screen: road === 'ride' ? reducer.RIDE : reducer.MAIN_MENU } });
      expect(reducer.press(view, SCREEN)).toBeNull();
    }
    expect(reducer.RIDE).not.toBe(reducer.MAIN_MENU);
  });
});
