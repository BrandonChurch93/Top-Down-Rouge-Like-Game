// An icon beside words, an icon alone, and a part mirrored (src/ui/compose.ts; R58 of the kit's painter, the
// lead's mail of Dec 3, 2026, 9:21 AM MT: "an icon beside words lays no box"; O539: no file read `flip`).
// research/round7/compose/SCHEMA.md l.122 to l.124 and l.136, compose.py l.1373 to l.1396: the icon and the words
// are one group; the painter, who alone knows the words' drawn width, places both, so the icon rides on its word.
import './fit/limit-files';
import { describe, expect, it } from 'vitest';
import kitParts from '../../src/data/ui/kit_parts.json';
import rules from '../../src/data/ui/rules.json';
import { compose, iconPart, standInPart, STEPPER_ICONS } from '../../src/ui/compose';
import type { Item } from '../../src/ui/compose';
import { STROKED_ICONS } from '../../src/ui/icon-strokes';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { stateLook } from '../../src/ui/state-look';
import { layoutWindow, referenceInsets, referenceSize } from '../../src/ui/window-rule';
import type { Family } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { everyElement, layoutsOf, screenFolders } from './fit/walk';
import { patience } from './fit/patience';

function composed(file: LayoutFile, cut?: (part: string) => boolean): Item[] {
  const family = file.shape as Family;
  const ref = referenceSize(family);
  const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
  return compose(file, layoutWindow(win), { overScene: false, words, nameOf, deviceScale: win.deviceScale, ...(cut !== undefined ? { cut } : {}) }).items;
}
const sameBox = (a: Item, b: Item): boolean => a.rect.x === b.rect.x && a.rect.y === b.rect.y && a.rect.width === b.rect.width && a.rect.height === b.rect.height;
const wordOf = (el: LayoutElement): string | null => (el.text !== undefined ? el.text : el.text_key !== undefined ? words(el.text_key, el.vars) : el.name_id !== undefined ? nameOf(el.name_id) : null);
const shown = (el: LayoutElement, outer: readonly LayoutElement[]): boolean => el.hidden !== true && !outer.some((o) => o.hidden === true);
const cuts = (el: LayoutElement): boolean => el.clip !== undefined && el.clip !== false;
const SIDES = ['right', 'top'];
const INSET = (rules as unknown as { label_inset_pt: number }).label_inset_pt;
const near = (a: number, b: number): boolean => Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(a), Math.abs(b));

