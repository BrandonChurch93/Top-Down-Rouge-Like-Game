// The painter of a regular painted body: what it lays, in which order, and that it lays nothing it has no frame for.
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { FLAG, lookFor } from '../../../src/world/index';
import { bodyLines, installBodies, PAINTED } from '../../../src/world/bodies/index';
import { codeMotionOfRegular, drawnLengthL, edgeAndShadow, eliteRim } from '../../../src/world/bodies/plan';
import { regularBody, regularPainter, SHADOW_FRAME } from '../../../src/world/bodies/regular';
import type { FrameBook } from '../../../src/world/bodies/regular';
// the numbers the plan gives on a line of prose are the plan's still (the same reading as `--check`)
import { read } from '../../../src/world/bodies/plan-lines.mjs';
import kept from '../../../src/world/bodies/plan-lines.json';

const BOAR = PAINTED[0]!;
const item = (over: Partial<WorldItem> = {}): WorldItem => ({ kind: 'enemy', id: 0, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: BOAR.id, form: 'regular', t: 0, value: 1, flags: 0, ...over });
type Laid = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number; ax: number | undefined; ay: number | undefined };
function sink(now: number): { laid: Laid[]; sink: WorldSink } {
  const laid: Laid[] = [];
  return { laid, sink: { now, add: () => { throw new Error('a painted body lays no stand-in shape'); }, picture: (frame, x, y, sx, sy, rot, tint, alpha, ax, ay) => { laid.push({ frame, x, y, sx, sy, rot, tint, alpha, ax, ay }); } } };
}
const every: FrameBook = () => ({ wL: 1, hL: 2, ax: 0.5, ay: 0.9 });

