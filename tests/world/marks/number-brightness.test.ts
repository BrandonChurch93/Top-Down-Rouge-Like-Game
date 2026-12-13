// THE EFFECT BRIGHTNESS SLIDER LEAVES A HIT'S NUMBER AS IT IS (work/OWED.md row O870).
//
// game-plan/GAME-PLAN-settings.md l.34, the row `vfx_brightness_pct`: "Dims player weapon, explosion and
// mutation layers without dimming enemy danger marks ...". A hit's number is none of the layers the row
// names. The manager asked (work/manager/BUILD-36B.md, point 3 (b)) whether the slider dims the numbers; the
// effects' painter measured on the built page that it does not, and the lead took that: nothing was built.
// Until this file the answer stood by reading alone: no file of src/world/marks reads the slider, and no test
// of main said so in words.
//
// A HOLDING case of the game as built and as ruled: green on main. TO UNDO: the day the plan's row names the
// numbers among the layers the slider dims, this case turns in the rev that builds it.
//
// HOW: the row `number` as the world installs it (src/world/marks/index.ts, `installField`), painted over a
// pack of the test's own held by hand (as tests/world/marks/field.test.ts holds one: no carried file and no
// original is read), into a sink that keeps what is laid. The slider reaches a painter by two doors: the
// sink's own `brightnessPct` (src/contracts/world.ts) and the older word `setEffects` (src/world/effects/
// said.ts). Each value the slider's row can take, from its least to its most (src/ui/settings-rows.ts, read
// from the plan's table), is handed by both doors at once; the number laid is the number laid with nothing
// handed, to the frame, the place, the size, the tint and the alpha. No number of the game is typed: the
// sizes of the pictures and the hits' values are the test's own.
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { settingFlag, settingNumber } from '../../../src/data/index';
import { settingRow } from '../../../src/ui/settings-rows';
import type { RangeRow } from '../../../src/ui/settings-rows';
import { FLAG } from '../../../src/world/index';
import { effects, setEffects } from '../../../src/world/effects/said';
import { drop, hold, type FrameInfo, type PackJson } from '../../../src/world/sheets/pack';
import { installField } from '../../../src/world/marks/index';
import { DIGIT_FRAMES, FIELD_PART, FIELD_UNIT_SETTING, HEALTH_FRAMES, fieldNumbers } from '../../../src/world/marks/field';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** The slider's own name in the data and in the plan's table. */
const SLIDER = 'vfx_brightness_pct';

interface Picture { frame: string; x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number; ax: number | undefined; ay: number | undefined; add: boolean }

function recorder(extra: Partial<WorldSink> = {}): { sink: WorldSink; pictures: Picture[] } {
  const pictures: Picture[] = [];
  const sink: WorldSink = {
    add() { throw new Error('the field\'s painters lay pictures only'); },
    picture(frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add = false) { pictures.push({ frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add }); },
    ...extra,
  };
  return { sink, pictures };
}

function item(over: Partial<WorldItem>): WorldItem {
  return { kind: 'number', id: 1, x: 0, y: 0, x2: 0, y2: 0, size: 1, size2: 0, angle: 0, arc: 0, facing: 1, look: '', form: '', t: 0, value: 0, flags: 0, ...over };
}