describe('an icon beside words', () => {
  it('in every carried file: the icon rides on its word with the file\'s height, gap and side; no icon beside words is lost where no pane cuts', () => {
    let asked = 0, laid = 0, noGap = 0;
    const names = new Set<string>();
    for (const screen of screenFolders()) for (const { file, name } of layoutsOf(screen)) {
      // What the file asks, by word and icon: the icon's height and gap in the layout's units, and its side.
      const want = new Map<string, { h: number; gap: number; side: string }[]>();
      let whole = true, here = 0;
      for (const { el, outer } of everyElement(file)) {
        if (!shown(el, outer)) continue;
        if (cuts(el) || outer.some(cuts) || el.dim !== undefined) whole = false;
        const word = wordOf(el);
        if (el.icon === undefined || word === null || el.size === undefined) continue;
        const key = `${iconPart(el.icon)}\n${word}`;
        if (!want.has(key)) want.set(key, []);
        want.get(key)!.push({ h: el.icon_h ?? (el.box?.[3] ?? 0) / 2, gap: el.gap ?? INSET, side: el.icon_side !== undefined && SIDES.includes(el.icon_side) ? el.icon_side : 'left' });
        if (el.gap === undefined) noGap += 1;
        here += 1;
      }
      asked += here;
      let found = 0;
      for (const item of composed(file)) {
        if (item.kind !== 'text' || item.icon === undefined) continue;
        const b = item.icon, where = `${screen}/${name} "${item.text.slice(0, 30)}" ${b.piece.part}`;
        const rows = want.get(`${b.piece.part}\n${item.text}`);
        expect(rows, `${where}: asked by the file`).toBeDefined();
        expect(b.piece.unit, `${where}: the piece tells its unit`).toBeDefined();
        const unit = b.piece.unit!;
        expect(rows!.some((r) => near(b.h, r.h * unit) && near(b.gap, r.gap * unit) && b.side === r.side), `${where}: height ${b.h / unit}, gap ${b.gap / unit}, side ${b.side} of ${JSON.stringify(rows)}`).toBe(true);
        expect(b.h > 0 && b.gap >= 0, where).toBe(true);
        names.add(b.piece.part);
        found += 1;
      }
      laid += found;
      // Where no pane cuts and no layer covers, every icon the file asks beside words is laid.
      if (whole) expect(found, `${screen}/${name}`).toBe(here);
      else expect(found, `${screen}/${name}`).toBeLessThanOrEqual(here);
    }
    expect(laid).toBeGreaterThan(0);
    expect(noGap).toBeGreaterThan(0);
    console.log(`compose-icon: ${laid} icons beside words laid of ${asked} asked (the rest out of a pane's sight), ${names.size} names; ${noGap} elements name no gap`);
  }, patience('iconOnWord'));

  it('in every carried file: an icon alone has its own box with the colour of its strokes; a part the file mirrors says so, and no other does', () => {
    let alone = 0, flipped = 0, flipAsked = 0;
    for (const screen of screenFolders()) for (const { file, name } of layoutsOf(screen)) {
      const icons = new Set<string>();
      // How many elements ask each part at each turn ("" for none), and how many items lay it so.
      const want = new Map<string, number>(), got = new Map<string, number>();
      let whole = true;
      for (const { el, outer } of everyElement(file)) {
        if (!shown(el, outer)) continue;
        if (cuts(el) || outer.some(cuts) || el.dim !== undefined) whole = false;
        if (el.icon !== undefined && wordOf(el) === null) icons.add(iconPart(el.icon));
        // A stepper's two arrows are icons alone too, each in its end cell (src/ui/compose.ts, STEPPER_ICONS).
        if (el.role === 'stepper') for (const icon of STEPPER_ICONS) icons.add(icon);
        if (el.part === undefined || el.flip === undefined) continue;
        const key = `${el.part}\n${el.flip}`;
        want.set(key, (want.get(key) ?? 0) + 1);
        flipAsked += 1;
      }
      for (const item of composed(file)) {
        if (item.kind === 'text' || item.piece === undefined) continue;
        if (item.ink !== undefined) {
          expect(icons.has(item.piece.part), `${screen}/${name}: ${item.piece.part} is an icon alone`).toBe(true);
          expect(item.flip, `${screen}/${name}: ${item.piece.part}`).toBeUndefined();
          alone += 1;
        }
        if (item.flip === undefined) continue;
        const key = `${item.piece.part}\n${item.flip}`;
        got.set(key, (got.get(key) ?? 0) + 1);
        flipped += 1;
      }
      for (const [key, n] of got) expect(n, `${screen}/${name}: ${key.replace('\n', ' mirrored ')}`).toBeLessThanOrEqual(want.get(key) ?? 0);
      // Where no pane cuts and no layer covers, every part the file mirrors is laid mirrored.
      if (whole) for (const [key, n] of want) expect(got.get(key) ?? 0, `${screen}/${name}: ${key.replace('\n', ' mirrored ')}`).toBe(n);
    }
    expect(alone).toBeGreaterThan(0);
    expect(flipped).toBeGreaterThan(0);
    console.log(`compose-icon: ${alone} icons alone carry their ink; ${flipped} mirrored parts laid with their turn of ${flipAsked} asked`);
  }, patience('iconAlone'));
  it('in every carried file: an icon the record draws by strokes lays no stand-in ring on its box, and every other icon alone the kit has not cut still does', () => {
    let stroked = 0, rings = 0;
    for (const screen of screenFolders()) for (const { file, name } of layoutsOf(screen)) {
      const items = composed(file);
      items.forEach((item, i) => {
        if (item.kind === 'text' || item.piece === undefined || item.ink === undefined) return;
        const next = items[i + 1];
        const ring = next !== undefined && next.kind === 'ring' && next.piece === undefined && sameBox(item, next);
        if (STROKED_ICONS.includes(item.piece.part)) { expect(ring, `${screen}/${name}: ${item.piece.part}`).toBe(false); stroked += 1; }
        else if (ring) rings += 1;
      });
    }
    expect(stroked).toBeGreaterThan(0);
    expect(rings).toBeGreaterThan(0);
    console.log(`compose-icon: ${stroked} icons alone drawn by strokes lay no ring; ${rings} other icons alone still lay the stand-in ring`);
  }, patience('iconByStrokes'));

  it('in every carried file: a part in a dim state is told whole where the kit has its picture (the painter lays the state\'s look), and dim where it has not', () => {
    let whole = 0;
    for (const screen of screenFolders()) for (const { file, name } of layoutsOf(screen)) {
      // The same file twice: no part cut, then every part cut. The items are the same but for their alpha.
      const bare = composed(file), cut = composed(file, () => true);
      const parts = (items: Item[]): (Item & { kind: 'rect' | 'ellipse' | 'ring' })[] => items.filter((item): item is Item & { kind: 'rect' | 'ellipse' | 'ring' } => item.kind !== 'text' && item.piece !== undefined && item.ink === undefined);
      // A picture that stands in for a piece is told only where the kit has cut it (compose.ts `standInPart`;
      // tests/ui/compose-stand-in-piece.test.ts holds those): no part of this count.
      const stood = new Set(everyElement(file).map(({ el }) => standInPart(el.picture, () => true)));
      // The thumb of a list's bar by rule is the kit's picture only where the kit holds it, laid standing
      // (compose.ts `scrollBar`, `Piece.upright`; tests/ui/scroll-thumb.test.ts holds those): no part of this
      // count either. A thumb a file names itself (the World Map's pan bar) lies, and is counted both times.
      const a = parts(bare), b = parts(cut).filter((item) => !stood.has(item.piece!.part) && item.piece!.upright !== true);
      expect(b.length, `${screen}/${name}`).toBe(a.length);
      a.forEach((item, i) => {
        const other = b[i]!;
        expect(other.piece, `${screen}/${name}`).toEqual(item.piece);
        if (other.alpha === item.alpha) return;
        // The one difference: a part in a state the styles give a look of its own, dimmer with no picture than with one.
        expect(stateLook(item.piece!.state), `${screen}/${name}: ${item.piece!.part} ${item.piece!.state}`).not.toBeNull();
        expect(other.alpha, `${screen}/${name}: ${item.piece!.part}`).toBeGreaterThan(item.alpha);
        whole += 1;
      });
    }
    expect(whole).toBeGreaterThan(0);
    console.log(`compose-icon: ${whole} parts in a dim state are told whole where the kit has their picture`);
  }, patience('iconDimState'));
});

