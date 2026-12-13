// A RUNE STONE THE RULES HAVE LET GO CRUMBLES TO GRIT (the keeper's row O2866: "A RUNE STONE LET GO FADES WHERE
// IT STANDS WITH NO TRACE"; kit/FAULTS.md: picture and sound out of step; empty or unfinished area). The plan's
// word for a stone's end is its sound, the cue W040 (game-plan/sound/cues.tsv l.63; game-plan/SOUND.md l.314):
// "A small stone crumbling to grit: a soft dry crunch and a short sift of sand. Low and brief."; its picture
// until now was the stone going out evenly where it stood (game-plan/BALANCE-weapons.md l.715: "a stone
// vanishes after this"). What the painter lays for a kept stone (`endAt`, `keptUntil`; src/contracts/world.ts
// at `keptUntil`: "a painter reads a kept shape's life from the item and knows no length of the scene's"):
// under the stone as it goes, small pieces of the stone's own two frames (no new frame, no take), which fall
// from the height the stone flew at to the ground in its reach, lie, and thin to nothing by the last kept
// tick. The bounds below are this file's own, each a share and none a number of the game.
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { ROOT, buildPart, readPart, sharpest } from '../../../pipeline/art/pack.mjs';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { settingNumber, soundCues } from '../../../src/data/index';
import { SHAPE_KEPT_S } from '../../../src/scenes/level/kinds';
import { weaponLines } from '../../../src/world/effects/index';
import { REDUCE_MOTION } from '../../../src/world/effects/rings';
import type { FrameBook } from '../../../src/world/effects/steel';
import { STONES, STONE_FRAMES, STONE_LOOK, STONE_PART, STONE_PART_SETTING } from '../../../src/world/effects/stones';

// The time limit of this file's tests is a named number of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own).
const OWN_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: OWN_LIMIT_MS });

type Pic = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number; ax: number | undefined; ay: number | undefined; add: boolean };
type Disc = { shape: string; x: number; y: number; sx: number; sy: number; rot: number; colour: number; alpha: number };
type Laid = { pics: Pic[]; discs: Disc[]; order: string[] };
function sink(now: number): { laid: Laid; sink: WorldSink } {
  const laid: Laid = { pics: [], discs: [], order: [] };
  return {
    laid,
    sink: {
      now,
      add: (shape, x, y, sx, sy, rot, colour, alpha) => { laid.discs.push({ shape, x, y, sx, sy, rot, colour, alpha }); laid.order.push('shape'); },
      picture: (frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add) => { laid.pics.push({ frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add: add === true }); laid.order.push('picture'); },
    },
  };
}
// The stones' frames as the pack's own script makes them of the part (pipeline/art/pack.mjs), not as this file thinks they are.
const FRAMES = (() => {
  const read = readPart(join(ROOT, 'assets-src', STONE_PART)) as { part: unknown; faults: string[] };
  if (read.faults.length) throw new Error(read.faults.join('; '));
  const frames = (buildPart(read.part, sharpest().pxPerL) as { frames: { key: string; wL: number; hL: number; ax: number; ay: number }[] }).frames;
  return new Map(frames.map((f) => [f.key, { wL: f.wL, hL: f.hL, ax: f.ax, ay: f.ay }]));
})();
const book: FrameBook = (name) => FRAMES.get(name) ?? null;
const R = settingNumber(STONE_PART_SETTING);
/** The height the stone is drawn above its ground point (stones.ts: the shot's height of the data by the painter's share). */
const HIGH = settingNumber('shot_flight_height_L') * STONES.low;
const AT = { x: 5, y: 6 };
const BORN = 400;
const END = BORN + 179;
const item = (over: Partial<WorldItem> = {}): WorldItem => ({ kind: 'shape', id: 2, x: AT.x, y: AT.y, x2: 1, y2: 1, size: R, size2: 0, angle: 0, arc: 0, facing: 1, look: STONE_LOOK, form: 'base', t: 0.1, value: 0, shape: 'circle', stateSince: BORN, until: END, ...over } as WorldItem);
const painter = (() => {
  const l = weaponLines(book).find((x) => x.look === STONE_LOOK);
  if (!l) throw new Error('no line for the Rune Stones');
  return l.painter;
})();
const lay = (it: Partial<WorldItem> = {}, now = BORN + 10): Laid => { const s = sink(now); painter(item(it), s.sink); return s.laid; };
const near = (a: number, b: number, eps = 1e-9): boolean => Math.abs(a - b) <= eps;
const far = (a: { x: number; y: number }, b: { x: number; y: number }): number => Math.hypot(a.x - b.x, a.y - b.y);

