// The one scroll bar of a list that scrolls (src/ui/compose.ts; LEAD-RULINGS.md l.391, LR304: "A list that
// scrolls carries the one scroll bar of LR240 (8): a dark track and a gold thumb with no arrow caps, 6 pt wide on
// phones, 8 pt on the iPad and 12 px on the computer"; the Bestiary's lore pane by the lead's ruling of Dec 3,
// 2026, on BUILD-31), laid by the record's rule (research/round7/compose/SCHEMA.md l.157; compose.py l.1438):
// at the box's right edge, inside it; the track as high as the box; the thumb as long as the box is of the rows,
// never under styles.json `scrollbar.min_thumb`, and as far down its track as the list has been moved. The
// widths are rules.json shapes.<family>.scrollbar_w; the colours styles.json `scrollbar`. No number is typed here.
import './fit/limit-files';
import { describe, expect, it } from 'vitest';
import { barDrag, barTo, compose, onBar, parsePaint } from '../../src/ui/compose';
import type { Composed, Item, Scroll } from '../../src/ui/compose';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { layoutWindow, referenceInsets, referenceSize } from '../../src/ui/window-rule';
import type { Family } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import rules from '../../src/data/ui/rules.json';
import styles from '../../src/data/ui/styles.json';
import { everyElement, layoutsOf, screenFolders, tally } from './fit/walk';
import { patience } from './fit/patience';

/** Less than this of a pixel is the arithmetic's own. */
const NEAR = 1e-6;
/** The record's own slack between a list's rows and its box, in its units (compose.py l.1438: `ch > bh + 0.01`). */
const RECORD_NEAR = 0.01;
const SHAPES = rules.shapes as unknown as Record<string, { scrollbar_w: number; scale: number }>;
const TRACK = parsePaint(styles.scrollbar.track)!;
const THUMB = parsePaint(styles.scrollbar.thumb)!;

function composed(file: LayoutFile, scroll: Record<string, number> = {}): { out: Composed; pxPerUnit: number } {
  const family = file.shape as Family;
  const ref = referenceSize(family);
  const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
  const lay = layoutWindow(win);
  return { out: compose(file, lay, { overScene: false, words, nameOf, deviceScale: win.deviceScale, scroll }), pxPerUnit: lay.pxPerUnit };
}
const same = (a: { x: number; y: number; width: number; height: number }, b: { x: number; y: number; width: number; height: number }): boolean =>
  Math.abs(a.x - b.x) < NEAR && Math.abs(a.y - b.y) < NEAR && Math.abs(a.width - b.width) < NEAR && Math.abs(a.height - b.height) < NEAR;
/** The pills of a colour that lie where a box lies. */
const pillsAt = (items: readonly Item[], rect: Scroll['rect'], color: number): Item[] =>
  items.filter((item) => item.kind === 'rect' && item.fill !== null && item.fill.color === color && item.piece === undefined && same(item.rect, rect));
/**
 * The lists of a file, by name: the elements cut top and foot, and the windows cut on all four sides that the file
 * gives a height of their own (`content_h`: the World Map of the upright phone; src/ui/compose.ts, `told`).
 */
const listsOf = (file: LayoutFile): Map<string, LayoutElement> => new Map(everyElement(file).filter(({ el }) => el.clip === 'y' || (el.clip === true && el.content_h !== undefined)).map(({ el }) => [el.name, el]));

