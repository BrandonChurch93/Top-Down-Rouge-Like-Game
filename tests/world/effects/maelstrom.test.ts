// THE FROSTFIRE MAELSTROM'S TWO RINGS (the fusion of the Pyre Nova and the Frost Horn; game-plan/BALANCE-weapons.md
// l.1025, the row; l.1112 to l.1116: "Keeps from the Pyre: the ring round the knight, push and Burn. From the
// Horn: Freeze outright. Each cooldown sends an ice ring, then a fire ring 0.6 s later, both growing to 2.9 L in
// 0.6 s"; l.1208: "all six fusions" are held down inside a danger mark; game-plan/SOUND.md l.348, W074: "A ring
// of freezing air leaving the rider on all sides: a hollow cold whoosh ... a wave of fine ice crackling as it
// spreads"; the lead's order of Dec 9, 2026, 3:57 AM MT: the look built red first, one sha a weapon).
// What the painters lay for the rules' rings: the FIRE ring is the Pyre's own ring, part for part; the ICE ring
// is the far part of the Frost Horn's kept picture laid out straight and cut in two (assets-src/fx-horn,
// cut_front.py), in chords round the knight with the shards pointing the way the ring travels, the frost's body
// over all of the band that hits. Which ring a ring is, by the rules' word alone (WeaponShape.what). Nothing by
// a clock of the wall or by dice.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import frontPiece from '../../../assets-src/fx-horn/pieces/front.json';
import { ROOT, buildPart, readPart, sharpest } from '../../../pipeline/art/pack.mjs';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { fusions, settingNumber } from '../../../src/data/index';
import { bandAt } from '../../../src/sim/weapons/pyre_nova';
import { PACK, WAITS_ON_A_LOOK, installEffects, trailBandL, weaponLines } from '../../../src/world/effects/index';
import { ICE, MAELSTROM_FIRE, MAELSTROM_ICE, MAELSTROM_LOOK, MAELSTROM_SHATTER, iceRing } from '../../../src/world/effects/maelstrom';
import { TRAIL_PART } from '../../../src/world/effects/mutations';
import { FIREBALL_PART, FIREBALL_PART_SETTING, HORN_PART } from '../../../src/world/effects/open';
import { pyreRing } from '../../../src/world/effects/pyre';
import type { EffectSettings, FrameBook } from '../../../src/world/effects/steel';
import { DIM_IN_MARK } from '../../../src/world/effects/weapons';
import { FLARE } from '../../../src/world/effects/flare';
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
/** The sink's word under which a blow's light is not laid and its paint stands at its own strength (flare.ts). */
const ALONE = { flashing: 'reduced' } as Partial<WorldSink>;
const HALVES = [`${HORN_PART}/front-a`, `${HORN_PART}/front-b`];
const FLAME = `${TRAIL_PART}/front`;
const EMBERS = `${FIREBALL_PART}/embers`;
// The frames as the pack's own script makes them of their parts (pipeline/art/pack.mjs: trimmed to the paint, the
// anchor as part.json says), not as this file thinks they are.
function framesOf(part: string): Map<string, { wL: number; hL: number; ax: number; ay: number }> {
  const read = readPart(join(ROOT, 'assets-src', part)) as { part: unknown; faults: string[] };
  if (read.faults.length) throw new Error(read.faults.join('; '));
  const frames = (buildPart(read.part, sharpest().pxPerL) as { frames: { key: string; wL: number; hL: number; ax: number; ay: number }[] }).frames;
  return new Map(frames.map((f) => [f.key, { wL: f.wL, hL: f.hL, ax: f.ax, ay: f.ay }]));
}
const HORN_FRAMES = framesOf(HORN_PART), TRAIL_FRAMES = framesOf(TRAIL_PART);
const book: FrameBook = (name) => HORN_FRAMES.get(name) ?? (name === FLAME ? TRAIL_FRAMES.get(name) : name === EMBERS ? { wL: 6, hL: 6, ax: 0.5, ay: 0.5 } : null);
const HALF = HORN_FRAMES.get(HALVES[0]!)!;
const AT = { x: 5, y: 6 };
const item = (over: Partial<WorldItem>): WorldItem => ({ kind: 'shape', id: 1, x: AT.x, y: AT.y, x2: AT.x, y2: AT.y, size: 1, size2: 0, angle: 0, arc: 0, facing: 1, look: MAELSTROM_LOOK, form: 'fusion', t: 0, value: 0, shape: 'ring', ...over } as WorldItem);
const line = (b: FrameBook = book) => {
  const l = weaponLines(b).find((x) => x.look === MAELSTROM_LOOK);
  if (!l) throw new Error('no line for the Frostfire Maelstrom');
  return l.painter;
};
const lay = (it: Partial<WorldItem>, now = 500, over: Partial<WorldSink> = {}, b: FrameBook = book): Laid[] => { const s = sink(now, over); line(b)(item(it), s.sink); return s.laid; };

