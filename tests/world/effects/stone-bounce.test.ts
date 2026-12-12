// THE RUNE STONES' BOUNCE FLASH, ITS TICK, AND THE TRACE BEHIND A STONE (game-plan/BALANCE-weapons.md l.703:
// "bounce off foes and off the edges"; the plan's picture WE3-4 and its words, assets-src/fx-stone/sheet.py
// l.45: "A white-blue flash marks the corner of each bounce, with a fine violet-indigo tick showing the new
// way ... Keep the connecting traces short and broken"; the lead's rulings of Dec 6, 2026: 2:37 AM MT, "the
// bell's kept pieces for the flash; one bound ...: a picture is never drawn larger than its file"; 3:02 AM
// MT, "THE FLASH at two thirds of the drawn stone: stands").
// What the scene hands (src/contracts/world.ts l.106 to l.118, l.152 to l.162; src/scenes/level/kinds.ts
// l.1026 to l.1045, model.ts l.1648 and l.4098): a ring of the look `stoneBounce` at the bounce's place from
// the bounce's tick, whose `size2` says whether `angle` tells the stone's new way (not told on main
// d76bc4f5); and on a stone in flight `angle` = the way of its last step and `size2` = that step's length in
// L (0 = not told). RED before the build: no line answers the ring, and the stone lays no trace.
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import bellPart from '../../../assets-src/fx-bell/part.json';
import { ROOT, buildPart, readPart, sharpest } from '../../../pipeline/art/pack.mjs';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { settingNumber, settingNumbers } from '../../../src/data/index';
import { RING_STONE_BOUNCE } from '../../../src/scenes/level/kinds';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { PACK, installEffects, weaponLines } from '../../../src/world/effects/index';
import { BELL_PART, BELL_PART_SETTING } from '../../../src/world/effects/open';
import { REDUCE_MOTION, RING_LOOKS } from '../../../src/world/effects/rings';
import { LOOK } from '../../../src/world/effects/steel';
import type { FrameBook } from '../../../src/world/effects/steel';
import { STONES, STONE_BOUNCE_LOOK, STONE_FLASH, STONE_FRAMES, STONE_LIGHT_FRAMES, STONE_LOOK, STONE_PART, STONE_PART_SETTING, STONE_TRACE, stoneBounce } from '../../../src/world/effects/stones';
import { FLARE } from '../../../src/world/effects/flare';
import { expectPaintStays, raised } from './flare-pairs';

// The time limit of this file's tests is a named number of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own).
const OWN_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: OWN_LIMIT_MS });

type Pic = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number; ax: number | undefined; ay: number | undefined; add: boolean };
type Laid = { pics: Pic[]; shapes: number; order: string[] };
type Word = { flashing?: string; brightnessPct?: number };
function sink(now: number, word: Word = {}): { laid: Laid; sink: WorldSink } {
  const laid: Laid = { pics: [], shapes: 0, order: [] };
  return {
    laid,
    sink: {
      now, brightnessPct: 100, ...word,
      add: () => { laid.shapes++; laid.order.push('shape'); },
      picture: (frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add) => { laid.pics.push({ frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add: add === true }); laid.order.push(frame); },
    } as WorldSink,
  };
}
// The frames as the pack's own script makes them of the two parts (pipeline/art/pack.mjs), not as this file thinks they are.
const FRAMES = (() => {
  const out = new Map<string, { wL: number; hL: number; ax: number; ay: number; wPx: number; hPx: number }>();
  for (const name of [STONE_PART, BELL_PART]) {
    const read = readPart(join(ROOT, 'assets-src', name)) as { part: unknown; faults: string[] };
    if (read.faults.length) throw new Error(read.faults.join('; '));
    for (const f of (buildPart(read.part, sharpest().pxPerL) as { frames: { key: string; wL: number; hL: number; ax: number; ay: number; img: { width: number; height: number } }[] }).frames) {
      out.set(f.key, { wL: f.wL, hL: f.hL, ax: f.ax, ay: f.ay, wPx: f.img.width, hPx: f.img.height });
    }
  }
  return out;
})();
const book: FrameBook = (name) => { const f = FRAMES.get(name); return f ? { wL: f.wL, hL: f.hL, ax: f.ax, ay: f.ay } : null; };
const none: FrameBook = () => null;
const R = settingNumber(STONE_PART_SETTING);
const BELL_R = settingNumber(BELL_PART_SETTING);
const LIFT = settingNumber('shot_flight_height_L') * STONES.low;
const AT = { x: 5, y: 6 };
const BORN = 400;
const CLOSEST = Math.min(...settingNumbers('field_zoom_start_choices'));
const PX_AT_CLOSEST = sharpest().pxPerL / CLOSEST;
const near = (a: number, b: number, eps = 1e-9): boolean => Math.abs(a - b) <= eps;
const STRIKE = STONE_LIGHT_FRAMES.strike, BOLT = STONE_LIGHT_FRAMES.bolt;

