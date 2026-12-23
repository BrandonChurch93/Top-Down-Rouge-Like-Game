// An Armour card names a set, not the rider's current equipment. Check the
// mounted children themselves: an address and a gold rim used to pass alone.
import { expect, it } from 'vitest';
import { turnedBy } from '../../src/app/inputs/plinth-turn';
import { newAccount } from '../../src/app/save/account';
import { readSaveRules } from '../../src/app/save/numbers';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { standDye } from '../../src/ui/binders/g2/store-dye-stand';
import { TURN, TURNED, turnOf, turnStepDeg } from '../../src/ui/binders/g2/turn';
import {
  bind, BUY, formOf, idOn, isPicked, ITEMS, kindOf, momentOf, press, stateOn,
  STOCK, stockOf, tabControl, tileControl, tilesOf, viewOf,
} from '../../src/ui/binders/store';
import type { StoreView } from '../../src/ui/binders/store';
import type { LayoutElement } from '../../src/ui/layouts';
import { words } from '../../src/ui/words';
import { carried, composedOf, contextOf, TEXT_SIZES } from './binders/g2-kit';
import { RIDES_LOOP_MS } from './fit/patience';

const files = carried('store');
const sets = ITEMS.filter(i => i.tab === 'armour');
const account = () => newAccount(readSaveRules());
const open = (a = account()) => press(viewOf(a), tabControl('armour'))!.view;
const pick = (view: StoreView, id: string) => press(view, tileControl(id))!.view;
const picture = (tile: LayoutElement) => tile.children!.find(k => k.picture !== undefined)!;
const preview = (e: LayoutElement) => e.name.startsWith(TURNED.art) || e.name === TURNED.name;

function show(view: StoreView, family = 'computer', size = '', storage = false) {
  const forms = files.filter(f => f.family === family && f.size === size);
  const moment = momentOf(view, forms.map(f => f.moment));
  const of = forms.find(f => f.moment === moment)!;
  const room = roomUnderBanner('store', of.file, moment, storage ? 'storage' : null,
    key => forms.find(f => f.moment === key)?.file ?? null);
  const elements = structuredClone(room.file.elements);
  bind(elements, { ...contextOf('store', of, elements, view), sibling: room.sibling });
  const tiles = tilesOf(elements);
  const selected = tiles.find(isPicked)!;
  const stand = elements.find(preview)!;
  const compose = (offset: number) => composedOf(room.file, elements, { scroll: { [STOCK]: offset } });
  return { tiles, selected, stand, frame: room.file.elements.find(preview)!.box!, compose };
}

function check(well: LayoutElement, id: string, degrees: number, box: number[]) {
  const expected: LayoutElement = { name: id, box };
  standDye(expected, 'dye_default', id, degrees);
  expect(expected.children?.length, id).toBeGreaterThan(0);
  expect(well.clip && well.children?.length, 'missing mounted armour: ' + id).toBeTruthy();
  expect(well.box).toEqual(box);
  expect(well.children, id).toEqual(expected.children);
}

it('shows all nineteen original finishes on the shelf and each selection on the plinth', () => {
  const view = open();
  expect(stockOf(view)).toEqual(sets);
  expect(sets).toHaveLength(19);
  const shelf = show(view).tiles;
  expect(shelf.map(idOn)).toEqual(sets.map(s => s.id));
  const finishes = new Set<string>();
  for (const [i, item] of sets.entries()) {
    const well = picture(shelf[i]!);
    check(well, item.id, 0, well.box!);
    finishes.add(JSON.stringify(well.children!.map(m => m.fill)));
    const chosen = pick(view, item.id);
    const { selected, stand, frame } = show(chosen);
    expect(idOn(selected)).toBe(item.id);
    check(stand, item.id, 0, frame);
    const state = { start: 'owned', lord: 'lord', deed: 'deed', none: 'priced', reveal: 'priced' }[item.lock.kind];
    expect(stateOn(selected)).toBe(state);
    expect(formOf(chosen)).toBe(state === 'priced' ? 'short' : state);
    expect(press(chosen, BUY)).toBeNull();
  }
  expect(finishes.size).toBe(sets.length);
}, RIDES_LOOP_MS);