const SPAN = Math.round(settingNumber('w_pyre_hit_s') * settingNumber('sim_step_hz'));
const BAND_L = settingNumber('w_pyre_ring_band_L');
/** Every last radius a ring of the fusion can have: the row's, and the Pyre's cap that Area can bring it to (src/sim/weapons/frostfire_maelstrom.ts). */
const LASTS = [settingNumber('f_frostfire_radius_L'), settingNumber('w_pyre_radius_cap_L')];
/** A ring of the rules on step `into` of its growth, as the scene hands it: outer and inner radius, the share of the growth, its life, and the rules' word for which ring it is. */
function ringAt(what: string | undefined, last: number, into: number, from = 400): Partial<WorldItem> {
  const { inner, outer } = bandAt(last, into, SPAN);
  return { size: outer, size2: inner, t: SPAN > 1 ? into / (SPAN - 1) : 1, stateSince: from, until: from + SPAN - 1, ...(what === undefined ? {} : { what }) };
}
const ice = (last: number, into: number): Partial<WorldItem> => ringAt(MAELSTROM_ICE, last, into);
const steps = (): number[] => Array.from({ length: SPAN }, (_, i) => i);
const paint = (laid: Laid[]): Laid[] => laid.filter((l) => !l.add);
const light = (laid: Laid[]): Laid[] => laid.filter((l) => l.add);
/** How far from the knight a chord's foot lies, and the spoke it stands on. */
const footOf = (l: Laid): number => Math.hypot(l.x - AT.x, l.y - AT.y);
/** The chords of one count: a ring in the middle of a change of count lays two, told apart by their strength. */
function byCount(laid: Laid[]): Laid[][] {
  const groups = new Map<number, Laid[]>();
  for (const l of laid) { const k = Math.round(l.alpha * 1e9); groups.set(k, [...(groups.get(k) ?? []), l]); }
  return [...groups.values()];
}

describe('the second cut of the Frost Horn\'s picture (assets-src/fx-horn/cut_front.py)', () => {
  it('is two halves of one straight band of the gust\'s far part, both of one size, the foot on the frame\'s last row and the pack keeps the foot as the anchor', () => {
    expect(frontPiece.pieces).toEqual(['front-a', 'front-b']);
    expect(frontPiece.footRow).toBe(frontPiece.frame[1]);
    expect(frontPiece.band[0]!).toBeGreaterThan(frontPiece.frame[0]!);
    expect(frontPiece.band[0]!).toBeLessThanOrEqual(2 * frontPiece.frame[0]!);
    const part = JSON.parse(readFileSync(join(ROOT, 'assets-src', HORN_PART, 'part.json'), 'utf8')) as { frames: { name: string; file: string; anchor?: number[] }[] };
    for (const name of frontPiece.pieces) {
      const f = part.frames.find((x) => x.name === name);
      expect(f, name).toBeDefined();
      expect(f!.file).toBe(`pieces/${name}.png`);
      expect(f!.anchor).toEqual([frontPiece.frame[0]! / 2, frontPiece.footRow]);
      const packed = HORN_FRAMES.get(`${HORN_PART}/${name}`)!;
      expect(packed.ax).toBeCloseTo(0.5, 2);
      expect(packed.ay).toBeCloseTo(1, 1);
      expect(packed.wL).toBeCloseTo(HALF.wL, 6);
      expect(packed.hL).toBeCloseTo(HALF.hL, 6);
    }
  });
  it('its two ends are feathered and its foot is soft; the painter\'s shares of it are the piece\'s own (what both halves hold)', () => {
    expect(frontPiece.featherColumns).toBeGreaterThan(0);
    expect(frontPiece.featherColumns).toBeLessThan(frontPiece.frame[0]! / 6);
    expect(frontPiece.fade).toBeGreaterThan(0);
    expect(ICE.feather).toBeCloseTo(frontPiece.featherColumns / frontPiece.frame[0]!, 4);
    expect(ICE.bodyTop).toBe(frontPiece.bodyTopOfFrame);
    expect(ICE.bodyFoot).toBe(frontPiece.bodyFootOfFrame);
    for (const h of Object.values(frontPiece.halves)) {
      expect(h.bodyTopOfFrame).toBeGreaterThanOrEqual(ICE.bodyTop);
      expect(h.bodyFootOfFrame).toBeLessThanOrEqual(ICE.bodyFoot);
    }
  });
});

