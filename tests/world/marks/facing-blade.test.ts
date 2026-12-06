// THE FACING BLADE: THE QUIET MARK OF THE WAY THE KNIGHT RIDES (the lead's row of Dec 5, 2026, 10:01 PM MT,
// on Brandon's words of 9:31 PM MT after playing: "The character can only face left and right, and so many
// moves just come out in front of you. So I have no way to know where my attack is coming from, unless I
// watch it happen once and then readjust from there". The row: "A THE BLADE, one slim sliver on the way he
// rides, CLEAR OF HIS PICTURE, in the tone of his contact shadow (the dark one of your clip), still, no
// pulse, under every body and every danger mark, drawn by code. BUILD IT AS A PIECE OF THE GAME: the painter
// of the mark, its values read by name from the data (length, breadth, how far from his place, strength; the
// figures of your sheets as the start values ...), red first; it turns with the facing on the same tick
// (the facing is instant), stays where he stands still, shows from the first tick facing right; one named
// switch in the scene.").
//
// WHERE THE LOOK COMES FROM: look A of the facing aid's sheets (dev/aid-hand.ts, AID_LOOK.blade with the
// orbit `clear` and the tone `shadow`; MARKS 30 and 31, ruled by the lead at 6:03 PM and 6:24 PM MT).
//
// THE LAW ASKED (src/world/marks/facing.ts):
//   bladeNumbers()   the blade's numbers, every one read by its name from src/data (the names below).
//   bladeFoot(way, n)   how far from his place the blade's foot lies on the way `way`: `gapL` outside an
//       oval about his picture (its middle `upL` over his place, `halfWideL` and `halfHighL` its halves),
//       and never nearer than `nearL`.
//   paintBlade(sink, x, y, way, n)   lays TWO parts and nothing else, both the seam's `tri` turned to the
//       way, its broad end the foot and its point ahead: first the hair (in `hair` at `hairStrength`, the
//       core's shape grown by the look's own shares of `hairL`, FACING), then the core (in
//       `core` at `strength`, `longL` long from the foot, `wideL` broad at the foot). No picture. It gives
//       back how far from his place the core's foot and point lie. No point of the core lies inside the
//       oval. It reads nothing but the way and the numbers: not the clock (still, no pulse), nothing kept
//       from the call before (it turns at once). A way that is no number lays nothing and does not throw.
//   facing(it, sink)   the painter of the scene's item: the blade at the item's place along its `angle`
//       (radians as atan2(y, x) on the state's ground: 0 to the right, a quarter turn down the screen), with
//       the numbers of the data. Nothing else of the item is read.
//   THE ROW (index.ts, MARK_ROWS; the scene builder's mail of Dec 5, 2026, 10:07 PM MT: "ONE ITEM, kind
//       `warning`, look `facing`, form '' ... LISTED ONLY where a painter answers for (warning, facing, '')
//       that is NOT the kind's painter for any look: register it by its own look"; `size` is the knight's
//       radius, which the blade does not read): the marks register (warning, facing) for every form, after
//       the kind's own row for every look, with a painter that is not that row's. An item listed a second
//       time as a pale line over the bodies (`line`, addendum 029) lays nothing: the blade lies under every
//       body. A throw inside it stops no picture, is kept in painterFaults, and lays NO plain line in its
//       place (the blade is no danger: nothing the player must see).
//
// Written BEFORE the painter (red first). No picture is read.
// THE RED, Dec 5, 2026, 10:04 PM MT, on the tree before the painter (09a45a20): the file fails whole, no test
// runs (src/world/marks/facing.ts is not there). The two tests of the data's names stay red until the names
// stand in src/data (addendum 034, the lead's).
import { describe, expect, it, vi } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { settingNumber, settingWord } from '../../../src/data/settings';
import * as blade from '../../../src/world/marks/facing';
import { FACING } from '../../../src/world/marks/facing';
import { ANY } from '../../../src/world/index';
import { MARK_ROWS, painterFaults } from '../../../src/world/marks/index';
import { READ_LIMIT_MS } from './limits';
import { inPart, item, recorder, type Part } from './raster';

// The test's own numbers, none of them the game's: the law is held on a set unlike the data's.
const N: blade.Blade = { longL: 0.5, wideL: 0.2, nearL: 0.45, gapL: 0.1, upL: 0.5, halfWideL: 0.7, halfHighL: 0.8, core: 0x123456, strength: 0.6, hairL: 0.02, hair: 0xabcdef, hairStrength: 0.5 };
const AT = { x: 3.25, y: -1.5 };
const TURN = Math.PI * 2;
const WAYS = Array.from({ length: 48 }, (_, i) => (i / 48) * TURN - Math.PI);
const EPS = 1e-9;

