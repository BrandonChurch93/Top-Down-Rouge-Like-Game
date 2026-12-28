// WILDFIRE VOLLEY'S BURST, the evolved Cinder Hatchets (game-plan/BALANCE-weapons.md l.379: "Wildfire Volley
// widens the fan and each hatchet bursts at its last hit."; l.393: "`w_hatchets_burst_radius_L_evolved` ...
// Wildfire Volley's burst radius, at the point where the hatchet ends after it has hit at least one foe.";
// game-plan/SOUND.md l.290, the beat `burst`). The rules lay it as a circle of ONE tick
// (src/sim/weapons/cinder_hatchets.ts, burst: `flash(f, 'burst<n>', { kind: 'circle', ... r: radius })`) and the
// scene lists it on for its own short time with `endAt` and `keptUntil` (src/contracts/world.ts at `shape`).
// Until this file the line of the weapon laid NOTHING on that circle and, since a painter answers the look, the
// scene's stand-in line was gone with it: a hit and its sound with nothing to see.
// What the line lays now (hatchets.ts, hatchetBurst; the fit `hatchetsOf` of weapons.ts): THE FIREBALL'S OWN TWO
// PICTURES, its blast and its ring of embers, which the common pack holds already and holds for this weapon
// (held-by.json, `fx-fireball`), on the burst's own circle, from the tick the circle was laid to the last tick
// the scene lists it. No take, no frame more. Until the lead's fx92 the Fireball's own painter laid them, by the
// Fireball's own shares; since then a painter of the burst's own does, with a soft end and a ring that rides out.
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import heldBy from '../../../src/world/effects/held-by.json';
import { ROOT, buildPart, readPart, sharpest } from '../../../pipeline/art/pack.mjs';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { fireballBlastPainter, weaponLines } from '../../../src/world/effects/index';
import { settingNumber, settingNumbers } from '../../../src/data/index';
import { HATCHET_BURST, HATCHET_BURST_ENDS_AT, HATCHET_BURST_FRAMES, HATCHET_BURST_PAINT_REACH, HATCHET_BURST_RING_REACH, HATCHET_BURST_SETTING, HATCHET_FRAME, HATCHET_LOOK, HATCHET_PART, HATCHET_PART_SETTING, HATCHET_TONGUE, hatchetBurst } from '../../../src/world/effects/hatchets';
import { FIREBALL_ENDS_AT, FIREBALL_PAINT_REACH, FIREBALL_PART, FIREBALL_PART_SETTING, FIREBALL_RING_REACH } from '../../../src/world/effects/open';
import type { FrameBook } from '../../../src/world/effects/steel';
import { DIM_IN_MARK } from '../../../src/world/effects/weapons';

// The time limit of this file's tests is a named number of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own).
const OWN_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: OWN_LIMIT_MS });

type Pic = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number; ax: number | undefined; ay: number | undefined; add: boolean };
function sink(now: number): { pics: Pic[]; shapes: number; sink: WorldSink } {
  const out = { pics: [] as Pic[], shapes: 0, sink: null as unknown as WorldSink };
  out.sink = {
    now,
    add: () => { out.shapes++; },
    picture: (frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add) => { out.pics.push({ frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add: add === true }); },
  };
  return out;
}
// The frames as the pack's own script makes them of the two parts (pipeline/art/pack.mjs), at the sharpest window's pixels a L.
const PX = sharpest().pxPerL;
const FRAMES = (() => {
  const all = new Map<string, { wL: number; hL: number; ax: number; ay: number; wPx: number; hPx: number; data: Uint8Array }>();
  for (const part of [FIREBALL_PART, HATCHET_PART]) {
    const read = readPart(join(ROOT, 'assets-src', part)) as { part: unknown; faults: string[] };
    if (read.faults.length) throw new Error(read.faults.join('; '));
    const frames = (buildPart(read.part, sharpest().pxPerL) as { frames: { key: string; wL: number; hL: number; ax: number; ay: number; img: { width: number; height: number; data: Uint8Array } }[] }).frames;
    for (const f of frames) all.set(f.key, { wL: f.wL, hL: f.hL, ax: f.ax, ay: f.ay, wPx: f.img.width, hPx: f.img.height, data: f.img.data });
  }
  return all;
})();
const book: FrameBook = (name) => { const f = FRAMES.get(name); return f ? { wL: f.wL, hL: f.hL, ax: f.ax, ay: f.ay } : null; };

