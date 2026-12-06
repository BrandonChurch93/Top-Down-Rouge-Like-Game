// THE PYRE NOVA'S RING OF FLAME (game-plan/BALANCE-weapons.md l.422 to l.465, l.130; the catalogue's l.21: "An
// expanding ring of orange fire."; the lead's order of Dec 6, 2026, 12:30 AM MT: on a sheet first, then built
// red first). What the painter lays for the rules' ring: the fire trail's band in chords on the middle of the
// band that hits, never squeezed past its pick, never thinner than the band that hits, the Fireball's embers at
// the birth alone, and nothing by a clock of the wall or by dice.
import { describe, expect, it, vi } from 'vitest';
import embersRing from '../../../assets-src/fx-pyre/embers-ring.json';
import trailPieces from '../../../assets-src/fx-trail/pieces/index.json';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { settingNumber, settingNumbers, weapons } from '../../../src/data/index';
import { bandAt } from '../../../src/sim/weapons/pyre_nova';
import { trailBandL, weaponLines } from '../../../src/world/effects/index';
import { TRAIL_PART } from '../../../src/world/effects/mutations';
import { FIREBALL_PART, FIREBALL_PART_SETTING } from '../../../src/world/effects/open';
import { PYRE, PYRE_LOOK, pyreRing } from '../../../src/world/effects/pyre';
import type { FrameBook } from '../../../src/world/effects/steel';
import { AFTER, DIM_IN_MARK } from '../../../src/world/effects/weapons';

// The time limit of this file's tests is a named number of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own).
const OWN_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: OWN_LIMIT_MS });

type Laid = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number; ax: number | undefined; ay: number | undefined; add: boolean };
function sink(now: number, over: Partial<WorldSink> = {}): { laid: Laid[]; sink: WorldSink } {
  const laid: Laid[] = [];
  return {
    laid,
    sink: {
      now,
      add: () => { throw new Error('an effect lays no stand-in shape'); },
      picture: (frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add) => { laid.push({ frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add: add === true }); },
      ...over,
    },
  };
}
const BAND = `${TRAIL_PART}/trail`;
const EMBERS = `${FIREBALL_PART}/embers`;
// The frames as the pack keeps them: the trail's band a frame of the piece's own shape with its spine on the anchor, the embers a square round theirs.
const TRAIL_FRAME = { wL: (trailPieces.frame[0]! / trailPieces.bandPx) * trailBandL(), hL: (trailPieces.frame[1]! / trailPieces.bandPx) * trailBandL(), ax: 0.5, ay: 0.5 };
const book: FrameBook = (name) => (name === BAND ? TRAIL_FRAME : name === EMBERS ? { wL: 6, hL: 6, ax: 0.5, ay: 0.5 } : null);
const AT = { x: 5, y: 6 };
const item = (over: Partial<WorldItem>): WorldItem => ({ kind: 'shape', id: 1, x: AT.x, y: AT.y, x2: AT.x, y2: AT.y, size: 1, size2: 0, angle: 0, arc: 0, facing: 1, look: PYRE_LOOK, form: 'base', t: 0, value: 0, shape: 'ring', ...over } as WorldItem);
const line = (b: FrameBook = book) => {
  const l = weaponLines(b).find((x) => x.look === PYRE_LOOK);
  if (!l) throw new Error('no line for the Pyre Nova');
  return l.painter;
};
const lay = (it: Partial<WorldItem>, now = 500, b: FrameBook = book): Laid[] => { const s = sink(now); line(b)(item(it), s.sink); return s.laid; };

const SPAN = Math.round(settingNumber('w_pyre_hit_s') * settingNumber('sim_step_hz'));
const BAND_L = settingNumber('w_pyre_ring_band_L');
/** Every last radius a ring can have: the rows of the data, the evolved row, and the weapon's cap. */
const LASTS = [...new Set([...settingNumbers('w_pyre_radius_L'), settingNumber('w_pyre_radius_L_evolved'), settingNumber('w_pyre_radius_cap_L')])];
/** The ring of the rules on step `into` of its growth, as the scene hands it: outer and inner radius, the share of the growth, its life. */
function ringAt(last: number, into: number, from = 400): Partial<WorldItem> {
  const { inner, outer } = bandAt(last, into, SPAN);
  return { size: outer, size2: inner, t: SPAN > 1 ? into / (SPAN - 1) : 1, stateSince: from, until: from + SPAN - 1 };
}
const steps = (): number[] => Array.from({ length: SPAN }, (_, i) => i);
const chords = (laid: Laid[]): Laid[] => laid.filter((l) => l.frame === BAND);
const embers = (laid: Laid[]): Laid[] => laid.filter((l) => l.frame === EMBERS);
/** The piece's own length, at the width the painter lays it for the rule's band. */
const OWN_LENGTH = TRAIL_FRAME.wL * (BAND_L / trailBandL());

