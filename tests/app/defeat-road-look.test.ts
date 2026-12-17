// DEFEAT AS THE ROAD LAYS IT AFTER A DEATH: THE PANEL ACROSS ITS WINDOW, THE KNIGHT BESIDE IT, THE SMALLEST WORD
// (row O1802 of the keeper's list; the scene builder on trial/t52: on the computer the panel "from 27% to 97% of
// the width" with a hard-edged painted strip of the fallen knight left of it; on the upright phone the panel
// "70% width, quarter height, right of middle, type small"; the lead's ruling: "the apps builder says fault or
// plan". The screens and app builder's order of Dec 10, 2026, 2:43 AM MT: "Defeat as the road lays it after a
// death on the four windows: the panel's middle against the window's, any painted strip beside it, the smallest
// type on the upright phone against the family's floor of text").
//
// MEASURED on 12e25f35 (Dec 10, 2026, between 2:55 and 2:58 AM MT), a ride of the first level ended by a real death, composed as
// the page composes it, the four windows of the showcase, the three Text sizes:
//   - THE PANEL stands across where its carried file lays it, to the pixel. On the upright phone the file lays
//     it in the middle and it is drawn in the middle of the window (its middle on the window's, 91.9% of the
//     width, 74.9% of the height): the row's "70% width, quarter height, right of middle" does not stand there.
//     On the computer, the iPad and the phone held sideways the file lays the knight's box left of the panel,
//     and the panel right of the middle by that (the computer at the first Text size: from 27.3% to 97.5% of
//     the width, as the row read it). That is the file's own lay, held here as it stands.
//   - THE KNIGHT is drawn once, in a box that does not lap the panel and lies in the window: left of the panel
//     to the window's edge on three windows, over the panel on the upright phone. The piece is cut free of its
//     ground with clear pixels at its four sides: tests/world/kit/ui_kit.test.ts holds the piece,
//     tests/app/defeat-art.test.ts and tests/ui/binders/results-knight-edge.test.ts its box.
//   - NO WORD is drawn under the floor of text of the window's family (src/ui/compose.ts `textFloor`), on any
//     window at any Text size. The smallest on the upright phone at the first size are the three stat plates'
//     labels, over the floor.
// Every place is read from the composed screen, the carried file and the rules; no length is typed.
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { ART_OF } from '../../src/ui/binders/results';
import { pctOf } from '../../src/ui/chest-extras';
import { textFloor } from '../../src/ui/compose';
import type { Item } from '../../src/ui/compose';
import { widths } from '../../src/ui/own-words';
import { textScales } from '../../src/ui/window-rule';
import { HAIR, HALVES, RIDES_REAL_LOOP_MS, WINDOWS, foot, middle, partOf } from './hand-head';
import { composed, layoutFile, makeCore, toDefeat } from './helpers';

const SCREEN = 'defeat';
/** The panel's own frame, by the kit's name of it. */
const PANEL = 'panel.frame';
const [X, Y, WIDTH, HEIGHT] = [0, 1, 2, 3] as const;
type Rect = Item['rect'];
const laps = (a: Rect, b: Rect): boolean => a.x < b.x + b.width - HAIR && b.x < a.x + a.width - HAIR && a.y < foot(b) - HAIR && b.y < foot(a) - HAIR;

/** A ride of the first level ended by a real death (./helpers `toDefeat`), at a Text size: the Defeat. */
function defeated(window: string, scale: number): Core {
  const core = makeCore(window);
  core.setTextSize(pctOf(scale));
  core.act('menu.title.ride');
  core.step();
  toDefeat(core);
  return core;
}
/** What a window's Defeat draws and what its file lays: the panel, the knight, the words; lengths of the screen in pixels, of the file in its units. */
function lookOf(window: string, scale: number) {
  const core = defeated(window, scale);
  const lay = core.layout();
  const screen = core.screen();
  const file = layoutFile(screen.id, screen.moment ?? screen.id, lay.family, scale);
  const items = composed(core).items;
  const arts = Object.values(ART_OF);
  return {
    id: screen.id, lay,
    panels: items.filter((item) => partOf(item) === PANEL).map((item) => item.rect),
    knights: items.filter((item) => arts.includes(partOf(item) ?? '')).map((item) => item.rect),
    words: items.flatMap((item) => (item.kind === 'text' && item.alpha > 0 ? [item] : [])),
    laidPanel: file.elements.find((el) => el.part === PANEL)?.box,
    laidKnight: file.elements.find((el) => Object.hasOwn(ART_OF, el.name))?.box,
  };
}