describe('the Frostfire Maelstrom in the weapons\' register', () => {
  it('has one line, named by the fusion\'s id of the data, in every form, and the plan lists it as held down inside a danger mark (BALANCE-weapons.md l.1208: "all six fusions")', () => {
    expect(Object.keys(fusions)).toContain(MAELSTROM_LOOK);
    const lines = weaponLines(book).filter((l) => l.look === MAELSTROM_LOOK);
    expect(lines.length).toBe(1);
    expect(lines[0]!.forms).toBeUndefined();
    expect(DIM_IN_MARK).toContain(MAELSTROM_LOOK);
    expect(line().dimInMark).toBe(true);
  });

  it('the words are the rules\' own (src/sim/weapons/frostfire_maelstrom.ts on the weapons builder\'s head: `what: r.fire ? \'fire\' : \'ice\'`)', () => {
    expect(MAELSTROM_ICE).toBe('ice');
    expect(MAELSTROM_FIRE).toBe('fire');
  });

  it('a ring that says no word, or a word the look does not know, lays nothing: no guess from a size or a time; nor any other shape, nor the tell', () => {
    for (const into of [0, 10, SPAN - 1]) {
      expect(lay(ringAt(undefined, LASTS[0]!, into))).toEqual([]);
      expect(lay(ringAt('bolt', LASTS[0]!, into))).toEqual([]);
    }
    for (const what of [MAELSTROM_ICE, MAELSTROM_FIRE]) {
      for (const shape of ['circle', 'sector', 'capsule', 'box']) expect(lay({ ...ringAt(what, LASTS[0]!, 10), shape }), `${what} ${shape}`).toEqual([]);
      expect(lay({ ...ringAt(what, LASTS[0]!, 10), state: 'tell' }), `${what} tell`).toEqual([]);
      expect(lay({ size: 2, size2: 2, t: 0.5, what })).toEqual([]);
      expect(lay({ size: 2, size2: 3, t: 0.5, what })).toEqual([]);
      expect(lay(ringAt(what, LASTS[0]!, 10), 500, {}, () => null), `${what}, no pictures`).toEqual([]);
    }
    // the tell of the rules: a circle in the phase `tell`, no word
    expect(lay({ shape: 'circle', size: LASTS[0]!, state: 'tell' })).toEqual([]);
  });
});

describe('the fire ring', () => {
  const bright = (): EffectSettings => ({ blood: true, brightness: 1 });
  const pyre: WorldPainter = pyreRing(book, bright, trailBandL(), settingNumber(FIREBALL_PART_SETTING));
  const own = (it: Partial<WorldItem>, now: number, over: Partial<WorldSink> = {}): Laid[] => { const s = sink(now, over); pyre(item(it), s.sink); return s.laid; };

  it('is the Pyre\'s own ring, part for part, on every step of its growth and after the rules let it go (l.1112: "Keeps from the Pyre: the ring round the knight")', () => {
    for (const last of LASTS) {
      for (const into of steps()) {
        const it = ringAt(MAELSTROM_FIRE, last, into);
        const got = lay(it, 400 + into);
        expect(got.length, `${last} step ${into}`).toBeGreaterThan(0);
        expect(got, `${last} step ${into}`).toEqual(own(it, 400 + into));
      }
      const end = ringAt(MAELSTROM_FIRE, last, SPAN - 1);
      for (const kept of [1, 3, 6]) {
        const gone = { ...end, endAt: end.until!, keptUntil: end.until! + 6 };
        expect(lay(gone, end.until! + kept), `${last} kept ${kept}`).toEqual(own(gone, end.until! + kept));
      }
    }
  });

  it('holds nothing of the ice, and under Flashing reduced or off it is as the Pyre\'s is', () => {
    const it = ringAt(MAELSTROM_FIRE, LASTS[0]!, 20);
    for (const l of lay(it, 420)) expect(HALVES).not.toContain(l.frame);
    for (const word of ['reduced', 'off']) expect(lay(it, 420, { flashing: word } as Partial<WorldSink>), word).toEqual(own(it, 420, { flashing: word } as Partial<WorldSink>));
  });
});

