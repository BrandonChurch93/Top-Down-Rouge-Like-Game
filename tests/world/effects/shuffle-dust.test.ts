// THE OGRE'S SHUFFLE DUST IN THE GAME (the plan, game-plan/boss-cards/LA1-borderland-keep.md l.37: "Every step kicks a puff of
// dust", l.41: "a fast shuffle step, dust under the boot", l.233: "Ogre shuffle dust ... To be drawn").
// What the scene hands (src/scenes/level/kinds.ts, RING_SHUFFLE_DUST; src/contracts/world.ts, `look` and `facing`): a ring
// of the look `shuffleDust` for each step: `x`, `y` his ground point on the step's tick, never moved; `size` his radius;
// `angle` his bearing to the rider on that tick; `facing` the sign of his turn; `stateSince` the step's tick; `t` the share
// of the cue's life gone; `flags` 0 under Reduce motion too; the same item under every word of Flashing.
// THE LOOK IS THE KICK WITH THE DARK EDGE, THROWN TO THE NEAR SIDE (the lead's rulings of Dec 7, 2026: 10:39 AM MT, "(a) YES,
// offer B (the kick with the dark edge colour under it) with the anchor cure ... (b) YES, the puff always thrown to the near
// side"; 12:39 PM MT, "RULED: (a) YES, the throw cut to about 1.2 radii, to his near side; (b) YES, the grey edge kept. BUILD
// IT, its test red first (the highest point of the puff no higher above his ground point than your measure of the offer; laid
// by its anchor; under the sweep of the knight and under a bolt on the ground, as ruled)"). What stands of the rulings before
// it: 5:57 AM "the cloud SOFT at its rim from its first tick (no hard disc), no wider than his two boots", "the dust stays
// where the step fell", "under Reduce Motion the cloud whole, the clods dropped"; 6:47 AM "the clods OUT", "the pale shape
// alone for the first third of the life, the piece in after it"; 9:44 AM "no flash, and nothing that reads as a danger mark".
// RED before the build (the tree of the look T, 36397b64): the throw, the near side, the top, the anchor, the edge.
// THE MEASURE OF THE OFFER is read from the film's own measures (assets-src/fx-ogre/proof/trip-film-measures.json: the
// highest picture point of offer N above his ground point, in his radii, the worse of the two windows), never typed here.
// The order in the scene's list is held in shuffle-order.test.ts.
// No number of the game is typed: his radius and the life are read by name from src/data; the shares are the look's own.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { ROOT, buildPart, readPart, sharpest } from '../../../pipeline/art/pack.mjs';
import { planTable, settingNumber, soundCues } from '../../../src/data/index';
import { RING_SHUFFLE_DUST, SHUFFLE_STEP_CUE } from '../../../src/scenes/level/kinds';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { PACK, installEffects } from '../../../src/world/effects/index';
import { SHUFFLE_DUST, SHUFFLE_DUST_FRAMES, SHUFFLE_DUST_LOOK, shuffleBoot, shuffleDust } from '../../../src/world/effects/ogre';
import { REDUCE_MOTION, RING_LOOKS } from '../../../src/world/effects/rings';
import { PART } from '../../../src/world/effects/steel';
import { edgeAndShadow } from '../../../src/world/bodies/plan';
import type { FrameBook } from '../../../src/world/effects/steel';
import { STONE_BOUNCE_LOOK } from '../../../src/world/effects/stones';
import { dangerPalette } from '../../../src/world/marks/numbers';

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
const EDGE = edgeAndShadow();
const paleOf = (l: Laid): Pic[] => shapesOf(l).filter((p) => p.tint === SHUFFLE_DUST.pale);
const edgeOf = (l: Laid): Pic[] => shapesOf(l).filter((p) => p.tint === EDGE.darkRgb);
/** Whole until the share named, then thinned evenly to nothing by the life's end. */
const whole = (t: number): number => (t < SHUFFLE_DUST.hold ? 1 : (1 - t) / (1 - SHUFFLE_DUST.hold));
/** Bearings round a whole turn, each way of his turn: a twelfth of a turn is one step of his (the card, l.37), so every other one is a step's. */
const BEARINGS = Array.from({ length: 24 }, (_, k) => (k / 24) * Math.PI * 2 - Math.PI);
const WAYS = [1, -1] as const;
/** The danger palettes of the plan, each by its own word in the plan's table (game-plan/GAME-PLAN-settings.md l.195 on): none typed here. */
const PALETTES = planTable('GAME-PLAN-settings').tables.find((t) => (t.header[0] ?? '').includes('danger_mark_palette'))!.rows.map((row) => /`([^`]+)`/.exec(row[0] ?? '')![1]!);
/** The highest point of a laid thing on the drawn ground: its frame's top by its own anchor (y grows down the screen). No point of the picture lies above it. */
const topOf = (p: Pic): number => p.y - (p.ay ?? 0.5) * p.sy;
/** The measure of the offer on its film: the highest picture point of N above his ground point, in his radii, the worse of the two windows. */
const OFFER_TOP = (() => {
  const m = JSON.parse(readFileSync(join(ROOT, 'assets-src', 'fx-ogre', 'proof', 'trip-film-measures.json'), 'utf8')) as { windows: Record<string, { summary: { N_highest_px_above_his_ground_point_radii_worst: number } }> };
  return Math.max(...Object.values(m.windows).map((w) => w.summary.N_highest_px_above_his_ground_point_radii_worst));
})();
/** "about 1.2 radii" (12:39 PM, (a)): the ruling's own word, and how far from it "about" is held here. */
const THROW_RULED = 1.2;
const ABOUT = 0.05;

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

describe('the kick with the dark edge, as ruled', () => {
  it('RED CONTROL: a book with no frame lays nothing, and a life that is out lays nothing', () => {
    for (const age of AGES) expect(puff(age, {}, {}, none).pics.length, `age ${age}`).toBe(0);
    expect(puff(LIFE).pics.length).toBe(0);
    expect(puff(0).pics.length).toBeGreaterThan(0);
  });
  it('the pale shape with no piece for the first third of the life, the piece in after it and whole by the share named (6:47 AM, (b))', () => {
    let sawPiece = false;
    for (const age of AGES) {
      const t = age / LIFE, l = puff(age);
      expect(paleOf(l).length, `age ${age}: the pale shape`).toBeGreaterThan(0);
      if (t <= SHUFFLE_DUST.pieceFrom) expect(piecesOf(l).length, `age ${age}: no piece in the first third`).toBe(0);
      else { expect(piecesOf(l).length, `age ${age}: the piece`).toBeGreaterThan(0); sawPiece = true; }
      if (t >= SHUFFLE_DUST.pieceBy) expect(strength(piecesOf(l)), `age ${age}: the piece whole`).toBeCloseTo(SHUFFLE_DUST.piece * whole(t), 9);
      // every shape is the pale one or the dark edge under it: no third colour
      expect(paleOf(l).length + edgeOf(l).length, `age ${age}: two colours`).toBe(shapesOf(l).length);
    }
    expect(sawPiece, 'the life is long enough to show the piece').toBe(true);
  });
  it('no clod and no disc of the code on any tick (6:47 AM, (a)); no flash (9:44 AM): nothing is laid by adding', () => {
    for (const age of AGES) {
      const l = puff(age);
      expect(l.discs, `age ${age}`).toBe(0);
      expect(l.pics.every((p) => !p.add), `age ${age}`).toBe(true);
      expect(l.pics.every((p) => SHUFFLE_DUST_FRAMES.includes(p.frame)), `age ${age}`).toBe(true);
    }
  });
  it('NOTHING THAT READS AS A DANGER MARK (9:44 AM): on every tick no shape and no piece is laid in a colour of any danger palette of the plan (game-plan/GAME-PLAN-settings.md l.195 on)', () => {
    const danger = PALETTES.flatMap((name) => { const p = dangerPalette(name); return [p.rim, p.core, p.fill, p.bright]; });
    expect(danger.length, 'the plan names danger colours').toBeGreaterThan(0);
    for (const age of AGES) for (const p of puff(age).pics) expect(danger, `age ${age}, ${p.how} ${p.frame}`).not.toContain(p.tint);
  });
  it('strongest on the step, whole until the share named and then thinned evenly to nothing by the life\'s end: never stronger than a tick before', () => {
    const pale = AGES.map((age) => strength(paleOf(puff(age))));
    expect(pale[0]).toBeCloseTo(SHUFFLE_DUST.paleTimes * SHUFFLE_DUST.paleAlpha, 9);
    for (let k = 1; k < pale.length; k++) expect(pale[k]!, `age ${k}`).toBeLessThanOrEqual(pale[k - 1]! + 1e-12);
    for (const age of AGES) expect(pale[age]!, `age ${age}`).toBeCloseTo(SHUFFLE_DUST.paleTimes * SHUFFLE_DUST.paleAlpha * whole(age / LIFE), 9);
    // thinned over what is left after the hold: each tick of it by the same step, and the last tick's strength no more than two of those steps
    const fall = AGES.filter((age) => age / LIFE >= SHUFFLE_DUST.hold);
    expect(fall.length).toBeGreaterThan(2);
    for (let k = 2; k < fall.length; k++) expect(pale[fall[k]!]! - pale[fall[k - 1]!]!, `age ${fall[k]}`).toBeCloseTo(pale[fall[1]!]! - pale[fall[0]!]!, 9);
    expect(pale[pale.length - 1]!).toBeLessThanOrEqual(2 * (pale[fall[0]!]! - pale[fall[1]!]!) + 1e-9);
    expect(SHUFFLE_DUST.hold).toBeLessThan(1);
  });
  it('never wider than the share named of his radius, that share within his two boots (5:57 AM), and never larger than the pack holds the piece, for a small body and for his', () => {
    expect(SHUFFLE_DUST.wide).toBeLessThanOrEqual(SHUFFLE_DUST.boots);
    for (const r of [SMALL, R]) for (const age of AGES) for (const p of puff(age, { size: r }).pics) {
      const f = book(p.frame)!;
      expect(Math.abs(p.sx), `r ${r}, age ${age}`).toBeLessThanOrEqual(Math.min(r * SHUFFLE_DUST.wide, f.wL) + 1e-12);
      expect(p.sy / Math.abs(p.sx), 'the piece\'s own shape').toBeCloseTo(f.hL / f.wL, 9);
    }
    // a small body's dust is born at the share named of that breadth and grows to it
    const born = Math.abs(paleOf(puff(0, { size: SMALL }))[0]!.sx);
    expect(born).toBeCloseTo(Math.min(SMALL * SHUFFLE_DUST.wide * SHUFFLE_DUST.born, book(SHUFFLE_DUST_FRAMES[0]!)!.wL), 9);
  });
  it('the stepping boot stands on the side he swings to: across his bearing by the sign of his turn, mirrored with it', () => {
    for (const way of WAYS) {
      const boot = shuffleBoot(AT.x, AT.y, R, BEARING, way);
      expect(Math.hypot(boot.x - AT.x, (boot.y - AT.y) / SHUFFLE_DUST.flat)).toBeCloseTo(R * SHUFFLE_DUST.side, 9);
      // across his bearing: no part of the way to the boot lies along it
      expect((boot.x - AT.x) * Math.cos(BEARING) + ((boot.y - AT.y) / SHUFFLE_DUST.flat) * Math.sin(BEARING)).toBeCloseTo(0, 9);
      expect(Math.sign(paleOf(puff(0, { facing: way }))[0]!.sx)).toBe(way);
    }
    const a = shuffleBoot(AT.x, AT.y, R, BEARING, 1), b = shuffleBoot(AT.x, AT.y, R, BEARING, -1);
    expect([(a.x + b.x) / 2, (a.y + b.y) / 2].map((v) => +v.toFixed(9))).toEqual([AT.x, AT.y]);
  });
  it('THE SIDE OF THE BOOT (row O4141): for every bearing, each way, the boot stands on the side his bearing turns to as the angle grows by the sign of his turn (src/contracts/world.ts, `facing`), the whole share named of his radius', () => {
    for (const angle of BEARINGS) for (const way of WAYS) {
      const boot = shuffleBoot(AT.x, AT.y, R, angle, way);
      // the way a quarter turn on from his bearing, as the angle grows: how far the boot stands along it
      const along = (boot.x - AT.x) * -Math.sin(angle) + ((boot.y - AT.y) / SHUFFLE_DUST.flat) * Math.cos(angle);
      expect(along, `bearing ${angle}, way ${way}`).toBeCloseTo(way * R * SHUFFLE_DUST.side, 9);
    }
  });
  it('THE SIDE OF THE PUFF (row O4141): on the step\'s own tick the line of the game lays the pale shape across the screen where that boot stands, for every bearing, each way', () => {
    for (const angle of BEARINGS) for (const way of WAYS) expect(paleOf(puff(0, { angle, facing: way }))[0]!.x - AT.x, `bearing ${angle}, way ${way}`).toBeCloseTo(-Math.sin(angle) * way * R * SHUFFLE_DUST.side, 9);
  });
  it('THE THROW CUT TO ABOUT 1.2 RADII (12:39 PM, (a)): born at the boot, out to the share named of his radius from his ground point by the share of the life named, and no farther after', () => {
    expect(Math.abs(SHUFFLE_DUST.to - THROW_RULED)).toBeLessThanOrEqual(ABOUT);
    expect(SHUFFLE_DUST.to).toBeGreaterThan(SHUFFLE_DUST.side);
    // a boot whose way is straight down the screen: nothing but the throw moves the puff
    const down = { angle: 0, facing: 1 } as const;
    const far = (age: number): number => { const p = paleOf(puff(age, down))[0]!; return Math.hypot(p.x - AT.x, (p.y - AT.y) / SHUFFLE_DUST.flat) / R; };
    expect(far(0)).toBeCloseTo(SHUFFLE_DUST.side, 9);
    let last = far(0);
    for (const age of AGES) {
      const d = far(age);
      expect(d, `age ${age}: never back`).toBeGreaterThanOrEqual(last - 1e-12);
      expect(d, `age ${age}: never past the throw`).toBeLessThanOrEqual(SHUFFLE_DUST.to + 1e-12);
      if (age / LIFE >= SHUFFLE_DUST.by) expect(d, `age ${age}: arrived`).toBeCloseTo(SHUFFLE_DUST.to, 9);
      last = d;
    }
    // every bearing, each way: across the screen the puff goes the boot's own way and no farther than the throw
    for (const angle of BEARINGS) for (const way of WAYS) for (const age of AGES) {
      const boot = shuffleBoot(AT.x, AT.y, R, angle, way);
      for (const p of [...paleOf(puff(age, { angle, facing: way })), ...piecesOf(puff(age, { angle, facing: way }))]) {
        expect(Math.abs(p.x - AT.x), `bearing ${angle}, way ${way}, age ${age}`).toBeLessThanOrEqual(Math.abs(boot.wx) * R * SHUFFLE_DUST.to + 1e-12);
        if (Math.abs(boot.wx) > 1e-9 && p.x !== AT.x) expect(Math.sign(p.x - AT.x)).toBe(Math.sign(boot.wx));
      }
    }
  });
  it('ALWAYS TO THE NEAR SIDE (10:39 AM, (b); 12:39 PM, (a)): whichever boot stepped and wherever the rider is, nothing is laid up the screen of his ground point, and a step on the far side lies where its twin on the near side lies', () => {
    let farSide = 0;
    for (const angle of BEARINGS) for (const way of WAYS) for (const age of AGES) {
      const l = puff(age, { angle, facing: way });
      for (const p of [...paleOf(l), ...piecesOf(l)]) expect(p.y, `bearing ${angle}, way ${way}, age ${age}`).toBeGreaterThanOrEqual(AT.y - 1e-12);
      const boot = shuffleBoot(AT.x, AT.y, R, angle, way);
      if (boot.wy < -1e-9) {
        farSide++;
        // the same boot's way with its part up the screen turned over: the bearing mirrored in the line across the screen, the other way of the turn
        const twin = puff(age, { angle: -angle, facing: -way as 1 | -1 });
        expect(paleOf(l).map((p) => [+p.x.toFixed(9), +p.y.toFixed(9)]), `bearing ${angle}, way ${way}, age ${age}`).toEqual(paleOf(twin).map((p) => [+p.x.toFixed(9), +p.y.toFixed(9)]));
      }
    }
    expect(farSide, 'boots on the far side were asked').toBeGreaterThan(0);
  });
  it('THE HIGHEST POINT NO HIGHER ABOVE HIS GROUND POINT THAN THE MEASURE OF THE OFFER (12:39 PM): for every bearing, each way, every tick, a small body and his, the top of every laid thing, the edge with it', () => {
    expect(OFFER_TOP).toBeGreaterThan(0);
    expect(SHUFFLE_DUST.top).toBeLessThanOrEqual(OFFER_TOP);
    let highest = -Infinity, held = 0, free = 0;
    for (const r of [SMALL, R]) for (const angle of BEARINGS) for (const way of WAYS) for (const age of AGES) {
      const l = puff(age, { angle, facing: way, size: r });
      for (const p of l.pics) {
        const above = (AT.y - topOf(p)) / r;
        expect(above, `r ${r}, bearing ${angle}, way ${way}, age ${age}, ${p.how} ${p.frame}`).toBeLessThanOrEqual(OFFER_TOP + 1e-9);
        highest = Math.max(highest, above);
      }
      // where the cap holds the puff lower than the throw alone lays it, the top lies ON the cap; elsewhere the puff is where the throw lays it
      const boot = shuffleBoot(AT.x, AT.y, r, angle, way);
      const t = age / LIFE, gone = Math.min(1, t / SHUFFLE_DUST.by), out = 1 - (1 - gone) * (1 - gone);
      const thrownY = AT.y + Math.abs(boot.wy) * r * (SHUFFLE_DUST.side + (SHUFFLE_DUST.to - SHUFFLE_DUST.side) * out) * SHUFFLE_DUST.flat;
      const p0 = paleOf(l)[0]!;
      expect(p0.y, 'never laid higher than the throw lays it').toBeGreaterThanOrEqual(thrownY - 1e-12);
      if (p0.y > thrownY + 1e-9) { held++; expect(Math.max(...l.pics.map((p) => (AT.y - topOf(p)) / r))).toBeCloseTo(SHUFFLE_DUST.top, 9); } else free++;
    }
    console.log(`shuffle-dust: the highest laid point ${highest.toFixed(4)} radii above his ground point (the offer's measure ${OFFER_TOP}); the cap held ${held} of ${held + free} lays lower`);
    expect(held, 'the cap bites somewhere').toBeGreaterThan(0);
    expect(free, 'and leaves the throw alone elsewhere').toBeGreaterThan(0);
  });
  it('LAID BY ITS ANCHOR (9:50 AM, 10:39 AM (a)): every laid thing by its frame\'s own anchor as the pack holds it, and the pack\'s anchors are not the frames\' middles', () => {
    for (const name of SHUFFLE_DUST_FRAMES) expect(book(name)!.ay, `${name}: the anchor lies below the middle`).toBeGreaterThan(0.5 + 1e-3);
    for (const angle of BEARINGS) for (const way of WAYS) for (const age of AGES) for (const p of puff(age, { angle, facing: way }).pics) {
      const f = book(p.frame)!;
      expect([p.ax, p.ay], `bearing ${angle}, way ${way}, age ${age}, ${p.how} ${p.frame}`).toEqual([f.ax, f.ay]);
    }
  });
  it('THE GREY EDGE KEPT (12:39 PM, (b)): under the pale shape the same shape in the bodies\' dark edge colour, so many copies round a turn pushed out by the bodies\' whole dark edge, each as strong as named, never by adding', () => {
    const out = (EDGE.darkInsideL + EDGE.darkOutsideL) * SHUFFLE_DUST.edgeOut;
    expect(out).toBeGreaterThan(0);
    expect(SHUFFLE_DUST.pale).not.toBe(EDGE.darkRgb);
    for (const age of AGES) {
      const l = puff(age), t = age / LIFE;
      const frames = [...new Set(l.pics.map((p) => p.frame))];
      for (const name of frames) {
        const edge = edgeOf(l).filter((p) => p.frame === name), pale = paleOf(l).filter((p) => p.frame === name);
        expect(edge.length, `age ${age}, ${name}`).toBe(SHUFFLE_DUST.edgeCopies);
        expect(pale.length, `age ${age}, ${name}`).toBe(SHUFFLE_DUST.paleTimes);
        // under: every copy of the edge is laid before the first pale shape of its frame
        expect(Math.max(...edge.map((p) => l.pics.indexOf(p))), `age ${age}, ${name}: under`).toBeLessThan(Math.min(...pale.map((p) => l.pics.indexOf(p))));
        const at = pale[0]!;
        for (const p of edge) {
          expect(Math.hypot(p.x - at.x, p.y - at.y), `age ${age}, ${name}: pushed out`).toBeCloseTo(out, 9);
          expect([p.sx, p.sy, p.ax, p.ay, p.add]).toEqual([at.sx, at.sy, at.ax, at.ay, false]);
        }
        // evenly round a turn: the copies' middle is the pale shape's place, and no two lie on one another
        expect(edge.reduce((s, p) => s + p.x - at.x, 0)).toBeCloseTo(0, 9);
        expect(edge.reduce((s, p) => s + p.y - at.y, 0)).toBeCloseTo(0, 9);
        expect(new Set(edge.map((p) => `${p.x.toFixed(9)},${p.y.toFixed(9)}`)).size).toBe(SHUFFLE_DUST.edgeCopies);
        const share = edge[0]!.alpha / (SHUFFLE_DUST.edgeAlpha * whole(t));
        for (const p of edge) expect(p.alpha / (SHUFFLE_DUST.edgeAlpha * whole(t))).toBeCloseTo(share, 9);
        expect(pale[0]!.alpha / (SHUFFLE_DUST.paleAlpha * whole(t)), `age ${age}, ${name}: the edge thins with the pale shape`).toBeCloseTo(share, 9);
      }
    }
  });
  it('stays where the step fell and reads no clock: the same lay whatever the sink\'s tick', () => {
    for (const age of AGES) expect(puff(age, {}, {}, book, true, BORN + age + 999).pics).toEqual(puff(age).pics);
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
