// The ring of the keys' focus (the lead's ruling of Dec 4, 2026, 7:34 PM MT: "the focus ring must part from the
// button's edge at the game size"; its yes of 7:40 PM MT: "the ring stands the kit's own focus_ring.offset from
// the control's edge, offset and width in the window's units and not raw pixels").
import '../ui/fit/limit-files';
import { describe, expect, it } from 'vitest';
import { ringAt } from '../../src/app/focus-ring';
import styles from '../../src/data/ui/styles.json';
import { layoutWindow } from '../../src/ui/window-rule';
import showcase from '../../config/showcase.json';
import { WINDOW_NAMES, windowOf } from './helpers';

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const HALF = 2;

describe('the ring of the focus stands off the control\'s edge, in the window\'s units', () => {
  it.each(WINDOWS)('%s: the line is the style\'s width and its inner edge the style\'s offset from the control, on every side', (name) => {
    const lay = layoutWindow(windowOf(name));
    // A control as large as the window's block: any rectangle of the window.
    const drawn = lay.block;
    const ring = ringAt(drawn, lay.pxPerUnit);
    expect(ring.width).toBe(styles.focus_ring.gold_w * lay.pxPerUnit);
    // READ in src/ui/paint.ts, Painter.show: the painter strokes a line `width` wide whose middle runs `width`
    // outside the rectangle it is given. The line's inner edge is half a width nearer.
    const inner = {
      left: ring.rect.x - ring.width / HALF, top: ring.rect.y - ring.width / HALF,
      right: ring.rect.x + ring.rect.width + ring.width / HALF, bottom: ring.rect.y + ring.rect.height + ring.width / HALF,
    };
    const gap = styles.focus_ring.offset * lay.pxPerUnit;
    expect(drawn.x - inner.left).toBeCloseTo(gap);
    expect(drawn.y - inner.top).toBeCloseTo(gap);
    expect(inner.right - (drawn.x + drawn.width)).toBeCloseTo(gap);
    expect(inner.bottom - (drawn.y + drawn.height)).toBeCloseTo(gap);
    // The control's own rectangle is not changed.
    expect(drawn).toEqual(lay.block);
  });

  it('the gap and the line grow with the window\'s units: no window draws them thinner than the computer\'s, unit for unit', () => {
    const per = WINDOWS.map((name) => { const lay = layoutWindow(windowOf(name)); const ring = ringAt(lay.block, lay.pxPerUnit); return { width: ring.width / lay.pxPerUnit, out: (lay.block.x - ring.rect.x) / lay.pxPerUnit }; });
    for (const one of per) { expect(one.width).toBeCloseTo(per[0]!.width); expect(one.out).toBeCloseTo(per[0]!.out); }
  });
});
