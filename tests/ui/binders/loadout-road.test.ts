// The Loadout's reducer and the view it shows: the level, the starter and the mount equipped, the starters
// owned and the mounts won, the focus line, RIDE OUT. Every expectation is read from the data or from the
// layouts as carried: a composed moment is itself a view.
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { buildData, firstRideStart } from '../../../src/sim/contract/index';
import { each, kids, named } from '../../../src/ui/bind';
import { BINDERS } from '../../../src/ui/bound';
import type { LayoutElement } from '../../../src/ui/layouts';
import { FOUND, OUTFITTER, RIDE_OUT, STARTERS, bind, press, priceOf, screens, show, shownOn, tileControl, tilesOf, viewOf } from '../../../src/ui/binders/loadout';
import type { LoadoutView } from '../../../src/ui/binders/loadout';
import * as buy from '../../../src/ui/binders/buy_confirm';
import { MOUNTS, mountOf, openWell } from '../../../src/ui/binders/stable';
import { emptyKept, levelName } from '../../../src/ui/binders/g2/account';
import { change } from '../../../src/ui/binders/g2/change';
import { DEED, OPENS } from '../../../src/ui/binders/g2/deeds';
import { wearPortraits } from '../../../src/ui/binders/g2/portraits';
import { ABANDON, RIDE_SCREEN, firstRide, rideDeed } from '../../../src/ui/binders/g2/ride';
import { TURN, turnStepDeg } from '../../../src/ui/binders/g2/turn';
import { nameOf, words } from '../../../src/ui/words';
import { FAMILIES, boundOf, carried, look, plain, pressable, ruled, said, unanswered, G2_READS_FILES_MS } from './g2-kit';

// The time limit of every test of this file, by its name (tests/ui/binders/g2-kit.ts; the lead's rule 1 of Dec 4, 2026, 1:22 AM MT).
vi.setConfig({ testTimeout: G2_READS_FILES_MS });

const SCREEN = screens[0];
const FILES = carried(SCREEN);
const NONE = [].length;
const ONE = [SCREEN].length;
const EQUIPPED = 'menu.loadout.equipped';
const OWNED = 'menu.loadout.owned';
const FIRST = firstRide();
const HELD = MOUNTS.filter((m) => m.land !== null);
const tail = (k: LayoutElement, word: string): boolean => k.name.endsWith(` ${word}`);
const isLocked = (tile: LayoutElement): boolean => kids(tile).some((k) => tail(k, 'padlock'));
const starterOn = (tile: LayoutElement): string => STARTERS.find((id) => nameOf(id) === shownOn(tile, 'starter'))!;
const mountOn = (tile: LayoutElement): string => MOUNTS.find((m) => nameOf(m.id) === shownOn(tile, 'mount'))!.id;
/** The line of a starter's tile that tells its state: the one set by a text key (the other is the starter's name). */
const stateLine = (tile: LayoutElement): LayoutElement => kids(tile).find((k) => k.text_key !== undefined)!;
const focusLine = (elements: LayoutElement[]): string => {
  const [line, under] = [named(elements, 'mount in focus'), named(elements, 'mount in focus state')];
  return under === null ? said(line) : `${nameOf(line!.name_id!)} / ${said(under)}`;
};
/** The found weapons a composed moment has for sale, by the tiles of them it lays (row O196; tests/ui/binders/g2-loadout-found.test.ts holds what they show). */
const FOUND_TILE = 'tile found ';
const foundOn = (elements: LayoutElement[]): string[] =>
  [...each(elements)].filter((el) => el.name.startsWith(FOUND_TILE)).map((tile) => FOUND.find((id) => nameOf(id) === tile.name.slice(FOUND_TILE.length))!);