describe('the scroll bar of a list that scrolls', () => {
  it('the colours and the widths are the data\'s: a dark track, a gold thumb, a width a family', () => {
    expect(TRACK).not.toBeNull();
    expect(THUMB).not.toBeNull();
    expect(TRACK.color).not.toBe(THUMB.color);
    for (const shape of Object.values(SHAPES)) expect(shape.scrollbar_w).toBeGreaterThan(0);
    expect(styles.scrollbar.min_thumb).toBeGreaterThan(0);
  });

  it('in every carried file: each list that scrolls carries one bar by the record\'s rule, at its top and moved to its last row; a list that says no bar has none', () => {
    const lists: Record<string, number> = {};
    const screens = new Set<string>();
    let files = 0, bars = 0, none = 0, least = 0, sideways = 0;
    let agreed = 0, fits = 0, recordAlone = 0;
    const wrong: string[] = [];
    for (const screen of screenFolders()) for (const { file, name } of layoutsOf(screen)) {
      const top = composed(file);
      const els = listsOf(file);
      // The record's rule (compose.py l.1438): a bar where the rows it composed are higher than the box. No list
      // carries a bar here that carries none there.
      for (const [list, el] of els) {
        const boxH = el.box?.[3] ?? 0;
        const record = (el.content_h ?? boxH) > boxH + RECORD_NEAR && el.scrollbar !== false;
        const here = top.out.scrolls.some((sc) => sc.name === list && sc.bar !== undefined);
        if (here && !record) wrong.push(`${screen}/${name} ${list}`);
        else if (here) agreed += 1;
        else if (record) recordAlone += 1;
        else fits += 1;
      }
      if (top.out.scrolls.length === 0) continue;
      files += 1;
      const shape = SHAPES[file.shape]!;
      // Every list at its last row at once: a list is moved by its own name.
      // (a window that moves with another is moved by that one's name: Scroll.lead)
      const foot = composed(file, Object.fromEntries(top.out.scrolls.filter((sc) => sc.lead === undefined).map((sc) => [sc.name, sc.over])));
      for (const [stand, at] of [[top, 'top'], [foot, 'foot']] as const) for (const sc of stand.out.scrolls) {
        const who = `${screen}/${name} ${sc.name} (${at})`;
        // A window that pans sideways carries no bar by rule (research/round7/compose/SCHEMA.md l.156, "no bar is drawn sideways").
        if (sc.axis === 'x') { expect(sc.bar, who).toBeUndefined(); expect(sc.thumb, who).toBeUndefined(); if (at === 'top') sideways += 1; continue; }
        const el = els.get(sc.name);
        expect(el, who).toBeDefined();
        if (el!.scrollbar === false) {
          expect(sc.bar, who).toBeUndefined();
          if (at === 'top') none += 1;
          continue;
        }
        expect(sc.bar, who).toBeDefined();
        expect(sc.thumb, who).toBeDefined();
        const bar = sc.bar!, thumb = sc.thumb!;
        // At the box's right edge, inside it, as high as the box.
        expect(Math.abs(bar.x + bar.width - (sc.rect.x + sc.rect.width)), who).toBeLessThan(NEAR);
        expect(Math.abs(bar.y - sc.rect.y), who).toBeLessThan(NEAR);
        expect(Math.abs(bar.height - sc.rect.height), who).toBeLessThan(NEAR);
        // As wide as the family's rule, at the list's own scale: a whole share of the layout's unit.
        const unit = bar.width / shape.scrollbar_w;
        expect(unit, who).toBeGreaterThan(0);
        // The thumb: as long as the box is of the rows, never under the least; on its track; where the list stands.
        const rows = sc.rect.height + sc.over;
        const asked = Math.max(Math.min(sc.rect.height, styles.scrollbar.min_thumb * shape.scale * unit), sc.rect.height * sc.rect.height / rows);
        expect(Math.abs(thumb.height - asked), who).toBeLessThan(NEAR);
        if (asked > sc.rect.height * sc.rect.height / rows + NEAR) least += at === 'top' ? 1 : 0;
        expect(Math.abs(thumb.x - bar.x) + Math.abs(thumb.width - bar.width), who).toBeLessThan(NEAR);
        expect(thumb.height, who).toBeLessThanOrEqual(bar.height + NEAR);
        if (at === 'top') expect(Math.abs(thumb.y - bar.y), who).toBeLessThan(NEAR);
        else expect(Math.abs(thumb.y + thumb.height - (bar.y + bar.height)), who).toBeLessThan(NEAR);
        // Drawn: one pill of the track's colour and one of the thumb's, whole, their ends round.
        const tracks = pillsAt(stand.out.items, bar, TRACK.color);
        const thumbs = pillsAt(stand.out.items, thumb, THUMB.color);
        expect(tracks.length, who).toBe(1);
        expect(thumbs.length, who).toBe(1);
        for (const pill of [tracks[0]!, thumbs[0]!]) if (pill.kind === 'rect') {
          expect(Math.abs(pill.radius - bar.width / 2), who).toBeLessThan(NEAR);
          expect(pill.clip, who).toBeUndefined();
        }
        // The thumb is drawn over its track.
        expect(stand.out.items.indexOf(thumbs[0]!), who).toBeGreaterThan(stand.out.items.indexOf(tracks[0]!));
        if (at === 'top') { bars += 1; lists[screen] = (lists[screen] ?? 0) + 1; screens.add(screen); }
      }
    }
    expect(bars).toBeGreaterThan(0);
    expect(wrong).toEqual([]);
    console.log(`compose-scroll-bar: against the record's own rule (a bar where the file's content_h is more than its box): ${agreed} lists carry a bar in both, ${fits} in neither, 0 here alone; ${recordAlone} in the record alone (their rows as drawn end inside the box: only the foot's room of content_h reaches below it)`);
    console.log(`compose-scroll-bar: ${files} carried files with a list that scrolls; ${bars} lists carry the bar (at their top and at their last row), ${none} say no bar; ${sideways} windows pan sideways and carry none; ${least} thumbs at the least length; by screen: ${tally(lists)}`);
  }, patience('scrollBarEveryList'));

  it('the bar under a mouse: the thumb dragged its whole way moves the list its whole way; a press on the track brings the thumb there, never past an end', () => {
    let tried = 0;
    for (const screen of screenFolders()) {
      const held = layoutsOf(screen).find(({ file }) => composed(file).out.scrolls.some((sc) => sc.bar !== undefined && sc.thumb !== undefined && sc.thumb.height < sc.bar.height));
      if (held === undefined) continue;
      const { out } = composed(held.file);
      const sc = out.scrolls.find((s) => s.bar !== undefined && s.thumb !== undefined && s.thumb.height < s.bar.height)!;
      const bar = sc.bar!, thumb = sc.thumb!;
      const way = bar.height - thumb.height;
      expect(onBar(sc, { x: bar.x + bar.width / 2, y: bar.y + bar.height / 2 })).toBe(true);
      expect(onBar(sc, { x: bar.x - bar.width, y: bar.y + bar.height / 2 })).toBe(false);
      expect(Math.abs(barDrag(sc, way) - sc.over)).toBeLessThan(NEAR);
      expect(Math.abs(barDrag(sc, way / 2) - sc.over / 2)).toBeLessThan(NEAR);
      expect(barDrag(sc, 0)).toBe(0);
      // The thumb's middle to the track's foot, its middle, above its top.
      expect(barTo(sc, bar.y + bar.height)).toBe(sc.over);
      expect(barTo(sc, bar.y - bar.height)).toBe(0);
      const mid = barTo(sc, bar.y + bar.height / 2);
      expect(Math.abs(mid - sc.over / 2)).toBeLessThan(NEAR);
      // And the list composed there holds its thumb's middle on the track's middle.
      // (a window that moves with another is moved by that one's name, and at this window, the family's own, in the same pixels)
      const moved = composed(held.file, { [sc.lead ?? sc.name]: mid }).out.scrolls.find((s) => s.name === sc.name)!;
      expect(Math.abs(moved.thumb!.y + moved.thumb!.height / 2 - (bar.y + bar.height / 2))).toBeLessThan(NEAR);
      // A list with no bar is not dragged by one.
      const bare: Scroll = { name: sc.name, rect: sc.rect, over: sc.over, at: sc.at };
      expect(onBar(bare, { x: bar.x + bar.width / 2, y: bar.y + bar.height / 2 })).toBe(false);
      expect(barDrag(bare, way)).toBe(0);
      expect(barTo(bare, bar.y + bar.height)).toBe(sc.at);
      tried += 1;
    }
    expect(tried).toBeGreaterThan(0);
    console.log(`compose-scroll-bar: the bar dragged and pressed on a list of ${tried} screens`);
  }, patience('scrollBarMouse'));

  it('a list told to carry no bar draws none: two pills fewer, the list as it was', () => {
    let turned = 0;
    for (const screen of screenFolders()) {
      const held = layoutsOf(screen).find(({ file }) => composed(file).out.scrolls.some((sc) => sc.bar !== undefined));
      if (held === undefined) continue;
      const before = composed(held.file).out;
      const sc = before.scrolls.find((s) => s.bar !== undefined)!;
      const el = listsOf(held.file).get(sc.name)!;
      el.scrollbar = false;
      const after = composed(held.file).out;
      delete el.scrollbar;
      const now = after.scrolls.find((s) => s.name === sc.name)!;
      expect(now.bar).toBeUndefined();
      expect(now.thumb).toBeUndefined();
      expect(after.items.length).toBe(before.items.length - 2);
      expect([now.rect, now.over, now.at]).toEqual([sc.rect, sc.over, sc.at]);
      turned += 1;
    }
    expect(turned).toBeGreaterThan(0);
  }, patience('scrollBarNone'));
});
