// THE STALL'S OWED GROUND LIES UNDER THE STALL'S FRAME (row O2495; the kit builder's KIT 123, Dec 9, 2026: on
// the Stable the lilac outline of the stall's stand-in ground lies over the chamfered corner plates of the
// frame around it).
//
// THE CAUSE, READ. The planning's file lays the frame of the stall (`panel.frame`, with its own floor), and
// AFTER it a stand-in for the stall's painted backdrop, which is owed: a square of a fill and a stroke, in
// from the frame's edge by less than the frame's corner slice. What is laid later is drawn over: the square's
// corners stand on the frame's corner plates.
//
// THE RULE HELD HERE: on the page as the binder gives it, in every file of the Stable in every window at the
// three Text sizes, a ground whose painting is owed and which reaches into the corner slices of a frame of the
// kit around it is drawn BEFORE that frame, and the frame is laid hollow over it (the record's own word for a
// frame that lies over a painting: `floor: false`), so the frame's ring and its corner plates lie over the
// ground whatever shape the kit draws them.
//
// No number of the game is typed: a frame's corner slice is the register's, the boxes the carried files'.
import { describe, expect, it, vi } from 'vitest';
import { bound } from '../../../src/ui/bound';
import { freshRunUi } from '../../../src/ui/flow';
import { COMMITTED } from '../../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { G2_READS_FILES_MS, carried, composedOf } from './g2-kit';

vi.setConfig({ testTimeout: G2_READS_FILES_MS });

const SCREEN = 'stable';
const [X, Y, W, H] = [0, 1, 2, 3] as const;
/** Less than this of a unit is the arithmetic's own. */
const NEAR = 1e-3;
/** The word a layout puts before the name of a thing whose painting is owed. */
const OWED = /^PLACEHOLDER /;
/** A ground whose painting is owed: a plain face of the file, no part of the kit and no picture. */
const isGround = (el: LayoutElement): boolean => OWED.test(el.name) && el.box !== undefined && el.part === undefined && el.picture === undefined && (el.fill !== undefined || el.stroke !== undefined);
const rowOf = (el: LayoutElement) => (el.part === undefined ? undefined : COMMITTED.parts[el.part]);
const isFrame = (el: LayoutElement): boolean => el.box !== undefined && rowOf(el)?.kind === 'frame';
/** How far inside a frame's box a ground's box lies, at its nearest side; under nought where it leaves it. */
const inset = (frame: LayoutElement, ground: LayoutElement): number => {
  const [f, g] = [frame.box!, ground.box!];
  return Math.min(g[X]! - f[X]!, g[Y]! - f[Y]!, f[X]! + f[W]! - g[X]! - g[W]!, f[Y]! + f[H]! - g[Y]! - g[H]!);
};
/** A frame's corner slice, in the layout's units: the element's own where the file gives one, else the register's. */
const sliceOf = (frame: LayoutElement): number => frame.slice_pt ?? rowOf(frame)?.slice_pt ?? 0;

describe("the Stable: the stall's owed ground lies under the stall's frame", () => {
  it('in every file, every window, the three Text sizes: a ground that reaches into the corner slices of the frame around it is drawn before the frame, and the frame is laid hollow over it', () => {
    const all = carried(SCREEN);
    const told: string[] = [];
    let grounds = 0;
    for (const c of all) {
      const sibling = (moment: string): LayoutFile | null => all.find((o) => o.moment === moment && o.family === c.family && o.size === c.size)?.file ?? null;
      const page = bound(SCREEN, c.file, null, freshRunUi(), true, sibling);
      const top = page.elements;
      for (const ground of top) {
        if (!isGround(ground) || ground.hidden === true) continue;
        const frame = top.find((f) => f !== ground && f.hidden !== true && isFrame(f) && inset(f, ground) >= -NEAR && inset(f, ground) < sliceOf(f) - NEAR);
        if (frame === undefined) continue;
        grounds += 1;
        // What the painter is handed, in its order: the items that go with the ground, the item of the frame.
        const items = composedOf(page, top).items.map((item) => ({ item, as: JSON.stringify(item) }));
        const lessGround = new Set(composedOf(page, top.filter((el) => el !== ground)).items.map((item) => JSON.stringify(item)));
        const lessFrame = new Set(composedOf(page, top.filter((el) => el !== frame)).items.map((item) => JSON.stringify(item)));
        const ofGround = items.flatMap(({ as }, i) => (lessGround.has(as) ? [] : [i]));
        const ofFrame = items.flatMap(({ item, as }, i) => (!lessFrame.has(as) && item.kind === 'rect' && item.piece?.part === frame.part ? [i] : []));
        const at = `${c.name}, "${ground.name}" in "${frame.name}" (${frame.part})`;
        if (ofGround.length === 0 || ofFrame.length === 0) { told.push(`${at}: ${ofGround.length} items of the ground, ${ofFrame.length} of the frame: not found as composed`); continue; }
        if (Math.max(...ofGround) > Math.min(...ofFrame)) told.push(`${at}: the ground is drawn at ${ofGround.join(', ')}, the frame at ${ofFrame.join(', ')}: the ground lies over the frame, ${inset(frame, ground)} in where its corner slice is ${sliceOf(frame)}`);
        for (const i of ofFrame) { const item = items[i]!.item; if (item.kind === 'rect' && item.piece?.floor !== false) told.push(`${at}: the frame is laid with its floor, which lies over a ground drawn before it`); }
      }
    }
    console.log(`the Stable's owed grounds in a frame's corner slices: ${grounds} on ${all.length} files, ${told.length} faults`);
    expect(grounds).toBeGreaterThan(0);
    expect(told.length, told.slice(0, 30).join('\n')).toBe(0);
  });
});
