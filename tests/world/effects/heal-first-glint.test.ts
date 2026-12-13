// A GLINT OF A HEAL GROWS IN (the keeper's row O3435, his pick 1648 of Dec 12, 2026, 8:28 PM MT: "THE FIRST GLINT OF
// A HEAL STANDS WHOLE ON THE HEAL'S FIRST TICK, WITH NO GROWING IN (RINGS.healGlints)"; the fourth fault at the foot
// of my leaf of O2821, which the lead's fx157 set apart: "not of this cure: a row of its own through the keeper").
// The fault is a pop: on the tick a heal begins, the largest piece of it stands at its whole size where nothing
// stood the tick before. Held here, on what the painter LAYS (a painter is a function of its item; nothing of the
// rules is read or changed): a glint is small where it is first seen and grows, never shrinking, to the size its
// table names; it reaches that size early in its own life and holds it; under Reduce Motion nothing grows (a
// growing is a motion: there it stands whole from its birth, as before); the motes are not touched.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { settingNumber } from '../../../src/data/index';
import type { EffectSettings, FrameBook } from '../../../src/world/effects/steel';
import { REDUCE_MOTION, RINGS, RINGS_PART, RINGS_PART_SETTING, ringLight } from '../../../src/world/effects/rings';
import part from '../../../assets-src/fx-rings/part.json';
import pieces from '../../../assets-src/fx-rings/pieces/index.json';

/** The time limit of every test of this file, in milliseconds: it reads carried files (the lead's rule of Dec 4, 2026, 1:22 AM MT: at least 60,000). */
const CARRIED_FILE_MS = 60_000;
vi.setConfig({ testTimeout: CARRIED_FILE_MS });

/** A piece as it is laid: its place across, its height and its opacity. */
type Laid = { frame: string; x: number; sy: number; alpha: number };
const UNIT = settingNumber(RINGS_PART_SETTING);
const perPx = UNIT / part.size.px;
const book: FrameBook = (name) => {
  const piece = name.slice(RINGS_PART.length + 1) as keyof typeof pieces.sizePx;
  const s = pieces.sizePx[piece];
  if (!name.startsWith(`${RINGS_PART}/`) || !s) return null;
  const [x0, y0, x1, y1] = pieces.pieces[piece].paintBox as [number, number, number, number];
  return { wL: s[0]! * perPx, hL: s[1]! * perPx, ax: (part.anchor[0]! - x0) / (x1 - x0), ay: (part.anchor[1]! - y0) / (y1 - y0) };
};
const bright = (): EffectSettings => ({ blood: true, brightness: 1 });
const item = (over: Partial<WorldItem>): WorldItem => ({ kind: 'ring', id: 1, x: 0, y: 0, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: 'heal', form: '', t: 0, value: 0, flags: 0, ...over } as WorldItem);
// the test's own place for the heal in the field, in L: no number of the game; any place serves, the clauses below read places off it alone
const X = 3, Y = 4;
function heal(t: number, flags = 0): Laid[] {
  const laid: Laid[] = [];
  ringLight('heal', book, bright, UNIT)(item({ x: X, y: Y, size: UNIT, t, flags }), {
    now: 0,
    add: () => { throw new Error('a heal lays no stand-in shape'); },
    picture: (frame, x, _y, _sx, sy, _rot, _tint, alpha) => { laid.push({ frame, x, sy, alpha }); },
  });
  return laid;
}
/** Every tick-like share of the life, its end left out (nothing is laid at the end). */
const STEPS = 60;
const SHARES = Array.from({ length: STEPS }, (_, i) => i / STEPS);
const GLINT = `${RINGS_PART}/pickup`, MOTE = `${RINGS_PART}/spark`;

// THE TEST'S OWN BOUNDS, nothing of the game: what "grows in" is held to mean.
/** Where it is first seen, a glint stands under this share of the height it reaches. */
const SMALL_AT_BIRTH = 0.5;
/** From this share of its own life on, a glint stands at the height its table names. */
const GROWN_BY = 1 / 3;
/** Two heights are one within this (floating point). */
const EVEN = 1e-9;

