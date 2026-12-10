// The field's numbers and an enemy's health mark (src/world/marks/field.ts): laid as Q8's word says
// (assets-src/ui-kit/field.json, `number.lay` and `health.lay`), read from a pack held with no picture at all.
import { existsSync, readFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { fieldNumberSize, settingNumber, views } from '../../../src/data/index';
import { FLAG } from '../../../src/world/index';
import { drop, hold, type FrameInfo, type PackJson } from '../../../src/world/sheets/pack';
import { guarded, installField } from '../../../src/world/marks/index';
import { DIGIT_FRAMES, DIGIT_TALL_OF_EM, FIELD_PART, FIELD_UNIT_SETTING, HEALTH_FRAMES, NUMBER_STYLES, STEP_OF_EM, faceOf, fieldNumbers, fieldPictures, health, healthTopL, number, numberEmL, paintHealth } from '../../../src/world/marks/field';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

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

// A pack of the test's own, in the shape the packer writes: the pixels of a picture stand for the part's
// unit as assets-src/ui-kit/part.json says (`size.px` pixels are one unit). The sizes in pixels are the
// test's (the true ones are Q8's): the painter must read every size off the frame.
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
  pack: 'test-field', packer: 1, format: 'png', pxPerL: UNIT_PX / unitL, sheets: [],
  parts: { [FIELD_PART]: { sizeL: unitL, unitL, setting: FIELD_UNIT_SETTING, pxPerL: UNIT_PX / unitL } },
  frames: FRAMES, looks: [], sources: {}, originals: {}, memoryBytes: 0,
};
const EPS = 1e-9;

describe('with no pack held', () => {
  it('lays nothing and does not throw (the scene\'s stand-in shows until the pack `common` holds the part)', () => {
    expect(fieldPictures()).toBe(false);
    const { sink, pictures } = recorder({ pointL: 0.02, numbersPt: { big: 22, plain: 18 } });
    number(item({ value: 407 }), sink);
    health(item({ size: 1, value: 0.5 }), sink);
    expect(paintHealth(sink, 0, 0, 1, 0.5)).toBe(false);
    expect(pictures).toEqual([]);
    expect(healthTopL(1)).toBe(0);
  });
});

