// Two ways of laying a kit picture that the slicing record names and the painter did not read until the
// kit's rev KIT 23 carried the stronger form's band (research/round7/compose/SCHEMA.md l.632 and l.634):
// - a plate with `unit` (bar.boss.dread): "the painted run is one unit over and over, a stud in each; the two
//   caps are laid whole and the run in whole units, each stud at its painted shape and evenly apart, the plain
//   rail between cut or run on, nothing stretched";
// - the record's kind `stretch`, the register's `kit_kind` (bar.boss.dread.floor): "the whole picture is
//   resampled once to the element's box and never cut, mirrored or tiled".
// The laying is held on a made register; the committed register's rows are read as they stand, in the boxes
// of the carried layouts. The made-up sizes and boxes of this file are no number of the game.
import './fit/limit-files';
import { describe, expect, it } from 'vitest';
import { each } from '../../src/ui/bind';
import { barMomentsOf } from '../../src/ui/hud-top';
import { COMMITTED, lay, readRegister, wellShape, type KitRegister, type Piece } from '../../src/ui/kit-register';
import type { Rect } from '../../src/ui/window-rule';
import { FAMILIES, TEXT_SIZES, layout } from './binders/boss_helpers';
import { READS_FILES_MS } from './fit/patience';

const STUDDED = 'made.studded';
const PLAIN = 'made.plain';
const FLOOR = 'made.floor';
const PIECE = 'made.piece';
const MASK = 'kit/made.studded.well.png';
const UNIT = 50;
const STUD: [number, number] = [20, 30];
const CAPS: [number, number] = [30, 40];
const SIZE: [number, number] = [CAPS[0] + UNIT * 6 + CAPS[1], 40];
const MADE: KitRegister = readRegister({
  version: 1,
  fonts: {},
  parts: {
    [STUDDED]: { file: 'kit/made.studded.png', size: SIZE, kind: 'plate', caps: CAPS, unit: UNIT, stud: STUD, well: [35, 10, 45, 10], well_mask: MASK },
    [PLAIN]: { file: 'kit/made.plain.png', size: SIZE, kind: 'plate', caps: CAPS },
    [FLOOR]: { file: 'kit/made.floor.png', size: [400, 10], kind: 'piece', kit_kind: 'stretch' },
    [PIECE]: { file: 'kit/made.piece.png', size: [400, 10], kind: 'piece' },
  },
}).register;
const piece = (part: string): Piece => ({ part, pt: 1 });
const slices = (register: KitRegister, part: string, box: Rect) => {
  const laid = lay(register, piece(part), box);
  if (laid.kind !== 'slices') throw new Error(`${part} is laid ${laid.kind}`);
  return laid;
};
/** The studs a piece of the run shows, whole or in part: by the source columns it reads. */
function studsIn(from: number, width: number, caps: readonly [number, number], unit: number, stud: readonly [number, number], run: number): { whole: number; cut: number } {
  let whole = 0;
  let cut = 0;
  for (let u = 0; u * unit < run; u++) {
    const [a, b] = [caps[0] + u * unit + stud[0], caps[0] + u * unit + stud[1]];
    if (from <= a && b <= from + width) whole++;
    else if (a < from + width && from < b) cut++;
  }
  return { whole, cut };
}
/** What holds of a run laid in units: `need` px of the picture between the caps. */
function holds(units: readonly { at: number; from: number; width: number }[], need: number, caps: readonly [number, number], unit: number, stud: readonly [number, number], size: readonly [number, number]): void {
  const run = size[0] - caps[0] - caps[1];
  const n = Math.floor(need / unit + 1 / 2);
  // The pieces lie side by side from the left cap to the right one, each at its painted size.
  let at = 0;
  for (const u of units) {
    expect(u.at).toBeCloseTo(at, 6);
    expect(u.width).toBeGreaterThan(0);
    // Read from the painted run, never from a cap.
    expect(u.from).toBeGreaterThanOrEqual(caps[0]);
    expect(u.from + u.width).toBeLessThanOrEqual(size[0] - caps[1]);
    at += u.width;
  }
  expect(at).toBeCloseTo(need, 6);
  // As many whole studs as the length holds units, rounded; no stud cut.
  expect(units.length).toBe(Math.max(1, n));
  const studs = units.map((u) => studsIn(u.from, u.width, caps, unit, stud, run));
  expect(studs.every((s) => s.cut === 0)).toBe(true);
  expect(studs.map((s) => s.whole)).toEqual(units.map(() => (n === 0 ? 0 : 1)));
  // The studs evenly apart: each in the middle of its share of the length, to a px of the picture.
  if (n > 0) {
    units.forEach((u, i) => {
      const inUnit = (((u.from - caps[0]) % unit) + unit) % unit;
      const middle = u.at + ((stud[0] + stud[1]) / 2 - inUnit + unit) % unit;
      expect(Math.abs(middle - ((i + 1 / 2) * need) / n)).toBeLessThanOrEqual(1);
    });
  }
}

