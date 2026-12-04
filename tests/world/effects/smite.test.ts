// The spark of a hit that took the Smite bonus: "a short burst of rays at the hit"
// (game-plan/GAME-PLAN-systems.md l.177): the gold starburst of the rings' part laid on the body that was hit,
// where a plain spark stands, shooting out and gone before the spark's life ends; a function of the item alone.
import { describe, expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { settingNumber } from '../../../src/data/index';
import type { EffectSettings, FrameBook } from '../../../src/world/effects/steel';
import { LOOK } from '../../../src/world/effects/steel';
import { REDUCE_MOTION, RINGS_PART, RINGS_PART_SETTING } from '../../../src/world/effects/rings';
import { SMITE, SMITE_FRAME, SMITE_LOOK, smiteSpark } from '../../../src/world/effects/smite';
import { paintedForL } from '../../../src/world/effects/index';
import ringsPart from '../../../assets-src/fx-rings/part.json';
import pieces from '../../../assets-src/fx-rings/pieces/index.json';

type Laid = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number; add: boolean };
const bright = (): EffectSettings => ({ blood: true, brightness: 1 });
const dim = (): EffectSettings => ({ blood: true, brightness: 0.5 });
const UNIT = paintedForL();
// the rings' pieces as the pack gives them: in L by the part's own size
const perPx = settingNumber(RINGS_PART_SETTING) / ringsPart.size.px;
const book: FrameBook = (name) => {
  if (name !== SMITE_FRAME) return null;
  const [w, h] = pieces.sizePx.burst as [number, number];
  return { wL: w * perPx, hL: h * perPx, ax: 0.5, ay: 0.5 };
};
const item = (over: Partial<WorldItem>): WorldItem => ({ kind: 'spark', id: 1, x: 3, y: 4, x2: 0, y2: 0, size: 0.2, size2: 0, angle: 0, arc: 0, facing: 1, look: SMITE, form: '', t: 0, value: 0, flags: 0, ...over } as WorldItem);
function run(it0: WorldItem, settings: () => EffectSettings = bright, books: FrameBook = book, now = 0): Laid[] {
  const laid: Laid[] = [];
  smiteSpark(books, settings, UNIT)(it0, {
    now,
    add: () => { throw new Error('the rays lay no stand-in shape'); },
    picture: (frame, x, y, sx, sy, rot, tint, alpha, _ax, _ay, add) => { laid.push({ frame, x, y, sx, sy, rot, tint, alpha, add: add === true }); },
  });
  return laid;
}

