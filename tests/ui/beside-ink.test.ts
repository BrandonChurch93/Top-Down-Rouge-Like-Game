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
 * A KEY CAP ON THE PLATE ENDS THE ROOM (the lead's ruling (A) of Dec 6, 2026, 10:35 AM MT on the sixth reader's
 * sixteenth table: "THE TOOL ROW ON THE COMPUTER: the room is the lit face from the inner rim to the key cap,
 * NEVER the plate's outer box [...] within 1.0, lit and dimmed alike"): where another piece of the kit stands on
 * the word's plate beside the word, at its rows, the ink of the word (with its icon, where it has one) has its
 * middle on the middle of the room from the plate's lit flat face's inner rim (src/ui/part-edges.json
 * `flat_ends`, read from the plate's own picture, as the register lays the plate) to that piece's near edge,
 * within a whole pixel, on a lit plate and on a plate painted dead alike.
 * No number of the game and no word of it stands here.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { iconWidth } from '../../src/ui/beside';
import { PAINTED_DEAD } from '../../src/ui/compose';
import { COMMITTED, lay, rowOf } from '../../src/ui/kit-register';
import type { LayoutFile } from '../../src/ui/layouts';
import edges from '../../src/ui/part-edges.json';
import { seatOf } from '../../src/ui/seat';
import { wordInk } from '../../src/ui/strip-words';
import tailPlates from '../../src/ui/tail-plates.json';
import { composed, ready } from './warning-walk';

/** This test's own time limit, in milliseconds: it composes every carried file (the lead's rule of the named limit). */
const BESIDE_MS = 240_000;
const SHOWN = 8;
const HALF = 2;
const WHOLE_PX = 1;
const EDGES = (edges as unknown as { parts: Record<string, { size: [number, number]; ends?: [number, number]; face?: [number, number, number, number]; flat_ends?: [number, number] } | undefined> }).parts;
/** The icons of a plate's seat: the painter sets such an icon in its socket at the plate's end, and it is no group with its word. */
const SEAT = seatOf(COMMITTED)?.seat.icons ?? [];
/** The kit's key caps, by the beginnings of their parts' names (src/ui/tail-plates.json `caps`). */
const CAPS = (tailPlates as unknown as { caps: string[] }).caps;
const LAYOUTS = new URL('../../src/ui/layouts/', import.meta.url);
type Thing = ReturnType<typeof composed>[number];
type Told = Thing & { kind: 'text'; caps?: true; fit?: number; across?: number };

/** Where a thing is drawn across: its picture as the register lays it in its box, or its box. */
function drawnAcross(it: Thing): { x: number; width: number; scale: number | null } {
  const drawn = it.kind !== 'text' && it.piece !== undefined ? lay(COMMITTED, it.piece, it.rect) : null;
  if (drawn === null || !('part' in drawn) || drawn.kind === 'tiles') return { x: it.rect.x, width: it.rect.width, scale: null };
  const size = EDGES[drawn.part]?.size;
  if (drawn.kind === 'whole') return { x: drawn.x, width: drawn.width, scale: size === undefined ? null : drawn.width / size[0] };
  const scale = (drawn as unknown as { scale: number }).scale;
  return { x: drawn.x, width: drawn.width * scale, scale };
}
/** The room of a word beside a key cap: from the inner rim of its plate's lit flat face to the cap, or null where no key cap stands on its plate beside it. */
function capRoom(items: Thing[], at: number): { left: number; right: number } | null {
  const word = items[at]!;
  const [mx, my] = [word.rect.x + word.rect.width / HALF, word.rect.y + word.rect.height / HALF];
  const inRows = (it: Thing): boolean => my >= it.rect.y && my <= it.rect.y + it.rect.height;
  let on = -1;
  for (let i = at - 1; i >= 0 && on < 0; i -= 1) {
    const it = items[i]!;
    if (it.kind === 'text' || it.piece === undefined || !inRows(it) || mx < it.rect.x || mx > it.rect.x + it.rect.width) continue;
    on = i;
  }
  const plate = on < 0 ? null : items[on]!;
  if (plate === null || plate.kind === 'text' || plate.piece === undefined || !(rowOf(COMMITTED, plate.piece)?.row.kind === 'plate' || PAINTED_DEAD.includes(plate.piece.part))) return null;
  const beside = items.filter((it, i) => i > on && it.kind !== 'text' && it.piece !== undefined && CAPS.some((cap) => it.piece!.part.startsWith(cap)) && it.alpha > 0 && inRows(it) && (mx < it.rect.x || mx > it.rect.x + it.rect.width)
    && it.rect.x >= plate.rect.x && it.rect.x + it.rect.width <= plate.rect.x + plate.rect.width && it.rect.y >= plate.rect.y && it.rect.y + it.rect.height <= plate.rect.y + plate.rect.height);
  if (beside.length === 0) return null;
  const table = EDGES[plate.piece.part];
  const ends = table?.flat_ends ?? (table?.face !== undefined ? [table.face[0], table.face[2]] : undefined);
  const drawn = drawnAcross(plate);
  if (ends === undefined || drawn.scale === null) return null;
  let left = Math.max(plate.rect.x, drawn.x) + ends[0]! * drawn.scale;
  let right = Math.min(plate.rect.x + plate.rect.width, drawn.x + drawn.width) - ends[1]! * drawn.scale;
  for (const piece of beside) {
    const d = drawnAcross(piece);
    if (d.x + d.width / HALF > mx) right = Math.min(right, d.x);
    else left = Math.max(left, d.x + d.width);
  }
  return { left, right };
}

let groups = 0;
let moved = 0;
let capped = 0;
const cappedParts = new Set<string>();
const offCap: string[] = [];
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
      for (const [at, item] of items.entries()) {
        if (item.kind !== 'text') continue;
        const word = item as Told;
        const said = `${screen}/${name}: "${word.text}"`;
        // A KEY CAP ON THE PLATE ENDS THE ROOM: a word alone in the middle of its plate (the mark for its capitals), of one line, set in the middle across.
        const room = word.caps === true && word.align === 'center' && word.lines === 1 && word.alpha > 0 ? capRoom(items, at) : null;
        const letters = room === null ? null : wordInk(word.text, word.sizePx * (word.fit ?? 1), word.weight);
        if (room !== null && letters !== null) {
          const beside = word.icon;
          const ends = beside === undefined ? undefined : EDGES[beside.piece.part]?.ends;
          const iconWide = beside === undefined ? 0 : iconWidth(COMMITTED, beside.piece, beside.h);
          // The ink's middle from the box's: a word alone by its first and last letter's margins; with its icon, by the icon's paint at its farthest and the far letter's margin.
          const lean = beside === undefined ? (letters.left - letters.right) / HALF
            : ends === undefined || beside.side === 'top' ? null
              : (beside.side === 'left' ? (ends[0] / EDGES[beside.piece.part]!.size[0]) * iconWide - letters.right : letters.left - (ends[1] / EDGES[beside.piece.part]!.size[0]) * iconWide) / HALF;
          if (lean !== null) {
            capped += 1;
            cappedParts.add(`${file.shape} ${screen}`);
            const by = word.rect.x + word.rect.width / HALF + lean + (word.across ?? 0) - (room.left + room.right) / HALF;
            if (Math.abs(by) > WHOLE_PX) offCap.push(`${said}: the ink stands ${Math.abs(by).toFixed(1)} px ${by < 0 ? 'left' : 'right'} of the middle between the face's inner rim and the cap`);
          }
        }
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

  it('where a key cap stands on the plate beside the word, the ink has its middle on the middle of the room from the lit face\'s inner rim to the cap, within a whole pixel, lit and dimmed alike', () => {
    console.log(`beside-ink: words beside a key cap on their plate: ${capped} (${[...cappedParts].sort().join(', ')}); off the room's middle: ${offCap.length}`);
    expect(capped).toBeGreaterThan(0);
    expect(told(offCap)).toEqual(told([]));
  }, BESIDE_MS);

  it('no other word is told a move across', () => {
    expect(told(stray)).toEqual(told([]));
  }, BESIDE_MS);
});
