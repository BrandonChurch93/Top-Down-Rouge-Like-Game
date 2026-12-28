// The window rule (LR515) against a table of windows. Every expectation is read from the data
// (src/data/ui/rules.json, config/showcase.json) or from the ruling's own words (game-plan/rulings/LR515.md),
// or is computed from them; none is typed.
import './fit/limit-loop';
import { windowRestS, windowSideChangeShare } from '../../src/app/open';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import rules from '../../src/data/ui/rules.json';
import showcase from '../../config/showcase.json';
import { noInsets } from '../../src/core/window';
import type { WindowSpec } from '../../src/core/window';
import {
  FAMILIES, TOUCH_FAMILIES, axisScale, blockRect, changeAsksPause, designBox, hitRects, layoutWindow, ownMargin, pinnedRect, referenceInsets,
  referenceSize, referenceWindow, touchMin, touchScale,
} from '../../src/ui/window-rule';
import type { Family } from '../../src/ui/window-rule';

const ruling = readFileSync(new URL('../../archive/pre-mvp/game-plan/rulings/LR515.md', import.meta.url), 'utf8');
/** A number of the ruling, by the words round it. */
function said(re: RegExp): number[] {
  const m = ruling.match(re);
  if (!m) throw new Error(`LR515.md no longer says ${re}`);
  return m.slice(1).map(Number);
}
const windows = showcase.windows as unknown as Record<string, { width: number; height: number }>;
const NAMES: Record<string, Family> = { wide: 'computer', ipad: 'ipad', phoneUpright: 'upright_phone', phoneSideways: 'sideways_phone' };
const touchWindow = (widthPt: number, heightPt: number, deviceScale: number, insets = noInsets()): WindowSpec =>
  ({ name: null, width: widthPt * deviceScale, height: heightPt * deviceScale, deviceScale, touch: true, insets });

describe('LR515: the four reference windows', () => {
  for (const [name, family] of Object.entries(NAMES)) {
    it(`${name} gets ${family} at scale 1, its block on its design box`, () => {
      const win = referenceWindow(name, windows[name]!);
      const ref = referenceSize(family);
      expect(win.deviceScale).toBe(ref.pxPerPt);
      expect(win.touch).toBe(family !== 'computer');
      expect(win.insets).toEqual(referenceInsets(family));
      const lay = layoutWindow(win);
      expect(lay.family).toBe(family);
      expect(lay.scale).toBeCloseTo(1, 9);
      const box = designBox(family);
      expect(lay.block.x).toBeCloseTo(box.x * ref.pxPerPt, 6);
      expect(lay.block.y).toBeCloseTo(box.y * ref.pxPerPt, 6);
      expect(lay.block.width).toBeCloseTo(box.width * ref.pxPerPt, 6);
      expect(lay.block.height).toBeCloseTo(box.height * ref.pxPerPt, 6);
      // A box of the layout lands where the reference picture has it.
      const r = blockRect(lay, box);
      expect(r.x).toBeCloseTo(box.x * ref.pxPerPt, 6);
      expect(r.y).toBeCloseTo(box.y * ref.pxPerPt, 6);
    });
  }
  it('a window that is no reference shape is refused by name', () => {
    expect(() => referenceWindow('odd', { width: windows['wide']!.width + 1, height: windows['wide']!.height })).toThrow();
  });
});

describe('LR515 (c): the scale', () => {
  it('the computer scales by the smaller of the two sides and has no cap', () => {
    const ref = referenceSize('computer');
    for (const [kw, kh] of [[2, 3], [3, 2], [1 / 2, 1], [4, 4]] as const) {
      const lay = layoutWindow({ name: null, width: ref.width * kw, height: ref.height * kh, deviceScale: 1, touch: false, insets: noInsets() });
      expect(lay.family).toBe('computer');
      expect(lay.scale).toBeCloseTo(Math.min(kw, kh), 9);
      // The block is centred and nothing of it leaves the window.
      expect(lay.block.x + lay.block.width / 2).toBeCloseTo(lay.widthPx / 2, 0);
      expect(lay.block.y + lay.block.height / 2).toBeCloseTo(lay.heightPx / 2, 0);
    }
  });
  it('the axis formula is the smallest of its four terms', () => {
    const b = designBox('upright_phone');
    const m = ownMargin('upright_phone');
    const ref = referenceSize('upright_phone');
    const i = referenceInsets('upright_phone');
    const more = rules.window_rule.top_inset_more.upright_phone;
    const s = axisScale(ref.height, b.height, m.top, m.bottom, i.top + more, i.bottom);
    expect(s).toBeCloseTo(1, 9);
    expect(s).toBe(Math.min(ref.height / (m.top + m.bottom + b.height), (ref.height - i.top - more - i.bottom) / b.height, (ref.height - i.top - more) / (m.bottom + b.height), (ref.height - i.bottom) / (m.top + b.height)));
  });
  it('a touch family never passes the cap of the touch families', () => {
    const big = rules.window_rule.s_max_touch + 1;
    for (const family of TOUCH_FAMILIES) {
      const ref = referenceSize(family);
      expect(touchScale(family, ref.width * big, ref.height * big, noInsets())).toBe(rules.window_rule.s_max_touch);
    }
  });
  it('the design box times s lies inside the real safe box, for a table of touch windows', () => {
    const table: [number, number][] = [];
    for (const family of TOUCH_FAMILIES) {
      const ref = referenceSize(family);
      for (const k of rules.text_scales) table.push([ref.width * k, ref.height], [ref.width, ref.height * k], [ref.width * k, ref.height * k], [ref.width / k, ref.height / k]);
    }
    for (const [w, h] of table) {
      for (const insets of [noInsets(), referenceInsets('upright_phone'), referenceInsets('sideways_phone')]) {
        const lay = layoutWindow(touchWindow(w, h, referenceSize('upright_phone').pxPerPt, insets));
        const eps = 1; // the block's edge is rounded to a device pixel
        expect(lay.block.x).toBeGreaterThanOrEqual(lay.safe.x - eps);
        expect(lay.block.y).toBeGreaterThanOrEqual(lay.safe.y - eps);
        expect(lay.block.x + lay.block.width).toBeLessThanOrEqual(lay.safe.x + lay.safe.width + eps);
        expect(lay.block.y + lay.block.height).toBeLessThanOrEqual(lay.safe.y + lay.safe.height + eps);
        expect(lay.scale).toBeLessThanOrEqual(rules.window_rule.s_max_touch);
      }
    }
  });
});

