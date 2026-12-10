// O2549 (the keeper's row, handed to G3 by the screens' app builder, Dec 10, 2026, 1:24 AM MT): "on mount_won, in
// 24 files of the upright phone, the placeholder of the reveal's painting is laid after a panel.frame, the same
// order as the Stable's (row O2495): likely the same look of square corners on the corner plates"; the look was
// not seen by its finder.
// WHAT THIS FILE HOLDS: the order is the Stable's and the look is NOT. On the Stable the owed ground stands as
// near the frame's corner as it stands to its sides, so its square corners lie on the frame's corner plates. On
// Mount won the stand-in is a picture hung on the panel's floor: it stands clear of the band on every side and
// its corners far below and above the corner plates, so nothing of it lies on a painted px of the frame. Every
// number is read by name: the boxes from the carried files, the frame's corner and band from the register.
import '../fit/limit-files';
import { describe, expect, it } from 'vitest';
import { COMMITTED, frameIn } from '../../../src/ui/kit-register';
import type { LayoutElement } from '../../../src/ui/layouts';
import { everyFile } from './screens3_helpers';

/** The files' own mark of a painting that is owed. */
const OWED = 'PLACEHOLDER';
const [X, Y, W, H] = [0, 1, 2, 3] as const;
type Box = readonly number[];

const within = (inner: Box, outer: Box): boolean =>
  inner[X]! >= outer[X]! && inner[Y]! >= outer[Y]! && inner[X]! + inner[W]! <= outer[X]! + outer[W]! && inner[Y]! + inner[H]! <= outer[Y]! + outer[H]!;
const meet = (a: Box, b: Box): boolean =>
  a[X]! < b[X]! + b[W]! && b[X]! < a[X]! + a[W]! && a[Y]! < b[Y]! + b[H]! && b[Y]! < a[Y]! + a[H]!;

/** A stand-in of an owed painting with the kit's frame it is laid after and stands in: the last such frame before it among its own siblings. */
interface Hung { owed: LayoutElement; frame: LayoutElement }
function hung(elements: readonly LayoutElement[]): Hung[] {
  const out: Hung[] = [];
  const walk = (under: readonly LayoutElement[]): void => {
    under.forEach((el, at) => {
      if (el.name.startsWith(OWED) && el.box !== undefined) {
        const frame = under.slice(0, at).reverse().find((before) => before.part !== undefined && before.box !== undefined && COMMITTED.parts[before.part]?.kind === 'frame' && within(el.box!, before.box));
        if (frame !== undefined) out.push({ owed: el, frame });
      }
      walk(el.children ?? []);
    });
  };
  walk(elements);
  return out;
}

/** The four corner plates of a frame as it is drawn in its box, and its box less its band. */
function painted(frame: LayoutElement): { plates: Box[]; opening: Box } {
  const row = COMMITTED.parts[frame.part!]!;
  const drawn = frameIn(COMMITTED, frame.part!, frame.slice_pt)!;
  const scale = drawn.corner / row.slice!.top;
  const [left, top, right, bottom] = [row.slice!.left * scale, row.slice!.top * scale, row.slice!.right * scale, row.slice!.bottom * scale];
  const [x, y, w, h] = [frame.box![X]!, frame.box![Y]!, frame.box![W]!, frame.box![H]!];
  return {
    plates: [[x, y, left, top], [x + w - right, y, right, top], [x, y + h - bottom, left, bottom], [x + w - right, y + h - bottom, right, bottom]],
    opening: [x + drawn.band, y + drawn.band, w - drawn.band - drawn.band, h - drawn.band - drawn.band],
  };
}

/** What of a stand-in lies on a painted part of its frame: a corner plate it meets, the band it is not clear of. */
function faults(at: string, { owed, frame }: Hung): string[] {
  const { plates, opening } = painted(frame);
  return [
    ...plates.filter((plate) => meet(owed.box!, plate)).map((plate) => `${at}: "${owed.name}" [${owed.box!.join(', ')}] lies on a corner plate [${plate.join(', ')}] of "${frame.name}"`),
    ...(within(owed.box!, opening) ? [] : [`${at}: "${owed.name}" [${owed.box!.join(', ')}] is not clear of the band of "${frame.name}", whose opening is [${opening.join(', ')}]`]),
  ];
}

const filesOf = (screen: string): { at: string; family: string; hung: Hung[] }[] =>
  everyFile(screen).map(({ moment, family, size, file }) => ({ at: `${screen}/${moment}_${family}${size}`, family, hung: hung(file.elements) }));

describe('the stand-in of the reveal\'s painting on Mount won, laid after the panel\'s frame (O2549)', () => {
  const won = filesOf('mount_won');
  const after = won.filter((file) => file.hung.length > 0);

  it('the carried files hold what the row names: the stand-in is laid after a frame of the kit, in which it stands, on every file of one family and on no other', () => {
    expect(after.length).toBeGreaterThan(0);
    const families = new Set(after.map((file) => file.family));
    expect([...families]).toHaveLength(1);
    expect(after).toHaveLength(won.filter((file) => families.has(file.family)).length);
    for (const file of after) expect(file.hung, file.at).toHaveLength(1);
  });

  it('NOTHING OF IT LIES ON A PAINTED PART OF THAT FRAME: it meets no corner plate and stands clear of the band on every side, on every such file', () => {
    expect(after.flatMap((file) => file.hung.flatMap((one) => faults(file.at, one)))).toEqual([]);
  });

  it('A CONTROL: the same reading finds the Stable\'s owed ground on a corner plate in every carried file of the Stable (row O2495, the second helper\'s, cured in his binder and not in the files)', () => {
    const stable = filesOf('stable');
    expect(stable.length).toBeGreaterThan(0);
    for (const file of stable) {
      expect(file.hung.length, file.at).toBeGreaterThan(0);
      expect(file.hung.flatMap((one) => faults(file.at, one)).length, file.at).toBeGreaterThan(0);
    }
  });
});