/** How far two ways lie apart, in radians, the short way round. */
function off(a: number, b: number): number {
  return Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
}

/** The oval about his picture, as the law says it: under 1 inside, 1 on its line. */
function oval(n: blade.Blade, dx: number, dy: number): number {
  return (dx / n.halfWideL) ** 2 + ((dy + n.upL) / n.halfHighL) ** 2;
}

/** How far from his place the oval ends on a way, found by halving (not by the painter's own sum). */
function ovalEnd(n: blade.Blade, way: number): number {
  let lo = 0;
  let hi = (n.upL + n.halfWideL + n.halfHighL) * 2;
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2;
    if (oval(n, Math.cos(way) * mid, Math.sin(way) * mid) < 1) lo = mid; else hi = mid;
  }
  return (lo + hi) / 2;
}

function laid(way: number, n: blade.Blade = N, now = 0): { parts: Part[]; reach: { near: number; far: number } } {
  const { sink, parts } = recorder(0, now);
  const reach = blade.paintBlade(sink, AT.x, AT.y, way, n);
  return { parts, reach };
}

/** The foot's middle and the point of a `tri` part, in the world. */
function ends(p: Part): { foot: { x: number; y: number }; point: { x: number; y: number } } {
  const ux = Math.cos(p.rot);
  const uy = Math.sin(p.rot);
  return { foot: { x: p.x - (ux * p.sx) / 2, y: p.y - (uy * p.sx) / 2 }, point: { x: p.x + (ux * p.sx) / 2, y: p.y + (uy * p.sx) / 2 } };
}

describe('the facing blade: two parts by code, the hair and then the core', () => {
  it('lays the hair first and the core over it, both the seam\'s tri turned to the way, and nothing else', () => {
    for (const way of WAYS) {
      const { parts } = laid(way);
      expect(parts.map((p) => p.shape)).toEqual(['tri', 'tri']);
      const [hair, core] = parts as [Part, Part];
      expect([hair.colour, hair.alpha]).toEqual([N.hair, N.hairStrength]);
      expect([core.colour, core.alpha]).toEqual([N.core, N.strength]);
      for (const p of parts) expect(off(p.rot, way)).toBeLessThan(EPS);
    }
  }, READ_LIMIT_MS);

  it('lays no picture', () => {
    const sink: WorldSink = { add() {}, picture() { throw new Error('the blade lays no picture'); }, now: 0, pointL: 0 };
    expect(() => blade.paintBlade(sink, AT.x, AT.y, 0, N)).not.toThrow();
  }, READ_LIMIT_MS);

  it('makes the core longL long and wideL broad at its foot, and the hair the same shape grown by the look\'s shares of hairL', () => {
    for (const way of WAYS) {
      const [hair, core] = laid(way).parts as [Part, Part];
      expect(core.sx).toBeCloseTo(N.longL, 9);
      expect(core.sy).toBeCloseTo(N.wideL, 9);
      expect(hair.sx).toBeCloseTo(N.longL + N.hairL * FACING.hairLong, 9);
      expect(hair.sy).toBeCloseTo(N.wideL + N.hairL * FACING.hairWide, 9);
      expect(hair.x).toBeCloseTo(core.x, 9);
      expect(hair.y).toBeCloseTo(core.y, 9);
      // The hair shows on every side of the core: the core's three corners lie inside the hair.
      const ux = Math.cos(way);
      const uy = Math.sin(way);
      const { foot, point } = ends(core);
      const back = 1e-6;
      for (const s of [-1, 1]) expect(inPart(hair, foot.x + ux * back - (uy * s * N.wideL) / 2, foot.y + uy * back + (ux * s * N.wideL) / 2)).toBe(true);
      expect(inPart(hair, point.x, point.y)).toBe(true);
    }
    expect(FACING.hairLong).toBeGreaterThan(0);
    expect(FACING.hairWide).toBeGreaterThan(0);
  }, READ_LIMIT_MS);
});

