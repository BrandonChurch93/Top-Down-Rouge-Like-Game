// ROW O2417 (the keeper's list; the lead's line of Dec 9, 2026, 4:37 PM MT: "the picture of the rider is not
// drawn for 1.6 s after Main opens from Defeat"; from the second screens helper's record of the receipt on Main,
// work/reports/screens_helper_2.md: "UNKNOWN: in 2 of 8 stills taken about 1.6 s after Main opened from Defeat
// the rider's picture was not yet drawn; at 5 s it was, in both. A slow machine or a late picture: not measured").
//
// THE CORE'S HALF, held here on the four windows at every Text size: Defeat's MAIN MENU opens Main in the press
// itself. The ride is gone at once (src/app/core.ts `leaveRun`), no step of the rules lies between the press and
// Main, and the file Main then stands on holds the rider's layer once, at its top; the page's own line (src/app/
// game.ts: `withPaintings(laid, cut)` where no ride is on hand, `cut` the register's own word) lays that layer as
// the kit's row on his place of the painting (O1615), and the composer draws that row once there. So no step of the rules and
// no line of the core keeps the rider off Main after a Defeat.
// THE PAGE'S HALF, what is on the canvas frame by frame while the menus' pictures are made again, is no work of
// the core: it is measured on the built page by tests/app/main-rider-check.mjs (the canvas keeps Defeat, with no
// control, until Main's own pictures stand; every painted frame of Main holds the rider).
// No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { RIDER_AT, RIDER_ROW, withPaintings } from '../../src/app/title-art';
import { pctOf } from '../../src/ui/chest-extras';
import { COMMITTED } from '../../src/ui/kit-register';
import { textScales } from '../../src/ui/window-rule';
import { composedOf } from '../ui/binders/g2-kit';
import { HAIR, RIDES_REAL_LOOP_MS, WINDOWS, partOf } from './hand-head';
import { layoutFile, makeCore, stepTo, toDefeat } from './helpers';

const NONE = [].length;
const ONE = [RIDER_ROW].length;
const [DEFEAT, MAIN, RIDE, TO_MAIN] = ['defeat', 'main_menu', 'menu.title.ride', 'run.result.main_menu'] as const;
/** The page's own word for a part the kit has cut (src/app/game.ts `cut`): the register holds its row. */
const cut = (part: string): boolean => COMMITTED.parts[part] !== undefined;

describe('Main after a Defeat holds its rider from the press on (row O2417)', () => {
  it('the kit\'s register holds the rider\'s row, so the page lays it', () => {
    expect(cut(RIDER_ROW)).toBe(true);
  });
  for (const window of WINDOWS) {
    for (const scale of textScales()) {
      it(`${window} at Text size ${pctOf(scale)}: the press opens Main with no step between, and Main's file lays the rider once, on his place of the painting`, () => {
        const core = makeCore(window);
        core.setTextSize(pctOf(scale));
        expect(core.act(RIDE)).toBe('screen');
        toDefeat(core);
        stepTo(core, DEFEAT);
        // The steps the rules take from here on are counted: the press must take none.
        let stepped = NONE;
        core.onStep = () => { stepped += ONE; };
        expect(core.act(TO_MAIN), 'Defeat\'s MAIN MENU is a press that opens a screen').toBe('screen');
        core.onStep = null;
        expect(stepped, 'no step of the rules between the press and Main').toBe(NONE);
        expect(core.screen().id).toBe(MAIN);
        expect(core.state(), 'the ride is gone at the press: the page lays Main as a menu outside a ride').toBeNull();
        expect(core.store.textSizePct(), 'Main stands at the Text size this case set: the file read below is the one of that size').toBe(pctOf(scale));
        // The file Main stands on, as carried, and as the page's line lays it.
        const family = core.layout().family;
        const file = layoutFile(MAIN, core.screen().moment ?? MAIN, family, scale);
        const layers = file.elements.filter((el) => el.name === RIDER_AT);
        expect(layers.length, `${file.shape}: the rider's layer stands once at the file's top`).toBe(ONE);
        expect(file.shape).toBe(family);
        const laid = withPaintings(file, cut);
        const riders = laid.elements.filter((el) => el.part === RIDER_ROW);
        expect(riders.length, 'the layer is laid as the kit\'s row').toBe(ONE);
        // His box is his place on the painting (O1615: pinned, src/app/title-art.ts), no longer the layer's own:
        // held by tests/world/sheets/title-rider-stands.test.ts. Here: he is laid with a box, the layer's words kept.
        expect(riders[NONE]).toEqual({ ...layers[NONE]!, box: riders[NONE]!.box, part: RIDER_ROW });
        expect(riders[NONE]!.box?.length).toBe(layers[NONE]!.box?.length);
        // As drawn: the row once, and nothing of it where the page's line is left out.
        const drawn = composedOf(laid, laid.elements, { cut }).items.filter((item) => partOf(item) === RIDER_ROW);
        expect(drawn.length, 'the rider is drawn once').toBe(ONE);
        expect(drawn[NONE]!.rect.width).toBeGreaterThan(HAIR);
        expect(drawn[NONE]!.rect.height).toBeGreaterThan(HAIR);
        expect(composedOf(file, file.elements, { cut }).items.filter((item) => partOf(item) === RIDER_ROW).length, 'the carried file alone names no row for it').toBe(NONE);
      }, RIDES_REAL_LOOP_MS);
    }
  }
});
