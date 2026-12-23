// Catalogue CO8-1..6. Exercise the actual stock, press path and dressed files;
// a correct name, art address or selection rim is not evidence of a cloth.
import { expect, it } from 'vitest';
import { newAccount } from '../../src/app/save/account';
import { readSaveRules } from '../../src/app/save/numbers';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { TURN, TURNED, turnOf } from '../../src/ui/binders/g2/turn';
import * as stable from '../../src/ui/binders/stable';
import {
  bind, BUY, formOf, idOn, isPicked, ITEMS, kindOf, momentOf, pickedOf, press,
  STOCK, stockOf, tabControl, tileControl, tilesOf, viewOf,
} from '../../src/ui/binders/store';
import type { StoreView } from '../../src/ui/binders/store';
import type { LayoutElement } from '../../src/ui/layouts';
import { blockRect, layoutWindow, referenceWindow } from '../../src/ui/window-rule';
import { words } from '../../src/ui/words';
import { carried, composedOf, contextOf, TEXT_SIZES } from './binders/g2-kit';
import { RIDES_LOOP_MS } from './fit/patience';

const cloths = ITEMS.filter(i => i.tab === 'horse_cloth');
const phone = carried('store').filter(f => f.family === 'sideways_phone');
const account = () => newAccount(readSaveRules());
const open = (a = account()) => press(viewOf(a), tabControl('horse_cloth'))!.view;
const choose = (v: StoreView, index: number) => press(v, tileControl(cloths[index]!.id))!.view;
const preview = (e: LayoutElement) => e.name.startsWith(TURNED.art) || e.name === TURNED.name;
const details = (well: LayoutElement) => well.children?.filter(k => k.box && k.fill) ?? [];

function show(v: StoreView, size = '_t150', storage = false, omit = false) {
  const forms = phone.filter(f => f.size === size);
  const moment = momentOf(v, forms.map(f => f.moment));
  const of = forms.find(f => f.moment === moment)!;
  const room = roomUnderBanner('store', of.file, moment, storage ? 'storage' : null,
    key => forms.find(f => f.moment === key)?.file ?? null);
  const elements = structuredClone(room.file.elements.filter(e => !omit || !preview(e)));
  const frame = elements.find(preview)?.box?.slice();
  bind(elements, { ...contextOf('store', of, elements, v), sibling: room.sibling });
  const selected = tilesOf(elements).find(isPicked)!;
  const tile = selected.children!.find(k => k.picture !== undefined)!;
  const stand = elements.find(preview);
  const compose = (offset: number) => composedOf(room.file, elements, { scroll: { [STOCK]: offset } });
  const control = (page: ReturnType<typeof compose>) => page.controls.find(c => c.id === selected.control)!;
  const reach = control(compose(0)).reach ?? 0;
  const page = compose(reach);
  return { elements, tile, stand, selected, page, reach, frame, row: control(page), compose };
}

// Read the actual seam: centre offsets in units of one stitch, not the
// element's label. Changes of scale or row width must not change the motif.
const designs = [
  ['crimson_sunbursts', '#b51e36', '#ffd467', 'rays'],
  ['midnight_chevrons', '#182957', '#d3e0ec', 'v'],
  ['pine_leaves', '#14533e', '#efc65b', 'leaves'],
  ['amber_steps', '#dc962e', '#302b2b', 'stairs'],
  ['ivory_loops', '#ffeaca', '#095458', 'loops'],
  ['copper_lozenges', '#514966', '#e29260', 'diamonds'],
] as const;

for (const [index, [name, ground, silk, pattern]] of designs.entries()) {
  it('fits ' + name + ' to both wells', () => {
    const v = choose(open(), index);
    expect(pickedOf(v)?.id).toBe('horse_cloth_' + name);
    const { tile, stand, page } = show(v);
    for (const well of [tile, stand!]) {
      expect(well.clip && details(well).length > 0, 'missing mounted cloth').toBe(true);
      const stitches = details(well).filter(m => m.fill === silk);
      expect(details(well).some(m => m.fill === ground)).toBe(true);
      expect(stitches.length).toBeGreaterThanOrEqual(6);
      const boxes = stitches.map(s => s.box!);
      const centres = boxes.map(([x, y, w, h]) => [x + w / 2, y + h / 2]);
      const rows = new Set(centres.map(c => c[1]!.toFixed(4)));
      const vertical = boxes.filter(b => b[3]! > b[2]! * 1.5);
      const wide = boxes.filter(b => b[2]! > b[3]! * 1.5);
      if (pattern === 'rays') {
        expect(stitches.filter(s => s.shape === 'ellipse').length).toBeGreaterThanOrEqual(6);
        expect(vertical.length && wide.length).toBeTruthy();
        expect(rows.size).toBeGreaterThanOrEqual(3);
      } else if (pattern === 'v' || pattern === 'diamonds') {
        // A low V descends then climbs; the lozenge closes above it.
        const points = centres.filter((_, i) => boxes[i]![2]! < well.box![2]! / 8);
        const [a, b, c] = points;
        expect(a![0]! < b![0]! && b![0]! < c![0]! && a![1]! < b![1]! && c![1]! < b![1]!).toBe(true);
        if (pattern === 'diamonds') {
          expect(points[3]![0]).toBeCloseTo(b![0]!);
          expect(points[3]![1]).toBeLessThan(a![1]!);
        } else expect(wide.length).toBeGreaterThan(0);
      } else if (pattern === 'leaves') {
        expect(vertical.length).toBeGreaterThan(0);
        expect(stitches.filter(s => s.shape === 'ellipse').length).toBeGreaterThanOrEqual(4);
        expect(rows.size).toBeGreaterThan(1);
      } else if (pattern === 'stairs') {
        expect(stitches.every(s => s.shape === 'rect')).toBe(true);
        expect(vertical.length && wide.length).toBeTruthy();
        expect(rows.size).toBeGreaterThanOrEqual(3);
      } else {
        expect(stitches.every(s => s.shape === 'ellipse')).toBe(true);
        for (const [x, y, w, h] of boxes) {
          expect(details(well).some(m => m.fill === ground && m.box![2]! < w && m.box![3]! < h &&
            Math.abs(m.box![0]! + m.box![2]! / 2 - x - w / 2) < 0.001 &&
            Math.abs(m.box![1]! + m.box![3]! / 2 - y - h / 2) < 0.001)).toBe(true);
        }
      }
    }
    expect(page.items.some(m => (m.kind === 'rect' || m.kind === 'ellipse') &&
      m.fill?.color === parseInt(silk.slice(1), 16) && m.alpha > 0)).toBe(true);
  }, RIDES_LOOP_MS);
}

