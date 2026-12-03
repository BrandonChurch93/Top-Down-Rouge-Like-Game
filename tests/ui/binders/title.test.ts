// The Title's reducer and its binder that lays nothing. Every expectation is read from the data, from the
// rules' own first ride or from the layouts as carried.
import { describe, expect, it } from 'vitest';
import { buildData, firstRideStart } from '../../../src/sim/contract/index';
import { BINDERS } from '../../../src/ui/bound';
import { MAIN_MENU, RIDE, STORAGE, bind, momentOf, press, screens, viewOf } from '../../../src/ui/binders/title';
import type { TitleView } from '../../../src/ui/binders/title';
import { emptyKept } from '../../../src/ui/binders/g2/account';
import { DEED, OPENS } from '../../../src/ui/binders/g2/deeds';
import { ABANDON, RIDE_SCREEN, firstRide, rideDeed } from '../../../src/ui/binders/g2/ride';
import { BANNERS } from '../../../src/ui/binders/g2/trouble';
import { OFFERS, TROUBLES, press as pressNotice } from '../../../src/ui/binders/save_notices';
import { FAMILIES, boundOf, carried, importsOf, pressable, unanswered } from './g2-kit';

const SCREEN = screens[0];
const FILES = carried(SCREEN);
const NONE = [].length;
const ONE = [SCREEN].length;
const FRESH: TitleView = { fresh: true, run: false };
const BACK: TitleView = { fresh: false, run: false };
const REFUSED: TitleView = { ...FRESH, trouble: STORAGE };
/** The moments of the folder and the view each is composed for; the ride starting is the same fresh profile, its ride begun. */
const VIEWS: Record<string, TitleView> = { first_ride: FRESH, focus_ride: FRESH, first_ride_starting: FRESH, returning_main: BACK, first_ride_cannot_save: REFUSED };
/** The live controls the reducer does not take, each with its reason. */
const DEAD: Record<string, string> = {
  settings: 'the gear is the app\'s: it opens the Settings (the frame\'s cut of 3:39 AM MT)',
  pause: 'the moment of the ride starting shows the ride\'s own Pause: the run\'s control, not the Title\'s',
  ...Object.fromEntries(OFFERS[STORAGE].map((id) => [id, 'an offer of the storage banner: the notices\' reducer takes it (src/ui/binders/save_notices.ts), held by the test of the banner below'])),
};

describe('the binder of the Title', () => {
  it('is found by its file and lays nothing: every file stands as composed, with a view and with none', () => {
    for (const id of screens) expect(BINDERS[id]).toBe(bind);
    expect(FILES.length).toBeGreaterThan(NONE);
    expect(Object.keys(VIEWS).sort()).toEqual([...new Set(FILES.map((f) => f.moment))].sort());
    for (const of of FILES) {
      expect(boundOf(bind, SCREEN, of), of.name).toEqual(of.file.elements);
      expect(boundOf(bind, SCREEN, of, VIEWS[of.moment]), of.name).toEqual(of.file.elements);
    }
  });
  it('loads nothing of the rules: the binder and what it reads import the data and the road only', () => {
    const read = ['src/ui/binders/title.ts', 'src/ui/binders/g2/ride.ts', 'src/ui/binders/g2/deeds.ts', 'src/ui/binders/g2/account.ts', 'src/ui/binders/g2/trouble.ts'];
    for (const path of read) expect(importsOf(path).filter((from) => from.includes('/sim/') || from.includes('/app/')), path).toEqual([]);
  });
  it('the first ride is the rules\' own: its level, its starter and its mount', () => {
    const start = firstRideStart(buildData());
    expect(firstRide()).toEqual({ level: start.level, starter: start.loadout.starter, mount: start.loadout.mount });
  });
});

