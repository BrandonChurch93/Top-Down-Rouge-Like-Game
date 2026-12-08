// MARKS 168: THE DEV PAGE'S WORDS FOR THE SIZE OF A MARK OVER A PLAIN FOE (src/world/marks/dev/status-hand.ts,
// statusFoeSizeL; the page's `foeSize`).
//
// Since MARKS 167 the game's rule over a plain foe is no longer the chip's size of the HUD alone (status-item.ts;
// the lead's rulings of Dec 8, 2026, 11:41 AM MT and, MARKS 169, of 12:35 PM: the lesser of the mark's own and
// the greater of the chip's points and statusPlainSizePx pixels of the screen). The page's word `chip`
// had been laid by the game's rule "so that the page and the game cannot part"; with the ruling it gave the
// ruled size, and the sheet of MARKS 166 (dev/status-size-still.mjs: `chip`, `chip-half-more`, `chip-twice`,
// the mark's own) could no longer be made again as it was mailed: its first size and its second were one
// size. Held here: `chip` is the chip's size (where that is the lesser), the sheet's sizes are three sizes
// under the mark's own, and the game's rule has a word of its own, `game`.
//
// No number of the game is typed here: the sizes are read by name.
import { describe, expect, it, vi } from 'vitest';
import { proseNumber, settingNumber } from '../../../src/data/index';
import { FOE_SIZE_TIMES, statusFoeSizeL } from '../../../src/world/marks/dev/status-hand';
import { statusChipSizeL, statusMarkSizeL } from '../../../src/world/marks/status';
import { STATUS_ITEM, statusItemSizeL, statusPlainSizePx } from '../../../src/world/marks/status-item';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** Forms that keep the mark's own size, and plain ones. */
const WHOLE = STATUS_ITEM.whole as readonly string[];
const PLAIN = ['regular', 'event', 'helper'] as const;
/** How near two lengths in L are one length. */
const NEAR = 1e-9;
/** The greatest of the sheet's own multiples of the chip. */
const MOST = Math.max(...Object.values(FOE_SIZE_TIMES));
/**
 * A screen where the greatest of the sheet's sizes is still under the mark's own, as the computer's is: its
 * point so small that the chip times that multiple is half the plan's size.
 */
const SMALL_POINT = { pointL: proseNumber('status_icon_L') / (settingNumber('hud_status_chip_pt') * MOST * 2) };
/** That screen with its pixel handed, one pixel a point as the computer's: the plain pixels are more than the chip's there. */
const SMALL_SCREEN = { ...SMALL_POINT, pixelL: SMALL_POINT.pointL };
/** And with two pixels a point, as the iPad's: the chip's points are more pixels than the plain size there. */
const SMALL_TWICE = { ...SMALL_POINT, pixelL: SMALL_POINT.pointL / 2 };
/** A screen where the mark stands at its floor and the chip is more than it, as a phone at its widest view. */
const LARGE_POINT = { pointL: proseNumber('status_icon_L') / settingNumber('status_icon_min_pt') * 2 };