/**
 * THE PLAN'S TIME OF A STONE'S END, in the rules' ticks: the length of its cue, by name from the data. The
 * scene lists a kept stone its own short time until the scene's builder has the ask of Dec 12, 2026, 6:17 PM
 * MT (kit/REQUESTS.md); the painter reads the time from the item, so both keeps are held here.
 */
const CUE_TICKS = Math.round(Number(soundCues.W040.length_s) * settingNumber('sim_step_hz'));
/** The scene's short keep in ticks, by the scene's own name (src/scenes/level/kinds.ts, SHAPE_KEPT_S; read here as tests/world/effects/stone-bounce.test.ts reads the scene's word of a bounce): a keep this file holds, not a number the painter reads. */
const SHORT_TICKS = Math.round(SHAPE_KEPT_S * settingNumber('sim_step_hz'));

// THIS FILE'S OWN BOUNDS, each a share.
/** Fewer pieces than this are not grit. */
const CHIPS_LEAST = 4;
/** A piece is at most this share of the stone across: else it is a second stone. */
const CHIP_MOST = 0.5;
/** A piece's strength on its first kept tick, on its last, and its largest step between two ticks, on the cue's keep (kit/FAULTS.md, flicker or pop). */
const FIRST_MOST = 0.5, LAST_MOST = 0.34, STEP_ALPHA_MOST = 0.34;
/** A piece's largest step between two ticks on the cue's keep, as a share of the fall and the reach together (motion that stutters). */
const STEP_PLACE_MOST = 0.34;
/** From this share of the keep on every piece lies still and thins. */
const LIES_FROM = 2 / 3;
/** The pieces have fallen, taken together, at least this share of the stone's height by the last tick. */
const FALLEN_LEAST = 0.5;

const gone = (kept: number, over: Partial<WorldItem> = {}): Partial<WorldItem> => ({ endAt: END, keptUntil: END + kept, ...over });
/** What is laid on kept tick `j`: the stone (the last picture, as before the grit) and the pieces under it. */
function at(kept: number, j: number, over: Partial<WorldItem> = {}): { stone: Pic; chips: Pic[]; laid: Laid } {
  const laid = lay(gone(kept, over), END + j);
  const stone = laid.pics.at(-1);
  if (!stone) throw new Error(`nothing laid on kept tick ${j} of ${kept}`);
  expect(STONE_FRAMES as readonly string[]).toContain(stone.frame);
  return { stone, chips: laid.pics.slice(0, -1), laid };
}
/** The pieces of kept tick `j`, held to be grit: enough of them, each of the stone's frames, small, paint and not light. */
function grit(kept: number, j: number, over: Partial<WorldItem> = {}): Pic[] {
  const { stone, chips } = at(kept, j, over);
  expect(chips.length, `pieces on kept tick ${j} of ${kept}`).toBeGreaterThanOrEqual(CHIPS_LEAST);
  for (const c of chips) {
    expect(STONE_FRAMES as readonly string[]).toContain(c.frame);
    const f = FRAMES.get(c.frame)!;
    expect(c.ax).toBe(f.ax);
    expect(c.ay).toBe(f.ay);
    expect(c.sx).toBeGreaterThan(0);
    expect(c.sy).toBeGreaterThan(0);
    expect(c.sx).toBeLessThanOrEqual(stone.sx * CHIP_MOST);
    expect(c.sy).toBeLessThanOrEqual(stone.sy * CHIP_MOST);
    expect(c.alpha).toBeGreaterThan(0);
    expect(c.alpha).toBeLessThanOrEqual(1);
    expect(c.add).toBe(false);
  }
  return chips;
}

