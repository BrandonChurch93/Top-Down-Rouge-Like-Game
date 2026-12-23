// SCREENS-menus.md:505,565. A named picture well is not a picture. Ask for the
// single-picture draw the painter receives (paint.ts), not a plate, icon or label.
import { describe, expect, it } from 'vitest';
import { newAccount } from '../../src/app/save/account';
import { readSaveRules } from '../../src/app/save/numbers';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { TURN, TURNED, turnOf } from '../../src/ui/binders/g2/turn';
import { bind, idOn, isPicked, momentOf, pickedOf, press, STOCK, stockOf, tileControl, tilesOf, viewOf } from '../../src/ui/binders/store';
import type { StoreView } from '../../src/ui/binders/store';
import type { Composed } from '../../src/ui/compose';
import type { LayoutElement } from '../../src/ui/layouts';
import { BANNER_PART } from '../../src/ui/save-banner';
import { blockRect, layoutWindow, referenceWindow, touchMin } from '../../src/ui/window-rule';
import type { Rect } from '../../src/ui/window-rule';
import { carried, composedOf, contextOf } from './binders/g2-kit';

const files = carried('store').filter(f => f.family === 'sideways_phone' && f.size === '_t150');
const layout = layoutWindow(referenceWindow('sideways', { width: 2556, height: 1179 }));
const px = layout.pxPerUnit;
const tab = 'menu.store.tab_dyes';
const original = 'dye_default';
const choices = [
  { id: original, label: 'Original Colours', moment: 'dyes_item_owned_not_approved', tileArt: 'knight' },
  { id: 'dye_steel', label: 'Steel dye', moment: 'dyes_item_short_gold_not_approved', tileArt: 'dye_steel' },
];

function select(id: string): StoreView {
  const opened = press(viewOf(newAccount(readSaveRules())), tab)!.view;
  return id === original ? opened : press(opened, tileControl(id))!.view;
}

function box(el: LayoutElement, parent?: Rect): Rect {
  const [x, y, width, height] = el.box!;
  return parent ? { x: parent.x + x * px, y: parent.y + y * px, width: width * px, height: height * px }
    : blockRect(layout, { x, y, width, height });
}

// Like column-banner.test.ts: use the actual sibling files, the page's banner
// room and the picked row's scroll reach. A turn does not change the stock file.
function show(view: StoreView, trouble: 'other_tab' | null) {
  const moment = momentOf(view, files.map(f => f.moment));
  const of = files.find(f => f.moment === moment)!;
  const requested: string[] = [];
  const room = roomUnderBanner('store', of.file, moment, trouble, key => {
    const sibling = files.find(f => f.moment === key);
    if (sibling) requested.push(sibling.name);
    return sibling?.file ?? null;
  });
  const elements = structuredClone(room.file.elements);
  bind(elements, { ...contextOf('store', of, elements, view), sibling: room.sibling });
  const tiles = tilesOf(elements);
  const tile = tiles.find(isPicked)!;
  const picture = tile.children!.find(k => k.picture !== undefined)!;
  const first = composedOf(of.file, elements);
  const reach = first.controls.find(c => c.id === tile.control)!.reach ?? 0;
  const page = composedOf(of.file, elements, { scroll: { [STOCK]: reach } });
  const chosen = page.controls.find(c => c.id === tile.control)!;
  const preview = elements.find(e => e.name.startsWith(TURNED.art) || e.name === TURNED.name)!;
  return { of, requested, elements, tiles, picture, page, chosen, preview, well: box(picture, chosen.drawn) };
}

const inside = (r: Rect, b: Rect) => r.width > 0 && r.height > 0 && r.x >= b.x - 1e-6 && r.y >= b.y - 1e-6
  && r.x + r.width <= b.x + b.width + 1e-6 && r.y + r.height <= b.y + b.height + 1e-6;
const labelled = (page: Composed, label: string, region: Rect) => page.items.some(i =>
  i.kind === 'text' && i.text === label && i.alpha > 0 && inside(i.rect, region));

// No neighbouring mark and no reuse of the single Loadout plinth painting
// as a dye or a new angle. This checks draw instructions, not decoded pixels.
function images(page: Composed, region: Rect): string[] {
  return page.items.flatMap(i => i.kind === 'rect' && i.alpha > 0 && i.art?.address && i.art.darken < 1
    && i.art.address !== 'assets/pictures/knight.webp' && inside(i.rect, region)
    && (!i.clip || inside(i.rect, i.clip)) ? [i.art.address] : []);
}

for (const trouble of [null, 'other_tab'] as const) for (const { id, label, moment, tileArt } of choices) {
  describe(['Store Dyes', trouble ?? 'calm', id].join(' / '), () => {
    const view = select(id);
    const front = show(view, trouble);
    const turned = press(view, TURN.right)!.view;
    const after = show(turned, trouble);

    it('keeps the selected stock row, name and live controls in view', () => {
      const { of, elements, page, tiles, chosen, picture, well, preview } = front;
      expect(of.name).toBe(moment + '_sideways_phone_t150.json');
      expect(pickedOf(view)?.id).toBe(id);
      expect(tiles.map(idOn)).toEqual(stockOf(view).map(item => item.id));
      expect(tiles.filter(isPicked).map(idOn)).toEqual([id]);
      expect(elements.find(e => e.name === 'selected thing')?.name_id).toBe(id);
      expect(picture.picture).toBe('art/cache/' + tileArt + '.webp');
      expect(preview.picture).toBe('art/cache/' + id + '.webp');
      expect(chosen).toMatchObject({ id: tileControl(id), list: STOCK, enabled: true, unseen: false });
      expect(press(view, chosen.id)?.view.picked).toBe(id);
      expect(inside(chosen.drawn, page.scrolls.find(s => s.name === STOCK)!.rect)).toBe(true);
      expect(inside(well, chosen.drawn)).toBe(true);
      expect(chosen.hit.height).toBeGreaterThanOrEqual(touchMin(of.file.shape).height * px - 1e-6);
      expect(labelled(page, label, chosen.drawn)).toBe(true);
      const card = box(elements.find(e => e.name === 'card preview')!);
      expect(inside(box(preview), card)).toBe(true);
      expect(labelled(page, label, card)).toBe(true);
      const live = page.controls.filter(c => c.enabled && !c.unseen).map(c => c.id);
      expect(live).toEqual(expect.arrayContaining([tab, TURN.left, TURN.right]));
      expect(live.includes('menu.save.take_over')).toBe(trouble !== null);
      expect(elements.filter(e => e.part === BANNER_PART)).toHaveLength(trouble ? 1 : 0);
    });

    it('takes one right turn from the front with the real sibling and keeps the choice', () => {
      expect(turnOf(view)).toBe(0);
      expect(turnOf(turned)).toBe(45);
      expect(after.requested).toContain('preview_turned_sideways_phone_t150.json');
      expect(after.tiles.filter(isPicked).map(idOn)).toEqual([id]);
      expect(after.elements.find(e => e.name === 'selected thing')?.name_id).toBe(id);
      expect(turnOf(press(turned, TURN.left)!.view)).toBe(0);
    });

    it('draws the selected tile picture inside its child box', () => {
      expect(images(front.page, front.well)).not.toHaveLength(0);
    });
    it('draws the selected look in the front preview', () => {
      expect(images(front.page, box(front.preview))).not.toHaveLength(0);
    });
    it('draws a different view of the selected look after the turn', () => {
      const before = images(front.page, box(front.preview));
      expect(images(after.page, box(after.preview)).filter(address => !before.includes(address))).not.toHaveLength(0);
    });
  });
}