/** The height the table names for a glint: `across` of the item's size wide, in the piece's own shape. */
const glintFacts = book(GLINT)!;
const WHOLE = (UNIT * RINGS.healGlints.across * glintFacts.hL) / glintFacts.wL;
/** The share of a heal's life one glint lives (rings.ts, motes: each is born `stagger` apart at the most and lives the rest). */
const OWN = 1 - RINGS.healGlints.stagger;

/** Every piece of one frame over the life, a list a place across (a piece keeps its place across from its birth to its end): [share, piece]. */
function lives(frame: string, flags: number): [number, Laid][][] {
  const by = new Map<number, [number, Laid][]>();
  for (const t of SHARES) for (const p of heal(t, flags).filter((q) => q.frame === frame)) {
    const key = Math.round(p.x * 1e9);
    by.set(key, [...(by.get(key) ?? []), [t, p]]);
  }
  return [...by.values()].sort((a, b) => a[0]![0] - b[0]![0]);
}

describe('a glint of a heal grows in: none stands whole where nothing stood the tick before (O3435)', () => {
  it('what the clauses stand on: a heal lays as many glints as its table names, each at a place across of its own, each shown where it is first seen; the first is laid on the heal\'s first tick', () => {
    const glints = lives(GLINT, 0);
    expect(glints.length).toBe(RINGS.healGlints.count);
    for (const life of glints) expect(life[0]![1].alpha).toBeGreaterThan(0);
    expect(glints[0]![0]![0]).toBe(0);
    expect(WHOLE).toBeGreaterThan(0);
  });
  it('THE FAULT: on the heal\'s first tick its first glint is laid small, under half the height it reaches', () => {
    const first = heal(0).filter((p) => p.frame === GLINT);
    expect(first.length).toBe(1);
    expect(first[0]!.sy, `the first glint's height on the first tick, in L (the height it reaches: ${WHOLE})`).toBeLessThan(WHOLE * SMALL_AT_BIRTH);
  });
  it('every glint is small where it is first seen and grows from there: its height never falls before it is whole', () => {
    for (const [i, life] of lives(GLINT, 0).entries()) {
      expect(life[0]![1].sy, `glint ${i} where it is first seen, at ${life[0]![0]} of the heal's life`).toBeLessThan(WHOLE * SMALL_AT_BIRTH);
      let last = 0;
      for (const [t, p] of life) {
        expect(p.sy, `glint ${i} at ${t} of the heal's life`).toBeGreaterThanOrEqual(last - EVEN);
        last = p.sy;
      }
    }
  });
  it('THE CONTROL: the cure shrinks nothing: every glint stands at the height its table names from a third of its own life to its end, and never over it', () => {
    for (const [i, life] of lives(GLINT, 0).entries()) {
      const born = life[0]![0];
      let held = 0;
      for (const [t, p] of life) {
        expect(p.sy, `glint ${i} at ${t}`).toBeLessThanOrEqual(WHOLE + EVEN);
        if (t - born >= GROWN_BY * OWN) { held++; expect(p.sy, `glint ${i} at ${t} of the heal's life, born at ${born}`).toBeCloseTo(WHOLE, 9); }
      }
      expect(held, `glint ${i}: shares at which it is held whole`).toBeGreaterThan(1);
    }
  });
  it('THE CONTROL: under Reduce Motion nothing grows: every glint stands at the height its table names from where it is first seen', () => {
    const glints = lives(GLINT, REDUCE_MOTION);
    expect(glints.length).toBe(RINGS.healGlints.count);
    for (const [i, life] of glints.entries()) for (const [t, p] of life) expect(p.sy, `glint ${i} at ${t}, standing still`).toBeCloseTo(WHOLE, 9);
  });
  it('THE CONTROL: the cure is the glints\' alone: a mote of the heal has one height at every share of its life, moving and standing still', () => {
    for (const flags of [0, REDUCE_MOTION]) {
      const motes = lives(MOTE, flags);
      expect(motes.length).toBe(RINGS.heal.count);
      for (const life of motes) for (const [, p] of life) expect(p.sy).toBeCloseTo(life[0]![1].sy, 9);
    }
  });
});