// THE RING OF A BOUNCE, as the scene lists it on main d76bc4f5 (model.ts l.1652): the place, the bounce's tick, no way told.
const ring = (over: Partial<WorldItem> = {}): WorldItem => ({ kind: 'ring', id: 0, x: AT.x, y: AT.y, x2: 0, y2: 0, size: 0.3, size2: 0, angle: 0, arc: 0, facing: 1, look: STONE_BOUNCE_LOOK, form: '', t: 0, value: 0, flags: 0, stateSince: BORN, ...over } as WorldItem);
const theLine = (b: FrameBook = book): WorldPainter => {
  let named: WorldPainter | null = null;
  installEffects({ paint: (_pack, kind, look, _form, painter) => { if (kind === 'ring' && look === STONE_BOUNCE_LOOK) named = painter; }, frameInfo: b, ANY: '*' });
  if (!named) throw new Error('no line for the Rune Stones\' bounce');
  return named;
};
const bounce = (age: number, over: Partial<WorldItem> = {}, word: Word = {}, b: FrameBook = book): Laid => { const s = sink(BORN + age, word); theLine(b)(ring(over), s.sink); return s.laid; };

// THE STONE IN FLIGHT, as the scene lists it (model.ts l.4098): `angle` its last step's way, `size2` that step's length.
const STEP = settingNumbers('w_runestones_speed_L_s')[0]! / ticksOf(1);
// `arc` below 0: not told (the contract at `shape`, T55, as kit/REQUESTS.md R228 restates it; until then the 0 this stone carried said the same, and 0 is nought now: no trace)
const stone = (over: Partial<WorldItem> = {}): WorldItem => ({ kind: 'shape', id: 2, x: AT.x, y: AT.y, x2: 1, y2: 1, size: R, size2: STEP, angle: 0, arc: -1, facing: 1, look: STONE_LOOK, form: 'base', t: 0.1, value: 0, shape: 'circle', stateSince: BORN, ...over } as WorldItem);
const stoneLine = (b: FrameBook = book): WorldPainter => {
  const l = weaponLines(b).find((x) => x.look === STONE_LOOK);
  if (!l) throw new Error('no line for the Rune Stones');
  return l.painter;
};
const fly = (over: Partial<WorldItem> = {}, age = 60, word: Word = {}, b: FrameBook = book): Laid => { const s = sink(BORN + age, word); stoneLine(b)(stone(over), s.sink); return s.laid; };
const bolts = (l: Laid): Pic[] => l.pics.filter((p) => p.frame === BOLT);
/** The far end of a bolt laid: its anchor is its foot, and it stands `length` up from it before the turn. */
const reach = (p: Pic): { length: number; farX: number; farY: number } => {
  const f = FRAMES.get(p.frame)!;
  const length = p.sy * f.ay;
  return { length, farX: p.x + Math.sin(p.rot) * length, farY: p.y - Math.cos(p.rot) * length };
};

