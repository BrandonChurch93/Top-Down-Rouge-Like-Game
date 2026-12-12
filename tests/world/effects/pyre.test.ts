// THE PYRE NOVA'S RING OF FLAME (game-plan/BALANCE-weapons.md l.422 to l.465, l.130; the catalogue's l.21: "An
// expanding ring of orange fire."; the lead's order of Dec 6, 2026, 12:30 AM MT: on a sheet first, then built
// red first; his cure (d) of 1:53 AM MT: the flame leans outward, the seam toward the inner side). What the
// painter lays for the rules' ring: the one-sided cut of the fire trail's band in chords, the seam near the inner
// edge of the band that hits and the flame over all of it, never squeezed past its pick, the Fireball's embers
// at the birth alone, and nothing by a clock of the wall or by dice.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import embersRing from '../../../assets-src/fx-pyre/embers-ring.json';
import frontPiece from '../../../assets-src/fx-trail/pieces/front.json';
import trailPieces from '../../../assets-src/fx-trail/pieces/index.json';
import { ROOT, buildPart, readPart, sharpest } from '../../../pipeline/art/pack.mjs';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { settingNumber, settingNumbers, weapons } from '../../../src/data/index';
import { bandAt } from '../../../src/sim/weapons/pyre_nova';
import { PACK, WAITS_ON_A_LOOK, installEffects, trailBandL, weaponLines } from '../../../src/world/effects/index';
import { TRAIL_PART } from '../../../src/world/effects/mutations';
import { FIREBALL_PART, FIREBALL_PART_SETTING } from '../../../src/world/effects/open';
import { PYRE, PYRE_LOOK, pyreRing } from '../../../src/world/effects/pyre';
import type { FrameBook } from '../../../src/world/effects/steel';
import { AFTER, DIM_IN_MARK } from '../../../src/world/effects/weapons';
import { expectPaintStays } from './flare-pairs';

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
const BAND = `${TRAIL_PART}/front`;
const EMBERS = `${FIREBALL_PART}/embers`;
// The ring's frame as the pack's own script makes it of the part (pipeline/art/pack.mjs: trimmed to its paint, its
// anchor as part.json says), not as this file thinks it is: its seam's place in it is the pack's word.
const FRONT_FRAME = (() => {
  const read = readPart(join(ROOT, 'assets-src', TRAIL_PART)) as { part: unknown; faults: string[] };
  if (read.faults.length) throw new Error(read.faults.join('; '));
  const frames = (buildPart(read.part, sharpest().pxPerL) as { frames: { key: string; wL: number; hL: number; ax: number; ay: number }[] }).frames;
  const f = frames.find((x) => x.key === BAND);
  if (!f) throw new Error('the pack holds no frame of the one-sided flame');
  return { wL: f.wL, hL: f.hL, ax: f.ax, ay: f.ay };
})();
const book: FrameBook = (name) => (name === BAND ? FRONT_FRAME : name === EMBERS ? { wL: 6, hL: 6, ax: 0.5, ay: 0.5 } : null);
const AT = { x: 5, y: 6 };
const item = (over: Partial<WorldItem>): WorldItem => ({ kind: 'shape', id: 1, x: AT.x, y: AT.y, x2: AT.x, y2: AT.y, size: 1, size2: 0, angle: 0, arc: 0, facing: 1, look: PYRE_LOOK, form: 'base', t: 0, value: 0, shape: 'ring', ...over } as WorldItem);
const line = (b: FrameBook = book) => {
  const l = weaponLines(b).find((x) => x.look === PYRE_LOOK);
  if (!l) throw new Error('no line for the Pyre Nova');
  return l.painter;
};
// THE SCENE LISTS THE PYRE NOVA'S RING TWICE (kit/REQUESTS.md R192; src/contracts/world.ts, WorldItem.over: "The FIRST listing lies under the bodies
// and the knight and says no word; the SECOND lies over them ... and on it, and on it alone, `over` is true. The second item is the first with this
// word"). `lay` is the ring as the scene lists it: the two items, the first then the second, on one picture. The word is read through a narrow type
// here until the contract's rev that holds it stands under this tree.
const said = (it: Partial<WorldItem>, over: boolean): WorldItem => (over ? { ...item(it), over: true } as unknown as WorldItem : item(it));
const layOne = (it: Partial<WorldItem>, over: boolean, now = 500, b: FrameBook = book): Laid[] => { const s = sink(now); line(b)(said(it, over), s.sink); return s.laid; };
/** The sink's word under which a blow's light is not laid and its paint stands at its own strength (flare.ts). */
const ALONE = { flashing: 'reduced' } as Partial<WorldSink>;
const lay = (it: Partial<WorldItem>, now = 500, b: FrameBook = book, over: Partial<WorldSink> = {}): Laid[] => { const s = sink(now, over); const l = line(b); l(said(it, false), s.sink); l(said(it, true), s.sink); return s.laid; };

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
/** The radius the seam lies on: its pick's share of the band from the band's inner edge. */
const seamOf = (it: Partial<WorldItem>): number => it.size2! + PYRE.seam * (it.size! - it.size2!);

