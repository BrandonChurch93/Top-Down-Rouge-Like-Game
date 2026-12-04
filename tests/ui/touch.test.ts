// M8, the touch test (work/PHASE-2-MAP.md l.30, the row G1 l.185; kit/05-ARCHITECTURE.md l.238: "no hit rectangle
// is under the size LR515 promises"). Every composed layout of the three touch shapes under src/ui/layouts/ is
// composed as the page composes it, in its family's reference window with that window's system insets forced
// (rules.json window_rule.reference_insets), and every live touch thing's hit rectangle (LR515 (f),
// game-plan/rulings/LR515.md l.17, made by src/ui/window-rule.ts) is asked three things: each side is the
// family's touch side or more; it lies in the window less the insets; it lies over no other's.
// A screen joins by its folder alone. It prints the touch things tested in each shape and the count that miss.
// PICK (game-plan/rulings/LR515.md l.19, (g): the floors "are measured on the reference window and scale with s";
// 44 pt is promised down to 0.916 on a phone and 0.75 on the iPad family, and neither 44 nor 0.916 is a value of
// src/data/): the windows here are the three reference windows only. To undo: when the data names the two,
// add the tight windows to WINDOWS below.
import './fit/limit-files';
import { afterAll, describe, expect, it } from 'vitest';
import rules from '../../src/data/ui/rules.json';
import { compose } from '../../src/ui/compose';
import type { LayoutFile } from '../../src/ui/layouts';
import { designBox, layoutWindow, referenceInsets, referenceSize, touchMin, TOUCH_FAMILIES } from '../../src/ui/window-rule';
import type { Family, Rect, TouchFamily } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { everyElement, layoutsOf, screenFolders, tally } from './fit/walk';

const shapes = (rules as unknown as { shapes: Record<Family, { sizes: Record<string, unknown> }> }).shapes;
/** The one kind of control the plan sizes that is no touch thing of its own: "a toggle is pressed by its row" (game-plan/rulings/LR515.md l.17, (f)). */
const BY_ITS_ROW = 'toggle';

/** The parts of a float a sum of halves may lose: a tool's tolerance in device pixels, not a number of the game. */
const EPS = 1e-6;
/** Two halves make a whole: the made-up thing of the test's own check is half the touch side wide. */
const HALVES = 2;

/** The family's reference window, its system insets forced. */
function windowOf(family: TouchFamily) {
  const ref = referenceSize(family);
  const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: true, insets: referenceInsets(family) };
  return { win, lay: layoutWindow(win) };
}
const composedOf = (file: LayoutFile, family: TouchFamily) => {
  const { win, lay } = windowOf(family);
  return { lay, win, made: compose(file, lay, { overScene: false, words, nameOf, deviceScale: win.deviceScale }) };
};

/** The roles the plan sizes as controls (rules.json shapes.<family>.sizes) that the build makes a touch thing of, asked of the build itself: one element of the role, composed. */
function taken(family: TouchFamily): Set<string> {
  const out = new Set<string>();
  for (const role of Object.keys(shapes[family].sizes)) {
    const one = { screen: 'touch', screen_id: 'touch', shape: family, text_scale: rules.text_scales[0]!, elements: [{ name: role, role, box: [0, 0, 0, 0] }] } as unknown as LayoutFile;
    if (composedOf(one, family).made.controls.length > 0) out.add(role);
  }
  return out;
}

const within = (a: Rect, b: Rect): boolean => b.x >= a.x - EPS && b.y >= a.y - EPS && b.x + b.width <= a.x + a.width + EPS && b.y + b.height <= a.y + a.height + EPS;
const cross = (a: Rect, b: Rect): boolean => a.x < b.x + b.width - EPS && b.x < a.x + a.width - EPS && a.y < b.y + b.height - EPS && b.y < a.y + a.height - EPS;

/** How many live touch things a window cut, over the whole walk: each judged by LR515 (f)'s last sentence. */
let cutRows = 0;

