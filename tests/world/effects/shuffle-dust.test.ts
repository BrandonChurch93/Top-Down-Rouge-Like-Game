// THE OGRE'S SHUFFLE DUST IN THE GAME (the lead's order of Dec 7, 2026, 8:42 AM MT: "look T AS IT IS (ruled 7:55 AM) for
// shuffleDust, red first, ONE sha over 350c7457"; the plan, game-plan/boss-cards/LA1-borderland-keep.md l.37: "Every step
// kicks a puff of dust", l.41: "a fast shuffle step, dust under the boot", l.233: "Ogre shuffle dust ... To be drawn").
// What the scene hands (src/scenes/level/kinds.ts, RING_SHUFFLE_DUST; src/contracts/world.ts, `look` and `facing`): a ring
// of the look `shuffleDust` for each step: `x`, `y` his ground point on the step's tick, never moved; `size` his radius;
// `angle` his bearing to the rider on that tick; `facing` the sign of his turn; `stateSince` the step's tick; `t` the share
// of the cue's life gone; `flags` 0 under Reduce motion too; the same item under every word of Flashing.
// THE LOOK T, as the lead ruled it on the sheets and the film (5:57 AM: "the dust stays where the step fell", "under Reduce
// Motion the cloud whole, the clods dropped"; 6:47 AM: "the clods OUT", "the pale shape alone for the first third of the
// life, the piece in after it"; 7:55 AM: "T AS IT IS"): the steel part's two kept dust pieces at the stepping boot, the pale
// shape of each under it, no wider than his two boots, strongest on the step and thinned to nothing by the life's end.
// RED before the build: no module of the look, and no line answers the ring.
// No number of the game is typed: his radius and the life are read by name from src/data; the shares are the look's own.
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { ROOT, buildPart, readPart, sharpest } from '../../../pipeline/art/pack.mjs';
import { settingNumber, soundCues } from '../../../src/data/index';
import { RING_SHUFFLE_DUST, SHUFFLE_STEP_CUE } from '../../../src/scenes/level/kinds';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { PACK, installEffects } from '../../../src/world/effects/index';
import { SHUFFLE_DUST, SHUFFLE_DUST_FRAMES, SHUFFLE_DUST_LOOK, shuffleBoot, shuffleDust } from '../../../src/world/effects/ogre';
import { REDUCE_MOTION, RING_LOOKS } from '../../../src/world/effects/rings';
import { PART } from '../../../src/world/effects/steel';
import type { FrameBook } from '../../../src/world/effects/steel';
import { STONE_BOUNCE_LOOK } from '../../../src/world/effects/stones';

// The time limit of this file's tests is a named number of its own (the lead's rule: a reader of the pack no less than this).
const OWN_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: OWN_LIMIT_MS });

type Pic = { how: 'picture' | 'shape'; frame: string; x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number; ax: number | undefined; ay: number | undefined; add: boolean };
type Laid = { pics: Pic[]; discs: number };
type Word = { flashing?: string; brightnessPct?: number };
function sink(now: number, word: Word = {}, shapes = true): { laid: Laid; sink: WorldSink } {
  const laid: Laid = { pics: [], discs: 0 };
  const s = {
    now, brightnessPct: 100, ...word,
    add: () => { laid.discs++; },
    picture: (frame: string, x: number, y: number, sx: number, sy: number, rot: number, tint: number, alpha: number, ax?: number, ay?: number, add?: boolean) => { laid.pics.push({ how: 'picture', frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add: add === true }); },
    ...(shapes ? { shapeOf: (frame: string, x: number, y: number, sx: number, sy: number, rot: number, colour: number, alpha: number, ax?: number, ay?: number, add?: boolean) => { laid.pics.push({ how: 'shape', frame, x, y, sx, sy, rot, tint: colour, alpha, ax, ay, add: add === true }); } } : {}),
  };
  return { laid, sink: s as unknown as WorldSink };
}
// The frames as the pack's own script makes them of the steel part (pipeline/art/pack.mjs), not as this file thinks they are.
const FRAMES = (() => {
  const out = new Map<string, { wL: number; hL: number; ax: number; ay: number }>();
  const read = readPart(join(ROOT, 'assets-src', PART)) as { part: unknown; faults: string[] };
  if (read.faults.length) throw new Error(read.faults.join('; '));
  for (const f of (buildPart(read.part, sharpest().pxPerL) as { frames: { key: string; wL: number; hL: number; ax: number; ay: number }[] }).frames) out.set(f.key, { wL: f.wL, hL: f.hL, ax: f.ax, ay: f.ay });
  return out;
})();
const book: FrameBook = (name) => FRAMES.get(name) ?? null;
const none: FrameBook = () => null;