describe('MARKS 168: the dev page\'s words for the size of a mark over a plain foe', () => {
  it('the two screens of this test are what they are said to be', () => {
    expect(statusChipSizeL(SMALL_POINT) * MOST).toBeLessThan(statusMarkSizeL(SMALL_POINT));
    expect(statusChipSizeL(LARGE_POINT)).toBeGreaterThan(statusMarkSizeL(LARGE_POINT));
  });

  it('no word: the mark\'s own size over every form, as every sheet before MARKS 163 was made', () => {
    for (const sink of [SMALL_POINT, LARGE_POINT, {}]) for (const form of [...WHOLE, ...PLAIN]) expect(statusFoeSizeL(sink, form, undefined), form).toBe(statusMarkSizeL(sink));
  });

  it('`chip`: over a plain foe the chip\'s size of the HUD where that is less than the mark\'s own, else the mark\'s own; over the forms that bear a health mark the mark\'s own', () => {
    for (const form of PLAIN) {
      expect(statusFoeSizeL(SMALL_POINT, form, 'chip'), form).toBeCloseTo(statusChipSizeL(SMALL_POINT), 12);
      expect(statusFoeSizeL(LARGE_POINT, form, 'chip'), form).toBe(statusMarkSizeL(LARGE_POINT));
      expect(statusFoeSizeL({}, form, 'chip'), form).toBe(statusMarkSizeL({}));
    }
    for (const form of WHOLE) expect(statusFoeSizeL(SMALL_POINT, form, 'chip'), form).toBe(statusMarkSizeL(SMALL_POINT));
  });

  it('the sizes of the sheet of MARKS 166 are sizes apart: the chip, each of its multiples in their order, and the mark\'s own over them all', () => {
    const words = ['chip', ...Object.keys(FOE_SIZE_TIMES).sort((a, b) => FOE_SIZE_TIMES[a]! - FOE_SIZE_TIMES[b]!)];
    for (const form of PLAIN) {
      const sizes = [...words.map((w) => statusFoeSizeL(SMALL_POINT, form, w)), statusFoeSizeL(SMALL_POINT, form, undefined)];
      for (let i = 1; i < sizes.length; i++) expect(sizes[i]! - sizes[i - 1]!, `${form}: ${words[i] ?? 'the mark\'s own'} over ${words[i - 1]}`).toBeGreaterThan(NEAR);
      for (const w of Object.keys(FOE_SIZE_TIMES)) expect(statusFoeSizeL(SMALL_POINT, form, w), w).toBeCloseTo(statusChipSizeL(SMALL_POINT) * FOE_SIZE_TIMES[w]!, 12);
    }
    for (const form of WHOLE) for (const w of words) expect(statusFoeSizeL(SMALL_POINT, form, w), `${form}, ${w}`).toBe(statusMarkSizeL(SMALL_POINT));
  });

  it('`game`: the game\'s own rule (status-item.ts, statusItemSizeL) over every form, by the point and the pixel the page hands, so that the page and the game cannot part', () => {
    for (const sink of [SMALL_POINT, SMALL_SCREEN, SMALL_TWICE, LARGE_POINT, {}]) for (const form of [...WHOLE, ...PLAIN]) expect(statusFoeSizeL(sink, form, 'game'), form).toBe(statusItemSizeL(sink, form));
    for (const form of PLAIN) {
      // MARKS 169: one pixel a point: the plain pixels, more than the chip and under the mark's own; two pixels a point, or no pixel handed: the chip's.
      expect(statusPlainSizePx(), 'the plain pixels are more than the chip\'s points').toBeGreaterThan(settingNumber('hud_status_chip_pt'));
      expect(statusFoeSizeL(SMALL_SCREEN, form, 'game'), form).toBeCloseTo(statusPlainSizePx() * SMALL_SCREEN.pixelL, 12);
      expect(statusFoeSizeL(SMALL_SCREEN, form, 'game') - statusFoeSizeL(SMALL_SCREEN, form, 'chip'), form).toBeGreaterThan(NEAR);
      expect(statusMarkSizeL(SMALL_SCREEN) - statusFoeSizeL(SMALL_SCREEN, form, 'game'), form).toBeGreaterThan(NEAR);
      expect(statusFoeSizeL(SMALL_TWICE, form, 'game'), form).toBeCloseTo(statusFoeSizeL(SMALL_TWICE, form, 'chip'), 12);
      expect(statusFoeSizeL(SMALL_POINT, form, 'game'), form).toBeCloseTo(statusFoeSizeL(SMALL_POINT, form, 'chip'), 12);
    }
  });

  it('a word the page does not know: the mark\'s own size', () => {
    for (const form of [...WHOLE, ...PLAIN]) expect(statusFoeSizeL(SMALL_POINT, form, 'none of these'), form).toBe(statusMarkSizeL(SMALL_POINT));
  });
});