const R = settingNumber(HATCHET_BURST_SETTING);
const LAID = 400;
/** The ticks the scene lists the circle on after its one tick, as a test's own stand-in for the scene's short time: any whole number does. */
const KEPT = 6;
const AT = { x: 5, y: 6 };
/** The burst's circle as the scene hands it: on its one tick of the rules (`age` 0), then kept, with `endAt` and `keptUntil`. */
const circle = (age: number, over: Partial<WorldItem> = {}): WorldItem => ({
  kind: 'shape', id: 9, x: AT.x, y: AT.y, x2: AT.x - 3, y2: AT.y - 1, size: R, size2: 0, angle: 0, arc: 0, facing: 1, look: HATCHET_LOOK, form: 'evolved',
  t: age > 0 ? 1 : 0, value: 0, shape: 'circle', stateSince: LAID, until: LAID, state: 'live', ...(age > 0 ? { endAt: LAID, keptUntil: LAID + KEPT } : {}), ...over,
} as WorldItem);
const line = (b: FrameBook = book) => {
  const l = weaponLines(b).find((x) => x.look === HATCHET_LOOK);
  if (!l) throw new Error('no line for the Cinder Hatchets');
  return l.painter;
};
const lay = (age: number, over: Partial<WorldItem> = {}, b: FrameBook = book): Pic[] => { const s = sink(LAID + age); line(b)(circle(age, over), s.sink); return s.pics; };
/** The Fireball's own blast as its own painter lays it on a circle of that radius at that share of its life. */
const fireball = (t: number, size = R): Pic[] => { const s = sink(LAID); fireballBlastPainter(book)({ ...circle(0), size, t }, s.sink); return s.pics; };
/**
 * A pixel of a laid picture is PAINT A PLAYER SEES where the picture's own alpha there times the opacity it is laid
 * at is this share or more: the sheet's own measure on a drawn still (assets-src/fx-hatchet/burst_sheet.py, SEEN: a
 * channel 9 of 255 from the still with nothing laid). The first reading of this file took each laid picture alone
 * and read the Fireball's reach as 1.398 times its circle; the stills of that head read 1.09 and 1.04 where 1.00 was
 * meant, since a body and its glow laid over each other are seen together. They are summed here (1.404); what is left
 * of the difference is the screen's own smoothing, which no reading of a frame holds: the pick HATCHET_BURST_ENDS_AT answers it.
 */
const SEEN = 9 / 255;
/** The lead's word (fx90): "within a tenth of that circle". */
const TENTH = 0.1;
/** The shares of the Fireball's life its reach is read at: a test's own count, any fine one does. */
const LIFE_STEPS = 40;
/**
 * HOW FAR THE PAINT REACHES from the middle it is laid on, in L: the farthest pixel of any laid picture that a
 * player sees, read on the frame as the packer makes it (a turn about the anchor moves no pixel nearer or farther).
 */
function reach(laid: Pic[]): number {
  let far = 0;
  // one picture laid twice on one place at one size (its body, and its glow added over it) is seen as ONE paint of both opacities together
  const pics: Pic[] = [];
  for (const p of laid) {
    const twin = pics.find((q) => q.frame === p.frame && q.x === p.x && q.y === p.y && q.sx === p.sx && q.sy === p.sy && q.rot === p.rot);
    if (twin) twin.alpha += p.alpha; else pics.push({ ...p });
  }
  for (const p of pics) {
    const f = FRAMES.get(p.frame)!;
    if (f.data.length !== f.wPx * f.hPx * 4) throw new Error(`${p.frame}: the packer's picture is not ${f.wPx}x${f.hPx} px of four bytes`);
    for (let j = 0; j < f.hPx; j++) {
      for (let i = 0; i < f.wPx; i++) {
        if ((f.data[(j * f.wPx + i) * 4 + 3]! / 255) * p.alpha < SEEN) continue;
        const d = Math.hypot(((i + 0.5) / f.wPx - (p.ax ?? 0.5)) * p.sx, ((j + 0.5) / f.hPx - (p.ay ?? 0.5)) * p.sy);
        if (d > far) far = d;
      }
    }
  }
  return far;
}
/**
 * HOW MUCH PAINT IS LAID on a tick, in L squared: every laid picture's own alpha summed over its frame as the packer
 * makes it, times the opacity it is laid at, over the ground it is laid on (a body and its glow each counted).
 */
