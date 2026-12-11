// THE FIELD'S NUMBERS AND HEALTH MARK, WHAT field.test.ts LEFT UNASKED (src/world/marks/field.ts): how many
// digits a number has, the path of a number to the figure, when the field's pictures are "there", half the
// health mark's breadth, and how faint the mark of a body that cannot be aimed at is.
//
// FOUND BY THE MUTATION SWEEP (MARKS 213's map, judged in MARKS 214; out/work/marks/a20/results/
// field.ts.jsonl): of 165 changed copies of field.ts, 28 passed every fast test of the marks' list that reaches
// the file. Among them:
//   - the count of a number's digits with `Math.floor` turned to `Math.ceil`: a number of the nineties
//     (91 to 99, 991 to 999 ...) would be laid with one digit too many. field.test.ts asks 0, 9.9, 10, 407 and
//     12345, on which the two agree.
//   - the path: `RISE_OF_SIZE` and `CLEAR_OF_DIGIT` changed, `*` turned to `/` at the rise, at the digit's
//     height and at the clearing, `size2 > 0` turned to "always", to `>= 0` and to `> 1`, and the `0` of a
//     body with no health mark turned to 1. field.test.ts asks the path by "higher", "lower" and "clear of".
//   - `fieldPictures`: `&&` turned to `||`, and the digit 0 turned to the digit 1: a pack with the digits and
//     no health mark, or the mark and no digit, was asked by no test.
//   - `paintHealth`: its `false` where the track is not held turned to `true`.
//   - `healthHalfWideL`: every change (only the slow tests of an elite's cue reach it).
//   - `UNTARGETABLE_STRENGTH` changed: field.test.ts asks "above nothing and under one".
//
// THE LAW ASKED is the file's own word: of the number, "Each digit is laid ... its anchor (the cell's middle)
// a step of the em from the next ... No sign, no comma"; of its path, \"the stand-in starts two of the item's
// `size` over the body, or clear of the health mark's top by three quarters of a digit's height where that is
// higher, rises as far again over its life and thins by the square of the share spent. The painted number
// takes the same path, so that the painted digits change the look of a number and not where it is\"; \"`size2`
// is the top of the body's health mark over its place (0 for a body with none)\"; \"True where the pack held
// has the field's pictures\"; \"False where the pack held has no such pictures (nothing is laid)\"; \"half the
// track's width at `scaleFor(the part, the radius)`. 0 where the pack held has no such picture\"; and \"the
// painted mark of such a body is as faint as the stand-in's\". So the stand-in's own shares are read BY NAME
// (src/scenes/level/standin-style.ts, `RATIO.numberRise`, `RATIO.numberClear`, `ALPHA.untargetable`) and the
// painted path is asked to be that path.
//
// MEASURED (out/work/marks/a20, scratch; Dec 10, 2026): of the 28 that passed, this file fails 24. THE FOUR
// THAT LIVE, and why no clause chases them: `treatment !== undefined` to "always" (l.77): a style with no
// treatment finds no colour either way; `it.size * EM_OF_SIZE_NO_SCREEN` with `/` (l.107): the share is one;
// `radius > 0` to `>= 0` in healthTopL and in healthHalfWideL (l.165, l.176): no radius gives 0 either way.
// One copy more ran out of time in the list (the digits' loop with `/` turned to `*` never ends).
// THE SLOW TESTS that reach three of the four (marks.test.ts; for l.176 also coming-corner, coming,
// quake-wired and ring-fence-wired) were asked of them and fail none; l.165 is reached by no slow test.
//
// NO PAINTER IS CHANGED: a held law, not a cure. Green at its first run. The pack, its sizes in pixels, the places, the bodies' sizes
// and the screen are the test's own and no number of the game.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { settingNumber } from '../../../src/data/index';
import { ALPHA, RATIO } from '../../../src/scenes/level/standin-style';
import { FLAG } from '../../../src/world/index';
import { drop, hold, type FrameInfo, type PackJson } from '../../../src/world/sheets/pack';
import { installField } from '../../../src/world/marks/index';
import { DIGIT_FRAMES, DIGIT_TALL_OF_EM, FIELD_PART, FIELD_UNIT_SETTING, HEALTH_FRAMES, NUMBER_STYLES, STEP_OF_EM, UNTARGETABLE_STRENGTH, faceOf, fieldPictures, health, healthHalfWideL, number, numberEmL, paintHealth } from '../../../src/world/marks/field';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