describe('a plate whose run is one unit over and over, and a picture stretched to its box', () => {
  it('lays the run of a plate with `unit` in whole units: the caps whole, each stud whole at its painted size and evenly apart, nothing stretched', () => {
    for (const times of [1 / 3, 1 / 2, 1, 2, 7 / 2, 6, 9]) {
      for (const high of [SIZE[1], SIZE[1] / 2, SIZE[1] * 3]) {
        const scale = high / SIZE[1];
        const need = UNIT * times;
        const box: Rect = { x: 10, y: 20, width: (CAPS[0] + need + CAPS[1]) * scale, height: high };
        const laid = slices(MADE, STUDDED, box);
        expect(laid.scale).toBeCloseTo(scale, 9);
        expect(laid.cut.left).toBe(CAPS[0]);
        expect(laid.cut.right).toBe(CAPS[1]);
        expect(laid.units).toBeDefined();
        holds(laid.units!, laid.width - CAPS[0] - CAPS[1], CAPS, UNIT, STUD, SIZE);
      }
    }
  }, READS_FILES_MS);

  it('lays the well\'s shape of such a plate as the plate itself, and a plate with no `unit` as before', () => {
    const box: Rect = { x: 0, y: 0, width: SIZE[0] / 2, height: SIZE[1] };
    const laid = slices(MADE, STUDDED, box);
    const shape = wellShape(MADE, piece(STUDDED), box)!;
    expect(shape.kind).toBe('slices');
    expect(shape.kind === 'slices' ? shape.units : null).toEqual(laid.units);
    expect(slices(MADE, PLAIN, box).units).toBeUndefined();
    // A box no wider than the two caps holds no run.
    expect(slices(MADE, STUDDED, { ...box, width: (CAPS[0] + CAPS[1]) / 2 }).units).toBeUndefined();
  }, READS_FILES_MS);

  it('lays a picture of the kit\'s kind `stretch` whole on its box, whatever the box\'s shape; any other piece keeps its own shape', () => {
    for (const box of [{ x: 5, y: 7, width: 100, height: 30 }, { x: 0, y: 0, width: 30, height: 100 }, { x: 0, y: 0, width: 400, height: 10 }] as Rect[]) {
      const laid = lay(MADE, piece(FLOOR), box);
      expect(laid).toMatchObject({ kind: 'whole', x: box.x, y: box.y, width: box.width, height: box.height });
    }
    const kept = lay(MADE, piece(PIECE), { x: 0, y: 0, width: 100, height: 30 });
    if (kept.kind !== 'whole') throw new Error(kept.kind);
    expect(kept.width / kept.height).toBeCloseTo(400 / 10, 9);
  }, READS_FILES_MS);

  it('the committed register: the stronger form\'s band is laid in whole units and its floor fills its box, in every family at every Text size', () => {
    const band = COMMITTED.parts['bar.boss.dread']!;
    const floor = COMMITTED.parts['bar.boss.dread.floor']!;
    expect(band.unit).toBeGreaterThan(0);
    expect(floor.kit_kind).toBe('stretch');
    let seen = 0;
    for (const family of FAMILIES) for (const size of TEXT_SIZES) {
      for (const el of each(layout('boss_bar', barMomentsOf('dread')[0], family, size).elements)) {
        if (el.box === undefined) continue;
        const [x, y, width, height] = el.box as [number, number, number, number];
        const box: Rect = { x, y, width, height };
        if (el.part === 'bar.boss.dread') {
          const laid = slices(COMMITTED, el.part, box);
          expect(laid.units).toBeDefined();
          holds(laid.units!, laid.width - band.caps![0] - band.caps![1], band.caps!, band.unit!, band.stud!, band.size);
          seen++;
        }
        if (el.part === 'bar.boss.dread.floor') {
          expect(lay(COMMITTED, piece(el.part), box)).toMatchObject({ kind: 'whole', x, y, width, height });
          seen++;
        }
      }
    }
    expect(seen).toBe(FAMILIES.length * TEXT_SIZES.length * 2);
  }, READS_FILES_MS);
});
