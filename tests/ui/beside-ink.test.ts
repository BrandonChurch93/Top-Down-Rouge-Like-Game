/**
 * AN ICON AND ITS WORD ARE ONE GROUP IN THE MIDDLE OF THEIR PLATE, BY THEIR INK.
 *
 * The lead's rule of a word in its box (Dec 6, 2026, 1:50 AM MT), point 2, and his orders of 8:40 AM, row (5), and
 * of 9:11 AM, (b), on the seventh reader's fourteenth table (T52's joined head 797e7172): "Cancel (upright) 5.5 px
 * right, SETTINGS (sideways, gear and word) 5 px left, Hold 1 (upright) 2.5 px left: the icon and the word as ONE
 * group in the middle of the face". The painter sets the group (the icon's box, the gap, the word's letters) in
 * the middle of the word's room (src/ui/beside.ts `groupOf`); the paint of an icon does not fill its box (the
 * arms of the X of Cancel end well inside it) and a word's last letter keeps a margin of its own, so the INK of
 * the group stood off the middle by half the difference of the two.
 * Held here on every carried file, in its family's own window: of a word of one line that is set in the middle
 * across, stands alone in the middle of a plate of the kit (the composer's mark for its capitals, which
 * src/ui/strip-words.ts `capsOnPlates` leaves on such a word only) and carries an icon at its left or its right
 * that the kit has a whole picture of and that is no icon of a plate's seat, the group's ink has its middle on the room's middle within a whole pixel:
 * the icon's paint at its farthest (src/ui/part-edges.json `ends`, read from the kit's own picture), the word's
 * ink by its first and last letter's margins (src/ui/face-ink.json), and how far the composer tells the painter
 * to move the group (`across`). A word that is not such a word is told no move.
 * No number of the game and no word of it stands here.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { iconWidth } from '../../src/ui/beside';
import { COMMITTED, rowOf } from '../../src/ui/kit-register';
import type { LayoutFile } from '../../src/ui/layouts';
import edges from '../../src/ui/part-edges.json';
import { seatOf } from '../../src/ui/seat';
import { wordInk } from '../../src/ui/strip-words';
import { composed, ready } from './warning-walk';

/** This test's own time limit, in milliseconds: it composes every carried file (the lead's rule of the named limit). */
const BESIDE_MS = 240_000;
const SHOWN = 8;
const HALF = 2;
const WHOLE_PX = 1;
const EDGES = (edges as unknown as { parts: Record<string, { size: [number, number]; ends?: [number, number] } | undefined> }).parts;
/** The icons of a plate's seat: the painter sets such an icon in its socket at the plate's end, and it is no group with its word. */
const SEAT = seatOf(COMMITTED)?.seat.icons ?? [];
const LAYOUTS = new URL('../../src/ui/layouts/', import.meta.url);
type Thing = ReturnType<typeof composed>[number];
type Told = Thing & { kind: 'text'; caps?: true; fit?: number; across?: number };

let groups = 0;
let moved = 0;
const shapes = new Set<string>();
const off: string[] = [];
const stray: string[] = [];

beforeAll(async () => {
  await ready();
  for (const screen of readdirSync(LAYOUTS, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort()) {
    const dir = new URL(`${screen}/`, LAYOUTS);
    for (const name of readdirSync(dir).filter((n) => n.endsWith('.json')).sort()) {
      const file = JSON.parse(readFileSync(new URL(name, dir), 'utf8')) as LayoutFile;
      if (!Array.isArray(file.elements) || typeof file.shape !== 'string') continue;
      let items: Thing[];
      try { items = composed(file); } catch { continue; }
      for (const item of items) {
        if (item.kind !== 'text') continue;
        const word = item as Told;
        const said = `${screen}/${name}: "${word.text}"`;
        const icon = word.icon;
        const row = icon === undefined ? undefined : rowOf(COMMITTED, icon.piece)?.row;
        const edge = icon === undefined ? undefined : EDGES[icon.piece.part];
        const one = icon !== undefined && icon.side !== 'top' && word.caps === true && word.align === 'center' && word.lines === 1 && word.alpha > 0
          && row !== undefined && row.bleed === undefined && row.turned !== true && !SEAT.includes(icon.piece.part) && edge?.ends !== undefined;
        if (!one) { if (word.across !== undefined) stray.push(said); continue; }
        const ink = wordInk(word.text, word.sizePx * (word.fit ?? 1), word.weight);
        if (ink === null) { if (word.across !== undefined) stray.push(said); continue; }
        groups += 1;
        shapes.add(file.shape);
        if (word.across !== undefined) moved += 1;
        const wide = iconWidth(COMMITTED, icon!.piece, icon!.h);
        const [left, right] = [(edge!.ends![0] / edge!.size[0]) * wide, (edge!.ends![1] / edge!.size[0]) * wide];
        // The group fills its room's middle box to box: its ink's middle stands off it by half the difference of what its two ends leave empty.
        const by = (icon!.side === 'left' ? left - ink.right : ink.left - right) / HALF + (word.across ?? 0);
        if (Math.abs(by) > WHOLE_PX) off.push(`${said} with ${icon!.piece.part}: the group's ink stands ${Math.abs(by).toFixed(1)} px ${by < 0 ? 'left' : 'right'} of the middle`);
      }
    }
  }
}, BESIDE_MS);

const told = (faults: string[]): { count: number; first: string[] } => ({ count: faults.length, first: faults.slice(0, SHOWN) });

describe('an icon and its word, alone in the middle of a plate, are one group by their ink', () => {
  it('is read on carried files of more than one window', () => {
    expect(shapes.size).toBeGreaterThan(1);
    expect(groups).toBeGreaterThan(shapes.size);
  }, BESIDE_MS);

  it('the group\'s ink has its middle on the room\'s middle across, within a whole pixel', () => {
    console.log(`beside-ink: groups of an icon and its word alone on a plate: ${groups}; moved by the composer: ${moved}; off the middle: ${off.length}`);
    expect(told(off)).toEqual(told([]));
  }, BESIDE_MS);

  it('no other word is told a move across', () => {
    expect(told(stray)).toEqual(told([]));
  }, BESIDE_MS);
});
