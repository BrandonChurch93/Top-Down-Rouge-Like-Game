import { describe, expect, it } from 'vitest';
import config from 'virtual:showcase-config';
import { capRow, noInsets, visibleArea, type WindowSpec } from '../src/core/window';
import { capRule, caps, referenceShapes, viewRule } from '../src/scenes/test/plan';

const win = (width: number, height: number, deviceScale: number, touch: boolean): WindowSpec => ({ name: null, width, height, deviceScale, touch, insets: noInsets() });

describe('the on-screen cap row (LR515, point (i))', () => {
  it('gives each of the four windows of the config the row the plan gives it', () => {
    const rows = Object.fromEntries(Object.entries(config.windows).map(([name, w]) => {
      const ref = referenceShapes[name]!;
      return [name, capRow(win(w.width, w.height, ref.deviceScale, ref.touch), capRule)];
    }));
    expect(rows).toEqual({ wide: 'computer', ipad: 'ipad', phoneUpright: 'phone', phoneSideways: 'phone' });
  });
  it('takes the row from the window: touch and the shorter side in points', () => {
    const line = capRule.ipadMinShortSidePt;
    expect(capRow(win(4000, 3000, 2, false), capRule)).toBe('computer');
    expect(capRow(win(line * 2, 4000, 2, true), capRule)).toBe('ipad');
    expect(capRow(win(line * 2 - 2, 4000, 2, true), capRule)).toBe('phone');
    // A fold: its cover is a phone, its inner screen takes the iPad row (game-plan/STORES.md, section 5).
    expect(capRow(win(line + 150, line + 232, 1, true), capRule)).toBe('ipad');
  });
  it('reads caps in which an event holds more than an ordinary minute, and a computer more than a phone', () => {
    for (const row of ['phone', 'ipad', 'computer'] as const) {
      expect(caps[row].event.value).toBeGreaterThan(caps[row].ordinary.value);
      expect(caps[row].event.file).toBe('game-plan/BALANCE.md');
      expect(caps[row].event.line).toBeGreaterThan(0);
    }
    expect(caps.computer.event.value).toBeGreaterThan(caps.ipad.event.value);
    expect(caps.ipad.event.value).toBeGreaterThan(caps.phone.event.value);
  });
});

describe('the equal visible area (game-plan/BALANCE-feel.md, section 1)', () => {
  it('gives each reference shape the size and the scale of the plan\'s own table', () => {
    for (const [name, w] of Object.entries(config.windows)) {
      const ref = referenceShapes[name]!;
      const view = visibleArea(w.width, w.height, viewRule);
      expect(view.widthL).toBeCloseTo(ref.visibleWidthL, 1);
      expect(view.heightL).toBeCloseTo(ref.visibleHeightL, 1);
      expect(Math.abs(view.pxPerL - ref.pxPerL)).toBeLessThan(0.06);
      expect(view.widthL * view.heightL).toBeCloseTo(viewRule.areaL2, 6);
    }
  });
  it('holds the short axis beyond the clamp and opens the long one, with no bars', () => {
    const atMax = visibleArea(Math.round(1000 * viewRule.maxAspect), 1000, viewRule);
    const wider = visibleArea(Math.round(1000 * viewRule.maxAspect) + 800, 1000, viewRule);
    expect(wider.heightL).toBeCloseTo(atMax.heightL, 2);
    expect(wider.widthL).toBeGreaterThan(atMax.widthL);
    const atMin = visibleArea(1000, Math.round(1000 / viewRule.minAspect), viewRule);
    const taller = visibleArea(1000, Math.round(1000 / viewRule.minAspect) + 800, viewRule);
    expect(taller.widthL).toBeCloseTo(atMin.widthL, 2);
    expect(taller.heightL).toBeGreaterThan(atMin.heightL);
  });
});
