// O961: the Unbroken Charge has a look. Its line of the weapons' register, what it lays for the rules' two
// shapes (the thrust's capsule, the wave's circle) and that a wind-up lays nothing (the lead's rulings of
// Dec 5, 2026, 2:05 AM MT on the look's sheet: thrown with the warm ring, the wind-ups paint nothing, listed,
// the thrust untinted).
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { fusions, proseNumber, settingNumber } from '../../../src/data/index';
import { effects, weaponLines } from '../../../src/world/effects/index';
import { CHARGE, CHARGE_WORDS, chargePainter } from '../../../src/world/effects/dev/unbroken';
import { WINGS } from '../../../src/world/effects/mutations';
import { BULWARK_PART, BULWARK_PART_SETTING, bulwarkWave } from '../../../src/world/effects/open';
import { LANCE, LANCE_PART_SETTING, lanceThrust } from '../../../src/world/effects/starters';
import type { FrameBook } from '../../../src/world/effects/steel';
import { CHARGE_ARMED, CHARGE_BLOCK, CHARGE_LOOK, CHARGE_SHIELD, CHARGE_WAVE, blockStands, unbrokenWave } from '../../../src/world/effects/unbroken';
import { CHARGE_ARMED as SCENE_ARMED, CHARGE_BLOCK as SCENE_BLOCK, CHARGE_LOOK as SCENE_LOOK, CHARGE_SHIELD_SHAPE } from '../../../src/scenes/level/kinds';
import { FLARE } from '../../../src/world/effects/flare';
import { PULSE_PART } from '../../../src/world/effects/mutations';
import { pulseRadiusL } from '../../../src/world/effects/index';
import { edgeAndShadow } from '../../../src/world/bodies/plan';
import { AFTER, DIM_IN_MARK, TELL } from '../../../src/world/effects/weapons';
import { raised, wholeLight } from './flare-pairs';

// The time limit of this file's tests is a named number of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own).
const OWN_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: OWN_LIMIT_MS });

type Laid = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number; add: boolean };
function sink(now: number): { laid: Laid[]; sink: WorldSink } {
  const laid: Laid[] = [];
  return {
    laid,
    sink: {
      now,
      add: () => { throw new Error('an effect lays no stand-in shape'); },
      picture: (frame, x, y, sx, sy, rot, tint, alpha, _ax, _ay, add) => { laid.push({ frame, x, y, sx, sy, rot, tint, alpha, add: add === true }); },
    },
  };
}
const every: FrameBook = () => ({ wL: 2, hL: 2, ax: 0.5, ay: 0.5 });
const item = (over: Partial<WorldItem>): WorldItem => ({ kind: 'shape', id: 1, x: 5, y: 6, x2: 5, y2: 6, size: 1, size2: 0, angle: 0, arc: 0, facing: 1, look: CHARGE_LOOK, form: 'base', t: 0, value: 0, flags: 0, state: 'live', stateSince: 100, until: 107, ...over } as WorldItem);
const line = (book: FrameBook = every) => {
  const l = weaponLines(book).find((x) => x.look === CHARGE_LOOK);
  if (!l) throw new Error('no line for the Unbroken Charge');
  return l.painter;
};
const lay = (it: Partial<WorldItem>, now = 103): Laid[] => { const s = sink(now); line()(item(it), s.sink); return s.laid; };
const WAVE = `${BULWARK_PART}/wave`;
const R = 4.3;
const SHARES = [0, 0.1, 0.25, 0.5, 0.75, 0.9, 1];

