// SCREENS-menus.md:565, GAME-PLAN-catalogue.md:58–85. Phase 2: test the
// composed stand, not filenames, decorative plates or the final paintings.
import { expect, it } from 'vitest';
import { plinthTurn, turnedBy, turnRateDegPerS } from '../../src/app/inputs/plinth-turn';
import { newAccount } from '../../src/app/save/account';
import { readSaveRules } from '../../src/app/save/numbers';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { TURN, TURNED, turnOf, turnStepDeg } from '../../src/ui/binders/g2/turn';
import {
  bind, deedTarget, formOf, idOn, isPicked, kindOf, momentOf, pickedOf, press, STOCK, stockOf,
  tabControl, tileControl, tilesOf, viewOf,
} from '../../src/ui/binders/store';
import type { StoreView } from '../../src/ui/binders/store';
import type { Composed } from '../../src/ui/compose';
import type { LayoutElement } from '../../src/ui/layouts';
import { blockRect, layoutWindow, referenceWindow } from '../../src/ui/window-rule';
import type { Rect } from '../../src/ui/window-rule';
import { carried, composedOf, contextOf, G2_READS_FILES_MS } from './binders/g2-kit';
import { RIDES_LOOP_MS } from './fit/patience';

const phone = carried('store').filter(f => f.family === 'sideways_phone');
const layout = layoutWindow(referenceWindow('sideways', { width: 2556, height: 1179 }));
const account = () => newAccount(readSaveRules());
const open = () => press(viewOf(account()), tabControl('dyes'))!.view;
const pick = (id: string) => press(open(), tileControl(id))!.view;
const preview = (e: LayoutElement) => e.name.startsWith(TURNED.art) || e.name === TURNED.name;
const picture = (row: LayoutElement) => row.children!.find(k => k.picture !== undefined)!;
const inside = (a: Rect, b: Rect) => a.width > 0 && a.height > 0 && a.x >= b.x - 1e-6 && a.y >= b.y - 1e-6
  && a.x + a.width <= b.x + b.width + 1e-6 && a.y + a.height <= b.y + b.height + 1e-6;

function paint(view: StoreView, size = '_t150', trouble: 'other_tab' | 'storage' | null = null) {
  const available = phone.filter(f => f.size === size);
  const moment = momentOf(view, available.map(f => f.moment));
  const of = available.find(f => f.moment === moment)!;
  const room = roomUnderBanner('store', of.file, moment, trouble,
    key => available.find(f => f.moment === key)?.file ?? null);
  const elements = structuredClone(room.file.elements);
  bind(elements, { ...contextOf('store', of, elements, view), sibling: room.sibling });
  const selected = tilesOf(elements).find(isPicked)!;
  const compose = (offset: number) => composedOf(room.file, elements, { scroll: { [STOCK]: offset } });
  const chosen = (page: Composed) => page.controls.find(c => c.id === selected.control)!;
  const offset = chosen(compose(0)).reach ?? 0;
  const page = compose(offset);
  const row = chosen(page).drawn;
  const stock = picture(selected);
  const stand = elements.find(preview);
  const [x, y, width, height] = stock.box!;
  const px = layout.pxPerUnit;
  const tile = { x: row.x + x * px, y: row.y + y * px, width: width * px, height: height * px };
  const frame = page.scrolls.find(s => s.name === STOCK)!.rect;

  // A negative control on this very file. Leave every plate, highlight, name,
  // tag, kit part and sibling in place. Only the figure's children go away.
  function figure(place: 'tile' | 'stand') {
    const well = place === 'tile' ? stock : stand!;
    const [x, y, width, height] = well.box!;
    const bounds = place === 'tile' ? tile : blockRect(layout, { x, y, width, height });
    const held = well.children;
    well.children = [];
    const bare = compose(offset);
    well.children = held;
    expect(page.controls.map(c => [c.id, c.enabled, c.hit])).toEqual(bare.controls.map(c => [c.id, c.enabled, c.hit]));
    const faces = (p: Composed) => p.items.flatMap(i =>
      (i.kind === 'ellipse' || i.kind === 'rect') && i.fill && i.fill.alpha * i.alpha > 0 && !i.piece && !i.art
        ? [{ shape: i.kind, rect: i.rect, colour: i.fill.color, clip: i.clip }] : []);
    const left = new Map<string, number>();
    for (const i of faces(bare)) {
      const key = JSON.stringify(i);
      left.set(key, (left.get(key) ?? 0) + 1);
    }
    const marks = faces(page).filter(i => {
      const key = JSON.stringify(i);
      const count = left.get(key) ?? 0;
      if (!count) return true;
      left.set(key, count - 1);
      return false;
    });
    for (const i of marks) {
      expect(inside(i.rect, bounds)).toBe(true);
      if (i.clip) expect(inside(i.rect, i.clip)).toBe(true);
      if (place === 'tile') expect(inside(i.rect, frame)).toBe(true);
    }
    return {
      bounds,
      palette: [...new Set(marks.map(i => i.colour))].sort((a, b) => a - b),
      pose: marks.map(i => [i.shape, i.rect.x - bounds.x, i.rect.y - bounds.y, i.rect.width, i.rect.height]),
    };
  }
  return { elements, page, selected, stand, frame, row, tile, figure };
}

