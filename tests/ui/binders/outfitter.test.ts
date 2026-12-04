// The Outfitter's binder: the tabs of looks, each look in the state the account has it in, the look picked on
// its plinth and EQUIP or why there is none. Every expectation is read from the data or from the layouts as carried.
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { EQUIP, LOOK_TABS, LORD_BUILT, bind, formOf, idOn, isLocked, isPicked, lineOn, lookControl, looksOf, momentOf, momentsOf, newSaveView, pickedOf, screens, show, stateOf, tilesOf, wornOf } from '../../../src/ui/binders/outfitter';
import type { LookState, OutfitView } from '../../../src/ui/binders/outfitter';
import { FOUND_TAB, ITEMS, LORD_TAB, deedTarget, tabControl, tabOn } from '../../../src/ui/binders/store';
import { NO_VALUE, count, each, find, kids, named } from '../../../src/ui/bind';
import { BINDERS, bound } from '../../../src/ui/bound';
import { freshRunUi } from '../../../src/ui/flow';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { hasWords, nameOf, words } from '../../../src/ui/words';
import { STANDS, TURNED, turnStepDeg } from '../../../src/ui/binders/g2/turn';
import { FAMILIES, TEXT_SIZES, carried, laid, plain, said, sayings, uncontrolled, G2_READS_FILES_MS } from './g2-kit';
import * as road from '../../../src/ui/binders/outfitter';
import { TABS, kindOf } from '../../../src/ui/binders/store';
import { emptyKept } from '../../../src/ui/binders/g2/account';
import { DEED } from '../../../src/ui/binders/g2/deeds';
import { pressable, unanswered } from './g2-kit';

// The time limit of every test of this file, by its name (tests/ui/binders/g2-kit.ts; the lead's rule 1 of Dec 4, 2026, 1:22 AM MT).
vi.setConfig({ testTimeout: G2_READS_FILES_MS });

const STAND = STANDS.outfitter;
const ALL = carried('outfitter');
/** The build's own moment of a turn (not approved) is no moment a view asks for: the binder lays its stand-in on the others. */
const STOOD = ALL.filter((f) => f.moment === STAND.turned);
const FILES = ALL.filter((f) => f.moment !== STAND.turned);
/** The other moments of a file's own family and text size, as the app hands them to a binder. */
const siblingOf = (of: { family: string; size: string }) => (moment: string): LayoutFile | null => ALL.find((f) => f.moment === moment && f.family === of.family && f.size === of.size)?.file ?? null;
const isStand = (el: LayoutElement): boolean => el.name === TURNED.name;
const isArt = (el: LayoutElement): boolean => el.name.startsWith(STAND.art) && el.picture !== undefined;
const plinthOf = (elements: LayoutElement[]): unknown => named(elements, 'plinth')?.box;
/** A file's elements with one kind of element taken out, however deep. */
const without = (elements: LayoutElement[], gone: (el: LayoutElement) => boolean): LayoutElement[] =>
  elements.filter((el) => !gone(el)).map((el) => (el.children === undefined ? el : { ...el, children: without(el.children, gone) }));
const MOMENTS = [...new Set(FILES.map((f) => f.moment))];
const KEY = 'menu.outfitter.';
const lands = levels.filter((l) => l.code !== undefined);
const itemOf = (id: string) => ITEMS.find((i) => i.id === id)!;
/** What an element says: its words, or the shown name of the thing it names. */
const told = (el: LayoutElement): string => (el.name_id !== undefined ? nameOf(el.name_id) : said(el));
const live = (elements: LayoutElement[]): LayoutElement[] => [...each(elements)].filter((el) => el.hidden !== true);
const equipOn = (elements: LayoutElement[]): LayoutElement | undefined => live(elements).find((el) => el.role === 'primary');
const footOn = (elements: LayoutElement[]): string[] => live(elements).filter((el) => el.name.startsWith('foot bar line ')).map(told);
const shown = (file: LayoutFile, view: OutfitView): LayoutElement[] => { const elements = structuredClone(file.elements); show(elements, view); return elements; };
const filesOf = (moment: string): typeof FILES => FILES.filter((f) => f.moment === moment);