describe('the bounce in the register', () => {
  it('its look is the scene\'s word, and it is none of the field\'s small lights', () => {
    expect(STONE_BOUNCE_LOOK).toBe(RING_STONE_BOUNCE);
    expect(RING_LOOKS as readonly string[]).not.toContain(STONE_BOUNCE_LOOK);
  });
  it('installEffects names one line for it on the kind ring, in every form, for the shared pack, after the field\'s small lights; the count answers', () => {
    const lines: string[] = [];
    const n = installEffects({ paint: (pack, kind, look, form) => { lines.push([pack, kind, look, form].join('|')); }, frameInfo: none, ANY: '*' });
    expect(n).toBe(lines.length);
    const mine = `${PACK}|ring|${STONE_BOUNCE_LOOK}|*`;
    expect(lines.filter((l) => l === mine).length).toBe(1);
    expect(lines.indexOf(mine)).toBe(lines.indexOf(`${PACK}|ring|${RING_LOOKS[RING_LOOKS.length - 1]}|*`) + 1);
  });
  it('its light is the Thunder Bell\'s two kept pieces, of the pack every land shares: no new frame', () => {
    expect(bellPart.part).toBe(BELL_PART);
    expect(bellPart.pack).toBe(PACK);
    expect(bellPart.size.setting).toBe(BELL_PART_SETTING);
    expect([STONE_LIGHT_FRAMES.bolt, STONE_LIGHT_FRAMES.strike]).toEqual(bellPart.frames.map((f) => `${BELL_PART}/${f.name}`));
    for (const f of [BOLT, STRIKE]) expect(FRAMES.has(f)).toBe(true);
  });
  it('a ring whose pictures the pack does not hold lays nothing, and the painter made by hand is the line\'s', () => {
    expect(bounce(0, {}, {}, none).order).toEqual([]);
    const a = sink(BORN + 2), b = sink(BORN + 2);
    stoneBounce(book, R, BELL_R, () => 1)(ring({ size2: 1, angle: 0.7 }), a.sink);
    theLine()(ring({ size2: 1, angle: 0.7 }), b.sink);
    expect(a.laid).toEqual(b.laid);
    expect(a.laid.pics.length).toBeGreaterThan(0);
  });
});