function weight(laid: Pic[]): number {
  let all = 0;
  for (const p of laid) {
    const f = FRAMES.get(p.frame)!;
    let sum = 0;
    for (let k = 3; k < f.data.length; k += 4) sum += f.data[k]! / 255;
    all += (sum / (f.wPx * f.hPx)) * p.alpha * p.sx * p.sy;
  }
  return all;
}
/** The lives the end is read over, in kept ticks: the scene's short time as this file stands it in, and a longer one (a test's own counts; any do). */
const LIVES = [KEPT, 3 * KEPT - 1];
/** PICKS of fx92's cure, shares of the burst's strongest tick: what may be left on the last tick listed, and the most that may go between one tick and the next. */
const END_LEFT = 0.1;
const END_STEP = 0.3;
/** The ring's own picture. */
const RING = `${FIREBALL_PART}/embers`;
/** The burst as its own painter lays it on a circle of that radius at that share of its life, at the whole brightness. */
const own = (t: number, size = R): Pic[] => { const s = sink(LAID); hatchetBurst(book, () => ({ blood: true, brightness: 1 }), settingNumber(FIREBALL_PART_SETTING))({ ...circle(0), size, t }, s.sink); return s.pics; };
/** The flame's own picture; the ring's is RING. */
const FLAME = `${FIREBALL_PART}/blast`;
/** The share of the burst's life at `age`: from the tick it was laid over every tick the scene lists it, both ends counted. */
const share = (age: number): number => age / (KEPT + 1);