/** The live touch things of one layout in its family's reference window, and those that miss. */
function judgeFile(file: LayoutFile, family: TouchFamily, at: string): { tested: number; notLive: number; misses: string[] } {
  const { lay, win, made: page } = composedOf(file, family);
  const min = touchMin(family);
  const room: Rect = { x: lay.insetsPx.left, y: lay.insetsPx.top, width: lay.widthPx - lay.insetsPx.left - lay.insetsPx.right, height: lay.heightPx - lay.insetsPx.top - lay.insetsPx.bottom };
  // A touch thing is a control a finger reaches: one that waits out of its list's sight is none until the list is moved.
  const live = page.controls.filter((control) => control.enabled && !control.unseen);
  const misses: string[] = [];
  live.forEach((control, i) => {
    const why: string[] = [];
    const w = control.hit.width / win.deviceScale;
    const h = control.hit.height / win.deviceScale;
    // A row its window cuts is pressed only on the part of it that shows: its hit rectangle ends at the window's
    // edge on each side that edge cuts it, and on that axis it is not asked for a touch side (game-plan/rulings/
    // LR515.md l.17 (f), its last sentence; the lead's BUILD-33, point 8 (c): "For a cut row alone").
    const stop = control.stop;
    const cutDown = stop?.top !== undefined || stop?.bottom !== undefined;
    const cutAcross = stop?.left !== undefined || stop?.right !== undefined;
    if (stop !== undefined) {
      cutRows += 1;
      const hit = control.hit;
      const past = (stop.top !== undefined && hit.y < stop.top - EPS) || (stop.bottom !== undefined && hit.y + hit.height > stop.bottom + EPS)
        || (stop.left !== undefined && hit.x < stop.left - EPS) || (stop.right !== undefined && hit.x + hit.width > stop.right + EPS);
      if (past) why.push('its hit rectangle passes the edge of the window that cuts it');
      if (hit.width <= EPS || hit.height <= EPS) why.push('its hit rectangle is nothing though it is live');
    }
    if ((!cutAcross && w < min.width - EPS) || (!cutDown && h < min.height - EPS)) why.push(`its hit rectangle is ${w.toFixed(1)} by ${h.toFixed(1)} pt, under ${min.width} by ${min.height}`);
    if (!within(room, control.hit)) why.push('its hit rectangle leaves the window less the insets');
    // A control inside a control (a small button on a row) and its outer one do not stop each other (LR515 (f)).
    const over = live.map((_, j) => j).filter((j) => j !== i && cross(control.hit, live[j]!.hit) && !within(control.drawn, live[j]!.drawn) && !within(live[j]!.drawn, control.drawn));
    if (over.length > 0) why.push(`its hit rectangle lies over that of ${over.map((j) => `"${live[j]!.name}"`).join(', ')}`);
    if (why.length === 0) return;
    misses.push(`${at}: "${control.name}" (${control.id}): ${why.join('; ')}`);
  });
  return { tested: live.length, notLive: page.controls.length - live.length, misses };
}

interface Count { layouts: Record<string, number>; tested: Record<string, number>; notLive: Record<string, number>; misses: string[]; noThing: string[]; byRow: number }
const fresh = (): Count => ({ layouts: {}, tested: {}, notLive: {}, misses: [], noThing: [], byRow: 0 });
const add = (to: Record<string, number>, key: string, n = 1): void => { to[key] = (to[key] ?? 0) + n; };
const sum = (of: Record<string, number>): number => Object.values(of).reduce((a, b) => a + b, 0);
const all = fresh();
const lines: string[] = [];
const noTouch: string[] = [];