describe('with the field\'s pictures held', () => {
  beforeAll(() => hold(PACK));
  afterAll(() => drop(PACK));
  const screen = { pointL: 0.02, numbersPt: { big: 22, plain: 18 } };

  it('knows the pictures are there', () => {
    expect(fieldPictures()).toBe(true);
  });

  it('a number: its digits in order, a step of the em apart about its place, each at the em over the part\'s unit', () => {
    const { sink, pictures } = recorder(screen);
    number(item({ x: 3, y: -2, value: 407, size: 0.5 }), sink);
    expect(pictures.map((p) => p.frame).sort()).toEqual([DIGIT_FRAMES[0], DIGIT_FRAMES[4], DIGIT_FRAMES[7]].sort());
    const byX = [...pictures].sort((a, b) => a.x - b.x);
    expect(byX.map((p) => p.frame)).toEqual([DIGIT_FRAMES[4], DIGIT_FRAMES[0], DIGIT_FRAMES[7]]);
    const em = screen.numbersPt.plain * screen.pointL;
    expect(byX[1]!.x).toBeCloseTo(3, 9);
    expect(byX[1]!.x - byX[0]!.x).toBeCloseTo(em * STEP_OF_EM, 9);
    expect(byX[2]!.x - byX[1]!.x).toBeCloseTo(em * STEP_OF_EM, 9);
    for (const p of pictures) {
      const f = FRAMES[p.frame]!;
      // scaleFor(the part, the em): the frame's own size times the em over the unit, both sides alike.
      expect(p.sx).toBeCloseTo((f.wL * em) / unitL, 9);
      expect(p.sy).toBeCloseTo((f.hL * em) / unitL, 9);
      expect(p.ax).toBe(f.ax);
      expect(p.ay).toBe(f.ay);
      expect(p.rot).toBe(0);
      expect(p.add).toBe(false);
      expect(p.y).toBe(byX[0]!.y);
    }
  });

  it('a whole number of no sign: 0 is one digit, a share is dropped, under 0 is 0', () => {
    for (const [value, frames] of [[0, [0]], [9.9, [9]], [-4, [0]], [10, [1, 0]], [12345, [1, 2, 3, 4, 5]]] as const) {
      const { sink, pictures } = recorder(screen);
      number(item({ value }), sink);
      expect([...pictures].sort((a, b) => a.x - b.x).map((p) => p.frame)).toEqual(frames.map((d) => DIGIT_FRAMES[d]));
    }
  });

  it('a big hit wears the gold and the larger size, the others the light and the smaller', () => {
    const n = fieldNumbers();
    expect(n.big).not.toBe(n.plain);
    const a = recorder(screen);
    number(item({ value: 8, flags: FLAG.big }), a.sink);
    const b = recorder(screen);
    number(item({ value: 8, flags: FLAG.crit }), b.sink);
    expect(a.pictures[0]!.tint).toBe(n.big);
    expect(b.pictures[0]!.tint).toBe(n.plain);
    expect(a.pictures[0]!.sy / b.pictures[0]!.sy).toBeCloseTo(screen.numbersPt.big / screen.numbersPt.plain, 9);
  });

  it('the two styles of a number have a plain colour in the data, and a style with none is told apart', () => {
    const n = fieldNumbers();
    expect(faceOf(NUMBER_STYLES.big)).toBe(n.big);
    expect(faceOf(NUMBER_STYLES.plain)).toBe(n.plain);
    expect(faceOf(NUMBER_STYLES.big)).not.toBeNull();
    expect(faceOf(NUMBER_STYLES.plain)).not.toBeNull();
    expect(faceOf('no such style')).toBeNull();
  });

  // The keeper's row O440 (rev 205): the cure of `face` (field.ts; the lead's mail of Dec 3, 2026, 7:50 AM MT,
  // cure 3) was held by no test that paints a digit. Here the data's own table is handed to a fresh field.ts
  // with ONE thing taken out, the plain colour of the treatment of the style of a plain number; nothing else
  // of the data is changed, and no module another test holds is touched (a fresh copy of each, dropped after).
  it('a digit of a style with no plain colour is painted with its white face, said once, and the other style keeps its own', async () => {
    type Table = { styles: Record<string, { treatment?: string }>; treatments: Record<string, { color?: string }> };
    const FILE = '../../../src/data/ui/styles.json';
    const real = (await vi.importActual<{ default: Table }>(FILE)).default;
    const bare = JSON.parse(JSON.stringify(real)) as Table;
    const treatment = bare.styles[NUMBER_STYLES.plain]!.treatment!;
    expect(bare.styles[NUMBER_STYLES.big]!.treatment, 'the two styles are of two treatments').not.toBe(treatment);
    delete bare.treatments[treatment]!.color;
    const gold = fieldNumbers().big;
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    vi.resetModules();
    vi.doMock(FILE, () => ({ default: bare }));
    try {
      const pack = await import('../../../src/world/sheets/pack');
      const field = await import('../../../src/world/marks/field');
      pack.hold(PACK);
      expect(field.fieldPictures()).toBe(true);
      expect(field.faceOf(NUMBER_STYLES.plain)).toBeNull();
      const one = recorder(screen);
      field.number(item({ value: 8 }), one.sink);
      const more = recorder(screen);
      field.number(item({ value: 407, flags: FLAG.crit }), more.sink);
      const big = recorder(screen);
      field.number(item({ value: 8, flags: FLAG.big }), big.sink);
      expect(one.pictures.map((p) => p.tint)).toEqual([0xffffff]);
      expect(more.pictures.map((p) => p.tint)).toEqual([0xffffff, 0xffffff, 0xffffff]);
      expect(big.pictures.map((p) => p.tint)).toEqual([gold]);
      // Said once for the style, however many digits are painted, and it names the style.
      const said = warn.mock.calls.map((c) => String(c[0]));
      expect(said).toHaveLength(1);
      expect(said[0]).toContain(`"${NUMBER_STYLES.plain}"`);
      pack.drop(PACK);
    } finally {
      vi.doUnmock(FILE);
      vi.resetModules();
      warn.mockRestore();
    }
  });

  it('a number\'s size is never under the floor in points of the screen, and no size of the type table is under it', () => {
    const n = fieldNumbers();
    const tiny = { pointL: 0.02, numbersPt: { big: 2, plain: 1 } };
    expect(numberEmL(item({}), tiny)).toBeCloseTo(n.floorPt * tiny.pointL, 9);
    expect(numberEmL(item({ flags: FLAG.big }), tiny)).toBeCloseTo(n.floorPt * tiny.pointL, 9);
    // A size at the floor or over it is the size handed.
    expect(numberEmL(item({}), screen)).toBeCloseTo(screen.numbersPt.plain * screen.pointL, 9);
    // The sizes the app hands are the type table's (src/data, fieldNumberSize): the floor changes none of them.
    for (const family of views.fieldNumberSizes.families) for (const face of views.fieldNumberSizes.order) expect(fieldNumberSize(face, family), `${face} ${family}`).toBeGreaterThanOrEqual(n.floorPt);
  });

  it('with no size handed, or no point of the screen, the em is the item\'s size', () => {
    expect(numberEmL(item({ size: 0.7 }), {})).toBe(0.7);
    expect(numberEmL(item({ size: 0.7 }), { numbersPt: screen.numbersPt })).toBe(0.7);
    expect(numberEmL(item({ size: 0.7 }), { pointL: 0.02 })).toBe(0.7);
  });

  it('starts over the body, clear of the health mark\'s top where there is one, rises and thins', () => {
    const at = (over: Partial<WorldItem>): Picture => {
      const { sink, pictures } = recorder(screen);
      number(item({ value: 5, size: 0.5, y: 10, ...over }), sink);
      return pictures[0]!;
    };
    const tall = screen.numbersPt.plain * screen.pointL * DIGIT_TALL_OF_EM;
    const start = at({ t: 0 });
    expect(start.y).toBeLessThan(10);
    expect(start.alpha).toBe(1);
    // A health mark whose top lies higher than the start: the digit's foot is clear of it.
    const top = 10 - start.y + 0.3;
    const over = at({ t: 0, size2: top });
    expect(over.y + tall / 2).toBeLessThan(10 - top - EPS);
    // A low health mark changes nothing.
    expect(at({ t: 0, size2: 0.01 }).y).toBe(start.y);
    let last = start;
    for (const t of [0.25, 0.5, 0.75, 1]) {
      const now = at({ t });
      expect(now.y).toBeLessThan(last.y);
      expect(now.alpha).toBeLessThan(last.alpha);
      last = now;
    }
    expect(last.alpha).toBe(0);
  });

  it('a health mark: the track, the fill from the groove\'s left end by the share left, the rim over both', () => {
    const track = FRAMES[HEALTH_FRAMES.track]!;
    const fill = FRAMES[HEALTH_FRAMES.fill]!;
    for (const radius of [unitL, unitL * 0.4]) {
      const k = radius / unitL;
      for (const share of [1, 0.6, 0.01]) {
        const { sink, pictures } = recorder();
        expect(paintHealth(sink, 4, -3, radius, share)).toBe(true);
        expect(pictures.map((p) => p.frame)).toEqual([HEALTH_FRAMES.track, HEALTH_FRAMES.fill, HEALTH_FRAMES.rim]);
        const [t, f, r] = pictures as [Picture, Picture, Picture];
        for (const p of [t, r]) {
          expect([p.x, p.y]).toEqual([4, -3]);
          expect(p.sx).toBeCloseTo(track.wL * k, 9);
          expect(p.sy).toBeCloseTo(track.hL * k, 9);
          expect([p.ax, p.ay]).toEqual([track.ax, track.ay]);
        }
        // The fill: its left end on the groove's left end whatever is left, its height its own, its width the share.
        expect(f.x).toBeCloseTo(4 - (fill.wL * k) / 2, 9);
        expect(f.y).toBe(-3);
        expect(f.sx).toBeCloseTo(fill.wL * k * share, 9);
        expect(f.sy).toBeCloseTo(fill.hL * k, 9);
        expect([f.ax, f.ay]).toEqual([0, fill.ay]);
        for (const p of pictures) expect([p.rot, p.tint, p.alpha, p.add]).toEqual([0, 0xffffff, 1, false]);
      }
    }
  });

  it('a health mark with nothing left has no fill; a share over 1 is the whole groove; the row\'s painter reads the item', () => {
    const fill = FRAMES[HEALTH_FRAMES.fill]!;
    const none = recorder();
    paintHealth(none.sink, 0, 0, unitL, 0);
    expect(none.pictures.map((p) => p.frame)).toEqual([HEALTH_FRAMES.track, HEALTH_FRAMES.rim]);
    const over = recorder();
    paintHealth(over.sink, 0, 0, unitL, 1.4);
    expect(over.pictures[1]!.sx).toBeCloseTo(fill.wL, 9);
    const row = recorder();
    health(item({ x: 2, y: 5, size: unitL / 2, value: 0.25 }), row.sink);
    const plain = recorder();
    paintHealth(plain.sink, 2, 5, unitL / 2, 0.25);
    expect(row.pictures).toEqual(plain.pictures);
    const thin = recorder();
    paintHealth(thin.sink, 0, 0, unitL, 1, 0.4);
    for (const p of thin.pictures) expect(p.alpha).toBe(0.4);
    expect(paintHealth(recorder().sink, 0, 0, 0, 1)).toBe(false);
  });

  it('the row `health` (R38): registered with the numbers for any look and form; a body that cannot be aimed at wears it faint; nothing is turned', () => {
    const seen: string[] = [];
    const painters: unknown[] = [];
    expect(installField((kind, look, form, painter) => { seen.push(`${kind}|${look}|${form}`); painters.push(painter); })).toBe(true);
    expect(seen).toEqual(['number|*|*', 'health|*|*']);
    expect(painters).toEqual([guarded('number', number), guarded('health', health)]);
    expect(painters).not.toContain(number);
    const plain = recorder();
    health(item({ x: 2, y: 5, size: unitL, value: 0.6 }), plain.sink);
    const faint = recorder();
    health(item({ x: 2, y: 5, size: unitL, value: 0.6, flags: FLAG.untargetable }), faint.sink);
    expect(faint.pictures.length).toBe(plain.pictures.length);
    faint.pictures.forEach((p, i) => {
      expect({ ...p, alpha: 1 }).toEqual(plain.pictures[i]);
      expect(p.alpha).toBeGreaterThan(0);
      expect(p.alpha).toBeLessThan(1);
    });
    // The other flags of a body are not the bar's: they change nothing.
    const other = recorder();
    health(item({ x: 2, y: 5, size: unitL, value: 0.6, flags: FLAG.big | FLAG.crit }), other.sink);
    expect(other.pictures).toEqual(plain.pictures);
    for (const p of [...plain.pictures, ...faint.pictures]) expect(p.rot).toBe(0);
  });

  it('the top of the health mark over the bar\'s middle is the top of the track as it is laid (R39)', () => {
    for (const radius of [unitL, unitL * 0.4, unitL * 2.5]) {
      const { sink, pictures } = recorder();
      paintHealth(sink, 0, 0, radius, 1);
      const t = pictures[0]!;
      // The picture's top: its anchor's place less the share of its height over the anchor.
      expect(healthTopL(radius)).toBeCloseTo(-(t.y - t.ay! * t.sy), 9);
      expect(healthTopL(radius)).toBeGreaterThan(0);
    }
    expect(healthTopL(0)).toBe(0);
  });
});

