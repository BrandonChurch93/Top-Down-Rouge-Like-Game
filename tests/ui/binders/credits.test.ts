// The Credits' binder: a painted well while there are no names, the moment of each road to the screen,
// and the run's own HUD under the viewing from a paused run. Every expectation is read from the data, from
// the state or from the layout as carried.
import '../fit/limit-files';
import { describe, expect, it } from 'vitest';
import { ROADS } from '../../../src/app/roads';
import { emptyKept } from '../../../src/ui/binders/g2/account';
import { clockText, count, each, kids, named } from '../../../src/ui/bind';
import { BINDERS, bound } from '../../../src/ui/bound';
import { WELL, bind, creditsMoment, screens, show, shownView } from '../../../src/ui/binders/credits';
import { freshRunUi } from '../../../src/ui/flow';
import { composedPicture } from '../../../src/ui/item-art';
import { words } from '../../../src/ui/words';
import { runState } from './boss_helpers';
import { WINDOWS, boundBy, everyFile, fileOf, inWindow, keysOf, momentsOf, said, wordFaults } from './screens3_helpers';
import * as reducer from '../../../src/ui/binders/credits';
import { liveControls, pressFaults } from './screens3_helpers';
import type { Dead } from './screens3_helpers';

const SCREEN = 'credits';
const files = everyFile(SCREEN);
const TO_MAP = 'menu.credits.to_map';