describe('the road of the Title', () => {
  it.each(FAMILIES)('every control a composed moment leaves live is taken by press, or is named dead with its reason (%s)', (family) => {
    for (const of of FILES.filter((f) => f.family === family)) {
      const view = VIEWS[of.moment]!;
      const controls = pressable(of.file, boundOf(bind, SCREEN, of, view));
      expect(controls.length, of.name).toBeGreaterThan(NONE);
      expect(unanswered(controls, (id) => press(view, id), DEAD), of.name).toEqual([]);
    }
  });
  it('the moment is the profile\'s: fresh until its first ride is begun, returning after', () => {
    const empty = emptyKept();
    expect(viewOf(empty)).toEqual({ fresh: true, run: false });
    expect(viewOf({ ...empty, rides: ONE, run: null })).toEqual({ fresh: false, run: false });
    expect(viewOf({ ...empty, rides: ONE, run: {} })).toEqual({ fresh: false, run: true });
    expect(momentOf(FRESH)).toBe('first_ride');
    expect(momentOf(BACK)).toBe('returning_main');
    for (const moment of [momentOf(FRESH), momentOf(BACK), momentOf(REFUSED)]) expect(FILES.filter((f) => f.moment === moment)).toHaveLength(FILES.length / Object.keys(VIEWS).length);
  });
  it('the storage banner: its moment on a fresh profile, its offers live on it and taken by the notices\' reducer, the trouble kept from view to view', () => {
    expect(BANNERS.every((b) => (TROUBLES as readonly string[]).includes(b))).toBe(true);
    expect(momentOf(REFUSED)).not.toBe(momentOf(FRESH));
    // No file of the Title is composed with the banner on a returning profile, or with the other tab's banner.
    expect(momentOf({ ...BACK, trouble: STORAGE })).toBe(momentOf(BACK));
    for (const other of BANNERS.filter((b) => b !== STORAGE)) for (const view of [FRESH, BACK]) expect(momentOf({ ...view, trouble: other })).toBe(momentOf(view));
    const files = FILES.filter((f) => f.moment === momentOf(REFUSED));
    expect(files.length).toBeGreaterThan(NONE);
    for (const of of files) {
      const controls = pressable(of.file);
      for (const id of OFFERS[STORAGE]) {
        expect(controls, `${of.name} ${id}`).toContain(id);
        expect(press(REFUSED, id), id).toBeNull();
        expect(pressNotice({ trouble: STORAGE, ground: SCREEN }, id)?.kind, id).toBe('deed');
      }
      // RIDE rides under the banner as without it.
      expect(controls, of.name).toContain(RIDE);
    }
    expect(press(REFUSED, RIDE)).toEqual({ kind: 'deed', view: REFUSED, deed: rideDeed(firstRide()), then: { screen: RIDE_SCREEN } });
    for (const other of FILES.filter((f) => f.moment !== momentOf(REFUSED))) for (const id of OFFERS[STORAGE]) expect(pressable(other.file), other.name).not.toContain(id);
    expect(viewOf(emptyKept(), REFUSED)).toEqual(REFUSED);
    expect(viewOf(emptyKept(), FRESH)).toEqual(FRESH);
  });
  it('RIDE asks for the first ride and goes to the ride; only on a fresh profile', () => {
    const step = press(FRESH, RIDE);
    expect(step).toEqual({ kind: 'deed', view: FRESH, deed: rideDeed(firstRide()), then: { screen: RIDE_SCREEN } });
    expect(step?.kind === 'deed' ? step.deed : null).toEqual({ type: DEED.ride, ...firstRide() });
    expect(press(BACK, RIDE)).toBeNull();
    // A ride saved is never replaced without the prompt.
    const saved = { ...FRESH, run: true };
    expect(press(saved, RIDE)).toEqual({ kind: 'open', view: saved, screen: ABANDON.screen, with: { road: ABANDON.road, ride: firstRide() } });
  });
  it('MAIN MENU opens Main, only on a returning profile; Back stays on the Title; the dead controls and another screen\'s are not taken', () => {
    expect(press(BACK, MAIN_MENU)).toEqual({ kind: 'open', view: BACK, screen: OPENS.main });
    expect(press(FRESH, MAIN_MENU)).toBeNull();
    for (const view of [FRESH, BACK]) expect(press(view, 'back')).toEqual({ kind: 'stay', view });
    for (const id of [...Object.keys(DEAD), 'menu.common.cancel']) for (const view of [FRESH, BACK]) expect(press(view, id)).toBeNull();
  });
});