describe('Wildfire Volley\'s burst: the evolved Cinder Hatchets\' circle of one tick is drawn', () => {
  it('the frames it lays are the Fireball\'s blast and embers, which the pack makes and the common pack holds for this weapon already; its radius is the data\'s by name', () => {
    expect(HATCHET_BURST_SETTING).toBe('w_hatchets_burst_radius_L_evolved');
    expect(R).toBeGreaterThan(0);
    expect([...HATCHET_BURST_FRAMES]).toEqual([`${FIREBALL_PART}/blast`, `${FIREBALL_PART}/embers`]);
    for (const f of HATCHET_BURST_FRAMES) expect(FRAMES.get(f), f).toBeDefined();
    expect((heldBy as Record<string, unknown>)[FIREBALL_PART]).toContain(HATCHET_LOOK);
  });

  it('ON THE TICK THE RULES LAY THE CIRCLE the burst is laid at its middle: its flame at the first share of its size, so much smaller than the Fireball lays it that its farthest paint, whole, ends at the picked share of the burst\'s circle; and no shape of the scene\'s stand-in', () => {
    const got = lay(0);
    expect(got.length).toBeGreaterThan(0);
    expect(got).toEqual(own(0));
    const flame = got.filter((p) => p.frame === FLAME);
    expect(flame.length).toBeGreaterThan(0);
    const f = FRAMES.get(FLAME)!;
    const whole = (R * HATCHET_BURST_ENDS_AT) / (HATCHET_BURST_PAINT_REACH * settingNumber(FIREBALL_PART_SETTING));
    for (const p of flame) { expect(p.sx).toBeCloseTo(f.wL * whole * HATCHET_BURST.from, 9); expect(p.sy).toBeCloseTo(f.hL * whole * HATCHET_BURST.from, 9); }
    for (const p of got) { expect(p.x).toBe(AT.x); expect(p.y).toBe(AT.y); }
    const s = sink(LAID); line()(circle(0), s.sink);
    expect(s.shapes).toBe(0);
  });

  it('IT LIVES AS LONG AS THE SCENE LISTS IT: on each kept tick the share of its life is the ticks since it was laid over the ticks from there to `keptUntil`, both ends counted; so no time is typed here and it never stands whole on its last tick', () => {
    for (let age = 1; age <= KEPT; age++) {
      const got = lay(age);
      expect(got, `age ${age}`).toEqual(own(share(age)));
      expect(got.length, `age ${age}`).toBeGreaterThan(0);
    }
    // the flame itself thins toward the end: on the last listed tick it is fainter than on the first
    const flameAlpha = (pics: Pic[]): number => Math.max(...pics.filter((p) => p.frame === FLAME).map((p) => p.alpha));
    expect(flameAlpha(lay(KEPT))).toBeLessThan(flameAlpha(lay(0)));
    // a scene that keeps it longer shows it longer: the same age is then an earlier share
    expect(lay(3, { keptUntil: LAID + 2 * KEPT })).toEqual(own(3 / (2 * KEPT + 1)));
  });

  it('keeps the flame and ring on the hit throughout the release tick as the rider turns away', () => {
    const impact = lay(0);
    expect(impact.length).toBeGreaterThan(0);
    for (const fraction of [0.5, 0.95]) {
      const frame = sink(LAID + fraction);
      line()(circle(0, { facing: -1, x2: AT.x + 4, y2: AT.y + 2 }), frame.sink);
      expect(frame.pics).toEqual(impact);
    }
  });

  it('after the last tick the scene lists it, and before the tick it was laid, nothing is laid', () => {
    expect(lay(KEPT + 1)).toEqual([]);
    expect(lay(KEPT + 5)).toEqual([]);
    const before = sink(LAID - 1); line()(circle(0), before.sink);
    expect(before.pics).toEqual([]);
  });

  it('Area grows it: a circle twice as wide lays every picture twice as large on the same middle', () => {
    const one = lay(2), two = lay(2, { size: 2 * R });
    expect(two.length).toBe(one.length);
    expect(two).toEqual(own(share(2), 2 * R));
    two.forEach((p, i) => { expect(p.sx).toBeCloseTo(2 * one[i]!.sx, 9); expect(p.sy).toBeCloseTo(2 * one[i]!.sy, 9); expect(p.x).toBe(one[i]!.x); expect(p.y).toBe(one[i]!.y); });
  });

  it('a circle that says no tick it was laid, or no size, lays nothing; so does a pack that holds no blast', () => {
    expect(lay(0, { stateSince: undefined })).toEqual([]);
    expect(lay(0, { size: 0 })).toEqual([]);
    expect(lay(0, {}, (name) => (HATCHET_BURST_FRAMES.includes(name) ? null : book(name)))).toEqual([]);
  });

  // THE LEAD'S WORD OF DEC 10, 2026, 10:00 PM MT (fx90), on the first sheet of this burst: "the paint reaches about one and a
  // half times the circle the rules hurt in (1.48 and 1.42 by your sheet), so a player sees fire where nothing is hurt. Bring
  // the paints reach to within a tenth of that circle at both sizes, your pick how, a failing test first ... If the Fireballs
  // own blast has the same reach over its circle, say so in one line and do not change it: that one is ruled apart."
  it('THE PAINT A PLAYER SEES REACHES THE CIRCLE THE RULES HURT IN AND NOT PAST IT: at its farthest over its life it lies within a tenth of the circle\'s radius, with no Area and at the cap of Area', () => {
    for (const size of [R, R * settingNumber('area_mult_cap')]) {
      const far = Math.max(...Array.from({ length: KEPT + 1 }, (_, age) => reach(lay(age, { size }))));
      expect(far / size, `radius ${size}`).toBeLessThanOrEqual(1 + TENTH);
      expect(far / size, `radius ${size}`).toBeGreaterThanOrEqual(1 - TENTH);
      // the pick: the frames' paint ends a little inside the circle, since the screen draws it a few px wider (hatchets.ts, HATCHET_BURST_ENDS_AT)
      expect(far / size, `radius ${size}`).toBeCloseTo(HATCHET_BURST_ENDS_AT, 2);
      expect(HATCHET_BURST_ENDS_AT).toBeLessThanOrEqual(1);
      expect(HATCHET_BURST_ENDS_AT).toBeGreaterThanOrEqual(1 - TENTH);
      // and on no tick of its life past the tenth
      for (let age = 0; age <= KEPT; age++) expect(reach(lay(age, { size })) / size, `radius ${size} age ${age}`).toBeLessThanOrEqual(1 + TENTH);
    }
  });

  // THE LEAD'S WORD OF DEC 10, 2026, 10:17 PM MT (fx92): "THE FIREBALLS OWN BLAST at 1.40 times its circle: the same line holds
  // for it as for the burst, within a tenth before the piece is called finished, a failing test first, and it comes after the
  // shots word, not before." The shot's word (`by`, src/contracts/world.ts) stands on main c8fa7029. Until this clause the
  // Fireball's blast was held here as NOT MOVED, past a tenth of its circle (fx90, "that one is ruled apart").
  it('THE FIREBALL\'S OWN BLAST REACHES THE CIRCLE THE RULES HURT IN AND NOT PAST IT: at its farthest over its life the paint a player sees lies within a tenth of the circle\'s radius, on every rank\'s radius, the evolved one and each at the cap of Area, and on no share of its life past the tenth; so does its ring of embers alone; the pictures\' own facts stand', () => {
    const fireR = settingNumber(FIREBALL_PART_SETTING);
    const cap = settingNumber('area_mult_cap');
    const radii = [...new Set([...settingNumbers('w_fireball_radius_L'), fireR])];
    const lives = (size: number, only?: string): number[] => Array.from({ length: LIFE_STEPS + 1 }, (_, k) => reach(fireball(k / LIFE_STEPS, size).filter((p) => only === undefined || p.frame === only)) / size);
    expect(radii.length).toBeGreaterThan(1);
    for (const size of [...radii, ...radii.map((r) => r * cap)]) {
      const all = lives(size);
      expect(Math.max(...all), `radius ${size}`).toBeLessThanOrEqual(1 + TENTH);
      expect(Math.max(...all), `radius ${size}`).toBeGreaterThanOrEqual(1 - TENTH);
      for (const [k, far] of all.entries()) expect(far, `radius ${size} share ${k / LIFE_STEPS}`).toBeLessThanOrEqual(1 + TENTH);
      const ringAlone = Math.max(...lives(size, RING));
      expect(ringAlone, `the ring, radius ${size}`).toBeLessThanOrEqual(1 + TENTH);
      expect(ringAlone, `the ring, radius ${size}`).toBeGreaterThanOrEqual(1 - TENTH);
    }
    // the same share of its circle on any radius
    expect(Math.max(...lives(R))).toBeCloseTo(Math.max(...lives(fireR)), 9);
    // THE PICK (open.ts, FIREBALL_ENDS_AT): the frames' paint ends a little inside the circle, since the screen draws it a few px wider
    expect(FIREBALL_ENDS_AT).toBeLessThanOrEqual(1);
    expect(FIREBALL_ENDS_AT).toBeGreaterThanOrEqual(1 - TENTH);
    expect(Math.max(...lives(fireR))).toBeCloseTo(FIREBALL_ENDS_AT, 2);
    // HOW: both pictures laid whole and smaller, nothing cut: the flame, whole, by the share over its own reach; the ring on its last tick by the share over its own, and on no tick larger
    const flameF = FRAMES.get(FLAME)!, ringF = FRAMES.get(RING)!;
    const flames = Array.from({ length: LIFE_STEPS + 1 }, (_, k) => fireball(k / LIFE_STEPS, fireR).find((p) => p.frame === FLAME)?.sx ?? 0);
    expect(Math.max(...flames)).toBeCloseTo(flameF.wL * (FIREBALL_ENDS_AT / FIREBALL_PAINT_REACH), 9);
    const rings = Array.from({ length: LIFE_STEPS + 1 }, (_, k) => fireball(k / LIFE_STEPS, fireR).find((p) => p.frame === RING)?.sx ?? 0);
    expect(rings[LIFE_STEPS]!).toBeCloseTo(ringF.wL * (FIREBALL_ENDS_AT / FIREBALL_RING_REACH), 9);
    expect(Math.max(...rings)).toBe(rings[LIFE_STEPS]!);
    // one fact, one place: the burst is sized by the same two numbers
    expect(HATCHET_BURST_PAINT_REACH).toBe(FIREBALL_PAINT_REACH);
    expect(HATCHET_BURST_RING_REACH).toBe(FIREBALL_RING_REACH);
    // THE PICTURES' OWN FACTS, which the Fireball's blast and Wildfire Volley's burst are both sized by: each frame laid whole, by hand, on the circle it was cut for
    const whole = (frame: string): number => { const f = FRAMES.get(frame)!; return reach([{ frame, x: 0, y: 0, sx: f.wL, sy: f.hL, rot: 0, tint: 0xffffff, alpha: 1, ax: f.ax, ay: f.ay, add: false }]) / fireR; };
    expect(whole(FLAME)).toBeCloseTo(HATCHET_BURST_PAINT_REACH, 2);
    expect(whole(RING)).toBeCloseTo(HATCHET_BURST_RING_REACH, 2);
  });

  it('NEVER DRAWN LARGER THAN ITS FILE: at the cap of Area, in the sharpest window, no picture of the burst is wider or taller than the pack\'s own frame of it, on any tick of its life', () => {
    const most = R * settingNumber('area_mult_cap');
    expect(most).toBeLessThanOrEqual(settingNumber(FIREBALL_PART_SETTING));
    for (let age = 0; age <= KEPT; age++) {
      for (const p of lay(age, { size: most })) {
        const f = FRAMES.get(p.frame)!;
        expect(p.sx * PX, `${p.frame} age ${age}`).toBeLessThanOrEqual(f.wPx);
        expect(p.sy * PX, `${p.frame} age ${age}`).toBeLessThanOrEqual(f.hPx);
      }
    }
  });

  it('the hatchet in flight is laid as it was: the same line lays the capsule\'s hatchet and its tongue, and no blast on it; the plan does not hold the weapon down inside a danger mark (BALANCE-weapons.md l.1208)', () => {
    const step = settingNumber('w_hatchets_speed_L_s') / settingNumber('sim_step_hz');
    const s = sink(LAID + 12);
    line()({ ...circle(0), shape: 'capsule', form: 'evolved', size: settingNumber(HATCHET_PART_SETTING), x: AT.x + step * 12, y: AT.y, x2: AT.x + step * 13, y2: AT.y, until: LAID + 12 } as WorldItem, s.sink);
    expect(s.pics.filter((p) => p.frame === HATCHET_FRAME).length).toBe(1);
    expect(s.pics.some((p) => p.frame === HATCHET_TONGUE)).toBe(true);
    expect(s.pics.some((p) => HATCHET_BURST_FRAMES.includes(p.frame))).toBe(false);
    expect(DIM_IN_MARK).not.toContain(HATCHET_LOOK);
  });

  // THE LEAD'S WORD OF DEC 10, 2026, 10:17 PM MT (fx92), on the sheet of the cured reach: "OF YOUR OWN LIST OF FAULTS the first
  // to cure is the end that is gone in one step; then that with no Area it reads as the spark of a hit."
  it('ITS END IS NOT GONE IN ONE STEP: from its strongest tick the paint laid falls on every tick, by no more than END_STEP of its strongest between one tick and the next, the step from the last tick listed to nothing among them; and on that last tick no more than END_LEFT of its strongest is left', () => {
    for (const kept of LIVES) {
      const w = Array.from({ length: kept + 1 }, (_, age) => weight(lay(age, { keptUntil: LAID + kept })));
      const most = Math.max(...w), from = w.indexOf(most);
      expect(most, `kept ${kept}`).toBeGreaterThan(0);
      const falls = w.slice(from).map((v, i, a) => v - (a[i + 1] ?? 0));
      for (const [i, fall] of falls.entries()) {
        expect(fall, `kept ${kept}, tick ${from + i} to the next`).toBeGreaterThan(0);
        expect(fall / most, `kept ${kept}, tick ${from + i} to the next`).toBeLessThanOrEqual(END_STEP);
      }
      expect(w[kept]! / most, `kept ${kept}, the last tick listed`).toBeLessThanOrEqual(END_LEFT);
    }
  });

  it('A RING OF FLAME RIDES OUT TO THE CIRCLE, which no spark of a hit does: the ring is laid on every tick of its life, over the flame, wider on each than on the one before, on its first tick no more than half its last size, and on its last tick its own farthest paint lies within a tenth inside the circle the rules hurt in', () => {
    for (const kept of LIVES) {
      const rings = Array.from({ length: kept + 1 }, (_, age) => lay(age, { keptUntil: LAID + kept }).filter((p) => p.frame === RING));
      for (let age = 0; age <= kept; age++) {
        expect(rings[age]!.length, `kept ${kept}, age ${age}`).toBeGreaterThan(0);
        if (age > 0) expect(rings[age]![0]!.sx, `kept ${kept}, age ${age}`).toBeGreaterThan(rings[age - 1]![0]!.sx);
      }
      // over the flame, never under it: its thin strands are seen to ride (the first stills of the burst's own painter, 3753915a, laid it under and it was not seen)
      for (let age = 0; age <= kept; age++) {
        const frames = lay(age, { keptUntil: LAID + kept }).map((p) => p.frame);
        if (frames.includes(FLAME)) expect(frames.indexOf(RING), `kept ${kept}, age ${age}`).toBeGreaterThan(frames.lastIndexOf(FLAME));
      }
      const first = rings[0]![0]!, last = rings[kept]![0]!;
      expect(first.sx / last.sx, `kept ${kept}`).toBeLessThanOrEqual(0.5);
      // read at the ring's whole strength: where its picture ends, not how faint its last tick is
      const far = reach([{ ...last, alpha: 1 }]) / R;
      expect(far, `kept ${kept}`).toBeLessThanOrEqual(1);
      expect(far, `kept ${kept}`).toBeGreaterThanOrEqual(1 - TENTH);
    }
  });
});
