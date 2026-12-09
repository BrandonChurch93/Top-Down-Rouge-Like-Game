// THE BANISH PROMPT OF A LIVE RIDE IS LAID FROM THE BUILD'S OWN FILE, THE ONE THAT HOLDS THE CAPS (the lead's
// order of Dec 7, 2026, 9:45 PM MT: "the Banish panels caps binder over the landed pieces"; the second screens
// helper's mail of 6:12 PM MT: the pieces are laid in `banish_{carried,new}_not_approved_<shape>[_t125|_t150]`,
// the planning's files beside them untouched).
//
// The flow names the planning's moment (`banish_new`, `banish_carried`: src/ui/flow.ts `screenOf`); the page
// lays a live ride's prompt from the file `formMoment` names. Held here, on every shape and every Text size:
//  - each moment of the prompt the flow can name is laid from its built file, and that file is carried;
//  - the built file lays the planning's two buttons, by the same words, and on the shapes with keys their caps;
//  - no other screen of a run is laid from another file than its own moment's.
// No number of the game is typed here.
import { describe, expect, it } from 'vitest';
import { each } from '../../src/ui/bind';
import { BUILT } from '../../src/ui/binders/remap_keys';
import { RUN_SCREENS, formMoment } from '../../src/ui/flow';
import { hasLayout, layoutsOf } from '../../src/ui/layouts';
import type { LayoutElement } from '../../src/ui/layouts';
import { FAMILIES, textScales } from '../../src/ui/window-rule';
import { carried } from './binders/g2-kit';

/** This test reads the carried files of the prompt: its own limit, in ms. */
const READS_FILES_MS = 60_000;
const PROMPT = 'banish_confirm';
/** Per cent: a unit (a Text size is its scale in per cent: src/ui/layouts.ts `layoutPath`). */
const PER_CENT = 100;
const NONE = 0;
/** The two buttons of the prompt, by their words' keys (game-plan/SCREENS-run.md l.1051: "`Cancel`", "`Banish`"). */
const BUTTONS = ['run.card.cancel', 'run.card.banish_confirm'];
const isCap = (el: LayoutElement): boolean => / cap (keys|pad)$/.test(el.name);
const buttonsOf = (elements: LayoutElement[]): LayoutElement[] => [...each(elements)].filter((el) => el.text_key !== undefined && BUTTONS.includes(el.text_key));

describe('the Banish prompt of a live ride is laid from the build\'s file', () => {
  const sizes = textScales().map((scale) => Math.round(scale * PER_CENT));
  const files = carried(PROMPT);
  /** The moments the flow names: the planning's, a file of the folder that is not the build's. */
  const planned = [...new Set(files.map((of) => of.moment).filter((moment) => !moment.endsWith(BUILT)))];

  it('names the built file of each moment of the prompt, on every shape and Text size, and the file is carried', () => {
    expect(planned.length).toBeGreaterThan(NONE);
    for (const family of FAMILIES) for (const pct of sizes) for (const moment of planned) {
      const from = formMoment(PROMPT, moment, family, pct);
      expect([family, pct, moment, from, hasLayout(PROMPT, from, family, pct)]).toEqual([family, pct, moment, `${moment}${BUILT}`, true]);
    }
  }, READS_FILES_MS);

  it('the built file lays the planning\'s two buttons by the same words, and their caps where the shape has keys', () => {
    let capped = NONE;
    for (const of of files.filter((f) => f.moment.endsWith(BUILT))) {
      const plan = files.find((f) => f.moment === of.moment.slice(NONE, -BUILT.length) && f.family === of.family && f.size === of.size);
      expect([of.name, plan !== undefined]).toEqual([of.name, true]);
      expect([of.name, buttonsOf(of.file.elements).map((el) => el.text_key)]).toEqual([of.name, buttonsOf(plan!.file.elements).map((el) => el.text_key)]);
      expect([of.name, buttonsOf(of.file.elements).length]).toEqual([of.name, BUTTONS.length]);
      const caps = buttonsOf(of.file.elements).map((el) => (el.children ?? []).filter(isCap).length);
      // A shape lays the caps on both buttons or on none (the phones: "by the finger no cap is drawn").
      expect([of.name, new Set(caps).size]).toEqual([of.name, [NONE].length]);
      if (caps[NONE]! > NONE) capped += [NONE].length;
    }
    expect(capped).toBeGreaterThan(NONE);
  }, READS_FILES_MS);

  it('lays every other screen of a run from its own moment\'s file', () => {
    for (const family of FAMILIES) for (const pct of sizes) {
      for (const [id, moment] of layoutsOf(RUN_SCREENS.filter((id) => id !== PROMPT), family, pct)) expect([id, moment, formMoment(id, moment, family, pct)]).toEqual([id, moment, moment]);
    }
  }, READS_FILES_MS);

  it('a moment whose built file a shape does not hold is laid from the moment\'s own', () => {
    for (const family of FAMILIES) for (const pct of sizes) for (const moment of planned) {
      // The build's own file has no build's file of its own.
      const built = `${moment}${BUILT}`;
      expect([family, pct, formMoment(PROMPT, built, family, pct)]).toEqual([family, pct, built]);
    }
  }, READS_FILES_MS);
});