describe('the facing blade: on the way he rides, clear of his picture', () => {
  it('sets the foot gapL outside the oval about his picture and never nearer his place than nearL', () => {
    let byOval = 0;
    let byNear = 0;
    for (const way of WAYS) {
      const want = Math.max(N.nearL, ovalEnd(N, way) + N.gapL);
      if (want > N.nearL) byOval++; else byNear++;
      expect(blade.bladeFoot(way, N)).toBeCloseTo(want, 7);
      const { parts, reach } = laid(way);
      const { foot, point } = ends(parts[1] as Part);
      expect(Math.hypot(foot.x - AT.x, foot.y - AT.y)).toBeCloseTo(want, 7);
      expect(Math.hypot(point.x - AT.x, point.y - AT.y)).toBeCloseTo(want + N.longL, 7);
      // On the way, ahead of him: the foot and the point lie on the ray from his place.
      expect(off(Math.atan2(point.y - AT.y, point.x - AT.x), way)).toBeLessThan(1e-7);
      expect(off(Math.atan2(foot.y - AT.y, foot.x - AT.x), way)).toBeLessThan(1e-7);
      expect(reach.near).toBeCloseTo(want, 7);
      expect(reach.far).toBeCloseTo(want + N.longL, 7);
    }
    // The test's set meets both cases: the oval's edge above him, the least reach below him.
    expect(byOval).toBeGreaterThan(0);
    expect(byNear).toBeGreaterThan(0);
  }, READ_LIMIT_MS);

  it('keeps every point of the core outside the oval, on every way', () => {
    for (const way of WAYS) {
      const core = laid(way).parts[1] as Part;
      const ux = Math.cos(way);
      const uy = Math.sin(way);
      for (let i = 0; i <= 20; i++) {
        const along = -0.5 + i / 20;
        const halfV = 0.5 * (0.5 - along);
        for (const v of [-halfV, 0, halfV]) {
          const dx = core.x + ux * along * core.sx - uy * v * core.sy - AT.x;
          const dy = core.y + uy * along * core.sx + ux * v * core.sy - AT.y;
          expect(oval(N, dx, dy)).toBeGreaterThanOrEqual(1);
        }
      }
    }
  }, READ_LIMIT_MS);

  it('points to the right of him at the way 0, up the screen at a quarter turn back, and left at a half', () => {
    const right = ends(laid(0).parts[1] as Part);
    expect(right.point.x).toBeGreaterThan(right.foot.x);
    expect(right.foot.x).toBeGreaterThan(AT.x);
    expect(right.point.y).toBeCloseTo(AT.y, 9);
    const up = ends(laid(-Math.PI / 2).parts[1] as Part);
    expect(up.point.y).toBeLessThan(up.foot.y);
    expect(up.foot.y).toBeLessThan(AT.y);
    expect(up.point.x).toBeCloseTo(AT.x, 9);
    const left = ends(laid(Math.PI).parts[1] as Part);
    expect(left.point.x).toBeLessThan(left.foot.x);
    expect(left.foot.x).toBeLessThan(AT.x);
  }, READ_LIMIT_MS);
});

describe('the facing blade: still, and turned at once', () => {
  it('is the same at every time of the clock: no pulse', () => {
    const first = laid(0.7, N, 0).parts;
    for (const now of [1, 16.7, 500, 123456.5]) expect(laid(0.7, N, now).parts).toEqual(first);
  }, READ_LIMIT_MS);

  it('keeps nothing of the call before: a new way is the whole turn in the same picture', () => {
    const alone = laid(-2.1).parts;
    laid(0.3);
    laid(3.0);
    expect(laid(-2.1).parts).toEqual(alone);
    // The same way twice is the same blade: where he stands still and keeps his way, it stays.
    expect(laid(-2.1).parts).toEqual(alone);
  }, READ_LIMIT_MS);

  it('lays nothing and does not throw where the way is no number', () => {
    for (const way of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
      const { sink, parts } = recorder();
      let reach = { near: -1, far: -1 };
      expect(() => { reach = blade.paintBlade(sink, AT.x, AT.y, way, N); }).not.toThrow();
      expect(parts).toEqual([]);
      expect(reach).toEqual({ near: 0, far: 0 });
    }
  }, READ_LIMIT_MS);
});

