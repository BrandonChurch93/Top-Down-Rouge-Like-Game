// Exercise the real carried Store, including the defaults whose stock art
// was a separate purple sibling. A changed picture address alone cannot pass.
import { expect, it } from 'vitest';
import { turnedBy } from '../../src/app/inputs/plinth-turn';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { TURN, TURNED, turnOf, turnStepDeg } from '../../src/ui/binders/g2/turn';
import {
  bind, BUY, formOf, idOn, isPicked, momentOf, newSaveView, press, stateOn,
  STOCK, stockOf, tileControl, tilesOf,
} from '../../src/ui/binders/store';
import type { StoreView } from '../../src/ui/binders/store';
import type { LayoutElement } from '../../src/ui/layouts';
import { words } from '../../src/ui/words';
import { carried, composedOf, contextOf, FAMILIES, TEXT_SIZES } from './binders/g2-kit';
import { RIDES_LOOP_MS } from './fit/patience';

const files = carried('store');
const tabs = ['banners', 'card_frames'];
const boar = 'banner_charging_boar', iron = 'card_frame_riveted_iron';
const choose = (tab: string, picked: string): StoreView => ({ ...newSaveView(tab), gold: 0, picked });
const preview = (e: LayoutElement) => e.name.startsWith(TURNED.art) || e.name === TURNED.name;
const picture = (tile: LayoutElement) => tile.children?.find(k => k.picture !== undefined);

function show(view: StoreView, family = 'computer', size = '', storage = false, alone = false) {
  const forms = files.filter(f => f.family === family && f.size === size);
  const moment = momentOf(view, forms.map(f => f.moment));
  const of = forms.find(f => f.moment === moment)!;
  const room = roomUnderBanner('store', of.file, moment, storage ? 'storage' : null,
    key => forms.find(f => f.moment === key)?.file ?? null);
  const elements = structuredClone(room.file.elements);
  bind(elements, { ...contextOf('store', of, elements, view), sibling: alone ? () => null : room.sibling });
  const tiles = tilesOf(elements);
  const selected = tiles.find(isPicked)!;
  const stand = elements.find(preview)!;
  const compose = (offset: number) => composedOf(room.file, elements, { scroll: { [STOCK]: offset } });
  return { tiles, selected, stand, elements, frame: room.file.elements.find(preview)!.box!, compose };
}

function ink(well: LayoutElement | undefined, id: string) {
  expect(well?.clip && well.children?.length, 'missing Store study: ' + id).toBeTruthy();
  const marks = well!.children!;
  const [, , width, height] = well!.box!;
  expect(marks.every(m => {
    const [x, y, w, h] = m.box!;
    return w > 0 && h > 0 && x > 0 && y > 0 && x + w < width && y + h < height &&
      m.control === undefined && m.picture === undefined && m.text === undefined;
  }), id).toBe(true);
  expect(marks.some(m => m.fill === '#000000'), id).toBe(true);
  return marks;
}

function catalogue(tab: string, count: number) {
  const view = newSaveView(tab);
  const items = stockOf(view);
  expect(items).toHaveLength(count);
  const shelf = show(view);
  expect(shelf.tiles.map(idOn)).toEqual(items.map(i => i.id));
  const shapes = new Set<string>(), palettes = new Set<string>();
  for (const [i, item] of items.entries()) {
    const v = choose(tab, item.id);
    const { selected, stand, frame } = show(v);
    const details = ink(stand, item.id);
    const thumb = ink(picture(shelf.tiles[i]!), item.id);
    expect(stand.box).toEqual(frame);
    expect(thumb.map(m => m.fill)).toEqual(details.map(m => m.fill));
    expect(idOn(selected)).toBe(item.id);
    expect(stateOn(selected)).toBe(i === 0 ? 'owned' : 'priced');
    expect(formOf(v)).toBe(i === 0 ? 'owned' : 'short');
    expect(press(v, BUY)).toBeNull();
    shapes.add(JSON.stringify(details.map(m => m.box)));
    palettes.add(JSON.stringify([...new Set(details.map(m => m.fill))].sort()));
    const [, , w, h] = frame;
    const covers = (u: number, v: number) => details.some(m => {
      const [x, y, a, b] = m.box!;
      return x <= u && x + a >= u && y <= v && y + b >= v;
    });
    if (tab === 'card_frames') {
      for (const x of [0.4, 0.5, 0.6]) for (const y of [0.4, 0.5, 0.6]) expect(covers(x * w, y * h), item.id).toBe(false);
    } else {
      const bottom = Math.max(...details.map(m => m.box![1] + m.box![3]));
      expect(covers(w / 2, bottom - h / 50), item.id).toBe(false);
      expect(covers(w / 2, bottom - h / 5), item.id).toBe(true);
    }
  }
  expect(shapes.size).toBe(count);
  expect(palettes.size).toBe(count);
  expect(JSON.stringify(shelf.elements)).not.toContain('PLACEHOLDER ART');
}

