// The Title's reducer and its binder that lays the kit's pointed rule and nothing else. Every expectation is
// read from the data, from the rules' own first ride or from the layouts as carried.
import { describe, expect, it, vi } from 'vitest';
import { buildData, firstRideStart } from '../../../src/sim/contract/index';
import { each, kids } from '../../../src/ui/bind';
import { BINDERS } from '../../../src/ui/bound';
import type { LayoutElement } from '../../../src/ui/layouts';
import { HELD, MAIN_MENU, RIDE, STORAGE, bind, momentOf, press, screens, viewOf } from '../../../src/ui/binders/title';
import type { TitleView } from '../../../src/ui/binders/title';
import { emptyKept } from '../../../src/ui/binders/g2/account';
import { DEED, OPENS } from '../../../src/ui/binders/g2/deeds';
import { ABANDON, RIDE_SCREEN, firstRide, rideDeed } from '../../../src/ui/binders/g2/ride';
import { BANNERS } from '../../../src/ui/binders/g2/trouble';
import { OFFERS, TROUBLES, press as pressNotice } from '../../../src/ui/binders/save_notices';
import { FAMILIES, boundOf, carried, importsOf, pressable, unanswered, G2_READS_FILES_MS } from './g2-kit';

// The time limit of every test of this file, by its name (tests/ui/binders/g2-kit.ts; the lead's rule 1 of Dec 4, 2026, 1:22 AM MT).
vi.setConfig({ testTimeout: G2_READS_FILES_MS });

const SCREEN = screens[0];
const FILES = carried(SCREEN);
const NONE = [].length;
const ONE = [SCREEN].length;
const FRESH: TitleView = { fresh: true, run: false };
const BACK: TitleView = { fresh: false, run: false };
const REFUSED: TitleView = { ...FRESH, trouble: STORAGE };
/** Each profile under each banner: the views the app lays where the save is in trouble. */
const TROUBLED: TitleView[] = BANNERS.flatMap((trouble) => [FRESH, BACK].map((view) => ({ ...view, trouble })));
/** The moments of the folder and the view each is composed for; the ride starting is the same fresh profile, its ride begun. */
const VIEWS: Record<string, TitleView> = {
  first_ride: FRESH, focus_ride: FRESH, first_ride_starting: FRESH, returning_main: BACK,
  ...Object.fromEntries(TROUBLED.map((view) => [momentOf(view), view])),
};
/** The moments composed under a banner. */
const BANNERED: readonly string[] = TROUBLED.map(momentOf);
/** The live controls the reducer does not take, each with its reason. */
const DEAD: Record<string, string> = {
  settings: 'the gear is the app\'s: it opens the Settings (the frame\'s cut of 3:39 AM MT)',
  pause: 'the moment of the ride starting shows the ride\'s own Pause: the run\'s control, not the Title\'s',
  ...Object.fromEntries(BANNERS.flatMap((b) => OFFERS[b]).map((id) => [id, 'an offer of a banner: the notices\' reducer takes it (src/ui/binders/save_notices.ts), held by the test of the banners below'])),
};

/** The kit's names: the first divider (its row says `fault`), which stands in for the pointed rule, and the rule's arm and star. */
const [STAND_IN, ARM, STAR] = ['divider', 'divider.arm', 'divider.star'] as const;
const standsIn = (el: LayoutElement): boolean => el.part === STAND_IN;
const isPointed = (el: LayoutElement): boolean => kids(el).some((k) => k.part === ARM || k.part === STAR);
/** A tree with every pointed rule emptied, the stand-in and the kit's alike: its name and its box stay. */
function ruleless(elements: LayoutElement[]): LayoutElement[] {
  const copy = structuredClone(elements);
  for (const el of each(copy)) if (standsIn(el) || isPointed(el)) { delete el.part; delete el.children; }
  return copy;
}

