// THE SHATTER OF THE FROSTFIRE MAELSTROM (game-plan/BALANCE-weapons.md l.1115: "a foe still Frozen when it is hit
// shatters: that hit deals 1.5 x damage"; game-plan/SOUND.md, W075; my question of Dec 9, 2026, 8:33 PM MT with
// its pick, "a small burst of the Horn's own shards at the foe on the rules' beat, once the scene lists an item
// for it"; the lead's fx31 of 8:59 PM: "Your shatter pick YES"). THE ITEM is the scene's (the scene builder's
// mail of 9:13 PM, his head 3d5c50d3, src/scenes/level/kinds.ts MAELSTROM_SHATTER): kind `shape`, look
// `frostfire_maelstrom`, `state` 'shatter', `shape` 'circle', size 0 ("the size is yours"), x, y the beat's
// place, x2, y2 the knight's shown place, stateSince the beat's tick, `t` the share of its life gone by the
// scene's own clock (its burst), value the slot, form the slot's form, facing 1, an id of its own.
// What the painter lays for it: the Horn's own frost (the two halves of assets-src/fx-horn, front-a and
// front-b, as the ice ring lays them) in narrow chords round the foe's place, shards outward, flying apart and
// going out with the item's `t`. Its size is a share of the status mark's size read by name (the Freeze the
// foe stood under is that mark). Nothing by a clock of the wall or by dice; nothing read from the sink's step.
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { ROOT, buildPart, readPart, sharpest } from '../../../pipeline/art/pack.mjs';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { proseNumber } from '../../../src/data/index';
import { weaponLines } from '../../../src/world/effects/index';
import { ICE, MAELSTROM_ICE, MAELSTROM_LOOK, MAELSTROM_SHATTER, SHATTER, iceShatter } from '../../../src/world/effects/maelstrom';
import { HORN_PART } from '../../../src/world/effects/open';
import type { FrameBook } from '../../../src/world/effects/steel';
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
const HALVES = [`${HORN_PART}/front-a`, `${HORN_PART}/front-b`];
// The frames as the pack's own script makes them of their part (pipeline/art/pack.mjs), not as this file thinks they are.
function framesOf(part: string): Map<string, { wL: number; hL: number; ax: number; ay: number }> {
  const read = readPart(join(ROOT, 'assets-src', part)) as { part: unknown; faults: string[] };
  if (read.faults.length) throw new Error(read.faults.join('; '));
  const frames = (buildPart(read.part, sharpest().pxPerL) as { frames: { key: string; wL: number; hL: number; ax: number; ay: number }[] }).frames;
  return new Map(frames.map((f) => [f.key, { wL: f.wL, hL: f.hL, ax: f.ax, ay: f.ay }]));
}
const HORN_FRAMES = framesOf(HORN_PART);
const book: FrameBook = (name) => HORN_FRAMES.get(name) ?? null;
const AT = { x: 5, y: 6 };
const KNIGHT = { x: 3.5, y: 6.25 };
// the item as the scene lists it: no size, the knight's place in x2 and y2, `t` its life's share
const shatter = (t: number, over: Partial<WorldItem> = {}): WorldItem => ({ kind: 'shape', id: -1024, x: AT.x, y: AT.y, x2: KNIGHT.x, y2: KNIGHT.y, size: 0, size2: 0, angle: 0, arc: 0, facing: 1,
  look: MAELSTROM_LOOK, form: 'fusion', t, value: 0, shape: 'circle', state: MAELSTROM_SHATTER, stateSince: 400, ...over } as WorldItem);
const line = (b: FrameBook = book) => {
  const l = weaponLines(b).find((x) => x.look === MAELSTROM_LOOK);
  if (!l) throw new Error('no line for the Frostfire Maelstrom');
  return l.painter;
};
/** The sink's word under which a blow's light is not laid and its paint stands at its own strength (flare.ts). */
const ALONE = { flashing: 'reduced' } as Partial<WorldSink>;
const lay = (it: WorldItem, now = 420, over: Partial<WorldSink> = {}, b: FrameBook = book): Laid[] => { const s = sink(now, over); line(b)(it, s.sink); return s.laid; };
const paint = (l: Laid[]): Laid[] => l.filter((p) => !p.add);
const light = (l: Laid[]): Laid[] => l.filter((p) => p.add);
const ICON = proseNumber('status_icon_L');
const far = (p: Laid): number => Math.hypot(p.x - AT.x, p.y - AT.y);
const STEPS = Array.from({ length: 21 }, (_, i) => i / 20);

