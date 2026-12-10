// THE THUMB OF A LIST'S SCROLL BAR IS THE KIT'S PICTURE (the look sample's line settings.173;
// research/round7/compose/STAND-INS.md, "settings 173", the scroll bar, every list longer than its window:
// "Drawn by the tool by code: a flat rounded track and thumb", ends with "the tool laying the redrawn
// `scroll.thumb` (entry 3.17: `Thumb: pointed ends fixed, run plain, 36 px wide. Track by code`)").
//
// The kit holds `scroll.thumb` as an upright strip that is READ LYING DOWN (`turned`, for the pan bar of the
// sideways phone's World Map, which a layout draws itself). A list scrolls down: its thumb is the same picture
// laid STANDING, the file as it is, its two caps at the top and the foot (`Piece.upright`). The bar's rule is
// unchanged (tests/ui/compose-scroll-bar.test.ts: where it stands, how long, how far down); the track stays by
// code; and where the kit holds no picture of the thumb (a test's composer, a kit let go) the thumb is the gold
// pill as before, which is also the face under the picture until it has come. No number is typed here.
import './fit/limit-files';
import { describe, expect, it } from 'vitest';
import { compose, parsePaint } from '../../src/ui/compose';
import type { Composed, Item } from '../../src/ui/compose';
import { COMMITTED, lay } from '../../src/ui/kit-register';
import type { Piece } from '../../src/ui/kit-register';
import type { LayoutFile } from '../../src/ui/layouts';
import { layoutWindow, referenceInsets, referenceSize } from '../../src/ui/window-rule';
import type { Family } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import styles from '../../src/data/ui/styles.json';
import { layoutsOf, screenFolders } from './fit/walk';
import { READS_FILES_MS } from './fit/patience';

/** Less than this of a pixel is the arithmetic's own. */
const NEAR = 1e-6;
const THUMB = 'scroll.thumb';
const GOLD = parsePaint(styles.scrollbar.thumb)!;
const DARK = parsePaint(styles.scrollbar.track)!;
const row = COMMITTED.parts[THUMB]!;
/** A piece laid standing, as the bar's rule asks it (said so the test compiles before `Piece.upright` stands). */
const standing = (pt: number): Piece => ({ part: THUMB, pt, upright: true }) as Piece;
const uprightOf = (piece: Piece | undefined): boolean => (piece as { upright?: boolean } | undefined)?.upright === true;
/** True for a part the committed kit holds: what the game's painter tells the composer (`ComposeOptions.cut`). */
const cut = (part: string): boolean => COMMITTED.parts[part] !== undefined;

function composed(file: LayoutFile, held: boolean): Composed {
  const family = file.shape as Family;
  const ref = referenceSize(family);
  const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
  return compose(file, layoutWindow(win), { overScene: false, words, nameOf, deviceScale: win.deviceScale, ...(held ? { cut } : {}) });
}
const same = (a: { x: number; y: number; width: number; height: number }, b: { x: number; y: number; width: number; height: number }): boolean =>
  Math.abs(a.x - b.x) < NEAR && Math.abs(a.y - b.y) < NEAR && Math.abs(a.width - b.width) < NEAR && Math.abs(a.height - b.height) < NEAR;
const at = (items: readonly Item[], rect: { x: number; y: number; width: number; height: number }, color: number): Item[] =>
  items.filter((item) => item.kind === 'rect' && item.fill !== null && item.fill.color === color && same(item.rect, rect));