describe('Defeat as the road lays it after a death', () => {
  for (const window of WINDOWS) for (const scale of textScales()) {
    it(`${window} at ${scale}: the panel stands across where its file lays it, the knight off it, no word under the floor of text`, () => {
      const { id, lay, panels, knights, words, laidPanel, laidKnight } = lookOf(window, scale);
      expect(id).toBe(SCREEN);
      // The file lays one panel and one box of the knight; each is drawn once.
      expect(laidPanel).toBeDefined();
      expect(laidKnight).toBeDefined();
      expect(panels.length).toBe([laidPanel].filter((it) => it !== undefined).length);
      expect(knights.length).toBe([laidKnight].filter((it) => it !== undefined).length);
      const panel = panels[0]!;
      const whole: Rect = { x: 0, y: 0, width: lay.widthPx, height: lay.heightPx };
      // The panel and the knight's box lie in the window, and the knight's box does not lap the panel.
      for (const it of [panel, knights[0]!]) {
        expect(it.x).toBeGreaterThanOrEqual(whole.x - HAIR);
        expect(it.y).toBeGreaterThanOrEqual(whole.y - HAIR);
        expect(it.x + it.width).toBeLessThanOrEqual(whole.width + HAIR);
        expect(foot(it)).toBeLessThanOrEqual(whole.height + HAIR);
      }
      expect(laps(knights[0]!, panel)).toBe(false);
      // Across, the panel's middle stands off the window's by what its file lays, and by nothing else.
      const laid = (laidPanel![X]! + laidPanel![WIDTH]! / HALVES) * lay.pxPerUnit - middle(whole);
      expect(Math.abs(middle(panel) - middle(whole) - laid)).toBeLessThan(HAIR);
      // Where the file lays the knight over the panel and not beside it, the panel is in the window's middle.
      const over = laidKnight![Y]! + laidKnight![HEIGHT]! <= laidPanel![Y]!;
      if (over) expect(Math.abs(middle(panel) - middle(whole))).toBeLessThan(HAIR);
      // Beside it, the knight stands left of the panel and the panel right of the middle.
      else { expect(knights[0]!.x + knights[0]!.width).toBeLessThanOrEqual(panel.x + HAIR); expect(middle(panel)).toBeGreaterThan(middle(whole)); }
      // No word under the family's floor of text, each by its own unit.
      expect(words.length).toBeGreaterThan(0);
      const floor = textFloor(lay.family);
      const under = words.filter((word) => word.unit === undefined || word.sizePx < floor * word.unit - HAIR).map((word) => `"${word.text}" at ${word.sizePx} px`);
      expect(under).toEqual([]);
    }, RIDES_REAL_LOOP_MS);
  }

  for (const scale of textScales()) it(`at ${scale}: at least one shape lays the knight over the panel and more shapes lay him beside it, so the cases above walk both sides of their fork`, () => {
    const over = WINDOWS.map((window) => { const { laidKnight, laidPanel } = lookOf(window, scale); return laidKnight![Y]! + laidKnight![HEIGHT]! <= laidPanel![Y]!; });
    expect(over.filter((it) => it).length).toBeGreaterThan(0);
    expect(over.filter((it) => !it).length).toBeGreaterThan(over.filter((it) => it).length);
  }, RIDES_REAL_LOOP_MS);

  // Row O4227 of the keeper's list: the cases above read a word's LAID size. A word is DRAWN at that size times the share the composer gives it where it is wider than its room.
  for (const window of WINDOWS) for (const scale of textScales()) {
    it(`${window} at ${scale}: no word is DRAWN under the floor of text, each at its size times the share it is drawn at, the table of widths known`, async () => {
      // The share (src/ui/compose.ts, a word's `fit`) is the composer's own count of what the painter fits the word to; it is told only where the table of widths is known (src/ui/own-words.ts `widths`): wait for it.
      await widths();
      const { id, lay, words } = lookOf(window, scale);
      expect(id).toBe(SCREEN);
      expect(words.length).toBeGreaterThan(0);
      const floor = textFloor(lay.family);
      const drawn = words.map((word) => ({ word, px: word.sizePx * (word.fit ?? 1) }));
      const shares = drawn.filter((it) => it.word.fit !== undefined).length;
      const least = Math.min(...drawn.map((it) => it.px / (it.word.unit ?? 1)));
      console.log(`defeat-road-look: ${window} at ${scale}: ${drawn.length} words, ${shares} of them drawn at a share of their size; the smallest is drawn at ${least} to a floor of ${floor}`);
      expect(drawn.filter((it) => it.word.unit === undefined || it.px < floor * it.word.unit - HAIR).map((it) => `"${it.word.text}" drawn at ${it.px} px, laid at ${it.word.sizePx} px`)).toEqual([]);
    }, RIDES_REAL_LOOP_MS);
  }
});
