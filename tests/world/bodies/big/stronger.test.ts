// The Brigand Quarrelmaster's stronger form (game-plan/boss-cards/LA1-borderland-keep.md l.48: "Stronger form
// EN9-2, drawn: a deeper crossbow bank with a second row of bolts and a wheel at its side"; l.70: "the doubled
// ten-bolt crossbow (EN9-2, drawn)"): an item that says the stronger
// form's picture (src/contracts/world.ts, WorldItem.picture) is drawn with the doubled bow, in the same poses,
// on the same ticks; an item that says none is drawn as before. Every number here is read by name from the
// part, the layers' file or the body's clips.
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { wholePart } from '../../../../src/world/bodies/big/whole-part.mjs';
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../../../src/contracts/world';
import { FLAG } from '../../../../src/world/index';
import { FURTHER_PICTURE } from '../../../../src/scenes/level/kinds';
import { SHADOW_FRAME } from '../../../../src/world/bodies/regular';
import type { FrameBook } from '../../../../src/world/bodies/regular';
import { STRONGER_PICTURE, attackOf } from '../../../../src/world/bodies/big/big';
import { BRACE_FRAME, DOWN_FRAME, STRONGER_DOWN_FRAME, STRONGER_KEY, bowAt, layeredPainter, layersOf, mouthOf, shoulderOf } from '../../../../src/world/bodies/big/layered';
import { partKeys } from '../../../../src/world/bodies/big/plan';
import { QUARRELMASTER_PART, quarrelmasterBody } from '../../../../src/world/bodies/big/quarrelmaster';

const ROOT = resolve('.');
const P = QUARRELMASTER_PART;
const body = quarrelmasterBody();
const clips = body.clips;
const l = layersOf(P);
const EPS = 1e-9;

interface Frame { name: string; file: string; from: string; anchor?: number[] }
const part = wholePart(P, ROOT) as { anchor: number[]; size: { px: number; L: number }; frames: Frame[] };
const frame = (name: string): Frame | undefined => part.frames.find((f) => f.name === name);
/** A book that holds every frame of the part, each a unit square: the test reads names and order, not sizes. */
const book: FrameBook = (name) => (name === SHADOW_FRAME || frame(name.slice(P.length + 1)) ? { wL: 1, hL: 1, ax: 0.5, ay: 0.5 } : null);
const item = (over: Partial<WorldItem> & Record<string, unknown> = {}): WorldItem => ({ kind: 'enemy', id: 0, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: body.id, form: 'boss', t: 0, value: 1, flags: 0, speed: 0, ...over }) as unknown as WorldItem;
type Laid = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; alpha: number };
function laidBy(now: number, it: WorldItem): Laid[] {
  const laid: Laid[] = [];
  const sink = {
    now, add: () => { throw new Error('a painted body lays no stand-in shape'); },
    picture: (name: string, x: number, y: number, sx: number, sy: number, rot: number, _tint: number, alpha: number) => { laid.push({ frame: name === SHADOW_FRAME ? 'shadow' : name.slice(P.length + 1), x, y, sx, sy, rot, alpha }); },
    shapeOf: () => undefined,
  } as unknown as WorldSink;
  layeredPainter(body, book)(it, sink);
  return laid;
}
const names = (laid: Laid[]): string[] => laid.map((p) => p.frame);
/** The stronger form's name of a plain frame: its bow's layers and its whole keys; every other frame is the plain form's own. */
const EDGE = 'edge-';
function strongOf(name: string): string {
  if (name.startsWith(EDGE)) return EDGE + strongOf(name.slice(EDGE.length));
  const clip = name.slice(0, name.lastIndexOf('-'));
  return clip === 'bow' || clip === 'bowdown' || clip === 'death' || clip === 'open' ? STRONGER_KEY + name : name;
}
const isStrong = (name: string): boolean => (name.startsWith(EDGE) ? name.slice(EDGE.length) : name).startsWith(STRONGER_KEY);