/** The view a composed moment shows, read off its file. */
function viewOn(elements: LayoutElement[]): LoadoutView {
  const line = [...each(elements)].find((el) => el.text_key === 'menu.main.land_line')!.vars!;
  const starters = tilesOf(elements, 'starter').filter((t) => stateLine(t).text_key === EQUIPPED).map(starterOn);
  const mounts = tilesOf(elements, 'mount').filter((t) => !isLocked(t)).map(mountOn);
  return {
    gold: plain(named(elements, 'wallet')!.text!),
    level: levelName(levels.find((l) => l.name === line['land'])!.code!, Number(line['level'])),
    starter: starters[NONE]!, mount: mounts[NONE]!, starters, mounts, focus: null, run: false, found: foundOn(elements),
  };
}
const shown = (elements: LayoutElement[], view: LoadoutView): LayoutElement[] => { const out = structuredClone(elements); show(out, view); return out; };
const DEAD: Record<string, string> = { back: 'Back leaves the Loadout for the land and level chosen: the road\'s to take (a null)' };
const NEW: LoadoutView = { gold: NONE, level: FIRST.level, starter: FIRST.starter, mount: FIRST.mount, starters: [FIRST.starter], mounts: [FIRST.mount], focus: null, run: false, found: [] };
const BOUGHT = STARTERS.find((id) => id !== FIRST.starter)!;
const WON = HELD[NONE]!.id;
const UNDER = HELD[ONE]!.id;

describe('the Loadout shown from a view of the road', () => {
  it('the starters are the Store\'s starters and the first of them the first ride\'s; each composed moment is its own view shown', () => {
    for (const id of screens) expect(BINDERS[id]).toBe(bind);
    expect(FILES.length).toBeGreaterThan(NONE);
    const start = firstRideStart(buildData());
    expect(STARTERS[NONE]).toBe(start.loadout.starter);
    expect(mountOf(start.loadout.mount)?.land).toBeNull();
    for (const of of FILES) {
      expect(tilesOf(of.file.elements, 'starter').map(starterOn), of.name).toEqual(STARTERS);
      expect(tilesOf(of.file.elements, 'mount').map(mountOn), of.name).toEqual(MOUNTS.map((m) => m.id));
      // The file as carried, with the kit's head portraits on its tiles (row O1502; ./g2/portraits.ts).
      const carriedWorn = structuredClone(of.file.elements);
      wearPortraits(carriedWorn);
      expect(look(boundOf(bind, SCREEN, of, viewOn(of.file.elements))), of.name).toEqual(look(ruled(carriedWorn)));
    }
  });
  it('a starter owned and not equipped says Owned on the line of Equipped, with no price; the one equipped moves with the pick; the others keep their price', () => {
    expect(words(OWNED).length).toBeLessThanOrEqual(words(EQUIPPED).length);
    for (const of of FILES) {
      const view: LoadoutView = { ...viewOn(of.file.elements), starter: BOUGHT, starters: [FIRST.starter, BOUGHT] };
      const made = shown(of.file.elements, view);
      const was = tilesOf(of.file.elements, 'starter').map(stateLine).find((k) => k.text_key === EQUIPPED)!;
      for (const tile of tilesOf(made, 'starter')) {
        const id = starterOn(tile), line = stateLine(tile);
        if (id === BOUGHT) expect(line.text_key, of.name).toBe(EQUIPPED);
        else if (id === FIRST.starter) { expect(line.text_key, of.name).toBe(OWNED); expect([line.style, line.size, line.vars, (line as { icon?: string }).icon], of.name).toEqual([was.style, was.size, undefined, undefined]); }
        else expect(said(line), `${of.name} ${id}`).toBe(words('menu.store.price', { price: priceOf(id)!.toLocaleString('en-US') }));
        expect(kids(tile).some((k) => tail(k, 'gold rim')), `${of.name} ${id}`).toBe(id === BOUGHT);
      }
    }
  });
  it('a mount won and not ridden stands open, with no padlock, in the well the two other wells share; the focus line tells the mount in focus and its state', () => {
    for (const of of FILES) {
      const on = viewOn(of.file.elements), tiles = tilesOf(of.file.elements, 'mount');
      const wells = { chosen: tiles.find((t) => !isLocked(t))!.part, locked: tiles.find(isLocked)!.part };
      const view: LoadoutView = { ...on, mounts: [...on.mounts, WON] };
      const made = shown(of.file.elements, view);
      for (const tile of tilesOf(made, 'mount')) {
        const id = mountOn(tile);
        expect(isLocked(tile), `${of.name} ${id}`).toBe(!view.mounts.includes(id));
        expect(tile.part, `${of.name} ${id}`).toBe(id === view.mount ? wells.chosen : id === WON ? openWell(wells.chosen, wells.locked) : wells.locked);
      }
      expect(focusLine(made), of.name).toBe(focusLine(of.file.elements));
      const state = (key: string, vars?: Record<string, string>): string => words(key, vars);
      const told = (focus: string, text: string): void => {
        const line = focusLine(shown(of.file.elements, { ...view, focus }));
        expect(line.includes(nameOf(focus)) && line.includes(text), `${of.name} ${focus}: ${line}`).toBe(true);
      };
      told(WON, state(OWNED));
      told(UNDER, state('menu.loadout.mount_lock', { lord: mountOf(UNDER)!.land!.lord!.name }));
      // The mount won ridden: the tick lies on it, and it is the one chosen.
      const ridden = shown(of.file.elements, { ...view, mount: WON });
      const tick = named(ridden, 'worn tick badge')!, before = named(of.file.elements, 'worn tick badge')!;
      const [from, to] = [tiles.find((t) => mountOn(t) === on.mount)!, tilesOf(ridden, 'mount').find((t) => mountOn(t) === WON)!];
      expect([tick.box![NONE]! - before.box![NONE]!, tick.box![ONE]! - before.box![ONE]!], of.name).toEqual([to.box![NONE]! - from.box![NONE]!, to.box![ONE]! - from.box![ONE]!]);
      expect(to.part, of.name).toBe(wells.chosen);
    }
  });
});