describe('the plan\'s word for a stone\'s end', () => {
  it('is the cue W040, a small stone crumbling to grit, and its length is two whole ticks of the rules or more', () => {
    expect(String(soundCues.W040.sounds_like)).toContain('crumbling to grit');
    expect(Number.isInteger(CUE_TICKS)).toBe(true);
    expect(CUE_TICKS).toBeGreaterThanOrEqual(2);
  });
});

describe('a stone the rules have let go crumbles to grit', () => {
  it('on every tick the scene lists it on, small pieces of the stone\'s own frames are laid under the stone, as paint; as many on every tick; on the cue\'s keep and on the scene\'s short one', () => {
    for (const kept of [SHORT_TICKS, CUE_TICKS]) {
      const count = grit(kept, 1).length;
      for (let j = 1; j <= kept; j++) expect(grit(kept, j).length).toBe(count);
    }
  });

  it('the grit begins inside the stone\'s own round, where the stone flew, and ends on the ground in the stone\'s reach, no two pieces on one spot', () => {
    const first = grit(CUE_TICKS, 1), last = grit(CUE_TICKS, CUE_TICKS);
    const flew = { x: AT.x, y: AT.y - HIGH };
    for (const c of first) expect(far(c, flew)).toBeLessThanOrEqual(R * STONES.share);
    for (const c of last) expect(far(c, AT)).toBeLessThanOrEqual(R);
    expect(new Set(last.map((c) => `${c.x.toFixed(6)},${c.y.toFixed(6)}`)).size).toBe(last.length);
    const fallen = last.reduce((t, c, i) => t + (c.y - first[i]!.y), 0) / last.length;
    expect(fallen).toBeGreaterThanOrEqual(HIGH * FALLEN_LEAST);
  });

  it('falls and does not jump: no piece steps farther in one tick than a third of the fall and the reach together, and from two thirds of the keep on every piece lies still', () => {
    const lies = Math.ceil(CUE_TICKS * LIES_FROM);
    const last = grit(CUE_TICKS, CUE_TICKS);
    let before = grit(CUE_TICKS, 1);
    for (let j = 2; j <= CUE_TICKS; j++) {
      const now = grit(CUE_TICKS, j);
      now.forEach((c, i) => {
        expect(far(c, before[i]!), `piece ${i}, kept tick ${j}`).toBeLessThanOrEqual((HIGH + R) * STEP_PLACE_MOST);
        if (j >= lies) {
          expect(near(c.x, last[i]!.x)).toBe(true);
          expect(near(c.y, last[i]!.y)).toBe(true);
          expect(near(c.rot, last[i]!.rot)).toBe(true);
        }
      });
      before = now;
    }
  });

  it('comes and goes with no pop: no piece stands whole on its first tick, none steps in strength by more than a third between two ticks, each thins tick by tick over the last third and is a third or less on the last', () => {
    const lies = Math.ceil(CUE_TICKS * LIES_FROM);
    let before = grit(CUE_TICKS, 1);
    for (const c of before) expect(c.alpha).toBeLessThanOrEqual(FIRST_MOST);
    for (let j = 2; j <= CUE_TICKS; j++) {
      const now = grit(CUE_TICKS, j);
      now.forEach((c, i) => {
        expect(Math.abs(c.alpha - before[i]!.alpha), `piece ${i}, kept tick ${j}`).toBeLessThanOrEqual(STEP_ALPHA_MOST);
        if (j > lies) expect(c.alpha).toBeLessThan(before[i]!.alpha);
      });
      before = now;
    }
    for (const c of before) expect(c.alpha).toBeLessThanOrEqual(LAST_MOST);
  });

  it('is there on every kept tick of any keep, a keep of one tick too, and nothing at all is laid after the last', () => {
    for (const kept of [1, SHORT_TICKS, 12, CUE_TICKS]) {
      for (let j = 1; j <= kept; j++) grit(kept, j);
      expect(lay(gone(kept), END + kept + 1).order).toEqual([]);
    }
  });

  it('is the same for the same stone on the same tick, scattered otherwise for another stone, and scaled with the stone by Area', () => {
    const j = CUE_TICKS;
    expect(at(CUE_TICKS, j).laid).toEqual(at(CUE_TICKS, j).laid);
    // ids 2 and 4 wear the same frame (stones.ts: the frame by the id): their grit lies otherwise all the same
    const two = grit(CUE_TICKS, j), four = grit(CUE_TICKS, j, { id: 4 });
    expect(four.length).toBe(two.length);
    expect(four.map((c) => [c.x, c.y])).not.toEqual(two.map((c) => [c.x, c.y]));
    const area = settingNumber('area_mult_cap');
    expect(area).toBeGreaterThan(1);
    const big = grit(CUE_TICKS, j, { size: R * area });
    big.forEach((c, i) => {
      expect(near(c.sx, two[i]!.sx * area)).toBe(true);
      expect(near(c.sy, two[i]!.sy * area)).toBe(true);
      expect(near(c.x - AT.x, (two[i]!.x - AT.x) * area)).toBe(true);
      expect(near(c.y - AT.y, (two[i]!.y - AT.y) * area)).toBe(true);
    });
  });

  it('under Reduce motion nothing of it moves: every piece stands on every kept tick where it would come to lie, turned as it would lie, and comes and thins as it does moving', () => {
    const lain = grit(CUE_TICKS, CUE_TICKS);
    for (let j = 1; j <= CUE_TICKS; j++) {
      const still = grit(CUE_TICKS, j, { flags: REDUCE_MOTION }), moving = grit(CUE_TICKS, j);
      expect(still.length).toBe(lain.length);
      still.forEach((c, i) => {
        expect(near(c.x, lain[i]!.x)).toBe(true);
        expect(near(c.y, lain[i]!.y)).toBe(true);
        expect(near(c.rot, lain[i]!.rot)).toBe(true);
        expect(near(c.alpha, moving[i]!.alpha)).toBe(true);
      });
    }
  });
});