describe('the flash of a bounce', () => {
  it('on its first tick is the bell\'s strike twice, paint under light, untinted, at the frame\'s own anchor, on the bounce\'s place at the height the stone flies at; no shape', () => {
    const l = bounce(0);
    expect(l.shapes).toBe(0);
    expect(l.order).toEqual([STRIKE, STRIKE]);
    const f = FRAMES.get(STRIKE)!;
    expect(l.pics.map((p) => p.add)).toEqual([false, true]);
    for (const p of l.pics) {
      expect(p.tint).toBe(0xffffff);
      expect(p.ax).toBe(f.ax);
      expect(p.ay).toBe(f.ay);
      expect(p.x).toBe(AT.x);
      expect(near(p.y, AT.y - LIFT)).toBe(true);
    }
    expect(near(l.pics[0]!.alpha, STONE_FLASH.body)).toBe(true);
    expect(near(l.pics[1]!.alpha, STONE_FLASH.glow)).toBe(true);
  });
  it('is laid to two thirds of the DRAWN stone (the lead, 3:02 AM MT): the strike\'s round, cut for the bell\'s radius of the data, stands at that share of the stone\'s hit radius of the data, whatever size the scene gives its ring', () => {
    expect(STONE_FLASH.ofStone).toBe(2 / 3);
    const k = (R * STONES.share * STONE_FLASH.ofStone) / BELL_R;
    const f = FRAMES.get(STRIKE)!;
    for (const size of [0.3, 1, 0]) {
      const p = bounce(0, { size }).pics[0]!;
      expect(near(p.sx, f.wL * k)).toBe(true);
      expect(near(p.sy, f.hL * k)).toBe(true);
    }
  });
  it('draws in and goes out over the pick\'s ticks by the rules\' ticks from the bounce\'s tick: smaller each tick, its light to nothing, its paint to the pick\'s floor; not laid from the last of them on, however long the scene lists the ring', () => {
    const first = bounce(0).pics;
    let last = first;
    for (let age = 1; age < STONE_FLASH.ticks; age++) {
      const now = bounce(age).pics;
      expect(now.length).toBe(2);
      const left = 1 - age / STONE_FLASH.ticks;
      expect(near(now[0]!.sx, first[0]!.sx * (1 - STONE_FLASH.drawsIn * (1 - left)))).toBe(true);
      expect(now[0]!.sx).toBeLessThan(last[0]!.sx);
      expect(now[1]!.sx).toBe(now[0]!.sx);
      expect(near(now[0]!.alpha, STONE_FLASH.body * (STONE_FLASH.bodyLast + (1 - STONE_FLASH.bodyLast) * left))).toBe(true);
      expect(near(now[1]!.alpha, STONE_FLASH.glow * left)).toBe(true);
      expect(now[1]!.alpha).toBeLessThan(last[1]!.alpha);
      last = now;
    }
    for (const age of [STONE_FLASH.ticks, STONE_FLASH.ticks + 1, STONE_FLASH.ticks + 30]) expect(bounce(age).order).toEqual([]);
    expect(bounce(-1).order).toEqual([]);
    expect(STONE_FLASH.drawsIn).toBeGreaterThan(0);
    expect(STONE_FLASH.drawsIn).toBeLessThan(1);
  });
  it('is the same picture for the same ring at the same tick, and two bounces of different ticks do not stand the same way up', () => {
    expect(bounce(2)).toEqual(bounce(2));
    const a = sink(BORN + 1), b = sink(BORN + 2);
    theLine()(ring({ stateSince: BORN }), a.sink);
    theLine()(ring({ stateSince: BORN + 1 }), b.sink);
    expect(a.laid.pics[0]!.rot).not.toBe(b.laid.pics[0]!.rot);
    expect(near(a.laid.pics[0]!.sx, b.laid.pics[0]!.sx)).toBe(true);
  });
  it('is never drawn larger than the frame the pack makes of the strike, at the closest start view in the sharpest window (the lead\'s bound of 2:37 AM MT)', () => {
    const p = bounce(0).pics[0]!;
    const f = FRAMES.get(STRIKE)!;
    expect(p.sx * PX_AT_CLOSEST).toBeLessThanOrEqual(f.wPx);
    expect(p.sy * PX_AT_CLOSEST).toBeLessThanOrEqual(f.hPx);
  });
  it('is dimmed by the player\'s Effect brightness, paint and light alike (BALANCE-weapons.md l.1209)', () => {
    const whole = bounce(1, {}, { brightnessPct: 100 }).pics, half = bounce(1, {}, { brightnessPct: 50 }).pics;
    expect(half.length).toBe(2);
    for (let i = 0; i < 2; i++) expect(near(half[i]!.alpha, whole[i]!.alpha * 0.5)).toBe(true);
  });
  it('under Flashing reduced is paint alone at or under the Steel death\'s cap; under Flashing off it is not laid (GAME-PLAN-settings.md l.36)', () => {
    expect(bounce(0, {}, { flashing: 'on' })).toEqual(bounce(0));
    const red = bounce(0, {}, { flashing: 'reduced' }).pics;
    expect(red.map((p) => p.add)).toEqual([false]);
    expect(red[0]!.alpha).toBeLessThanOrEqual(LOOK.reducedCap);
    expect(red[0]!.sx).toBe(bounce(0).pics[0]!.sx);
    for (let age = 0; age < STONE_FLASH.ticks; age++) expect(bounce(age, {}, { flashing: 'off' }).order).toEqual([]);
  });
  it('under Reduce Motion (the bit on the ring) does not draw in: it stands at its first size and goes out as it does without the bit', () => {
    const first = bounce(0).pics[0]!;
    for (let age = 0; age < STONE_FLASH.ticks; age++) {
      const still = bounce(age, { flags: REDUCE_MOTION }).pics, moving = bounce(age).pics;
      expect(still.length).toBe(2);
      for (const p of still) expect(p.sx).toBe(first.sx);
      expect(still.map((p) => p.alpha)).toEqual(moving.map((p) => p.alpha));
    }
  });
});