it('keeps stock crimson off sale and previews without changing equipment or wallet', () => {
  const a = account();
  a.gold = 1000;
  a.look[kindOf('horse_cloth')!] = cloths[2]!.id;
  a.unlocks.cosmetics.push(cloths[2]!.id);
  const before = structuredClone(a), v = open(a);
  expect(stockOf(v)).toEqual(cloths);
  expect(cloths).toHaveLength(6);
  expect(formOf(v)).toBe('owned');
  expect(press(v, BUY)).toBeNull();
  expect(formOf(choose(v, 5))).toBe('buy');
  const original = show(v), copper = show(choose(v, 5));
  expect(a).toEqual(before);
  expect(details(original.stand!).some(m => m.fill === designs[0][2]), 'missing stock sun').toBe(true);
  expect(details(copper.stand!).some(m => m.fill === designs[5][2])).toBe(true);
}, RIDES_LOOP_MS);

it('uses the loadout not the first unlock, Stable stall or stale Store view', () => {
  const a = account();
  a.unlocks.mounts.push(...stable.MOUNTS.map(m => m.id));
  a.unlocks.cosmetics.push('armour_lion_knight', 'dye_fire');
  a.look[kindOf('armour')!] = 'armour_lion_knight';
  a.look[kindOf('dyes')!] = 'dye_fire';
  a.loadout = { starter: 'greatsword', mount: 'mount_giant_boar' };
  const stall = stable.press(stable.viewOf(a), stable.mountControl('mount_gryphon'))!.view;
  expect(stable.pickedOf(stall)?.id).toBe('mount_gryphon');
  expect(stable.riddenOf(stall)?.id).toBe('mount_giant_boar');
  const old = choose(open(a), 3);
  const coats = new Set<string>();
  for (const mount of stable.MOUNTS) {
    a.loadout.mount = mount.id;
    const before = structuredClone(a);
    const { stand, tile } = show(viewOf(a, old));
    for (const well of [tile, stand!]) {
      const colours = details(well).map(m => m.fill);
      expect(colours.includes('#d1581e'), 'missing mounted rider').toBe(true);
      expect(colours).toContain('#b51e36');
      expect(colours).toContain(designs[3][2]);
      if (mount.id === 'mount_giant_boar') expect(colours).toContain('#fff0cf');
      if (mount.id === 'mount_gryphon') expect(colours).toContain('#abb9c9');
    }
    coats.add(JSON.stringify(details(stand!)));
    expect(a).toEqual(before);
  }
  expect(coats.size).toBe(stable.MOUNTS.length);
}, RIDES_LOOP_MS);

it('rotates the dressed mount at eight stops and returns to the same cloth and frame', () => {
  let v = choose(open(), 1);
  const first = show(v), poses = new Set<string>();
  for (let i = 0; i < 8; i++) {
    const { stand, tile, page } = show(v);
    expect(turnOf(v)).toBe(i * 45);
    expect(details(stand!).some(m => m.fill === designs[1][1]), 'missing turning cloth').toBe(true);
    expect(stand!.box).toEqual(first.frame);
    expect(details(tile)).toEqual(details(first.tile));
    expect(page.items.some(m => m.kind === 'text' && m.text === 'TURNED')).toBe(false);
    poses.add(JSON.stringify(details(stand!).map(m => m.box)));
    v = press(v, TURN.right)!.view;
  }
  expect(poses.size).toBe(8);
  expect(turnOf(v)).toBe(0);
  expect(details(show(v).stand!)).toEqual(details(first.stand!));
  expect(show(press(v, TURN.left)!.view, '_t150', false, true).stand).toBeUndefined();
}, RIDES_LOOP_MS);