describe('the facing blade: its numbers are the data\'s, read by name', () => {
  it('reads every number by its name', () => {
    const n = blade.bladeNumbers();
    expect(n.longL).toBe(settingNumber('facing_blade_length_L'));
    expect(n.wideL).toBe(settingNumber('facing_blade_width_L'));
    expect(n.nearL).toBe(settingNumber('facing_blade_near_L'));
    expect(n.gapL).toBe(settingNumber('facing_blade_clear_gap_L'));
    expect(n.upL).toBe(settingNumber('facing_blade_clear_up_L'));
    expect(n.halfWideL).toBe(settingNumber('facing_blade_clear_half_w_L'));
    expect(n.halfHighL).toBe(settingNumber('facing_blade_clear_half_h_L'));
    expect(n.strength).toBe(settingNumber('facing_blade_strength'));
    expect(n.hairL).toBe(settingNumber('facing_blade_hair_L'));
    expect(n.hairStrength).toBe(settingNumber('facing_blade_hair_strength'));
    // The tone: the knight's own contact shadow's, the data's name as it stands; the hair's its own name.
    expect(n.core).toBe(parseInt(settingWord('contact_shadow_rgb').replace('#', ''), 16));
    expect(n.hair).toBe(parseInt(settingWord('facing_blade_hair_rgb').replace('#', ''), 16));
    for (const v of [n.longL, n.wideL, n.nearL, n.strength, n.hairL, n.hairStrength]) expect(v).toBeGreaterThan(0);
    for (const v of [n.strength, n.hairStrength]) expect(v).toBeLessThanOrEqual(1);
  }, READ_LIMIT_MS);

  it('paints the scene\'s item at its place along its angle with the data\'s numbers, and reads nothing else of it', () => {
    const n = blade.bladeNumbers();
    for (const way of WAYS) {
      const want = recorder();
      blade.paintBlade(want.sink, AT.x, AT.y, way, n);
      const plain = recorder();
      blade.facing(item(blade.FACING_KIND, { look: FACING.look, x: AT.x, y: AT.y, angle: way }), plain.sink);
      expect(plain.parts).toEqual(want.parts);
      expect(plain.parts.length).toBe(2);
      const other = recorder(0, 999);
      blade.facing(item(blade.FACING_KIND, { look: FACING.look, x: AT.x, y: AT.y, angle: way, size: 9, size2: 4, x2: 7, y2: 7, t: 55, value: 3, flags: 255, facing: -1, arc: 1 }), other.sink);
      expect(other.parts).toEqual(want.parts);
    }
  }, READ_LIMIT_MS);
});

describe('the facing blade: a row of the marks, by its own look', () => {
  const row = MARK_ROWS.find(([kind, look]) => kind === blade.FACING_KIND && look === FACING.look);
  const any = MARK_ROWS.find(([kind, look]) => kind === blade.FACING_KIND && look === ANY);

  it('is the kind warning with the look facing, as the scene lists it', () => {
    expect(blade.FACING_KIND).toBe('warning');
    expect(FACING.look).toBe('facing');
  }, READ_LIMIT_MS);

  it('has a painter of its own, after the kind\'s row for every look and not that row\'s painter', () => {
    expect(row).toBeDefined();
    expect(any).toBeDefined();
    expect(row![2]).not.toBe(any![2]);
    expect(MARK_ROWS.indexOf(row!)).toBeGreaterThan(MARK_ROWS.indexOf(any!));
    // The first row of the kind stays the kind's own (the tests of the pale line read it so).
    expect(MARK_ROWS.find(([kind]) => kind === blade.FACING_KIND)).toBe(any);
  }, READ_LIMIT_MS);

  it('lays the blade for the scene\'s item, and nothing for its second listing as a pale line', () => {
    const want = recorder();
    blade.paintBlade(want.sink, AT.x, AT.y, -0.9, blade.bladeNumbers());
    const got = recorder();
    row![2](item(blade.FACING_KIND, { id: 0, look: FACING.look, x: AT.x, y: AT.y, angle: -0.9, size: 0.4 }), got.sink);
    expect(got.parts).toEqual(want.parts);
    expect(got.parts.length).toBe(2);
    const over = recorder();
    row![2](item(blade.FACING_KIND, { id: 0, look: FACING.look, x: AT.x, y: AT.y, angle: -0.9, size: 0.4, line: true } as never), over.sink);
    expect(over.parts).toEqual([]);
  }, READ_LIMIT_MS);

  it('stops no picture where it throws, says so once, and lays no plain line in its place', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      const before = painterFaults().length;
      const laidAfter: string[] = [];
      const sink: WorldSink = {
        add(shape) { if (shape === 'tri') throw new Error('the test\'s own throw in the blade'); laidAfter.push(shape); },
        picture() { throw new Error('the blade lays no picture'); }, now: 0, pointL: 0,
      };
      const it0 = item(blade.FACING_KIND, { id: 0, look: FACING.look, x: AT.x, y: AT.y, angle: 0.2, size: 0.4 });
      expect(() => row![2](it0, sink)).not.toThrow();
      expect(() => row![2](it0, sink)).not.toThrow();
      expect(laidAfter).toEqual([]);
      expect(painterFaults().length).toBe(before + 1);
      expect(painterFaults()[before]).toContain('the test\'s own throw in the blade');
    } finally {
      warn.mockRestore();
    }
  }, READ_LIMIT_MS);
});