describe('the Smite\'s rays', () => {
  it('answers the look the scene names and lays one piece of the rings\' part: the gold starburst', () => {
    expect(SMITE).toBe('smite');
    expect(SMITE_FRAME).toBe(`${RINGS_PART}/burst`);
    expect(ringsPart.frames.map((f) => f.name)).toContain('burst');
    const laid = run(item({ t: 0.1 }));
    expect(laid.length).toBe(1);
    expect(laid[0]!.frame).toBe(SMITE_FRAME);
    expect(laid[0]!.tint).toBe(0xffffff);   // the gold as it is painted
  });
  it('is light on the body: where a plain spark stands, above the hit\'s place, never at the feet', () => {
    const p = run(item({ t: 0 }))[0]!;
    expect(p.add).toBe(true);
    expect(p.x).toBe(3);
    expect(p.y).toBeCloseTo(4 - UNIT * LOOK.hitLift, 12);
  });
  it('shoots out: smallest on the tick of the hit, its whole width from `out` of the life on, and never larger than painted', () => {
    const at = (t: number): number => run(item({ t }))[0]!.sx;
    const whole = SMITE_LOOK.across * UNIT;
    expect(at(0)).toBeCloseTo(whole * SMITE_LOOK.from, 12);
    expect(at(SMITE_LOOK.out / 2)).toBeGreaterThan(at(0));
    expect(at(SMITE_LOOK.out / 2)).toBeLessThan(at(SMITE_LOOK.out));
    expect(at(SMITE_LOOK.out)).toBeCloseTo(whole, 12);
    expect(at((SMITE_LOOK.out + SMITE_LOOK.ends) / 2)).toBeCloseTo(whole, 12);
    expect(whole).toBeLessThanOrEqual(book(SMITE_FRAME)!.wL);
    // a book that holds the piece smaller: laid as large as it is held, no larger
    const small: FrameBook = (name) => (name === SMITE_FRAME ? { wL: whole / 2, hL: whole / 2, ax: 0.5, ay: 0.5 } : null);
    expect(run(item({ t: SMITE_LOOK.out }), bright, small)[0]!.sx).toBeCloseTo(whole / 2, 12);
  });
  it('under Reduce Motion does not shoot out: its whole width from the tick of the hit, the same place, turn and fade as without it', () => {
    const whole = SMITE_LOOK.across * UNIT;
    for (const t of [0, SMITE_LOOK.out / 4, SMITE_LOOK.out / 2, SMITE_LOOK.out, (SMITE_LOOK.out + SMITE_LOOK.ends) / 2]) {
      const [moving] = run(item({ t }));
      const [still] = run(item({ t, flags: REDUCE_MOTION }));
      expect(still!.sx).toBeCloseTo(whole, 12);
      expect({ ...still!, sx: 0, sy: 0 }).toEqual({ ...moving!, sx: 0, sy: 0 });
    }
    expect(run(item({ t: SMITE_LOOK.ends, flags: REDUCE_MOTION }))).toEqual([]);
  });
  it('keeps the piece\'s own shape', () => {
    const p = run(item({ t: 0.3 }))[0]!;
    const f = book(SMITE_FRAME)!;
    expect(p.sy / p.sx).toBeCloseTo(f.hL / f.wL, 12);
  });
  it('is a short burst: whole on the tick of the hit, fainter with every share, gone before the spark\'s life ends', () => {
    const at = (t: number): number => run(item({ t }))[0]?.alpha ?? 0;
    expect(at(0)).toBe(1);
    let before = at(0);
    for (const t of [0.1, 0.2, 0.35, 0.5, 0.65, 0.8]) { expect(at(t), `at ${t}`).toBeLessThan(before); before = at(t); }
    expect(SMITE_LOOK.ends).toBeLessThan(1);
    expect(run(item({ t: SMITE_LOOK.ends }))).toEqual([]);
    expect(run(item({ t: 1 }))).toEqual([]);
  });
  it('dims with the brightness of the player\'s effects', () => {
    expect(run(item({ t: 0.2 }), dim)[0]!.alpha).toBeCloseTo(run(item({ t: 0.2 }))[0]!.alpha * 0.5, 12);
  });
  it('turns by the item\'s id alone, to one of the picked turns: two hits on one body do not lie rib on rib', () => {
    const turns = new Set<number>();
    for (let id = 1; id <= 60; id++) {
      const rot = run(item({ id, t: 0.1 }))[0]!.rot;
      expect(Number.isInteger(Math.round((rot / (2 * Math.PI)) * SMITE_LOOK.turns * 1e9) / 1e9)).toBe(true);
      turns.add(Math.round((rot / (2 * Math.PI)) * SMITE_LOOK.turns));
    }
    expect(turns.size).toBeGreaterThan(SMITE_LOOK.turns / 2);
  });
  it('is a function of the item alone: the same twice, whatever the sink\'s clock says, and not of the blow\'s way', () => {
    const a = run(item({ id: 9, t: 0.3 }), bright, book, 0);
    expect(run(item({ id: 9, t: 0.3 }), bright, book, 123456)).toEqual(a);
    expect(run(item({ id: 9, t: 0.3, angle: 2 }), bright, book, 0)).toEqual(a);
  });
  it('lays nothing where the pack does not hold the piece', () => {
    expect(run(item({ t: 0.1 }), bright, () => null)).toEqual([]);
  });
});