describe('the one-sided cut of the trail (assets-src/fx-trail/cut_front.py)', () => {
  it('is the trail\'s own frame with the seam on the same row, its flame over the seam and a short foot under it; the pack keeps the seam as the anchor', () => {
    expect(frontPiece.frame).toEqual(trailPieces.frame);
    expect(frontPiece.seamRow).toBe(trailPieces.frame[1]! / 2);
    expect(frontPiece.paintedRows[0]).toBe(trailPieces.paintedRows[0]);
    expect(frontPiece.underOfFrame).toBeLessThan(frontPiece.overOfFrame / 2);
    // the frame the pack keeps is trimmed to the paint: the seam's share of its height is the flame's share of the paint
    expect(FRONT_FRAME.ay).toBeCloseTo(frontPiece.overOfFrame / (frontPiece.overOfFrame + frontPiece.underOfFrame), 2);
    expect(FRONT_FRAME.hL).toBeCloseTo((frontPiece.overOfFrame + frontPiece.underOfFrame) * (trailPieces.frame[1]! / trailPieces.bandPx) * trailBandL(), 2);
  });
  it('its two ends are feathered (the second sheet\'s fault 3: a straight line stood in the flame at every joint of two chords), and the painter\'s share of it is the piece\'s own', () => {
    expect(frontPiece.featherColumns).toBeGreaterThan(0);
    expect(frontPiece.featherColumns).toBeLessThan(frontPiece.frame[0]! / 8);
    expect(PYRE.feather).toBeCloseTo(frontPiece.featherColumns / frontPiece.frame[0]!, 4);
  });
});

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

