// The two sizes of the field's numbers the app hands the scene: the data's, by the window's family, in points
// of the screen. No size is typed here; each is read from src/data/ (views.fieldNumberSizes).
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { fieldNumberSize, views } from '../../src/data/index';
import { fieldNumbersPt } from '../../src/app/field-numbers';
import { FAMILIES, textScales } from '../../src/ui/window-rule';
import showcase from '../../config/showcase.json';
import { makeCore, WINDOW_NAMES } from './helpers';

const PER_CENT = 100; // a unit
/** The named windows of config/showcase.json (its `windows` also holds a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');

describe('the sizes of the field\'s numbers', () => {
  it('every window family of the rule has the two sizes in the data, and the app names no other family', () => {
    expect([...views.fieldNumberSizes.families].sort()).toEqual([...FAMILIES].sort());
    expect([...views.fieldNumberSizes.order].sort()).toEqual(['big', 'plain']);
    for (const family of FAMILIES) for (const face of views.fieldNumberSizes.order) expect(fieldNumberSize(face, family)).toBeGreaterThan(0);
  });
  it('each named window gets the sizes of its family, times the window\'s scale: one design unit is `scale` points', () => {
    const seen = new Set<string>();
    for (const name of WINDOWS) {
      const lay = makeCore(name).layout();
      seen.add(lay.family);
      const sizes = fieldNumbersPt(lay);
      expect(sizes.big).toBe(fieldNumberSize('big', lay.family) * lay.scale);
      expect(sizes.plain).toBe(fieldNumberSize('plain', lay.family) * lay.scale);
      // A big hit's number is the larger of the two.
      expect(sizes.big).toBeGreaterThan(sizes.plain);
    }
    expect([...seen].sort()).toEqual([...FAMILIES].sort());
  });
  it('at the scale of one the sizes are the table\'s own, and they go with the window, not with Text size', () => {
    const one = textScales()[0]! / textScales()[0]!;
    for (const family of FAMILIES) expect(fieldNumbersPt({ family, scale: one })).toEqual({ big: fieldNumberSize('big', family), plain: fieldNumberSize('plain', family) });
    for (const name of WINDOWS) {
      const core = makeCore(name);
      const before = fieldNumbersPt(core.layout());
      for (const scale of textScales()) {
        core.setTextSize(scale * PER_CENT);
        expect(fieldNumbersPt(core.layout())).toEqual(before);
      }
    }
    expect(views.fieldNumberSizes.faces.big.growsWithTextSize || views.fieldNumberSizes.faces.plain.growsWithTextSize).toBe(false);
  });
});