describe('the ice ring', () => {
  /** The picture's height as laid for the band that hits, by the painter's own shares: the lowest chord's body still spans the band. */
  const HIGH = BAND_L / (ICE.bodyTop * Math.min(...ICE.heights) - ICE.bodyFoot);
  const OWN = (HALF.wL / HALF.hL) * HIGH;

  it('lays the two halves of the horn\'s front and nothing else: nothing of the fire, no stand-in shape, no tint (never a danger colour: the picture\'s own ice)', () => {
    for (const last of LASTS) {
      for (const into of steps()) {
        const got = lay(ice(last, into), 400 + into);
        expect(got.length, `${last} step ${into}`).toBeGreaterThan(0);
        for (const l of got) {
          expect(HALVES, `${last} step ${into}`).toContain(l.frame);
          expect(l.tint).toBe(0xffffff);
          expect(l.alpha).toBeGreaterThan(0);
          expect(l.alpha).toBeLessThanOrEqual(1);
        }
      }
    }
  });

  it('the two halves come in turn round the ring, every second pair end for end, and each chord stands on its spoke with its shards away from the knight', () => {
    for (const into of [0, 8, 20, SPAN - 1]) {
      for (const group of byCount(paint(lay(ice(LASTS[0]!, into), 400 + into)))) {
        const n = group.length;
        expect(ICE.counts).toContain(n);
        group.forEach((l, i) => {
          expect(l.frame).toBe(HALVES[i % 2]);
          expect(Math.sign(l.sx)).toBe(Math.floor(i / 2) % 2 === 0 ? 1 : -1);
          const th = (i * Math.PI * 2) / n;
          const r = footOf(l);
          // the foot on the spoke (a foot at the knight has no spoke to be off), the picture's upper side along it
          if (r > 1e-6) {
            expect(Math.cos(th) * (l.x - AT.x) + Math.sin(th) * (l.y - AT.y)).toBeCloseTo(r, 6);
          }
          expect(l.rot).toBeCloseTo(th + Math.PI / 2, 9);
          expect(l.ax).toBeCloseTo(HALF.ax, 9);
          expect(l.ay).toBeCloseTo(HALF.ay, 9);
        });
      }
    }
  });

  it('THE FROST\'S BODY LIES OVER ALL OF THE BAND THAT HITS on every step: every chord\'s body reaches the band\'s outer edge and none starts outside its inner edge; the foot is never behind the knight', () => {
    for (const last of LASTS) {
      for (const into of steps()) {
        const it = ice(last, into);
        for (const l of paint(lay(it, 400 + into))) {
          const foot = footOf(l);
          // NEVER BEHIND THE KNIGHT (row O4132): the foot read along the chord's own way out (its upper side's way, `rot` less a quarter turn); `footOf` is a length and is never under nought
          expect(Math.cos(l.rot - Math.PI / 2) * (l.x - AT.x) + Math.sin(l.rot - Math.PI / 2) * (l.y - AT.y), `${last} step ${into}: the foot along its way out`).toBeGreaterThanOrEqual(-1e-9);
          expect(foot + ICE.bodyTop * l.sy, `${last} step ${into}: the body's top`).toBeGreaterThanOrEqual(it.size! - 1e-6);
          expect(foot + ICE.bodyFoot * l.sy, `${last} step ${into}: the body's foot`).toBeLessThanOrEqual(it.size2! + 1e-6);
          // and no chord is higher than the pick: the shard tips past the outer edge are the picture's own, not a stretch
          expect(l.sy).toBeLessThanOrEqual(HIGH + 1e-9);
          expect(l.sy).toBeGreaterThanOrEqual(HIGH * Math.min(...ICE.heights) - 1e-9);
        }
      }
    }
  });

  it('the chords are of unlike heights in turn: the wave\'s edge is shards, not a rail', () => {
    expect(new Set(ICE.heights).size).toBeGreaterThan(2);
    expect(Math.max(...ICE.heights)).toBe(1);
    const tall = new Set(paint(lay(ice(LASTS[0]!, 20), 420)).map((l) => l.sy.toFixed(6)));
    expect(tall.size).toBe(new Set(ICE.heights).size);
  });

  it('NO CHORD IS SQUEEZED OR STRETCHED PAST THE PICK (kit/FAULTS.md, "stretched or smeared surface"): its paint is never shorter than `squeeze.from` of the picture\'s own length at the height laid nor longer than `squeeze.most`, whatever the ring\'s size', () => {
    expect(ICE.squeeze.from).toBeGreaterThanOrEqual(0.6);
    expect(ICE.squeeze.most).toBeLessThanOrEqual(1.15);
    for (const last of LASTS) {
      for (const into of steps()) {
        for (const l of paint(lay(ice(last, into), 400 + into))) {
          const ratio = Math.abs(l.sx) / OWN;
          expect(ratio, `${last} step ${into}`).toBeGreaterThanOrEqual(ICE.squeeze.from - 1e-9);
          expect(ratio, `${last} step ${into}`).toBeLessThanOrEqual(ICE.squeeze.most + 1e-9);
        }
      }
    }
  });

  it('THE RING IS CLOSED: once it has left the knight the chords of every count are long enough to lie over each other at the foot, and a ring in a change of count is as strong as one that is not', () => {
    for (const last of LASTS) {
      for (const into of steps()) {
        // the paint's own strength, read where the light is not laid: with `on` the paint under its light is raised (flare.ts, FLARE; the clause of the glint below holds the two to each other)
        const got = paint(lay(ice(last, into), 400 + into, ALONE));
        const groups = byCount(got);
        expect(groups.length).toBeLessThanOrEqual(2);
        for (const group of groups) {
          const n = group.length, foot = footOf(group[0]!);
          const side = 2 * foot * Math.tan(Math.PI / n);
          // the paint between the half-strength points of its two feathered ends
          for (const l of group) expect(Math.abs(l.sx) * (1 - ICE.feather), `${last} step ${into}`).toBeGreaterThanOrEqual(side - 1e-9);
        }
        const whole = groups.reduce((s, g) => s + g[0]!.alpha, 0);
        const born = Math.min(1, Math.max(0, (ice(last, into).size! / HIGH - ICE.birth.from) / (ICE.birth.whole - ICE.birth.from)));
        expect(whole, `${last} step ${into}`).toBeCloseTo(ICE.body * born, 6);
      }
    }
  });

  it('IT GROWS OUT OF THE KNIGHT AND DOES NOT POP IN: on its first step it shows, fainter than whole; it is whole before a quarter of its growth; from one step to the next its strength never falls while the rules list it', () => {
    for (const last of LASTS) {
      // the paint's own strength, read where the light is not laid (as above)
      const strength = (into: number): number => byCount(paint(lay(ice(last, into), 400 + into, ALONE))).reduce((s, g) => s + g[0]!.alpha, 0);
      expect(strength(0)).toBeGreaterThan(0);
      expect(strength(0)).toBeLessThan(ICE.body);
      expect(strength(Math.floor(SPAN / 4))).toBeCloseTo(ICE.body, 9);
      for (let i = 1; i < SPAN; i++) expect(strength(i), `${last} step ${i}`).toBeGreaterThanOrEqual(strength(i - 1) - 1e-9);
    }
  });

  it('the glint is light laid over the paint, chord for chord, at the side\'s own length, or at the shortest a chord is laid where the side is shorter (`squeeze.from`): the halves of two feathered ends add up to one light along the ring', () => {
    for (const into of [0, 12, SPAN - 1]) {
      const got = lay(ice(LASTS[0]!, into), 400 + into);
      const p = paint(got), g = light(got);
      expect(g.length).toBe(p.length);
      // with Flashing on the glint is laid at its share and the paint under it raised by what it gave up, held at 1 (flare.ts, FLARE): the paint's own strength is the paint alone
      const alone = paint(lay(ice(LASTS[0]!, into), 400 + into, ALONE));
      expectPaintStays(got, alone, `step ${into}`);
      g.forEach((l, i) => {
        const under = p[i]!;
        expect([l.frame, l.x, l.y, l.sy, l.rot, Math.sign(l.sx)]).toEqual([under.frame, under.x, under.y, under.sy, under.rot, Math.sign(under.sx)]);
        expect(l.alpha).toBeCloseTo((alone[i]!.alpha / ICE.body) * ICE.glow * FLARE.share, 9);
        expect(Math.abs(l.sx)).toBeLessThanOrEqual(Math.abs(under.sx) + 1e-9);
      });
      // AT THE SIDE'S OWN LENGTH (row O4132): between the half-strength points of its two feathered ends a light is as long as its side of the ring's own polygon at the foot, so that two ends add up to one light on the joint; where the side is shorter it is held at the shortest a chord is laid (maelstrom.ts, ICE.squeeze.from)
      for (const group of byCount(g)) {
        const side = 2 * footOf(group[0]!) * Math.tan(Math.PI / group.length);
        for (const l of group) expect(Math.abs(l.sx), `step ${into}, a light of ${group.length}`).toBeCloseTo(Math.max(side / (1 - ICE.feather), OWN * ICE.squeeze.from), 9);
      }
    }
  });

  it('under Flashing reduced or off the added light is NOT LAID and the paint stays as it is (game-plan/GAME-PLAN-settings.md l.36; the lead\'s rule of the flashing)', () => {
    for (const into of [0, 12, SPAN - 1]) {
      const on = lay(ice(LASTS[0]!, into), 400 + into, { flashing: 'on' } as Partial<WorldSink>);
      expect(on).toEqual(lay(ice(LASTS[0]!, into), 400 + into));
      for (const word of ['reduced', 'off']) {
        const got = lay(ice(LASTS[0]!, into), 400 + into, { flashing: word } as Partial<WorldSink>);
        expect(light(got), word).toEqual([]);
        expectPaintStays(on, got, word);
      }
    }
  });

  it('the player\'s brightness dims all of it and none of it shows at none', () => {
    const it = ice(LASTS[0]!, 20);
    const at = (brightness: number, over: Partial<WorldSink> = {}): Laid[] => { const s = sink(420, over); iceRing(book, () => ({ blood: true, brightness }))(item(it), s.sink); return s.laid; };
    const whole = at(1), half = at(0.5);
    expect(whole.length).toBeGreaterThan(0);
    expect(half.length).toBe(whole.length);
    // the light halves; the paint alone (the light not laid) halves; the paint under the half light is raised from that half, held at 1 (flare.ts, FLARE)
    for (let i = 0; i < whole.length; i++) if (whole[i]!.add) expect(half[i]!.alpha).toBeCloseTo(whole[i]!.alpha / 2, 9);
    const wholeAlone = at(1, ALONE), halfAlone = at(0.5, ALONE);
    expect(wholeAlone.length).toBeGreaterThan(0);
    for (let i = 0; i < wholeAlone.length; i++) expect(halfAlone[i]!.alpha).toBeCloseTo(wholeAlone[i]!.alpha / 2, 9);
    expectPaintStays(half, halfAlone, 'half');
    expect(at(0)).toEqual([]);
  });

  it('after its last step the ring stays where it ended and goes out evenly over the time the scene lists it on, read from the item: a step down on the first kept tick, a step from nothing on the last, gone after it (kit/FAULTS.md, "flicker or pop")', () => {
    const end = ice(LASTS[0]!, SPAN - 1);
    const endAt = end.until!;
    const most = (laid: Laid[]): number => Math.max(0, ...paint(laid).map((l) => l.alpha));
    // the paint's own strength, read where the light is not laid: it goes out evenly. With `on` the paint under its light is raised and held at 1
    // (flare.ts, FLARE): it never rises from one kept tick to the next, and is under what it was alive by the last
    const alive = most(lay(end, endAt, ALONE)), aliveLit = most(lay(end, endAt));
    expect(alive).toBeGreaterThan(0);
    for (const kept of [1, 6, SPAN]) {
      const gone = { ...end, endAt, keptUntil: endAt + kept };
      let before = alive, litBefore = aliveLit;
      for (let j = 1; j <= kept; j++) {
        const got = lay(gone, endAt + j, ALONE);
        const now = most(got);
        expect(now, `kept ${kept} tick ${j}`).toBeCloseTo(alive * (1 - j / (kept + 1)), 9);
        expect(now).toBeLessThan(before);
        const lit = most(lay(gone, endAt + j));
        expect(lit, `kept ${kept} tick ${j}, with on`).toBeLessThanOrEqual(litBefore);
        litBefore = lit;
        // where it ended: the same chords in the same places
        expect(paint(got).map((l) => [l.frame, l.x, l.y, l.sx, l.sy, l.rot])).toEqual(paint(lay(end, endAt)).map((l) => [l.frame, l.x, l.y, l.sx, l.sy, l.rot]));
        before = now;
      }
      expect(litBefore, `kept ${kept}, with on`).toBeLessThan(aliveLit);
      expect(most(lay(gone, endAt + kept))).toBeGreaterThan(0);
      expect(lay(gone, endAt + kept + 1)).toEqual([]);
    }
  });

  it('the same ring on the same step is the same picture twice, whatever was laid before: no clock of the wall, no dice', () => {
    const a = lay(ice(LASTS[0]!, 14), 414);
    lay(ice(LASTS[1]!, 30), 430);
    expect(lay(ice(LASTS[0]!, 14), 414)).toEqual(a);
  });
});