describe('the thumb of a list\'s scroll bar is the kit\'s picture, laid standing', () => {
  it('the kit holds the thumb as an upright strip read lying down, with a cap at each end', () => {
    expect(row).toBeDefined();
    expect(row.kind).toBe('plate');
    expect(row.turned).toBe(true);
    expect(row.size[1]).toBeGreaterThan(row.size[0]);
    expect(row.caps![0]).toBeGreaterThan(0);
    expect(row.caps![1]).toBeGreaterThan(0);
  });

  it('laid standing in a box, the file is laid as it is: not turned, as wide as the box, its caps at the top and the foot, its run between them as long as the box asks', () => {
    const [wide, high] = row.size;
    for (const [width, height] of [[wide, high], [wide / 2, high], [wide, high * 2], [wide * 2, high * 3]] as const) {
      const rect = { x: wide, y: high, width, height };
      const laid = lay(COMMITTED, standing(1), rect);
      expect(laid.kind, `${width} by ${height}`).toBe('slices');
      if (laid.kind !== 'slices') continue;
      expect(laid.turned, `${width} by ${height}`).toBeUndefined();
      expect(laid.cut).toEqual({ left: 0, top: row.caps![0], right: 0, bottom: row.caps![1] });
      expect(Math.abs(laid.scale - width / wide)).toBeLessThan(NEAR);
      expect(same({ x: laid.x, y: laid.y, width: laid.width * laid.scale, height: laid.height * laid.scale }, rect), `${width} by ${height}`).toBe(true);
    }
  });

  it('a box too short for the two caps draws them smaller, so no cap lies over the other', () => {
    const [wide] = row.size;
    const caps = row.caps![0] + row.caps![1];
    const rect = { x: 0, y: 0, width: wide, height: caps / 2 };
    const laid = lay(COMMITTED, standing(1), rect);
    expect(laid.kind).toBe('slices');
    if (laid.kind === 'slices') expect(laid.scale * caps).toBeLessThanOrEqual(rect.height + NEAR);
  });

  it('asked lying, the thumb is laid lying as before: the pan bar of the World Map is not moved', () => {
    const [wide, high] = row.size;
    const laid = lay(COMMITTED, { part: THUMB, pt: 1 }, { x: 0, y: 0, width: high, height: wide });
    expect(laid.kind).toBe('slices');
    if (laid.kind === 'slices') { expect(laid.turned).toBe(true); expect(laid.cut).toEqual({ left: row.caps![0], top: 0, right: row.caps![1], bottom: 0 }); }
  });

  it('in every carried file, with the kit\'s pictures: the thumb of each bar by rule is the kit\'s thumb standing over its gold face, and the track is by code; a thumb a file draws itself lies as before', () => {
    let bars = 0, pans = 0;
    const screens = new Set<string>();
    for (const screen of screenFolders()) for (const { file, name } of layoutsOf(screen)) {
      const out = composed(file, true);
      for (const item of out.items) if (item.kind === 'rect' && item.piece?.part === THUMB && !out.scrolls.some((sc) => sc.thumb !== undefined && same(sc.thumb, item.rect))) { expect(uprightOf(item.piece), `${screen}/${name}`).toBe(false); pans += 1; }
      for (const sc of out.scrolls) {
        if (sc.bar === undefined || sc.thumb === undefined) continue;
        const who = `${screen}/${name} ${sc.name}`;
        const thumbs = at(out.items, sc.thumb, GOLD.color);
        expect(thumbs.length, who).toBe(1);
        const thumb = thumbs[0]!;
        if (thumb.kind !== 'rect') continue;
        expect(thumb.piece?.part, who).toBe(THUMB);
        expect(uprightOf(thumb.piece), who).toBe(true);
        expect(thumb.piece?.state, who).toBeUndefined();
        // The picture covers the thumb's box whole: nothing of the gold face shows beside it.
        const laid = lay(COMMITTED, thumb.piece, thumb.rect);
        expect(laid.kind, who).toBe('slices');
        if (laid.kind === 'slices') expect(same({ x: laid.x, y: laid.y, width: laid.width * laid.scale, height: laid.height * laid.scale }, sc.thumb), who).toBe(true);
        const tracks = at(out.items, sc.bar, DARK.color);
        expect(tracks.length, who).toBe(1);
        const track = tracks[0]!;
        if (track.kind === 'rect') expect(track.piece, who).toBeUndefined();
        bars += 1;
        screens.add(screen);
      }
    }
    expect(bars).toBeGreaterThan(0);
    expect(screens.size).toBeGreaterThan(1);
    expect(pans).toBeGreaterThan(0);
  }, READS_FILES_MS);

  it('where the kit holds no picture the thumb is the gold pill by code, as before', () => {
    let bars = 0;
    for (const { file, name } of layoutsOf('settings')) {
      const out = composed(file, false);
      for (const sc of out.scrolls) {
        if (sc.thumb === undefined) continue;
        const thumbs = at(out.items, sc.thumb, GOLD.color);
        expect(thumbs.length, name).toBe(1);
        if (thumbs[0]!.kind === 'rect') expect(thumbs[0]!.piece, name).toBeUndefined();
        bars += 1;
      }
    }
    expect(bars).toBeGreaterThan(0);
  }, READS_FILES_MS);
});