describe('LR515 (d): the family', () => {
  it('the tall fold of the ruling gets the upright phone, larger, its iPad scale under the line', () => {
    const [w, h, sIpad] = said(/(\d+) by (\d+) pt, the rounded name[^)]*\(P2C-177 \(c\)\), s_ipad ([\d.]+)\)/);
    const [sUpright] = said(/the upright phone family, larger \(([\d.]+) there/);
    const digits = 3;
    expect(touchScale('ipad', w!, h!, noInsets())).toBeCloseTo(sIpad!, digits);
    expect(sIpad!).toBeLessThan(rules.window_rule.ipad_from);
    const lay = layoutWindow(touchWindow(w!, h!, 1));
    expect(lay.family).toBe('upright_phone');
    expect(lay.scale).toBeCloseTo(sUpright!, digits);
  });
  it('the near-square of the ruling gets the iPad family', () => {
    const [w, h, s] = said(/\((\d+) by (\d+) pt: ([\d.]+), [\d.]+%\)/);
    const lay = layoutWindow(touchWindow(w!, h!, 1));
    expect(lay.family).toBe('ipad');
    expect(lay.scale).toBeCloseTo(s!, 3);
    expect(lay.scale).toBeGreaterThanOrEqual(rules.window_rule.ipad_from);
  });
  it('no touch is the computer whatever the size; the same window always gets the same family', () => {
    for (const family of FAMILIES) {
      const ref = referenceSize(family);
      const spec = { name: null, width: ref.width, height: ref.height, deviceScale: 1, insets: noInsets() };
      expect(layoutWindow({ ...spec, touch: false }).family).toBe('computer');
      expect(layoutWindow({ ...spec, touch: true })).toEqual(layoutWindow({ ...spec, touch: true }));
    }
  });
  it('an iPad held upright gets the upright phone family; the family taken has the largest block of those on offer', () => {
    const ref = referenceSize('ipad');
    const lay = layoutWindow(touchWindow(ref.height, ref.width, ref.pxPerPt));
    expect(lay.family).toBe('upright_phone');
    const areas = TOUCH_FAMILIES.map((f) => {
      const s = touchScale(f, ref.height, ref.width, noInsets());
      const b = designBox(f);
      return { f, on: f !== 'ipad' || s >= rules.window_rule.ipad_from, area: b.width * b.height * s * s };
    }).filter((a) => a.on);
    expect(areas.reduce((a, b) => (b.area > a.area ? b : a)).f).toBe(lay.family);
  });
});

describe('LR515 (e): pins', () => {
  it('a pinned piece keeps its design offset times s from its anchor on the real safe box', () => {
    const ref = referenceSize('upright_phone');
    const grow = rules.text_scales[1]!;
    const lay = layoutWindow(touchWindow(ref.width * grow, ref.height * grow * grow, ref.pxPerPt, referenceInsets('upright_phone')));
    const d = designBox('upright_phone');
    const [px, py, pw, ph] = rules.shapes.upright_phone.pause_box as [number, number, number, number];
    const pause = { x: px, y: py, width: pw, height: ph };
    const k = lay.pxPerUnit;
    const tr = pinnedRect(lay, pause, 'top_right');
    expect(tr.x + tr.width).toBeCloseTo(lay.safe.x + lay.safe.width - (d.x + d.width - px - pw) * k, 6);
    expect(tr.y).toBeCloseTo(lay.safe.y + (py - d.y) * k, 6);
    const bl = pinnedRect(lay, pause, 'bottom_left');
    expect(bl.x).toBeCloseTo(lay.safe.x + (px - d.x) * k, 6);
    expect(bl.y + bl.height).toBeCloseTo(lay.safe.y + lay.safe.height - (d.y + d.height - py - ph) * k, 6);
    const span = pinnedRect(lay, { x: d.x, y: d.y, width: d.width, height: ph }, 'span_top');
    expect(span.x).toBeCloseTo(lay.safe.x, 6);
    expect(span.width).toBeCloseTo(lay.safe.width, 6);
    expect(span.height).toBeCloseTo(ph * k, 6);
    const mid = pinnedRect(lay, { x: d.x + d.width / 2 - pw / 2, y: d.y + d.height / 2 - ph / 2, width: pw, height: ph }, 'centre');
    expect(mid.x + mid.width / 2).toBeCloseTo(lay.safe.x + lay.safe.width / 2, 6);
    expect(mid.y + mid.height / 2).toBeCloseTo(lay.safe.y + lay.safe.height / 2, 6);
  });
});

