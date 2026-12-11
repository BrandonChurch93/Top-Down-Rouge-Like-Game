// M8, the touch test (work/PHASE-2-MAP.md l.30, the row G1 l.185; kit/05-ARCHITECTURE.md l.238: "no hit rectangle
// is under the size LR515 promises"). Every composed layout of the three touch shapes under src/ui/layouts/ is
// composed as the page composes it, in its family's reference window with that window's system insets forced
// (rules.json window_rule.reference_insets), and every live touch thing's hit rectangle (LR515 (f),
// game-plan/rulings/LR515.md l.17, made by src/ui/window-rule.ts) is asked three things: each side is the
// family's touch side or more; it lies in the window less the insets; it lies over no other's.
// A screen joins by its folder alone. It prints the touch things tested in each shape and the count that miss.
// THE TIGHT WINDOWS (game-plan/rulings/LR515.md l.19, (g): the floors "are measured on the reference window and
// scale with s"; "Promised on every touch window whose family is the iPad family or a phone family at ... or
// more: ... every hit side ... pt or more"). The data names the sentence's numbers since DV15 (src/data/ui/
// rules.json `window_rule.phone_from`, `promised_hit_side_pt`, beside `ipad_from`; the map's row O71), so each
// family is walked a second time in the smallest window the promise still holds in, and there every live touch
// thing is asked for the promised side in real pt, the window less the insets, and no other's ground.
// PICK (the plan names the promise's lower end by its scale and gives no one window for it): a family's tight
// window is its reference window made smaller evenly, a device pixel of its width at a time, its system insets
// kept as they are (an inset is the device's and does not shrink with the window), down to the last one in which
// the rule's own s (touchScale) is still the promise's lower end or more and the window still gets that family.
// To undo: name another window in tightWindowOf below.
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
/** Where a made-up thing of the test's own checks says it lies: no place of a screen. */
const MADE_UP = 'made up';

/** The numbers of the promise, by their names in the data (LR515 (g); pipeline/lib/windowpromise.mjs). */
const promise = rules.window_rule as unknown as { ipad_from: number; phone_from: number; promised_hit_side_pt: number };
/** The scale down to which a family's sizes are promised: the iPad family's own lower end, a phone family's `phone_from`. */
const promisedFrom = (family: TouchFamily): number => (family === 'ipad' ? promise.ipad_from : promise.phone_from);

/** The family's reference window, its system insets forced. */
function referenceOf(family: TouchFamily) {
  const ref = referenceSize(family);
  const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: true, insets: referenceInsets(family) };
  return { win, lay: layoutWindow(win) };
}
/** The family's tight window (the PICK above): the smallest even cut of its reference window that still holds the promise. */
function tightWindowOf(family: TouchFamily) {
  const ref = referenceSize(family);
  let held = referenceOf(family);
  for (let width = ref.width * ref.pxPerPt - 1; width > 0; width -= 1) {
    const win = { ...held.win, width, height: Math.round((width * ref.height) / ref.width) };
    const lay = layoutWindow(win);
    if (lay.family !== family || lay.scale < promisedFrom(family)) break;
    held = { win, lay };
  }
  return held;
}
const TIGHT = Object.fromEntries(TOUCH_FAMILIES.map((family) => [family, tightWindowOf(family)])) as Record<TouchFamily, ReturnType<typeof referenceOf>>;
const windowOf = (family: TouchFamily, tight = false) => (tight ? TIGHT[family] : referenceOf(family));
const composedOf = (file: LayoutFile, family: TouchFamily, tight = false) => {
  const { win, lay } = windowOf(family, tight);
  return { lay, win, made: compose(file, lay, { overScene: false, words, nameOf, deviceScale: win.deviceScale }) };
};
/** The side asked of a hit rectangle, in real pt: the family's touch side in its reference window, the promised side in its tight one. */
const sideAsked = (family: TouchFamily, tight: boolean): { width: number; height: number } =>
  (tight ? { width: promise.promised_hit_side_pt, height: promise.promised_hit_side_pt } : touchMin(family));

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
/** The least side met in each family's tight window, in real pt, with its place: how near the promise the build comes. */
const leastTight: Partial<Record<TouchFamily, { side: number; at: string }>> = {};

