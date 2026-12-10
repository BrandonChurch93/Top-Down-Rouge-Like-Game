// THE LIGHT BEGUN AT THE WING, ONE OFFER OF A SHEET ON THE DEV PAGE, NOTHING OF IT IN THE GAME (the lead's rulings
// of Dec 7, 2026, 5:29 AM MT, (b): "ONE sheet first of the light begun at the wing and thinning outward, by paint
// alone, at the gallop and standing, both ways ...; nothing built before I have looked", and 9:17 AM MT: "the ONE
// offer no longer than the horse goes into the sheet ..., marked as your pick ... say in the sheet ... whether the
// light should wait for the wing or the wing should open sooner; the hit itself stays on the sweeps tick").
// What the sheet's script proves on the drawn stills (assets-src/fx-flare/wing_rooted_sheet.py) is held here on
// the offer's own calls (src/world/effects/dev/wings.ts, wingRooted): it begins at the middle of his wing's frame,
// no line of it is longer than the horse, it opens with the wing from the sweep's own tick, it thins to nothing,
// and where the added light is not laid it is paint alone. The frames' numbers are this file's, of no pack.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { WING_ROOTED, wingRooted } from '../../../src/world/effects/dev/wings';
import { PULSE_PART } from '../../../src/world/effects/mutations';
import type { FrameBook, SettingsOf } from '../../../src/world/effects/steel';

// The time limit of this file's tests is a named number of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own).
const OWN_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: OWN_LIMIT_MS });

const STREAK = { wL: 2, hL: 0.5, ax: 1, ay: 0.5 };
const WING = { wL: 0.6, hL: 0.5, ax: 0.9, ay: 1.4 };
const HORSE = { wL: 1.1, hL: 0.9, ax: 0.5, ay: 1 };
const PLUME = { wL: 1.4, hL: 2.3, ax: 0.5, ay: 0.5 };
const FRAMES: Record<string, typeof STREAK> = { [`${PULSE_PART}/streak`]: STREAK, [WING_ROOTED.wingFrame]: WING, [WING_ROOTED.horseFrame]: HORSE, [WING_ROOTED.plume]: PLUME };
const book: FrameBook = (name) => FRAMES[name] ?? null;
const without = (gone: string): FrameBook => (name) => (name === gone ? null : FRAMES[name] ?? null);
const settings = (() => ({ brightness: 1 })) as unknown as SettingsOf;

type Call = { frame: string; x: number; y: number; w: number; h: number; angle: number; alpha: number; ax: number; ay: number; added: boolean };
/** His place in this file, and a box of the sweep: its middle, and the middle of its far short side, across his way. */
const HIS = { x: 5, y: 7 };
const HALF = 0.8;
function box(up: number, shape = 'box'): WorldItem {
  return { kind: 'shape', id: 1, look: 'mutation_holy', form: 'base', shape, x: HIS.x, y: HIS.y + up * HALF, x2: HIS.x, y2: HIS.y + up * 2 * HALF, size: 0.4, size2: 0, angle: 0, arc: 0, facing: 1, t: 0, value: 0, flags: 0, state: 'live', stateSince: 0, until: 32 } as unknown as WorldItem;
}
function lay(item: WorldItem, facing: number, t: number, openShare: number, flashing?: string, paintAlone = 0.7, frames: FrameBook = book): { said: ReturnType<ReturnType<typeof wingRooted>>; calls: Call[] } {
  const calls: Call[] = [];
  const sink = {
    now: 0,
    ...(flashing === undefined ? {} : { flashing }),
    add: () => undefined,
    picture: (frame: string, x: number, y: number, w: number, h: number, angle: number, _tint: unknown, alpha: number, ax: number, ay: number, added: boolean) => { calls.push({ frame, x, y, w, h, angle, alpha, ax, ay, added: added === true }); },
  } as unknown as WorldSink;
  const said = wingRooted(frames, settings)(item, sink, facing, t, openShare, paintAlone);
  return { said, calls };
}
const OPEN = 1 / 3;
const streaks = (calls: Call[]): Call[] => calls.filter((c) => c.frame === `${PULSE_PART}/streak`);
const plumes = (calls: Call[]): Call[] => calls.filter((c) => c.frame === WING_ROOTED.plume);
/** A plume's long line as it is laid: the frame's own line from its broad end to its point, by the share the picture is laid at. */
const plumeLong = (c: Call): number => Math.hypot((WING_ROOTED.plumeTo[0] - WING_ROOTED.plumeFrom[0]) * c.w, (WING_ROOTED.plumeTo[1] - WING_ROOTED.plumeFrom[1]) * c.h);