it('keeps the pick, price and original metals through a save refresh without equipping or spending', () => {
  const a = account();
  const item = sets.find(i => i.id === 'armour_tourney_champion')!;
  a.gold = item.price!;
  a.unlocks.cosmetics.push('armour_lion_knight', 'dye_fire');
  a.look[kindOf('armour')!] = 'armour_lion_knight';
  a.look[kindOf('dyes')!] = 'dye_fire';
  const before = structuredClone(a);
  const view = viewOf(a, pick(open(), item.id));
  expect([view.wornArmour, view.wornDye, view.picked]).toEqual(['armour_lion_knight', 'dye_fire', item.id]);
  const { selected, stand, frame } = show(view);
  check(stand, item.id, 0, frame);
  for (const well of [picture(selected), stand]) {
    expect(well.children!.some(m => m.fill === '#998566')).toBe(true);
    expect(well.children!.some(m => m.fill === '#d1581e')).toBe(false);
  }
  expect(formOf(view)).toBe('buy');
  expect(press(view, BUY)).toMatchObject({ kind: 'open', with: { over: 'store', store: view } });
  expect(a).toEqual(before);
}, RIDES_LOOP_MS);

it('turns only the preview at all eight stops and between them, then returns to the front', () => {
  const id = 'armour_blackwood_weald';
  let view = pick(open(), id);
  const first = show(view);
  const poses = new Set<string>();
  const step = turnStepDeg();
  for (let i = 0; i < 8; i++) {
    const { selected, stand } = show(view);
    check(stand, id, i * step, first.frame);
    expect(picture(selected)).toEqual(picture(first.selected));
    poses.add(JSON.stringify(stand.children!.map(m => m.box)));
    view = press(view, TURN.right)!.view;
  }
  expect(poses.size).toBe(8);
  expect(turnOf(view)).toBe(0);
  expect(show(view).stand).toEqual(first.stand);
  const drag = turnedBy(view, step / 2);
  check(show(drag).stand, id, step / 2, first.frame);
  expect(show(press(drag, TURN.left)!.view).stand).toEqual(first.stand);
}, RIDES_LOOP_MS);

it('keeps earned armour visible with both NEW tags, scrolling and the phone storage warning', () => {
  const id = 'armour_gravewarden';
  const fresh = { ...open(), fresh: [id], owned: [id] };
  const held = { ...pick(fresh, id), fresh: [] };
  expect(held.tagged).toContain(id);
  for (const size of TEXT_SIZES) {
    const calm = show(held, 'sideways_phone', size);
    for (const storage of [false, true]) {
      const { selected, stand, compose } = storage ? show(held, 'sideways_phone', size, true) : calm;
      const well = picture(selected);
      expect(well.clip && well.children?.length, 'missing mounted armour on phone').toBeTruthy();
      expect(idOn(selected)).toBe(id);
      if (size === '') expect(well.children).toEqual(picture(calm.selected).children);
      const reach = compose(0).controls.find(c => c.id === tileControl(id))!.reach!;
      expect(reach).toBeGreaterThan(0);
      const page = compose(reach);
      const row = page.controls.find(c => c.id === tileControl(id))!;
      expect(row.enabled && !row.unseen).toBe(true);
      if (storage) expect(page.controls.some(c => c.id === 'menu.save.retry' && c.enabled)).toBe(true);
      expect(page.items.filter(m => m.kind === 'text' && m.text === words('menu.main.new'))).toHaveLength(2);
      // Remove the thumbnail only: its visible ink goes, the large figure and all hits stay.
      const ink = (p: typeof page) => p.items.filter(m => (m.kind === 'rect' || m.kind === 'ellipse') &&
        m.fill?.color === 0x302e38 && m.alpha > 0);
      const children = well.children;
      well.children = [];
      const bare = compose(reach);
      well.children = children;
      expect(ink(page).length).toBeGreaterThan(ink(bare).length);
      expect(ink(bare).length).toBeGreaterThan(0);
      expect(stand.clip).toBe(true);
      expect(bare.controls).toEqual(page.controls);
    }
  }
}, RIDES_LOOP_MS);