it('shows thirteen different charges on shallow swallowtails in stock and on the stand', () => {
  catalogue('banners', 13);
}, RIDES_LOOP_MS);

it('shows seven different open frames, not a tint or a filled card', () => {
  catalogue('card_frames', 7);
}, RIDES_LOOP_MS);

it('turns Charging Boar and Riveted Iron through both arrows and a drag, never the shelf', () => {
  for (const [tab, id] of [['banners', boar], ['card_frames', iron]]) {
    let v = choose(tab, id);
    const front = show(v);
    const poses = new Set<string>();
    for (let i = 0; i < 8; i++) {
      const { stand, tiles } = show(v);
      const details = ink(stand, id);
      expect(stand.box).toEqual(front.frame);
      expect(tiles).toEqual(front.tiles);
      poses.add(JSON.stringify(details.map(m => m.box)));
      v = press(v, TURN.right)!.view;
    }
    expect(poses.size).toBe(8);
    expect(turnOf(v)).toBe(0);
    expect(show(v).stand).toEqual(front.stand);
    const drag = turnedBy(v, turnStepDeg() / 2);
    const alone = show(drag, 'computer', '', false, true);
    expect(ink(alone.stand, id)).toEqual(show(drag).stand.children);
    expect(alone.stand.children).not.toEqual(front.stand.children);
    expect(show(press(drag, TURN.left)!.view).stand).toEqual(front.stand);
  }
}, RIDES_LOOP_MS);

it('keeps all final stock wells inside their rows and the selected study clear of the save notice', () => {
  for (const tab of tabs) for (const family of FAMILIES) for (const size of TEXT_SIZES) {
    const id = stockOf(newSaveView(tab)).at(-1)!.id;
    const view = { ...choose(tab, id), owned: [id], fresh: [id] };
    const calm = show(view, family, size);
    for (const storage of [false, true]) {
      const page = storage ? show(view, family, size, true) : calm;
      ink(page.stand, id);
      expect(page.stand.box).toEqual(page.frame);
      expect(JSON.stringify(page.elements)).not.toContain('PLACEHOLDER ART');
      for (const tile of page.tiles) {
        const well = picture(tile)!;
        ink(well, idOn(tile)!);
        const [x, y, w, h] = well.box!;
        expect(x >= 0 && y >= 0 && x + w <= tile.box![2] && y + h <= tile.box![3]).toBe(true);
      }
      const well = picture(page.selected)!;
      if (family === 'sideways_phone' && size === '') expect(well.children).toEqual(picture(calm.selected)!.children);
      const control = tileControl(id);
      const reach = page.compose(0).controls.find(c => c.id === control)!.reach!;
      const filled = page.compose(reach);
      const row = filled.controls.find(c => c.id === control)!;
      expect(row.enabled && !row.unseen).toBe(true);
      expect(filled.items.filter(m => m.kind === 'text' && m.text === words('menu.main.new'))).toHaveLength(2);
      const marks = well.children;
      well.children = [];
      const bare = page.compose(reach);
      well.children = marks;
      expect(filled.items.length).toBeGreaterThan(bare.items.length);
      expect(filled.controls).toEqual(bare.controls);
    }
  }
}, RIDES_LOOP_MS);