describe('a ring that tells no tick of its bounce', () => {
  // MEASURED Dec 6, 2026 on the dev page's stills over main d76bc4f5 (0 px of a flash): the scene's ring carries no `stateSince` (src/scenes/level/model.ts l.4709
  // to l.4726, effect(): none is written), though the contract words one (src/contracts/world.ts l.160). RED before the cure: nothing was laid.
  const untold = (t: number, over: Partial<WorldItem> = {}, word: Word = {}): Laid => { const s = sink(BORN + 3, word); theLine()(ring({ stateSince: undefined, t, ...over }), s.sink); return s.laid; };
  it('goes by the share of the ring\'s own life the scene tells (`t`): whole at 0 as on a told first tick, smaller and weaker as it grows, not laid at 1', () => {
    expect(untold(0).pics.map((p) => ({ ...p, rot: 0 }))).toEqual(bounce(0).pics.map((p) => ({ ...p, rot: 0 })));
    let last = untold(0).pics;
    for (const t of [0.2, 0.5, 0.9]) {
      const now = untold(t).pics;
      expect(now.length).toBe(2);
      expect(near(now[0]!.sx, untold(0).pics[0]!.sx * (1 - STONE_FLASH.drawsIn * t))).toBe(true);
      expect(near(now[1]!.alpha, STONE_FLASH.glow * (1 - t))).toBe(true);
      expect(now[0]!.sx).toBeLessThan(last[0]!.sx);
      last = now;
    }
    expect(untold(1).order).toEqual([]);
  });
  it('is the same picture for the same ring, stands by its place and not by a tick, and keeps the laws of Flashing, of Reduce Motion and of the tick of the new way', () => {
    expect(untold(0.3)).toEqual(untold(0.3));
    expect(untold(0.3, { x: AT.x + 1.37 }).pics[0]!.rot).not.toBe(untold(0.3).pics[0]!.rot);
    expect(untold(0.3, {}, { flashing: 'off' }).order).toEqual([]);
    expect(untold(0.3, {}, { flashing: 'reduced' }).pics.map((p) => p.add)).toEqual([false]);
    expect(untold(0.6, { flags: REDUCE_MOTION }).pics[0]!.sx).toBe(untold(0).pics[0]!.sx);
    expect(untold(0.3, { size2: 1, angle: 1 }).order).toEqual([STRIKE, STRIKE, BOLT]);
  });
});