describe('the painter of a regular painted body', () => {
  const body = regularBody(BOAR.id, BOAR.part);

  it('lays the shadow, the key and the outline pair in that order, on the body\'s place', () => {
    const s = sink(0);
    regularPainter(body, every)(item(), s.sink);
    expect(s.laid.map((l) => l.frame)).toEqual([SHADOW_FRAME, `${BOAR.part}/move-1`, `${BOAR.part}/edge-move-1`]);
    for (const l of s.laid) expect([l.x, l.y]).toEqual([3, 4]);
    const look = edgeAndShadow();
    expect(s.laid[0]).toMatchObject({ tint: look.shadowRgb, alpha: look.shadowAlpha, rot: 0 });
    // the shadow is no wider than the body is long
    expect(s.laid[0]!.sx).toBeCloseTo(Math.min(1, drawnLengthL('Fodder') / look.shadowWL), 9);
  });

  it('mirrors by the facing and leans the other way with it', () => {
    const right = sink(5), left = sink(5);
    regularPainter(body, every)(item(), right.sink);
    regularPainter(body, every)(item({ facing: -1 }), left.sink);
    expect(left.laid[1]!.sx).toBe(-right.laid[1]!.sx);
    expect(left.laid[1]!.rot).toBe(-right.laid[1]!.rot);
    expect(left.laid[1]!.sy).toBe(right.laid[1]!.sy);
  });

  it('squashes the height alone, within the plan\'s limit', () => {
    const m = codeMotionOfRegular();
    for (let now = 0; now < 120; now++) {
      const s = sink(now);
      regularPainter(body, every)(item(), s.sink);
      expect(Math.abs(s.laid[1]!.sx)).toBe(1);
      expect(Math.abs(s.laid[1]!.sy / 2 - 1)).toBeLessThanOrEqual(m.squashShare + 1e-12);
    }
  });

  it('lays the flash over the body while the item flashes, and fades a body that cannot be aimed at', () => {
    const s = sink(0);
    regularPainter(body, every)(item({ flags: FLAG.flash | FLAG.untargetable }), s.sink);
    expect(s.laid.map((l) => l.frame)).toEqual([SHADOW_FRAME, `${BOAR.part}/move-1`, `${BOAR.part}/edge-move-1`, `${BOAR.part}/flash-move-1`]);
    expect(s.laid[1]!.alpha).toBeLessThan(1);
  });

  it('shows the attack the item says: R7\'s state, until and card', () => {
    const s = sink(100);
    regularPainter(body, every)({ ...item(), state: 'strike', until: 106, card: 'Hook, Swarmer' } as WorldItem, s.sink);
    expect(s.laid[1]!.frame).toBe(`${BOAR.part}/strike-1`);
  });

  it('lays nothing where the sheets hold no frame of the key', () => {
    const s = sink(0);
    regularPainter(body, () => null)(item(), s.sink);
    expect(s.laid).toEqual([]);
  });

  it('gives the same parts for the same moment', () => {
    const a = sink(77.25), b = sink(77.25);
    regularPainter(body, every)(item(), a.sink);
    regularPainter(body, every)(item(), b.sink);
    expect(a.laid).toEqual(b.laid);
  });

  it('names its painter for the pack that holds its frames, and nothing while no pack can stand', () => {
    const named: string[] = [];
    expect(installBodies({ paint: (pack, kind, look, form) => { named.push(`${pack} ${kind} ${look} ${form}`); }, frameInfo: every })).toBe(bodyLines().length);
    // each body in each form it comes in at the regular's size (work/SAMPLE-MAP.md l.41, l.43); then the big bodies' own lines
    expect(named.slice(0, 7)).toEqual([
      'la1 enemy enemy_la1_boar_raider regular', 'la1 enemy enemy_la1_boar_raider event', 'la1 enemy enemy_la1_boar_raider helper',
      'la1 enemy enemy_la1_gargoyle_hound regular', 'la1 enemy enemy_la1_gargoyle_hound event',
      // the elite of each (work/SAMPLE-MAP.md l.42, l.44), from its own part
      'la1 enemy enemy_la1_boar_raider elite', 'la1 enemy enemy_la1_gargoyle_hound elite',
    ]);
    expect(named).toEqual(bodyLines().map((l) => `${l.pack} enemy ${l.look} ${l.form}`));
    expect(installBodies({})).toBe(0);
    // every other body stays a stand-in
    expect(lookFor('enemy', 'enemy_la1_camp_looter', 'regular')).toBeNull();
  });

  it('lays the elite rim round an elite, under the body: the dark line\'s ring, then the gold, each the plan\'s colour and reach', () => {
    const ELITE = PAINTED.find((b) => b.elite && b.id === BOAR.id)!;
    const elite = regularBody(ELITE.id, ELITE.part, true);
    const s = sink(0);
    regularPainter(elite, every)(item({ form: 'elite' }), s.sink);
    const rim = eliteRim(), look = edgeAndShadow();
    const key = `${ELITE.part}/move-1`, shape = `${ELITE.part}/flash-move-1`;
    const frames = s.laid.map((l) => l.frame);
    expect(frames[0]).toBe(SHADOW_FRAME);
    expect(frames.slice(-2)).toEqual([key, `${ELITE.part}/edge-move-1`]);
    const rings = s.laid.slice(1, -2);
    expect(rings.length % 2).toBe(0);
    expect(rings.length).toBeGreaterThanOrEqual(16);
    expect(rings.every((l) => l.frame === shape && l.alpha === 1)).toBe(true);
    const dark = rings.slice(0, rings.length / 2), gold = rings.slice(rings.length / 2);
    expect(new Set(dark.map((l) => l.tint))).toEqual(new Set([rim.darkRgb]));
    expect(new Set(gold.map((l) => l.tint))).toEqual(new Set([rim.goldRgb]));
    // the gold begins where the outline pair's dark edge ends, the dark line outside the gold
    for (const l of gold) expect(Math.hypot(l.x - 3, l.y - 4)).toBeCloseTo(look.darkOutsideL + rim.goldL, 9);
    for (const l of dark) expect(Math.hypot(l.x - 3, l.y - 4)).toBeCloseTo(look.darkOutsideL + rim.goldL + rim.darkL, 9);
    // LR175's two lines on its desktop proof: the px of the line over the px a L of a body of the Elite's length
    const pxPerL = kept.values.elite_rim_proof_desktop_px.value / drawnLengthL('Elite');
    expect(rim.goldL).toBeCloseTo(kept.values.elite_rim_gold_px.value / pxPerL, 12);
    expect(rim.darkL).toBeCloseTo(kept.values.elite_rim_dark_px.value / pxPerL, 12);
    // the shadow keeps the plan's width under a body longer than it
    expect(s.laid[0]!.sx).toBe(1);
    // a regular wears no rim; a fading elite wears none
    const plain = sink(0);
    regularPainter(body, every)(item(), plain.sink);
    expect(plain.laid.some((l) => l.frame.includes('/flash-'))).toBe(false);
    const fading = sink(0);
    regularPainter(elite, every)(item({ form: 'elite', flags: FLAG.untargetable }), fading.sink);
    expect(fading.laid.map((l) => l.frame)).toEqual([SHADOW_FRAME, key, `${ELITE.part}/edge-move-1`]);
  });

  it('reads the plan\'s lines as they stand in game-plan/ today', () => {
    expect((read() as { values: unknown }).values).toEqual(kept.values);
  });
});
