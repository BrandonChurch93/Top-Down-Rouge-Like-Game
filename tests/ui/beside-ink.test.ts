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
 * across, stands alone in the middle of a plate of the kit (the composer's mark for its capitals: the mark of
 * src/ui/strip-words.ts `capsOnPlates`, which src/ui/compose.ts lays on every word that pass gives back as well, after
 * the two passes held here have run, so such a word is asked here too) and carries an icon at its left or its right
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
 * A WORD AND THE PICTURE BESIDE IT SHARE ONE MIDDLE (the lead's order of Dec 7, 2026, 2:26 AM MT: "capitals in
 * their own box, one middle for a figure and its picture", and his yes of 2:29 AM to G3's pick: "the word holds,
 * the picture comes to it (the composer tells the painter how far up the picture stands so its middle is on the
 * middle of the capitals); no word moves [...] the census as a test that holds it"). The painter stands a picture
 * at the middle of its word's box and a word that is not set by its capitals on its line's box, so the capitals'
 * middle stood over the picture's (the arrows of Skip on the hand, upright phone: 8 px; the coins of Gold kept on
 * Defeat, the horseshoe of a mutation's line). Held here on every carried file: of a word on one line, in the
 * middle of its box up and down, that is not set by its capitals and carries a picture at its left or its right
 * that is no icon of a plate's seat, the picture's middle (the box's, less what the composer tells: `iconRise`)
 * stands on the middle of the word's capitals within a whole pixel. The capitals are reckoned by the painter's own
 * sums (src/ui/paint.ts `lineBox`, the line's box in the middle of the room, on a whole pixel) and the widths of
 * the game's table, not by the composer's. A word that is no such word is told no rise, and no picture is raised
 * onto the letters of a word it did not meet (a one-line word's line box as wide as the table tells it; else its room).
 * No number of the game and no word of it stands here.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import styles from '../../src/data/ui/styles.json';
import { groupOf, iconWidth, wordsRoom } from '../../src/ui/beside';
import { PAINTED_DEAD } from '../../src/ui/compose';
import { COMMITTED, lay, rowOf } from '../../src/ui/kit-register';
import type { LayoutFile } from '../../src/ui/layouts';
import edges from '../../src/ui/part-edges.json';
import { seatOf } from '../../src/ui/seat';
import ink from '../../src/ui/face-ink.json';
import { lineMeasure } from '../../src/ui/own-words';
import { capsOf, wordInk } from '../../src/ui/strip-words';
import tailPlates from '../../src/ui/tail-plates.json';
import { composed, meetsBy, ready } from './warning-walk';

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
type Told = Thing & { kind: 'text'; caps?: true; fit?: number; across?: number; iconRise?: number };
type Paint = typeof import('../../src/ui/paint');
let paint: Paint;
/** The face's rise and fall, in em (src/ui/face-ink.json). */
const FACE = ink as unknown as { rise: number; fall: number };
/** The styles of the game's words, by name: every one of the one family, so any of them tells a word's width at its own weight. */
const STYLES = (styles as unknown as { styles: Record<string, { font: string }> }).styles;
const ANY_STYLE = Object.keys(STYLES)[0];

/**
 * A word beside its picture as the painter draws the two, by the painter's own sums: the capitals' middle of the
 * word on its one line, and the picture's box. Null where the word is not on one line or no table measures it.
 */
function drawnBeside(word: Told): { caps: number; icon: { x: number; y: number; width: number; height: number } } | null {
  const beside = word.icon!;
  const measure = lineMeasure(ANY_STYLE, word.weight, word.tracking);
  const caps = capsOf(word.sizePx, word.weight);
  if (measure === null || caps === null || word.unit === undefined) return null;
  const set = { width: iconWidth(COMMITTED, beside.piece, beside.h), height: beside.h, gap: beside.gap, side: beside.side };
  const room = wordsRoom(word.rect, set);
  const letters = measure(word.text, word.sizePx);
  // The lines: as they are told; where the page breaks them itself, one where the word has the room for it; a word of one line is made smaller, never broken.
  const one = word.told !== undefined ? word.told.length === 1 : word.lines === 1 || letters <= room.width;
  if (!one) return null;
  const fit = Math.min(1, room.width > 0 ? room.width / Math.max(1, letters) : 1);
  const line = Math.max(1, word.sizePx * Math.max(word.lineHeight, 1));
  const points = word.sizePx / word.unit;
  const box = paint.lineBox(line, 1, { ascent: 0, content: line }, { rise: Math.round(FACE.rise * points), fall: Math.round(FACE.fall * points), unit: word.unit });
  const y = Math.round(word.rect.y + (word.rect.height - box.height * fit) / HALF - box.top * fit);
  const base = y + Math.round(box.top + (box.base ?? 0)) * fit;
  return { caps: base - (caps * fit) / HALF, icon: groupOf(word.rect, set, { width: letters * fit, height: box.height * fit }, word.align, word.valign).icon };
}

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
function capRoom(items: Thing[], at: number): { left: number; right: number; dead: boolean } | null {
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
  return { left, right, dead: PAINTED_DEAD.includes(plate.piece.part) };
}

let groups = 0;
let moved = 0;
let capped = 0;
/** Of the words judged beside a key cap: how many stand on a lit plate and how many on a plate painted dead (the ruling says lit and dimmed alike). */
const cappedOn = { lit: 0, dead: 0 };
const cappedParts = new Set<string>();
const offCap: string[] = [];
const shapes = new Set<string>();
const off: string[] = [];
const stray: string[] = [];
/** The carried files whose composing threw: the stage leaves such a file, so not one word of it is judged here, and none may be so left. */
const thrown: string[] = [];
/** Where a word's letters can stand: the box of its one line, as wide as the table tells it, laid in its room as it is told; its whole room where it may stand on more lines or no table measures it. */
function lettersOf(word: Told): { x: number; y: number; width: number; height: number } {
  const measure = lineMeasure(ANY_STYLE, word.weight, word.tracking);
  const one = word.told !== undefined ? word.told.length === 1 : word.lines === 1;
  if (measure === null || !one) return word.rect;
  const width = Math.min(word.rect.width, measure(word.text, word.sizePx));
  const height = Math.min(word.rect.height, word.sizePx * Math.max(word.lineHeight, 1));
  return {
    x: word.align === 'left' ? word.rect.x : word.align === 'right' ? word.rect.x + word.rect.width - width : word.rect.x + (word.rect.width - width) / HALF,
    y: word.valign === 'top' ? word.rect.y : word.valign === 'bottom' ? word.rect.y + word.rect.height - height : word.rect.y + (word.rect.height - height) / HALF,
    width, height,
  };
}

let pictured = 0;
let raised = 0;
let farthest = 0;
const picturedScreens = new Set<string>();
const picturedShapes = new Set<string>();
const offCaps: string[] = [];
const strayRise: string[] = [];
const onto: string[] = [];
const passed = { caps: 0, lines: 0, top: 0, seat: 0, edge: 0, unseen: 0 };

beforeAll(async () => {
  await ready();
  paint = await import('../../src/ui/paint');
  for (const screen of readdirSync(LAYOUTS, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort()) {
    const dir = new URL(`${screen}/`, LAYOUTS);
    for (const name of readdirSync(dir).filter((n) => n.endsWith('.json')).sort()) {
      const file = JSON.parse(readFileSync(new URL(name, dir), 'utf8')) as LayoutFile;
      if (!Array.isArray(file.elements) || typeof file.shape !== 'string') continue;
      let items: Thing[];
      try { items = composed(file); } catch { thrown.push(`${screen}/${name}`); continue; }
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
            cappedOn[room.dead ? 'dead' : 'lit'] += 1;
            cappedParts.add(`${file.shape} ${screen}`);
            const by = word.rect.x + word.rect.width / HALF + lean + (word.across ?? 0) - (room.left + room.right) / HALF;
            if (Math.abs(by) > WHOLE_PX) offCap.push(`${said}: the ink stands ${Math.abs(by).toFixed(1)} px ${by < 0 ? 'left' : 'right'} of the middle between the face's inner rim and the cap`);
          }
        }
        // A WORD AND THE PICTURE BESIDE IT SHARE ONE MIDDLE: a word on one line in the middle of its box that is not set by its capitals.
        if (word.icon !== undefined) {
          const why = word.alpha <= 0 ? 'unseen' : word.icon.side === 'top' ? 'top' : word.valign !== 'middle' ? 'edge' : SEAT.includes(word.icon.piece.part) ? 'seat' : word.caps === true ? 'caps' : null;
          const drawn = why === null ? drawnBeside(word) : null;
          if (drawn === null) {
            passed[why ?? 'lines'] += 1;
            if (word.iconRise !== undefined) strayRise.push(`${said} (${why ?? 'lines'})`);
          } else {
            pictured += 1;
            picturedScreens.add(screen);
            picturedShapes.add(file.shape);
            const rise = word.iconRise ?? 0;
            if (rise !== 0) raised += 1;
            const by = drawn.icon.y + drawn.icon.height / HALF - rise - drawn.caps;
            farthest = Math.max(farthest, Math.abs(by));
            if (Math.abs(by) > WHOLE_PX) offCaps.push(`${said} with ${word.icon.piece.part}: the picture's middle stands ${Math.abs(by).toFixed(1)} px ${by < 0 ? 'over' : 'under'} the middle of the word's capitals`);
            // Nothing rides that makes a thing worse than main: the raised picture meets the letters of no word it did not meet where the box's middle had it.
            const up = { ...drawn.icon, y: drawn.icon.y - rise };
            const met = rise === 0 ? undefined : items.find((other) => other !== item && other.kind === 'text' && other.alpha > 0 && meetsBy(up, lettersOf(other as Told)) && !meetsBy(drawn.icon, lettersOf(other as Told)));
            if (met !== undefined && met.kind === 'text') onto.push(`${said} with ${word.icon.piece.part}: raised ${rise} px onto "${met.text}"`);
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
  it('is read on carried files of more than one window, and the composing of not one carried file throws', () => {
    expect(told(thrown)).toEqual(told([]));
    expect(shapes.size).toBeGreaterThan(1);
    expect(groups).toBeGreaterThan(shapes.size);
  }, BESIDE_MS);

  it('the group\'s ink has its middle on the room\'s middle across, within a whole pixel', () => {
    console.log(`beside-ink: groups of an icon and its word alone on a plate: ${groups}; moved by the composer: ${moved}; off the middle: ${off.length}`);
    expect(told(off)).toEqual(told([]));
  }, BESIDE_MS);

  it('where a key cap stands on the plate beside the word, the ink has its middle on the middle of the room from the lit face\'s inner rim to the cap, within a whole pixel, lit and dimmed alike', () => {
    console.log(`beside-ink: words beside a key cap on their plate: ${capped}, on a lit plate ${cappedOn.lit}, on a plate painted dead ${cappedOn.dead} (${[...cappedParts].sort().join(', ')}); off the room's middle: ${offCap.length}`);
    expect(capped).toBeGreaterThan(0);
    expect({ lit: cappedOn.lit > 0, dead: cappedOn.dead > 0 }).toEqual({ lit: true, dead: true });
    expect(told(offCap)).toEqual(told([]));
  }, BESIDE_MS);

  it('no other word is told a move across', () => {
    expect(told(stray)).toEqual(told([]));
  }, BESIDE_MS);
});

describe('a word and the picture beside it share one middle', () => {
  it('is read on carried files of more than one window and more than one screen, and the game\'s words are of one family', () => {
    expect(new Set(Object.values(STYLES).map((style) => style.font)).size).toBe(1);
    expect(picturedShapes.size).toBeGreaterThan(1);
    expect(picturedScreens.size).toBeGreaterThan(1);
    expect(pictured).toBeGreaterThan(picturedScreens.size);
  }, BESIDE_MS);

  it('the picture\'s middle stands on the middle of the capitals of its one-line word, within a whole pixel', () => {
    console.log(`beside-ink: one-line words not set by their capitals with a picture at their side: ${pictured} on ${picturedScreens.size} screens; told a rise: ${raised}; farthest ${farthest.toFixed(1)} px; off: ${offCaps.length}; not judged: ${Object.entries(passed).map(([k, n]) => `${k} ${n}`).join(', ')}`);
    expect(told(offCaps)).toEqual(told([]));
  }, BESIDE_MS);

  it('no other word is told a rise: a word set by its capitals, a word of more lines, a picture over its word, a seat\'s icon, a word at an edge of its box, a word not seen', () => {
    expect(told(strayRise)).toEqual(told([]));
  }, BESIDE_MS);

  it('no picture is raised onto the letters of a word it did not meet', () => {
    expect(told(onto)).toEqual(told([]));
  }, BESIDE_MS);
});