const ROOT = join(__dirname, '../../..');
interface Picture { frame: string; x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number }
function recorder(extra: Partial<WorldSink> = {}): { sink: WorldSink; pictures: Picture[] } {
  const pictures: Picture[] = [];
  const sink: WorldSink = {
    add() { throw new Error('the field\'s painters lay pictures only'); },
    picture(frame, x, y, sx, sy, rot, tint, alpha) { pictures.push({ frame, x, y, sx, sy, rot, tint, alpha }); },
    ...extra,
  };
  return { sink, pictures };
}
function item(over: Partial<WorldItem>): WorldItem {
  return { kind: 'number', id: 1, x: 0, y: 0, x2: 0, y2: 0, size: 1, size2: 0, angle: 0, arc: 0, facing: 1, look: '', form: '', t: 0, value: 0, flags: 0, ...over };
}

// A pack of the test's own in the packer's shape (as field.test.ts builds its own): the sizes in pixels are
// the test's, the painter must read every size off the frame.
const UNIT_PX = 50;
const unitL = settingNumber(FIELD_UNIT_SETTING);
const px = (n: number): number => (n / UNIT_PX) * unitL;
const frameOf = (w: number, h: number, ax: number, ay: number): FrameInfo => ({ sheet: 0, x: 0, y: 0, w, h, wL: px(w), hL: px(h), ax, ay });
const DIGITS: Record<string, FrameInfo> = Object.fromEntries(DIGIT_FRAMES.map((name, d) => [name, frameOf(30 + d, 40, 0.5, 0.5)]));
const MARK: Record<string, FrameInfo> = {
  [HEALTH_FRAMES.track]: frameOf(160, 30, 0.5, 0.48),
  [HEALTH_FRAMES.fill]: frameOf(140, 16, 0, 0.5),
  [HEALTH_FRAMES.rim]: frameOf(160, 30, 0.5, 0.48),
};
const packOf = (frames: Record<string, FrameInfo>): PackJson => ({
  pack: 'test-field-path', packer: 1, format: 'png', pxPerL: UNIT_PX / unitL, sheets: [],
  parts: { [FIELD_PART]: { sizeL: unitL, unitL, setting: FIELD_UNIT_SETTING, pxPerL: UNIT_PX / unitL } },
  frames, looks: [], sources: {}, originals: {}, memoryBytes: 0,
});
const less = (frames: Record<string, FrameInfo>, gone: string): Record<string, FrameInfo> =>
  Object.fromEntries(Object.entries(frames).filter(([name]) => name !== gone));
/** Holds a pack for the time of `ask`, and drops it whatever comes. */
function held<T>(frames: Record<string, FrameInfo>, ask: () => T): T {
  const pack = packOf(frames);
  hold(pack);
  try {
    return ask();
  } finally {
    drop(pack);
  }
}
const WHOLE = { ...DIGITS, ...MARK };
/** The test's own screen: a point in L and the two sizes of a number in points. */
const SCREEN = { pointL: 0.02, numbersPt: { big: 22, plain: 18 } };
const CLOSE = 9;

