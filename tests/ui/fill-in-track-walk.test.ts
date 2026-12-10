// EVERY BAR'S FILL OF EVERY CARRIED SCREEN LIES IN ITS TRACK AS THE TRACK IS DRAWN (the wide guard beside
// tests/ui/fill-whole-px.test.ts, which holds the painter's rule on made-up boxes). The kit builder found the
// fault on one slider of Settings on the two phones; by the composing it stood wherever a track laid by its
// slices has a box that begins or ends between two rows or columns of the canvas: MEASURED Dec 10, 2026, on
// the carried files composed at their own windows with the committed register, before the cure, a count this
// file makes again and does not type.
// HELD HERE, for every fill that names a track, in every carried layout of every screen (found by its folder),
// at its family's own window: each side of the fill that the composer laid on the wall of the well (of the
// track's box as it came) stands on the wall of the well as the track is drawn (the box of whole pixels where
// the track is laid by its slices); and under a rim the fill is grown under it on each such side.
// It is no empty walk: fills are found, and tracks off whole pixels among them.
import './fit/limit-files';
import { beforeAll, describe, expect, it } from 'vitest';
import { compose } from '../../src/ui/compose';
import { COMMITTED, ON_WALL_PX, fillUnder, lay, wellOf } from '../../src/ui/kit-register';
import type { LayoutFile } from '../../src/ui/layouts';
import { wholeBox } from '../../src/ui/whole-px';
import { layoutWindow, referenceInsets, referenceSize } from '../../src/ui/window-rule';
import type { Family, Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { READS_FILES_MS } from './fit/patience';
import { layoutsOf, screenFolders } from './fit/walk';

type Paint = typeof import('../../src/ui/paint');
let paint: Paint;
beforeAll(async () => {
  // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none.
  if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
  paint = await import('../../src/ui/paint');
});

const cut = (part: string): boolean => COMMITTED.parts[part] !== undefined;
const sidesOf = (r: Rect): number[] => [r.x, r.y, r.x + r.width, r.y + r.height];
const SIDES = ['left', 'top', 'right', 'foot'];
/** The way a side grows under a rim: the near sides toward nought, the far ones away. */
const OUT = [-1, -1, 1, 1];

describe('every bar\'s fill of every carried screen lies in its track as the track is drawn', () => {
  it('each side the composer laid on the well\'s wall stands on the wall as drawn, and is grown under the rim there', () => {
    let fills = 0;
    let off = 0;
    const faults: string[] = [];
    for (const screen of screenFolders()) for (const held of layoutsOf(screen)) {
      const file = held.file as LayoutFile;
      const family = file.shape as Family;
      const ref = referenceSize(family);
      const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
      const made = compose(file, layoutWindow(win), { overScene: false, words, nameOf, deviceScale: win.deviceScale, cut, well: (piece, rect) => wellOf(COMMITTED, piece, rect) });
      for (const item of made.items) {
        if (item.kind === 'text' || item.well === undefined) continue;
        fills += 1;
        const { piece, rect } = item.well;
        const on = lay(COMMITTED, piece, rect).kind === 'slices' ? wholeBox(rect) : rect;
        if (on !== rect) off += 1;
        const drawn = paint.fillDrawn(COMMITTED, item).rect;
        const [was, came, now, wall] = [sidesOf(item.rect), sidesOf(wellOf(COMMITTED, piece, rect)), sidesOf(drawn), sidesOf(wellOf(COMMITTED, piece, on))];
        const under = fillUnder(COMMITTED, piece, on, drawn);
        const grown = under === null ? null : sidesOf(under.rect);
        for (let i = 0; i < SIDES.length; i += 1) {
          if (Math.abs(was[i]! - came[i]!) > ON_WALL_PX) continue;
          const who = `${screen}/${held.name}: ${piece.part}, the fill's ${SIDES[i]}`;
          if (Math.abs(now[i]! - wall[i]!) > ON_WALL_PX) faults.push(`${who} stands ${Math.abs(now[i]! - wall[i]!)} px off the wall as drawn`);
          else if (grown !== null && !((grown[i]! - now[i]!) * OUT[i]! > 0)) faults.push(`${who} is not grown under the rim`);
        }
      }
    }
    expect(fills, 'fills that name a track').toBeGreaterThan(0);
    expect(off, 'tracks among them that are drawn on another box than they came on').toBeGreaterThan(0);
    expect(faults).toEqual([]);
  }, READS_FILES_MS);
});