// THE PYRE NOVA HAS LEFT THE LIST OF LOOKS THAT WAIT (the lead's fx20 of Dec 9, 2026, 1:51 PM MT: "THE PYRE
// NOVA: my hold is lifted; your pick stands (it leaves the list as built, one sha with its test and a sheet from
// the pack, after the Ray)"). A working look under the guard of the same mail, never a finished one.
describe('the Pyre Nova in the game\'s register', () => {
  const COMMON = (JSON.parse(readFileSync(join(ROOT, 'public/assets/common/pack.json'), 'utf8')) as { sheets: unknown[]; parts: Record<string, unknown>; frames: Record<string, { sheet: number; wL: number; hL: number; ax: number; ay: number }> });
  const packed: FrameBook = (name) => { const f = COMMON.frames[name]; return f ? { wL: f.wL, hL: f.hL, ax: f.ax, ay: f.ay } : null; };
  const cases = (): [string, Partial<WorldItem>, number][] => LASTS.flatMap((last) => [0, Math.round(SPAN / 2), SPAN - 1].flatMap((into) => (['base', 'evolved'] as const).map((form): [string, Partial<WorldItem>, number] => [`${form}, ${last} L, step ${into}`, { ...ringAt(last, into), form }, 400 + into])));

  it('HAS LEFT THE LIST OF THE LOOKS THAT WAIT, base and evolved together (one painter for every form, for the common pack): the game\'s register is handed the look\'s painter, and it lays what this file\'s clauses measure', () => {
    expect(WAITS_ON_A_LOOK).not.toContain(PYRE_LOOK);
    const got = new Map<string, { pack: string; painter: WorldPainter }>();
    installEffects({ paint: (pack, kind, look, form, painter) => { got.set(`${kind}|${look}|${form}`, { pack, painter }); }, frameInfo: packed, ANY: '*' });
    const every = got.get(`shape|${PYRE_LOOK}|*`);
    expect(every).toBeDefined();
    expect([...got.keys()].filter((k) => k.startsWith(`shape|${PYRE_LOOK}|`))).toEqual([`shape|${PYRE_LOOK}|*`]);
    expect(every!.pack).toBe(PACK);
    expect(every!.painter.dimInMark).toBe(true);
    for (const [what, it, now] of cases()) {
      const a = sink(now); every!.painter(said(it, false), a.sink); every!.painter(said(it, true), a.sink);
      expect(a.laid, what).toEqual(lay(it, now, packed));
      expect(a.laid.length, what).toBeGreaterThan(0);
    }
  });

  it('EVERY PICTURE IT LAYS STANDS IN THE COMMON PACK OF THIS TREE (public/assets/common/pack.json; no frame read from assets-src), on a sheet the pack names, and the pack is on the game\'s list: the one-sided flame and the Fireball\'s embers, and no other', () => {
    const listed = (JSON.parse(readFileSync(join(ROOT, 'src/world/sheets/packs.json'), 'utf8')) as { packs: string[] }).packs;
    expect(listed).toContain(PACK);
    for (const part of [TRAIL_PART, FIREBALL_PART]) expect(COMMON.parts[part], part).toBeDefined();
    const seen = new Set<string>();
    for (const [what, it, now] of cases()) {
      const laid = lay(it, now, packed);
      expect(laid.length, what).toBeGreaterThan(0);
      for (const pic of laid) {
        seen.add(pic.frame);
        expect(COMMON.frames[pic.frame], `${what}: ${pic.frame}`).toBeDefined();
        expect(COMMON.sheets[COMMON.frames[pic.frame]!.sheet], `${what}: ${pic.frame}`).toBeDefined();
      }
    }
    expect([...seen].sort()).toEqual([EMBERS, BAND].sort());
  });
});