describe('the binder of the Title', () => {
  it('is in the page\'s table for each of its screens and lays the pointed rule alone: every file stands as composed but for its rule, in its own box, with a view and with none', () => {
    for (const id of screens) expect(BINDERS[id]).toBe(bind);
    expect(FILES.length).toBeGreaterThan(NONE);
    expect(Object.keys(VIEWS).sort()).toEqual([...new Set(FILES.map((f) => f.moment))].sort());
    let rules = NONE;
    for (const of of FILES) {
      const was = [...each(of.file.elements)].filter(standsIn).length;
      rules += was;
      for (const bound of [boundOf(bind, SCREEN, of), boundOf(bind, SCREEN, of, VIEWS[of.moment])]) {
        expect(ruleless(bound), of.name).toEqual(ruleless(of.file.elements));
        expect([...each(bound)].filter(standsIn), of.name).toEqual([]);
        expect([...each(bound)].filter(isPointed), of.name).toHaveLength(was);
      }
    }
    expect(rules).toBeGreaterThan(NONE);
  });
  it('loads nothing of the rules: the binder and what it reads import nothing of the sim and nothing of the app', () => {
    const read = ['src/ui/binders/title.ts', 'src/ui/binders/g2/pointed.ts', 'src/ui/pointed-rule.ts', 'src/ui/binders/g2/ride.ts', 'src/ui/binders/g2/deeds.ts', 'src/ui/binders/g2/account.ts', 'src/ui/binders/g2/trouble.ts'];
    for (const path of read) expect(importsOf(path).filter((from) => from.includes('/sim/') || from.includes('/app/')), path).toEqual([]);
  });
  it('the first ride is the rules\' own: its level, its starter and its mount', () => {
    const start = firstRideStart(buildData());
    expect(firstRide()).toEqual({ level: start.level, starter: start.loadout.starter, mount: start.loadout.mount });
  });
});

describe('the road of the Title', () => {
  it.each(FAMILIES)('every control a composed moment leaves live is taken by press, or is named dead with its reason (%s)', (family) => {
    const files = FILES.filter((f) => f.family === family);
    expect(files.length, family).toBeGreaterThan(NONE);
    for (const of of files) {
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
    for (const moment of [FRESH, BACK, ...TROUBLED].map(momentOf)) expect(FILES.filter((f) => f.moment === moment)).toHaveLength(FILES.length / Object.keys(VIEWS).length);
  });
  it('a banner: a moment of its own on a fresh profile and on a returning one, its offers live on it and taken by the notices\' reducer, the trouble kept from view to view', () => {
    expect(BANNERS.every((b) => (TROUBLES as readonly string[]).includes(b))).toBe(true);
    expect(momentOf(REFUSED)).toBe('first_ride_cannot_save');
    expect(new Set([FRESH, BACK, ...TROUBLED].map(momentOf)).size).toBe([FRESH, BACK, ...TROUBLED].length);
    const troubled = TROUBLED;
    expect(troubled.length).toBeGreaterThan(NONE);
    for (const view of troubled) {
      const trouble = view.trouble!;
      const offers = OFFERS[trouble];
      expect(offers.length, trouble).toBeGreaterThan(NONE);
      const files = FILES.filter((f) => f.moment === momentOf(view));
      expect(files.length, momentOf(view)).toBeGreaterThan(NONE);
      for (const of of files) {
        const controls = pressable(of.file);
        for (const id of offers) {
          expect(controls, `${of.name} ${id}`).toContain(id);
          expect(press(view, id), id).toBeNull();
          expect(pressNotice({ trouble, ground: SCREEN }, id)?.kind, id).toBe('deed');
        }
        // What starts a ride is live as the reducer takes it: RIDE under the storage banner as without it, and not where another tab holds the game.
        expect(controls.includes(RIDE), of.name).toBe(press(view, RIDE) !== null);
        expect(controls.includes(MAIN_MENU), of.name).toBe(press(view, MAIN_MENU) !== null);
      }
      const others = BANNERS.filter((b) => b !== trouble).flatMap((b) => OFFERS[b]);
      for (const of of files) for (const id of others) expect(pressable(of.file), of.name).not.toContain(id);
      expect(viewOf(emptyKept(), view).trouble).toBe(trouble);
    }
    for (const of of FILES.filter((f) => !BANNERED.includes(f.moment))) for (const id of BANNERS.flatMap((b) => OFFERS[b])) expect(pressable(of.file), of.name).not.toContain(id);
    // RIDE rides under the storage banner as without it; where another tab holds the game nothing is started, and Main is opened as without the banner.
    expect(press(REFUSED, RIDE)).toEqual({ kind: 'deed', view: REFUSED, deed: rideDeed(firstRide()), then: { screen: RIDE_SCREEN } });
    expect(press({ ...FRESH, trouble: HELD }, RIDE)).toBeNull();
    expect(press({ ...FRESH, run: true, trouble: HELD }, RIDE)).toBeNull();
    for (const view of TROUBLED.filter((v) => !v.fresh)) expect(press(view, MAIN_MENU)).toEqual({ kind: 'open', view, screen: OPENS.main });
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