describe('the light begun at the wing, the dev page\'s one offer (nothing of the game)', () => {
  it('lays nothing where it has nothing to lay from', () => {
    for (const [item, t, frames] of [
      [box(1, 'circle'), 0.2, book], [box(1), -0.1, book], [box(1), 1, book], [box(1), Number.NaN, book], [box(0), 0.2, book],
      [box(1), 0.2, without(`${PULSE_PART}/streak`)], [box(1), 0.2, without(WING_ROOTED.wingFrame)], [box(1), 0.2, without(WING_ROOTED.horseFrame)],
    ] as const) {
      const { said, calls } = lay(item, 1, t, OPEN, undefined, 0.7, frames);
      expect(said).toBeNull();
      expect(calls).toEqual([]);
    }
    // without the plume's frame the feathers are laid alone
    const bare = lay(box(1), 1, 0.2, OPEN, undefined, 0.7, without(WING_ROOTED.plume));
    expect(plumes(bare.calls)).toEqual([]);
    expect(streaks(bare.calls).length).toBeGreaterThan(0);
  });

  it('begins at the middle of his wing\'s frame as it is drawn about his place, on both boxes and both ways', () => {
    for (const facing of [1, -1]) for (const up of [1, -1]) for (const t of [0, 0.1, OPEN, 0.6, 0.95]) {
      const { said, calls } = lay(box(up), facing, t, OPEN);
      const rootX = HIS.x + facing * (0.5 - WING.ax) * WING.wL, rootY = HIS.y + (0.5 - WING.ay) * WING.hL;
      expect(said).not.toBeNull();
      expect(said?.rootX).toBeCloseTo(rootX, 12);
      expect(said?.rootY).toBeCloseTo(rootY, 12);
      expect(calls.length).toBeGreaterThan(0);
      for (const c of calls) { expect(c.x).toBeCloseTo(rootX, 12); expect(c.y).toBeCloseTo(rootY, 12); }
      // a feather's broad end is on the root: the piece is held at its right end; a plume at its own broad end
      for (const c of streaks(calls)) { expect(c.ax).toBe(1); expect(c.ay).toBe(STREAK.ay); }
      for (const c of plumes(calls)) { expect(c.ax).toBe(WING_ROOTED.plumeFrom[0]); expect(c.ay).toBe(WING_ROOTED.plumeFrom[1]); }
    }
  });

  it('is no longer than the horse: no line of it at any share of its life, and the longest when the wing is spread is the offer\'s share of the horse', () => {
    expect(WING_ROOTED.reach).toBeLessThanOrEqual(1);
    const whole = HORSE.wL * WING_ROOTED.reach;
    for (const t of [0, 0.05, 0.2, OPEN, 0.5, 0.9, 0.99]) {
      const { said, calls } = lay(box(1), 1, t, OPEN);
      expect(said?.reach).toBeCloseTo(whole, 12);
      for (const c of streaks(calls)) expect(c.w).toBeLessThanOrEqual(whole + 1e-9);
      for (const c of plumes(calls)) expect(plumeLong(c)).toBeLessThanOrEqual(whole + 1e-9);
    }
    const spread = lay(box(1), 1, OPEN, OPEN).calls;
    expect(Math.max(...streaks(spread).map((c) => c.w))).toBeCloseTo(whole, 9);
    expect(Math.max(...plumes(spread).map(plumeLong))).toBeCloseTo(whole, 9);
  });

  it('opens with the wing: short on the sweep\'s own tick, longer step by step, whole when the wing is spread and after', () => {
    const longest = (t: number): number => Math.max(...streaks(lay(box(1), 1, t, OPEN).calls).map((c) => c.w));
    const whole = HORSE.wL * WING_ROOTED.reach;
    expect(longest(0)).toBeCloseTo(whole * WING_ROOTED.foldLong, 9);
    expect(longest(0)).toBeGreaterThan(0);
    let last = longest(0);
    for (const t of [0.05, 0.1, 0.2, 0.3, OPEN]) { const now = longest(t); expect(now).toBeGreaterThan(last); last = now; }
    for (const t of [0.4, 0.7, 0.99]) expect(longest(t)).toBeCloseTo(whole, 9);
  });

  it('is at its whole strength until the wing is spread and thins evenly to nothing at the end of its life', () => {
    const strength = (t: number): number => Math.max(...lay(box(1), 1, t, OPEN).calls.filter((c) => !c.added).map((c) => c.alpha));
    const whole = strength(0);
    expect(whole).toBeGreaterThan(0);
    for (const t of [0.1, 0.2, OPEN]) expect(strength(t)).toBeCloseTo(whole, 12);
    const mid = OPEN + (1 - OPEN) / 2;
    expect(strength(mid)).toBeCloseTo(whole / 2, 9);
    expect(strength(0.999)).toBeLessThan(whole * 0.01);
    expect(lay(box(1), 1, 1, OPEN).calls).toEqual([]);
  });

  it('thins outward: under each feather a broad one fainter than the feather itself, of the same length', () => {
    const laid = streaks(lay(box(1), 1, OPEN, OPEN, 'off').calls);
    expect(laid.length).toBe(WING_ROOTED.turn.length * 2);
    for (let i = 0; i < laid.length; i += 2) {
      const soft = laid[i] as Call, core = laid[i + 1] as Call;
      expect(soft.w).toBe(core.w);
      expect(soft.h).toBeGreaterThan(core.h);
      expect(soft.alpha).toBeLessThan(core.alpha);
    }
  });

  it('is paint alone where the added light is not laid, and paint under light where it is', () => {
    for (const word of ['reduced', 'off']) {
      const { calls } = lay(box(1), 1, 0.2, OPEN, word, 0.7);
      expect(calls.length).toBe(WING_ROOTED.plumeTurn.length + WING_ROOTED.turn.length * 2);
      expect(calls.some((c) => c.added)).toBe(false);
      for (const c of plumes(calls)) expect(c.alpha).toBeCloseTo(0.7, 12);
    }
    for (const word of [undefined, 'on']) {
      const { calls } = lay(box(1), 1, 0.2, OPEN, word, 0.7);
      expect(calls.filter((c) => c.added).length).toBe(WING_ROOTED.plumeTurn.length + WING_ROOTED.turn.length * 2);
      expect(calls.filter((c) => !c.added).length).toBe(WING_ROOTED.plumeTurn.length + WING_ROOTED.turn.length * 2);
      for (const c of plumes(calls).filter((p) => !p.added)) expect(c.alpha).toBeCloseTo(WING_ROOTED.plumeBody, 12);
    }
  });

  it('lies to his rear and out along the box, mirrored when he faces the other way', () => {
    // a feather's point: from the root along its way (the piece is turned half round, its point at its left end)
    const tips = (facing: number, up: number): { dx: number; dy: number }[] => streaks(lay(box(up), facing, OPEN, OPEN, 'off').calls).map((c) => ({ dx: c.w * Math.cos(c.angle - Math.PI), dy: c.w * Math.sin(c.angle - Math.PI) }));
    for (const up of [1, -1]) {
      const right = tips(1, up), left = tips(-1, up);
      expect(right.reduce((s, p) => s + p.dx, 0)).toBeLessThan(0);
      expect(left.reduce((s, p) => s + p.dx, 0)).toBeGreaterThan(0);
      for (const p of right) expect(p.dy * up).toBeGreaterThan(0);
      right.forEach((p, i) => { expect((left[i] as { dx: number }).dx).toBeCloseTo(-p.dx, 9); expect((left[i] as { dy: number }).dy).toBeCloseTo(p.dy, 9); });
    }
  });
});