it('keeps the held NEW tag and scrolled stitches inside the final phone row across reflow', () => {
  const a = account(), id = cloths[5]!.id;
  a.unlocks.cosmetics.push(id);
  const fresh = { ...open(a), fresh: [id] };
  const held = { ...choose(fresh, 5), fresh: [] };
  expect(held.tagged).toContain(id);
  let scrolled = false;
  const layout = layoutWindow(referenceWindow('sideways', { width: 2556, height: 1179 }));
  const k = layout.pxPerUnit;
  type Box = { x: number; y: number; width: number; height: number };
  const at = (origin: Box, child: LayoutElement): Box => {
    const [x, y, width, height] = child.box!;
    return { x: origin.x + x! * k, y: origin.y + y! * k, width: width! * k, height: height! * k };
  };
  const inside = (r: Box, b: Box) => r.x >= b.x - 0.01 && r.y >= b.y - 0.01 &&
    r.x + r.width <= b.x + b.width + 0.01 && r.y + r.height <= b.y + b.height + 0.01;
  const separate = (r: Box, b: Box) => r.x + r.width <= b.x || b.x + b.width <= r.x ||
    r.y + r.height <= b.y || b.y + b.height <= r.y;
  const matches = (r: Box, b: Box) => inside(r, b) && inside(b, r);
  for (const size of TEXT_SIZES) {
    let calm: unknown;
    for (const storage of [false, true, false]) {
      const { page, tile, selected, row, reach, compose, elements } = show(held, size, storage);
      expect(tile.clip && details(tile).length > 0, 'missing fitted thumbnail').toBe(true);
      expect(idOn(selected)).toBe(id);
      expect(row.enabled && !row.unseen).toBe(true);
      scrolled ||= reach > 0;
      const well = at(row.drawn, tile);
      const [x, y, width, height] = elements.find(e => e.name === STOCK)!.box!;
      const frame = blockRect(layout, { x: x!, y: y!, width: width!, height: height! });
      const scroll = page.scrolls.find(s => s.name === STOCK);
      if (reach > 0) expect(scroll!.at).toBeGreaterThan(0);
      const line = selected.children!.find(c => c.children?.some(b => b.part === 'tag.new'))!;
      const badge = at(at(row.drawn, line), line.children!.find(c => c.part === 'tag.new')!);
      const tags = page.items.filter(m => m.kind === 'text' && m.text === words('menu.main.new'));
      expect(tags).toHaveLength(2);
      expect(tags.filter(t => inside(t.rect, row.drawn))).toHaveLength(1);
      const tab = page.controls.find(c => c.id === tabControl('horse_cloth'))!.drawn;
      expect(tags.filter(t => !separate(t.rect, tab))).toHaveLength(1);

      // Subtract an otherwise identical composition without this thumbnail.
      // This leaves multiplicities intact even when other wells use the same ink.
      const copper = (p: typeof page) => p.items.filter(m => (m.kind === 'ellipse' || m.kind === 'rect') &&
        m.fill?.color === 0xe29260);
      const remaining = copper(page);
      const key = (m: typeof remaining[number]) => JSON.stringify([m.kind, m.rect, m.alpha, m.clip,
        m.kind === 'ellipse' || m.kind === 'rect' ? m.fill : null]);
      const children = tile.children!;
      try {
        tile.children = [];
        const bare = compose(reach);
        expect(bare.controls.map(c => [c.id, c.enabled, c.hit])).toEqual(page.controls.map(c => [c.id, c.enabled, c.hit]));
        for (const other of copper(bare)) {
          const i = remaining.findIndex(m => key(m) === key(other));
          expect(i).toBeGreaterThanOrEqual(0);
          remaining.splice(i, 1);
        }
      } finally {
        tile.children = children;
      }
      const stitches = details(tile).filter(m => m.fill === '#e29260');
      expect(stitches).toHaveLength(40);
      expect(remaining).toHaveLength(40);
      const geometry = [row.drawn, well, frame, badge, reach, remaining.map(key)];
      if (!storage) {
        if (calm === undefined) calm = geometry;
        else expect(geometry).toEqual(calm);
      }
      for (const stitch of stitches) {
        const expected = at(well, stitch);
        expect(stitch.shape).toBe('ellipse');
        const i = remaining.findIndex(m => m.kind === stitch.shape && matches(expected, m.rect));
        expect(i).toBeGreaterThanOrEqual(0);
        const { rect: r, clip, alpha } = remaining.splice(i, 1)[0]!;
        expect(r.width > 0 && r.height > 0 && alpha > 0).toBe(true);
        for (const box of [well, row.drawn, frame, scroll?.rect, clip]) {
          if (box) expect(inside(r, box)).toBe(true);
        }
        expect(separate(r, badge)).toBe(true);
        for (const t of tags) expect(separate(r, t.rect)).toBe(true);
      }
      expect(remaining).toHaveLength(0);
    }
  }
  expect(scrolled).toBe(true);
}, RIDES_LOOP_MS);