// THE FROSTFIRE MAELSTROM HAS LEFT THE LIST OF LOOKS THAT WAIT (the lead's RULE 24 of Dec 9, 2026, 1:08 PM MT, (1);
// his fx55 of Dec 10, 6:46 AM MT: "NEXT stands by your own order"). It waited on two things, and both stand on
// main 57b00891, merged under this tree: the rules' words `ice` and `fire` on its two rings
// (src/sim/weapons/frostfire_maelstrom.ts; the scene hands the word on the item as it is) and the ice ring's two
// frames in the common pack (public/assets/common/pack.json: `fx-horn/front-a`, `front-b`). A WORKING LOOK under
// the guard of the lead's fx20, never a finished one.
describe('the Frostfire Maelstrom in the game\'s register', () => {
  const PACKED = JSON.parse(readFileSync(join(ROOT, 'public/assets/common/pack.json'), 'utf8')) as { sheets: unknown[]; parts: Record<string, unknown>; frames: Record<string, { sheet: number; wL: number; hL: number; ax: number; ay: number }> };
  const packed: FrameBook = (name) => { const f = PACKED.frames[name]; return f ? { wL: f.wL, hL: f.hL, ax: f.ax, ay: f.ay } : null; };
  const handedBy = (): Map<string, { pack: string; painter: WorldPainter }> => {
    const got = new Map<string, { pack: string; painter: WorldPainter }>();
    installEffects({ paint: (pack, kind, look, form, painter) => { got.set(`${kind}|${look}|${form}`, { pack, painter }); }, frameInfo: packed, ANY: '*' });
    return got;
  };
  /** Every thing the look lays: each ring at each last radius early, in the middle and on its last step, the fire ring kept after it, and the shatter young and old. */
  const EVERY: [string, WorldItem, number][] = [];
  for (const what of [MAELSTROM_ICE, MAELSTROM_FIRE]) {
    for (const last of LASTS) {
      for (const into of [1, Math.floor(SPAN / 2), SPAN - 1]) EVERY.push([`${what} ring to ${last} L, step ${into}`, item(ringAt(what, last, into)), 400 + into]);
      const end = ringAt(what, last, SPAN - 1);
      EVERY.push([`${what} ring to ${last} L, kept`, item({ ...end, endAt: end.until!, keptUntil: end.until! + 6 }), end.until! + 3]);
    }
  }
  for (const t of [0, 0.5]) EVERY.push([`the shatter at ${t} of its life`, item({ shape: 'circle', state: MAELSTROM_SHATTER, size: 0, size2: 0, t, id: -1024 }), 500]);
  const isFire = (f: string): boolean => f.startsWith(`${TRAIL_PART}/`) || f.startsWith(`${FIREBALL_PART}/`);

  it('HAS LEFT THE LIST OF THE LOOKS THAT WAIT (RED before the build: the list held it and the register was handed no line): the game\'s register is handed the look\'s one painter for every form, for the common pack, with the word of a look held down inside a danger mark (l.1208), and it lays for each ring and for the shatter what the look\'s own line lays', () => {
    expect(WAITS_ON_A_LOOK).not.toContain(MAELSTROM_LOOK);
    const got = handedBy();
    const handed = got.get(`shape|${MAELSTROM_LOOK}|*`);
    expect(handed).toBeDefined();
    expect([...got.keys()].filter((k) => k.startsWith(`shape|${MAELSTROM_LOOK}|`))).toEqual([`shape|${MAELSTROM_LOOK}|*`]);
    expect(handed!.pack).toBe(PACK);
    expect((handed!.painter as { dimInMark?: boolean }).dimInMark).toBe(true);
    const own = weaponLines(packed).find((l) => l.look === MAELSTROM_LOOK)!;
    for (const [what, it, now] of EVERY) {
      const a = sink(now); handed!.painter(it, a.sink);
      const b = sink(now); own.painter(it, b.sink);
      expect(a.laid.length, what).toBeGreaterThan(0);
      expect(a.laid, what).toEqual(b.laid);
    }
  });

  it('THE TWO THINGS IT WAITED ON STAND ON THIS TREE: the rules write the two words this painter reads on the two rings, and the two halves of the ice stand in the common pack', () => {
    const rules = readFileSync(join(ROOT, 'src/sim/weapons/frostfire_maelstrom.ts'), 'utf8');
    expect(rules).toContain(`what: r.fire ? '${MAELSTROM_FIRE}' : '${MAELSTROM_ICE}'`);
    for (const half of HALVES) expect(PACKED.frames[half], half).toBeDefined();
  });

  it('EVERY PICTURE IT LAYS STANDS IN THE COMMON PACK OF THIS TREE (public/assets/common/pack.json; no frame read from assets-src), on a sheet the pack names, and the pack is on the game\'s list: the ice of the Horn\'s two halves alone, the fire of the Pyre\'s parts alone; the halves as the pack\'s own script cuts them from the part', () => {
    const listed = (JSON.parse(readFileSync(join(ROOT, 'src/world/sheets/packs.json'), 'utf8')) as { packs: string[] }).packs;
    expect(listed).toContain(PACK);
    const handed = handedBy().get(`shape|${MAELSTROM_LOOK}|*`) ?? { painter: weaponLines(packed).find((l) => l.look === MAELSTROM_LOOK)!.painter };
    const seen = new Map<string, Set<string>>();
    for (const [what, it, now] of EVERY) {
      const a = sink(now); handed.painter(it, a.sink);
      expect(a.laid.length, what).toBeGreaterThan(0);
      for (const pic of a.laid) {
        const s = seen.get(what) ?? new Set<string>(); s.add(pic.frame); seen.set(what, s);
        expect(PACKED.frames[pic.frame], `${what}: ${pic.frame}`).toBeDefined();
        expect(PACKED.sheets[PACKED.frames[pic.frame]!.sheet], `${what}: ${pic.frame}`).toBeDefined();
      }
    }
    for (const [what, frames] of seen) {
      if (what.startsWith(MAELSTROM_FIRE)) expect([...frames].every(isFire), what).toBe(true);
      else expect([...frames].sort(), what).toEqual([...HALVES].sort());
    }
    for (const half of HALVES) {
      const f = PACKED.frames[half]!, cut = HORN_FRAMES.get(half)!;
      for (const [v, w] of [[f.wL, cut.wL], [f.hL, cut.hL], [f.ax, cut.ax], [f.ay, cut.ay]] as [number, number][]) expect(Math.abs(v - w), half).toBeLessThan(1e-6);
    }
  });
});
