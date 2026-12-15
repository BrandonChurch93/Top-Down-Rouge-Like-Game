// The binder of the found-weapon banner: the weapon the level lends, by name and by picture, for the seconds
// of its setting, over the run's own HUD. Every expectation is read from the data, the state or the file.
import '../fit/limit-files';
import { describe, expect, it } from 'vitest';
import { settingNumber, weapons } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/index';
import { byKey, count, named } from '../../../src/ui/bind';
import { FADES, KEY, MOMENT, STAYS, bind, foundOf, momentOf, screens, shareAt } from '../../../src/ui/binders/found_banner';
import { BINDERS } from '../../../src/ui/bound';
import { nameOf, words } from '../../../src/ui/words';
import { atTick, fallen, fallingModules, rideOn, uiWith } from './run_screens_helpers';
import { WINDOWS, boundBy, everyFile, inWindow, momentsOf, said, showing, wordFaults } from './screens3_helpers';

const SCREEN = screens[0];
const files = everyFile(SCREEN);
const BANNER = 'found weapon banner';
/** Two weapons of the data that the first ride does not start with. */
const [LOAN, OTHER] = Object.keys(weapons).reverse();
const lent = rideOn({ loan: LOAN! }).state;
const plain = rideOn().state;
const stays = ticksOf(settingNumber(STAYS));
const fades = ticksOf(settingNumber(FADES));

describe('the binder of the found-weapon banner', () => {
  it('is found by its file; the folder holds its one moment', () => {
    for (const id of screens) expect(BINDERS[id]).toBe(bind);
    expect(momentsOf(SCREEN)).toEqual([MOMENT]);
    expect(files.length).toBeGreaterThan(0);
  });

  it('shows from the level\'s start for found_weapon_banner_s on a level that lends a weapon, over the plain HUD alone', () => {
    expect(foundOf(lent)).toBe(LOAN);
    expect(foundOf(plain)).toBeNull();
    expect(stays).toBeGreaterThan(0);
    expect(momentOf(lent, uiWith())).toBe(MOMENT);
    expect(fades).toBeGreaterThan(0);
    expect(momentOf(atTick(lent, stays - 1), uiWith())).toBe(MOMENT);
    // The fade of found_weapon_banner_fade_s follows the stay: the banner is gone at its end.
    expect(momentOf(atTick(lent, stays), uiWith())).toBe(MOMENT);
    expect(momentOf(atTick(lent, stays + fades - 1), uiWith())).toBe(MOMENT);
    expect(momentOf(atTick(lent, stays + fades), uiWith())).toBeNull();
    expect(momentOf(plain, uiWith())).toBeNull();
    expect(momentOf(lent, { ...uiWith(), controllerLost: true })).toBeNull();
    const paused = rideOn({ loan: LOAN! });
    paused.step([{ type: 'pause' }]);
    expect(paused.state.run.pause).not.toBeNull();
    expect(momentOf(paused.state, uiWith())).toBeNull();
    // ROW O4138: the three clauses more of the plain HUD: the lending ride with ONE word of its run turned to what
    // a ride of the rules holds there (the prompt over a fall; the end of a fall; its phase) shows no banner.
    const fell = rideOn({}, fallingModules());
    for (let step = 0; step < stays && fell.state.run.end === null; step += 1) fell.step([]);
    expect(momentOf({ ...lent, run: { ...lent.run, overlay: fallen().state.run.overlay } }, uiWith())).toBeNull();
    expect(momentOf({ ...lent, run: { ...lent.run, end: fell.state.run.end } }, uiWith())).toBeNull();
    expect(momentOf({ ...lent, run: { ...lent.run, phase: fell.state.run.phase } }, uiWith())).toBeNull();
  });

  it('names the weapon lent and shows its picture, in every file, with the run\'s own HUD', () => {
    expect(nameOf(LOAN!)).not.toBe(nameOf(OTHER!));
    for (const id of [LOAN!, OTHER!]) {
      const state = rideOn({ loan: id }).state;
      for (const { file } of files) {
        const before = JSON.stringify(file);
        const elements = boundBy(bind, SCREEN, file, state);
        expect(JSON.stringify(file)).toBe(before);
        expect(byKey(elements, KEY).map(said)).toEqual([words(KEY, { weapon: nameOf(id) })]);
        const art = [...showing([named(elements, BANNER)!])].filter((el) => el.picture !== undefined);
        expect(art.length).toBeGreaterThan(0);
        for (const el of art) expect(el.picture!.split('/').pop()!.split('.')[0]).toBe(id);
        expect(byKey(elements, 'run.hud.gold').map(said)).toEqual([words('run.hud.gold', { gold: count(state.gold.collected) })]);
        expect(wordFaults(elements)).toEqual([]);
      }
    }
  });

  it('stands whole for its stay, then shows less at every tick of its fade, evenly, and nothing at its end', () => {
    expect(shareAt(lent.clock.tick)).toBe(1);
    expect(shareAt(stays)).toBe(1);
    expect(shareAt(stays + fades)).toBe(0);
    for (let tick = stays + 1; tick < stays + fades; tick += 1) {
      expect(shareAt(tick)).toBeLessThan(shareAt(tick - 1));
      expect(shareAt(tick)).toBeCloseTo((stays + fades - tick) / fades);
    }
    for (const { file } of files) {
      const composed = named(file.elements, BANNER)!.opacity ?? 1;
      expect(named(boundBy(bind, SCREEN, file, atTick(lent, stays)), BANNER)!.opacity ?? 1).toBe(composed);
      const tick = stays + Math.floor(fades / 2);
      const faded = boundBy(bind, SCREEN, file, atTick(lent, tick));
      expect(named(faded, BANNER)!.opacity).toBeCloseTo(composed * shareAt(tick));
      // The HUD under the banner does not fade with it.
      for (const el of faded) if (el !== named(faded, BANNER)) expect(el.opacity).toBe(file.elements.find((e) => e.name === el.name)?.opacity);
    }
  });

  it('takes the banner off on a level that lends nothing, and leaves a file as it stands with no run', () => {
    for (const { file } of files) {
      expect(boundBy(bind, SCREEN, file)).toEqual(file.elements);
      const elements = boundBy(bind, SCREEN, file, plain);
      expect([...showing(elements)].some((el) => el.text_key === KEY)).toBe(false);
      expect([...showing(elements)].some((el) => el.text_key === 'run.hud.health')).toBe(true);
    }
  });

  it('is composed in the four windows with the banner\'s words and no control of its own', () => {
    for (const window of WINDOWS) {
      const made = inWindow(bind, SCREEN, MOMENT, window, lent);
      expect(made).not.toBeNull();
      expect(made!.items.length).toBeGreaterThan(0);
      expect(made!.controls.filter((k) => k.id === KEY)).toEqual([]);
    }
  });
});