describe('the shatter of the Frostfire Maelstrom: a small burst of the Horn\'s own shards at the foe', () => {
  it('the scene\'s word for it is the one the painter reads', () => {
    expect(MAELSTROM_SHATTER).toBe('shatter');
  });

  it('for the scene\'s item (a circle of no size, its state the shatter) the look\'s line lays the Horn\'s two halves and nothing else, and no stand-in shape', () => {
    const l = lay(shatter(0));
    expect(l.length).toBeGreaterThan(0);
    expect([...new Set(l.map((p) => p.frame))].sort()).toEqual([...HALVES].sort());
    for (const p of l) expect(p.tint).toBe(0xffffff);
  });

  it('a circle that says no state, or another, lays nothing: the tell is the scene\'s rim and a live circle is no shatter', () => {
    for (const state of [undefined, 'tell', 'live', 'spent']) expect(lay(shatter(0, { state } as Partial<WorldItem>)), String(state)).toEqual([]);
  });

  it('the ice ring is laid as it was: a ring that says the rules\' word, whatever its state', () => {
    const ring = { ...shatter(0), shape: 'ring', size: 1.5, size2: 1.1, x: KNIGHT.x, y: KNIGHT.y, what: MAELSTROM_ICE, state: 'live', until: 440 } as WorldItem;
    expect(lay(ring).length).toBeGreaterThan(0);
    // and the ring's own word on a shatter's circle changes nothing of the burst
    expect(lay(shatter(0.2, { what: MAELSTROM_ICE } as Partial<WorldItem>))).toEqual(lay(shatter(0.2)));
  });

  it('SHATTER.chords chords stand round the foe\'s place at equal turns, their feet at one radius, their shards outward, the halves in turn', () => {
    for (const t of [0, 0.3, 0.6]) {
      const p = paint(lay(shatter(t)));
      expect(p.length, String(t)).toBe(SHATTER.chords);
      expect(SHATTER.chords % HALVES.length).toBe(0);
      const r = far(p[0]!);
      p.forEach((c, i) => {
        expect(far(c), `${t} ${i}`).toBeCloseTo(r, 9);
        const th = Math.atan2(c.y - AT.y, c.x - AT.x);
        // the picture's upper side (the shards) away from the foe: as the ice ring lays its chords
        expect(Math.cos(c.rot - Math.PI / 2 - th), `${t} ${i}`).toBeCloseTo(1, 9);
        expect(c.frame).toBe(HALVES[i % HALVES.length]);
        expect(c.sy).toBeGreaterThan(0);
      });
      const turns = p.map((c) => Math.atan2(c.y - AT.y, c.x - AT.x)).sort((a, b) => a - b);
      for (let i = 1; i < turns.length; i++) expect(turns[i]! - turns[i - 1]!, `${t} ${i}`).toBeCloseTo((Math.PI * 2) / SHATTER.chords, 9);
    }
  });

  it('spikes with a ragged edge: every chord narrower than its own shape and none squeezed under SHATTER.narrow of it; the heights between SHATTER.low and the whole, the highest near SHATTER.tall status marks, no two neighbours alike', () => {
    const half = HORN_FRAMES.get(HALVES[0]!)!;
    const own = half.wL / half.hL;
    const p = paint(lay(shatter(0.2)));
    const tallest = Math.max(...p.map((c) => c.sy));
    // the golden shares of twelve places never stand on the whole itself: the highest within a twentieth of it
    expect(tallest).toBeLessThanOrEqual(SHATTER.tall * ICON + 1e-9);
    expect(tallest).toBeGreaterThan(0.95 * SHATTER.tall * ICON);
    p.forEach((c, i) => {
      expect(Math.abs(c.sx) / c.sy, String(i)).toBeGreaterThanOrEqual(SHATTER.narrow * own - 1e-9);
      expect(Math.abs(c.sx) / c.sy, String(i)).toBeLessThan(own);
      expect(c.sy, String(i)).toBeGreaterThanOrEqual(SHATTER.low * tallest - 1e-9);
      expect(Math.abs(c.sy - p[(i + 1) % p.length]!.sy), String(i)).toBeGreaterThan(0.02 * tallest);
    });
    // every second pair end for end
    expect(p.map((c) => Math.sign(c.sx)).slice(0, 4)).toEqual([1, 1, -1, -1]);
  });

  it('it flies apart with the item\'s `t`: the feet stand further from the foe at every later share, from SHATTER.from to SHATTER.to of the status mark\'s size read by name', () => {
    const radii = STEPS.filter((t) => t < 1).map((t) => far(paint(lay(shatter(t)))[0]!));
    expect(radii[0]).toBeCloseTo(SHATTER.from * ICON, 9);
    for (let i = 1; i < radii.length; i++) expect(radii[i]!, String(i)).toBeGreaterThan(radii[i - 1]!);
    expect(radii[radii.length - 1]!).toBeLessThan(SHATTER.to * ICON);
    expect(SHATTER.from).toBeLessThan(SHATTER.to);
  });

  it('it is SMALL: no shard\'s tip stands further from the foe than SHATTER.most status marks, at any share of its life; and no chord is drawn larger than the pack holds it', () => {
    expect(SHATTER.most).toBeLessThanOrEqual(2.5);
    const half = HORN_FRAMES.get(HALVES[0]!)!;
    for (const t of STEPS) {
      for (const c of lay(shatter(t))) {
        // the whole of the picture's height, its transparent top too, from its foot (the anchor of the pack, at its lower edge)
        expect(far(c) + c.sy * (c.ay ?? 1), String(t)).toBeLessThanOrEqual(SHATTER.most * ICON + 1e-9);
        expect(c.sy, String(t)).toBeLessThanOrEqual(half.hL + 1e-9);
        expect(Math.abs(c.sx), String(t)).toBeLessThanOrEqual(half.wL + 1e-9);
      }
    }
  });

  it('it goes out: whole until SHATTER.fadeFrom of its life, weaker at every later share, and nothing is laid at its end or past it', () => {
    // the paint's own strength, read where the light is not laid: with `on` the paint under its glint is raised and held at 1 (flare.ts, FLARE; the clause of the glint below)
    const strength = (t: number): number => Math.max(0, ...paint(lay(shatter(t), 420, ALONE)).map((p) => p.alpha));
    expect(strength(0)).toBeCloseTo(ICE.body, 9);
    expect(strength(SHATTER.fadeFrom)).toBeCloseTo(ICE.body, 9);
    const late = STEPS.filter((t) => t > SHATTER.fadeFrom && t < 1);
    for (let i = 1; i < late.length; i++) expect(strength(late[i]!), String(late[i])).toBeLessThan(strength(late[i - 1]!));
    for (const t of [1, 1.2]) expect(lay(shatter(t)), String(t)).toEqual([]);
    // a share the scene has not said, or one before its first picture, is the first picture
    for (const t of [undefined, -0.1]) expect(lay(shatter(0, { t } as Partial<WorldItem>)), String(t)).toEqual(lay(shatter(0)));
  });

  it('the glint: each chord is laid again as added light, weaker than its paint and gone sooner; under Flashing reduced or off it is NOT LAID and the paint stays as it is', () => {
    const on = lay(shatter(0.1), 420, { flashing: 'on' } as Partial<WorldSink>);
    expect(light(on).length).toBe(SHATTER.chords);
    for (const g of light(on)) expect(g.alpha).toBeLessThan(paint(on)[0]!.alpha);
    expect(lay(shatter(0.1))).toEqual(on);
    for (const word of ['reduced', 'off']) {
      const got = lay(shatter(0.1), 420, { flashing: word } as Partial<WorldSink>);
      expect(light(got), word).toEqual([]);
      // the paint stays at its strength; with `on` the paint under the glint is raised from it by what the glint gave up (flare.ts, FLARE)
      expectPaintStays(on, got, word);
    }
    expect(light(lay(shatter(SHATTER.glintGone))).length).toBe(0);
    expect(paint(lay(shatter(SHATTER.glintGone))).length).toBe(SHATTER.chords);
  });

  it('the player\'s brightness dims all of it and none of it shows at none', () => {
    const at = (brightness: number, over: Partial<WorldSink> = {}): Laid[] => { const s = sink(420, over); iceShatter(book, () => ({ blood: true, brightness }), ICON)(shatter(0.2), s.sink); return s.laid; };
    const whole = at(1), half = at(0.5);
    expect(half.length).toBe(whole.length);
    // the light halves; the paint alone (the light not laid) halves; the paint under the half light is raised from that half, held at 1 (flare.ts, FLARE)
    half.forEach((p, i) => { if (p.add) expect(p.alpha).toBeCloseTo(whole[i]!.alpha / 2, 9); });
    const wholeAlone = at(1, ALONE), halfAlone = at(0.5, ALONE);
    expect(wholeAlone.length).toBeGreaterThan(0);
    halfAlone.forEach((p, i) => expect(p.alpha).toBeCloseTo(wholeAlone[i]!.alpha / 2, 9));
    expectPaintStays(half, halfAlone, 'half');
    expect(at(0)).toEqual([]);
  });

  it('it moves by the item\'s `t` alone: the sink\'s step changes nothing, the same item lays the same twice (no clock of the wall, no dice)', () => {
    const a = lay(shatter(0.35), 420);
    expect(lay(shatter(0.35), 420)).toEqual(a);
    expect(lay(shatter(0.35), 99_999)).toEqual(a);
    expect(lay(shatter(0.35, { stateSince: 7 }))).toEqual(a);
  });

  it('two shatters do not stand as one pattern: another id turns the burst, the same id keeps its turn through its life', () => {
    const turn = (id: number, t: number): number => { const c = paint(lay(shatter(t, { id })))[0]!; return Math.atan2(c.y - AT.y, c.x - AT.x); };
    expect(turn(-1024, 0.1)).not.toBeCloseTo(turn(-1025, 0.1), 3);
    expect(turn(-1024, 0.1)).toBeCloseTo(turn(-1024, 0.7), 9);
  });

  it('it reads no size of the item and nothing of the knight\'s place: the burst stands at the foe', () => {
    const a = lay(shatter(0.2));
    expect(lay(shatter(0.2, { size: 3, size2: 1 }))).toEqual(a);
    expect(lay(shatter(0.2, { x2: 40, y2: -9 }))).toEqual(a);
  });

  it('with no frame of the Horn in the pack it lays nothing and throws nothing', () => {
    expect(lay(shatter(0.2), 420, {}, () => null)).toEqual([]);
  });
});
