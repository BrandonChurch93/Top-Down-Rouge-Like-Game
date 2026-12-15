// The notices' binder: which notice a trouble shows on which view, what it says and offers, and the menu's
// own values under the one on the Main Menu. Every expectation is read from the data, the fixture or the layout as carried.
import '../fit/limit-files';
import { describe, expect, it } from 'vitest';
import { byKey, count, named } from '../../../src/ui/bind';
import { BINDERS, bound } from '../../../src/ui/bound';
import { GROUNDS, OFFERS, SAYS, TROUBLES, bind, noticeMoment, screens, show, shownView } from '../../../src/ui/binders/save_notices';
import { freshRunUi } from '../../../src/ui/flow';
import { levels } from '../../../src/data/index';
import { words } from '../../../src/ui/words';
import { WINDOWS, boundBy, everyFile, fileOf, inWindow, keysOf, momentsOf, said, wordFaults } from './screens3_helpers';
import * as reducer from '../../../src/ui/binders/save_notices';
import { liveControls, pressFaults } from './screens3_helpers';
import type { Dead } from './screens3_helpers';

const SCREEN = 'save_notices';
const files = everyFile(SCREEN);
const pairs = TROUBLES.flatMap((trouble) => GROUNDS.map((ground) => ({ trouble, ground, moment: noticeMoment(trouble, ground) })));
const held = pairs.filter((p): p is typeof p & { moment: string } => p.moment !== null);

describe('the binder of the storage and tab notices', () => {
  it('is found by its file; every moment of the folder is a trouble\'s on a view, and every trouble has a moment', () => {
    for (const id of screens) expect(BINDERS[id]).toBe(bind);
    expect([...new Set(held.map((p) => p.moment))].sort()).toEqual(momentsOf(SCREEN).sort());
    for (const trouble of TROUBLES) expect(held.some((p) => p.trouble === trouble)).toBe(true);
  });

  it('each moment\'s files say the trouble\'s own line and offer its own ways on, and no other trouble\'s line', () => {
    const lines = new Set(Object.values(SAYS).filter((k): k is string => k !== null));
    for (const { trouble, moment } of held) {
      const mine = files.filter((f) => f.moment === moment);
      expect(mine.length).toBeGreaterThan(0);
      for (const { file } of mine) {
        const elements = boundBy(bind, SCREEN, file);
        const keys = keysOf(elements);
        const says = SAYS[trouble];
        if (says !== null) { expect(keys.has(says)).toBe(true); expect(said(byKey(elements, says)[0]!)).toBe(words(says)); }
        for (const other of lines) if (other !== says) expect(keys.has(other)).toBe(false);
        for (const offer of OFFERS[trouble]) expect(byKey(elements, offer).length).toBe(1);
      }
    }
  });

  it('Save A under the notices says what the files as carried say; another account shows on the menu behind', () => {
    const a = shownView();
    const land = levels.find((l) => l.code !== a.open.land)!;
    const other = { ...a, wallet: a.wallet + a.open.level, open: { land: land.code!, level: a.open.level + 1 } };
    for (const { file } of files) {
      expect(boundBy(bind, SCREEN, file).map(said)).toEqual(file.elements.map(said));
      const elements = structuredClone(file.elements);
      show(elements, other);
      const wallet = named(elements, 'wallet');
      if (wallet !== null) expect(said(wallet)).toBe(count(other.wallet));
      for (const el of byKey(elements, 'menu.main.land_line')) expect(said(el)).toBe(words('menu.main.land_line', { land: land.name, level: other.open.level }));
    }
    // The notice on the Main Menu is the one with a wallet to show.
    const onMain = files.filter((f) => f.moment === noticeMoment('other_tab', 'main'));
    expect(onMain.length).toBeGreaterThan(0);
    for (const { file } of onMain) expect(named(file.elements, 'wallet')).not.toBeNull();
  });
  it('the binder lays the view it is handed (the keeper\'s row O2687): the purse behind a notice is the view\'s, not Save A\'s', () => {
    const a = shownView();
    const view = { ...a, wallet: a.wallet + a.open.level };
    let purses = 0;
    for (const { moment, family, size, file } of files) {
      const elements = structuredClone(file.elements);
      bind(elements, { screen: SCREEN, state: null, ui: freshRunUi(), file, view });
      const wallet = named(elements, 'wallet');
      if (wallet === null) continue;
      purses += 1;
      expect(said(wallet), `${moment} ${family}${size}`).toBe(count(view.wallet));
    }
    expect(purses).toBeGreaterThan(0);
  });

  it('every word is a text key the data holds; it composes in the four windows, the large buttons of a save that cannot be read as controls', () => {
    for (const { file } of files) expect(wordFaults(boundBy(bind, SCREEN, file))).toEqual([]);
    for (const window of WINDOWS) {
      for (const { trouble, moment } of held) {
        const made = inWindow(bind, SCREEN, moment, window);
        expect(made).not.toBeNull();
        expect(made!.items.length).toBeGreaterThan(0);
        if (trouble === 'newer' || trouble === 'damaged') for (const id of OFFERS[trouble]) expect(made!.controls.filter((k) => k.id === id).length).toBe(1);
      }
    }
  });

  it('leaves the file untouched, and a screen opened from outside as its file stands', () => {
    const file = fileOf(SCREEN, noticeMoment('other_tab', 'main')!);
    const before = JSON.stringify(file);
    expect(bound(SCREEN, file, null, freshRunUi(), true)).not.toBe(file);
    expect(JSON.stringify(file)).toBe(before);
    expect(bound(SCREEN, file, null, freshRunUi(), false)).toBe(file);
  });
});

describe('the notices\' reducer', () => {
  const offered = new Set(TROUBLES.flatMap((t) => OFFERS[t]));
  const DEAD: Dead[] = [
    { is: (id) => !offered.has(id), why: 'a control of the view under the notice (Title, Main Menu, Settings): that view\'s own reducer takes it, the notice none' },
  ];

  it('takes every offer a composed moment leaves live; what else is live is the view\'s under it', () => {
    for (const { trouble, ground, moment } of held) {
      const ids = liveControls(bind, SCREEN, moment);
      const at = `${trouble} on ${ground}`;
      for (const offer of OFFERS[trouble]) expect(ids, at).toContain(offer);
      for (const id of ids) if (offered.has(id)) expect(OFFERS[trouble], `${at}: ${id}`).toContain(id);
      expect(pressFaults((id) => reducer.press({ trouble, ground }, id) !== null, ids, DEAD), at).toEqual([]);
    }
  });

  it('each offer is a deed of the save or a screen that has a binder; an offer of another trouble is none of this one\'s', () => {
    // ROW O4174 (the keeper's; sweep sheet 047, a wanting guard): the loops below walk the offers of every trouble
    // as one set; were that set empty they would walk nothing and this case would ask nothing.
    expect(offered.size, 'the troubles offer something').toBeGreaterThan(0);
    for (const trouble of TROUBLES) {
      for (const ground of GROUNDS) {
        for (const offer of offered) {
          const step = reducer.press({ trouble, ground }, offer);
          if (!OFFERS[trouble].includes(offer)) { expect(step, `${trouble}: ${offer}`).toBeNull(); continue; }
          expect(step, `${trouble}: ${offer}`).not.toBeNull();
          if (step!.kind === 'open') expect(BINDERS[step!.screen], offer).toBeDefined();
          else expect(step!.kind, offer).toBe('deed');
        }
      }
    }
  });
});
