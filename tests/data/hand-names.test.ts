// The sizes the names of a Level up hand may take (views.handNames; the keeper's row O2754, the lead's order of
// Dec 10, 2026, 12:51 PM MT): the rungs by which the names of a hand step down together, the step they go down
// by where no rung is left, the floor they stop at, and the air a name keeps under its tags. The rule is the
// planning's (research/round7/compose/look/level_up/RULES.md, point 13 (a)) and the sizes are the composer's one
// type scale's (research/round7/compose/dk/shapes.py); until this view they stood in no made table of the build.
// No size, no role and no count is typed here: each is the view's own, held against its own parts, and the
// reader is held against the record's text by pipeline/tests/handnames.test.mjs.
import { describe, expect, it } from 'vitest';
import * as data from '../../src/data/index';
import uiRules from '../../src/data/ui/rules.json';
import viewsProvenance from '../../src/data/provenance/views.json';
import manifest from '../../src/data/MANIFEST.json';

interface Sizes { rungs: number[]; floor: number; ladder: number[] }
interface HandNames {
  order: string[]; roles: { rungs: string[]; floor: string }; scales: Record<string, boolean>; step: number;
  air: { parts: number; share: number; raw: string }; shapes: Record<string, Sizes>;
}
interface At { file: string; line: number }
interface Prov {
  file: string; line: number; where: string; how: string; sha256: Record<string, string>;
  parts: Record<'rungs' | 'step' | 'air' | 'floor', At & { alsoLines?: number[]; raw?: string }>;
  roles: Record<string, At & { raw: string }>; shapes: At; fixed: At;
}
const view = (data.views as unknown as { handNames?: HandNames }).handNames;
const prov = (viewsProvenance as unknown as { handNames?: Prov }).handNames;
const sizesOf = (data as unknown as { handNameSizes?: (shape: string) => Sizes }).handNameSizes;

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit, and none stands on vitest's
// 5,000 ms. These read the made data from the disk.
const READS_MADE_DATA_MS = 60_000;

describe('the sizes the names of a Level up hand may take', () => {
  it('holds, for every shape a layout names, the rungs largest first, the floor, and the whole ladder down to it', () => {
    expect(view, 'views.handNames').toBeDefined();
    const v = view!;
    expect([...v.order].sort()).toEqual(Object.keys((uiRules as unknown as { shapes: Record<string, unknown> }).shapes).sort());
    expect(Object.keys(v.shapes).sort()).toEqual([...v.order].sort());
    expect(v.roles.rungs.length).toBeGreaterThan(1);
    expect(new Set([...v.roles.rungs, v.roles.floor]).size).toBe(v.roles.rungs.length + 1);
    expect(Object.keys(v.scales).sort()).toEqual([...v.roles.rungs, v.roles.floor].sort());
    expect(Number.isInteger(v.step) && v.step > 0, 'the step').toBe(true);
    for (const shape of v.order) {
      const { rungs, floor, ladder } = v.shapes[shape]!;
      expect(rungs.length, shape).toBe(v.roles.rungs.length);
      for (const size of [...rungs, floor, ...ladder]) expect(Number.isInteger(size) && size > 0, `${shape}: ${size}`).toBe(true);
      for (let i = 1; i < rungs.length; i++) expect(rungs[i]!, shape).toBeLessThanOrEqual(rungs[i - 1]!);
      expect(rungs[rungs.length - 1]!, shape).toBeGreaterThanOrEqual(floor);
      const distinct = [...new Set(rungs)];
      expect(ladder.slice(0, distinct.length), shape).toEqual(distinct);
      expect(ladder[ladder.length - 1], shape).toBe(floor);
      for (let i = 1; i < ladder.length; i++) expect(ladder[i]!, `${shape}: the ladder steps down`).toBeLessThan(ladder[i - 1]!);
      // after the last rung: a step at a time, the last step no more than one, and no size is left out
      const after = ladder.slice(distinct.length - 1);
      for (let i = 1; i < after.length; i++) {
        const gap = after[i - 1]! - after[i]!;
        if (i < after.length - 1) expect(gap, `${shape}: ${after[i - 1]} to ${after[i]}`).toBe(v.step);
        else expect(gap, `${shape}: the last step`).toBeLessThanOrEqual(v.step);
      }
    }
  }, READS_MADE_DATA_MS);
  it('holds the air a name keeps under its tags as a share of its rung\'s size, as the rule words it', () => {
    expect(view, 'views.handNames').toBeDefined();
    const { air } = view!;
    expect(Number.isInteger(air.parts) && air.parts > 1, 'the parts of the share').toBe(true);
    expect(air.share).toBe(1 / air.parts);
    expect(air.raw).toMatch(/^[a-z]+$/);
  }, READS_MADE_DATA_MS);
  it('names the rule\'s file and line of each part and the scale\'s line of each role, and both files are sources of the data set', () => {
    expect(prov, 'the provenance of views.handNames').toBeDefined();
    const p = prov!, v = view!;
    const sources = manifest.sources as Record<string, { sha256: string }>;
    for (const part of ['rungs', 'step', 'air', 'floor'] as const) {
      const at = p.parts[part];
      expect(at.line, part).toBeGreaterThan(0);
      expect(sources[at.file]?.sha256, part).toMatch(/^[0-9a-f]{64}$/);
      expect(p.sha256[at.file], part).toBe(sources[at.file]!.sha256);
    }
    expect(p.parts.air.raw).toBe(v.air.raw);
    expect(Object.keys(p.roles).sort()).toEqual([...v.roles.rungs, v.roles.floor].sort());
    for (const role of Object.keys(p.roles)) {
      const at = p.roles[role]!;
      expect(at.file, role).toBe(p.parts.floor.file);
      expect(at.raw, role).toContain(`'${role}':`);
      // the row as written holds the size of every shape, in the order of the shapes
      const cells = [...at.raw.slice(at.raw.indexOf('('), at.raw.indexOf(')')).matchAll(/\d+/g)].map((m) => Number(m[0]));
      expect(cells, role).toEqual(v.order.map((shape) => (role === v.roles.floor ? v.shapes[shape]!.floor : v.shapes[shape]!.rungs[v.roles.rungs.indexOf(role)]!)));
    }
    expect(p.parts.floor.line).toBe(p.roles[v.roles.floor]!.line);
    expect(p.file).toBe(p.parts.rungs.file);
    expect(p.line).toBe(p.parts.rungs.line);
    expect(p.where).toMatch(/^pipeline\/.+\.where\.tsv$/);
  }, READS_MADE_DATA_MS);
  it('gives a shape\'s sizes by name, and stops by name for a shape the type scale does not hold', () => {
    expect(typeof sizesOf, 'handNameSizes of src/data/index').toBe('function');
    for (const shape of view!.order) expect(sizesOf!(shape), shape).toEqual(view!.shapes[shape]);
    expect(() => sizesOf!('no_such_shape')).toThrow(/no_such_shape/);
  }, READS_MADE_DATA_MS);
});