it('stock and live arrows keep their selection through a turn and a tab change', () => {
  const view = pick('dye_steel');
  const right = press(view, TURN.right)!.view;
  const shown = paint(right);
  expect(stockOf(view)).toHaveLength(24);
  expect(tilesOf(shown.elements).map(idOn)).toEqual(stockOf(view).map(i => i.id));
  expect(idOn(shown.selected)).toBe('dye_steel');
  expect(inside(shown.tile, shown.row) && inside(shown.row, shown.frame)).toBe(true);
  const live = shown.page.controls.filter(c => c.enabled && !c.unseen).map(c => c.id);
  expect(live).toEqual(expect.arrayContaining([TURN.left, TURN.right, tileControl('dye_steel')]));
  expect(turnOf(right)).toBe(turnStepDeg());
  const back = press(press(right, tabControl('armour'))!.view, tabControl('dyes'))!.view;
  expect(turnOf(back)).toBe(turnOf(right));
  expect(turnOf(press(back, TURN.left)!.view)).toBe(0);
}, G2_READS_FILES_MS);

it('the compact locked card omits only its undersized preview', () => {
  const locked = pick('dye_galaxy');
  expect(formOf(locked)).toBe('deed');
  const compact = paint(locked);
  expect(compact.stand).toBeUndefined();
  expect(compact.elements.find(e => e.name === 'selected thing')?.name_id).toBe('dye_galaxy');
  expect(inside(compact.tile, compact.row)).toBe(true);
  expect(paint(locked, '_t125').stand).toBeDefined();
}, G2_READS_FILES_MS);

it('every dye has its own mounted colours in both the stock well and the preview', () => {
  const tones = new Set<string>();
  for (const item of stockOf(open())) {
    const shown = paint(pick(item.id), '_t125');
    expect(idOn(shown.selected)).toBe(item.id);
    const tile = shown.figure('tile');
    const stand = shown.figure('stand');
    expect(tile.palette.length, item.id).toBeGreaterThan(5);
    expect(stand.palette, item.id).toEqual(expect.arrayContaining(tile.palette));
    tones.add(JSON.stringify(tile.palette));
  }
  expect(tones.size).toBe(24);
}, RIDES_LOOP_MS);

it('Original Colours keeps worn armour while Steel changes its plate and edging', () => {
  const base = open();
  const rider = account();
  const armour = 'armour_lion_knight';
  rider.unlocks.cosmetics.push(armour);
  rider.look[kindOf('armour')!] = armour;
  const before = structuredClone(rider);
  const worn = viewOf(rider, base);
  const steel = press(worn, tileControl('dye_steel'))!.view;
  const original = paint(worn).figure('stand').palette;
  expect(original).not.toEqual(paint(base).figure('stand').palette);
  const silver = paint(steel).figure('stand').palette;
  expect(original.filter(c => !silver.includes(c)).length).toBeGreaterThanOrEqual(2);
  expect(silver.filter(c => !original.includes(c)).length).toBeGreaterThanOrEqual(2);
  expect(rider).toEqual(before);
}, G2_READS_FILES_MS);

