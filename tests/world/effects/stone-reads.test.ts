// THE RUNE STONE READS AS A THING THROWN, NOT AS A GEM ON THE GROUND (the keeper's row O2742: "the Rune Stone
// reads as a gem at the horse's feet", the eye's on the leaf of the arsenal, assets-src/fx-arsenal/proof).
// The stone is a small round blue thing and so is a gem; what sets a thrown stone apart on one frame is the
// trace behind it (the plan's picture WE3-4 and its words, assets-src/fx-stone/sheet.py l.45: "Keep the
// connecting traces short and broken"). As built the trace was the bell's bolt squeezed to 0.6 of its own
// shape at 0.8 of the hit radius long, its paint at 0.68: a hair beside the stone at the game's size (SEEN on
// stills of the dev page's ride with the Rune Stones as the starter, main 57b00891).
// RED before the cure: the nearest length is thinner than a quarter of the drawn stone, squeezed, and not whole.
// What the scene hands is as tests/world/effects/stone-bounce.test.ts says it (model.ts l.4098): `angle` the
// way of the stone's last step, `size2` that step's length in L.
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { ROOT, buildPart, readPart, sharpest } from '../../../pipeline/art/pack.mjs';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { settingNumber, settingNumbers } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { weaponLines } from '../../../src/world/effects/index';
import { BELL_PART } from '../../../src/world/effects/open';
import type { FrameBook } from '../../../src/world/effects/steel';
import { STONES, STONE_FRAMES, STONE_LIGHT_FRAMES, STONE_LOOK, STONE_PART, STONE_PART_SETTING, STONE_TRACE } from '../../../src/world/effects/stones';

// The time limit of this file's tests is a named number of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own).
const OWN_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: OWN_LIMIT_MS });

/** PICK: the nearest length of the trace is no thinner than this share of the drawn stone's width. Under it the trace is a hair beside the stone. */
const SEEN_OF_STONE = 1 / 4;
/** PICK: "short" (sheet.py l.45): the whole trace reaches no farther behind the stone than the stone flies in this many of the rules' ticks, a fifth of a second. */
const SHORT_TICKS = ticksOf(1) / 5;

type Pic = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number; add: boolean };
type Word = { flashing?: string; brightnessPct?: number };
function lay(painter: WorldPainter, item: WorldItem, now: number, word: Word = {}): Pic[] {
  const pics: Pic[] = [];
  painter(item, {
    now, brightnessPct: 100, ...word,
    add: () => {},
    picture: (frame: string, x: number, y: number, sx: number, sy: number, rot: number, tint: number, alpha: number, _ax: number, _ay: number, add: boolean) => { pics.push({ frame, x, y, sx, sy, rot, tint, alpha, add: add === true }); },
  } as unknown as WorldSink);
  return pics;
}
// The frames as the pack's own script makes them of the two parts (pipeline/art/pack.mjs), not as this file thinks they are.
const FRAMES = (() => {
  const out = new Map<string, { wL: number; hL: number; ax: number; ay: number }>();
  for (const name of [STONE_PART, BELL_PART]) {
    const read = readPart(join(ROOT, 'assets-src', name)) as { part: unknown; faults: string[] };
    if (read.faults.length) throw new Error(read.faults.join('; '));
    for (const f of (buildPart(read.part, sharpest().pxPerL) as { frames: { key: string; wL: number; hL: number; ax: number; ay: number }[] }).frames) out.set(f.key, { wL: f.wL, hL: f.hL, ax: f.ax, ay: f.ay });
  }
  return out;
})();
const book: FrameBook = (name) => FRAMES.get(name) ?? null;
const R = settingNumber(STONE_PART_SETTING);
const STEP = settingNumbers('w_runestones_speed_L_s')[0]! / ticksOf(1);
const BORN = 400;
const BOLT = STONE_LIGHT_FRAMES.bolt;
const stone = (over: Partial<WorldItem> = {}): WorldItem => ({ kind: 'shape', id: 2, x: 5, y: 6, x2: 1, y2: 1, size: R, size2: STEP, angle: 0, arc: 0, facing: 1, look: STONE_LOOK, form: 'base', t: 0.1, value: 0, shape: 'circle', stateSince: BORN, ...over } as WorldItem);
const line = (): WorldPainter => {
  const l = weaponLines(book).find((x) => x.look === STONE_LOOK);
  if (!l) throw new Error('no line for the Rune Stones');
  return l.painter;
};
/** A stone long in flight (every length of its trace laid), as the painter lays it. */
const fly = (over: Partial<WorldItem> = {}, word: Word = {}): Pic[] => lay(line(), stone(over), BORN + 60, word);
const paint = (pics: Pic[]): Pic[] => pics.filter((p) => p.frame === BOLT && !p.add);
const body = (pics: Pic[]): Pic => pics.find((p) => STONE_FRAMES.includes(p.frame as (typeof STONE_FRAMES)[number]))!;

describe('the Rune Stone reads as a thing thrown (O2742)', () => {
  it('THE TRACE IS SEEN BESIDE THE STONE: its nearest length is no thinner than a quarter of the drawn stone, at the data\'s radius and at the cap of Area', () => {
    for (const mult of [1, settingNumber('area_mult_cap')]) {
      const pics = fly({ size: R * mult });
      const near = paint(pics)[0]!;
      const drawn = body(pics);
      expect(Math.abs(near.sx), `Area ${mult}`).toBeGreaterThanOrEqual(Math.min(drawn.sx, drawn.sy) * SEEN_OF_STONE);
    }
  });
  it('IS THE BOLT\'S OWN SHAPE, not squeezed (a squeezed bolt is a line): every length is laid at the width its picture has at that length', () => {
    const f = FRAMES.get(BOLT)!;
    for (const p of paint(fly())) expect(Math.abs(p.sx) / p.sy).toBeCloseTo(f.wL / f.hL, 9);
  });
  it('ITS NEAREST LENGTH IS WHOLE PAINT at the player\'s whole Effect brightness, and each farther one weaker; under flashing reduced and off the paint stays as it is and no light is added', () => {
    const whole = paint(fly());
    expect(whole.length).toBe(STONE_TRACE.bits);
    expect(whole[0]!.alpha).toBe(1);
    for (let j = 1; j < whole.length; j++) expect(whole[j]!.alpha).toBeLessThan(whole[j - 1]!.alpha);
    for (const flashing of ['reduced', 'off']) {
      const pics = fly({}, { flashing });
      expect(pics.filter((p) => p.frame === BOLT && p.add)).toEqual([]);
      expect(paint(pics).map((p) => p.alpha)).toEqual(whole.map((p) => p.alpha));
    }
  });
  it('STAYS SHORT AND BROKEN (the plan\'s words): a gap between every two lengths, shorter than a length; the whole trace no farther behind the stone than it flies in a fifth of a second', () => {
    expect(STONE_TRACE.gapOfHit).toBeGreaterThan(0);
    expect(STONE_TRACE.gapOfHit).toBeLessThan(STONE_TRACE.bitOfHit);
    const whole = R * (STONES.share * STONE_TRACE.fromStone + STONE_TRACE.bits * STONE_TRACE.bitOfHit + (STONE_TRACE.bits - 1) * STONE_TRACE.gapOfHit);
    expect(whole).toBeLessThanOrEqual(STEP * SHORT_TICKS);
  });
});