describe('the tick of the new way', () => {
  it('is not laid where the scene tells no way (`size2` 0, as on main d76bc4f5), whatever `angle` says', () => {
    for (const angle of [0, 1, -2]) expect(bounce(0, { angle, size2: 0 }).order).toEqual([STRIKE, STRIKE]);
  });
  it('where the way is told is the bell\'s bolt once, paint and not light, in the pick\'s violet, laid over the flash from the corner along the new way for the pick\'s share of the stone\'s hit radius, thin', () => {
    for (const way of [0, 0.7, Math.PI / 2, -2.4, Math.PI]) {
      const l = bounce(0, { angle: way, size2: 1 });
      expect(l.order).toEqual([STRIKE, STRIKE, BOLT]);
      const p = l.pics[2]!;
      const f = FRAMES.get(BOLT)!;
      expect(p.add).toBe(false);
      expect(p.tint).toBe(STONE_FLASH.tickTint);
      expect(p.ax).toBe(f.ax);
      expect(p.ay).toBe(f.ay);
      const far = reach(p);
      const long = STONE_FLASH.tickOfHit * R;
      expect(near(far.length, long)).toBe(true);
      // one end on the corner, the other the pick's length along the way, both at the stone's height
      const ends = [[p.x, p.y], [far.farX, far.farY]].map(([x, y]) => Math.hypot(x! - AT.x, y! - (AT.y - LIFT))).sort((a, b) => a - b);
      expect(near(ends[0]!, 0, 1e-9)).toBe(true);
      expect(near(ends[1]!, long, 1e-9)).toBe(true);
      const tip = Math.hypot(p.x - AT.x, p.y - (AT.y - LIFT)) > long / 2 ? [p.x, p.y] : [far.farX, far.farY];
      expect(near(tip[0]!, AT.x + Math.cos(way) * long, 1e-9)).toBe(true);
      expect(near(tip[1]!, AT.y - LIFT + Math.sin(way) * long, 1e-9)).toBe(true);
      // thin: narrower than the bolt's own shape at that length
      expect(near(p.sx / p.sy, (f.wL / f.hL) * STONE_FLASH.tickThin)).toBe(true);
      expect(STONE_FLASH.tickThin).toBeLessThan(1);
    }
  });
  it('is not the trace\'s tint nor white, and is gone with the flash: strongest on the first tick, weaker each tick, not laid from the last on', () => {
    expect(STONE_FLASH.tickTint).not.toBe(0xffffff);
    expect(STONE_FLASH.tickTint).not.toBe(STONE_TRACE.tint);
    let last = Infinity;
    for (let age = 0; age < STONE_FLASH.ticks; age++) {
      const p = bounce(age, { angle: 1, size2: 1 }).pics[2]!;
      expect(near(p.alpha, STONE_FLASH.tickAlpha * Math.sqrt(1 - age / STONE_FLASH.ticks))).toBe(true);
      expect(p.alpha).toBeLessThan(last);
      last = p.alpha;
    }
    expect(bounce(STONE_FLASH.ticks, { angle: 1, size2: 1 }).order).toEqual([]);
  });
  it('is never drawn larger than the frame the pack makes of the bolt, at the closest start view in the sharpest window', () => {
    const p = bounce(0, { angle: 1, size2: 1 }).pics[2]!;
    const f = FRAMES.get(BOLT)!;
    expect(Math.abs(p.sx) * PX_AT_CLOSEST).toBeLessThanOrEqual(f.wPx);
    expect(p.sy * PX_AT_CLOSEST).toBeLessThanOrEqual(f.hPx);
  });
  it('stays as the bounce\'s sign under every word of Flashing: under off it alone is laid, paint at or under the Steel death\'s cap; Effect brightness dims it', () => {
    const on = bounce(0, { angle: 1, size2: 1 }).pics[2]!;
    expect(bounce(0, { angle: 1, size2: 1 }, { flashing: 'reduced' }).pics.map((p) => p.frame)).toEqual([STRIKE, BOLT]);
    const off = bounce(0, { angle: 1, size2: 1 }, { flashing: 'off' });
    expect(off.order).toEqual([BOLT]);
    expect(off.pics[0]!.add).toBe(false);
    expect(off.pics[0]!.alpha).toBeLessThanOrEqual(LOOK.reducedCap);
    expect({ ...off.pics[0]!, alpha: on.alpha }).toEqual(on);
    expect(near(bounce(0, { angle: 1, size2: 1 }, { brightnessPct: 50 }).pics[2]!.alpha, on.alpha * 0.5)).toBe(true);
  });
});