describe('the Unbroken Charge in the weapons\' register (O961)', () => {
  it('has one line, named by the fusion\'s id of the data, and its look is listed: held down inside a danger mark', () => {
    expect(Object.keys(fusions)).toContain(CHARGE_LOOK);
    expect(weaponLines(every).filter((l) => l.look === CHARGE_LOOK).length).toBe(1);
    expect(DIM_IN_MARK).toContain(CHARGE_LOOK);
    expect(line().dimInMark).toBe(true);
  });

  it('a wind-up lays nothing, whatever its shape', () => {
    for (const shape of ['capsule', 'circle', 'sector']) for (const t of SHARES) expect(lay({ shape, state: TELL, t, x2: 9, size: R })).toEqual([]);
  });

  it('a shape the rules do not lay for it lays nothing', () => {
    for (const shape of ['sector', 'ring', 'box']) expect(lay({ shape, size: R, arc: 1 })).toEqual([]);
  });

  it('the thrust is the Lance\'s own thrust on the rules\' capsule, untinted', () => {
    const lance = lanceThrust(every, effects, settingNumber(LANCE_PART_SETTING));
    let seen = 0;
    for (const t of SHARES) {
      const it = { shape: 'capsule', x2: 11, y2: 6, size: 0.4, t };
      const want = sink(103);
      lance(item({ ...it, t: Math.max(t, LANCE.outBy) }), want.sink);
      const got = lay(it);
      expect(got).toEqual(want.laid);
      expect(got.find(p => p.frame === 'fx-lance/thrust-tip')!.x).toBeCloseTo(it.x2 + it.size, 12);
      seen += want.laid.length;
    }
    expect(seen).toBeGreaterThan(0);
  });

  it('the outer wave stands at full damaging radius from the first live tick', () => {
    const bulwark = bulwarkWave(every, effects, settingNumber(BULWARK_PART_SETTING));
    for (const t of SHARES) {
      const want = sink(103);
      bulwark(item({ shape: 'circle', size: R, t }), want.sink);
      const got = lay({ shape: 'circle', size: R, t });
      const cold = got.filter((p) => p.tint !== WINGS.tint);
      expect(cold, `t ${t}`).toEqual(want.laid);
      expect(cold.length).toBeGreaterThan(0);
    }
    // at the end of the span the ring stands on the circle the rules hit in
    const last = sink(103), whole = sink(103);
    bulwark(item({ shape: 'circle', size: R, t: 1 }), whole.sink);
    line()(item({ shape: 'circle', size: R, t: 1 }), last.sink);
    expect(last.laid.filter((p) => p.tint !== WINGS.tint)).toEqual(whole.laid);
  });

  it('the warm ring is the same piece inside the front: once as paint, once as light, in the wings\' gold', () => {
    const painted = settingNumber(BULWARK_PART_SETTING), from = proseNumber('w_bulwark_wave_from_L');
    expect(from).toBeGreaterThan(0);
    expect(from).toBeLessThan(R);
    for (const t of SHARES) {
      const warm = lay({ shape: 'circle', size: R, t }).filter((p) => p.tint === WINGS.tint);
      expect(warm.length, `t ${t}`).toBe(2);
      expect(warm.map((p) => p.add)).toEqual([false, true]);
      const front = from + (R - from) * t;
      for (const p of warm) {
        expect(p.frame).toBe(WAVE);
        expect([p.x, p.y]).toEqual([5, 6]);
        expect(p.sx).toBeCloseTo((2 * front * CHARGE_WAVE.warmAt) / painted, 12);
        expect(p.sy).toBeCloseTo(p.sx, 12);
      }
      // the light at its share with Flashing on, the paint raised by what the light gave up (flare.ts, FLARE)
      const whole = wholeLight(warm[1]!.alpha);
      expect(warm[0]!.alpha).toBeCloseTo(raised((whole / CHARGE_WAVE.warmGlow) * CHARGE_WAVE.warmBody, whole), 12);
    }
    expect(CHARGE_WAVE.warmAt).toBeGreaterThan(0);
    expect(CHARGE_WAVE.warmAt).toBeLessThan(1);
  });

  it('once the list let the circle go the ring stands whole and goes out with the shape\'s light, then lays nothing', () => {
    const life = 107 - 100 + 1, span = Math.max(1, life * AFTER.share);
    const live = lay({ shape: 'circle', size: R, t: 1 }, 107);
    const first = lay({ shape: 'circle', size: R, t: 1, endAt: 107 }, 107);
    expect(first).toEqual(live);
    let before = Infinity, some = 0;
    for (let now = 107; now <= 107 + Math.ceil(span) + 1; now++) {
      const got = lay({ shape: 'circle', size: R, t: 1, endAt: 107 }, now);
      const sum = got.reduce((a, p) => a + p.alpha, 0);
      expect(sum, `now ${now}`).toBeLessThanOrEqual(before);
      for (const p of got) expect(Math.abs(p.sx)).toBeGreaterThan(0);
      before = sum; some += got.length;
    }
    expect(some).toBeGreaterThan(0);
    expect(lay({ shape: 'circle', size: R, t: 1, endAt: 107 }, 107 + Math.ceil(span) + 1)).toEqual([]);
    // the front does not run back: with the list's end the size is the circle's own
    const gone = lay({ shape: 'circle', size: R, t: 0.2, endAt: 107 }, 107).filter((p) => p.tint === WINGS.tint);
    expect(gone[0]!.sx).toBeCloseTo((2 * R * CHARGE_WAVE.warmAt) / settingNumber(BULWARK_PART_SETTING), 12);
  });

  it('the player\'s brightness dims the ring and the warm ring alike', () => {
    const half = sink(103), full = sink(103);
    const p = unbrokenWave(every, () => ({ blood: true, brightness: 0.5 }), settingNumber(BULWARK_PART_SETTING), proseNumber('w_bulwark_wave_from_L'));
    const q = unbrokenWave(every, () => ({ blood: true, brightness: 1 }), settingNumber(BULWARK_PART_SETTING), proseNumber('w_bulwark_wave_from_L'));
    p(item({ shape: 'circle', size: R, t: 0.5 }), half.sink);
    q(item({ shape: 'circle', size: R, t: 0.5 }), full.sink);
    expect(half.laid.length).toBe(full.laid.length);
    for (const [i, h] of half.laid.entries()) if (h.tint === WINGS.tint || h.add) expect(h.alpha).toBeCloseTo(full.laid[i]!.alpha * 0.5, 12);
  });

  it('is what the look\'s sheet showed: the sheet\'s painter at the ruled words lays the same pictures', () => {
    expect(CHARGE_WORDS).toEqual({ wave: 'impact', warm: true, block: -1, dim: true });
    expect({ warmAt: CHARGE.warmAt, warmBody: CHARGE.warmBody, warmGlow: CHARGE.warmGlow }).toEqual({ ...CHARGE_WAVE });
    const sheet = chargePainter(every, effects, () => CHARGE_WORDS, settingNumber('rider_body_radius_L'), pulseRadiusL());
    for (const t of SHARES) for (const it of [
      { shape: 'capsule', x2: 11, y2: 6, size: 0.4, t },
      { shape: 'circle', size: R, t, x2: 5.2, y2: 6.1 },
      { shape: 'circle', size: R, t, endAt: 107 }, { shape: 'circle', size: R, t, state: TELL },
      { shape: 'sector', state: CHARGE_ARMED, t }, { shape: 'sector', state: CHARGE_BLOCK, t },
    ]) {
      const want = sink(108);
      sheet(item(it), want.sink);
      expect(lay(it, 108), JSON.stringify(it)).toEqual(want.laid);
    }
  });

  it('over a book with no frame it lays nothing and throws nothing', () => {
    const none: FrameBook = () => null;
    const s = sink(103);
    for (const shape of ['capsule', 'circle']) line(none)(item({ shape, size: R, x2: 9 }), { ...s.sink, picture: () => { throw new Error('laid a picture without a frame'); } });
  });
});