describe('LR515 (f): the hit rectangle', () => {
  const ref = referenceSize('upright_phone');
  const lay = layoutWindow(referenceWindow('phoneUpright', windows['phoneUpright']!));
  const side = touchMin('upright_phone').width * ref.pxPerPt;
  it('a small thing alone grows evenly to the touch side', () => {
    const small = { x: lay.widthPx / 2, y: lay.heightPx / 2, width: side / 2, height: side / 2 };
    const [hit] = hitRects(lay, [small], ref.pxPerPt);
    expect(hit!.width).toBeCloseTo(side, 6);
    expect(hit!.height).toBeCloseTo(side, 6);
    expect(hit!.x + hit!.width / 2).toBeCloseTo(small.x + small.width / 2, 6);
  });
  it('a side stops at the midline to its neighbour and the other side gives what it could not', () => {
    const a = { x: lay.widthPx / 2, y: lay.heightPx / 2, width: side / 2, height: side };
    const gap = side / 8;
    const b = { x: a.x + a.width + gap, y: a.y, width: side / 2, height: side };
    const [ha, hb] = hitRects(lay, [a, b], ref.pxPerPt);
    expect(ha!.x + ha!.width).toBeCloseTo(a.x + a.width + gap / 2, 6);
    expect(hb!.x).toBeCloseTo(b.x - gap / 2, 6);
    expect(ha!.width).toBeCloseTo(side, 6);
    expect(hb!.width).toBeCloseTo(side, 6);
  });
  it('a side stops at the window\'s edge less the system\'s inset', () => {
    const top = { x: lay.widthPx / 2, y: lay.insetsPx.top, width: side, height: side / 2 };
    const [hit] = hitRects(lay, [top], ref.pxPerPt);
    expect(hit!.y).toBeCloseTo(lay.insetsPx.top, 6);
    expect(hit!.height).toBeCloseTo(side, 6);
  });
  it('a control inside a control does not stop it; a large thing keeps its drawn box; the computer has none', () => {
    const outer = { x: lay.widthPx / 4, y: lay.heightPx / 2, width: side * 2, height: side * 2 };
    const inner = { x: outer.x + side / 2, y: outer.y + side / 2, width: side / 2, height: side / 2 };
    const [ho, hi] = hitRects(lay, [outer, inner], ref.pxPerPt);
    expect(ho).toEqual(outer);
    expect(hi!.width).toBeCloseTo(side, 6);
    const wide = layoutWindow(referenceWindow('wide', windows['wide']!));
    expect(hitRects(wide, [inner], 1)).toEqual([inner]);
  });
});

describe('LR515 (h): a change of the window', () => {
  const upright = layoutWindow(referenceWindow('phoneUpright', windows['phoneUpright']!));
  const sideways = layoutWindow(referenceWindow('phoneSideways', windows['phoneSideways']!));
  it('Pause shows when the family changed', () => {
    expect(changeAsksPause(upright, sideways, windowSideChangeShare())).toBe(true);
    expect(changeAsksPause(upright, upright, windowSideChangeShare())).toBe(false);
  });
  it('the rest and the share the app reads are the ruling\'s own (the data\'s views of its words)', () => {
    const [pct] = said(/changed by more than (\d+)% since the last layout/);
    const [ms] = said(/(\d+) ms/);
    expect(windowSideChangeShare()).toBe(pct! / 100);
    expect(windowRestS()).toBe(ms! / 1000);
  });
  it('with a share for the sides, Pause shows when a side changed by more than it', () => {
    const [pct] = said(/changed by more than (\d+)% since the last layout/);
    const share = pct! / 100;
    const ref = referenceSize('upright_phone');
    const win = (k: number): WindowSpec => touchWindow(ref.width, ref.height * k, ref.pxPerPt, referenceInsets('upright_phone'));
    const base = layoutWindow(win(1));
    const little = layoutWindow(win(1 - share / 2));
    const much = layoutWindow(win(1 - share * 2));
    expect(little.family).toBe(base.family);
    expect(changeAsksPause(base, little, share)).toBe(false);
    if (much.family === base.family) expect(changeAsksPause(base, much, share)).toBe(true);
    expect(changeAsksPause(base, much, share)).toBe(true);
  });
});
