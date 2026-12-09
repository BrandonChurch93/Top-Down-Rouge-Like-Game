// MARKS 149: AN ORDER OF THE ROW DRAWER'S OWN FOR THE ROW UNDER A BOSS'S BAR, on the marks' dev page alone (the
// lead's order of Dec 8, 2026, 1:54 AM MT: "add ONE column to the held sheet, the bars own left end with the
// ROW DRAWERS OWN ORDER Rot, Burn, Bleed, Chill, Shock (a sort in the drawer on the dev page alone) ... I rule
// the order after that look; it is a thing of the view"; and: "THE ORDER: it stays the contracts (types.ts
// l.696) and the contract is not touched").
// THE OFFER: the bar's row may be asked in an order by name (BAR_ROW_ORDERS): `contract`, the order the row
// has (STATUS_MARK_LOOKS, the contract's SHOWN_STATUSES), or `calm`: Rot, Burn, Bleed, Chill, Shock. A row
// grown from a left end moves a staying mark only when a mark to its LEFT begins or ends, so the kinds that
// stand long and change seldom are set first and the kind that changes most last (the count on main's
// rides: tests/world/marks/boss-row-rides.test.ts).
// What is shown is not touched: the same marks, sorted. Over a foe nothing changes: src/world/marks/status.ts
// and the contract are not touched. Nothing of the game asks an order.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { visibleArea } from '../../../src/core/window';
import { settingNumber } from '../../../src/data/index';
import { referenceWindow } from '../../../src/ui/window-rule';
import { BAR_CHIPS, BAR_ROW_ORDERS, barMarkBox, barOfWindow, barRowInOrder, barRowPlace, barRowPlaces, layBarRow } from '../../../src/world/marks/dev/status-bar';
import { STATUS_MARK, STATUS_MARK_LOOKS, statusRowOf } from '../../../src/world/marks/status';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import type { Part } from './raster';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** The time one clause may take, in milliseconds: a named number of this file's own. */
const LIMIT_MS = 20000;
const ROOT = join(__dirname, '../../..');
const VIEW = { x: 31, y: -17 };
const STACKS = { chill: 2 };

/** The judged windows of config/showcase.json, by their pixels. */
function windows(): { name: string; width: number; height: number }[] {
  const cfg = JSON.parse(readFileSync(join(ROOT, 'config/showcase.json'), 'utf8')) as { windows: Record<string, { width?: number; height?: number } | string> };
  const out: { name: string; width: number; height: number }[] = [];
  for (const [name, w] of Object.entries(cfg.windows)) if (typeof w === 'object' && w.width && w.height) out.push({ name, width: w.width, height: w.height });
  return out;
}

/** A sink that keeps what is laid, for a judged window at a row of the field's zoom (left out, or 1: the widest view). */
function screen(w: { name: string; width: number; height: number }, zoom?: number): { sink: Parameters<typeof layBarRow>[0]; parts: Part[]; pixelL: number } {
  const rule = { areaL2: settingNumber('view_area_L2'), minAspect: settingNumber('view_min_aspect'), maxAspect: settingNumber('view_max_aspect') };
  const pxPerL = visibleArea(w.width, w.height, rule).pxPerL / (zoom ?? 1);
  const parts: Part[] = [];
  return { parts, pixelL: 1 / pxPerL, sink: { add(shape, x, y, sx, sy, rot, colour, alpha, p0 = 0, p1 = 0) { parts.push({ shape, x, y, sx, sy, rot, colour, alpha, p0, p1 }); }, pointL: referenceWindow(w.name, w).deviceScale / pxPerL, pixelL: 1 / pxPerL, widthPx: w.width, heightPx: w.height } };
}

/** Every row that can be shown: each choice of the five, the row of none among them, in the row's order. */
function rows(): string[][] {
  const out: string[][] = [];
  for (let bits = 0; bits < 1 << STATUS_MARK_LOOKS.length; bits += 1) out.push(STATUS_MARK_LOOKS.filter((_, i) => (bits >> i) & 1));
  return out;
}

/** The two ends of the stand-in's bar in L of the field at a picture of a window: the window looks at VIEW with its middle. */
function barEnds(w: { name: string; width: number; height: number }, pixelL: number): { left: number; right: number } {
  const stand = barOfWindow(w.width, w.height);
  if (stand === null) throw new Error(`${w.name}: no stand-in of a bar`);
  return { left: VIEW.x + (stand.bar.x - w.width / 2) * pixelL, right: VIEW.x + (stand.bar.x + stand.bar.w - w.width / 2) * pixelL };
}

/** The cut's list of the five pictures, in the packs' own form: entered by hand, as the dev page enters it. */
const LIST = 'assets-src/marks/status/pack.json';
let held: PackJson | null = null;
afterEach(() => { if (held) drop(held); held = null; });
function holdCut(): PackJson { held = JSON.parse(readFileSync(join(ROOT, LIST), 'utf8')) as PackJson; hold(held); return held; }