describe('the trace behind a stone in flight', () => {
  it('is not laid where the scene tells no way (`size2` 0: the stone\'s first tick, a tree before the scene\'s line): the shadow and the stone alone, as before', () => {
    for (const angle of [0, 1]) {
      const l = fly({ angle, size2: 0 });
      expect(bolts(l)).toEqual([]);
      expect(l.pics.length).toBe(1);
      expect(STONE_FRAMES).toContain(l.pics[0]!.frame);
      expect(l.shapes).toBe(STONES.shadowDiscs);
    }
  });
  it('where the way is told is the pick\'s count of lengths of the bell\'s bolt, each paint under light in the pick\'s tint toward violet, laid after the shadow and before the stone', () => {
    const l = fly();
    expect(STONE_TRACE.bits).toBe(STONE_TRACE.fall.length);
    expect(bolts(l).length).toBe(STONE_TRACE.bits * 2);
    expect(l.order.slice(0, STONES.shadowDiscs)).toEqual(new Array(STONES.shadowDiscs).fill('shape'));
    expect(l.order.slice(STONES.shadowDiscs, -1)).toEqual(new Array(STONE_TRACE.bits * 2).fill(BOLT));
    expect(STONE_FRAMES).toContain(l.order.at(-1));
    const f = FRAMES.get(BOLT)!;
    bolts(l).forEach((p, i) => {
      const j = Math.floor(i / 2);
      expect(p.add).toBe(i % 2 === 1);
      expect(p.tint).toBe(STONE_TRACE.tint);
      expect(p.ax).toBe(f.ax);
      expect(p.ay).toBe(f.ay);
      // the light at its share with Flashing on, the paint under it raised by what the light gave up, held at 1 (flare.ts, FLARE)
      const fall = STONE_TRACE.fall[j]!;
      expect(near(p.alpha, i % 2 ? STONE_TRACE.glow * fall * FLARE.share : raised(STONE_TRACE.body * fall, STONE_TRACE.glow * fall))).toBe(true);
    });
    expect(STONE_TRACE.tint).not.toBe(0xffffff);
    // the strength falls from the stone outward
    for (let j = 1; j < STONE_TRACE.bits; j++) expect(STONE_TRACE.fall[j]!).toBeLessThan(STONE_TRACE.fall[j - 1]!);
  });
  it('lies behind the stone against its way, at the stone\'s height: the first length from the pick\'s share of the drawn stone\'s radius, each the pick\'s share of the hit radius long, a gap between two, thin; Area scales all of it with the hit', () => {
    for (const mult of [1, settingNumber('area_mult_cap')]) for (const way of [0, 0.9, -2.2, Math.PI / 2]) {
      const size = R * mult;
      const l = fly({ angle: way, size });
      const f = FRAMES.get(BOLT)!;
      let d = size * STONES.share * STONE_TRACE.fromStone;
      for (let j = 0; j < STONE_TRACE.bits; j++) {
        const long = STONE_TRACE.bitOfHit * size;
        for (const p of bolts(l).slice(j * 2, j * 2 + 2)) {
          expect(near(p.x, AT.x - Math.cos(way) * d, 1e-9)).toBe(true);
          expect(near(p.y, AT.y - LIFT - Math.sin(way) * d, 1e-9)).toBe(true);
          const far = reach(p);
          expect(near(far.length, long)).toBe(true);
          expect(near(far.farX, AT.x - Math.cos(way) * (d + long), 1e-9)).toBe(true);
          expect(near(far.farY, AT.y - LIFT - Math.sin(way) * (d + long), 1e-9)).toBe(true);
          expect(near(p.sx / p.sy, (f.wL / f.hL) * STONE_TRACE.thin)).toBe(true);
        }
        d += long + STONE_TRACE.gapOfHit * size;
      }
    }
    expect(STONE_TRACE.gapOfHit).toBeGreaterThan(0);
  });
  // Each length GROWS IN from its near end (Dec 10, 2026; tests/world/effects/stone-reads.test.ts, NO LENGTH POPS IN WHOLE): this clause said "a length more as
  // each is flown" and counted a length from the tick it fitted whole; it now counts it from the tick the stone has flown past its near end.
  it('reaches no farther back than the stone has flown since the scene first listed it, by the step the scene tells: none on its first tick, a length more as the stone has flown past the near end of each', () => {
    expect(bolts(fly({}, 0))).toEqual([]);
    let d = R * STONES.share * STONE_TRACE.fromStone;
    for (let j = 0; j < STONE_TRACE.bits; j++) {
      const short = Math.floor(d / STEP), enough = Math.floor(d / STEP) + 1;
      expect(bolts(fly({}, short)).length, `length ${j + 1}, not yet`).toBe(j * 2);
      expect(bolts(fly({}, enough)).length, `length ${j + 1}, begun`).toBe((j + 1) * 2);
      // and no bolt's far end lies farther behind the stone than it has flown (the bolt's length is its drawn height times its anchor's share)
      for (const ticks of [short, enough]) for (const p of bolts(fly({}, ticks))) expect(stone().x - p.x + p.sy * FRAMES.get(BOLT)!.ay).toBeLessThanOrEqual(ticks * STEP + 1e-9);
      d += (STONE_TRACE.bitOfHit + STONE_TRACE.gapOfHit) * R;
    }
    // a faster stone (Fletching, a later rank) has it sooner, by the step told and no speed typed here
    const foot = R * STONES.share * STONE_TRACE.fromStone;
    expect(bolts(fly({ size2: STEP * 2 }, Math.floor(foot / (STEP * 2)) + 1)).length).toBe(2);
    expect(Math.floor(foot / (STEP * 2)) + 1).toBeLessThanOrEqual(Math.floor(foot / STEP) + 1);
  });
  it('is never drawn larger than the frame the pack makes of the bolt, at the closest start view in the sharpest window, with Area at its cap', () => {
    const f = FRAMES.get(BOLT)!;
    for (const p of bolts(fly({ size: R * settingNumber('area_mult_cap') }))) {
      expect(Math.abs(p.sx) * PX_AT_CLOSEST).toBeLessThanOrEqual(f.wPx);
      expect(p.sy * PX_AT_CLOSEST).toBeLessThanOrEqual(f.hPx);
    }
  });
  it('goes out with a stone the rules have let go, and is dimmed by the player\'s Effect brightness; the stone and its shadow are not', () => {
    const whole = fly();
    const endAt = BORN + 60;
    const gone = fly({ endAt, keptUntil: endAt + 3 }, 62);
    const left = gone.pics.at(-1)!.alpha;
    expect(left).toBeGreaterThan(0);
    expect(left).toBeLessThan(1);
    // the light goes out and dims by the share; so does the paint alone (the light not laid); the paint under a light is raised from that paint, held at 1 (flare.ts, FLARE)
    const ALONE: Word = { flashing: 'reduced' };
    const wholeAlone = bolts(fly({}, 60, ALONE)), goneAlone = bolts(fly({ endAt, keptUntil: endAt + 3 }, 62, ALONE));
    expect(wholeAlone.length).toBe(STONE_TRACE.bits);
    bolts(gone).forEach((p, i) => { if (p.add) expect(near(p.alpha, bolts(whole)[i]!.alpha * left)).toBe(true); });
    goneAlone.forEach((p, i) => expect(near(p.alpha, wholeAlone[i]!.alpha * left)).toBe(true));
    expectPaintStays(bolts(gone), goneAlone, 'let go', 6);
    const half = fly({}, 60, { brightnessPct: 50 });
    const halfAlone = bolts(fly({}, 60, { ...ALONE, brightnessPct: 50 }));
    bolts(half).forEach((p, i) => { if (p.add) expect(near(p.alpha, bolts(whole)[i]!.alpha * 0.5)).toBe(true); });
    halfAlone.forEach((p, i) => expect(near(p.alpha, wholeAlone[i]!.alpha * 0.5)).toBe(true));
    expectPaintStays(bolts(half), halfAlone, 'half', 6);
    expect(half.pics.at(-1)).toEqual(whole.pics.at(-1));
  });
  it('under Flashing reduced and under off adds no light: the paint of each length alone, as strong as with it on (restated Dec 6, 2026: the lead\'s rulings of 6:44 and 7:09 PM MT, every knight weapon\'s added light is dropped under reduced as under off)', () => {
    expect(fly({}, 60, { flashing: 'on' })).toEqual(fly());
    for (const word of ['reduced', 'off']) {
      const laid = bolts(fly({}, 60, { flashing: word }));
      expect(laid.length, word).toBe(STONE_TRACE.bits);
      expect(laid.every((p) => !p.add), word).toBe(true);
      // as strong as its own strength: with `on` the paint under its light is raised from it by what the light gave up, held at 1 (flare.ts, FLARE)
      expectPaintStays(bolts(fly()), laid, word, 6);
    }
  });
  it('a stone whose pictures the pack holds and the bell\'s it does not is the stone and its shadow, with no trace', () => {
    const onlyStone: FrameBook = (name) => (name.startsWith(`${STONE_PART}/`) ? book(name) : null);
    const l = fly({}, 60, {}, onlyStone);
    expect(bolts(l)).toEqual([]);
    expect(l.pics.length).toBe(1);
    expect(l.shapes).toBe(STONES.shadowDiscs);
  });
});