describe('the road of the Loadout', () => {
  it.each(FAMILIES)('every control a composed moment leaves live is taken by press, or is named dead with its reason (%s)', (family) => {
    for (const of of FILES.filter((f) => f.family === family)) {
      const view = viewOn(of.file.elements);
      const controls = pressable(of.file, shown(of.file.elements, view));
      expect(controls.length, of.name).toBeGreaterThan(NONE);
      expect(unanswered(controls, (id) => press(view, id), DEAD), of.name).toEqual([]);
    }
  });
  it('RIDE OUT asks for the ride of the level, the starter and the mount shown, and goes to the ride; where a ride is saved the prompt opens first', () => {
    const view: LoadoutView = { ...NEW, level: levelName(levels[ONE]!.code!, levels[ONE]!.levels[NONE]!.level), starter: BOUGHT, mount: WON, focus: UNDER };
    const ride = { level: view.level, starter: BOUGHT, mount: WON };
    expect(press(view, RIDE_OUT)).toEqual({ kind: 'deed', view: { ...view, focus: null }, deed: rideDeed(ride), then: { screen: RIDE_SCREEN } });
    expect(rideDeed(ride)).toEqual({ type: DEED.ride, ...ride });
    expect(press({ ...view, run: true }, RIDE_OUT)).toEqual({ kind: 'open', view: { ...view, run: true, focus: null }, screen: ABANDON.screen, with: { road: ABANDON.road, ride } });
    expect(BINDERS[ABANDON.screen]).toBeDefined();
  });
  it('a starter owned is equipped by a deed and the screen stays; the one equipped stays; one not owned opens Buy over the Loadout with the thing', () => {
    const view: LoadoutView = { ...NEW, starters: [FIRST.starter, BOUGHT], gold: priceOf(BOUGHT)! };
    expect(press(view, tileControl('starter', BOUGHT))).toEqual({ kind: 'deed', view: { ...view, starter: BOUGHT }, deed: { type: DEED.equipStarter, starter: BOUGHT }, then: 'stay' });
    expect(press(view, tileControl('starter', FIRST.starter))).toEqual({ kind: 'stay', view });
    const step = press({ ...view, starters: [FIRST.starter] }, tileControl('starter', BOUGHT));
    expect(step).toEqual({ kind: 'open', view: { ...view, starters: [FIRST.starter] }, screen: OPENS.buy, with: { over: 'loadout', gold: view.gold, mount: view.mount, starter: view.starter, thing: BOUGHT, loadout: { ...view, starters: [FIRST.starter] } } });
    // The prompt takes what the Loadout hands it: the thing is the one bought, at its price.
    const prompt = buy.viewOf({ ...emptyKept(), gold: view.gold }, (step as { with: buy.BuyView }).with);
    expect(buy.momentOf(prompt)).toBe('starter_weapon');
    const bought = buy.press(prompt, buy.CONFIRM);
    expect(bought?.kind === 'deed' ? [bought.deed['thing'], bought.deed['price']] : null).toEqual([BOUGHT, priceOf(BOUGHT)]);
  });
  it('a mount won is equipped by a deed and the screen stays; a locked mount takes the focus and nothing opens; the mount ridden pressed gives the focus back', () => {
    const view: LoadoutView = { ...NEW, mounts: [FIRST.mount, WON] };
    expect(press(view, tileControl('mount', WON))).toEqual({ kind: 'deed', view: { ...view, mount: WON }, deed: { type: DEED.equipMount, mount: WON }, then: 'stay' });
    const focused = { ...view, focus: UNDER };
    expect(press(view, tileControl('mount', UNDER))).toEqual({ kind: 'stay', view: focused });
    expect(press(focused, tileControl('mount', FIRST.mount))).toEqual({ kind: 'stay', view });
    expect(press(focused, tileControl('mount', WON))).toEqual({ kind: 'deed', view: { ...view, mount: WON }, deed: { type: DEED.equipMount, mount: WON }, then: 'stay' });
  });
  it('the arrows turn the figure by the step of the data, there and back; OUTFITTER opens the Outfitter; Back and another screen\'s control are not taken', () => {
    const right = press(NEW, TURN.right);
    expect(right).toEqual({ kind: 'stay', view: { ...NEW, turn: turnStepDeg() } });
    expect(press((right as { view: LoadoutView }).view, TURN.left)).toEqual({ kind: 'stay', view: { ...NEW, turn: NONE } });
    expect(press(NEW, OUTFITTER)).toEqual({ kind: 'open', view: NEW, screen: OPENS.outfitter });
    expect(BINDERS[OPENS.outfitter]).toBeDefined();
    for (const id of [...Object.keys(DEAD), 'menu.common.cancel']) expect(press(NEW, id)).toBeNull();
  });
  it('the view of an account: a new one rides the first ride\'s; the level the opener names; what is owned and won; the deeds done change what is equipped', () => {
    const empty = emptyKept();
    expect(viewOf(empty)).toEqual(NEW);
    const land = mountOf(WON)!.land!, level = levelName(land.code!, land.levels[NONE]!.level);
    const account = { ...empty, gold: land.levels.length, clears: { [land.code!]: land.levels.map((l) => l.level) }, unlocks: { weapons: [BOUGHT], mounts: [UNDER], cosmetics: [] }, run: {} };
    const view = viewOf(account, { level, focus: UNDER, turn: turnStepDeg() });
    expect(view).toEqual({ gold: account.gold, level, starter: FIRST.starter, mount: FIRST.mount, starters: [FIRST.starter, BOUGHT], mounts: [FIRST.mount, WON, UNDER].sort((a, b) => MOUNTS.findIndex((m) => m.id === a) - MOUNTS.findIndex((m) => m.id === b)), focus: UNDER, run: true, found: [], turn: turnStepDeg() });
    // Each pick's deed, done on the account, is what the view then shows equipped.
    for (const control of [tileControl('starter', BOUGHT), tileControl('mount', WON)]) {
      const step = press(view, control);
      const after = step?.kind === 'deed' ? change(account, step.deed) : null;
      expect(after, control).not.toBeNull();
      expect(viewOf(after!, view), control).toEqual({ ...(step as { view: LoadoutView }).view, focus: view.focus });
    }
    // A loadout that names a thing the account does not hold rides the first ride's.
    expect(viewOf({ ...empty, loadout: { starter: BOUGHT, mount: WON } })).toEqual(NEW);
  });
});