/** The account a composed file shows, read off the file itself. */
function viewOn(elements: LayoutElement[]): OutfitView {
  const tab = tabOn(elements)!;
  const tiles = tilesOf(elements);
  const picked = idOn(tiles.find(isPicked)!)!;
  const open = tiles.filter((t) => !isLocked(t)).map((t) => itemOf(idOn(t)!));
  const cleared: Record<number, number> = {};
  const deeds: Record<string, number> = {};
  for (const { lock } of open) {
    if (lock.kind === 'lord') cleared[lock.land.number] = lock.land.levels.length;
    if (lock.kind === 'deed') deeds[lock.deed] = deedTarget(lock.deed)!;
  }
  // A land's set whose padlock says to buy it in the Store: its lord is beaten.
  const lock = itemOf(picked).lock;
  const foot = live(elements).filter((el) => el.name.startsWith('foot bar line '));
  if (lock.kind === 'lord' && foot.some((el) => el.text_key === `${KEY}get_in_store`)) cleared[lock.land.number] = lock.land.levels.length;
  const task = foot.find((el) => el.text_key === 'menu.store.achievement_task');
  if (task !== undefined && lock.kind === 'deed') deeds[lock.deed] = plain(String(task.vars!['done']));
  // The look worn: the tile that says so; where a tile is a picture alone, the picked one when its foot is bare.
  const says = tiles.find((t) => lineOn(t) === `${KEY}equipped`);
  const bare = equipOn(elements) === undefined && foot.length === 0;
  const worn = says !== undefined ? idOn(says)! : bare ? picked : undefined;
  return { gold: plain(named(elements, 'wallet')!.text!), tab, picked, owned: open.filter((i) => i.lock.kind !== 'start').map((i) => i.id), cleared, deeds, worn: worn === undefined ? {} : { [tab]: worn } };
}
/** An account in which a look has a state: the least that gives it. */
function viewOf(id: string, state: LookState): OutfitView {
  const item = itemOf(id), lock = item.lock;
  const base = newSaveView(item.tab);
  const beaten = lock.kind === 'lord' ? { [lock.land.number]: lock.land.levels.length } : {};
  const done = lock.kind === 'deed' ? { [lock.deed]: deedTarget(lock.deed)! } : {};
  if (state === 'lord' || state === 'deed') return { ...base, picked: id };
  if (state === 'store') return { ...base, picked: id, cleared: beaten };
  return { ...base, picked: id, owned: [id], cleared: beaten, deeds: done, worn: state === 'worn' ? { [item.tab]: id } : {} };
}
const can = (id: string, state: LookState): boolean => {
  const kind = itemOf(id).lock.kind;
  if (state === 'lord') return kind === 'lord';
  if (state === 'deed') return kind === 'deed';
  if (state === 'store') return kind === 'none' || kind === 'lord';
  return state === 'worn' || kind !== 'start';
};