describe('the Pyre Nova in the weapons\' register', () => {
  it('has one line, named by the weapon\'s id of the data, and the plan lists it as held down inside a danger mark (BALANCE-weapons.md l.1208)', () => {
    expect(Object.keys(weapons)).toContain(PYRE_LOOK);
    expect(weaponLines(book).filter((l) => l.look === PYRE_LOOK).length).toBe(1);
    expect(DIM_IN_MARK).toContain(PYRE_LOOK);
    expect(line().dimInMark).toBe(true);
  });

  it('a shape the rules do not lay for it lays nothing, nor a ring without a band, nor a ring whose pictures the pack does not hold', () => {
    for (const shape of ['circle', 'sector', 'capsule', 'box']) expect(lay({ ...ringAt(LASTS[0]!, 10), shape })).toEqual([]);
    expect(lay({ size: 2, size2: 2, t: 0.5 })).toEqual([]);
    expect(lay({ size: 2, size2: 3, t: 0.5 })).toEqual([]);
    expect(lay(ringAt(LASTS[0]!, 10), 500, () => null)).toEqual([]);
  });
});

describe('the ring of flame on the rule\'s band', () => {
  it('lays something on every step of every ring the data can make, each picture once as paint and once as light', () => {
    for (const last of LASTS) for (const into of steps()) {
      const laid = lay(ringAt(last, into));
      expect(laid.length, `${last} L, step ${into}`).toBeGreaterThan(0);
      expect(laid.filter((l) => l.add).length).toBe(laid.filter((l) => !l.add).length);
      for (const l of laid) { expect(l.alpha).toBeGreaterThan(0); expect(l.alpha).toBeLessThanOrEqual(1); }
    }
  });

  it('every chord\'s spine lies on the middle of the band that hits, round the knight, square to its spoke', () => {
    let seen = 0;
    for (const last of LASTS) for (const into of steps()) {
      const it = ringAt(last, into);
      const mid = (it.size! + it.size2!) / 2;
      for (const c of chords(lay(it))) {
        const dx = c.x - AT.x, dy = c.y - AT.y;
        expect(Math.hypot(dx, dy)).toBeCloseTo(mid, 9);
        // the picture's length runs along the ring: its turn is the spoke's angle and a quarter turn
        expect(Math.cos(c.rot - Math.atan2(dy, dx) - Math.PI / 2)).toBeCloseTo(1, 9);
        expect(c.ax).toBe(TRAIL_FRAME.ax);
        expect(c.ay).toBe(TRAIL_FRAME.ay);
        seen++;
      }
    }
    expect(seen).toBeGreaterThan(0);
  });

  it('the chords of one count go once round, evenly, an even number of them, every second end for end', () => {
    for (const last of LASTS) for (const into of steps()) {
      const paint = chords(lay(ringAt(last, into))).filter((c) => !c.add);
      // a step may lay two counts at once while one takes over from the other: the chords of one count are of one length
      const groups = new Map<number, Laid[]>();
      for (const c of paint) { const n = paint.filter((o) => Math.abs(Math.abs(o.sx) - Math.abs(c.sx)) < 1e-9).length; groups.set(n, [...(groups.get(n) ?? []), c]); }
      for (const [n, cs] of groups) {
        expect(n % 2, `${last} L, step ${into}: ${n} chords`).toBe(0);
        expect(PYRE.counts).toContain(n);
        const angles = cs.map((c) => Math.atan2(c.y - AT.y, c.x - AT.x)).sort((a, b) => a - b);
        for (let i = 1; i < angles.length; i++) expect(angles[i]! - angles[i - 1]!).toBeCloseTo((Math.PI * 2) / n, 9);
        expect(cs.filter((c) => c.sx < 0).length).toBe(n / 2);
      }
    }
  });

  it('no chord laid at more than half its strength is squeezed below the pick of its own length, on any step of any ring (the sheet\'s fault 2)', () => {
    let least = Infinity;
    for (const last of LASTS) for (const into of steps()) {
      const laid = lay(ringAt(last, into));
      const full = Math.max(...laid.filter((l) => !l.add).map((l) => l.alpha));
      for (const c of chords(laid).filter((c) => !c.add && c.alpha > full / 2)) least = Math.min(least, Math.abs(c.sx) / OWN_LENGTH);
    }
    expect(least).toBeGreaterThanOrEqual(PYRE.squeeze.from);
    expect(PYRE.squeeze.from).toBeGreaterThanOrEqual(0.4);
  });

  it('the band of the picture is the band that hits while the ring burns whole, and the paint is never thinner than the band that hits (the sheet\'s fault 4)', () => {
    const whole = TRAIL_FRAME.hL * (BAND_L / trailBandL());
    for (const last of LASTS) for (const into of steps()) {
      const it = ringAt(last, into);
      const cs = chords(lay(it)).filter((c) => !c.add);
      if (cs.length === 0) continue;
      const widest = Math.max(...cs.map((c) => c.sy));
      if (it.t! <= PYRE.thin.from) expect(widest).toBeCloseTo(whole, 9);
      // the picture's paint is `paintedOfFrame` of the frame (assets-src/fx-trail/pieces/index.json, MEASURED by its cut.py)
      for (const c of cs) expect(c.sy * trailPieces.paintedOfFrame, `${last} L, step ${into}`).toBeGreaterThanOrEqual(BAND_L);
    }
    expect(PYRE.thin.to * PYRE.narrow * trailPieces.paintedOfFrame).toBeGreaterThanOrEqual(trailPieces.bandOfFrame);
  });

  it('at the birth the Fireball\'s embers stand for the ring, their paint\'s middle on the band\'s middle; they have handed over to the chords by the last step', () => {
    const partL = settingNumber(FIREBALL_PART_SETTING);
    expect(PYRE.embers.midOfPart).toBe(embersRing.midOfPart);
    expect(embersRing.partSetting).toBe(FIREBALL_PART_SETTING);
    for (const last of LASTS) {
      const first = ringAt(last, 0);
      const born = embers(lay(first));
      expect(born.length, `${last} L`).toBeGreaterThan(0);
      for (const e of born) {
        expect(e.x).toBe(AT.x);
        expect(e.y).toBe(AT.y);
        // 6 L of frame for the part's own radius: the paint's middle, that share of the part's radius, lies on the band's middle
        expect((e.sx / 6) * partL * PYRE.embers.midOfPart).toBeCloseTo((first.size! + first.size2!) / 2, 9);
        expect(e.sy).toBeCloseTo(e.sx, 9);
      }
      expect(chords(lay(ringAt(last, SPAN - 1))).length).toBeGreaterThan(0);
    }
  });

  it('the birth and the chords share one strength: on every step before the thinning their paint adds up to the whole', () => {
    for (const last of LASTS) for (const into of steps()) {
      const it = ringAt(last, into);
      if (it.t! > PYRE.thin.from) continue;
      const paint = lay(it).filter((l) => !l.add);
      const perCount = new Map<string, number>();
      for (const l of paint) perCount.set(l.frame + '|' + Math.abs(l.sx).toFixed(9), l.alpha);
      let sum = 0;
      for (const a of perCount.values()) sum += a;
      expect(sum, `${last} L, step ${into}`).toBeCloseTo(PYRE.body, 9);
    }
  });

  it('the player\'s brightness dims all of it and none of it shows at none', () => {
    const it = ringAt(LASTS[0]!, 20);
    const at = (brightness: number): Laid[] => { const s = sink(500); pyreRing(book, () => ({ blood: true, brightness }), trailBandL(), settingNumber(FIREBALL_PART_SETTING))(item(it), s.sink); return s.laid; };
    const whole = at(1), half = at(0.5);
    expect(half.length).toBe(whole.length);
    for (let i = 0; i < whole.length; i++) expect(half[i]!.alpha).toBeCloseTo(whole[i]!.alpha / 2, 9);
    expect(at(0)).toEqual([]);
  });

  it('after its last step the ring stays where it ended and goes out evenly over the time the scene lists it on, read from the item, a step from nothing on the last tick and gone after it (the sheet\'s fault 5)', () => {
    const last = LASTS[0]!;
    const end = ringAt(last, SPAN - 1);
    // the scene's words of a kept shape (src/contracts/world.ts): `endAt` the last tick it was in the rules' list, `keptUntil` the last tick the scene lists it, `t` 1
    const endAt = end.until!;
    const band = (laid: Laid[]): number => Math.max(0, ...laid.filter((l) => !l.add && l.frame === BAND).map((l) => l.alpha));
    const alive = band(lay(end, endAt));
    expect(alive).toBeGreaterThan(0);
    for (const kept of [1, 6, Math.round(SPAN * AFTER.share), SPAN]) {
      const gone = { ...end, endAt, keptUntil: endAt + kept };
      let before = alive;
      for (let j = 1; j <= kept; j++) {
        const laid = lay(gone, endAt + j);
        const s = band(laid);
        expect(s, `kept ${kept}, tick ${j}`).toBeCloseTo(alive * (1 - j / (kept + 1)), 9);
        // no pop: every step takes the same share of the light, the last one too
        expect(before - s).toBeCloseTo(alive / (kept + 1), 9);
        before = s;
        for (const c of chords(laid)) expect(Math.hypot(c.x - AT.x, c.y - AT.y)).toBeCloseTo((end.size! + end.size2!) / 2, 9);
      }
      expect(before).toBeGreaterThan(0);
      expect(before).toBeCloseTo(alive / (kept + 1), 9);
      expect(lay(gone, endAt + kept + 1)).toEqual([]);
    }
  });

  it('a scene that names no end of the kept time: the light falls as every weapon\'s shape does (weapons.ts, lightLeft), over the common share of the ring\'s own life', () => {
    const end = ringAt(LASTS[0]!, SPAN - 1);
    const endAt = end.until!;
    const span = Math.max(1, SPAN * AFTER.share);
    const band = (laid: Laid[]): number => Math.max(0, ...laid.filter((l) => !l.add && l.frame === BAND).map((l) => l.alpha));
    const alive = band(lay(end, endAt));
    for (let now = endAt + 1; now < endAt + span; now++) expect(band(lay({ ...end, endAt }, now))).toBeCloseTo(alive * (1 - (now - endAt) / span), 9);
    expect(lay({ ...end, endAt }, endAt + Math.ceil(span))).toEqual([]);
  });

  it('a chord\'s paint closes the wedge to its neighbour out in the fringe, and its light is laid at the side\'s own length: no bead at a joint, no cog', () => {
    for (const last of LASTS) for (const into of steps()) {
      const it = ringAt(last, into);
      const mid = (it.size! + it.size2!) / 2;
      const all = chords(lay(it));
      const paint = all.filter((c) => !c.add), light = all.filter((c) => c.add);
      expect(light.length).toBe(paint.length);
      for (let i = 0; i < paint.length; i++) {
        const n = paint.filter((o) => Math.abs(Math.abs(o.sx) - Math.abs(paint[i]!.sx)) < 1e-9).length;
        const side = 2 * mid * Math.tan(Math.PI / n);
        expect(Math.abs(light[i]!.sx)).toBeCloseTo(side, 9);
        // two chords' ends meet where the ring is `reach` wider than at the spine: the paint is at least that much longer than the side
        const widest = Math.max(...paint.map((c) => c.sy));
        expect(Math.abs(paint[i]!.sx) / side).toBeGreaterThanOrEqual(1 + (PYRE.closed * widest) / 2 / mid - 1e-9);
      }
    }
    expect(PYRE.closed).toBeGreaterThan(0);
    expect(PYRE.closed).toBeLessThanOrEqual(1);
  });

  it('once the chords carry the whole ring the embers are gone: no wake on the ground (tried and set aside on the first stills of the build), whatever the player\'s share of loose embers', () => {
    for (const last of LASTS) {
      for (const dust of [0, 1]) {
        const s = sink(500);
        pyreRing(book, () => ({ blood: true, brightness: 1, dust }), trailBandL(), settingNumber(FIREBALL_PART_SETTING))(item(ringAt(last, SPAN - 1)), s.sink);
        expect(embers(s.laid)).toEqual([]);
        expect(chords(s.laid).length).toBeGreaterThan(0);
      }
    }
  });

  it('paints the same picture for the same item and step, whatever was painted before: no memory, no dice, no clock of the wall', () => {
    const a = lay(ringAt(LASTS[0]!, 7));
    lay(ringAt(LASTS[1] ?? LASTS[0]!, 30));
    expect(lay(ringAt(LASTS[0]!, 7))).toEqual(a);
    // a ring that goes with the knight: the same ring elsewhere is the same picture moved
    const moved = lay({ ...ringAt(LASTS[0]!, 7), x: AT.x + 3, y: AT.y - 2 });
    expect(moved.length).toBe(a.length);
    for (let i = 0; i < a.length; i++) { expect(moved[i]!.x - a[i]!.x).toBeCloseTo(3, 9); expect(moved[i]!.y - a[i]!.y).toBeCloseTo(-2, 9); expect(moved[i]!.alpha).toBe(a[i]!.alpha); }
  });
});