describe('an icon a layout names by a picture of the kit', () => {
  it('is asked of the kit by its part: no composed piece names a path, and each such icon of a carried file is a part of the kit\'s data', () => {
    const ids = new Set((kitParts.parts as unknown as { id: string }[]).map((one) => one.id));
    const byPath = new Map<string, number>();
    let files = 0;
    for (const screen of screenFolders()) for (const { file, name } of layoutsOf(screen)) {
      const paths = everyElement(file).map(({ el }) => el.icon).filter((icon): icon is string => icon !== undefined && icon.includes('/'));
      for (const path of paths) byPath.set(path, (byPath.get(path) ?? 0) + 1);
      if (paths.length === 0) continue;
      files += 1;
      for (const path of paths) expect(ids.has(iconPart(path)), `${screen}/${name}: ${path} read as ${iconPart(path)}`).toBe(true);
      // Nothing composed asks the kit for a path: a piece alone, or one that rides on its word.
      const asked = composed(file).flatMap((item) => [item.kind !== 'text' ? item.piece?.part : item.icon?.piece.part]).filter((part): part is string => part !== undefined);
      expect(asked.filter((part) => part.includes('/')), `${screen}/${name}`).toEqual([]);
      for (const path of paths) expect(asked, `${screen}/${name}`).toContain(iconPart(path));
    }
    console.log(`compose-icon: ${files} carried files name an icon by a picture path (${[...byPath].map(([path, n]) => `${path} ${n}`).join(', ')}); each is asked by its part's name`);
    expect(files).toBeGreaterThan(0);
    // A name stays the name; a path whose file leads with no part of the kit stays as it is (the stand-in is drawn).
    for (const id of ids) expect(iconPart(id)).toBe(id);
    const first = [...byPath.keys()][0]!;
    const folder = first.slice(0, first.lastIndexOf('/') + 1);
    expect(iconPart(`${folder}no such part.png`)).toBe(`${folder}no such part.png`);
  }, patience('iconByPath'));
});