describe('the binder of the Outfitter', () => {
  it('is found by its file; the tabs are the Store\'s without the weapons, their looks the catalogue\'s in its order', () => {
    for (const id of screens) expect(BINDERS[id]).toBe(bind);
    expect([...LOOK_TABS].sort()).toEqual([...new Set(ITEMS.map((i) => i.tab))].filter((t) => t !== FOUND_TAB).sort());
    for (const tab of LOOK_TABS) {
      expect(hasWords(tabControl(tab)), tab).toBe(true);
      expect(looksOf(tab).map((i) => i.id), tab).toEqual(ITEMS.filter((i) => i.tab === tab).map((i) => i.id));
      // One look of a tab is owned from the start, and a new save wears it.
      expect(looksOf(tab).filter((i) => i.lock.kind === 'start').length, tab).toBe([tab].length);
      expect(wornOf(newSaveView(tab), tab)!.lock.kind, tab).toBe('start');
    }
    for (const { name, file } of FILES) {
      const tab = tabOn(file.elements)!;
      expect(tilesOf(file.elements).map(idOn), name).toEqual(looksOf(tab).map((i) => i.id));
      expect([...each(file.elements)].filter((el) => el.role === 'tab').map((el) => el.text_key).sort(), name).toEqual(LOOK_TABS.map(tabControl).sort());
    }
  });

  it('every composed file, in each family and text size it is composed for, is the binder\'s own showing of the account read off it', () => {
    for (const moment of MOMENTS) {
      const families = [...new Set(filesOf(moment).map((f) => f.family))];
      for (const family of families) for (const size of TEXT_SIZES) expect(FILES.some((f) => f.moment === moment && f.family === family && f.size === size), `${moment} ${family} ${size}`).toBe(true);
    }
    for (const { name, moment, file } of FILES) {
      const view = viewOn(file.elements);
      const out = shown(file, view);
      expect(sayings(uncontrolled(out)), name).toEqual(sayings(file.elements));
      expect([...each(out)].map((el) => el.box), name).toEqual([...each(file.elements)].map((el) => el.box));
      // The file's own moment is one the view asks for (the ring's moment tells no account of its own).
      if (moment !== 'focus_tab_grid') expect(momentsOf(view), name).toContain(moment);
      for (const tile of tilesOf(out)) expect(tile.control, name).toBe(lookControl(idOn(tile)!));
    }
  });

  it.each(LOOK_TABS.flatMap((tab) => FAMILIES.map((family) => [tab, family] as const)))('each look of %s in each state it can have: its tile, the plinth and the foot say the state, on every file of the moment the view asks for (%s)', (ofTab, ofFamily) => {
    const states: LookState[] = ['worn', 'owned', 'store', 'lord', 'deed'];
    for (const item of looksOf(ofTab)) for (const state of states.filter((s) => can(item.id, s))) {
      const view = viewOf(item.id, state);
      expect(stateOf(view, item), `${item.id} ${state}`).toBe(state);
      expect(formOf(view), `${item.id} ${state}`).toBe(state);
      expect(pickedOf(view)!.id).toBe(item.id);
      const moment = momentsOf(view).find((m) => MOMENTS.includes(m))!;
      expect(momentOf(view)).toBe(moment);
      // Every family is shown: by the first moment where the family has it, else by the next.
      for (const family of FAMILIES) expect(momentsOf(view).some((m) => filesOf(m).some((f) => f.family === family)), `${item.id} ${state} ${family}`).toBe(true);
      for (const { name, file } of momentsOf(view).flatMap(filesOf).filter((f) => f.family === ofFamily)) {
        const at = `${item.id} ${state} on ${name}`;
        const out = shown(file, view);
        // The grid is the tab's looks in the catalogue's order, each on a cell of the file's own grid, none on another's.
        const tiles = tilesOf(out);
        expect(tiles.map(idOn), at).toEqual(looksOf(item.tab).map((i) => i.id));
        expect(new Set(tiles.map((t) => `${t.box![0]} ${t.box![1]}`)).size, at).toBe(tiles.length);
        const composed = tilesOf(file.elements);
        for (const t of tiles) {
          expect(composed.map((c) => c.box![0]), at).toContain(t.box![0]);
          expect(t.box!.slice(2), at).toEqual(composed[0]!.box!.slice(2));
        }
        const grid = named(out, 'looks')!;
        const foot = Math.max(...kids(grid).map((k) => k.box![1]! + k.box![3]!));
        expect((grid as LayoutElement & { content_h: number }).content_h, at).toBeGreaterThanOrEqual(foot);
        expect(live(out).find((el) => el.role === 'tab' && el.state === 'selected')!.text_key, at).toBe(tabControl(item.tab));
        // The tile: picked, with a padlock while it is not owned; where a tile has words, its name and its line.
        const tile = tiles.find((t) => idOn(t) === item.id)!;
        expect(tiles.filter(isPicked), at).toEqual([tile]);
        expect(isLocked(tile), at).toBe(state === 'store' || state === 'lord' || state === 'deed');
        if (kids(tile).some((k) => k.name_id !== undefined)) {
          expect(kids(tile).filter((k) => k.name_id !== undefined).map(told), at).toEqual([nameOf(item.id)]);
          if (composed.some((c) => lineOn(c) !== undefined)) expect(lineOn(tile), at).toBe(state === 'worn' ? `${KEY}equipped` : state === 'deed' ? 'menu.store.achievement' : undefined);
        }
        // Every other look of the tab is in a new save's state.
        for (const t of tiles.filter((o) => o !== tile)) expect(isLocked(t), at).toBe(itemOf(idOn(t)!).lock.kind !== 'start');
        // The plinth and the foot.
        expect(told(named(out, 'look name')!), at).toBe(nameOf(item.id));
        expect(out.find((el) => el.name.startsWith('preview art '))!.picture, at).toContain(item.id);
        const equip = equipOn(out), foots = footOn(out);
        const has = (n: string): boolean => [...each(file.elements)].some((el) => el.name === n);
        if (state === 'owned') { expect(equip?.control, at).toBe(EQUIP); expect(said(equip!), at).toBe(words(EQUIP)); expect(foots, at).toEqual([]); }
        else expect(equip, at).toBeUndefined();
        if (state === 'worn') expect(foots, at).toEqual([]);
        if (state === 'store') expect(foots, at).toEqual([words(`${KEY}get_in_store`)]);
        if (state === 'lord' && item.lock.kind === 'lord') {
          expect(foots[0], at).toBe(words('menu.store.lock_lord', { lord: item.lock.land.lord!.name }));
          if (has('foot bar line 2')) expect(foots[1], at).toBe(words('menu.map.lock_place', { land: item.lock.land.name }));
        }
        if (state === 'deed' && item.lock.kind === 'deed') {
          const need = count(deedTarget(item.lock.deed)!);
          expect(foots[0], at).toBe(nameOf(item.lock.deed));
          if (has('foot bar line 2')) expect(foots[1], at).toBe(words('menu.store.achievement_task', { goal: words(`achievement.${item.lock.deed}.task`, { count: need }), done: count(0), count: need }));
        }
        expect([...foots, ...(equip === undefined ? [] : [said(equip)])].some((t) => t.includes('{')), at).toBe(false);
      }
    }
  });

  it('a look under a lord not beaten: in every window a moment says the lord and the place, the build\'s own (not approved) where the list lays none', () => {
    const LAID = laid('outfitter').filter((f) => f.moment === LORD_BUILT);
    const lords = LOOK_TABS.flatMap(looksOf).filter((i) => i.lock.kind === 'lord');
    expect(lords.length).toBeGreaterThan([].length);
    const [first, built, last] = momentsOf(viewOf(lords[0]!.id, 'lord')) as [string, string, string];
    expect(built).toBe(LORD_BUILT);
    // The build lays the windows the list does not, and no other; each in every text size.
    for (const family of FAMILIES) {
      const listed = filesOf(first).some((f) => f.family === family);
      expect(LAID.some((f) => f.family === family), family).toBe(!listed);
      if (!listed) for (const size of TEXT_SIZES) expect(LAID.some((f) => f.family === family && f.size === size), `${family} ${size}`).toBe(true);
    }
    for (const { name, family, file } of LAID) {
      // The file is the binder's showing of the account read off it.
      const view = viewOn(file.elements);
      expect(formOf(view), name).toBe('lord');
      const out = shown(file, view);
      expect(sayings(uncontrolled(out)), name).toEqual(sayings(file.elements));
      expect([...each(out)].map((el) => el.box), name).toEqual([...each(file.elements)].map((el) => el.box));
      for (const tile of tilesOf(out)) expect(tile.control, name).toBe(lookControl(idOn(tile)!));
      expect(unanswered(pressable(file, out), (id) => road.press(view, id), DEAD), name).toEqual([]);
      // The moment: the build's where the window holds it; without it (the carry not made) the one line of the list's.
      const held = [...MOMENTS.filter((m) => m !== built && filesOf(m).some((f) => f.family === family)), built];
      expect(held, name).not.toContain(first);
      expect(momentOf(view, held), name).toBe(built);
      expect(momentOf(view, held.filter((m) => m !== built)), name).toBe(last);
      expect(momentOf(view), name).toBe(first);
      // Every look under a lord: who is to be beaten, and where.
      for (const item of lords) {
        if (item.lock.kind !== 'lord') continue;
        const foots = footOn(shown(file, viewOf(item.id, 'lord')));
        expect(foots, `${item.id} on ${name}`).toEqual([words('menu.store.lock_lord', { lord: item.lock.land.lord!.name }), words('menu.map.lock_place', { land: item.lock.land.name })]);
      }
    }
    // Where the list lays its own moment, that one is taken whatever else the window holds.
    for (const { name, family, file } of filesOf(first)) {
      const held = [...MOMENTS.filter((m) => filesOf(m).some((f) => f.family === family)), built];
      expect(momentOf(viewOn(file.elements), held), name).toBe(first);
    }
  });

  it('the worn look picked, of any tab: the one moment composed with it, and its Equipped pill at the foot with no line and no EQUIP', () => {
    const isPill = (el: LayoutElement): boolean => el.part?.startsWith('pill') === true;
    const withPill = MOMENTS.filter((m) => filesOf(m).some((f) => find(f.file.elements, isPill) !== null));
    expect(withPill).toHaveLength([KEY].length);
    const [worn] = withPill as [string];
    for (const family of FAMILIES) expect(filesOf(worn).some((f) => f.family === family), family).toBe(true);
    for (const tab of LOOK_TABS) {
      for (const look of looksOf(tab)) {
        const view: OutfitView = { ...newSaveView(tab), picked: look.id, owned: [look.id], worn: { [tab]: look.id } };
        expect(formOf(view)).toBe('worn');
        expect(momentsOf(view)).toEqual([worn]);
        // A look not worn is never shown on the pill's file.
        for (const other of [{ ...view, worn: {} }, { ...view, worn: {}, owned: [] }]) if (formOf(other) !== 'worn') expect(momentsOf(other)).not.toContain(worn);
      }
      const first = looksOf(tab)[0]!;
      for (const { name, file } of filesOf(worn)) {
        const out = shown(file, { ...newSaveView(tab), picked: first.id, owned: [first.id], worn: { [tab]: first.id } });
        expect(live(out).filter(isPill).map((el) => el.text_key), name).toEqual(live(file.elements).filter(isPill).map((el) => el.text_key));
        expect(live(out).filter(isPill), name).toHaveLength([first].length);
        expect(footOn(out), name).toEqual([]);
        expect(equipOn(out), name).toBeUndefined();
        expect(tabOn(out), name).toBe(tab);
        expect(named(out, 'look name')!.name_id, name).toBe(first.id);
      }
    }
  });

  it('one look a tab is worn: equipping another moves EQUIPPED, and a look worn but not owned falls back to the start\'s', () => {
    for (const tab of LOOK_TABS) {
      const [start, other] = [looksOf(tab).find((i) => i.lock.kind === 'start')!, looksOf(tab).find((i) => i.lock.kind === 'none')!];
      const owns: OutfitView = { ...newSaveView(tab), owned: [other.id] };
      expect(stateOf(owns, start), tab).toBe('worn');
      expect(stateOf(owns, other), tab).toBe('owned');
      const wears: OutfitView = { ...owns, worn: { [tab]: other.id } };
      expect(stateOf(wears, start), tab).toBe('owned');
      expect(stateOf(wears, other), tab).toBe('worn');
      expect(wornOf({ ...newSaveView(tab), worn: { [tab]: other.id } }, tab)!.id, tab).toBe(start.id);
      for (const { name, file } of FILES.filter((f) => tabOn(f.file.elements) === tab)) {
        const tiles = tilesOf(shown(file, { ...wears, picked: start.id }));
        if (!tilesOf(file.elements).some((c) => lineOn(c) !== undefined)) continue;
        expect(tiles.filter((t) => lineOn(t) === `${KEY}equipped`).map(idOn), name).toEqual([other.id]);
      }
    }
    // A land's set: under its lord until the lord falls, then to buy in the Store.
    for (const land of lands) {
      const set = ITEMS.find((i) => i.lock.kind === 'lord' && i.lock.land === land);
      if (set === undefined) continue;
      expect(set.tab).toBe(LORD_TAB);
      expect(stateOf(newSaveView(set.tab), set), set.id).toBe('lord');
      expect(stateOf({ ...newSaveView(set.tab), cleared: { [land.number]: land.levels.length } }, set), set.id).toBe('store');
    }
  });

  it('a new save on every file: the mark of no value in the wallet, the look owned from the start picked and worn, no EQUIP; leaves the file untouched, and a screen opened from outside as its file stands', () => {
    for (const { name, file } of FILES) {
      const copy = structuredClone(file);
      const out = bound('outfitter', file, null, freshRunUi(), true);
      expect(file, name).toEqual(copy);
      expect(out, name).not.toBe(file);
      const tab = tabOn(file.elements)!;
      const start = looksOf(tab).find((i) => i.lock.kind === 'start')!;
      expect(named(out.elements, 'wallet')!.text, name).toBe(NO_VALUE);
      expect(tilesOf(out.elements).filter(isPicked).map(idOn), name).toEqual([start.id]);
      expect(tilesOf(out.elements).filter((t) => !isLocked(t)).map(idOn), name).toEqual([start.id]);
      expect(told(named(out.elements, 'look name')!), name).toBe(nameOf(start.id));
      expect(equipOn(out.elements), name).toBeUndefined();
      expect(footOn(out.elements), name).toEqual([]);
      expect(find(out.elements, (el) => el.role === 'tab' && el.state === 'selected')!.text_key, name).toBe(tabControl(tab));
      expect(bound('outfitter', file, null, freshRunUi(), false), name).toBe(file);
    }
  });

  it('a look turned from its front: the build\'s stand-in for the picture where the plinth is the stand-in\'s own, and nothing else moved; the file as it is at the front, with no picture, on another plinth or with no stand-in at hand', () => {
    expect(STOOD.length).toBeGreaterThan([].length);
    expect(STOOD).toHaveLength(filesOf(STAND.front).length);
    const stood: string[] = [];
    for (const of of FILES) {
      const view = viewOn(of.file.elements), turned: OutfitView = { ...view, turn: turnStepDeg() };
      const front = shown(of.file, view);
      const laid = siblingOf(of)(STAND.turned)!;
      const out = structuredClone(of.file.elements);
      show(out, turned, siblingOf(of));
      if (find(front, isArt) !== null && JSON.stringify(plinthOf(front)) === JSON.stringify(plinthOf(laid.elements))) {
        stood.push(of.moment);
        expect(find(out, isArt), of.name).toBeNull();
        expect(find(out, isStand), of.name).toEqual(find(laid.elements, isStand));
        expect(without(out, isStand), of.name).toEqual(without(front, isArt));
      } else expect(out, of.name).toEqual(front);
      const still = structuredClone(of.file.elements);
      show(still, view, siblingOf(of));
      expect(still, of.name).toEqual(front);
      const bare = structuredClone(of.file.elements);
      show(bare, turned);
      expect(bare, of.name).toEqual(front);
    }
    // Every moment a view asks for that holds a picture stands turned in every file of it (the ring's moment tells no account of its own).
    for (const moment of MOMENTS.filter((m) => filesOf(m).every((f) => momentsOf(viewOn(f.file.elements)).includes(m)))) {
      expect(stood.filter((m) => m === moment), moment).toHaveLength(filesOf(moment).filter((f) => find(f.file.elements, isArt) !== null).length);
    }
    expect(new Set(stood)).toContain(STAND.front);
  });

  it('the stand-in\'s own file: the moment it was laid over with the stand-in for the picture; at the front the binder lays that moment\'s picture back', () => {
    for (const of of STOOD) {
      const base = siblingOf(of)(STAND.front)!;
      expect(without(of.file.elements, isStand), of.name).toEqual(without(base.elements, isArt));
      const view = viewOn(base.elements);
      expect(momentsOf(view), of.name).toContain(STAND.front);
      expect(momentsOf(view), of.name).not.toContain(STAND.turned);
      const out = structuredClone(of.file.elements);
      show(out, view, siblingOf(of));
      expect(out, of.name).toEqual(shown(base, view));
      const kept = structuredClone(of.file.elements);
      show(kept, { ...view, turn: turnStepDeg() }, siblingOf(of));
      expect(kept, of.name).toEqual(shown(of.file, view));
    }
  });
});