describe('CONTROLS: what the grit does not touch', () => {
  it('a stone the rules still list lays no grit: one picture of a stone\'s frame, with a trace or without', () => {
    expect(lay().pics.length).toBe(1);
    const flown = lay({ size2: 0.05, arc: -1 }, BORN + 60).pics.filter((p) => (STONE_FRAMES as readonly string[]).includes(p.frame));
    expect(flown.length).toBe(1);
  });

  it('the stone let go is laid last, over its grit, and goes out evenly over the kept time as before the grit, its shadow with it; the grit lays no disc', () => {
    for (const kept of [1, SHORT_TICKS, 12, CUE_TICKS]) {
      let last = 1;
      for (let j = 1; j <= kept; j++) {
        const { stone, laid } = at(kept, j);
        expect(near(stone.alpha, 1 - j / (kept + 1))).toBe(true);
        expect(stone.alpha).toBeLessThan(last);
        last = stone.alpha;
        expect(near(stone.y, AT.y - HIGH)).toBe(true);
        const shadow = 1 - laid.discs.reduce((t, d) => t * (1 - d.alpha), 1);
        expect(near(shadow, settingNumber('shot_shadow_alpha') * stone.alpha, 1e-9)).toBe(true);
        expect(laid.discs.length).toBe(STONES.shadowDiscs);
      }
    }
  });
});
