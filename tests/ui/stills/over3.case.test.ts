// THE CASE OF THE LOOK tests/ui/stills/over3.mjs, held under Node (the keeper's rows O2148 and O3808): what
// the look's page draws is a stand of the measure with a mark's place over the knight's picture, come to rest,
// and a bar of that kind whose row tells boxes. The look itself (a browser) is no part of `npm test`.
import { describe, expect, it } from 'vitest';
import { loadLayout } from '../../../src/ui/layouts';
import { overBoxes } from '../../../src/ui/status-row-over';
import { PHASE_1_BODIES } from '../../../src/scenes/level/dev/demo-state';
import { layoutWindow, textScales } from '../../../src/ui/window-rule';
import { barBound, barState, bed, BODY, PCT, pictureOf, reachOf, SHOWN, foeSpecs, standsOf, stoodAt, windowOf, WINDOWS, worstOf } from './over3.case';

/** The limit of a clause, in ms: the whole measure of a window is ridden. */
const RIDES_MS = 600_000;

describe('the case of the look at the knight over the marks of a boss\'s status row', () => {
  it.each(WINDOWS)('%s: the worst stand of the measure rests under a mark\'s place, and the bar of its kind, bound with all five marks, tells boxes of which one lies on his picture', async (name) => {
    const stood = worstOf(name);
    expect(stood).toBeDefined();
    expect(stood!.rested).toBe(true);
    expect(stood!.place).toBeGreaterThan(0);
    expect(stood!.under).toBeGreaterThan(0);
    const lay = layoutWindow(windowOf(name));
    // The stand laid again, as the page lays it: the same place.
    const { f, fight } = bed(name, stood!.kind, stood!.fromLeft, stood!.fromTop);
    expect(stoodAt(f, fight, reachOf(stood!.kind), stood!.share)).toBe(true);
    const pic = pictureOf(f.state, lay);
    const bar = barState(name, stood!.kind, SHOWN);
    const file = await loadLayout(bar.screen, bar.moment, lay.family, textScales()[0]! * PCT);
    const boxes = overBoxes(barBound(file, bar.screen, bar.state), lay);
    expect(boxes.length).toBeGreaterThanOrEqual(SHOWN.length);
    // A box told reaches under the top of his picture, across his body's breadth (the measure's own reading of a place).
    const on = boxes.filter((b) => b.y + b.h > pic.top && b.x < pic.at + BODY * pic.perL && b.x + b.w > pic.at - BODY * pic.perL);
    expect(on.length).toBeGreaterThan(0);
    if (process.env['G3_TABLE'] !== undefined) console.log(`OVER3 CASE ${name}: ${stood!.kind}, under ${stood!.under.toFixed(2)} px, place ${stood!.place}, at the lock ${stood!.fromLeft.toFixed(2)} L from the left, ${stood!.fromTop.toFixed(2)} L from the top, share ${stood!.share}; ${bar.screen} ${bar.moment} ${lay.family}; boxes ${boxes.length}, on him ${on.length}; his picture at ${pic.at.toFixed(1)}, top ${pic.top.toFixed(1)}, foot ${pic.foot.toFixed(1)}, ${pic.perL.toFixed(2)} px a L`);
  }, RIDES_MS);

  it.each(WINDOWS)('%s: the stands the tool draws are those with a mark\'s place over his picture, the deepest first, and the first is the worst stand; the bodies the made case tries before him are of the first land\'s row, its first among them', (name) => {
    const stands = standsOf(name);
    expect(stands.length).toBeGreaterThan(0);
    expect(stands[0]).toEqual(worstOf(name));
    for (const s of stands) expect(s.place).toBeGreaterThan(0);
    for (let i = 1; i < stands.length; i++) expect(stands[i]!.under).toBeLessThanOrEqual(stands[i - 1]!.under);
    // The bodies the made case tries before him: some, each one of the row, the row's first among them, none twice.
    const specs = foeSpecs(name, stands[0]!);
    expect(specs.length).toBeGreaterThan(0);
    expect(specs[0]).toBe(0);
    expect(new Set(specs).size).toBe(specs.length);
    for (const spec of specs) expect(PHASE_1_BODIES[spec]).toBeDefined();
    if (process.env['G3_TABLE'] !== undefined) console.log(`OVER3 FOES ${name}: the row's bodies ${specs.join(', ')} of ${PHASE_1_BODIES.length}`);
    if (process.env['G3_TABLE'] !== undefined) console.log(`OVER3 STANDS ${name}: ${stands.length} stands; under the row's foot ${stands[0]!.under.toFixed(2)} px the deepest, ${stands[stands.length - 1]!.under.toFixed(2)} px the least; ${stands.filter((s) => s.under === stands[0]!.under).length} as deep as the deepest`);
  }, RIDES_MS);
});