// R192 (my request of Dec 6, 2026, 4:04 AM MT, taken by the lead at 4:07 AM MT; the scene builder's listing of Dec 11): the far half of the ring under
// the bodies and the knight, the near half over them, so that the knight and a body stand IN the ring and not under a lid of flame.
describe('the ring listed twice: the far half under the knight, the near half over him (R192)', () => {
  const whole = (it: Partial<WorldItem>, now = 500): Laid[] => { const s = sink(now); pyreRing(book, () => ({ blood: true, brightness: 1 }), trailBandL(), settingNumber(FIREBALL_PART_SETTING))(item(it), s.sink); return s.laid; };
  const key = (l: Laid): string => JSON.stringify([l.frame, l.x, l.y, l.sx, l.sy, l.rot, l.tint, l.alpha, l.ax, l.ay, l.add]);

  // How far a chord's seam reaches up the screen from its own middle: half its length, by the turn it is laid at (the picture's length runs along the ring).
  const upOf = (c: Laid): number => (Math.abs(c.sx) / 2) * Math.abs(Math.sin(c.rot));
  const paint = (laid: Laid[]): Laid[] => chords(laid).filter((l) => !l.add);
  const light = (laid: Laid[]): Laid[] => chords(laid).filter((l) => l.add);
  const place = (l: Laid): string => JSON.stringify([l.x, l.y, l.rot]);

  // THE PICK REVISED BY THE FIRST PICTURES OF THE TWO HALVES IN THE GAME (Dec 11, 2026; assets-src/fx-pyre/proof, pyre-twice-measures.json): a chord whose
  // seam's MIDDLE stood at or under the middle's row went whole to the near half, and at the two sides of the ring it reached up over that row by half its
  // length (MEASURED 26 px at the most on the computer) and lay over the legs of a body that stands BEHIND the row, while the chord beside it lay under the
  // same body. So: the near half is the chords whose WHOLE seam lies at or under the row; a chord that straddles the row stays under the bodies, as before.
  it('the item with the word lays the chords whose WHOLE seam lies at or down the screen from the ring\'s middle (the near half) and none of the others; the item without the word the others (the far half and the chords that straddle the middle\'s row at the two sides); a chord\'s light goes with its paint', () => {
    let near = 0, far = 0, straddle = 0;
    for (const last of LASTS) for (const into of steps()) {
      const it0 = ringAt(last, into);
      const under = layOne(it0, false), over = layOne(it0, true);
      for (const c of paint(over)) { near++; expect(c.y - upOf(c), `${last} L, step ${into}: a near chord reaches up the screen over the middle's row`).toBeGreaterThanOrEqual(AT.y - 1e-9); }
      for (const c of paint(under)) { far++; if (c.y >= AT.y) straddle++; expect(c.y - upOf(c), `${last} L, step ${into}: a chord wholly under the row is laid under the bodies`).toBeLessThan(AT.y - 1e-9); }
      for (const [what, half] of [['under', under], ['over', over]] as const) {
        const places = new Set(paint(half).map(place));
        for (const l of light(half)) expect(places.has(place(l)), `${last} L, step ${into}: a light ${what} the bodies without its paint`).toBe(true);
      }
    }
    expect(near).toBeGreaterThan(0);
    expect(far).toBeGreaterThan(near);
    expect(straddle, 'the cases hold chords that straddle the row').toBeGreaterThan(0);
  });

  it('the two halves are the whole ring: every picture the ring lays when it is laid whole is laid by one of the two items, none by both and none lost', () => {
    for (const last of LASTS) for (const into of steps()) {
      const it0 = ringAt(last, into);
      const far = layOne(it0, false), near = layOne(it0, true);
      expect([...far, ...near].map(key).sort(), `${last} L, step ${into}`).toEqual(whole(it0).map(key).sort());
      expect(new Set([...far, ...near].map(key)).size, `${last} L, step ${into}: none twice`).toBe(far.length + near.length);
    }
  });

  it('once the chords are born each half holds chords on every step, and the near half never more than the far (the chords that straddle the row are the far half\'s)', () => {
    let seen = 0;
    for (const last of LASTS) for (const into of steps()) {
      const it0 = ringAt(last, into);
      const far = chords(layOne(it0, false)), near = chords(layOne(it0, true));
      if (far.length + near.length === 0) continue;
      seen++;
      expect(far.length, `${last} L, step ${into}`).toBeGreaterThan(0);
      expect(near.length, `${last} L, step ${into}`).toBeGreaterThan(0);
      expect(near.length, `${last} L, step ${into}`).toBeLessThanOrEqual(far.length);
    }
    expect(seen).toBeGreaterThan(0);
  });

  it('the embers of the birth are one picture about the knight, laid once, on the item under him: no blot of embers stands over the knight', () => {
    let seen = 0;
    for (const last of LASTS) for (const into of steps()) {
      const it0 = ringAt(last, into);
      expect(embers(layOne(it0, true)), `${last} L, step ${into}`).toEqual([]);
      const under = embers(layOne(it0, false));
      expect(under.map(key).sort()).toEqual(embers(whole(it0)).map(key).sort());
      seen += under.length;
    }
    expect(seen).toBeGreaterThan(0);
  });

  it('the ring laid whole is unchanged for a shape the scene lists once: the Maelstrom\'s fire ring is the whole ring (tests/world/effects/maelstrom.test.ts), and the painter of the whole ring reads no word', () => {
    for (const last of LASTS) for (const into of [0, Math.round(SPAN / 2), SPAN - 1]) {
      const it0 = ringAt(last, into);
      const a = sink(500), b = sink(500);
      const p = pyreRing(book, () => ({ blood: true, brightness: 1 }), trailBandL(), settingNumber(FIREBALL_PART_SETTING));
      p(said(it0, false), a.sink); p(said(it0, true), b.sink);
      expect(b.laid).toEqual(a.laid);
    }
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

  it('every chord\'s seam lies near the inner edge of the band that hits, round the knight, square to its spoke, the flame away from the knight', () => {
    let seen = 0;
    for (const last of LASTS) for (const into of steps()) {
      const it = ringAt(last, into);
      const seam = seamOf(it);
      for (const c of chords(lay(it))) {
        const dx = c.x - AT.x, dy = c.y - AT.y;
        expect(Math.hypot(dx, dy)).toBeCloseTo(seam, 9);
        // the picture's length runs along the ring: its turn is the spoke's angle and a quarter turn
        expect(Math.cos(c.rot - Math.atan2(dy, dx) - Math.PI / 2)).toBeCloseTo(1, 9);
        // the picture's seam is its anchor, and its height is never turned over: the flame stays on the far side of the seam
        expect(c.ax).toBe(FRONT_FRAME.ax);
        expect(c.ay).toBe(FRONT_FRAME.ay);
        expect(c.sy).toBeGreaterThan(0);
        seen++;
      }
    }
    expect(seen).toBeGreaterThan(0);
    expect(PYRE.seam).toBeGreaterThan(0);
    expect(PYRE.seam).toBeLessThan(0.25);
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
        // the heights of the pick come round in turn (the second sheet's fault 3: with two heights the same lumps came round 16 times)
        const top = Math.max(...cs.map((c) => c.sy));
        for (const h of PYRE.heights) expect(cs.filter((c) => Math.abs(c.sy / top - h / Math.max(...PYRE.heights)) < 1e-9).length, `${last} L, step ${into}: height ${h}`).toBe(n / PYRE.heights.length);
      }
    }
    expect(new Set(PYRE.heights).size).toBe(4);
    for (const n of PYRE.counts) expect(n % PYRE.heights.length).toBe(0);
  });

  it('no chord\'s paint is squeezed below the pick of the picture\'s own shape, on any step of any ring (the sheet\'s fault 2), and none is so long that its seam leaves the seam\'s circle', () => {
    let least = Infinity;
    for (const last of LASTS) for (const into of steps()) {
      const it = ringAt(last, into);
      for (const c of chords(lay(it)).filter((c) => !c.add)) {
        least = Math.min(least, Math.abs(c.sx) / c.sy / (FRONT_FRAME.wL / FRONT_FRAME.hL));
        // a straight chord's ends stand off the circle its middle lies on: by less than the band is wide from its inner edge to the seam, twice
        expect((Math.abs(c.sx) / 2) ** 2 / (2 * seamOf(it)), `${last} L, step ${into}`).toBeLessThanOrEqual(2 * PYRE.seam * (it.size! - it.size2!));
      }
    }
    expect(least).toBeGreaterThanOrEqual(PYRE.squeeze.from - 1e-9);
    expect(PYRE.squeeze.from).toBeGreaterThanOrEqual(0.4);
    // the fewest chords: a pick of the EYE, made on the stills of the build (16 chords stood as a cog with a polygon for a seam); the
    // test holds the pick, the stills hold the reason (assets-src/fx-pyre/RECIPE.md)
    expect(Math.min(...PYRE.counts)).toBeGreaterThanOrEqual(32);
    for (let c = 1; c < PYRE.counts.length; c++) expect(PYRE.counts[c]).toBe(2 * PYRE.counts[c - 1]!);
  });

  it('on every step the paint covers the band that hits, from its inner edge to its outer edge or past it, the lower chords too (the sheet\'s fault 4)', () => {
    const whole = FRONT_FRAME.hL * (BAND_L / trailBandL()) * PYRE.tall * Math.max(...PYRE.heights);
    for (const last of LASTS) for (const into of steps()) {
      const it = ringAt(last, into);
      const cs = chords(lay(it)).filter((c) => !c.add);
      if (cs.length === 0) continue;
      const widest = Math.max(...cs.map((c) => c.sy));
      if (it.t! <= PYRE.thin.from) expect(widest).toBeCloseTo(whole, 9);
      // the frame is trimmed to its paint: over the seam the paint reaches the anchor's share of the height laid, under it the rest.
      // THE FLAME'S BODY, not its tongue tips, is what covers: the rows on which at least half of the picture's columns hold paint
      // (MEASURED on the piece by cut_front.py, `halfCoveredOfFrame`; on the first stills of (d) the tips alone stood on the outer
      // quarter of the band at the last step; with the higher chords' body alone at the edge the still's body, MEASURED by
      // assets-src/fx-pyre/sheet_built.py, ended 6 px inside it). Every chord's body reaches the outer edge on every step, the lower
      // chords' too.
      const body = (frontPiece.halfCoveredOfFrame / (frontPiece.overOfFrame + frontPiece.underOfFrame));
      for (const c of cs) {
        expect(seamOf(it) + c.sy * body, `${last} L, step ${into}: the chord's body`).toBeGreaterThanOrEqual(it.size!);
        expect(seamOf(it) - c.sy * (1 - FRONT_FRAME.ay), `${last} L, step ${into}: the foot`).toBeLessThanOrEqual(it.size2!);
      }
    }
    expect(PYRE.thin.to).toBeLessThan(1);
    expect(Math.min(...PYRE.heights)).toBeLessThan(1);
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
      // the paint's own strength, read where the light is not laid: with `on` the paint under its light is raised and held at 1 (flare.ts, FLARE)
      const paint = lay(it, 500, book, ALONE).filter((l) => !l.add);
      const perCount = new Map<string, number>();
      for (const l of paint) perCount.set(l.frame + '|' + Math.abs(l.sx).toFixed(9), l.alpha);
      let sum = 0;
      for (const a of perCount.values()) sum += a;
      expect(sum, `${last} L, step ${into}`).toBeCloseTo(PYRE.body, 9);
    }
  });

  it('the player\'s brightness dims all of it and none of it shows at none', () => {
    const it = ringAt(LASTS[0]!, 20);
    const at = (brightness: number, over: Partial<WorldSink> = {}): Laid[] => { const s = sink(500, over); pyreRing(book, () => ({ blood: true, brightness }), trailBandL(), settingNumber(FIREBALL_PART_SETTING))(item(it), s.sink); return s.laid; };
    const whole = at(1), half = at(0.5);
    expect(half.length).toBe(whole.length);
    // the light halves; the paint alone (the light not laid) halves; the paint under the half light is raised from that half, held at 1 (flare.ts, FLARE)
    for (let i = 0; i < whole.length; i++) if (whole[i]!.add) expect(half[i]!.alpha).toBeCloseTo(whole[i]!.alpha / 2, 9);
    const wholeAlone = at(1, ALONE), halfAlone = at(0.5, ALONE);
    expect(wholeAlone.length).toBeGreaterThan(0);
    for (let i = 0; i < wholeAlone.length; i++) expect(halfAlone[i]!.alpha).toBeCloseTo(wholeAlone[i]!.alpha / 2, 9);
    expectPaintStays(half, halfAlone, 'half');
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
        for (const c of chords(laid)) expect(Math.hypot(c.x - AT.x, c.y - AT.y)).toBeCloseTo(seamOf(end), 9);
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

  it('a chord\'s paint closes the wedge to its neighbour out in the fringe, and its light is laid so that the half of its feathered ends meets its neighbour\'s on the joint: no bead at a joint, no notch, no cog', () => {
    for (const last of LASTS) for (const into of steps()) {
      const it = ringAt(last, into);
      const seam = seamOf(it);
      const all = chords(lay(it));
      const paint = all.filter((c) => !c.add), light = all.filter((c) => c.add);
      expect(light.length).toBe(paint.length);
      for (let i = 0; i < paint.length; i++) {
        const n = paint.filter((o) => Math.abs(Math.abs(o.sx) - Math.abs(paint[i]!.sx)) < 1e-9).length;
        const side = 2 * seam * Math.tan(Math.PI / n);
        // two feathered ends that cross at their halves add up to one whole light along the joint
        expect(Math.abs(light[i]!.sx)).toBeCloseTo(side / (1 - PYRE.feather), 9);
        // two chords' ends meet where the ring is the flame's reach wider than at the seam: the paint is at least that much longer than the side
        const widest = Math.max(...paint.map((c) => c.sy));
        expect(Math.abs(paint[i]!.sx) / side).toBeGreaterThanOrEqual((1 + (PYRE.closed * (widest / Math.max(...PYRE.heights)) * FRONT_FRAME.ay) / seam) / (1 - PYRE.feather) - 1e-9);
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