it('both arrows visit eight distinct poses in the same preview box and wrap', () => {
  let view = open();
  const front = paint(view).figure('stand');
  const poses = [front.pose];
  for (let i = 1; i < 8; i++) {
    view = press(view, TURN.right)!.view;
    const shown = paint(view);
    const turned = shown.figure('stand');
    expect(turned.bounds).toEqual(front.bounds);
    expect(turned.palette.length).toBeGreaterThan(5);
    expect(shown.page.items.some(it => it.kind === 'text' && it.text === 'TURNED')).toBe(false);
    poses.push(turned.pose);
  }
  expect(new Set(poses.map(p => JSON.stringify(p))).size).toBe(8);
  view = press(view, TURN.right)!.view;
  expect(turnOf(view)).toBe(0);
  for (const pose of [...poses].reverse()) {
    view = press(view, TURN.left)!.view;
    expect(paint(view).figure('stand').pose).toEqual(pose);
  }
}, RIDES_LOOP_MS);

it('a held stick moves between stops and a tap snaps in the chosen direction', () => {
  let view = pick('dye_fire');
  const stick = plinthTurn({
    turn(deg) { view = turnedBy(view, deg); return true; },
    tap(way) { view = press(view, way > 0 ? TURN.right : TURN.left)!.view; return true; },
    calm: () => false, dead: () => 0, controls: () => [], rests: () => false,
  });
  const stepMs = 1000 * turnStepDeg() / turnRateDegPerS();
  stick.frame(0, 1);
  stick.frame(stepMs / 4, 1);
  const quarter = paint(view).figure('stand');
  stick.frame(stepMs / 2, 1);
  stick.frame(stepMs, 0);
  expect(turnOf(view)).toBeCloseTo(turnStepDeg() / 2);
  expect(turnOf(press(view, TURN.left)!.view)).toBe(0);
  expect(turnOf(press(view, TURN.right)!.view)).toBe(turnStepDeg());
  expect(paint(view).figure('stand').pose).not.toEqual(quarter.pose);
}, G2_READS_FILES_MS);

it('an earned Galaxy keeps its local drawing inside both stock wells under a storage banner at 100%', () => {
  const locked = pick('dye_galaxy');
  const lock = pickedOf(locked)!.lock;
  if (lock.kind !== 'deed') throw new Error('Expected an achievement dye');
  const earned = { ...locked, deeds: { [lock.deed]: deedTarget(lock.deed)! } };
  expect(formOf(earned)).toBe('owned');
  const calm = paint(earned, '');
  const warned = paint(earned, '', 'storage');
  expect(warned.tile.height).toBeLessThan(calm.tile.height);
  expect(picture(warned.selected).children).toEqual(picture(calm.selected).children);
  for (const shown of [calm, warned]) {
    expect(idOn(shown.selected)).toBe('dye_galaxy');
    expect(shown.figure('tile').palette.length).toBeGreaterThan(5);
  }
}, G2_READS_FILES_MS);

it('takeover leaves the selected figure inside the stock clip and the card', () => {
  const view = pick('dye_steel');
  const shown = paint(view, '_t150', 'other_tab');
  expect(shown.page.controls.some(c => c.id === 'menu.save.take_over' && c.enabled)).toBe(true);
  expect(shown.figure('tile').palette.length).toBeGreaterThan(5);
  expect(shown.figure('stand').palette).toEqual(paint(view).figure('stand').palette);
}, G2_READS_FILES_MS);

it('the compact omission still paints the locked stock figure without buying it', () => {
  const locked = pick('dye_galaxy');
  const compact = paint(locked);
  expect(pickedOf(locked)?.id).toBe('dye_galaxy');
  expect(compact.figure('tile').palette.length).toBeGreaterThan(5);
  expect(formOf(locked)).toBe('deed');
}, G2_READS_FILES_MS);