describe('the binder of the Credits', () => {
  it('uses the title art inside the blank well without adding names or controls', () => {
    for (const id of screens) expect(BINDERS[id]).toBe(bind);
    expect(shownView().names).toEqual([]);
    for (const { file } of files) {
      const elements = boundBy(bind, SCREEN, file);
      const well = named(elements, WELL)!;
      expect(kids(well).map(el => el.part)).toEqual(['art.title.lettering.computer', 'art.title.rider']);
      for (const el of kids(well)) {
        const [x, y, width, height] = el.box!;
        expect(x!).toBeGreaterThanOrEqual(0);
        expect(y!).toBeGreaterThanOrEqual(0);
        expect(x! + width!).toBeLessThanOrEqual(well.box![2]!);
        expect(y! + height!).toBeLessThanOrEqual(well.box![3]!);
        expect(el.text ?? el.text_key ?? el.control).toBeUndefined();
      }
      well.children = [];
      expect(elements).toEqual(file.elements);
      expect(said([...each(elements)].find((el) => el.text_key === 'menu.credits.title')!)).toBe(words('menu.credits.title'));
    }
  });

  it('a name with no composed row to stand on is refused, not laid out by guess', () => {
    const file = fileOf(SCREEN, 'first_viewing');
    expect(() => show(structuredClone(file.elements), { names: [words('menu.app.name')] })).toThrow();
  });

  it('each road has its moment, and every moment of the folder is a road\'s: WORLD MAP shows only in the finale', () => {
    const roads = [true, false].flatMap((finale) => [true, false].flatMap((paused) => [true, false].map((endingSeen) => ({ finale, paused, endingSeen }))));
    expect([...new Set(roads.map(creditsMoment))].sort()).toEqual(momentsOf(SCREEN).sort());
    for (const road of roads) {
      const moment = creditsMoment(road);
      for (const c of files.filter((f) => f.moment === moment)) {
        expect(keysOf(c.file.elements).has(TO_MAP)).toBe(road.finale);
        // Over a paused run the ground is the run: its HUD is in the file. No other ground has one.
        expect(keysOf(c.file.elements).has('run.hud.clock')).toBe(!road.finale && road.paused);
      }
    }
  });

  it('over a paused run the HUD under the dim is the run\'s own', () => {
    const state = runState();
    const paused = files.filter((c) => c.moment === creditsMoment({ finale: false, paused: true, endingSeen: false }));
    expect(paused.length).toBeGreaterThan(0);
    for (const { file } of paused) {
      const elements = boundBy(bind, SCREEN, file, state);
      const line = (key: string): string => said([...each(elements)].find((el) => el.text_key === key)!);
      expect(line('run.hud.clock')).toBe(words('run.hud.clock', { clock: clockText(state.clock.wave) }));
      expect(line('run.hud.gold')).toBe(words('run.hud.gold', { gold: count(state.gold.collected) }));
      expect(line('run.hud.kills')).toBe(words('run.hud.kills', { kills: count(state.stats.kills) }));
      expect(line('run.hud.level')).toBe(words('run.hud.level', { run_level: state.xp.level }));
      expect(named(elements, 'health bar fill')!.amount).toBe(state.rider.hp / state.rider.maxHp);
      expect(kids(named(elements, WELL)!).map(el => el.text_key)).toEqual(['menu.ending.title']);
      expect(named(elements, 'preview rider, mount and weapon')!.picture).toBe(composedPicture(state.meta.start.loadout.mount));
    }
  });

  it('carries the winning bow and equipped cloth onto the awarded Gryphon only in the finale', () => {
    const state = runState();
    state.meta.start.loadout.starter = 'longbow';
    state.stats.lordKilled = { card: 'The Dawn Archon', mount: 'mount_gryphon', opensLand: null };
    expect(state.meta.start.loadout.mount).not.toBe(state.stats.lordKilled.mount);
    const cloth = 'horse_cloth_midnight_chevrons';
    const account = { ...emptyKept(), look: { 'Horse Cloth': cloth } };
    const file = fileOf(SCREEN, 'first_viewing');
    const where = { family: file.shape, moments: [], paused: false, bindings: {} };
    const view = ROADS[SCREEN]!.view(account, { finale: true }, where);
    const elements = structuredClone(file.elements);
    bind(elements, { screen: SCREEN, state, file, ui: freshRunUi(), view });
    expect(kids(named(elements, WELL)!).map(el => el.text_key)).toEqual(['menu.ending.title']);
    expect(named(elements, 'preview rider, mount and weapon')).toMatchObject({
      picture: composedPicture('mount_gryphon'), starter: 'longbow', wears: cloth,
    });
    expect(ROADS[SCREEN]!.view(account, undefined, where)).not.toHaveProperty('cloth');
    expect([...each(elements)].some(el => el.part?.startsWith('art.title.'))).toBe(false);
  });

  it('keeps the Gryphon after reopening View Victory, even once the mount reveal is spent', () => {
    const cloth = 'horse_cloth_midnight_chevrons';
    const account = {
      ...emptyKept(), look: { 'Horse Cloth': cloth },
      loadout: { mount: 'mount_ninth', starter: 'longbow' },
      pending: [{ run_id: 'dawn', mount: '', land: '', ending: true }],
      receipts: {
        dawn: { level: 'LA8.10', mount_awarded_id: 'mount_gryphon' },
        replay: { level: 'LA1.1', mount_awarded_id: '' },
      },
    };
    const file = fileOf(SCREEN, 'first_viewing');
    const where = { family: file.shape, moments: [], paused: false, bindings: {} };
    const view = ROADS[SCREEN]!.view(account, { finale: true }, where);
    const elements = structuredClone(file.elements);
    bind(elements, { screen: SCREEN, state: null, file, ui: freshRunUi(), view });
    expect(named(elements, 'preview rider, mount and weapon')).toMatchObject({
      picture: composedPicture('mount_gryphon'), starter: 'longbow', wears: cloth,
    });
    expect(ROADS[SCREEN]!.view(account, undefined, where)).not.toHaveProperty('reward');
  });

  it('every word is a text key the data holds; and it composes in the four windows, WORLD MAP a control of the finale alone', () => {
    for (const { file } of files) expect(wordFaults(boundBy(bind, SCREEN, file))).toEqual([]);
    const state = runState();
    for (const window of WINDOWS) {
      for (const moment of momentsOf(SCREEN)) {
        const made = inWindow(bind, SCREEN, moment, window, moment === 'from_settings_paused' ? state : null);
        expect(made).not.toBeNull();
        expect(made!.items.length).toBeGreaterThan(0);
        expect(made!.controls.some((k) => k.id === TO_MAP)).toBe(moment === 'first_viewing');
      }
    }
  });

  it('leaves the file untouched, and a screen opened from outside as its file stands', () => {
    const file = fileOf(SCREEN, 'from_settings');
    const before = JSON.stringify(file);
    expect(bound(SCREEN, file, null, freshRunUi(), true)).not.toBe(file);
    expect(JSON.stringify(file)).toBe(before);
    expect(bound(SCREEN, file, null, freshRunUi(), false)).toBe(file);
  });
});

describe('the Credits\' reducer', () => {
  const DEAD: Dead[] = [];

  it('takes every control a composed moment leaves live: WORLD MAP in the finale, and Back alone (the road\'s) on a later viewing', () => {
    for (const moment of momentsOf(SCREEN)) {
      const ids = liveControls(bind, SCREEN, moment);
      expect(ids, moment).toEqual(moment === creditsMoment({ finale: true, paused: false, endingSeen: false }) ? [reducer.TO_MAP] : []);
      expect(pressFaults((id) => reducer.press(shownView(), id) !== null, ids, DEAD), moment).toEqual([]);
    }
  });

  it('WORLD MAP tells the account the ending was seen and goes to the World Map with no way back', () => {
    const view = shownView();
    expect(reducer.press(view, reducer.TO_MAP)).toEqual({ kind: 'deed', view, deed: { type: 'ending_seen' }, then: { screen: reducer.WORLD_MAP } });
    expect(reducer.press(view, SCREEN)).toBeNull();
  });
});
