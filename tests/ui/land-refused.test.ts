// R119 (the lead's ruling of Dec 4, 2026, 2:58 PM MT), the plate: "(b) Then your plate of the kit's own parts
// stands over the screen before, with the working words THE LAND DID NOT LOAD / The game could not load this
// land's pictures. / TRY AGAIN, and Back to the Title by the back input." No new form is drawn: the plate is
// the kit's own recovery panel (src/ui/layouts/save_notices, the moment `unreadable`), with these words.
// Read here: in every window and at every Text size the plate holds the three words and the way back, each in
// its box, two controls and no third, and the floor of the form covers the screen before.
import './fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { compose } from '../../src/ui/compose';
import { PLATE_FORM, PLATE_WORDS, refusedPlate, TRY_AGAIN } from '../../src/ui/land-refused';
import type { LayoutElement } from '../../src/ui/layouts';
import { layoutWindow } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { WINDOW_NAMES, windowOf } from '../app/helpers';
import { judge } from './fit/measure';
import { READS_FILES_MS } from './fit/patience';
import { everyElement, layoutsOf } from './fit/walk';

const BACK = 'back';
const FILES = layoutsOf(PLATE_FORM.id).filter((held) => held.name.startsWith(`${PLATE_FORM.moment}_`));
const said = (el: LayoutElement): string | null => (el.text !== undefined ? el.text : el.text_key !== undefined ? words(el.text_key, el.vars) : null);

describe('R119: the plate of a land that did not load', () => {
  it('the form is carried for every family at every Text size', () => {
    expect(FILES.length).toBeGreaterThan(0);
    const families = new Set(WINDOW_NAMES.map((name) => layoutWindow(windowOf(name)).family));
    for (const family of families) expect(FILES.some((held) => held.file.shape === family), family).toBe(true);
  }, READS_FILES_MS);

  it.each(FILES.map((held) => [held.name, held] as const))('%s: the three words and the way back, each in its box; two controls and no third', (_name, held) => {
    const plate = refusedPlate(held.file);
    const all = everyElement(plate);
    const spoken = all.map(({ el }) => said(el)).filter((w): w is string => w !== null);
    expect(spoken).toEqual([PLATE_WORDS.head, PLATE_WORDS.notice, words(PLATE_WORDS.again), words(PLATE_WORDS.back)]);
    for (const { el, who } of all) {
      const w = said(el);
      if (w === null) continue;
      const fit = judge(el, plate, w);
      expect(fit.fits, `${who}: ${JSON.stringify(fit)}`).toBe(true);
    }
    const pressed = all.filter(({ el }) => el.role !== undefined && el.control !== undefined).map(({ el }) => el.control);
    expect(pressed).toEqual([TRY_AGAIN, BACK]);
    // The form's own floor is the first thing laid and covers the window whole: nothing of the screen before looks live under the plate.
    expect(plate.elements[0]!.part).toBe(held.file.elements[0]!.part);
    expect(plate.elements[0]!.box).toEqual(held.file.elements[0]!.box);
    // The file it was made of is not changed.
    expect(everyElement(held.file).some(({ el }) => el.text === PLATE_WORDS.head)).toBe(false);
  }, READS_FILES_MS);

  it.each(WINDOW_NAMES)('%s: composed, both controls take a press and nothing else does', (name) => {
    const lay = layoutWindow(windowOf(name));
    const held = FILES.find((f) => f.file.shape === lay.family && (f.file.text_scale ?? 1) === 1)!;
    const made = compose(refusedPlate(held.file), lay, { overScene: false, words, nameOf, deviceScale: windowOf(name).deviceScale });
    expect(made.controls.map((c) => [c.id, c.enabled])).toEqual([[TRY_AGAIN, true], [BACK, true]]);
  }, READS_FILES_MS);
});
