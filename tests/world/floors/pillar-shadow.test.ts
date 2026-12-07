// THE PILLARS' SHADOWS LIE WITH THE GROUND (the lead's ruling of Dec 7, 2026, 10:39 AM MT: the pillar's shadow at
// "width 1.9 for the pillar alone, a value of its own in src/world/floors/look.ts", on the condition "one still
// with a danger mark across the pillar's shadow ... (the mark must not be dimmed by it)").
// WHY THE GROUND: a standing solid is listed among the bodies by its ground anchor (src/scenes/level/kinds.ts,
// STANDING_SOLIDS), over every danger mark, and all its painter lays goes with it; a shadow laid in the pillar's
// own call so lies OVER a mark across it and over a body behind the pillar. The ground's item is the lowest of
// the scene's kinds (src/contracts/world.ts, WorldKind: "in the order of their layers from the ground up"), and
// the ground's painter knows the Courtyard's pillars already (layout.ts, feetOf: the plan's pinned places, from
// the legal ground the item carries; the rules never take a pillar from the field: src/sim/field/solids.ts,
// courtyardSolids, "a lord's ring does not clear it"). So it lays their shadows, after all its floor.
// This file holds that: where, how wide (look.ts, PILLAR_SHADOW, by its name), how strong (the plan's shadow),
// after what, and on which grounds. It is not about the view: its one run of the rules starts at a view of 1 BY
// NAME (dev/courtyard-ride.ts, startCourtyard, 'one'). It types no number of the game.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { paintGround } from '../../../src/world/floors/index';
import { feetOf, floor } from '../../../src/world/floors/layout';
import { PILLAR_SHADOW, SHADOW_STEPS } from '../../../src/world/floors/look';
import solids from '../../../src/world/floors/solids.json';
import things from '../../../src/world/floors/things.json';
import { PILLAR, startCourtyard } from './dev/courtyard-ride';
import { RIDE_MS, SUMS_MS } from './limits';

const ROOT = join(import.meta.dirname, '..', '..', '..');
const SEED = (JSON.parse(readFileSync(join(ROOT, 'config', 'showcase.json'), 'utf8')) as { seed: number }).seed;
/** The rows of the pillars' class as the painter reads them (src/world/floors/solids.ts: a pillar wears the row of its id). */
const ROWS = solids.solids.filter((s) => s.class === PILLAR);

interface Laid { what: string; x: number; y: number; sx: number; sy: number; alpha: number }
/** All the ground's painter lays for an item, in its order: shapes by their kind, pictures by their frame. No pack is held, so a shadow is laid as its steps (things.ts, shadowOf). */
function laidBy(item: WorldItem): Laid[] {
  const out: Laid[] = [];
  const sink = {
    add: (what: string, x: number, y: number, sx: number, sy: number, _rot: number, _tint: number, alpha: number) => void out.push({ what, x, y, sx, sy, alpha }),
    picture: (what: string, x: number, y: number, sx: number, sy: number, _rot: number, _tint: number, alpha: number) => void out.push({ what, x, y, sx, sy, alpha }),
    quality: 'high',
  } as unknown as WorldSink;
  paintGround(item, sink);
  return out;
}

describe('the pillars\' shadows lie with the ground, under every mark and every body (the lead\'s ruling of Dec 7, 2026, 10:39 AM MT)', () => {
  const state = startCourtyard(1, SEED, 'computer', 'one').state;
  const bounds = state.field.bounds!;
  const pillars = (state.field.solids ?? []).filter((s) => s.class === PILLAR);
  const box = { cx: (bounds.x0! + bounds.x1!) / 2, cy: (bounds.y0! + bounds.y1!) / 2, w: bounds.x1! - bounds.x0!, h: bounds.y1! - bounds.y0! };
  const item = { kind: 'ground', id: 0, x: box.cx, y: box.cy, x2: box.w, y2: box.h, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: '', form: '', t: 0, value: 0, flags: 0 } as WorldItem;
  const DISC = 'disc';

  it('on a ground that carries the Courtyard\'s legal ground the painter lays, after all its floor, one shadow at each pillar the rules hold: the pillar\'s own width, the plan\'s strength', { timeout: RIDE_MS }, () => {
    expect(pillars.length).toBeGreaterThan(0);
    const got = laidBy({ ...item, bounds } as WorldItem);
    const feet = feetOf(bounds)!;
    const parts = floor(box.cx, box.cy, box.w, box.h, 'high', undefined, feet).length;
    // the ground's own box, then its floor, then the shadows and nothing after them
    const shadows = got.slice(1 + parts);
    expect(got.slice(0, 1 + parts).filter((p) => p.what === DISC)).toEqual([]);
    expect(shadows).toHaveLength(pillars.length * SHADOW_STEPS);
    for (const s of shadows) expect(s.what).toBe(DISC);
    for (const p of pillars) {
      expect(p.shape.kind).toBe('circle');
      const mine = shadows.filter((s) => s.x === p.shape.x && s.y === p.shape.y);
      expect(mine, `pillar ${p.id}`).toHaveLength(SHADOW_STEPS);
      const row = ROWS[p.id % ROWS.length]!;
      expect(Math.max(...mine.map((s) => s.sx)), `pillar ${p.id}`).toBeCloseTo(row.bodyL / 2 * PILLAR_SHADOW.wide, 9);
      // wider than the body of the rules it stands under: it shows beside the foot
      expect(Math.max(...mine.map((s) => s.sx))).toBeGreaterThan(p.shape.kind === 'circle' ? p.shape.r : Infinity);
      expect(1 - mine.reduce((clear, s) => clear * (1 - s.alpha), 1), `pillar ${p.id}`).toBeCloseTo(things.shadow.alphaPct / 100, 9);
    }
  });

  it('a pillar whose shadow lies wholly outside the ground\'s item is not laid; one that reaches into it is', { timeout: SUMS_MS }, () => {
    const p = pillars[0]!;
    const half = ROWS[p.id % ROWS.length]!.bodyL / 2 * PILLAR_SHADOW.wide;
    const discs = (x: number, w: number): Laid[] => laidBy({ ...item, x, x2: w, bounds } as WorldItem).filter((s) => s.what === DISC && s.x === p.shape.x && s.y === p.shape.y);
    // a strip of the ground beside the pillar: its near edge half a shadow from the pillar's middle, less a little; then more a little
    const w = half;
    expect(discs(p.shape.x + w / 2 + half * 0.9, w)).toHaveLength(SHADOW_STEPS);
    expect(discs(p.shape.x + w / 2 + half * 1.1, w)).toHaveLength(0);
  });

  it('a ground that is no walled square gets no such shadow: the open field, a Bridge, a ground with no word', { timeout: SUMS_MS }, () => {
    expect(laidBy(item).filter((s) => s.what === DISC)).toEqual([]);
    expect(laidBy({ ...item, bounds: { x0: null, y0: bounds.y0, x1: null, y1: bounds.y1 } } as WorldItem).filter((s) => s.what === DISC)).toEqual([]);
    expect(laidBy({ ...item, bounds: { x0: null, y0: null, x1: null, y1: null } } as WorldItem).filter((s) => s.what === DISC)).toEqual([]);
  });
});
