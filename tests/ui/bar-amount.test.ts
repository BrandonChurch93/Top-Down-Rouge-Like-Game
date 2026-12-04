// A bar's fill shows its share (research/round7/compose/SCHEMA.md l.108: "`amount` 0 to 1: only this share of the
// piece's width is shown, from the left, uncut in height"; l.544: a fill with `well` and no box lies in its
// track's well). The binders set `amount` (src/ui/bind.ts, bindHud: the health and the experience); the fault
// this test stands against: the composer read no `amount`, so every bar was drawn full, and a fill with no box
// was not drawn at all. Every bar here is one of the carried HUD's own; the shares are counts of parts.
import './fit/limit-files';
import { describe, expect, it } from 'vitest';
import { compose } from '../../src/ui/compose';
import type { Item } from '../../src/ui/compose';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { each, named } from '../../src/ui/bind';
import { FAMILIES, layoutWindow, referenceInsets, referenceSize, unitsPerPt } from '../../src/ui/window-rule';
import type { Family } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { layoutFile } from '../app/helpers';

/** The shares tried: none, a quarter, a half, three quarters, the whole; past the whole and under none are held to them. */
const PARTS = 4;
const SHARES = [...Array.from({ length: PARTS + 1 }, (_, i) => i / PARTS), -1 / PARTS, 1 + 1 / PARTS];
/** The parts of a float a product may lose: a tool's tolerance. */
const EPS = 1e-6;

function items(file: LayoutFile, family: Family): Item[] {
  const ref = referenceSize(family);
  const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
  return compose(file, layoutWindow(win), { overScene: true, words, nameOf, deviceScale: win.deviceScale }).items;
}
/** The HUD's file with one fill at a share; its other fills left as composed. */
function withShare(family: Family, fill: string, amount: number | undefined): LayoutFile {
  const file = structuredClone(layoutFile('hud', 'hud_wave', family));
  const el = named(file.elements, fill)!;
  if (amount === undefined) delete el.amount; else el.amount = amount;
  return file;
}
const key = (i: Item): string => JSON.stringify(i);
/** The items of `now` that `before` does not hold. */
const added = (now: Item[], before: Item[]): Item[] => { const had = new Set(before.map(key)); return now.filter((i) => !had.has(key(i))); };

describe('a bar\'s fill shows its share of the width', () => {
  for (const family of FAMILIES) {
    const fills = [...each(layoutFile('hud', 'hud_wave', family).elements)].filter((el: LayoutElement) => el.amount !== undefined).map((el) => el.name);
    it(`${family}: the HUD holds its fills, the health's and the experience's among them`, () => {
      expect(fills).toContain('health bar fill');
      expect(fills).toContain('experience bar fill');
    });
    for (const fill of fills) {
      it(`${family}: ${fill}: drawn from the left at each share, uncut in height; at none it is not drawn`, () => {
        const none = items(withShare(family, fill, 0), family);
        const full = added(items(withShare(family, fill, 1), family), none);
        expect(full.length, 'the whole fill is one piece that the empty bar does not hold').toBe(1);
        const whole = full[0]!.rect;
        expect(whole.width).toBeGreaterThan(0);
        expect(whole.height).toBeGreaterThan(0);
        // With no share named the piece is whole, as a piece that is no bar.
        expect(added(items(withShare(family, fill, undefined), family), none).map((i) => i.rect)).toEqual([whole]);
        for (const share of SHARES) {
          const held = Math.max(0, Math.min(1, share));
          const drawn = added(items(withShare(family, fill, share), family), none);
          if (held === 0) { expect(drawn).toEqual([]); continue; }
          expect(drawn.length).toBe(1);
          const r = drawn[0]!.rect;
          expect(r.x).toBe(whole.x);
          expect(r.y).toBe(whole.y);
          expect(r.height).toBe(whole.height);
          expect(Math.abs(r.width - whole.width * held)).toBeLessThan(EPS);
        }
      });
    }
    it(`${family}: the experience's fill, which has no box of its own, lies in its track`, () => {
      const file = layoutFile('hud', 'hud_wave', family);
      const fill = named(file.elements, 'experience bar fill')!;
      expect(fill.well).toBe(true);
      const none = items(withShare(family, fill.name, 0), family);
      const whole = added(items(withShare(family, fill.name, 1), family), none)[0]!.rect;
      const track = items(withShare(family, fill.name, 0), family).filter((i) => i.rect.x === whole.x && i.rect.y === whole.y && i.rect.width === whole.width && i.rect.height === whole.height);
      expect(track.length, 'the track is drawn where the whole fill lies').toBeGreaterThan(0);
    });
  }
});

describe('an item of a kit part names its part to the painter', () => {
  it.each(FAMILIES)('%s: every drawn element with a `part` carries the part, its state and the pixels of one pt; no other item does', (family) => {
    const file = layoutFile('hud', 'hud_wave', family);
    const parts: LayoutElement[] = [...each(file.elements)].filter((el) => el.part !== undefined);
    // The faces of the parts. An icon standing alone is told by an item of its own that draws nothing (tests/ui/piece.test.ts).
    const drawn = items(file, family).filter((item) => item.kind !== 'text' && item.piece !== undefined && (item.fill !== null || item.stroke !== null));
    expect(parts.length).toBeGreaterThan(0);
    expect(drawn.length).toBeGreaterThan(0);
    expect(drawn.length).toBeLessThanOrEqual(parts.length);
    const ref = referenceSize(family);
    for (const item of drawn) {
      if (item.kind === 'text') continue;
      expect(parts.some((el) => el.part === item.piece!.part && el.state === item.piece!.state)).toBe(true);
      // One pt of the kit at the family's reference window: its device pixels a pt times the family's units a pt.
      expect(item.piece!.pt).toBeCloseTo(ref.pxPerPt * unitsPerPt(family), 6);
    }
  });
});