/** His radius, by its name in the plan's settings (a boss's body); the life of a puff, the step's cue's own length in ticks. */
const R = settingNumber('enemy_boss_body_radius_L');
const SMALL = settingNumber('enemy_fodder_body_radius_L');
const LIFE = ticksOf(Number(soundCues[SHUFFLE_STEP_CUE].length_s));
const AT = { x: 5, y: 6 };
const BORN = 400;
const BEARING = 0.7;
const ring = (over: Partial<WorldItem> = {}): WorldItem => ({ kind: 'ring', id: 7, x: AT.x, y: AT.y, x2: 0, y2: 0, size: R, size2: 0, angle: BEARING, arc: 0, facing: 1, look: SHUFFLE_DUST_LOOK, form: '', t: 0, value: 0, flags: 0, stateSince: BORN, ...over } as WorldItem);
const theLine = (b: FrameBook = book): WorldPainter => {
  let named: WorldPainter | null = null;
  installEffects({ paint: (_pack, kind, look, _form, painter) => { if (kind === 'ring' && look === SHUFFLE_DUST_LOOK) named = painter; }, frameInfo: b, ANY: '*' });
  if (!named) throw new Error('no line for the Ogre\'s shuffle dust');
  return named;
};
/** The puff as the scene says it `age` ticks after the step. */
const puff = (age: number, over: Partial<WorldItem> = {}, word: Word = {}, b: FrameBook = book, shapes = true, now = BORN + age): Laid => {
  const s = sink(now, word, shapes);
  theLine(b)(ring({ t: age / LIFE, ...over }), s.sink);
  return s.laid;
};
const AGES = Array.from({ length: LIFE }, (_, k) => k);
const shapesOf = (l: Laid): Pic[] => l.pics.filter((p) => p.how === 'shape');
const piecesOf = (l: Laid): Pic[] => l.pics.filter((p) => p.how === 'picture');
const strength = (ps: Pic[]): number => ps.reduce((sum, p) => sum + p.alpha, 0);

describe('the Ogre\'s shuffle dust in the register', () => {
  it('its look is the scene\'s word, none of the field\'s small lights; the life is more than a tick', () => {
    expect(SHUFFLE_DUST_LOOK).toBe(RING_SHUFFLE_DUST);
    expect(RING_LOOKS as readonly string[]).not.toContain(SHUFFLE_DUST_LOOK);
    expect(LIFE).toBeGreaterThan(1);
  });
  it('installEffects names one line for it on the kind ring, in every form, for the shared pack, after the stone\'s bounce; the count answers', () => {
    const lines: string[] = [];
    const n = installEffects({ paint: (pack, kind, look, form) => { lines.push([pack, kind, look, form].join('|')); }, frameInfo: none, ANY: '*' });
    expect(n).toBe(lines.length);
    const mine = `${PACK}|ring|${SHUFFLE_DUST_LOOK}|*`;
    expect(lines.filter((l) => l === mine).length).toBe(1);
    expect(lines.indexOf(mine)).toBe(lines.indexOf(`${PACK}|ring|${STONE_BOUNCE_LOOK}|*`) + 1);
  });
  it('the line named is the look\'s own painter: it lays what shuffleDust lays, on every tick of the life', () => {
    for (const age of AGES) {
      const s = sink(BORN + age);
      shuffleDust(book)(ring({ t: age / LIFE }), s.sink);
      expect(puff(age).pics, `age ${age}`).toEqual(s.laid.pics);
    }
  });
  it('its pieces are the steel part\'s two kept dust pieces, of the pack every land shares: no new frame', () => {
    expect(SHUFFLE_DUST_FRAMES).toEqual([`${PART}/dust-1`, `${PART}/dust-2`]);
    for (const name of SHUFFLE_DUST_FRAMES) expect(book(name), name).not.toBeNull();
  });
});