// THE SHIELD'S FLASH ON A BLOCK (the keeper's row O2951, Dec 12, 2026): the scene's item of the state `block`
// (src/scenes/level/kinds.ts, CHARGE_BLOCK; tests/scenes/level/charge-seams.test.ts holds the scene's side) is laid as the
// sheet's crescent over its dark edge (the sheet's U4 and U7), leaving evenly; the couched lane and a shield the rules do
// not say ready lay nothing. No number of the game is typed: the shares are the painter's, read by name.
describe('the Unbroken Charge\'s shield: the flash on a block (O2951)', () => {
  const CRESCENT = `${PULSE_PART}/crescent-1`;
  const BODY = settingNumber('rider_body_radius_L');
  /** The shares the scene says over a flash of this many ticks, 0 on the block's tick: the test's own count, no number of the game. */
  const LIFE = 9;
  const SAID = Array.from({ length: LIFE }, (_, i) => i / LIFE);
  type Word = 'on' | 'reduced' | 'off' | undefined;
  const flash = (over: Partial<WorldItem>, word?: Word, book: FrameBook = every): Laid[] => {
    const s = sink(103);
    line(book)(item({ shape: CHARGE_SHIELD_SHAPE, state: CHARGE_BLOCK, angle: 0, ...over }), word === undefined ? s.sink : { ...s.sink, flashing: word });
    return s.laid;
  };
  const paintOf = (l: Laid[]): Laid | undefined => l.find((c) => !c.add && c.tint === 0xffffff);
  const lightOf = (l: Laid[]): Laid | undefined => l.find((c) => c.add);
  const edgeOf = (l: Laid[]): Laid[] => l.filter((c) => !c.add && c.tint !== 0xffffff);

  it('reads the scene\'s own words: the fusion\'s look, the states `armed` and `block`', () => {
    expect({ CHARGE_LOOK, CHARGE_ARMED, CHARGE_BLOCK }).toEqual({ CHARGE_LOOK: SCENE_LOOK, CHARGE_ARMED: SCENE_ARMED, CHARGE_BLOCK: SCENE_BLOCK });
  });

  it('its shares are the sheet\'s (dev/unbroken.ts, U3, U4 and U7)', () => {
    expect({ ...CHARGE_SHIELD }).toEqual({
      at: CHARGE.shieldAt, lift: CHARGE.shieldLift, rest: CHARGE.shieldRest, blockOut: CHARGE.blockOut, blockGlow: CHARGE.blockGlow,
      edgeCopies: CHARGE.edgeCopies, edgeOut: CHARGE.edgeOut, edgeAlpha: CHARGE.edgeAlpha, crescentAt: CHARGE.crescentAt,
    });
  });

  it('on the block\'s tick: the dark edge first, the crescent\'s paint over it at its whole strength, its light added last; one frame, the steel line\'s crescent', () => {
    const l = flash({ t: 0 });
    expect(l.length).toBe(CHARGE_SHIELD.edgeCopies + 2);
    expect(new Set(l.map((c) => c.frame))).toEqual(new Set([CRESCENT]));
    expect(l.slice(0, CHARGE_SHIELD.edgeCopies).every((c) => !c.add && c.tint === edgeAndShadow().darkRgb)).toBe(true);
    expect(l[CHARGE_SHIELD.edgeCopies]).toMatchObject({ add: false, tint: 0xffffff, alpha: 1 });
    expect(l[CHARGE_SHIELD.edgeCopies + 1]).toMatchObject({ add: true, tint: 0xffffff });
    expect(l[CHARGE_SHIELD.edgeCopies + 1]!.alpha).toBeCloseTo(CHARGE_SHIELD.blockGlow * FLARE.share, 12);
  });

  it('stands before the knight on his facing, lifted to his chest, its farthest paint the shield\'s share of his body from his middle', () => {
    for (const angle of [0, 1.1, -2.4]) {
      const p = paintOf(flash({ t: 0, angle }))!;
      expect([p.x, p.y]).toEqual([5, 6 - BODY * CHARGE_SHIELD.lift]);
      expect(p.rot).toBeCloseTo(angle - CHARGE_SHIELD.crescentAt * Math.PI * 2, 12);
      // the book's frame is 2 L wide: the piece was laid for the pulse's radius
      expect(p.sx).toBeCloseTo((2 * BODY * CHARGE_SHIELD.at) / pulseRadiusL(), 12);
    }
  });

  it('is thrown out by the flash\'s middle and is back where it began by its end; the edge goes with it', () => {
    const at = (t: number): number => paintOf(flash({ t }))!.sx;
    expect(at(0.5)).toBeCloseTo(at(0) * (1 + CHARGE_SHIELD.blockOut), 12);
    expect(at(0.25)).toBeGreaterThan(at(0));
    expect(at(0.25)).toBeCloseTo(at(0.75), 12);
    for (const t of SAID) for (const e of edgeOf(flash({ t }))) expect(e.sx).toBeCloseTo(at(t), 12);
  });

  it('the dark edge leaves with the crescent: where all its copies lie one over another they are together never darker than the crescent\'s own share (seen on the strip of Dec 12, 2026: a grey shape stood where the pale one had gone)', () => {
    for (const word of ['on', 'reduced', 'off'] as const) {
      for (const t of SAID) {
        const l = flash({ t }, word), paint = paintOf(l)!.alpha;
        const through = edgeOf(l).reduce((left, c) => left * (1 - c.alpha), 1);
        expect(1 - through).toBeLessThanOrEqual(paint + 1e-9);
      }
      // on the block's tick the edge is whole, as the waiting crescent's is on the sheet
      expect(edgeOf(flash({ t: 0 }, word)).every((c) => c.alpha === CHARGE_SHIELD.edgeAlpha)).toBe(true);
    }
  });

  it('the dark edge is the bodies\' own, pushed out evenly round a turn', () => {
    const e = edgeAndShadow(), push = (e.darkInsideL + e.darkOutsideL) * CHARGE_SHIELD.edgeOut;
    const l = flash({ t: 0 }), p = paintOf(l)!;
    edgeOf(l).forEach((c) => expect(Math.hypot(c.x - p.x, c.y - p.y)).toBeCloseTo(push, 12));
    expect(new Set(edgeOf(l).map((c) => `${(c.x - p.x).toFixed(9)},${(c.y - p.y).toFixed(9)}`)).size).toBe(CHARGE_SHIELD.edgeCopies);
  });

  it('leaves in even steps, one for every share the scene says, under every word of Flashing: the paint, the light and the edge (its copies taken together, one over another) alike, and nothing at the end', () => {
    const paintAt = (l: Laid[]): number => paintOf(l)?.alpha ?? 0, lightAt = (l: Laid[]): number => lightOf(l)?.alpha ?? 0;
    const edgeTogether = (l: Laid[]): number => 1 - edgeOf(l).reduce((left, c) => left * (1 - c.alpha), 1);
    for (const word of [undefined, 'on', 'reduced', 'off'] as const) {
      for (const pick of [paintAt, lightAt, edgeTogether]) {
        const at = (t: number): number => pick(flash({ t }, word));
        const whole = at(0);
        if (pick === lightAt && (word === 'reduced' || word === 'off')) { expect(whole, `${word}: the light is not laid`).toBe(0); continue; }
        expect(whole, String(word)).toBeGreaterThan(0);
        SAID.forEach((t, i) => { if (i > 0) expect(at(SAID[i - 1]!) - at(t), `${word}, the step to the share ${t}`).toBeCloseTo(whole / LIFE, 12); });
        expect(at(SAID[LIFE - 1]!)).toBeCloseTo(whole / LIFE, 12);
      }
      expect(flash({ t: 1 }, word)).toEqual([]);
      expect(blockStands(1)).toBe(0);
    }
  });

  it('under `reduced` and `off` the light is not laid and the paint stays; with `on` and with no word the light is laid at its share and the paint is held at 1', () => {
    for (const t of SAID) {
      const on = flash({ t }, 'on');
      expect(flash({ t })).toEqual(on);
      for (const word of ['reduced', 'off'] as const) {
        const alone = flash({ t }, word);
        expect(alone.some((c) => c.add)).toBe(false);
        expect(alone).toEqual(on.filter((c) => !c.add));
      }
      const light = lightOf(on)!, paint = paintOf(on)!;
      expect(on.indexOf(light)).toBe(on.indexOf(paint) + 1);
      expect([light.frame, light.x, light.y, light.sx, light.sy, light.rot]).toEqual([paint.frame, paint.x, paint.y, paint.sx, paint.sy, paint.rot]);
      expect(light.alpha).toBeCloseTo(blockStands(t) * CHARGE_SHIELD.blockGlow * FLARE.share, 12);
      expect(paint.alpha).toBeCloseTo(blockStands(t), 12);
    }
  });

  it('only the armed shield sector paints a steady crescent, never the waiting lane or a wind-up', () => {
    for (const t of SHARES) {
      expect(lay({ shape: 'capsule', state: CHARGE_ARMED, t, x2: 11, y2: 6, size: 0.4 })).toEqual([]);
      const ready = lay({ shape: CHARGE_SHIELD_SHAPE, state: CHARGE_ARMED, t });
      expect(paintOf(ready)!.alpha).toBeCloseTo(CHARGE.shieldRest, 12);
      expect(lightOf(ready)).toBeUndefined();
      expect(ready).toEqual(lay({ shape: CHARGE_SHIELD_SHAPE, state: CHARGE_ARMED, t: 0 }));
      expect(lay({ shape: CHARGE_SHIELD_SHAPE, state: 'live', t })).toEqual([]);
      expect(lay({ shape: CHARGE_SHIELD_SHAPE, state: TELL, t })).toEqual([]);
    }
  });

  it('over a book with no crescent it lays nothing and throws nothing', () => {
    expect(flash({ t: 0 }, undefined, () => null)).toEqual([]);
  });
});