/** A whole fight's worth of states, tick by tick: the item's words and the tick. */
function runs(): { over: Record<string, unknown>; now: number }[] {
  const out: { over: Record<string, unknown>; now: number }[] = [];
  let from = 0;
  const run = (state: string, card: string, ticks: number, more: Record<string, unknown> = {}): void => {
    for (let now = from; now < from + ticks; now++) out.push({ over: { state, stateSince: from, until: from + ticks, card, ...more }, now });
    from += ticks;
  };
  run('entry', '', clips.entry.ticks);
  run('rest', '', clips.rest.ticks);
  run('rest', '', clips.move.ticks, { speed: 1 });
  for (const a of clips.attacks) {
    const code = a.names.find((n) => n !== a.prefix) ?? a.prefix;
    // level, and past the hand-over down the screen
    for (const angle of [0, l.handOverRad + l.easeRad]) {
      run('tell', code, a.tell.ticks, { angle });
      run('strike', code, a.strike.ticks, { angle });
      run('recovery', code, a.recovery.ticks, { angle });
    }
  }
  run('opening', '', clips.times.opening, { flags: FLAG.open });
  const diedAt = from;
  run('rest', '', clips.times.deathHitstop + clips.times.deathFall, { deadAt: diedAt });
  return out;
}

describe('the Quarrelmaster\'s stronger form is the picture the item says', () => {
  it('reads the stronger form\'s picture as the scene says it', () => {
    expect(STRONGER_PICTURE).toBe(FURTHER_PICTURE);
  });

  it('holds, in the part, every frame the stronger form\'s layers name, each with its edge, on the plain bow\'s anchor', () => {
    const strong = l.stronger;
    expect(strong).toBeDefined();
    const plainAnchor = frame(l.crankTurn[0]!)?.anchor;
    expect(plainAnchor).toBeDefined();
    const asked = [...new Set([...strong!.crankTurn, STRONGER_DOWN_FRAME])];
    expect(asked.length).toBe(new Set([...l.crankTurn, DOWN_FRAME]).size);
    for (const name of asked) {
      expect(frame(name), name).toBeDefined();
      expect(frame(EDGE + name), EDGE + name).toBeDefined();
      expect(frame(name)!.anchor, name).toEqual(plainAnchor);
    }
    const keys = partKeys(P).clips as Record<string, number>;
    for (const clip of ['death', 'open']) expect(keys[STRONGER_KEY + clip], clip).toBe(keys[clip]);
  });

  it('paints each of its frames from a sheet of its own, and no frame is the plain form\'s file again', () => {
    const fileOf = (name: string): Buffer => readFileSync(join(ROOT, 'assets-src', P, frame(name)!.file));
    const plain = part.frames.filter((f) => !f.name.startsWith(EDGE) && strongOf(f.name) !== f.name);
    expect(plain.length).toBeGreaterThan(0);
    for (const f of plain) {
      const strong = frame(strongOf(f.name));
      expect(strong, strongOf(f.name)).toBeDefined();
      expect(strong!.from, f.name).not.toBe(f.from);
      expect(fileOf(strong!.name).equals(fileOf(f.name)), f.name).toBe(false);
    }
  });

  it('lays, on every tick of a fight, the plain form\'s lays with the doubled bow and its own whole keys in their places', () => {
    let strongLays = 0, ticks = 0;
    const seen = new Set<string>();
    for (const { over, now } of runs()) {
      const plain = laidBy(now, item(over)), strong = laidBy(now, item({ ...over, picture: STRONGER_PICTURE }));
      expect(names(plain).some(isStrong), `tick ${now}`).toBe(false);
      expect(names(strong), `tick ${now}`).toEqual(names(plain).map(strongOf));
      // the body's own frames lie where they lay and as they lay
      plain.forEach((p, i) => { if (strongOf(p.frame) === p.frame) expect(strong[i], `tick ${now}, ${p.frame}`).toEqual(p); });
      // a whole key of the stronger form lies as the plain form's whole key lies
      plain.forEach((p, i) => { if (!p.frame.includes('bow') && strongOf(p.frame) !== p.frame) expect({ ...strong[i], frame: p.frame }, `tick ${now}, ${p.frame}`).toEqual(p); });
      for (const n of names(strong)) if (isStrong(n)) { strongLays++; seen.add(n); }
      ticks++;
    }
    expect(ticks).toBeGreaterThan(0);
    expect(strongLays).toBeGreaterThan(0);
    // every frame of the stronger form is laid at some tick of a fight
    for (const f of part.frames) if (isStrong(f.name)) expect(seen.has(f.name), f.name).toBe(true);
  });

  it('draws the first picture where the item says the first picture or none', () => {
    const fan = attackOf(clips, 'fan')!;
    const over = { state: 'tell', stateSince: 0, until: fan.tell.ticks, card: 'M1' };
    const none = laidBy(1, item(over));
    expect(laidBy(1, item({ ...over, picture: STRONGER_PICTURE - 1 }))).toEqual(none);
    expect(names(none).some(isStrong)).toBe(false);
  });

  it('draws the plain form whole where the book holds no picture of the stronger form (a pack made before it was painted)', () => {
    const old: FrameBook = (name) => (isStrong(name.slice(P.length + 1)) ? null : book(name));
    let ticks = 0;
    for (const { over, now } of runs()) {
      const laid: string[] = [], plain: string[] = [];
      const sink = (to: string[]) => ({ now, add: () => undefined, picture: (name: string) => { to.push(name); }, shapeOf: () => undefined }) as unknown as WorldSink;
      layeredPainter(body, old)(item({ ...over, picture: STRONGER_PICTURE }), sink(laid));
      layeredPainter(body, old)(item(over), sink(plain));
      expect(laid, `tick ${now}`).toEqual(plain);
      expect(laid.length, `tick ${now}`).toBeGreaterThan(0);
      ticks++;
    }
    expect(ticks).toBeGreaterThan(0);
  });

  it('turns the doubled bow about the same shoulder, to its own painted aim, its mouth where its own middle bolt ends', () => {
    const strong = l.stronger!;
    for (const rad of [-l.handOverRad, 0, l.restRad, l.handOverRad]) {
      const plain = bowAt(l, rad, 0), dread = bowAt(l, rad, 0, rad, true);
      expect(dread.frame).toBe(strong.crankTurn[0]);
      expect(plain.frame).toBe(l.crankTurn[0]);
      expect(dread.rot).toBeCloseTo(rad - strong.level.paintedRad, 9);
      expect([dread.dx, dread.dy]).toEqual([0, 0]);
    }
    const s = shoulderOf(l, BRACE_FRAME), m = mouthOf(l, strong.level.paintedRad, true);
    expect(Math.abs(m[0] - (s[0] + strong.level.mouthL[0]!))).toBeLessThan(EPS);
    expect(Math.abs(m[1] - (s[1] + strong.level.mouthL[1]!))).toBeLessThan(EPS);
    // past the hand-over: its own layer of a steep aim down; AT the hand-over its mouth lies where the level layer's lay
    const past = bowAt(l, l.handOverRad + l.easeRad, 0, l.handOverRad + l.easeRad, true);
    expect(past.frame).toBe(STRONGER_DOWN_FRAME);
    expect(past.rot).toBeCloseTo(l.handOverRad + l.easeRad - strong.down.paintedRad, 9);
    const before = bowAt(l, l.handOverRad, 0, l.handOverRad, true), after = bowAt(l, l.handOverRad, 0, l.handOverRad + EPS, true);
    expect(after.frame).toBe(STRONGER_DOWN_FRAME);
    expect(Math.abs(after.mouth[0] - before.mouth[0])).toBeLessThan(EPS);
    expect(Math.abs(after.mouth[1] - before.mouth[1])).toBeLessThan(EPS);
  });
});
