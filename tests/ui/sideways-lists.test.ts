// A LIST THAT SCROLLS SIDEWAYS SCROLLS (row O68 of work/OWED.md: "A list that scrolls sideways does not scroll
// (the World map's lands, the Store's stock)").
//
// What the record gives such a row (research/round7/compose/SCHEMA.md l.156): a window cut at its left and right
// (`clip: "x"`, or `clip: true`) that names how wide the thing in it is (`content_w`). The composer lays a
// `Scroll` for it, sideways (`axis: 'x'`), as long as the thing reaches past the window (src/ui/compose.ts,
// `told`), and the page moves that Scroll under a finger and under the wheel (src/app/game.ts).
//
// A ROW, here: a window cut sideways that names its width (`content_w`) or holds a thing to press (an element
// with a `role`), and whose things reach past its right edge. A window cut over a picture alone (a rail of the
// page frame, a stall's art, the fog of a land) is a cut of that picture and no list: counted and printed, not held.
//
// This file holds the composer to it on EVERY carried file, found by being there and not by a list of screens:
//   1. a row longer than its window lays a Scroll sideways, as long as the row reaches past the window; a window
//      that moves up and down as well (the iPad's World Map at Text size 150%, which names both `content_h` and
//      `content_w`) lays it beside its Scroll up and down;
//   2. moved to its end, that window stands at its end, and the control that waited out of sight sideways is
//      whole in the window, side to side, and takes a press there;
//   3. no carried file holds a row longer than its window with no word of its width: such a window would be cut
//      and never moved, and is named here.
// What the walk found is printed, not typed. No number of the game is typed here.
import './fit/limit-files';
import { describe, expect, it } from 'vitest';
import { ACROSS } from '../../src/ui/compose';
import type { Composed, Control, Scroll } from '../../src/ui/compose';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { composedOf, FAMILIES } from './binders/g2-kit';
import { READS_FILES_MS } from './fit/patience';
import { everyElement, layoutsOf, screenFolders } from './fit/walk';

/** This test's own time limit: it reads every carried file from the disk and composes each. */
const SIDEWAYS_MS = READS_FILES_MS;
/** Less than this of a pixel, or of a layout unit, is the arithmetic's own. */
const NEAR = 1e-6;

/** True of a window that cuts what it holds at its left and right. */
const cutSideways = (el: LayoutElement): boolean => el.clip === 'x' || el.clip === true;
/** How far the things a window holds reach to the right of its own left edge, in the layout's units: the farthest of its children, each with its own. */
function reachOf(el: LayoutElement): number {
  let far = 0;
  const walk = (kids: readonly LayoutElement[], x: number): void => {
    for (const kid of kids) {
      if (kid.hidden === true || kid.box === undefined) continue;
      far = Math.max(far, x + kid.box[0]! + kid.box[2]!);
      // What a child that cuts holds is cut by the child: it reaches no further than the child.
      if (kid.clip === undefined || kid.clip === false || kid.clip === 'y') walk(kid.children ?? [], x + kid.box[0]!);
    }
  };
  walk(el.children ?? [], 0);
  return far;
}
/** True where some of a box lies in a window. */
const sightOf = (r: { x: number; y: number; width: number; height: number }, w: { x: number; y: number; width: number; height: number }): boolean => r.width > 0 && r.height > 0 && r.x < w.x + w.width - NEAR && w.x < r.x + r.width - NEAR && r.y < w.y + w.height - NEAR && w.y < r.y + r.height - NEAR;
/** True of a window that holds a thing to press, however deep. */
const holdsControl = (el: LayoutElement): boolean => (el.children ?? []).some((kid) => kid.role !== undefined || holdsControl(kid));
/** The windows of a file cut sideways over more than they show, each with how far its things reach past it, in the layout's units, and whether it is a row (the header). */
function cutLong(file: LayoutFile): { el: LayoutElement; who: string; past: number; row: boolean }[] {
  return everyElement(file)
    .filter(({ el }) => cutSideways(el) && el.box !== undefined)
    .map(({ el, who }) => ({ el, who, past: Math.max(reachOf(el), el.content_w ?? 0) - el.box![2]!, row: el.content_w !== undefined || holdsControl(el) }))
    .filter(({ past }) => past > NEAR);
}
const longRows = (file: LayoutFile): { el: LayoutElement; who: string; past: number }[] => cutLong(file).filter(({ row }) => row);
/**
 * The Scroll sideways a window laid: the one that moves sideways under the window's name, or under a name that
 * begins with it (a window that moves up and down as well keeps its sideways place under a name of its own).
 */