describe('dev: an order of the row drawer\'s own for the row under the bar', () => {
  it('the orders are two by name: the contract\'s, which is the row\'s own, and `calm`: Rot, Burn, Bleed, Chill, Shock; each holds each of the five once', { timeout: LIMIT_MS }, () => {
    expect(Object.keys(BAR_ROW_ORDERS)).toEqual(['contract', 'calm']);
    expect([...BAR_ROW_ORDERS.contract]).toEqual([...STATUS_MARK_LOOKS]);
    expect([...BAR_ROW_ORDERS.calm]).toEqual(['rot', 'burn', 'bleed', 'chill', 'shock']);
    for (const order of Object.values(BAR_ROW_ORDERS)) expect([...order].sort()).toEqual([...STATUS_MARK_LOOKS].sort());
  });

  it('a row in an order shows the very marks of the row, sorted; no order asked, `contract` or a word that is none: the row as it is', { timeout: LIMIT_MS }, () => {
    let other = 0;
    for (const shown of rows()) {
      // What a body shows beside the five (a slow, a root) and a mark said twice are no mark of the row, in any order.
      const said = [...shown].reverse().concat(['slow', 'root'], shown.slice(0, 1));
      for (const none of [undefined, 'contract', 'no such order']) expect(barRowInOrder(said, none), `${shown.join(' ')}, ${none}`).toEqual(statusRowOf(said));
      const calm = barRowInOrder(said, 'calm');
      expect([...calm].sort(), shown.join(' ')).toEqual([...shown].sort());
      expect(calm, shown.join(' ')).toEqual(BAR_ROW_ORDERS.calm.filter((look) => shown.includes(look)));
      if (calm.join() !== shown.join()) other += 1;
    }
    // The clause bites: most rows stand otherwise in the offered order.
    expect(other).toBeGreaterThan(rows().length / 2);
  });

  it('the places in the offered order: at the bar\'s own left end, by the chip and flush, the first of the order begins the row and the others follow a step apart', { timeout: LIMIT_MS }, () => {
    for (const pictured of [false, true]) {
      if (pictured) holdCut();
      for (const w of windows()) for (const chip of BAR_CHIPS) {
        const s = screen(w);
        const place = barRowPlace(s.sink, VIEW, chip);
        expect(place, w.name).not.toBeNull();
        if (place === null) continue;
        const step = place.size * (1 + STATUS_MARK.gap);
        const ends = barEnds(w, s.pixelL);
        // The row of all five begins with the offered order's first mark, which is not the contract's first.
        expect(barRowPlaces(s.sink, VIEW, STATUS_MARK_LOOKS, chip, 'flush', pictured, 'calm')[0]?.look, w.name).toBe('rot');
        expect(STATUS_MARK_LOOKS[0], 'the contract begins with another').not.toBe('rot');
        for (const shown of rows()) {
          const order = barRowInOrder(shown, 'calm');
          const edge = barRowPlaces(s.sink, VIEW, shown, chip, 'edge', pictured, 'calm');
          const flush = barRowPlaces(s.sink, VIEW, shown, chip, 'flush', pictured, 'calm');
          expect(edge.map((m) => m.look)).toEqual(order);
          expect(flush.map((m) => m.look)).toEqual(order);
          edge.forEach((m, i) => expect(m.x, `${w.name}, ${chip}, edge ${order.join(' ')}: ${m.look}`).toBeCloseTo(ends.left + place.size / 2 + step * i, 9));
          flush.forEach((m, i) => expect(m.x, `${w.name}, ${chip}, ${pictured}, flush ${order.join(' ')}: ${m.look}`).toBeCloseTo(ends.left - barMarkBox(order[0]!, pictured).x0 * place.size + step * i, 9));
          // No order asked: the places of the row as it is.
          expect(barRowPlaces(s.sink, VIEW, shown, chip, 'flush', pictured, 'contract')).toEqual(barRowPlaces(s.sink, VIEW, shown, chip, 'flush', pictured));
        }
      }
    }
  });

  it('the bar\'s row laid in the offered order lays as many marks; a row that stands alike in both orders is laid alike, part for part, and one that does not is laid otherwise; about the bar\'s middle too', { timeout: LIMIT_MS }, () => {
    const w = windows()[0]!;
    let alike = 0;
    let other = 0;
    for (const way of ['flush', 'edge', 'left', 'close'] as const) for (const shown of rows()) {
      const calm = screen(w);
      const laid = layBarRow(calm.sink, VIEW, shown, STACKS, false, undefined, 'plan', false, undefined, way, 'calm');
      expect(laid.marks, `${way}, ${shown.join(' ')}`).toBe(shown.length);
      const plain = screen(w);
      layBarRow(plain.sink, VIEW, shown, STACKS, false, undefined, 'plan', false, undefined, way);
      expect(calm.parts.length, `${way}, ${shown.join(' ')}`).toBe(plain.parts.length);
      // Flush: another first mark is another start, so the row is laid alike only where the order is.
      if (barRowInOrder(shown, 'calm').join() === shown.join()) { expect(calm.parts, `${way}, ${shown.join(' ')}`).toEqual(plain.parts); alike += 1; }
      else { expect(calm.parts, `${way}, ${shown.join(' ')}`).not.toEqual(plain.parts); other += 1; }
    }
    expect(alike).toBeGreaterThan(0);
    expect(other).toBeGreaterThan(0);
  });
});