describe('the field\'s numbers and health mark, what was left unasked (field.ts)', () => {
  it('holds no pack before and after each clause', () => {
    expect(fieldPictures()).toBe(false);
    expect(held(WHOLE, () => fieldPictures())).toBe(true);
    expect(fieldPictures()).toBe(false);
  });

  it('a number has as many digits as it is written with, the nineties too: its own digits in order, a step of the em apart, their middle on its place', () => {
    held(WHOLE, () => {
      const values = [0, 9, 10, 19, 90, 91, 95, 99, 100, 101, 909, 990, 991, 999, 1000, 9999, 10000, 99999, 123456];
      for (const value of values) {
        const { sink, pictures } = recorder(SCREEN);
        const it0 = item({ x: 3, y: -2, value, size: 0.5 });
        number(it0, sink);
        const written = String(value);
        expect(pictures.length, `${value}`).toBe(written.length);
        const byX = [...pictures].sort((a, b) => a.x - b.x);
        expect(byX.map((p) => p.frame), `${value}`).toEqual([...written].map((d) => DIGIT_FRAMES[Number(d)]));
        const step = numberEmL(it0, sink) * STEP_OF_EM;
        expect(step).toBeGreaterThan(0);
        byX.forEach((p, i) => expect(p.x, `${value}, digit ${i}`).toBeCloseTo(3 + (i - (written.length - 1) / 2) * step, CLOSE));
      }
    });
  });

  // The stand-in's path, by the names of its own shares: the start over the body, the clearing of a health
  // mark's top, the rise over its life.
  const pathY = (it0: WorldItem, tall: number): number => {
    const rise = it0.size * RATIO.numberRise;
    return it0.y - Math.max(rise, it0.size2 > 0 ? it0.size2 + tall * RATIO.numberClear : 0) - rise * it0.t;
  };
  const SHARES = [0, 0.25, 0.5, 1];
  /** Bodies' sizes of the test's own: a small one (its rise under a digit's clearing, and under one), and larger. */
  const SMALL = 0.05;
  const SIZES = [SMALL, 0.36, 1.4];
  /** Tops of a health mark over the body's place: none, a low one, one under one, one over one. */
  const TOPS = [0, 0.01, 0.4, 2.5];

  it('the painted number takes the stand-in\'s path to the figure: over the body by its rise, or clear of the health mark\'s top where that is higher, rising as far again, thinning by the square of the share spent', () => {
    held(WHOLE, () => {
      let higher = 0;
      let lower = 0;
      for (const big of [false, true]) {
        for (const size of SIZES) {
          for (const size2 of TOPS) {
            for (const t of SHARES) {
              const { sink, pictures } = recorder(SCREEN);
              const it0 = item({ x: 1, y: 10, value: 58, size, size2, t, flags: big ? FLAG.big : 0 });
              number(it0, sink);
              const tall = numberEmL(it0, sink) * DIGIT_TALL_OF_EM;
              const said = `size ${size}, top ${size2}, share ${t}, ${big ? 'big' : 'plain'}`;
              expect(pictures.length, said).toBe(2);
              for (const p of pictures) {
                expect(p.y, said).toBeCloseTo(pathY(it0, tall), CLOSE);
                expect(p.alpha, said).toBeCloseTo(1 - t * t, CLOSE);
              }
              if (size2 > 0 && size2 + tall * RATIO.numberClear > size * RATIO.numberRise) higher++;
              else lower++;
            }
          }
        }
      }
      // The test asks both: a mark's top that lifts the number, and one that does not.
      expect(higher).toBeGreaterThan(0);
      expect(lower).toBeGreaterThan(0);
    });
  });

  it('a body with no health mark clears nothing: a small body\'s number starts at its own rise, though a digit\'s clearing is more', () => {
    held(WHOLE, () => {
      const { sink, pictures } = recorder(SCREEN);
      const it0 = item({ y: 10, value: 7, size: SMALL, size2: 0, t: 0 });
      number(it0, sink);
      const tall = numberEmL(it0, sink) * DIGIT_TALL_OF_EM;
      const rise = SMALL * RATIO.numberRise;
      // The case is what it says: the rise is less than a digit's clearing, and less than one.
      expect(rise).toBeLessThan(tall * RATIO.numberClear);
      expect(rise).toBeLessThan(1);
      expect(pictures[0]!.y).toBeCloseTo(10 - rise, CLOSE);
    });
  });

  it('a health mark\'s top under one lifts the number as any other: clear of it by the stand-in\'s share of a digit\'s height', () => {
    held(WHOLE, () => {
      const top = 0.4;
      const { sink, pictures } = recorder(SCREEN);
      const it0 = item({ y: 10, value: 7, size: SMALL, size2: top, t: 0 });
      number(it0, sink);
      const tall = numberEmL(it0, sink) * DIGIT_TALL_OF_EM;
      expect(top).toBeLessThan(1);
      expect(top + tall * RATIO.numberClear).toBeGreaterThan(SMALL * RATIO.numberRise);
      expect(pictures[0]!.y).toBeCloseTo(10 - (top + tall * RATIO.numberClear), CLOSE);
      // Three quarters of a digit, not the digit over three quarters: the two differ.
      expect(tall * RATIO.numberClear).not.toBeCloseTo(tall / RATIO.numberClear, CLOSE);
    });
  });

  it.each([
    ['the digits and no health mark', DIGITS],
    ['the health mark and no digit', MARK],
    ['every picture but the digit 0', less(WHOLE, DIGIT_FRAMES[0]!)],
    ['every picture but the mark\'s track', less(WHOLE, HEALTH_FRAMES.track)],
  ] as const)('the field\'s pictures are not there in a pack with %s: nothing is registered', (_name, frames) => {
    held(frames, () => {
      expect(fieldPictures()).toBe(false);
      const seen: string[] = [];
      expect(installField((kind, look, form) => { seen.push(`${kind}|${look}|${form}`); })).toBe(false);
      expect(seen).toEqual([]);
    });
  });

  it('a health mark whose track is not held is not laid, and says so, though its fill and rim are held', () => {
    held(less(WHOLE, HEALTH_FRAMES.track), () => {
      const { sink, pictures } = recorder();
      expect(paintHealth(sink, 4, -3, unitL, 0.6)).toBe(false);
      expect(pictures).toEqual([]);
      expect(() => health(item({ size: unitL, value: 0.6 }), sink)).not.toThrow();
      expect(pictures).toEqual([]);
    });
  });

  it('half the health mark\'s breadth is half the track as it is laid, for a small body too; none for no radius and with no pack', () => {
    for (const radius of [0, 0.3, unitL]) expect(healthHalfWideL(radius), `no pack, ${radius}`).toBe(0);
    held(WHOLE, () => {
      const track = MARK[HEALTH_FRAMES.track]!;
      const radii = [0.3, 0.5, unitL, unitL * 2.5];
      expect(Math.min(...radii)).toBeLessThan(1);
      for (const radius of radii) {
        const { sink, pictures } = recorder();
        expect(paintHealth(sink, 0, 0, radius, 1)).toBe(true);
        const laid = pictures[0]!;
        expect(laid.frame).toBe(HEALTH_FRAMES.track);
        // Nothing is turned: the track's breadth is above nothing.
        expect(laid.sx).toBeGreaterThan(0);
        expect(healthHalfWideL(radius), `${radius}`).toBeCloseTo(laid.sx / 2, CLOSE);
        expect(healthHalfWideL(radius), `${radius}`).toBeCloseTo((track.wL * radius) / unitL / 2, CLOSE);
        expect(healthHalfWideL(radius)).toBeGreaterThan(0);
      }
      expect(healthHalfWideL(0)).toBe(0);
      expect(healthHalfWideL(-1)).toBe(0);
    });
  });

  it('the mark of a body that cannot be aimed at is as faint as the stand-in\'s, and the others whole', () => {
    expect(UNTARGETABLE_STRENGTH).toBe(ALPHA.untargetable);
    held(WHOLE, () => {
      const faint = recorder();
      health(item({ x: 2, y: 5, size: unitL, value: 0.6, flags: FLAG.untargetable }), faint.sink);
      expect(faint.pictures.length).toBeGreaterThan(0);
      for (const p of faint.pictures) expect(p.alpha).toBe(ALPHA.untargetable);
      const plain = recorder();
      health(item({ x: 2, y: 5, size: unitL, value: 0.6 }), plain.sink);
      for (const p of plain.pictures) expect(p.alpha).toBe(1);
    });
  });

  it('the face of a number is the data\'s own colour of its style, read as the six figures it is written with', () => {
    const data = JSON.parse(readFileSync(join(ROOT, 'src/data/ui/styles.json'), 'utf8')) as { styles: Record<string, { treatment?: string }>; treatments: Record<string, { color?: string }> };
    for (const style of Object.values(NUMBER_STYLES)) {
      const colour = data.treatments[data.styles[style]!.treatment!]!.color!;
      expect(colour, style).toMatch(/^#[0-9a-fA-F]{6}$/);
      expect(faceOf(style), style).toBe(Number(`0x${colour.slice(1)}`));
    }
  });
});