describe('M8: every touch thing of a composed screen in the three touch shapes, the insets forced', () => {
  const made = Object.fromEntries(TOUCH_FAMILIES.map((family) => [family, taken(family)])) as Record<TouchFamily, Set<string>>;

  it('each touch family\'s reference window, its insets forced, gets that family at the scale of one', () => {
    for (const family of TOUCH_FAMILIES) {
      const { win, lay } = windowOf(family);
      expect(lay.family, family).toBe(family);
      expect(lay.scale, family).toBe(lay.pxPerUnit / win.deviceScale);
      expect(lay.pxPerUnit, family).toBe(referenceSize(family).pxPerPt);
    }
  });

  it('tells a miss where it is one: a touch thing half the touch side wide between two others, and one that leaves the window', () => {
    for (const family of TOUCH_FAMILIES) {
      const role = [...made[family]][0]!;
      const min = touchMin(family);
      const box = designBox(family);
      const half = { width: min.width / HALVES, height: min.height };
      const first = rules.text_scales[0]!;
      // Three side by side with no room between them: the one in the middle stops at its own edges.
      const row = [0, half.width, half.width + half.width].map((x, i) => ({ name: `thing ${i}`, role, box: [box.x + x, box.y, half.width, half.height] }));
      const tight = judgeFile({ screen: 'touch', screen_id: 'touch', shape: family, text_scale: first, elements: row } as unknown as LayoutFile, family, 'made up');
      expect(tight.tested, family).toBe(row.length);
      expect(tight.misses.filter((m) => m.includes('"thing 1"') && m.includes('under')), family).toHaveLength(1);
      // One whose box begins at the window's own corner, inside the system's inset where the family has one there.
      const corner = judgeFile({ screen: 'touch', screen_id: 'touch', shape: family, text_scale: first, elements: [{ name: 'corner', role, box: [0, 0, min.width, min.height] }] } as unknown as LayoutFile, family, 'made up');
      const insets = referenceInsets(family);
      expect(corner.misses.some((m) => m.includes('leaves the window')), family).toBe(insets.top > 0 || insets.left > 0);
      // And one that has its side and its room misses nothing.
      const whole = judgeFile({ screen: 'touch', screen_id: 'touch', shape: family, text_scale: first, elements: [{ name: 'whole', role, box: [box.x, box.y, min.width, min.height] }] } as unknown as LayoutFile, family, 'made up');
      expect(whole.misses, family).toEqual([]);
    }
  });

  for (const screen of screenFolders()) {
    it(`${screen}: every live touch thing has its touch side, lies in the window less the insets and over no other`, () => {
      const c = fresh();
      for (const held of layoutsOf(screen)) {
        const family = held.file.shape as TouchFamily;
        if (!(TOUCH_FAMILIES as readonly string[]).includes(family)) continue;
        const at = `${screen}/${held.name}`;
        add(c.layouts, family);
        // A control the plan sizes that the build makes no touch thing of is a miss; a toggle is pressed by the row it lies in.
        for (const { el, outer } of everyElement(held.file)) {
          if (el.role === undefined || !(el.role in shapes[family].sizes) || made[family].has(el.role)) continue;
          if (el.role === BY_ITS_ROW && outer.some((o) => o.role !== undefined && made[family].has(o.role))) c.byRow += 1;
          else c.noThing.push(`${at}: "${el.name}" (${el.role}): the build makes no touch thing of it`);
        }
        const judged = judgeFile(held.file, family, at);
        add(c.tested, family, judged.tested);
        add(c.notLive, family, judged.notLive);
        c.misses.push(...judged.misses);
      }
      lines.push(sum(c.layouts) === 0
        ? `touch: ${screen}: no layout of a touch shape (the plan composed it for the computer alone)`
        : `touch: ${screen}: layouts ${tally(c.layouts)}; touch things tested ${tally(c.tested)}; not live (dim, off, under a prompt, or more than half out of its list's window) ${sum(c.notLive)}; toggles pressed by their row ${c.byRow}; miss ${c.misses.length}; controls of the plan with no touch thing ${c.noThing.length}`);
      if (sum(c.layouts) === 0) noTouch.push(screen);
      for (const part of ['layouts', 'tested', 'notLive'] as const) for (const [k, n] of Object.entries(c[part])) add(all[part], k, n);
      all.misses.push(...c.misses);
      all.noThing.push(...c.noThing);
      all.byRow += c.byRow;
      expect(c.misses, `${screen}: touch things that miss`).toEqual([]);
      expect(c.noThing, `${screen}: controls of the plan the build makes no touch thing of`).toEqual([]);
    });
  }

  afterAll(() => {
    // The line that begins "M8: " is the one the gate of Phase 2 reads (tools/GATE-2.md, the tools builder's seam).
    console.log([
      ...lines,
      `touch: ALL: ${screenFolders().length} screens; layouts ${tally(all.layouts)}; not live ${sum(all.notLive)}`,
      `touch: screens with no layout of a touch shape: ${noTouch.length}${noTouch.length > 0 ? ` (${noTouch.join(', ')})` : ''}`,
      `touch: toggles pressed by their row (LR515 (f)): ${all.byRow}; controls of the plan with no touch thing: ${all.noThing.length}`,
      `touch: touch things a window cuts, each judged on the part of it that shows (LR515 (f), its last sentence): ${cutRows}`,
      `M8: touch things tested ${tally(all.tested)} (${sum(all.tested)} in all); miss ${all.misses.length + all.noThing.length}`,
    ].join('\n'));
  });
});