// A pack of the test's own, in the shape the packer writes (as tests/world/marks/field.test.ts lays it): the
// sizes in pixels are the test's, not the game's.
const UNIT_PX = 50;
const unitL = settingNumber(FIELD_UNIT_SETTING);
const px = (n: number): number => (n / UNIT_PX) * unitL;
const frameOf = (w: number, h: number, ax: number, ay: number): FrameInfo => ({ sheet: 0, x: 0, y: 0, w, h, wL: px(w), hL: px(h), ax, ay });
const FRAMES: Record<string, FrameInfo> = {
  ...Object.fromEntries(DIGIT_FRAMES.map((name, d) => [name, frameOf(30 + d, 40, 0.5, 0.5)])),
  [HEALTH_FRAMES.track]: frameOf(160, 30, 0.5, 0.48),
  [HEALTH_FRAMES.fill]: frameOf(140, 16, 0, 0.5),
  [HEALTH_FRAMES.rim]: frameOf(160, 30, 0.5, 0.48),
};
const PACK: PackJson = {
  pack: 'test-number-brightness', packer: 1, format: 'png', pxPerL: UNIT_PX / unitL, sheets: [],
  parts: { [FIELD_PART]: { sizeL: unitL, unitL, setting: FIELD_UNIT_SETTING, pxPerL: UNIT_PX / unitL } },
  frames: FRAMES, looks: [], sources: {}, originals: {}, memoryBytes: 0,
};
/** A window of the test's own: a point of the screen in L and the two heights of a number in points. */
const SCREEN = { pointL: 0.02, numbersPt: { big: 22, plain: 18 } };
/** The hits of the test: a plain one and a big one, each new and half through its life, one over a health mark. The values are the test's. */
const HITS: readonly Partial<WorldItem>[] = [
  { x: 3, y: -2, value: 407, size: 0.5 },
  { x: 3, y: -2, value: 407, size: 0.5, t: 0.5 },
  { x: -1, y: 4, value: 12345, size: 1, flags: FLAG.big },
  { x: -1, y: 4, value: 12345, size: 1, flags: FLAG.big, t: 0.5, size2: 0.25 },
];

/** Every value the slider's row can take, from its least to its most, by its own step. */
function valuesOfSlider(): number[] {
  const row = settingRow(SLIDER);
  if (row === null || row.kind !== 'range') throw new Error(`${SLIDER} is no slider in the plan's table`);
  const range: RangeRow = row;
  const steps = Math.round((range.most - range.least) / range.step);
  return Array.from({ length: steps + 1 }, (_, k) => range.least + k * range.step);
}

describe('the Effect brightness slider and a hit\'s number (GAME-PLAN-settings.md l.34)', () => {
  let paintNumber: WorldPainter;
  const start = settingNumber(SLIDER);
  const blood = settingFlag('blood_effects');

  beforeAll(() => {
    hold(PACK);
    const got: WorldPainter[] = [];
    expect(installField((kind, _look, _form, painter) => { if (kind === 'number') got.push(painter); })).toBe(true);
    expect(got).toHaveLength(1);
    paintNumber = got[0]!;
  });
  afterEach(() => setEffects(blood, start));
  afterAll(() => drop(PACK));

  /** The hits painted into a sink of the window with this more handed. */
  function laid(extra: Partial<WorldSink>): Picture[][] {
    return HITS.map((hit) => {
      const { sink, pictures } = recorder({ ...SCREEN, ...extra });
      paintNumber(item(hit), sink);
      return pictures;
    });
  }

  it('the slider is a slider with room under its start, and a painter that asks is told less at its least', () => {
    const values = valuesOfSlider();
    expect(values.length).toBeGreaterThan(1);
    expect(values[0]!).toBeLessThan(start);
    expect(values).toContain(start);
    // The door is live: the effects' own reading of the same sink is less at the least than at the start.
    expect(effects({ brightnessPct: values[0]! }).brightness).toBeLessThan(effects({ brightnessPct: start }).brightness);
  });

  it('with nothing handed, the numbers are laid: every digit, in the face of its hit, fading by its own life alone', () => {
    const n = fieldNumbers();
    const plain = laid({});
    expect(plain.map((pictures) => pictures.length)).toEqual(HITS.map((hit) => String(hit.value).length));
    plain.forEach((pictures, k) => {
      const big = ((HITS[k]!.flags ?? 0) & FLAG.big) !== 0;
      const t = HITS[k]!.t ?? 0;
      for (const p of pictures) {
        expect(p.tint).toBe(big ? n.big : n.plain);
        expect(p.alpha).toBe(1 - t * t);
        expect(p.add).toBe(false);
      }
    });
  });

  it('at every value of the slider, by the sink and by the older word at once, each number is laid as with nothing handed', () => {
    const plain = laid({});
    for (const pct of valuesOfSlider()) {
      setEffects(blood, pct);
      expect(laid({ brightnessPct: pct }), `the slider at ${pct}, by both doors`).toEqual(plain);
      expect(laid({}), `the slider at ${pct}, by the older word alone`).toEqual(plain);
      setEffects(blood, start);
      expect(laid({ brightnessPct: pct }), `the slider at ${pct}, by the sink alone`).toEqual(plain);
    }
  });
});