describe('the look T, as ruled', () => {
  it('RED CONTROL: a book with no frame lays nothing, and a life that is out lays nothing', () => {
    for (const age of AGES) expect(puff(age, {}, {}, none).pics.length, `age ${age}`).toBe(0);
    expect(puff(LIFE).pics.length).toBe(0);
    expect(puff(0).pics.length).toBeGreaterThan(0);
  });
  it('the pale shape alone for the first third of the life, the piece in after it and whole by the share named (6:47 AM, (b))', () => {
    let sawPiece = false;
    for (const age of AGES) {
      const t = age / LIFE, l = puff(age);
      expect(shapesOf(l).length, `age ${age}: the pale shape`).toBeGreaterThan(0);
      if (t <= SHUFFLE_DUST.pieceFrom) expect(piecesOf(l).length, `age ${age}: no piece in the first third`).toBe(0);
      else { expect(piecesOf(l).length, `age ${age}: the piece`).toBeGreaterThan(0); sawPiece = true; }
      if (t >= SHUFFLE_DUST.pieceBy) expect(strength(piecesOf(l)), `age ${age}: the piece whole`).toBeCloseTo(SHUFFLE_DUST.piece * (1 - t), 9);
      for (const p of shapesOf(l)) expect(p.tint, 'the pale colour').toBe(SHUFFLE_DUST.pale);
    }
    expect(sawPiece, 'the life is long enough to show the piece').toBe(true);
  });
  it('no clod and no disc of the code on any tick (6:47 AM, (a)); no light: nothing is laid by adding', () => {
    for (const age of AGES) {
      const l = puff(age);
      expect(l.discs, `age ${age}`).toBe(0);
      expect(l.pics.every((p) => !p.add), `age ${age}`).toBe(true);
      expect(l.pics.every((p) => SHUFFLE_DUST_FRAMES.includes(p.frame)), `age ${age}`).toBe(true);
    }
  });
  it('strongest on the step and thinned evenly to nothing by the life\'s end: the pale shape\'s strength falls tick by tick', () => {
    const pale = AGES.map((age) => strength(shapesOf(puff(age))));
    expect(pale[0]).toBeCloseTo(SHUFFLE_DUST.times * SHUFFLE_DUST.paleAlpha, 9);
    for (let k = 1; k < pale.length; k++) expect(pale[k]!, `age ${k}`).toBeLessThan(pale[k - 1]!);
    for (const age of AGES) expect(strength(shapesOf(puff(age))), `age ${age}`).toBeCloseTo(SHUFFLE_DUST.times * SHUFFLE_DUST.paleAlpha * (1 - age / LIFE), 9);
    expect(pale[pale.length - 1]!).toBeLessThan(pale[0]! * (2 / LIFE) + 1e-9);
  });
  it('never wider than his two boots (the share named of his radius) and never larger than the pack holds the piece, for a small body and for his', () => {
    for (const r of [SMALL, R]) for (const age of AGES) for (const p of puff(age, { size: r }).pics) {
      const f = book(p.frame)!;
      expect(Math.abs(p.sx), `r ${r}, age ${age}`).toBeLessThanOrEqual(Math.min(r * SHUFFLE_DUST.wide, f.wL) + 1e-12);
      expect(p.sy / Math.abs(p.sx), 'the piece\'s own shape').toBeCloseTo(f.hL / f.wL, 9);
    }
    // a small body's dust is born at the share named of that breadth and grows to it
    const born = Math.abs(puff(0, { size: SMALL }).pics[0]!.sx);
    expect(born).toBeCloseTo(Math.min(SMALL * SHUFFLE_DUST.wide * SHUFFLE_DUST.born, book(SHUFFLE_DUST_FRAMES[0]!)!.wL), 9);
  });
  it('lies at the stepping boot, on the side he swings to: across his bearing by the sign of his turn, mirrored with it', () => {
    for (const way of [1, -1] as const) {
      const boot = shuffleBoot(AT.x, AT.y, R, BEARING, way);
      expect(Math.hypot(boot.x - AT.x, (boot.y - AT.y) / SHUFFLE_DUST.flat)).toBeCloseTo(R * SHUFFLE_DUST.side, 9);
      // across his bearing: no part of the way to the boot lies along it
      expect((boot.x - AT.x) * Math.cos(BEARING) + ((boot.y - AT.y) / SHUFFLE_DUST.flat) * Math.sin(BEARING)).toBeCloseTo(0, 9);
      const first = puff(0, { facing: way }).pics[0]!;
      expect([first.x, first.y]).toEqual([boot.x, boot.y]);
      expect(Math.sign(first.sx)).toBe(way);
    }
    const a = shuffleBoot(AT.x, AT.y, R, BEARING, 1), b = shuffleBoot(AT.x, AT.y, R, BEARING, -1);
    expect([(a.x + b.x) / 2, (a.y + b.y) / 2].map((v) => +v.toFixed(9))).toEqual([AT.x, AT.y]);
  });
  it('stays where the step fell and reads no clock: the same lay whatever the sink\'s tick; it is left behind the boot by no more than the share named', () => {
    for (const age of AGES) {
      expect(puff(age, {}, {}, book, true, BORN + age + 999).pics).toEqual(puff(age).pics);
      const boot = shuffleBoot(AT.x, AT.y, R, BEARING, 1);
      for (const p of puff(age).pics) expect(Math.hypot(p.x - boot.x, p.y - boot.y), `age ${age}`).toBeLessThanOrEqual(R * (SHUFFLE_DUST.back + SHUFFLE_DUST.rise) + 1e-12);
    }
  });
});

describe('the settings', () => {
  it('Reduce motion: the cloud whole (5:57 AM, (c)): the same lay with the bit on as with it off, on every tick', () => {
    for (const age of AGES) expect(puff(age, { flags: REDUCE_MOTION }).pics, `age ${age}`).toEqual(puff(age).pics);
  });
  it('Flashing reduced and off: the same lay as with it on (paint, no light: game-plan/GAME-PLAN-settings.md l.36 names pulses of light and bright flashes)', () => {
    for (const age of AGES) for (const word of ['reduced', 'off']) expect(puff(age, {}, { flashing: word }).pics, `age ${age}, ${word}`).toEqual(puff(age, {}, { flashing: 'on' }).pics);
  });
  it('a sink that cannot make a shape is laid the piece alone and no fault (src/contracts/world.ts, shapeOf: "never takes its absence for a fault")', () => {
    for (const age of AGES) {
      const l = puff(age, {}, {}, book, false);
      expect(shapesOf(l).length).toBe(0);
      expect(piecesOf(l)).toEqual(piecesOf(puff(age)));
    }
  });
});