// Q8's files, wherever they are on disk (they reach main with the kit's part): the names and the shares this
// painter holds are theirs.
describe('against Q8\'s sums', () => {
  const FIELD = 'assets-src/ui-kit/field.json';
  const PART = 'assets-src/ui-kit/part.json';
  const COMMON = 'public/assets/common/pack.json';
  it.skipIf(!existsSync(FIELD))('the shares are field.json\'s', () => {
    const f = JSON.parse(readFileSync(FIELD, 'utf8')) as { unit: { setting: string }; number: { frames: string[]; step_of_em: number; digit_tall_of_em: number }; health: { frames: Record<string, string>; groove_inset_of_track: { left: number; right: number } } };
    expect(f.unit.setting).toBe(FIELD_UNIT_SETTING);
    expect(f.number.frames).toEqual(DIGIT_FRAMES);
    expect(f.number.step_of_em).toBe(STEP_OF_EM);
    expect(f.number.digit_tall_of_em).toBe(DIGIT_TALL_OF_EM);
    expect(f.health.frames).toEqual(HEALTH_FRAMES);
    // The groove lies in the middle of the track from left to right: the fill's left end is half its width from the middle.
    expect(f.health.groove_inset_of_track.left).toBe(f.health.groove_inset_of_track.right);
  });
  it.skipIf(!existsSync(PART))('the part and its unit are part.json\'s', () => {
    const p = JSON.parse(readFileSync(PART, 'utf8')) as { part: string; size: { setting: string } };
    expect(p.part).toBe(FIELD_PART);
    expect(p.size.setting).toBe(FIELD_UNIT_SETTING);
  });
  const common = existsSync(COMMON) ? (JSON.parse(readFileSync(COMMON, 'utf8')) as PackJson) : null;
  it.skipIf(!common?.parts[FIELD_PART])('the pack `common` holds every frame, and its part\'s unit is the setting\'s', () => {
    expect(common!.parts[FIELD_PART]!.setting).toBe(FIELD_UNIT_SETTING);
    expect(common!.parts[FIELD_PART]!.unitL).toBe(unitL);
    for (const name of [...DIGIT_FRAMES, ...Object.values(HEALTH_FRAMES)]) expect(common!.frames[name], name).toBeDefined();
    // The fill is as wide as the groove and anchored at the middle of its left end.
    expect(common!.frames[HEALTH_FRAMES.fill]!.ax).toBe(0);
  });
});