/** The live touch things of one layout in its family's reference window (or its tight one), and those that miss. */
function judgeFile(file: LayoutFile, family: TouchFamily, at: string, tight = false): { tested: number; notLive: number; misses: string[] } {
  const { lay, win, made: page } = composedOf(file, family, tight);
  const min = sideAsked(family, tight);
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
      if (!tight) cutRows += 1;
      const hit = control.hit;
      const past = (stop.top !== undefined && hit.y < stop.top - EPS) || (stop.bottom !== undefined && hit.y + hit.height > stop.bottom + EPS)
        || (stop.left !== undefined && hit.x < stop.left - EPS) || (stop.right !== undefined && hit.x + hit.width > stop.right + EPS);
      if (past) why.push('its hit rectangle passes the edge of the window that cuts it');
      if (hit.width <= EPS || hit.height <= EPS) why.push('its hit rectangle is nothing though it is live');
    }
    if (tight && at !== MADE_UP) {
      const side = Math.min(cutAcross ? Infinity : w, cutDown ? Infinity : h);
      if (side < (leastTight[family]?.side ?? Infinity)) leastTight[family] = { side, at: `${at} "${control.name}"` };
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

const tightAll = fresh();
const tightLines: string[] = [];

describe('M8: every touch thing of a composed screen in each touch shape\'s tight window, where the promise of LR515 (g) ends', () => {
  it('each family\'s tight window gets that family at the promise\'s lower end or more, and the window a device pixel narrower does not', () => {
    for (const family of TOUCH_FAMILIES) {
      const { win, lay } = TIGHT[family];
      const ref = referenceSize(family);
      expect(lay.family, family).toBe(family);
      expect(lay.scale, family).toBeGreaterThanOrEqual(promisedFrom(family));
      expect(lay.scale, family).toBeLessThan(referenceOf(family).lay.scale);
      const less = layoutWindow({ ...win, width: win.width - 1, height: Math.round(((win.width - 1) * ref.height) / ref.width) });
      expect(less.family !== family || less.scale < promisedFrom(family), family).toBe(true);
    }
  });

  it('asks the promised side there, a side smaller than the reference window\'s touch side', () => {
    for (const family of TOUCH_FAMILIES) {
      const asked = sideAsked(family, true), full = touchMin(family);
      expect(asked.width, family).toBeLessThan(full.width);
      expect(asked.height, family).toBeLessThan(full.height);
    }
  });

  it('tells a miss there where it is one: a touch thing half the promised side wide between two others, and none for one that has its room', () => {
    for (const family of TOUCH_FAMILIES) {
      const role = [...taken(family)][0]!;
      const box = designBox(family);
      const half = { width: promise.promised_hit_side_pt / HALVES, height: promise.promised_hit_side_pt };
      const first = rules.text_scales[0]!;
      const row = [0, half.width, half.width + half.width].map((x, i) => ({ name: `thing ${i}`, role, box: [box.x + x, box.y, half.width, half.height] }));
      const packed = judgeFile({ screen: 'touch', screen_id: 'touch', shape: family, text_scale: first, elements: row } as unknown as LayoutFile, family, MADE_UP, true);
      expect(packed.tested, family).toBe(row.length);
      expect(packed.misses.filter((m) => m.includes('"thing 1"') && m.includes(`under ${promise.promised_hit_side_pt} by ${promise.promised_hit_side_pt}`)), family).toHaveLength(1);
      // One of the reference's own touch side with room about it: drawn smaller here, grown to its side again.
      const min = touchMin(family);
      const whole = judgeFile({ screen: 'touch', screen_id: 'touch', shape: family, text_scale: first, elements: [{ name: 'whole', role, box: [box.x, box.y, min.width, min.height] }] } as unknown as LayoutFile, family, MADE_UP, true);
      expect(whole.misses, family).toEqual([]);
    }
  });

  for (const screen of screenFolders()) {
    it(`${screen}: in its family's tight window every live touch thing has the promised side, lies in the window less the insets and over no other`, () => {
      const c = fresh();
      for (const held of layoutsOf(screen)) {
        const family = held.file.shape as TouchFamily;
        if (!(TOUCH_FAMILIES as readonly string[]).includes(family)) continue;
        add(c.layouts, family);
        const judged = judgeFile(held.file, family, `${screen}/${held.name}`, true);
        add(c.tested, family, judged.tested);
        add(c.notLive, family, judged.notLive);
        c.misses.push(...judged.misses);
      }
      if (sum(c.layouts) > 0) tightLines.push(`touch: tight: ${screen}: touch things tested ${tally(c.tested)}; miss ${c.misses.length}`);
      for (const part of ['layouts', 'tested', 'notLive'] as const) for (const [k, n] of Object.entries(c[part])) add(tightAll[part], k, n);
      tightAll.misses.push(...c.misses);
      expect(c.misses, `${screen}: touch things that miss in the tight window`).toEqual([]);
    });
  }

  afterAll(() => {
    const windows = TOUCH_FAMILIES.map((family) => {
      const { win, lay } = TIGHT[family];
      return `${family} ${win.width} by ${win.height} px at ${win.deviceScale} px a pt, s ${lay.scale.toFixed(4)} (promised from ${promisedFrom(family)})`;
    });
    console.log([
      ...tightLines,
      `touch: tight windows: ${windows.join('; ')}; the side asked ${promise.promised_hit_side_pt} pt`,
      `touch: tight: the least side met: ${TOUCH_FAMILIES.map((family) => `${family} ${leastTight[family] === undefined ? 'none' : `${leastTight[family]!.side.toFixed(2)} pt (${leastTight[family]!.at})`}`).join('; ')}`,
      // A second line the gate of Phase 2 reads with the first (tools/lib/gate2.mjs: a line that begins with the id and a colon).
      `M8: in the tight windows: touch things tested ${tally(tightAll.tested)} (${sum(tightAll.tested)} in all); miss ${tightAll.misses.length}`,
    ].join('\n'));
  });
});