const scrollOf = (out: Composed, el: LayoutElement): Scroll | undefined => out.scrolls.find((sc) => sc.axis === 'x' && sc.name.startsWith(el.name));
/** The Scroll a place is kept under: the Scroll itself, or the first window of the thing that moves with it (`Scroll.lead`). */
const leadOf = (out: Composed, sc: Scroll): Scroll => (sc.lead === undefined ? sc : out.scrolls.find((other) => other.name === sc.lead)!);
/** Where a control says a window must stand, sideways, for it to be whole: its `reach` in a window that moves sideways alone, its `across` in one that moves both ways. */
function sidewaysReach(c: Control, lead: Scroll): number | undefined {
  if (c.list === lead.name) return c.reach;
  const across = (c as Control & { across?: { list: string; reach: number } }).across;
  return across?.list === lead.name ? across.reach : undefined;
}
/** True of a control of the thing a Scroll moves. */
const inThing = (c: Control, lead: Scroll): boolean => c.list === lead.name || (c as Control & { across?: { list: string } }).across?.list === lead.name;

describe('a list that scrolls sideways scrolls (O68)', () => {
  it('every window of a carried file that is cut sideways over a row longer than itself lays a Scroll sideways, as long as the row reaches past it', () => {
    let files = 0;
    let windows = 0;
    const by = new Map<string, number>();
    const still: string[] = [];
    for (const screen of screenFolders()) {
      for (const held of layoutsOf(screen)) {
        const rows = longRows(held.file);
        if (rows.length === 0) continue;
        files += 1;
        const out = composedOf(held.file);
        for (const { el, who, past } of rows) {
          const at = `${screen}/${held.name}: ${who}`;
          const sc = scrollOf(out, el);
          if (sc === undefined || !(sc.over > 0)) { still.push(`${at} (its row reaches ${past} past it)`); continue; }
          const px = sc.rect.width / el.box![2]!;
          expect(sc.at, at).toBe(0);
          expect(sc.over, at).toBeGreaterThanOrEqual(past * px - NEAR);
          windows += 1;
          by.set(`${screen} "${el.name}"`, (by.get(`${screen} "${el.name}"`) ?? 0) + 1);
        }
      }
    }
    console.log(`sideways-lists: ${windows} windows of ${files} carried files are cut sideways over a row longer than themselves: ${[...by].map(([k, n]) => `${k} ${n}`).join(', ')}`);
    // Named, each one: a window cut sideways that holds more than it shows and does not move.
    expect(still).toEqual([]);
    expect(windows).toBeGreaterThan(0);
  }, SIDEWAYS_MS);

  it('moved to its end, each such window stands at its end and no further; a control the window cuts at a side, or hides, says where the row must stand, and is whole in it there, side to side', () => {
    let windows = 0;
    let waited = 0;
    for (const screen of screenFolders()) {
      for (const held of layoutsOf(screen)) {
        const rows = longRows(held.file);
        if (rows.length === 0) continue;
        const rest = composedOf(held.file);
        for (const { el, who } of rows) {
          const at = `${screen}/${held.name}: ${who}`;
          const sc = scrollOf(rest, el);
          // A row that lays no Scroll sideways is named by the test above.
          if (sc === undefined) continue;
          // The place is kept under the name of the first window of the thing that moves (`Scroll.lead`), in that window's pixels.
          const lead = leadOf(rest, sc);
          const end = composedOf(held.file, held.file.elements, { scroll: { [lead.name]: lead.over } });
          const there = scrollOf(end, el)!;
          expect(there.at, at).toBeCloseTo(there.over);
          // Asked to go past its end it stands at its end.
          const past = composedOf(held.file, held.file.elements, { scroll: { [lead.name]: lead.over + lead.over } });
          expect(scrollOf(past, el)!.at, at).toBeCloseTo(there.over);
          windows += 1;
          // At rest: every control a window of the thing cuts at its left or right says how far the thing must move.
          for (const c of rest.controls.filter((o) => inThing(o, lead))) {
            const cutAtSide = c.stop?.left !== undefined || c.stop?.right !== undefined;
            const reach = sidewaysReach(c, lead);
            if (cutAtSide) expect(reach, `${at}: ${c.id} is cut at a side of its window and says where the row must stand`).toBeDefined();
            if (reach === undefined) continue;
            waited += 1;
            const mine = composedOf(held.file, held.file.elements, { scroll: { [lead.name]: reach } });
            const now = mine.controls.filter((o) => o.id === c.id && o.name === c.name);
            expect(now.length, `${at}: ${c.id}`).toBeGreaterThan(0);
            for (const o of now) {
              expect(sidewaysReach(o, lead), `${at}: ${c.id} stands whole, side to side`).toBeUndefined();
              expect(o.stop?.left, `${at}: ${c.id}`).toBeUndefined();
              expect(o.stop?.right, `${at}: ${c.id}`).toBeUndefined();
            }
          }
        }
      }
    }
    console.log(`sideways-lists: ${windows} windows moved to their end stand there; ${waited} controls that a window cut at a side or hid are whole in it, side to side, once the row stands where they say`);
    expect(windows).toBeGreaterThan(0);
    expect(waited).toBeGreaterThan(0);
  }, SIDEWAYS_MS);

  it('a made-up window that names both lengths moves both ways, each place by itself; the bar of its way up and down stays at its right edge', () => {
    for (const family of FAMILIES) {
      // One made-up unit; a window two by two of them over a thing four by three, one mark in its far corner.
      const UNIT = 100;
      const SHOWN = 2;
      const [WIDE, HIGH] = [SHOWN + SHOWN, SHOWN + 1];
      const NAME = 'made-up map';
      const mark: LayoutElement = { name: 'far mark', box: [(WIDE - 1) * UNIT, (HIGH - 1) * UNIT, UNIT, UNIT], fill: '#000' };
      const map: LayoutElement = { name: NAME, box: [0, 0, SHOWN * UNIT, SHOWN * UNIT], clip: true, content_w: WIDE * UNIT, content_h: HIGH * UNIT, children: [mark] };
      const file = { screen: 'made up', screen_id: 'made_up', shape: family, text_scale: 1, elements: [map] } as unknown as LayoutFile;
      const rest = composedOf(file);
      const down = rest.scrolls.find((sc) => sc.name === NAME)!;
      const across = rest.scrolls.find((sc) => sc.name === `${NAME}${ACROSS}`)!;
      expect(rest.scrolls.length, family).toBe(SHOWN);
      expect(down.axis, family).toBeUndefined();
      expect(across.axis, family).toBe('x');
      expect(across.rect, family).toEqual(down.rect);
      // As long each way as the thing is longer than the window: the px of one unit is the window's own.
      const px = down.rect.width / (SHOWN * UNIT);
      expect(down.over, family).toBeCloseTo((HIGH - SHOWN) * UNIT * px);
      expect(across.over, family).toBeCloseTo((WIDE - SHOWN) * UNIT * px);
      // The bar is the way up and down's: the sideways way carries none (SCHEMA.md l.156).
      expect(down.bar, family).toBeDefined();
      expect(across.bar, family).toBeUndefined();
      // At rest the far mark is out of the window: nothing of it is drawn. Moved one way alone it is still out.
      const drawn = (out: Composed): number => out.items.filter((item) => item.kind === 'rect' && item.piece === undefined && item.rect.width > down.bar!.width && sightOf(item.clip ?? item.rect, down.rect)).length;
      expect(drawn(rest), `${family} at rest`).toBe(0);
      expect(drawn(composedOf(file, file.elements, { scroll: { [down.name]: down.over } })), `${family} moved down alone`).toBe(0);
      expect(drawn(composedOf(file, file.elements, { scroll: { [across.name]: across.over } })), `${family} moved sideways alone`).toBe(0);
      const far = composedOf(file, file.elements, { scroll: { [down.name]: down.over, [across.name]: across.over } });
      expect(drawn(far), `${family} moved both ways`).toBe(1);
      // Each place by itself, and the bar where it stood: its track unmoved, its thumb at its foot.
      const [downFar, acrossFar] = [far.scrolls.find((sc) => sc.name === down.name)!, far.scrolls.find((sc) => sc.name === across.name)!];
      expect(downFar.at, family).toBeCloseTo(down.over);
      expect(acrossFar.at, family).toBeCloseTo(across.over);
      expect(downFar.bar, family).toEqual(down.bar);
      expect(downFar.thumb!.x, family).toBe(down.thumb!.x);
      expect(downFar.thumb!.y + downFar.thumb!.height, family).toBeCloseTo(down.bar!.y + down.bar!.height);
    }
  }, SIDEWAYS_MS);

  it('no carried file holds a row longer than its window, cut sideways, with no word of how wide it is', () => {
    const untold: string[] = [];
    let told = 0;
    const pictures = new Map<string, number>();
    for (const screen of screenFolders()) {
      for (const held of layoutsOf(screen)) {
        for (const { row } of cutLong(held.file)) if (!row) pictures.set(screen, (pictures.get(screen) ?? 0) + 1);
        for (const { el, who, past } of longRows(held.file)) {
          if (el.content_w === undefined) untold.push(`${screen}/${held.name}: ${who} (its row reaches ${past} past it)`);
          else {
            told += 1;
            // The file's word is the whole of the row: nothing the window holds reaches past it.
            expect(reachOf(el), `${screen}/${held.name}: ${who}`).toBeLessThanOrEqual(el.content_w + NEAR);
          }
        }
      }
    }
    console.log(`sideways-lists: ${told} long rows name their width (content_w); ${untold.length} name none; cuts of a picture, no list, not held: ${[...pictures].map(([k, n]) => `${k} ${n}`).join(', ')}`);
    expect(untold).toEqual([]);
  }, SIDEWAYS_MS);
});