/** The controls a composed moment leaves live that the reducer does not take, each with its reason. */
const DEAD: Readonly<Record<string, string>> = {
  back: 'the Back arrow goes to the reducer first (src/ui/road.ts); nothing is open on this screen to close, so the reducer answers null and the road returns to the opener',
};

describe('the road of the Outfitter', () => {
  const bought = (tab: string) => ITEMS.find((i) => i.tab === tab && i.lock.kind === 'none')!;
  it.each(FAMILIES)('every control a composed moment leaves live is taken by press, or is named dead with its reason (%s)', (family) => {
    for (const { name, file } of [...FILES, ...STOOD].filter((f) => f.family === family)) {
      const view = viewOn(file.elements);
      const controls = pressable(file, shown(file, view));
      expect(controls.length, name).toBeGreaterThan([].length);
      expect(unanswered(controls, (id) => road.press(view, id), DEAD), name).toEqual([]);
    }
  });
  it('a tab opens its looks on its first, and the tab open stays as it is; a tile picks its look of the tab', () => {
    const tab = LOOK_TABS[0]!;
    const view: OutfitView = { ...newSaveView(tab), picked: looksOf(tab).at(-1)!.id };
    for (const t of LOOK_TABS) expect(road.press(view, tabControl(t))).toEqual({ kind: 'stay', view: t === tab ? view : { ...view, tab: t, picked: null } });
    for (const item of looksOf(tab)) expect(road.press(view, lookControl(item.id))).toEqual({ kind: 'stay', view: { ...view, picked: item.id } });
    // The weapons' tab is the Store's alone; a look of another tab and a control of another screen are not taken.
    expect(TABS).toContain(FOUND_TAB);
    expect(road.press(view, tabControl(FOUND_TAB!))).toBeNull();
    expect(road.press(view, lookControl(looksOf(LOOK_TABS.at(-1)!)[0]!.id))).toBeNull();
    expect(road.press(view, 'menu.common.cancel')).toBeNull();
    for (const id of Object.keys(DEAD)) expect(road.press(view, id)).toBeNull();
  });
  it('EQUIP asks the account to wear the look picked, by its kind, and stays; only for a look owned and not worn', () => {
    for (const tab of LOOK_TABS) {
      const item = bought(tab);
      const owned = viewOf(item.id, 'owned');
      expect(formOf(owned)).toBe('owned');
      expect(road.press(owned, EQUIP)).toEqual({ kind: 'deed', view: owned, deed: { type: DEED.equipLook, kind: kindOf(tab)!, look: item.id }, then: 'stay' });
      for (const state of ['worn', 'store'] as const) expect(road.press(viewOf(item.id, state), EQUIP), state).toBeNull();
    }
    const lord = ITEMS.find((i) => i.lock.kind === 'lord')!, deed = ITEMS.find((i) => i.lock.kind === 'deed' && i.tab !== FOUND_TAB)!;
    expect(road.press(viewOf(lord.id, 'lord'), EQUIP)).toBeNull();
    expect(road.press(viewOf(deed.id, 'deed'), EQUIP)).toBeNull();
  });
  it('the view of an account: its wallet, its looks, its clears and achievements, the look worn of each kind; the tab and the pick kept', () => {
    const empty = emptyKept();
    expect(road.viewOf(empty)).toEqual({ ...newSaveView(LOOK_TABS[0]!), gold: empty.gold });
    const tab = LOOK_TABS.at(-1)!, item = bought(tab), land = lands[0]!;
    const account = { ...empty, gold: item.price ?? empty.gold, clears: { [land.code!]: land.levels.map((l) => l.level) }, unlocks: { weapons: [], mounts: [], cosmetics: [item.id] }, look: { [kindOf(tab)!]: item.id } };
    const view = road.viewOf(account, { ...newSaveView(tab), picked: item.id });
    expect(view).toEqual({ gold: account.gold, tab, picked: item.id, owned: [item.id], cleared: { [land.number]: land.levels.length }, deeds: {}, worn: { [tab]: item.id } });
    expect(wornOf(view, tab)!.id).toBe(item.id);
    expect(stateOf(view, item)).toBe('worn');
    // The deed done, the view made again of the account wears the look: EQUIP is gone.
    const before = road.viewOf({ ...account, look: {} }, view);
    expect(road.press(before, EQUIP)?.kind).toBe('deed');
    expect(road.press(view, EQUIP)).toBeNull();
  });
});
