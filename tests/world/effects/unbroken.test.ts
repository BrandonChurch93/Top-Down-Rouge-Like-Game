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
import { LANCE_PART_SETTING, lanceThrust } from '../../../src/world/effects/starters';
import type { FrameBook } from '../../../src/world/effects/steel';
import { CHARGE_LOOK, CHARGE_WAVE, unbrokenWave } from '../../../src/world/effects/unbroken';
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
      lance(item(it), want.sink);
      expect(lay(it)).toEqual(want.laid);
      seen += want.laid.length;
    }
    expect(seen).toBeGreaterThan(0);
  });

  it('the wave\'s front runs from the Bulwark\'s own start to the rules\' circle over the listed life, evenly', () => {
    const from = proseNumber('w_bulwark_wave_from_L');
    expect(from).toBeGreaterThan(0);
    expect(from).toBeLessThan(R);
    const bulwark = bulwarkWave(every, effects, settingNumber(BULWARK_PART_SETTING));
    for (const t of SHARES) {
      const front = from + (R - from) * t;
      const want = sink(103);
      bulwark(item({ shape: 'circle', size: front, t }), want.sink);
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
    expect(CHARGE_WORDS).toEqual({ wave: 'thrown', warm: true, block: -1, dim: true });
    expect({ warmAt: CHARGE.warmAt, warmBody: CHARGE.warmBody, warmGlow: CHARGE.warmGlow }).toEqual({ ...CHARGE_WAVE });
    const sheet = chargePainter(every, effects, () => CHARGE_WORDS, settingNumber('rider_body_radius_L'), 1);
    for (const t of SHARES) for (const it of [{ shape: 'capsule', x2: 11, y2: 6, size: 0.4, t }, { shape: 'circle', size: R, t }, { shape: 'circle', size: R, t, endAt: 107 }, { shape: 'circle', size: R, t, state: TELL }]) {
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
