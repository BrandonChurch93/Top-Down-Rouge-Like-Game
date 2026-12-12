// THE WORDS OF THE RUN'S TOP STRIP STAND CENTRED (the lead's rule of Dec 5, 2026, 10:01 PM MT, on Brandon's
// word of 9:31 PM after playing: "Your level, how many kills you have, and so on. Pretty much everything is
// misaligned inside of its container"): every word of the strip stands centred BOTH WAYS in the CLEAR ROOM of
// its plate, "the room the plate leaves between its own inner edges once its seal or icon and that icon's gap
// are taken off. Across: the middle of the word's drawn ink at the middle of that room. Up and down: the middle
// of the digits' or capitals' height at the middle of the plate (the ink, not the line box)", at every length of
// the value; and "the coin and the skull are centred up and down in their plates as well". It changes the align
// of the composed layouts (LR492 (1)) "for these words alone"; no carried file is edited and no value is typed:
// the plate's inner edges are the kit's own (`clear_from` of its row of the register, src/ui/kit-register.ts
// `clearOf`), the icon's gap is the file's own (the word's carried left edge), and where the ink of a word
// stands in its letters' advance is the face's own (src/ui/face-ink.json, made by tests/ui/fit/face-ink.py).
//
// `stripWords` gives a copy of a file's top row in which a word of the strip carries its clear room as its box
// and is marked to be set by its ink (`ink`); the composer lays the copy (src/ui/compose.ts) and the painter
// sets a marked word by `inkPlace` (src/ui/paint.ts). No Pixi here: plain data and sums.
import ink from './face-ink.json';
import frameFaces from './frame-faces.json';
import edges from './part-edges.json';
import namePlateRooms from './name-plates.json';
import tailPlates from './tail-plates.json';
import type { Item } from './compose';
import type { LayoutElement } from './layouts';
import type { Rect } from './window-rule';

/** The words of the strip: the HUD's own family of keys (src/data/text.json), and no word of another family. */
export const STRIP_KEYS = 'run.hud.';

/** A word of a layout that is set by its ink. */
export type Inked = LayoutElement & { ink?: true };

/**
 * What a part leaves clear, as the register tells it of the box it is drawn in. A plate: how far in from its
 * left and its right end its own art stops in the rows its content stands in, in the box's units. A piece (a
 * seal, an icon): the whole picture, which is no room across of its own.
 */
export type Clear = { kind: 'plate'; left: number; right: number; face?: Sides; paint?: Sides; faceAt?: Ends; paintAt?: Ends } | { kind: 'piece'; paint?: Sides; paintAt?: Ends };

/**
 * The left and right of a part's paint (`paintAt`) or of a plate's face (`faceAt`) AT THE ROWS a word stands in:
 * `from` and `to` are measured down from the top of the box the part is drawn in, in the box's units. A round
 * seal, a stack of coins and a chevron's point do not end at one place in every row.
 */
export type Ends = (from: number, to: number) => { left: number; right: number };

/**
 * How far in from each side of the box a part is drawn in something of its picture stands, in the box's units:
 * `paint`, where its paint begins (a seal's or an icon's own shape inside its picture; a plate's outer edge);
 * `face`, where a plate's flat face begins inside its rim, its bevel and what is painted on it.
 */
export interface Sides { left: number; top: number; right: number; foot: number }

type Four = [number, number, number, number];
type Bands = [number, number][];
const EDGES = (edges as unknown as { parts: Record<string, { size: [number, number]; ends?: [number, number]; paint?: Four; paint_rows?: Bands; flat?: [number, number]; flat_ends?: [number, number]; lit?: Four; lit_rows?: Bands; lit_on?: Record<string, { lit: Four; lit_rows?: Bands } | undefined>; face?: Four; face_rows?: Bands } | undefined> }).parts;
/** The rows of a word a shape's ends are read at: an odd count, so the middle one is one of them. */
const SAMPLES = 45;
const middleOf = (list: number[]): number => [...list].sort((a, b) => a - b)[Math.floor(list.length / HALF)]!;

/** How a part is laid on a box, as the register's `lay` tells it (src/ui/kit-register.ts): a whole picture, or a plate in slices at one scale. */
export type Drawn =
  | { kind: 'whole'; part: string; x: number; y: number; width: number; height: number }
  | { kind: 'slices'; part: string; x: number; y: number; width: number; height: number; scale: number; cut: { left: number; right: number } }
  | { kind: string };

/**
 * What a part leaves clear, BY ITS PAINT (the lead's rule of Dec 6, 2026, 1:48 and 1:50 AM MT: a word stands
 * in the middle of the room the eye sees, and "the room's ends are the PAINTED edges at the word's rows, read
 * from the kit's pictures by a script into a carried table"): the register's word of it (`clear`), with where
 * its paint and its face stand as the table tells them of its picture (src/ui/part-edges.json, made by
 * tests/ui/fit/part-edges.py), at the scale the part is drawn on `box`. A plate's face ends are its room's ends
 * where the table tells them and they lie in the plate's own ends (which are drawn at one scale; its run is
 * stretched). A part the table does not hold, or one not drawn as a picture, is as the register tells it.
 */
export function paintedClear(drawn: Drawn, box: Rect, clear: Clear | null, on?: string): Clear | null {
  if (clear === null || !('part' in drawn)) return clear;
  const row = EDGES[drawn.part];
  if (row === undefined) return clear;
  const whole = drawn.kind === 'whole';
  const [sx, sy] = whole ? [drawn.width / row.size[0], drawn.height / row.size[1]] : [(drawn as { scale: number }).scale, (drawn as { scale: number }).scale];
  const [wide, high] = whole ? [drawn.width, drawn.height] : [drawn.width * sx, drawn.height * sy];
  const sides = (of: Four): Sides => ({
    left: drawn.x - box.x + of[0] * sx,
    top: drawn.y - box.y + of[1] * sy,
    right: box.x + box.width - (drawn.x + wide) + of[2] * sx,
    foot: box.y + box.height - (drawn.y + high) + of[3] * sy,
  });
  // The ends at a word's rows: the middle one of the ends at SAMPLES rows spread evenly through them, each read
  // between the middles of the table's runs of rows (which tell a shape from its top to its foot), so a slanted
  // end (a chevron's point, a round seal) is told as a reader's eye takes it over the word's rows.
  const endsAt = (of: Four, bands: Bands | undefined, within: { left: number; right: number } | null): Ends => {
    const all = sides(of);
    return (from, to) => {
      const high = box.height - all.top - all.foot;
      if (bands === undefined || !(high > 0) || !(to > from)) return { left: all.left, right: all.right };
      const run = high / bands.length;
      const read = (row: number, side: 0 | 1): number => {
        const at = Math.min(bands.length - 1, Math.max(0, (row - all.top) / run - 1 / HALF));
        const [a, b] = [bands[Math.floor(at)]!, bands[Math.min(bands.length - 1, Math.floor(at) + 1)]!];
        return a[side] + (b[side] - a[side]) * (at - Math.floor(at));
      };
      const rows = Array.from({ length: SAMPLES }, (_, k) => from + ((to - from) * (k + 1 / HALF)) / SAMPLES);
      const [left, right] = [middleOf(rows.map((row) => read(row, 0))), middleOf(rows.map((row) => read(row, 1)))];
      if (within !== null && (left > within.left || right > within.right)) return { left: all.left, right: all.right };
      const at = sides([left, of[1], right, of[3]]);
      return { left: at.left, right: at.right };
    };
  };
  const cut = whole ? null : (drawn as { cut: { left: number; right: number } }).cut;
  const paint = row.paint !== undefined ? { paint: sides(row.paint), paintAt: endsAt(row.paint, row.paint_rows, cut) } : {};
  // A piece's ends at a word's rows are those of its LIT paint where the table tells it apart: the strip's
  // plates are dark, and a seal's rim in its own shade is not where the eye ends the seal on them.
  // `on`: the plate the piece lies on, where the table tells its lit paint on that plate's ground apart.
  const lit = (on !== undefined ? row.lit_on?.[on] : undefined) ?? (row.lit !== undefined ? { lit: row.lit, lit_rows: row.lit_rows } : undefined);
  if (clear.kind === 'piece') return !whole ? clear : lit !== undefined ? { ...clear, ...paint, paintAt: endsAt(lit.lit, lit.lit_rows, null) } : { ...clear, ...paint };
  if (cut === null) return clear;
  if (row.face === undefined || row.face[0] > cut.left || row.face[2] > cut.right) return { ...clear, ...paint };
  const face = sides(row.face);
  return { ...clear, ...paint, left: face.left, right: face.right, face, faceAt: endsAt(row.face, row.face_rows, cut) };
}

type Box = [number, number, number, number];
const boxOf = (el: LayoutElement): Box | null => (el.box !== undefined && el.hidden !== true && el.box[2]! > 0 && el.box[3]! > 0 ? (el.box as Box) : null);
const HALF = 2;
const THIRD = 3;
const midX = (b: Box): number => b[0] + b[2] / HALF;
const midY = (b: Box): number => b[1] + b[3] / HALF;
const holds = (b: Box, x: number, y: number): boolean => x >= b[0] && x <= b[0] + b[2] && y >= b[1] && y <= b[1] + b[3];
const rowsMeet = (a: Box, b: Box): boolean => a[1] < b[1] + b[3] && b[1] < a[1] + a[3];
/**
 * The parts of a file a word of the strip can stand on or beside. A BACKDROP IS NEVER ONE (the lead's order of
 * Dec 6, 2026, 2:27 AM MT: outside a ride the Title's painting is given a part of the kit, src/app/title-art.ts,
 * and it was then "the last part before the clock that holds its middle", so the whole window became the clock's
 * room): what lies behind everything (its box holds every box of the file: a field, a painting), and a layer
 * of art (it carries a `picture`: the rider), whatever part it is drawn as.
 */
function stripParts(elements: readonly LayoutElement[]): { el: LayoutElement; index: number; box: Box }[] {
  const boxes = elements.map(boxOf).filter((b): b is Box => b !== null);
  const [left, top] = [Math.min(...boxes.map((b) => b[0])), Math.min(...boxes.map((b) => b[1]))];
  const [right, foot] = [Math.max(...boxes.map((b) => b[0] + b[2])), Math.max(...boxes.map((b) => b[1] + b[3]))];
  const behindAll = (b: Box): boolean => b[0] <= left && b[1] <= top && b[0] + b[2] >= right && b[1] + b[3] >= foot;
  return elements.map((el, index) => ({ el, index, box: boxOf(el) }))
    .filter((p): p is { el: LayoutElement; index: number; box: Box } => p.el.part !== undefined && p.box !== null && p.el.picture === undefined && !behindAll(p.box));
}

/**
 * A dash that stands for a figure of the strip not yet known: a pinned word the file tells itself, with no key
 * and no letter or figure in it. Its plate is a plate of the strip's row as the figure's is (`onTheRow`: Pause
 * stood 20 px lower on the computer in the 30 files of the boss's bar that show dashes than in every other).
 */
const isStripDash = (el: LayoutElement): boolean => el.pin !== undefined && el.text !== undefined && el.text_key === undefined && !/[\p{L}\p{N}]/u.test(el.text);
const isStripWord = (el: LayoutElement): boolean => el.text_key !== undefined && el.text_key.startsWith(STRIP_KEYS) && (el.lines ?? 1) === 1;

/**
 * A file's top row with the strip's words in their clear rooms. A word of the strip stands on the last part
 * laid before it that holds its middle:
 *  on a plate: its room runs, up and down, the plate's height;
 *    across, from the plate's inner left edge, or from what stands on the plate before the word where that
 *    is further in (a seal or an icon laid on the plate before the word: where that piece's PAINT ends; a plate
 *    laid OVER this one's head, as the level's plate lies over the health bar's: where that plate's paint ends),
 *    to the plate's inner right edge. THE ROOM THE EYE SEES (the lead's rule of Dec 6, 2026, 1:48 AM MT: "from
 *    the ink to the nearest other thing at each side"): the gap the file leaves after a seal or an icon was
 *    counted at the left alone until then, and every figure stood right of the middle by half of it. The word
 *    still keeps that gap from the piece at its longest: its box is the room less the gap at BOTH ends, so its
 *    middle is the room's;
 *  on a piece (the count of level-ups waiting, on the seal): the piece's box;
 *  on nothing (the clock): its own box.
 * The icon or seal before a word on its plate is laid with the middle of its paint at the plate's middle, up and down.
 * A boxed control that stands on the row of the strip's plates (Pause) takes their middle line: `onTheRow`.
 * A backdrop is no part of the strip (`stripParts`): a word that stands on nothing but a field or a painting stands on nothing.
 * A word on a part the register does not tell of (`clearOf` null: no picture, a stand-in) is left as carried.
 * The file is given back itself where it holds no word of the strip.
 */
export function stripWords<F extends { elements: LayoutElement[] }>(file: F, clearOf: (part: LayoutElement, box: Rect, on?: string) => Clear | null, capsOf?: (word: LayoutElement) => number | null): F {
  let laid: LayoutElement[] | null = null;
  const parts = stripParts(file.elements);
  const clear = (p: { el: LayoutElement; box: Box }, on?: { el: LayoutElement }): Clear | null => clearOf(p.el, { x: 0, y: 0, width: p.box[2], height: p.box[3] }, on?.el.part);
  file.elements.forEach((word, at) => {
    const own = boxOf(word);
    if (own === null || !isStripWord(word)) return;
    const [x, y] = [midX(own), midY(own)];
    const under = parts.filter((p) => p.index < at && holds(p.box, x, y));
    const on = under[under.length - 1];
    let room: Box = own;
    if (on !== undefined) {
      const of = clear(on);
      if (of === null) return;
      if (of.kind === 'piece') room = on.box;
      else {
        // Up and down the room is the plate's box: the strip's plates have their faces in the middle of their
        // boxes to less than a pixel as drawn (the table tells them; `face`), and a whole pixel is all a word can move by.
        const top = on.box[1];
        const foot = on.box[1] + on.box[3];
        // The word's rows: its capitals' height about the face's middle (a third of the face where that height is not told).
        const half = (capsOf?.(word) ?? (foot - top) / THIRD) / HALF;
        const rows = (from: number): [number, number] => [(top + foot) / HALF - half - from, (top + foot) / HALF + half - from];
        const face = of.faceAt?.(...rows(on.box[1])) ?? of;
        let left = on.box[0] + face.left;
        const right = on.box[0] + on.box[2] - face.right;
        let gap = 0;
        for (const other of parts) {
          if (other === on || !rowsMeet(other.box, on.box)) continue;
          const end = other.box[0] + other.box[2];
          // Before the word, and reaching into the plate.
          if (!(midX(other.box) < x && end > on.box[0] && other.box[0] < on.box[0] + on.box[2])) continue;
          const its = clear(other, on);
          const isPiece = its?.kind === 'piece' && other.index > on.index && other.index < at;
          // The piece itself: the middle of its paint at the plate's middle, up and down.
          const dy = isPiece ? (top + foot) / HALF - (other.box[1] + (its.paint?.top ?? 0) + other.box[1] + other.box[3] - (its.paint?.foot ?? 0)) / HALF : 0;
          const painted = end - (its?.paintAt?.(...rows(other.box[1] + dy)).right ?? its?.paint?.right ?? 0);
          if (isPiece) {
            // The gap the word keeps at its longest is the file's own: from the piece's BOX to the word's (not from
            // where the piece's paint ends, which lies inside its box: counted from there the room was narrower
            // than the file's by twice that inset, and a figure of five digits with its comma was under half a
            // pixel short of room on the computer, the iPad and the sideways phone: O1688, tests/ui/kills-room.test.ts
            // and tests/ui/binders/hud-figures.test.ts).
            if (painted >= left) { left = painted; gap = Math.max(0, own[0] - end); }
            if (dy !== 0) { laid ??= file.elements.slice(); laid[other.index] = { ...laid[other.index]!, box: [other.box[0], other.box[1] + dy, other.box[2], other.box[3]] }; }
          } else if (its?.kind === 'plate' && other.index > on.index && painted >= left) { left = painted; gap = 0; }
        }
        if (right - gap > left + gap) room = [left + gap, top, right - left - gap - gap, foot - top];
        else if (right > left) room = [left, top, right - left, foot - top];
      }
    }
    laid ??= file.elements.slice();
    const set: Inked = { ...laid[at]!, box: room, align: 'center', ink: true };
    laid[at] = set;
  });
  return underTheShade(leftOfTheControl(onTheRow(laid === null ? file : { ...file, elements: laid })));
}

/** A slot of the top strip, by the part its files name. */
export const SLOT_PART = 'slot.hud';
/** What a card shows over the strip's row: its frame and its wax seal, by the parts their files name (a part, or one of its family). */
export const CARD_PARTS: readonly string[] = ['card.frame', 'seal'];

/**
 * THE CARDS WITH THEIR SEALS STAY CLEAR OF THE SLOTS (the lead's order of Dec 6, 2026, 10:06 AM MT, on the second
 * screens builder's found fault: the sideways phone at Text 125, the chest's peak of three cards, a card's seal
 * over relic slots 5 and 6 of the top strip). The carried files are not moved; the cure is the carry's OWN way:
 * on that same window the files of Text 100 and Text 150 lay no slot at that peak, the cards take the room. So:
 * where a card's frame or a wax seal (`CARD_PARTS`), laid after a slot of the strip, lies on it, the file is
 * given back with no slot of the strip, and with none of the pieces the file lays on a slot (its ready frame and
 * star). A slot of the strip is a part `SLOT_PART` of the file's top row that is pinned to the window; a card's
 * own slots (a fusion's two weapons) stand inside the card and are not the strip's; a slot under a panel is not
 * seen and nothing lies on it. A file whose cards are clear is given back itself.
 */
export function slotsClear<F extends { elements: LayoutElement[] }>(file: F): F {
  const slots = file.elements.map((el, at) => ({ el, at, box: boxOf(el) })).filter((s): s is { el: LayoutElement; at: number; box: Box } => s.box !== null && s.el.part === SLOT_PART && s.el.pin !== undefined && s.el.hidden !== true);
  if (slots.length === 0) return file;
  const first = slots[0]!.at;
  const meet = (a: Box, b: Box): boolean => Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0]) > 0 && Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1]) > 0;
  const isCard = (el: LayoutElement): boolean => el.part !== undefined && CARD_PARTS.some((card) => el.part === card || el.part!.startsWith(`${card}.`));
  // A slot that a later, larger part of the top row holds whole is not seen (the Settings' panel over a paused run): nothing lies ON it.
  const seen = slots.filter((s) => !file.elements.some((el, at) => {
    const own = boxOf(el);
    return at > s.at && own !== null && el.part !== undefined && !isCard(el) && own[2] * own[3] > s.box[2] * s.box[3] && own[0] <= s.box[0] && own[1] <= s.box[1] && own[0] + own[2] >= s.box[0] + s.box[2] && own[1] + own[3] >= s.box[1] + s.box[3];
  }));
  // A card's pieces lie in its own row of the file, each box told from its holder's corner.
  const over = (els: readonly LayoutElement[], dx: number, dy: number): boolean => els.some((el) => {
    const own = boxOf(el);
    if (own === null || el.hidden === true) return false;
    const at: Box = [own[0] + dx, own[1] + dy, own[2], own[3]];
    return (isCard(el) && seen.some((s) => meet(at, s.box))) || over(el.children ?? [], at[0], at[1]);
  });
  if (seen.length === 0 || !over(file.elements.slice(first + 1).filter((el) => el.part !== SLOT_PART), 0, 0)) return file;
  const gone = new Set(slots.map((s) => s.at));
  // What the file lays on a slot, in its top row and pinned as the slot is: the slot's own (a ready frame and its star).
  file.elements.forEach((el, at) => {
    const own = boxOf(el);
    if (own === null || gone.has(at) || at < first || el.pin === undefined || isCard(el)) return;
    if (slots.some((s) => s.el.pin === el.pin && own[0] >= s.box[0] && own[1] >= s.box[1] && own[0] + own[2] <= s.box[0] + s.box[2] && own[1] + own[3] <= s.box[1] + s.box[3])) gone.add(at);
  });
  return { ...file, elements: file.elements.filter((_, at) => !gone.has(at)) };
}

/**
 * A PLATE THAT STANDS SO MANY TIMES ITS WORD'S SIZE HIGH (the lead's rulings of Dec 6, 2026, 7:21 AM MT, on the
 * gate clock's strip "Escaping": "the strip at 2 times its word's size, its top edge kept"; "one named figure,
 * words_tall, on the row bar.escape.track; the third helper's composer reads it"). `timesOf` reads that figure
 * from the part's row of the committed register (null where the row names none): no figure stands here.
 * A part of the file's top row whose row names the figure, and on which a one-line word of the top row stands
 * (the word's middle on the part), is laid `timesOf` times that word's size high (`sizeOf`: as drawn at the
 * file's Text size), its top edge kept; the word and every piece that stands with it on the part (laid after
 * it, their middles on it: the chevrons) go down by half of what the part grew and by what the middle of the part's lit flat face stands under the
 * middle of its picture (src/ui/part-edges.json `flat`), so they keep the face's middle row.
 * A part with no word on it (the gate's clock while it runs) and a file with no such part are given back as they are.
 */
export function tallPlates<F extends { elements: LayoutElement[] }>(file: F, timesOf: (part: LayoutElement) => number | null, sizeOf: (word: LayoutElement) => number | null): F {
  let laid: LayoutElement[] | null = null;
  file.elements.forEach((plate, at) => {
    const box = boxOf(plate);
    const times = plate.part === undefined || box === null ? null : timesOf(plate);
    if (box === null || times === null) return;
    const on = file.elements.map((el, k) => ({ el, k, own: boxOf(el) })).filter((p): p is { el: LayoutElement; k: number; own: Box } => p.k > at && p.own !== null && p.el.pin === plate.pin && holds(box, midX(p.own), midY(p.own)));
    const word = on.find((p) => isWord(p.el) && (p.el.lines ?? 1) === 1);
    const size = word === undefined ? null : sizeOf(word.el);
    if (size === null) return;
    const grown = times * size - box[3];
    if (grown === 0) return;
    laid ??= file.elements.slice();
    laid[at] = { ...plate, box: [box[0], box[1], box[2], box[3] + grown] };
    // THE MIDDLE ROW IS THE LIT FLAT FACE'S, not the box's (the lead's row of Dec 6, 2026, 3:19 PM MT: "in tallPlates the word goes to the middle of the lit flat
    // face by the flat of the table ... on every window"): where the table of edges tells the part's face (`flat`) the word and its pieces stand as much lower
    // (or higher) as the face's middle stands off the picture's middle at the height the part is drawn.
    const edge = EDGES[plate.part!];
    const high = box[3] + grown;
    const off = edge?.flat === undefined ? 0 : ((edge.flat[0] - edge.flat[1]) / HALF / edge.size[1]) * high;
    for (const p of on) laid[p.k] = { ...p.el, box: [p.own[0], p.own[1] + grown / HALF + off, p.own[2], p.own[3]] };
  });
  return laid === null ? file : { ...file, elements: laid };
}

/** THE PLATES DRAWN AS THEIR TALL KIND (src/ui/tail-plates.json `tall`): by screen, then the kept part and its state, the tall part. */
const TALL_KINDS = (tailPlates as unknown as { tall: Record<string, Record<string, string>> }).tall;
/** The tall parts so drawn, of every screen. */
const TALL_PARTS = new Set(Object.values(TALL_KINDS).flatMap((kinds) => Object.values(kinds)));

/**
 * A PLATE DRAWN AS ITS TALL KIND (the lead's order of Dec 6, 2026, 12:03 PM MT on the chest's ribbon: "section.strip.iron.tall
 * is taken. Wire it in the four chest moments ... the name's line laid in the taller face by your line rule so that
 * the capital has its clear rows over and a tail its room under"; the picture and the sheet he looked at are the
 * kit's, KIT 71: "made as much higher as the tall picture is higher than the kept one (its box's height times the two
 * pictures' heights, raised to the layout's next half unit)"). A part of the file, at any depth, that the table
 * names a tall kind for on the file's screen is laid as the tall part, with no state, so much higher.
 * IT GROWS UPWARD ALONE (the lead's order of Dec 6, 2026, 2:20 PM MT on the seventh reader's row 388, the ribbon
 * that grew about its middle over the gold diamond rule under it: "the diamond rule shows as many rows as on f957cb44;
 * whether the ribbon grows upward or the rule moves down with it is your pick"; "no boxed or tall plate takes rows
 * from the thing under it"). PICK (that order): upward; under the rule the card's lines end at the card's foot and
 * have no row to give. So its foot is the kept plate's foot, and of the pieces beside it in the file:
 *  what stood at or under its foot is not moved;
 *  what stood on it (its name) keeps its middle;
 *  what stood over it with its foot in the rows it now takes (the picture's tile, whose foot is the ribbon's top)
 *    gives those rows: it ends where the plate begins, and of what it holds, what crosses its middle row (the
 *    picture) is made as much lower, what stands under that row is moved as far up, what stands over it is left.
 *    The picture is drawn whole in a lower tile: none of it is covered.
 * Its width, its place across and everything else of the file are as they were. `highOf`: how high a part's picture
 * stands in the committed register (the kept part with its state, the tall part with none; null where the register
 * holds no such row): no height stands here. The tall part's face is in src/ui/part-edges.json, and it is no plate of
 * `SHADE_PLATES`, so `capsOnPlates` lays its name by the rule of every plate. A file of another screen, and one that
 * lays no such part, is given back as it is.
 */
export function tallKinds<F extends { screen_id: string; elements: LayoutElement[] }>(file: F, highOf: (part: string, state?: string) => number | null): F {
  const kinds = TALL_KINDS[file.screen_id];
  if (kinds === undefined) return file;
  /** A piece made `cut` lower at its foot: what crosses its middle row is made as much lower, what stands under it is moved as far up, what stands over it is left. */
  const lower = (el: LayoutElement, box: Box, cut: number): LayoutElement => {
    const middle = box[3] / HALF;
    const children = el.children?.map((child) => {
      const own = boxOf(child);
      if (own === null) return child;
      if (own[1] >= middle) return { ...child, box: [own[0], own[1] - cut, own[2], own[3]] as Box };
      return own[1] + own[3] > middle ? lower(child, own, cut) : child;
    });
    return { ...el, box: [box[0], box[1], box[2], box[3] - cut], ...(children !== undefined ? { children } : {}) };
  };
  const grown = (els: LayoutElement[]): LayoutElement[] => {
    let laid: LayoutElement[] | null = null;
    const plates: { at: number; box: Box; more: number }[] = [];
    els.forEach((el, at) => {
      const children = el.children === undefined ? undefined : grown(el.children);
      const tall = el.part === undefined ? undefined : kinds[el.state === undefined ? el.part : `${el.part} ${el.state}`];
      const box = tall === undefined ? null : boxOf(el);
      const [kept, taller] = tall === undefined || box === null ? [null, null] : [highOf(el.part!, el.state), highOf(tall)];
      if (tall === undefined || box === null || kept === null || taller === null || !(kept > 0)) {
        if (children !== el.children) (laid ??= els.slice())[at] = { ...el, children: children! };
        return;
      }
      const high = Math.ceil(((box[3] * taller) / kept) * HALF) / HALF;
      const out: LayoutElement = { ...el, part: tall, box: [box[0], box[1] + box[3] - high, box[2], high], ...(children !== undefined ? { children } : {}) };
      delete out.state;
      (laid ??= els.slice())[at] = out;
      if (high > box[3]) plates.push({ at, box, more: high - box[3] });
    });
    const all = laid as LayoutElement[] | null;
    if (all === null) return els;
    for (const plate of plates) {
      const [x, y, w, h] = plate.box;
      const top = y - plate.more;
      all.forEach((el, at) => {
        const own = at === plate.at ? null : boxOf(el);
        if (own === null || own[0] + own[2] <= x || own[0] >= x + w) return;
        const foot = own[1] + own[3];
        // What stood on the plate keeps the plate's middle.
        if (own[1] >= y && foot <= y + h) all[at] = { ...el, box: [own[0], own[1] - plate.more / HALF, own[2], own[3]] };
        // What stood over it, its foot in the rows the plate now takes, ends where the plate begins.
        else if (foot <= y && foot > top && own[1] < top) all[at] = lower(el, own, foot - top);
      });
    }
    return all;
  };
  const elements = grown(file.elements);
  return elements === file.elements ? file : { ...file, elements };
}

/** What `boxedPlates` asks about the word a plate carries: its letters, how large they are drawn in the window's own pixels, their weight, and how wide its line is drawn there (null where its face's widths are not told). */
export interface BoxedWord { said: string; sizePx: number; weight: number; widePx: number | null }

/** THE PLATES LAID BY THEIR WORD'S BOX (src/ui/tail-plates.json `boxed`): by screen (the carried file's `screen_id`), the parts. */
const BOXED = (tailPlates as unknown as { boxed: Record<string, string[]> }).boxed;
/** How near the place where a row changes a plate's top is tried, in parts of a pixel: at the place and this far to each side of it. */
const ROW_TURN_PX = 1 / 64;

/**
 * HOW FAR IN FROM A SIDE OF ITS PICTURE THE LIT FLAT FACE OF A PART BEGINS AT ITS NARROWEST ROW, the first or the last row of its flat, in
 * the picture's own pixels (src/ui/part-edges.json): the face's end at that row (`face_rows`: the runs of rows that the row reaches; a run
 * that tells no cut tells the middle's end) and the shade its rim throws inside it (`flat_ends` less `face`). A face cut at its corners
 * (the pale pill's) is so much narrower there than in its middle. Null where the table tells no flat face of the part.
 */
function cornerOf(part: string, side: 0 | 1): number | null {
  const edge = EDGES[part];
  if (edge?.face === undefined || edge.flat === undefined) return null;
  const [face, bands, flat] = [edge.face, edge.face_rows, edge.flat];
  const plain = side === 0 ? face[0] : face[2];
  const shade = (edge.flat_ends?.[side] ?? plain) - plain;
  if (bands === undefined) return plain + shade;
  const run = (edge.size[1] - face[1] - face[3]) / bands.length;
  const at = (row: number): number => Math.max(plain, ...bands.filter((_, k) => face[1] + (k + 1) * run > row && face[1] + k * run < row + 1).map((band) => band[side]));
  return Math.max(at(flat[0]), at(edge.size[1] - flat[1] - 1)) + shade;
}

/**
 * WHETHER THE LINE RULE HOLDS ON A PLATE SO HIGH, WHEREVER IN A PIXEL ITS TOP STANDS: the rule of every plate as `capsOnPlates` lays it
 * (the capitals in the middle of the plate; a word with a tail lifted until 2 rows of the lit flat face stay clear under the room of the
 * face's deepest tail at its size, no further than `TAIL_LIFT_MOST_PX` and no further than keeps the middle of its capitals within as much
 * of the middle of its plate or of its lit face) leaves `TAIL_CLEAR_PX` rows clear under that room, and as many over the capitals when the
 * word is lifted as far as it may be (like plates share the highest line). `high`, `caps`, `tail`: in the window's pixels; `flat`: the lit
 * flat face in the picture's own rows from its top and its foot, and the picture's height. The rows are counted as there: `litRows`,
 * `tailRow`, the baseline on a whole pixel; and A CLEAR ROW IS A WHOLE ROW of the face (as on a face that fades: under the flat of the pale
 * pill stands a darker row, so a row that is part the face's is no row of it; MEASURED by the kit's row (v) on the iPad's Level Up). A plate's top stands on any part of a pixel (a window of any size, a card laid on a half
 * unit), and the rows change with it at three places: where the face's first row, its last row and the baseline turn. Each is tried, with
 * each side of it, and the whole and the half pixel.
 */
function lineKeeps(flat: [number, number], pictureHigh: number, high: number, caps: number, tail: number): boolean {
  const [topIn, footIn] = [(flat[0] * high) / pictureHigh, (flat[1] * high) / pictureHigh];
  const at = (part: number): boolean => {
    const face = { top: part + topIn, foot: part + high - footIn };
    const lit = litRows(face, true);
    const mid = part + high / HALF;
    const base = Math.round(mid + caps / HALF);
    const body = base - (Math.round(caps) + 1) / HALF;
    const most = Math.min(TAIL_LIFT_MOST_PX, Math.max(0, Math.floor(TAIL_LIFT_MOST_PX + Math.max(body - mid, body - (face.top + face.foot) / HALF) + FILL_HAIR_PX)));
    const need = Math.max(0, tailRow(base, tail) + TAIL_CLEAR_PX - lit.last);
    return need <= most && base - Math.round(caps) - most - lit.first >= TAIL_CLEAR_PX;
  };
  const turns = [topIn, high - footIn, (high + caps + 1) / HALF].map((row) => Math.ceil(row) - row);
  return [0, 1 / HALF, ...turns.flatMap((turn) => [turn - ROW_TURN_PX, turn, turn + ROW_TURN_PX])].every((part) => at(part - Math.floor(part)));
}

/**
 * A PLATE LAID BY ITS WORD'S BOX (src/ui/tail-plates.json `boxed`; the lead's order of Dec 6, 2026, 12:03 PM MT on the pale pill of a Level Up
 * card: "the pill's box by your rule, as his (x); no new picture"; the keeper's row O3097: rows (v) and (x) of the kit's lay test "wait on a
 * rule of the composer and no new picture"). THE BOX SAYS HOW TALL THE PLATE IS MADE, NOT WHERE THE LINE STANDS IN IT (his ruling of Dec 6,
 * 2026, 2:20 PM MT, on the plates that grew about their middle in the window's pixels and lay on their neighbours; "the plates come back in
 * the round after, with a test that no boxed or tall plate takes rows from the thing under it").
 * WHICH: a part of the file, at any depth, that the table names on the file's screen and that carries a word of small letters on one line
 * (`wordOf`: its letters, its size in the window's pixels, its weight; null where it carries none). A word of capitals or figures alone
 * hangs no tail and is held by its middle: its plate is left.
 * HOW HIGH: the least half units of the layout higher at which the line rule keeps its clear rows (`lineKeeps`: whichever letters the word
 * holds, by the face's deepest tail at its size, so that like plates are as high as each other and no plate changes with its word; wherever
 * in a pixel the plate stands). `unitPx`: the window's pixels a unit of the file. A plate that would have to be made more than twice as high
 * is left as it is.
 * WHERE THE ROWS COME FROM. No piece is made smaller and none is laid on another: only empty room between pieces is taken.
 *  ABOUT ITS OWN MIDDLE where both sides have the room (so many whole units higher, half to each side): the plate keeps the middle row the file
 *    gave it, beside what stands in its row (the name beside the pill on the upright phone) and in the column it heads or ends (the name, the
 *    pill, the rank and its pips of a card on the computer and the iPad stand, as one column, by the middle of the card's picture).
 *  A SIDE: the pieces of the plate's own list that stand over it (under it) and meet it across. Where the room between the plate and the
 *    nearest of them holds the half, that room is made smaller and nothing moves. Else that piece goes up with the plate's top (down with
 *    its foot), and every piece after it that it would then meet or come nearer, as one block, as far as THE FIRST EMPTY ROOM THAT HOLDS THE
 *    HALF: between two pieces, or, after the last, to the edge of the piece that holds the list. That room alone is made smaller.
 *    WHAT IS PUSHED PUSHES ON what stands in its own columns, though it stand beside the plate's (a line as wide as the card that goes down
 *    with a pill's foot takes the picture under it along; FOUND on the computer's lesson of the first hand at Text 125).
 *  ONE SIDE HAS NO SUCH ROOM (a name of two lines whose box begins at the card's badges): the plate grows to the other side alone, by the
 *    least half units, where that side has the room for all of it: downward first, else upward. Neither: it is left as the file lays it.
 * AND ACROSS: A PLATE MADE HIGHER IS MADE WIDER WITH IT, ABOUT ITS MIDDLE, until its word's line stands between the ends of its lit flat face
 * at the first and the last row of that flat (`cornerOf`: a face cut at its corners is narrower there, and the corners grow with the plate's
 * height; MEASURED by the kit's row (v) on the computer's Level Up at Text 150, where the corners stood in the letters' columns from the
 * fifth row over the face's foot): by half units, as much at each side, and it takes no more of the empty room at a side than it leaves there
 * (the room to the nearest piece of its list in its rows, or to the edge of the piece that holds the list, whichever side has less: a pill
 * beside a long name on a card's row stays clear of the name and of the card's frame; LOOKED AT on the iPad's Level Up at Text 150, where
 * a pill that took all the room stood against the frame). No piece moves across.
 * PICKS (no line of the plan lays a plate about its word; the lead's order and rulings above, and his "a clear row is a whole row of the
 * still" of Dec 6, 2026, 6:44 PM MT): a clear row of such a plate is a whole row of its face; a plate is made wider only where it was made
 * higher, about its middle, and by no more of the room at a side than it leaves.
 * Everything else of the file is as it was. A file of another screen, and one that lays no such part, is given back as it is. Held by
 * tests/ui/boxed-plates.test.ts.
 */
export function boxedPlates<F extends { screen_id: string; elements: LayoutElement[] }>(file: F, wordOf: (plate: LayoutElement) => BoxedWord | null, unitPx: number): F {
  const parts = BOXED[file.screen_id];
  if (parts === undefined || !(unitPx > 0)) return file;
  /** How many half units higher the plate is laid: the least, or the least even count (`whole`: whole units, a half unit to each side at least); null where it is left. */
  const moreOf = (part: string, high: number, word: BoxedWord, whole: boolean): number | null => {
    const edge = EDGES[part];
    const [caps, tail] = [capsOf(word.sizePx, word.weight), deepTail(word.sizePx, word.weight)];
    if (edge?.flat === undefined || caps === null || tail === null) return null;
    for (let more = 0; more <= high * HALF; more += whole ? HALF : 1) if (lineKeeps(edge.flat, edge.size[1], (high + more / HALF) * unitPx, caps, tail)) return more;
    return null;
  };
  const laid = (els: LayoutElement[], holder: Box | null): LayoutElement[] => {
    const high = holder === null ? null : holder[3];
    let all: LayoutElement[] | null = null;
    els.forEach((el, at) => {
      const children = el.children === undefined ? undefined : laid(el.children, boxOf(el));
      if (children !== el.children) (all ??= els.slice())[at] = { ...el, children: children! };
    });
    /** The plates of this list that were made higher, each with its word. */
    const higher: { at: number; word: BoxedWord }[] = [];
    els.forEach((plate, at) => {
      if (plate.part === undefined || !parts.includes(plate.part) || (plate.lines ?? 1) !== 1) return;
      const word = boxOf(plate) === null ? null : wordOf(plate);
      if (word === null || !canTail(word.said)) return;
      const now = all ?? els;
      const [x, y, w, h] = boxOf(now[at]!)!;
      const others = now.map((el, k) => ({ k, own: k === at ? null : boxOf(el) })).filter((p): p is { k: number; own: Box } => p.own !== null);
      /**
       * The pieces a side moves when the plate's edge goes `by` that way, nearest first; null where the side has no room that holds it. A piece
       * moves that stands in the columns of the plate, or of a piece that moves, nearer than `by` to it: what is pushed pushes on what
       * stands in its own columns (a line as wide as the card under a pill, and the picture under that line).
       */
      const side = (down: boolean, by: number): number[] | null => {
        if (by <= 0) return [];
        const pieces = others.map((p) => ({ k: p.k, x0: p.own[0], x1: p.own[0] + p.own[2], near: down ? p.own[1] - (y + h) : y - (p.own[1] + p.own[3]), far: down ? p.own[1] + p.own[3] - (y + h) : y - p.own[1] }))
          .filter((p) => p.near >= -FILL_HAIR_PX).sort((a, b) => a.near - b.near);
        const pushers = [{ x0: x, x1: x + w, far: 0 }];
        const moved: number[] = [];
        let stop = Infinity;
        for (const piece of pieces) {
          const edges = pushers.filter((q) => piece.x0 < q.x1 - FILL_HAIR_PX && piece.x1 > q.x0 + FILL_HAIR_PX).map((q) => q.far);
          if (edges.length === 0) continue;
          if (piece.near - Math.max(...edges) >= by - FILL_HAIR_PX) { stop = Math.min(stop, piece.near); continue; }
          moved.push(piece.k);
          pushers.push({ x0: piece.x0, x1: piece.x1, far: piece.far });
        }
        const edge = Math.max(...pushers.map((q) => q.far));
        // A piece that stays, beyond all that moves, holds the side.
        if (stop !== Infinity && stop - edge >= by - FILL_HAIR_PX) return moved;
        // Else the room to the edge of the piece that holds the list; a list of the file's top row has no such edge, and a side with no piece on it is free.
        const room = high === null ? (moved.length === 0 ? Infinity : 0) : (down ? high - (y + h) : y) - edge;
        return room >= by - FILL_HAIR_PX ? moved : null;
      };
      const even = moreOf(plate.part, h, word, true);
      const least = moreOf(plate.part, h, word, false);
      if (least === null || least === 0) return;
      // About its middle, a half to each side; else downward alone, else upward alone, by the least; else left.
      const ways: { up: number; down: number }[] = [...(even === null ? [] : [{ up: even / HALF / HALF, down: even / HALF / HALF }]), { up: 0, down: least / HALF }, { up: least / HALF, down: 0 }];
      for (const { up, down } of ways) {
        const [over, under] = [side(false, up), side(true, down)];
        if (over === null || under === null) continue;
        const next = (all ??= els.slice());
        for (const k of over) { const own = boxOf(next[k]!)!; next[k] = { ...next[k]!, box: [own[0], own[1] - up, own[2], own[3]] }; }
        for (const k of under) { const own = boxOf(next[k]!)!; next[k] = { ...next[k]!, box: [own[0], own[1] + down, own[2], own[3]] }; }
        next[at] = { ...next[at]!, box: [x, y - up, w, h + up + down] };
        higher.push({ at, word });
        return;
      }
    });
    // ACROSS, when every plate of the list has its height and every piece its place: what the word's line lacks between the face's corners at the plate's new height,
    // a half unit at a time at each side, and no more of the room at a side than it leaves there.
    for (const { at, word } of higher) {
      const next = all!;
      const [x, y, w, h] = boxOf(next[at]!)!;
      const part = next[at]!.part!;
      const corners = [cornerOf(part, 0), cornerOf(part, 1)];
      const lacks = word.widePx === null || corners[0] === null || corners[1] === null ? 0 : (word.widePx / unitPx - w) / HALF + (Math.max(corners[0], corners[1]) * h) / EDGES[part]!.size[1];
      const rooms = next.map((el, k) => (k === at ? null : boxOf(el))).filter((own): own is Box => own !== null && own[1] < y + h - FILL_HAIR_PX && own[1] + own[3] > y + FILL_HAIR_PX)
        .map((own) => (own[0] + own[2] <= x + FILL_HAIR_PX ? x - own[0] - own[2] : own[0] >= x + w - FILL_HAIR_PX ? own[0] - x - w : 0));
      const room = Math.min(x, holder === null ? Infinity : holder[2] - x - w, ...rooms);
      const wider = Math.max(0, Math.min(Math.ceil(lacks * HALF - FILL_HAIR_PX), Math.floor(room + FILL_HAIR_PX))) / HALF;
      if (wider > 0) next[at] = { ...next[at]!, box: [x - wider, y, w + wider + wider, h] };
    }
    return all ?? els;
  };
  const elements = laid(file.elements, null);
  return elements === file.elements ? file : { ...file, elements };
}

/** A boxed control of the strip: the part its files name for the Pause box, and any of its family. */
export const BOXED_CONTROL = 'button.iconbox.';
/** The wordless pieces of the strip that stand on no plate, by the parts their files name: the experience bar across the window's head, and the clock's flourishes. */
export const STRIP_BARE: readonly string[] = ['bar.xp.', 'timer.flourish'];

/**
 * THE PLAY STRIP of a file, by the places of its pieces in it:
 *  its words: the one-line words of the strip's keys that are pinned to the window's edge (a panel of a screen
 *    that shows a health bar of its own, as the sideways phone's Level Up does, is not pinned: it is the screen's);
 *  the plate of each: the last part laid before it that holds its middle (`stripParts`: never a backdrop);
 *  what is laid on such a plate after it and is no word: the seal and its star, the coin, the skull;
 *  the boxed control of its corner (Pause): pinned, with a role no plate of the strip has (a plate is read, the
 *    control is pressed; the paused tile of a boss's gate clock is read, and is the boss bar's);
 *  the wordless pieces that stand on no plate (`STRIP_BARE`).
 * None where the file holds no pinned word of the strip.
 */
export function stripPieces(elements: readonly LayoutElement[]): number[] {
  const parts = stripParts(elements);
  const strip = new Set<number>();
  const plates: { el: LayoutElement; index: number; box: Box }[] = [];
  elements.forEach((word, at) => {
    const own = boxOf(word);
    if (own === null || word.pin === undefined || !isStripWord(word)) return;
    strip.add(at);
    const under = parts.filter((p) => p.index < at && holds(p.box, midX(own), midY(own)));
    const on = under[under.length - 1];
    if (on !== undefined) { strip.add(on.index); plates.push(on); }
  });
  if (strip.size === 0) return [];
  const read = new Set(plates.map((p) => p.el.role));
  const meet = (a: Box, b: Box): boolean => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && rowsMeet(a, b);
  for (const p of parts) {
    if (p.el.pin === undefined || strip.has(p.index)) continue;
    const name = p.el.part!;
    if (STRIP_BARE.some((bare) => name.startsWith(bare)) || (name.startsWith(BOXED_CONTROL) && p.el.role !== undefined && !read.has(p.el.role))) strip.add(p.index);
    else if (!isWord(p.el) && plates.some((on) => p.index > on.index && meet(p.box, on.box))) strip.add(p.index);
  }
  return [...strip].sort((a, b) => a - b);
}

/**
 * ONE STRIP, ONE STATE (the lead's rulings of Dec 6, 2026, 3:20 and 3:23 AM MT: "a piece of the play strip is
 * drawn under the first whole-window shade of a file and without a state of its own"). The files of Level Up,
 * the chest, Pause and eleven more folders lay the health bar, the level, the clock, the gold and the kills
 * AFTER the shade, bright on it, and the Pause box before it and dimmed besides: one strip in two states. The
 * carried files stay byte for byte (the lead's rule of Dec 6, 2:02 AM MT), so the composer lays them by this
 * rule: every piece of the strip (`stripPieces`) that the file lays after its first shade (an element with
 * `dim`: the composer paints it over the whole window) is drawn just before that shade, in the file's own order
 * among themselves, and no piece keeps a `state`: the shade is the strip's one state. A control under a shade
 * takes no press either way (src/ui/compose.ts: what a shade covers is not live). The file is given back itself
 * where it lays no shade, holds no strip, or already lays its strip so.
 */
export function underTheShade<F extends { elements: LayoutElement[] }>(file: F): F {
  const shade = file.elements.findIndex((el) => el.dim !== undefined && el.dim !== false && el.hidden !== true);
  if (shade < 0) return file;
  const strip = stripPieces(file.elements);
  if (!strip.some((at) => at > shade || file.elements[at]!.state !== undefined)) return file;
  const of = new Set(strip);
  const whole = (el: LayoutElement): LayoutElement => {
    if (el.state === undefined) return el;
    const plain = { ...el };
    delete plain.state;
    return plain;
  };
  return {
    ...file,
    elements: [
      ...file.elements.slice(0, shade).map((el, at) => (of.has(at) ? whole(el) : el)),
      ...strip.filter((at) => at > shade).map((at) => whole(file.elements[at]!)),
      ...file.elements.slice(shade).filter((_, k) => !of.has(shade + k)),
    ],
  };
}

/** The plates that hold a word of the strip or a dash for its figure (`isStripDash`), each with its pin: a boxed control is no plate. */
function rowPlates(elements: readonly LayoutElement[]): { box: Box; pin: string | undefined }[] {
  const plates: { box: Box; pin: string | undefined }[] = [];
  const parts = stripParts(elements);
  elements.forEach((word, at) => {
    const own = boxOf(word);
    if (own === null || !(isStripWord(word) || isStripDash(word))) return;
    const under = parts.filter((p) => p.index < at && !p.el.part!.startsWith(BOXED_CONTROL) && holds(p.box, midX(own), midY(own)));
    const on = under.find((p) => p.box[2] >= own[2]);
    if (on !== undefined) plates.push({ box: on.box, pin: on.el.pin });
  });
  return plates;
}

/**
 * THE STRIP'S BAR STOPS LEFT OF ITS BOXED CONTROL (the lead's ruling of Dec 6, 2026, 4:34 AM MT, row P: "on the
 * computer the XP bar's right end stops left of the Pause button, as it does on the iPad [...] The pills' row is
 * not lowered."). The files of the iPad and of both phones end the bar where the last plate of the control's
 * corner ends (the kills' pill); the wide window's files lay it across the whole head, over the control's
 * columns, and the control, set on the pills' middle line (`onTheRow`), stood two rows under its foot. The
 * carried files stay byte for byte, so the composer lays them by this rule: a wordless bar of the strip
 * (`STRIP_BARE`, with a fill: a child laid in its well, or one that shows a share) that begins left of a boxed control and runs into its columns ends where the
 * last plate of that control's corner left of it ends (PICK: the iPad's own lay); its fill is laid in it as in
 * any track. Left as laid where the corner holds no such plate, or the bar already ends left of the control.
 */
function leftOfTheControl<F extends { elements: LayoutElement[] }>(file: F): F {
  // The control is pressed, a plate is read: the paused tile of a boss's gate clock is drawn as a boxed control and is read (`stripPieces`).
  const read = new Set(file.elements.filter((el) => el.pin !== undefined && el.part !== undefined && !el.part.startsWith(BOXED_CONTROL) && el.role !== undefined && boxOf(el) !== null).map((el) => el.role));
  const controls = file.elements.filter((el) => el.pin !== undefined && el.part !== undefined && el.part.startsWith(BOXED_CONTROL) && el.role !== undefined && !read.has(el.role) && boxOf(el) !== null);
  if (controls.length === 0) return file;
  let plates: { box: Box; pin: string | undefined }[] | null = null;
  let laid: LayoutElement[] | null = null;
  file.elements.forEach((el, at) => {
    const own = boxOf(el);
    if (own === null || el.pin === undefined || el.part === undefined || !STRIP_BARE.some((bare) => el.part!.startsWith(bare)) || !(el.children ?? []).some((child) => child.well === true || child.amount !== undefined)) return;
    let end = own[0] + own[2];
    for (const control of controls) {
      const box = boxOf(control)!;
      if (!(own[0] < box[0] && end > box[0])) continue;
      plates ??= rowPlates(file.elements);
      const ends = plates.filter((p) => p.pin === control.pin && p.box[0] + p.box[2] <= box[0] && p.box[0] + p.box[2] > own[0]).map((p) => p.box[0] + p.box[2]);
      if (ends.length > 0) end = Math.min(end, Math.max(...ends));
    }
    if (end === own[0] + own[2]) return;
    laid ??= file.elements.slice();
    laid[at] = { ...el, box: [own[0], own[1], end - own[0], own[3]] };
  });
  return laid === null ? file : { ...file, elements: laid };
}

/**
 * A boxed control on the row of the strip's plates shares their middle line (the lead's order of Dec 6, 2026,
 * 1:48 AM MT: "the Pause box and the pills of its row share one middle line, or the row is laid so that it
 * reads meant"). The plates of its row: every plate that holds a word of the strip and whose rows meet the
 * control's. Where they all stand on ONE line (the wide window, the iPad, the sideways phone), the control's box
 * is moved up or down so its middle is theirs; where they stand on two (the upright phone: the gold's pill over
 * the kills'), the control is the corner's block beside both and is left as the file lays it.
 * A row is two plates or more on one line: a file that holds one of them alone tells no row, and the control is
 * left as laid; a plate that holds a dash for its figure is a plate of the row (`isStripDash`). So the control
 * stands at ONE place in every file of a window (tests/ui/strip-control-place.test.ts).
 */
function onTheRow<F extends { elements: LayoutElement[] }>(file: F): F {
  const plates = rowPlates(file.elements);
  let laid: LayoutElement[] | null = null;
  file.elements.forEach((el, at) => {
    const own = boxOf(el);
    if (own === null || el.part === undefined || !el.part.startsWith(BOXED_CONTROL)) return;
    // The plates of the control's own corner (they share its pin): the level's plate at the other end of the window is no plate of its row.
    const row = plates.filter((p) => p.pin === el.pin && rowsMeet(p.box, own)).map((p) => p.box);
    const [first, second] = row;
    // ONE PLATE IS NOT A ROW (the seventh reader's row 140, the lead's order of Dec 6, 2026, 4:09 AM MT): on the
    // upright phone a file that holds the gold's pill and not the kills' under it (Level Up, the chest, three
    // lessons, the revive prompt) read as one line, and Pause stood 25 px lower there than in play.
    if (first === undefined || second === undefined || row.some((p) => midY(p) !== midY(first)) || midY(first) === midY(own)) return;
    laid ??= file.elements.slice();
    laid[at] = { ...el, box: [own[0], midY(first) - own[3] / HALF, own[2], own[3]] };
  });
  return laid === null ? file : { ...file, elements: laid };
}

/** The plate of a stat of Victory and of Defeat (its time, its kills, its level): the part its files name. */
export const STAT_PLATE = 'plate.stat';
const isWord = (el: LayoutElement): boolean => el.text !== undefined || el.text_key !== undefined || el.name_id !== undefined;

/**
 * A file's top row with the words of its stats' plates in the middle of the room right of the icon (the lead's
 * ruling of Dec 5, 2026, 11:52 PM MT, (2): "the stat plates cured in the same child (label and figure in the
 * middle of the room right of the icon)"). A stat's plate holds, as its own children, its icon, then its rule,
 * its label and its figure. THE ROOM: across, from the end of the last child before the words that is not a
 * word (the icon, or its rule) to the plate's inner right edge (`clearOf`). The words are moved as one, by one
 * length, so the middle of their ink stands at the room's middle: their ink runs from the first ink of a word
 * set from the left (`sidesOf`: how far into its letters a word's ink begins and how far before their end it
 * ends, in the file's units; its box's own edge where that is not told, or the word is not set from that side)
 * to the last ink of a word set from the right. Where the words stand on one row, each is put with its box's
 * middle at the plate's middle up and down (the composer then sets it there by its capitals). No word is made
 * wider or narrower. A plate with no icon of its own, or one the register tells no inner edges of, is as carried.
 */
export function statWords<F extends { elements: LayoutElement[] }>(file: F, clearOf: (part: LayoutElement, box: Rect) => Clear | null, sidesOf: (word: LayoutElement) => { left: number; right: number } | null): F {
  const laid = statsIn(file.elements, clearOf, sidesOf, false);
  return laid === null ? file : { ...file, elements: laid };
}
/** The parts of a unit a word moved inside a list stands on: a power of two, so that the sums of the list that cuts it are exact. */
const LIST_GRID = 1024;
/**
 * AT ANY DEPTH: where the results do not fit their window the files lay the stats' plates inside the list that
 * scrolls (seven files of Victory and Defeat at Text 125 and 150 on the phones), and there the words stood as
 * the files laid them, up to 3 points left of the room's middle (the lead's order of Dec 8, 2026, 9:26 PM MT:
 * the across of the Defeat plate.stat on the sideways phone at Text 150). INSIDE A LIST (`inside`) the words are
 * moved ACROSS ONLY (the same order: "the UP AND DOWN of that plate [...] STAYS"): each keeps the row its file
 * lays it on. And each stands on a length the composer's sums hold exactly (`LIST_GRID` parts of a unit, far
 * under a pixel): the list cuts every word whose box it finds, by its sums, wider than what is in sight, and a
 * hair lost in a sum (317.9999999999998 of 318) cut a word that was whole.
 */
function statsIn(elements: readonly LayoutElement[], clearOf: (part: LayoutElement, box: Rect) => Clear | null, sidesOf: (word: LayoutElement) => { left: number; right: number } | null, inside: boolean): LayoutElement[] | null {
  let laid: LayoutElement[] | null = null;
  elements.forEach((plate, at) => {
    const own = boxOf(plate);
    const kids = plate.children;
    if (kids !== undefined && plate.part !== STAT_PLATE) {
      const under = statsIn(kids, clearOf, sidesOf, true);
      if (under !== null) { laid ??= elements.slice(); laid[at] = { ...plate, children: under }; }
      return;
    }
    if (plate.part !== STAT_PLATE || own === null || kids === undefined) return;
    const words = kids.map((kid, index) => ({ kid, index, box: boxOf(kid) })).filter((w): w is { kid: LayoutElement; index: number; box: Box } => isWord(w.kid) && w.box !== null);
    const others = kids.filter((kid) => !isWord(kid) && boxOf(kid) !== null);
    const clear = clearOf(plate, { x: 0, y: 0, width: own[2], height: own[3] });
    if (words.length === 0 || !others.some((kid) => kid.icon !== undefined) || clear === null || clear.kind !== 'plate') return;
    const first = Math.min(...words.map((w) => w.box[0]));
    const start = Math.max(clear.left, ...others.map((kid) => boxOf(kid)!).filter((b) => b[0] + b[2] <= first).map((b) => b[0] + b[2]));
    const end = own[2] - clear.right;
    const from = Math.min(...words.map((w) => w.box[0] + (w.kid.align === 'left' ? sidesOf(w.kid)?.left ?? 0 : 0)));
    const to = Math.max(...words.map((w) => w.box[0] + w.box[2] - (w.kid.align === 'right' ? sidesOf(w.kid)?.right ?? 0 : 0)));
    if (!(end > start)) return;
    const dx = (start + end) / HALF - (from + to) / HALF;
    const oneRow = words.every((w) => words.every((other) => rowsMeet(w.box, other.box)));
    const moved = kids.slice();
    for (const w of words) moved[w.index] = { ...w.kid, box: inside ? [Math.round((w.box[0] + dx) * LIST_GRID) / LIST_GRID, w.box[1], w.box[2], w.box[3]] : [w.box[0] + dx, oneRow ? (own[3] - w.box[3]) / HALF : w.box[1], w.box[2], w.box[3]] };
    laid ??= elements.slice();
    laid[at] = { ...plate, children: moved };
  });
  return laid;
}

/**
 * A FIGURE BESIDE ITS COIN STANDS IN THE MIDDLE OF THE ROOM THE COIN AND ITS RULE LEAVE (the lead's ruling (C) of
 * the words rule, Dec 7, 2026: "a word that shares its plate with a picture stands in the middle of the room the
 * picture leaves; that room is its container"; his yes of Dec 9, 2026, 12:38 AM MT: "the box of the riveted pill
 * beside its coin as your next row").
 * THE SHAPE: the files lay a pill of gold as a coin, a rule and ONE figure set in the middle of its box (the total
 * of Victory and of Defeat, the gold of the Chest and of its lesson, the price of Buy Confirm). The painter sets
 * such a figure by its ink in the middle of its box (`inkColumn`), and the files lay the box a few units after the
 * rule and further from the pill's end: the figure stood 1.1 to 1.5 px left of the middle of its room in the four
 * windows (MEASURED on the built page, Dec 8, 2026).
 * THE ROOM: across, from the end of the last thing of the plate before the figure (its rule) to the plate's inner
 * rim at its right end (`endsOf`: the rims as the part is laid on a box, in the units of that box; the composer
 * tells the table's, src/ui/part-edges.json `flat_ends`, the columns the page's check reads). The figure's box is
 * moved ACROSS ONLY, its middle to the room's middle, onto a length the composer's sums hold exactly (`LIST_GRID`:
 * such a pill stands inside the list that scrolls where the results do not fit their window). No word is made
 * wider or narrower; the coin, the rule and the pill are the file's.
 * At any depth. LEFT AS LAID: a plate with more words than one or none (a stat's plate is `statWords`'), a word set
 * from a side (a sentence after its mark), a plate with no icon or no filled rule before the figure, a thing after
 * the figure on the plate, a plate whose rims are not told, a room that does not hold the box.
 */
export function coinFigures<F extends { elements: LayoutElement[] }>(file: F, endsOf: (plate: LayoutElement, box: Rect) => { left: number; right: number } | null): F {
  const laid = coinsIn(file.elements, endsOf);
  return laid === null ? file : { ...file, elements: laid };
}
function coinsIn(elements: readonly LayoutElement[], endsOf: (plate: LayoutElement, box: Rect) => { left: number; right: number } | null): LayoutElement[] | null {
  let laid: LayoutElement[] | null = null;
  elements.forEach((plate, at) => {
    const kids = plate.children;
    if (kids === undefined) return;
    const own = boxOf(plate);
    const seen = kids.map((kid, index) => ({ kid, index, box: boxOf(kid) })).filter((k): k is { kid: LayoutElement; index: number; box: Box } => k.box !== null);
    const words = seen.filter((k) => isWord(k.kid));
    const figure = words[0];
    const others = seen.filter((k) => !isWord(k.kid));
    const shaped = plate.part !== undefined && own !== null && words.length === 1 && figure !== undefined && figure.kid.align !== 'left' && figure.kid.align !== 'right'
      && others.some((k) => k.kid.icon !== undefined) && others.some((k) => k.kid.fill !== undefined && k.kid.part === undefined && k.kid.icon === undefined)
      && others.every((k) => k.box[0] + k.box[2] <= figure.box[0] + figure.box[2] / HALF);
    if (!shaped) {
      const under = coinsIn(kids, endsOf);
      if (under !== null) { laid ??= elements.slice(); laid[at] = { ...plate, children: under }; }
      return;
    }
    const ends = endsOf(plate, { x: 0, y: 0, width: own[2], height: own[3] });
    if (ends === null) return;
    const from = Math.max(ends.left, ...others.map((k) => k.box[0] + k.box[2]));
    const x = Math.round(((from + ends.right) / HALF - figure.box[2] / HALF) * LIST_GRID) / LIST_GRID;
    if (x === figure.box[0] || x < from || x + figure.box[2] > ends.right) return;
    const moved = kids.slice();
    moved[figure.index] = { ...figure.kid, box: [x, figure.box[1], figure.box[2], figure.box[3]] };
    laid ??= elements.slice();
    laid[at] = { ...plate, children: moved };
  });
  return laid;
}

/**
 * A WORD AND THE FIGURE AFTER IT ARE ONE GROUP IN THE MIDDLE OF THEIR PLATE (the lead's rule of a word in its
 * box, Dec 6, 2026, 1:50 AM MT, point 2: an icon and its word stand as one group; the sixth reader's row B22:
 * the buy button's word, its coins and the price 280 stood 11.5 px left of the face's middle on the computer).
 * The files lay such a button as two words of one plate: a word in the middle of its own box, and after it on
 * the same rows a word set left with its icon before it; each file moved the pair by the layout tool's measure
 * of the price, and the price a binder writes is seldom the file's. Here the pair is moved as one, the room
 * between the two as the file lays it, so that THE INK of the group has its middle at the plate's: from the
 * first letter's ink of the first word (its letters' width about the middle of its box) to the last letter's
 * ink of the second (its box's left, the icon, the gap, its letters' width), in the file's own units.
 * At any depth. Left as laid: a part whose words are not exactly such a pair, a word on more lines than one,
 * a word wider than its box, a width or an icon not known.
 */
export function pairWords<F extends { elements: LayoutElement[] }>(file: F, wideOf: (word: LayoutElement) => number | null, sidesOf: (word: LayoutElement) => { left: number; right: number } | null, iconOf: (word: LayoutElement) => number | null): F {
  const laid = pairsIn(file.elements, wideOf, sidesOf, iconOf);
  return laid === null ? file : { ...file, elements: laid };
}
function pairsIn(elements: readonly LayoutElement[], wideOf: (word: LayoutElement) => number | null, sidesOf: (word: LayoutElement) => { left: number; right: number } | null, iconOf: (word: LayoutElement) => number | null): LayoutElement[] | null {
  let laid: LayoutElement[] | null = null;
  elements.forEach((plate, at) => {
    const kids = plate.children;
    if (kids === undefined) return;
    const under = pairsIn(kids, wideOf, sidesOf, iconOf);
    const moved = pairMoved(plate, under ?? kids, wideOf, sidesOf, iconOf);
    if (under === null && moved === null) return;
    laid ??= elements.slice();
    laid[at] = { ...plate, children: moved ?? under! };
  });
  return laid;
}
function pairMoved(plate: LayoutElement, kids: readonly LayoutElement[], wideOf: (word: LayoutElement) => number | null, sidesOf: (word: LayoutElement) => { left: number; right: number } | null, iconOf: (word: LayoutElement) => number | null): LayoutElement[] | null {
  const own = boxOf(plate);
  if (own === null || plate.part === undefined) return null;
  const words = kids.map((kid, index) => ({ kid, index, box: boxOf(kid) })).filter((w): w is { kid: LayoutElement; index: number; box: Box } => isWord(w.kid) && w.kid.size !== undefined && w.box !== null && w.kid.hidden !== true);
  if (words.length !== HALF) return null;
  const [a, b] = words.sort((p, q) => p.box[0] - q.box[0]) as [typeof words[number], typeof words[number]];
  const oneLine = (w: LayoutElement): boolean => (w.lines ?? 1) === 1;
  if (!oneLine(a.kid) || !oneLine(b.kid) || midY(a.box) !== midY(b.box) || a.box[0] + a.box[2] > b.box[0]) return null;
  if (a.kid.icon !== undefined || !(a.kid.align === undefined || a.kid.align === 'center') || b.kid.icon === undefined || b.kid.align !== 'left' || b.kid.icon_side !== undefined || (b.kid.pad ?? 0) !== 0) return null;
  const [wideA, wideB, sidesA, sidesB, icon] = [wideOf(a.kid), wideOf(b.kid), sidesOf(a.kid), sidesOf(b.kid), iconOf(b.kid)];
  if (wideA === null || wideB === null || sidesA === null || sidesB === null || icon === null || b.kid.gap === undefined) return null;
  if (wideA > a.box[2] || icon + b.kid.gap + wideB > b.box[2]) return null;
  const from = midX(a.box) - wideA / HALF + sidesA.left;
  const to = b.box[0] + icon + b.kid.gap + wideB - sidesB.right;
  const dx = own[2] / HALF - (from + to) / HALF;
  if (dx === 0) return null;
  const moved = kids.slice();
  moved[a.index] = { ...a.kid, box: [a.box[0] + dx, a.box[1], a.box[2], a.box[3]] };
  // The second word's box ends with its plate where the group has the room: a box is not pushed out of its plate.
  const room = own[2] - (b.box[0] + dx);
  moved[b.index] = { ...b.kid, box: [b.box[0] + dx, b.box[1], room < b.box[2] && room >= icon + b.kid.gap + wideB ? room : b.box[2], b.box[3]] };
  return moved;
}

/**
 * THE PIECES ON BOTH SIDES OF A LINE FRAME'S WORD AND THE WORD ARE ONE GROUP IN THE MIDDLE OF THE FRAME (the
 * lead's rule of a word in its box, Dec 6, 2026, 1:50 AM MT, point 2: an icon and its word stand as one group;
 * his order of 8:40 AM MT, row (4), on the sixth reader's thirteenth table: the lesson's key caps, its words and
 * its trail stood 3 px left of the plate's middle on the computer and 5 px on the iPad; the seventh reader's
 * "Hold" on the phones). The files lay the group by the layout tool's measure of the words and by the pieces'
 * boxes; the words a window draws are seldom so wide, and a piece's paint does not fill its box (the trail's
 * star ends in a point). Here the group is moved as one, the room between its members as the file lays it, so
 * that ITS INK has its middle at the frame's: from the first lit paint of its first member to the last of its
 * last. A piece's lit paint is the table's, at its farthest (src/ui/part-edges.json: `lit_rows`, or `lit`, or
 * `paint`; a thing the table does not hold fills its box); an icon that stands alone in its box is drawn
 * about the box's middle (`iconOf`: its part and how wide the composer draws it, `side`: a tall picture is
 * narrower than its square), and its paint is that picture's; the word's ink is its box's left, its letters' width and its first and last letter's own
 * margins. THE FRAME'S OWN ENDS (its studs: the pieces named of the frame, `<frame>.<piece>`, and two like
 * pieces that mirror each other about the frame's middle) are no member and stay.
 * At any depth. Left as laid: a frame with more words than one or with a word on more lines than one, a word
 * not set left, a word with no member before it or none after it (a line set left that runs on to the
 * frame's end: the resume panel's note), a word wider than its box, a width not known.
 */
export function lineGroups<F extends { elements: LayoutElement[] }>(file: F, wideOf: (word: LayoutElement) => number | null, sidesOf: (word: LayoutElement) => { left: number; right: number } | null, iconOf: (piece: LayoutElement) => { part: string; side: number } | null): F {
  const laid = groupsIn(file.elements, wideOf, sidesOf, iconOf);
  return laid === null ? file : { ...file, elements: laid };
}
function groupsIn(elements: readonly LayoutElement[], wideOf: (word: LayoutElement) => number | null, sidesOf: (word: LayoutElement) => { left: number; right: number } | null, iconOf: (piece: LayoutElement) => { part: string; side: number } | null): LayoutElement[] | null {
  let laid: LayoutElement[] | null = null;
  elements.forEach((frame, at) => {
    const kids = frame.children;
    if (kids === undefined) return;
    const under = groupsIn(kids, wideOf, sidesOf, iconOf);
    const moved = groupMoved(frame, under ?? kids, wideOf, sidesOf, iconOf);
    if (under === null && moved === null) return;
    laid ??= elements.slice();
    laid[at] = { ...frame, children: moved ?? under! };
  });
  return laid;
}
/** How far in from its box's left and right a piece's lit paint ends at its farthest, as shares of its picture's width. */
function litEnds(part: string | undefined): { left: number; right: number } {
  const row = part === undefined ? undefined : EDGES[part];
  if (row === undefined) return { left: 0, right: 0 };
  const four = row.lit ?? row.paint;
  const [left, right] = row.lit_rows !== undefined ? [Math.min(...row.lit_rows.map((r) => r[0])), Math.min(...row.lit_rows.map((r) => r[1]))] : four !== undefined ? [four[0], four[2]] : [0, 0];
  return { left: left / row.size[0], right: right / row.size[0] };
}
function groupMoved(frame: LayoutElement, kids: readonly LayoutElement[], wideOf: (word: LayoutElement) => number | null, sidesOf: (word: LayoutElement) => { left: number; right: number } | null, iconOf: (piece: LayoutElement) => { part: string; side: number } | null): LayoutElement[] | null {
  const own = boxOf(frame);
  if (own === null || frame.part === undefined || !LINE_FRAMES.has(frame.part)) return null;
  const boxed = kids.map((kid, index) => ({ kid, index, box: boxOf(kid) })).filter((k): k is { kid: LayoutElement; index: number; box: Box } => k.box !== null);
  // The frame's own ends: the pieces named of the frame, and two like pieces that mirror each other about its middle.
  const isEnd = (k: typeof boxed[number]): boolean => k.kid.part !== undefined && (k.kid.part.startsWith(`${frame.part}.`) || boxed.some((q) => q !== k && q.kid.part === k.kid.part && q.box[1] === k.box[1] && q.box[2] === k.box[2] && q.box[3] === k.box[3]
    && Math.abs(midX(k.box) + midX(q.box) - own[2]) <= FILL_HAIR_PX));
  const members = boxed.filter((k) => !isEnd(k));
  const words = members.filter((k) => isWord(k.kid) && k.kid.part === undefined);
  if (words.length !== 1) return null;
  const word = words[0]!;
  if ((word.kid.lines ?? 1) !== 1 || word.kid.align !== 'left' || word.kid.size === undefined || word.kid.icon !== undefined) return null;
  const [wide, sides] = [wideOf(word.kid), sidesOf(word.kid)];
  if (wide === null || sides === null || wide > word.box[2]) return null;
  const others = members.filter((k) => k !== word);
  if (!others.some((k) => midX(k.box) < word.box[0]) || !others.some((k) => midX(k.box) > word.box[0] + word.box[2])) return null;
  const ends = others.map((k) => {
    // An icon alone in its box: a square about the box's middle. Every other piece fills its box.
    const icon = k.kid.part === undefined ? iconOf(k.kid) : null;
    const [left, wide, lit] = icon === null ? [k.box[0], k.box[2], litEnds(k.kid.part)] : [midX(k.box) - icon.side / HALF, icon.side, litEnds(icon.part)];
    return [left + lit.left * wide, left + wide - lit.right * wide] as const;
  });
  const from = Math.min(word.box[0] + sides.left, ...ends.map((e) => e[0]));
  const to = Math.max(word.box[0] + wide - sides.right, ...ends.map((e) => e[1]));
  const dx = own[2] / HALF - (from + to) / HALF;
  if (dx === 0) return null;
  const moved = kids.slice();
  for (const k of members) moved[k.index] = { ...k.kid, box: [k.box[0] + dx, k.box[1], k.box[2], k.box[3]] };
  return moved;
}

/** The plates on which the pictures before the words and the words are one group, as "screen part" (src/ui/tail-plates.json `groups`; held by tests/ui/plate-groups.test.ts). */
const GROUP_PLATES = new Set(Object.entries((tailPlates as unknown as { groups: Record<string, string[]> }).groups).flatMap(([screen, parts]) => parts.map((part) => `${screen} ${part}`)));
/** What `plateGroups` is told of a word: the lines it is drawn on, where the ink of each begins and ends right of the word's left, its size, its weight and how high a line of it stands, in the file's units. */
export interface GroupLines { lines: readonly string[]; starts: readonly number[]; ends: readonly number[]; size: number; weight: number; line: number }

/**
 * THE PICTURES BEFORE A PLATE'S WORDS AND THE WORDS ARE ONE GROUP IN THE MIDDLE OF THE PLATE (the lead's order of
 * Dec 6, 2026, 4:12 PM MT on the sixth reader's row of 4:08 PM, the mount's plate of the card a change is shown
 * on, Evolution and Fusion: "lay the words by the middle of the face they have"; his rule of a word in its box,
 * 1:50 AM MT, point 2: an icon and its word stand as one group). The files lay the pictures at the plate's left
 * end and the words after them in a box that runs on to the plate's right end, cut to the layout tool's measure of
 * the words; the lines a window draws are shorter, so the group stood up to 123 px left of the plate's middle,
 * and the words, set by their lines' boxes, stood 2 to 6 px high on it.
 * A plate the table names for the file's screen (src/ui/tail-plates.json `groups`), at any depth, with the pieces
 * laid after it on it: where those are pictures and ONE word, the word set left and every picture ending before
 * it, they are moved as one, the room between them and the pictures' rows as the file lays them, so that THE
 * GROUP'S INK has its middle at the middle between the plate's inner rims (src/ui/part-edges.json `flat_ends`):
 * from the first picture's left to the last ink of the word's widest line (`linesOf`: the breaker's lines, each
 * line's ink end). The word's box keeps its right end where the breaker tells the same lines of the narrower box,
 * else its width: THE LINES ARE THE FILE'S, none is broken anew.
 * A PICTURE THE WINDOW DOES NOT DRAW IS NO INK (`drawnOf`: whether the composer tells the picture's file; PICK, the
 * rule of the round, nothing rides that makes a thing worse than main): the mount's pictures are owed, and the
 * place of an owed picture is the composer's stand-in, a dark plate at half strength that shows nothing on the
 * plate's dark face; counted, it set the words 32 to 126 px right of the middle of a plate that shows words
 * alone. Such a picture stays where the file lays it, and the group's ink begins at the first picture that is
 * drawn, else at the first ink of the words; the day a picture is drawn it is the group's first ink.
 * UP AND DOWN, a word on more lines than one that names no place in its box stands by its ink: the middle between
 * its first line's capitals' top and its last line's baseline at the middle of the plate's lit flat face (`flat`).
 * PICK (that order, "the middle of the face they have"; the rule of a word alone on a plate is by the capitals'
 * height, and a block's capitals are its first line's, its foot its last line's baseline). A word on one line is
 * the composer's, by its capitals, as every such word.
 * THE PICTURES OVER THE WORDS: a word not set left, on more lines than one, every picture ending over its box,
 * stands by its ink in the middle of the room the pictures leave on the painted face (the ruling (C)); across it
 * and its pictures stay where the file lays them.
 * Left as laid: a plate with no picture or with any other piece on it (the strip's pills: a kit piece and a
 * figure), with more words than one, a word not set left on one line or beside its pictures, a picture that does
 * not end before the word, lines not known.
 */
export function plateGroups<F extends { screen_id: string; elements: LayoutElement[] }>(file: F, linesOf: (word: LayoutElement) => GroupLines | null, drawnOf: (picture: LayoutElement) => boolean): F {
  if (![...GROUP_PLATES].some((key) => key.startsWith(`${file.screen_id} `))) return file;
  const laid = plateGroupsIn(file.screen_id, file.elements, linesOf, drawnOf);
  return laid === null ? file : { ...file, elements: laid };
}
function plateGroupsIn(screen: string, elements: readonly LayoutElement[], linesOf: (word: LayoutElement) => GroupLines | null, drawnOf: (picture: LayoutElement) => boolean): LayoutElement[] | null {
  let laid: LayoutElement[] | null = null;
  elements.forEach((el, at) => {
    const under = el.children === undefined ? null : plateGroupsIn(screen, el.children, linesOf, drawnOf);
    if (under === null) return;
    laid ??= elements.slice();
    laid[at] = { ...el, children: under };
  });
  elements.forEach((plate, at) => {
    const own = boxOf(plate);
    const row = plate.part === undefined ? undefined : EDGES[plate.part];
    if (own === null || row === undefined || !GROUP_PLATES.has(`${screen} ${plate.part}`)) return;
    const on = (laid ?? elements).map((kid, index) => ({ kid, index, box: boxOf(kid) }))
      .filter((k): k is { kid: LayoutElement; index: number; box: Box } => k.index > at && k.box !== null && k.box[0] >= own[0] && k.box[1] >= own[1] && k.box[0] + k.box[2] <= own[0] + own[2] && k.box[1] + k.box[3] <= own[1] + own[3]);
    const words = on.filter((k) => isWord(k.kid));
    const pictures = on.filter((k) => !isWord(k.kid));
    const word = words[0];
    if (words.length !== 1 || word === undefined || pictures.length === 0) return;
    if (word.kid.part !== undefined || word.kid.size === undefined || word.kid.icon !== undefined) return;
    if (word.kid.align !== 'left') {
      // THE PICTURES OVER THE WORDS (the lead's ruling (C) of Dec 7, 2026, 1:05 PM MT: "a word that shares its plate with a picture stands in the middle of the room the
      // picture leaves; that room is its container"; his yes of Dec 8, 2026, 11:17 AM MT): a word on more lines than one, set in the middle of its box, every picture
      // ending over its box, stands by its ink (its first line's capitals' top to its last line's baseline) in the middle of the room from the foot of the lowest
      // picture the window draws (else the first row of the painted face) to the last row of that face. Across it stays where the file lays it, as its pictures do.
      // Left as laid: a word on one line (the composer's, by its capitals), a word that names a place in its box, a picture that does not end over the word, a room
      // lower than the ink, lines not known.
      const lines = linesOf(word.kid);
      const high = lines === null ? null : capsOf(lines.size, lines.weight);
      if (lines === null || high === null || lines.lines.length < HALF || word.kid.valign === 'top' || word.kid.valign === 'bottom') return;
      if (pictures.some((k) => k.kid.picture === undefined || k.kid.part !== undefined || k.box[1] + k.box[3] > word.box[1])) return;
      const scale = own[3] / row.size[1];
      // The room's far edges are the PAINTED face's (`face`; else the lit flat face's): the check reads a word under a picture by the paint (tests/ui/words-middle.mjs), and
      // the painter stands a baseline on a whole unit (3 px on a phone), so that by the flat face (a row of this plate's own, 2.7 px as drawn) the line stayed a unit high.
      const [faceTop, faceFoot] = row.face !== undefined ? [row.face[1], row.face[3]] : row.flat ?? [0, 0];
      const roomTop = Math.max(own[1] + faceTop * scale, ...pictures.filter((k) => drawnOf(k.kid)).map((k) => k.box[1] + k.box[3]));
      const roomFoot = own[1] + own[3] - faceFoot * scale;
      const base = baseUnder(lines.line, { rise: Math.round(LINE.rise * lines.size), fall: Math.round(LINE.fall * lines.size), unit: 1 });
      if (roomFoot - roomTop < high + lines.line * (lines.lines.length - 1)) return;
      const down = (roomTop + roomFoot) / HALF + lines.line / HALF + high / HALF - base - midY(word.box);
      if (down === 0) return;
      laid ??= elements.slice();
      laid[word.index] = { ...word.kid, box: [word.box[0], word.box[1] + down, word.box[2], word.box[3]] };
      return;
    }
    if (pictures.some((k) => k.kid.picture === undefined || k.kid.part !== undefined || k.box[0] + k.box[2] > word.box[0])) return;
    const told = linesOf(word.kid);
    if (told === null || told.ends.length === 0 || told.starts.length === 0) return;
    // A plate in slices is drawn on its whole box, its picture's rows and its ends by the box's height.
    const times = own[3] / row.size[1];
    const [rimL, rimR] = row.flat_ends ?? [0, 0];
    const [flatTop, flatFoot] = row.flat ?? [0, 0];
    const seen = pictures.filter((k) => drawnOf(k.kid));
    const from = Math.min(word.box[0] + Math.min(...told.starts), ...seen.map((k) => k.box[0]));
    const to = word.box[0] + Math.max(...told.ends);
    const dx = (own[0] + rimL * times + own[0] + own[2] - rimR * times) / HALF - (from + to) / HALF;
    // Up and down: the lines' block stands in the middle of the word's box; its ink's middle stands over the block's by half the capitals' height less what the baseline stands under the line's middle.
    const caps = capsOf(told.size, told.weight);
    const under = baseUnder(told.line, { rise: Math.round(LINE.rise * told.size), fall: Math.round(LINE.fall * told.size), unit: 1 });
    const dy = told.lines.length < HALF || caps === null || word.kid.valign === 'top' || word.kid.valign === 'bottom' ? 0
      : (own[1] + flatTop * times + own[1] + own[3] - flatFoot * times) / HALF + told.line / HALF + caps / HALF - under - midY(word.box);
    if (dx === 0 && dy === 0) return;
    laid ??= elements.slice();
    for (const k of seen) laid[k.index] = { ...k.kid, box: [k.box[0] + dx, k.box[1], k.box[2], k.box[3]] };
    const whole: LayoutElement = { ...word.kid, box: [word.box[0] + dx, word.box[1] + dy, word.box[2], word.box[3]] };
    const kept: LayoutElement = { ...whole, box: [word.box[0] + dx, word.box[1] + dy, word.box[2] - dx, word.box[3]] };
    const again = dx > 0 && word.box[2] - dx > 0 ? linesOf(kept) : null;
    laid[word.index] = again !== null && again.lines.length === told.lines.length && again.lines.every((line, i) => line === told.lines[i]) ? kept : whole;
  });
  return laid;
}

/** THE PLATES THAT RUN WITH A NAME (src/ui/tail-plates.json `names`): each with the beginning of the parts of the bar it stands on. */
const NAME_BARS = (tailPlates as unknown as { names: Record<string, string> }).names;
/** By such a plate, then window: the room the carry keeps clear between a name's end and the plate's inner rim, at each end, in the file's units (src/ui/name-plates.json). */
/** THE PARTS THAT HANG UNDER A NAME'S BAR WITH NO ROOM UNDER THEM, by the name's plate, each by the beginning of its part (src/ui/tail-plates.json `hung`: the gate's clock under a Runner's bar; the lead's ruling of Dec 7, 2026, 4:18 PM MT). */
const NAME_HUNG = (tailPlates as unknown as { hung: Record<string, string[]> }).hung;
const NAME_CLEAR = (namePlateRooms as unknown as { clear: Record<string, Record<string, number>> }).clear;
/** The carry lays its boxes on half units. */
const GRID = 1 / HALF;
/** What a sum of the file's units may be off by before it is taken up or down to the half unit: a sum's rounding, far under any unit. */
const ROUNDING = 1e-6;
/**
 * What `namePlates` is told of a name: its width on one line at its full size, its size, its weight and how high a line of it stands, in the
 * file's units; and `least`, the family's floor of text in the file's units (src/data/ui/rules.json `shapes.<family>.text_min`): a name told
 * without it is laid at its full size alone.
 */
export interface NameWide { wide: number; size: number; weight: number; line: number; least?: number }
/**
 * A BOSS'S NAME AND ITS PLATE: THE PLATE RUNS WITH THE NAME (the lead's ruling of Dec 6, 2026, 5:41 PM MT: "the
 * plate as wide as the name and the margin of the carry, never wider than the bar; a wider name on two lines on a
 * bar-wide plate, the bar and its floor moved down one line; the one name on the three wide windows on two lines
 * too (one rule everywhere)"; his rule of a word in its box of 1:50 AM MT, point 4: "No ink on a border"; the
 * seventh reader's row 389, the longest stronger form's name on the computer 21 px past each end of its plate).
 * The files lay the plate for their sample's name and the game writes every boss's name on it: a longer name ran
 * over the plate's ends, a shorter stood on a plate too long, and where the word's box holds two lines a long
 * name broke onto two over a plate one line high.
 * A plate the table names (src/ui/tail-plates.json `names`) with ONE word on it and a bar of the table's parts in
 * the file (the widest such piece) is laid anew for the name it shows (`wordOf`):
 *  - THE MARGIN OF THE CARRY: at each end the plate's own end inside its inner rim (src/ui/part-edges.json
 *    `flat_ends`, at the plate's height) and the room the carried plates keep clear between their samples' names
 *    and that rim (src/ui/name-plates.json, by window);
 *  - a name that the bar's width holds with that margin stands on ONE line: the plate as high as the file's plate
 *    of one line, as wide as the name and the margin, up to the carry's half unit, about the bar's middle;
 *  - A WIDER NAME IS SET SMALLER ON ONE LINE (the lead's order of Dec 7, 2026, 10:39 AM MT: "a boss name too wide
 *    for its plate is set smaller on ONE line, down to the floor of the text size and no further [...] nothing is
 *    cut from a name"; his rule of a word in its box, point 4: "a name too long for its plate goes to a smaller
 *    size down to the kit's least size or to a plate made for two lines"): a half unit at a time, to the first
 *    size the bar's width holds, on the same plate of one line, so the bar keeps its place. PICK (the floor): the
 *    family's floor of text, rules.json `shapes.<family>.text_min` (LR125; LR515 (g), the smallest text the plan
 *    promises on a touch window);
 *  - a name the floor does not hold on one line stands at its full size on TWO lines: the plate as wide as the
 *    bar, over the bar, one line of the name higher (the line's box up to the half unit, as the files of the
 *    upright phone lay their names of two lines), the name's box between the same margins; up and down the name stands by its ink, the middle between its first
 *    line's capitals' top and its last line's baseline at the middle of the plate's lit flat face (`flat`; the
 *    lead's yes of 6:38 PM MT to a block's line by its ink's middle);
 *  - what hangs under the plate (pinned to the window as the plate is, in the bar's columns, its middle under
 *    the plate's foot: the bar, its floor, its notches, the pills and the gate's clock under it) moves down or up
 *    by as much as the plate has grown or shrunk, so each keeps its place under the plate's foot.
 * A file that lays its plate for two lines (as high as two lines of its name or higher) has its plate of one line
 * one line lower: a short name on it stands on one line and the bar comes up.
 * PICK (the lead's ruling names no picture for the plate of two lines): the kept plate on the higher box, as the
 * carried files of the upright phone draw it; the kit's taller picture is not approved (KIT 53).
 * The file is not changed: a copy is laid. Left as laid: a plate with no word or more than one, no bar, no row
 * of the tables, a name not known.
 */
export function namePlates<F extends { shape: string; elements: LayoutElement[] }>(file: F, wordOf: (word: LayoutElement) => NameWide | null): F {
  let laid: LayoutElement[] | null = null;
  file.elements.forEach((plate, at) => {
    const own = boxOf(plate);
    const barParts = plate.part === undefined ? undefined : NAME_BARS[plate.part];
    if (own === null || barParts === undefined) return;
    const row = EDGES[plate.part!];
    const clear = NAME_CLEAR[plate.part!]?.[file.shape];
    if (row?.flat_ends === undefined || clear === undefined) return;
    const now = laid ?? file.elements;
    const said = now.map((el, index) => ({ el, index, box: boxOf(el) }))
      .filter((k): k is { el: LayoutElement; index: number; box: Box } => k.index > at && k.box !== null && isWord(k.el) && midX(k.box) >= own[0] && midX(k.box) <= own[0] + own[2] && midY(k.box) >= own[1] && midY(k.box) <= own[1] + own[3]);
    const bar = now.map((el) => ({ el, box: boxOf(el) })).filter((k): k is { el: LayoutElement; box: Box } => k.box !== null && k.el.part?.startsWith(barParts) === true).sort((a, b) => b.box[2] - a.box[2])[0];
    const word = said[0];
    if (said.length !== 1 || word === undefined || bar === undefined) return;
    const name = wordOf(word.el);
    if (name === null || !(name.line > 0) || !(name.size > 0)) return;
    const half = (units: number): number => Math.ceil(units / GRID - ROUNDING) * GRID;
    // The plate's two ends inside its inner rims, at a height: a plate in slices is drawn on its whole box at its height over its picture's.
    const ends = (high: number): number => (row.flat_ends![0] + row.flat_ends![1]) * (high / row.size[1]);
    const step = half(name.line);
    const oneHigh = own[3] >= name.line * HALF ? own[3] - step : own[3];
    // ONE LINE: at the full size where the bar's width holds the name and the margin, else a half unit smaller at a time, never under the floor.
    const floor = name.least === undefined ? name.size : Math.min(name.least, name.size);
    let size: number | null = null;
    for (let s = name.size; s >= floor - ROUNDING && size === null; s -= GRID) if (half(name.wide * (s / name.size) + clear * HALF + ends(oneHigh)) <= bar.box[2]) size = s;
    // NO ROOM UNDER THE BLOCK (the lead's ruling of Dec 7, 2026, 4:18 PM MT: "one plate, one line, nothing else of the block moves [...] the clear room to the inner rims is given up for this one case and no other"):
    // where a part of `hung` hangs under the bar, a plate one line higher would push it under the strip the rules and the camera hold; a name the floor holds between the plate's inner rims stands there on ONE line at the floor, without the clear room.
    const hung = NAME_HUNG[plate.part!] ?? [];
    const bare = size === null && half(name.wide * (floor / name.size) + ends(oneHigh)) <= bar.box[2] && now.some((el) => {
      const box = boxOf(el);
      return box !== null && el.pin === plate.pin && hung.some((head) => el.part?.startsWith(head) === true)
        && box[0] >= bar.box[0] - ROUNDING && box[0] + box[2] <= bar.box[0] + bar.box[2] + ROUNDING && box[1] >= bar.box[1] + bar.box[3] - ROUNDING;
    });
    if (bare) size = floor;
    // TWO LINES, at the full size: a name the floor does not hold on one.
    const two = size === null;
    const drawn = size ?? name.size;
    const line = name.line * (drawn / name.size);
    const high = two ? oneHigh + step : oneHigh;
    const wide = two || bare ? bar.box[2] : half(name.wide * (drawn / name.size) + clear * HALF + ends(oneHigh));
    const x = two || bare ? bar.box[0] : Math.floor((midX(bar.box) - wide / HALF) / GRID + ROUNDING) * GRID;
    const lines = two ? HALF : 1;
    const room = wide - ends(high) - (bare ? 0 : clear * HALF);
    const tall = half(line * lines);
    // Up and down: one line by the box's middle (the composer sets it by its capitals); two by their ink, the block's middle under the ink's by what the baseline stands under a line's middle less half the capitals.
    const caps = capsOf(drawn, name.weight);
    const under = baseUnder(line, { rise: Math.round(LINE.rise * drawn), fall: Math.round(LINE.fall * drawn), unit: 1 });
    const [flatTop, flatFoot] = row.flat ?? [0, 0];
    const times = high / row.size[1];
    const middle = !two || caps === null ? own[1] + high / HALF : (own[1] + flatTop * times + own[1] + high - flatFoot * times) / HALF + line / HALF + caps / HALF - under;
    const grown = high - own[3];
    const out = laid ?? (laid = file.elements.slice());
    out[at] = { ...plate, box: [x, own[1], wide, high] };
    const named: LayoutElement = { ...word.el, box: [x + (wide - room) / HALF, middle - tall / HALF, room, tall], lines };
    // A name set smaller is set so by its size: the file's own, by as much as the name is drawn smaller than the file sets it.
    if (drawn !== name.size && word.el.size !== undefined) named.size = word.el.size * (drawn / name.size);
    delete (named as { valign?: unknown }).valign;
    out[word.index] = named;
    if (grown === 0) return;
    file.elements.forEach((el, index) => {
      const box = boxOf(el);
      if (index === at || index === word.index || box === null || el.pin !== plate.pin) return;
      if (box[0] < bar.box[0] - ROUNDING || box[0] + box[2] > bar.box[0] + bar.box[2] + ROUNDING || midY(box) <= own[1] + own[3]) return;
      out[index] = { ...out[index]!, box: [box[0], box[1] + grown, box[2], box[3]] };
    });
  });
  return laid === null ? file : { ...file, elements: laid };
}

/** THE PLATES THAT RUN WITH A SENTENCE WHICH NAMES A BOSS (src/ui/tail-plates.json `notices`): each with the beginning of the parts of the bar it stands over. */
const NOTICE_BARS = (tailPlates as unknown as { notices: Record<string, string> }).notices;
/** By such a plate, then window: the nearest a carried stud's end stands to the words' room, in the file's units (src/ui/name-plates.json `near`). */
const NOTICE_NEAR = (namePlateRooms as unknown as { near: Record<string, Record<string, number>> }).near;
/** What `noticePlates` is told of a sentence: as a name, and the fewest lines the record's breaker makes of it at its full size in a room of so many of the file's units. */
export interface SentenceWide extends NameWide { linesIn: (room: number) => number; partsIn?: (room: number) => boolean }
/**
 * THE GOT-AWAY NOTICE AND ITS PLATE: THE PLATE RUNS WITH THE SENTENCE (the lead's order of Dec 6, 2026, 7:30 PM MT:
 * "the got-away notice and the banner of the boss warning by the same rule"; the rule is his ruling of 5:41 PM MT:
 * "the plate as wide as the name and the margin of the carry, never wider than the bar; a wider name on two lines
 * on a bar-wide plate, the bar and its floor moved down one line"; his rule of a word in its box, point 4: "No
 * ink on a border"). The files lay the plate for their sample's Runner and the game writes every Runner's name in
 * the sentence: a longer name was drawn smaller on one line, and where the words wrap they stood on more lines
 * than the plate is high.
 * A plate the table names (src/ui/tail-plates.json `notices`) that holds ONE word and TWO studs as its children
 * (the studs: its own parts, at one distance from its two ends), with a bar of the table's parts in the file (the
 * widest such piece), is laid anew for the sentence it shows (`wordOf`), by the carry's own way:
 *  - THE STUDS' AIR (the carried plate's note STUD AIR: "the stud a capital's height from the words"): the words'
 *    room begins a capital's height from each stud's end, up to the carry's half unit; the file's own distance
 *    where the file keeps that air;
 *  - a sentence that the bar's width holds on one line with that air and the room the carry keeps clear at each
 *    end of its sample (src/ui/name-plates.json `clear`) stands on ONE line on a plate as wide as that, about the
 *    bar's middle; a window whose carried plates are all as wide as the bar has no such row and no such plate;
 *  - a wider sentence stands on a plate AS WIDE AS THE BAR, over the bar, on the lines the record's breaker makes
 *    of it at its full size; where the studs' air would cost a line more, the studs stand as near to the words as
 *    the carry ever sets them in that window and no nearer (src/ui/name-plates.json `near`; the same note: "this
 *    plate would take a line more (or lose its lead's size); the stud stands as near as before");
 *  - the plate is AS HIGH AS ITS LINES and what the file's own plate keeps over its own (the words' note: "the
 *    got-away plate follows its words, as high as the lines of the sentence it shows"), up to the half unit, its
 *    top kept; each stud keeps its distance from its end and stands at the middle of the plate's height;
 *  - up and down the sentence stands by its ink: the middle between its first line's capitals' top and its last
 *    line's baseline at the plate's middle (the plate's face is level from rim to rim);
 *  - what hangs under the plate (pinned to the window as the plate is, in the bar's columns, its middle under the
 *    plate's foot: the bar) moves down or up by as much as the plate has grown or shrunk.
 * PICK (the ruling says "two lines"; the bar of the upright phone holds the longest sentences on no fewer than
 * three lines at the larger Text sizes, four at the largest): as many lines as the sentence needs at its full
 * size, never a smaller size.
 * The file is not changed: a copy is laid. Left as laid: a plate with no word or more than one, with studs other
 * than a pair at one distance, no bar, no row of the tables, a sentence not known.
 */
export function noticePlates<F extends { shape: string; elements: LayoutElement[] }>(file: F, wordOf: (word: LayoutElement) => SentenceWide | null): F {
  let laid: LayoutElement[] | null = null;
  file.elements.forEach((plate, at) => {
    const own = boxOf(plate);
    const barParts = plate.part === undefined ? undefined : NOTICE_BARS[plate.part];
    const kids = plate.children;
    if (own === null || barParts === undefined || kids === undefined) return;
    const near = NOTICE_NEAR[plate.part!]?.[file.shape];
    if (near === undefined) return;
    const boxes = kids.map((el, index) => ({ el, index, box: boxOf(el) })).filter((k): k is { el: LayoutElement; index: number; box: Box } => k.box !== null);
    const said = boxes.filter((k) => isWord(k.el));
    const studs = boxes.filter((k) => !isWord(k.el) && k.el.part?.startsWith(plate.part!) === true).sort((a, b) => a.box[0] - b.box[0]);
    const now = laid ?? file.elements;
    const bar = now.map((el) => ({ el, box: boxOf(el) })).filter((k): k is { el: LayoutElement; box: Box } => k.box !== null && k.el.part?.startsWith(barParts) === true).sort((a, b) => b.box[2] - a.box[2])[0];
    const [word] = said;
    const [first, last] = studs;
    if (said.length !== 1 || word === undefined || studs.length !== HALF || first === undefined || last === undefined || bar === undefined) return;
    const studEnd = first.box[0] + first.box[2];
    const lastEnd = own[2] - last.box[0];
    if (Math.abs(studEnd - lastEnd) > ROUNDING) return;
    const name = wordOf(word.el);
    const caps = name === null ? null : capsOf(name.size, name.weight);
    if (name === null || caps === null || !(name.line > 0)) return;
    const half = (units: number): number => Math.ceil(units / GRID - ROUNDING) * GRID;
    // The studs' air: the file's own distance where the file keeps a capital's height (to its half unit), else that height up to the half unit.
    const fullPad = Math.abs(word.box[0] - studEnd - caps) <= GRID + ROUNDING ? word.box[0] : half(studEnd + caps);
    const nearPad = Math.min(fullPad, studEnd + near);
    const clear = NAME_CLEAR[plate.part!]?.[file.shape];
    const one = clear === undefined ? Number.POSITIVE_INFINITY : half(name.wide + clear * HALF) + fullPad * HALF;
    let wide = one;
    let pad = fullPad;
    let lines = 1;
    if (one > bar.box[2]) {
      wide = bar.box[2];
      const full = name.linesIn(wide - fullPad * HALF);
      const fewest = name.linesIn(wide - nearPad * HALF);
      // The air goes first: where the full room parts a name after its hyphen and the near room does not, on no more lines (game-plan/rulings/LR496.md l.13:
      // "no hyphened name parted", "The air goes first; a line is added only where that does not mend it"; the keepers' row O1844).
      const mends = fewest <= full && name.partsIn?.(wide - fullPad * HALF) === true && name.partsIn(wide - nearPad * HALF) === false;
      pad = fewest < full || mends ? nearPad : fullPad;
      lines = Math.min(full, fewest);
    }
    if (!(lines >= 1) || !Number.isFinite(lines)) return;
    // As high as its lines and what the file's plate keeps over its own lines; the carry lays both on half units.
    const over = Math.floor((own[3] - (word.el.lines ?? 1) * name.line) / GRID + ROUNDING) * GRID;
    const high = half(lines * name.line + over);
    const x = wide === bar.box[2] ? bar.box[0] : Math.floor((midX(bar.box) - wide / HALF) / GRID + ROUNDING) * GRID;
    // Up and down by the ink: the block's middle under the ink's by what the baseline stands under a line's middle less half the capitals.
    const under = baseUnder(name.line, { rise: Math.round(LINE.rise * name.size), fall: Math.round(LINE.fall * name.size), unit: 1 });
    const tall = lines * name.line;
    const middle = high / HALF + name.line / HALF + caps / HALF - under;
    const children = kids.slice();
    const named: LayoutElement = { ...word.el, box: [pad, middle - tall / HALF, wide - pad * HALF, tall], lines, ...(lines > 1 && word.el.break === undefined ? { break: 'sentence' } : {}) };
    delete (named as { valign?: unknown }).valign;
    children[word.index] = named;
    const studAt = (stud: Box): number => (high === own[3] ? stud[1] : Math.round((high - stud[3]) / HALF / GRID) * GRID);
    children[first.index] = { ...first.el, box: [first.box[0], studAt(first.box), first.box[2], first.box[3]] };
    children[last.index] = { ...last.el, box: [wide - lastEnd, studAt(last.box), last.box[2], last.box[3]] };
    const out = laid ?? (laid = file.elements.slice());
    out[at] = { ...plate, box: [x, own[1], wide, high], children };
    const grown = high - own[3];
    if (grown === 0) return;
    file.elements.forEach((el, index) => {
      const box = boxOf(el);
      if (index === at || box === null || el.pin !== plate.pin) return;
      if (box[0] < bar.box[0] - ROUNDING || box[0] + box[2] > bar.box[0] + bar.box[2] + ROUNDING || midY(box) <= own[1] + own[3]) return;
      out[index] = { ...out[index]!, box: [box[0], box[1] + grown, box[2], box[3]] };
    });
  });
  return laid === null ? file : { ...file, elements: laid };
}

/**
 * A PLATE'S OWN WORD THAT KEEPS THE SAME ROOM AT BOTH ENDS STANDS IN THE MIDDLE OF THE PLATE (the lead's rule
 * of a word in its box, Dec 6, 2026, 1:50 AM MT, points 1, 5 and 6: a head word stands on the middle of what
 * it crowns, a head plate with studs holds its word in the middle; the sixth reader's row B23: the word of the
 * gold head plate kept one distance from the plate's left end however long the plate was, 87.5 px left of the
 * middle on the computer's Victory). The files set such a word left (or right) in a box that keeps one pad at
 * both ends, the studs' room: the two pads say the word is meant between them, and on a plate longer than the
 * word the side it is set to is the layout tool's cut to the word, no place. Here the word is set in the
 * middle of that room, and the room is widened at one end by the difference of the first and the last
 * letter's own margins, so that THE INK has its middle at the plate's.
 * At any depth. Left as laid: a word on more lines than one, a word with an icon, a pad that is no pair of one
 * length, a word set in the middle already.
 */
export function headWords<F extends { elements: LayoutElement[] }>(file: F, sidesOf: (word: LayoutElement) => { left: number; right: number } | null): F {
  const laid = headsIn(file.elements, sidesOf);
  return laid === null ? file : { ...file, elements: laid };
}
function headsIn(elements: readonly LayoutElement[], sidesOf: (word: LayoutElement) => { left: number; right: number } | null): LayoutElement[] | null {
  let laid: LayoutElement[] | null = null;
  elements.forEach((el, at) => {
    const under = el.children === undefined ? null : headsIn(el.children, sidesOf);
    const pad = el.pad;
    const head = el.part !== undefined && isWord(el) && el.size !== undefined && (el.lines ?? 1) === 1 && el.icon === undefined && (el.align === 'left' || el.align === 'right')
      && Array.isArray(pad) && pad.length === HALF && pad[0] === pad[1] && pad[0]! > 0;
    if (under === null && !head) return;
    laid ??= elements.slice();
    const kids = under === null ? {} : { children: under };
    if (!head) { laid[at] = { ...el, ...kids }; return; }
    const room = (pad as number[])[0]!;
    const sides = sidesOf(el);
    // The ink begins `left` after the letters' start and ends `right` before their end: the letters' middle
    // stands half the difference before the ink's, so the room gives that difference at the end it is owed.
    const more = sides === null ? 0 : sides.left - sides.right;
    const ends: [number, number] = Math.abs(more) >= room ? [room, room] : more > 0 ? [room - more, room] : [room, room + more];
    laid[at] = { ...el, ...kids, align: 'center', pad: ends };
  });
  return laid;
}

/** Where a word's ink stands in its letters, in px at the word's size: how far after the first letter's start it begins, how far before the last letter's end it ends, and how high its capitals and figures stand over the baseline. */
export interface WordInk { left: number; right: number; caps: number }
interface FaceInk { caps: number; ascent?: number; sides: Record<string, [number, number] | undefined>; tails?: Record<string, number | undefined>; hangs?: Record<string, number | undefined> }
const FACES = (ink as unknown as { weights: Record<string, FaceInk | undefined> }).weights;

/** The ink of a word on one line at a size and weight; null where the table has no such weight or lacks the word's first or last letter. */
export function wordInk(text: string, sizePx: number, weight: number): WordInk | null {
  const face = FACES[String(weight)];
  const letters = [...text];
  const first = letters[0];
  const last = letters[letters.length - 1];
  if (face === undefined || first === undefined || last === undefined) return null;
  const [a, b] = [face.sides[first], face.sides[last]];
  if (a === undefined || b === undefined) return null;
  return { left: a[0] * sizePx, right: b[1] * sizePx, caps: face.caps * sizePx };
}

/** How high the capitals and figures of the face stand over the baseline at a size and weight, in px; null where the table has no such weight. */
export function capsOf(sizePx: number, weight: number): number | null {
  const face = FACES[String(weight)];
  return face === undefined ? null : face.caps * sizePx;
}

/**
 * The row a word's canvas is put on so that the middle of its capitals' height stands at the middle of its
 * room, up and down (the lead's ruling of Dec 5, 2026, 11:52 PM MT, on Brandon's word of 9:31 PM: "the composer
 * marks every one-line word that stands in the middle of its box and the painter sets it by its ink (the
 * strip's inkPlace, the capitals' height)"). `caps`: the capitals' height, in px of the canvas; `baseline`: the
 * row of the canvas its letters stand on; `fit`: the scale the canvas is drawn at. A whole pixel, as the canvas
 * draws its letters on whole rows: the ink's middle is within half a pixel of the room's.
 */
export function inkRow(room: Rect, caps: number, baseline: number, fit: number): number {
  return Math.round(room.y + room.height / HALF - (Math.round(baseline) - caps / HALF) * fit);
}

/**
 * Where a word's canvas is put so that the middle of its ink stands at the middle of its room, both ways.
 * `letters`: the width of the word's letters in the canvas (its advance, with no room after the last letter);
 * `baseline`: the row of the canvas its letters stand on; `fit`: the scale the canvas is drawn at. The canvas
 * is put on a whole pixel (its letters are drawn on whole rows), so the ink's middle is within half a pixel of the room's.
 */
export function inkPlace(room: Rect, of: WordInk, letters: number, baseline: number, fit: number): { x: number; y: number } {
  return { x: inkColumn(room, of, letters, fit), y: inkRow(room, of.caps, baseline, fit) };
}

/**
 * The column a word's canvas is put on so that the middle of its ink stands at the middle of its room, across
 * (the across of `inkPlace`; the rule of the lead of Dec 7, 2026, 1:00 PM MT: "up and down and across"). `letters`:
 * the width of the word's letters as the canvas tells it, with no room after the last letter. A whole pixel.
 */
export function inkColumn(room: Rect, of: WordInk, letters: number, fit: number): number {
  // The canvas tells the GREATER of a word's advance and the width of its ink (PixiJS `CanvasTextMetrics._measureText`):
  // where the last letter's ink hangs past its advance further than the first letter's margin (an "f" at the end:
  // MEASURED Dec 8, 2026 in the build's browser, "Off", advance 95.6 px, ink 2 to 100.8 px) the width told is the
  // ink's, and the advance is that much less.
  const advance = letters + Math.min(0, of.left + of.right);
  return Math.round(room.x + room.width / HALF - ((of.left + advance - of.right) / HALF) * fit);
}

/** The parts of a point the browser lays a line's leading in. */
export const LAYOUT_PARTS = 64;
/**
 * From the top of a line's box down to its baseline, as the browser lays a line (the painter's `lineBox`): half
 * the leading over the face's rise; where the pixels of a point are told (`unit`), the half leading in whole
 * parts of a point floored to a whole point, as the page's layout does, and the answer in pixels.
 */
export function baseUnder(line: number, face: { rise: number; fall: number; unit?: number }): number {
  return face.unit === undefined
    ? (line + face.rise - face.fall) / HALF
    : (Math.floor(Math.round(((line / face.unit - (face.rise + face.fall)) / HALF) * LAYOUT_PARTS) / LAYOUT_PARTS) + face.rise) * face.unit;
}
const LINE = ink as unknown as { rise: number; fall: number };
/**
 * MAIN'S LINE: the baseline's row of a one-line word in the middle of its box where it is NOT set by its
 * capitals (the painter's `lineBox` and `wordPlace`: the line's box in the middle of the room, the baseline on
 * a whole point), drawn at `fit` of its size; null where the item does not tell the pixels of a point.
 */
export function lineBase(item: { rect: Rect; sizePx: number; lineHeight: number; unit?: number }, fit: number): number | null {
  const unit = item.unit;
  if (unit === undefined || !(unit > 0)) return null;
  const line = item.sizePx * Math.max(item.lineHeight, 1);
  // The browser tells a face's rise and fall at a size in whole points (src/ui/paint.ts `FaceLine`).
  const under = baseUnder(line, { rise: Math.round((LINE.rise * item.sizePx) / unit), fall: Math.round((LINE.fall * item.sizePx) / unit), unit });
  return Math.round((item.rect.y + (item.rect.height - line * fit) / HALF + under * fit) / unit) * unit;
}

/**
 * THE PLATES WHOSE WORD CHANGES IN PLACE under the player's eye, as "screen part" (src/ui/tail-plates.json
 * `turning`; the lead's bound (2) of Dec 6, 2026, 10:11 AM MT; held by tests/ui/caps-on-plates.test.ts).
 */
/** The plates too low for their letters on which a tail still keeps 2 rows from the inner rim (src/ui/tail-plates.json `rim`; the lead's ruling (B) of Dec 6, 2026, 10:35 AM MT). */
const RIM_PLATES = new Set((tailPlates as unknown as { rim: string[] }).rim);
const TURNING_PLATES = new Set(Object.entries((tailPlates as unknown as { turning: Record<string, string[]> }).turning).flatMap(([screen, parts]) => parts.map((part) => `${screen} ${part}`)));
/**
 * Whether a tail can come into a word when it changes in place: it holds a small letter (one that has a capital
 * of its own). A count of figures and a word in capitals ("79 / 100", "LT") hold none whatever they turn to:
 * "a count of figures has no tail and is held by its middle" (the same bound).
 */
export function canTail(text: string): boolean {
  return [...text].some((ch) => ch !== ch.toUpperCase());
}
/** How far a tail keeps from the foot of its plate's face, in the window's own pixels (the lead's ruling of Dec 6, 2026, 4:09 AM MT: "nearer than 2 px to the inner rim"). */
export const TAIL_CLEAR_PX = 2;
/**
 * The most a word is lifted for a tail, in the window's own pixels (the lead's ruling (B) of Dec 7, 2026, 1:05 PM MT, which changes his rule of Dec 6, 6:41 AM in one clause:
 * "the lift for a tail is capped at 2 px. One plate one line stays (the lift belongs to the plate at its text size, every word of it or none), and D3 stays ... A tail that then
 * keeps fewer than 2 clear rows to the last row of the lit face is LISTED as a row of the kit (plate too low for its letters, D2), not lifted further"): the rule of the words on
 * the middle of their containers (his mail of 1:00 PM MT) holds the middle of the capitals' body within as much of the middle of the face.
 */
export const TAIL_LIFT_MOST_PX = 2;
/** A picture on a plate is a thing smaller than this share of the plate (a plate's own inlay is none); the beginnings of the parts of a bar. */
const PICTURE_SHARE = 0.6;
const BAR_PARTS = ['bar.'];
/** What a sum of laid lengths may add, in px: far under a pixel. */
const FILL_HAIR_PX = 1e-6;
/**
 * THE FRAMES THAT ARE PLATES OF ONE LINE (src/ui/tail-plates.json `lines`: the lesson's plate): cut in nine, so the
 * register calls them frames, and laid as a plate with one line of words in its middle. A word of one line alone
 * in the middle of such a frame is marked as on a plate of the kit (`capsOnPlates`), and the pieces on both
 * sides of it stand with it as one group (`lineGroups`).
 */
const LINE_FRAMES = new Set((tailPlates as unknown as { lines: string[] }).lines);
/** THE PLATES ON WHOSE BOTTOM SHADE A TAIL MAY STAND (src/ui/tail-plates.json `shade`: the dark strip of a card's name). */
const SHADE_PLATES = new Set((tailPlates as unknown as { shade: string[] }).shade);
/** The plates whose lit face fades to its foot (src/ui/tail-plates.json `fades`: the chest's tall ribbon): a clear row of such a face is a row wholly on it (`litRows`). */
const FADE_PLATES = new Set((tailPlates as unknown as { fades: string[] }).fades);
/** THE BUTTONS ON WHICH TWO WORDS STAND ONE OVER THE OTHER AS ONE BLOCK (src/ui/tail-plates.json `stacks`; held by tests/ui/stacked-words.test.ts). */
const STACK_PLATES = new Set((tailPlates as unknown as { stacks: { parts: string[] } }).stacks.parts);
/** The pieces whose words are left as the file lays them (src/ui/tail-plates.json `stacks.left`: the boss warning's banner, its name and its kind word laid by the warning's own rule). */
const STACK_LEFT = new Set((tailPlates as unknown as { stacks: { left?: string[] } }).stacks.left ?? []);
/**
 * THE MARKS THE LOWER WORD OF SUCH A PLATE MAY CARRY WHATEVER IT READS NOW, by part (src/ui/tail-plates.json `stacks.figures`: a stat's figure is a count, and a count
 * carries its thousands' mark from a thousand on). The kit builder's reader on e458d8bb (Dec 7, 2026, 12:40 AM MT): the comma of "2,014" on the Kills plate of Defeat,
 * its foot at the plate's lower gold line. THE BLOCK CLOSES: on such a plate the block keeps the middle of the face, and where the mark's foot would keep fewer than
 * `TAIL_CLEAR_PX` whole points of the plate's ground over its gold line, the two words come a point nearer each other (the upper down, the lower up, so the middle of
 * their ink holds) until it keeps them, as long as the upper word keeps the room of the face's deepest tail and `TAIL_CLEAR_PX` rows over the lower word's capitals.
 * The room is left whatever the figure reads, so that like plates in one row keep one line and a figure that grows does not move its plate's words (the lead's ruling
 * THE WORD HOLDS: "fixed by the plate and the Text size, never by the letters of the word"). Held by tests/ui/stacked-words.test.ts.
 */
const STACK_FIGURES = (tailPlates as unknown as { stacks: { figures?: Record<string, string> } }).stacks.figures ?? {};
/** From how many rows high a block is not lifted for its tail (the lead's ruling THE WORD HOLDS: "Where that line would stand 3.0 or more high, the plate is too short for its letters: list it [...] and leave the line"). */
export const TOO_HIGH_ROWS = 3;
/** A letter or a figure: what a word must hold to have a capital's height to stand by. */
const LETTER = /[\p{L}\p{N}]/u;

/**
 * How high the face's highest small letter with a stem (b, d, f, h, k, l) stands over the baseline at a size and
 * weight, in px (src/ui/face-ink.json `ascent`): higher than a capital in this face. Null where the table has no
 * such weight or figure.
 */
export function ascentOf(sizePx: number, weight: number): number | null {
  const ascent = FACES[String(weight)]?.ascent;
  return ascent === undefined ? null : ascent * sizePx;
}

/** How far the deepest tail of a word's letters reaches under the baseline at a size and weight, in px; null where the word holds no letter with a tail or the table has no such weight. */
export function tailOf(text: string, sizePx: number, weight: number): number | null {
  const tails = FACES[String(weight)]?.tails;
  if (tails === undefined) return null;
  const deep = [...text].map((ch) => tails[ch]).filter((d): d is number => d !== undefined);
  return deep.length === 0 ? null : Math.max(...deep) * sizePx;
}

/**
 * How far the deepest ink of a word reaches under the baseline at a size and weight, in px: a letter's tail (`tailOf`) or the hang of any other character of the face
 * (src/ui/face-ink.json `hangs`: a comma, a bracket, the capital J and Q); null where the word holds neither or the table has no such weight. The kit builder's reader on
 * e458d8bb (Dec 7, 2026, 12:40 AM MT): the comma of "2,014" on the Kills plate of Defeat, its foot ON the plate's lower gold line.
 */
export function hangOf(text: string, sizePx: number, weight: number): number | null {
  const face = FACES[String(weight)];
  if (face === undefined) return null;
  const deep = [...text].map((ch) => face.tails?.[ch] ?? face.hangs?.[ch]).filter((d): d is number => d !== undefined);
  return deep.length === 0 ? null : Math.max(...deep) * sizePx;
}

/**
 * How far the DEEPEST tail of the face (g, j, y) reaches under the baseline at a size and weight, in px; null
 * where the table has no such weight. The line of a plate's words is told by it whatever word stands there (the
 * lead's ruling of Dec 6, 2026, 6:41 AM MT, ONE PLATE, ONE LINE: "fixed by the plate and its text size, never by
 * the word that stands on it").
 */
export function deepTail(sizePx: number, weight: number): number | null {
  const tails = FACES[String(weight)]?.tails;
  const deep = tails === undefined ? [] : Object.values(tails).filter((d): d is number => d !== undefined);
  return deep.length === 0 ? null : Math.max(...deep) * sizePx;
}

/**
 * The share of a row of the window that must be the lit flat face for the row to count as the face's (the same
 * ruling: "a row counts as the lit flat face when its light is within 4 of the face's own": the seventh
 * reader's y460 at 27 beside 29 to 31 counts, the row at 17 does not). By the readers' rows on the stills of
 * 441a7ebf: a last row of which 0.43 is the face's by the lay's sum counts, one of 0.33 and less does not. MORE
 * than the share: a row that holds the share itself is no row of the face (the upright phone's "Escaping" on
 * T52's joined head 797e7172: such a row, light 26 beside the face's 31; the seventh reader's count and the
 * lead's order of 9:11 AM MT, (a)).
 */
export const FACE_ROW_SHARE = 0.4;

/**
 * THE ROWS OF A PLATE'S LIT FLAT FACE, WHOLE, as a reader counts them on the still: the first row that is the
 * face's from its top on, and the last row of which more than `FACE_ROW_SHARE` is the face's. OF A FACE THAT
 * FADES TO ITS FOOT (`whole`; the plates of src/ui/tail-plates.json `fades`, `FADE_PLATES`) the last row is the
 * last one WHOLLY on the face (the lead's word of Dec 6, 2026, 6:44 PM MT on the kit builder's pick: "a clear
 * row is a whole row of the still, the half row of the table of G3 does not stand"): such a face is at its
 * foot already darker than beside its letters, so a row that is half the face's and half the shade's under it
 * is more than 4 levels under the face's own light and no row of it.
 */
export function litRows(face: { top: number; foot: number }, whole = false): { first: number; last: number } {
  return { first: Math.ceil(face.top - FILL_HAIR_PX), last: (whole ? Math.floor(face.foot + FILL_HAIR_PX) : Math.ceil(face.foot - FACE_ROW_SHARE - FILL_HAIR_PX)) - 1 };
}

/**
 * The last inked row of a tail under a baseline, as a reader counts it on the still: the painter's baseline is
 * the row UNDER the capitals' last, and a tail of so many px inks so many rows from it, to the nearest whole
 * (by the readers' rows on 441a7ebf: every tail of the eleventh tables stands on this row).
 */
export function tailRow(base: number, tail: number): number {
  return base + Math.round(tail) - 1;
}

/**
 * The LIT FLAT FACE of a plate as the part is laid on `box`, up and down (src/ui/part-edges.json `face`; the
 * lead's ruling of 4:09 AM: "the bound is its LIT FLAT FACE: from the first row under the top's shade and
 * highlight to the last row above the bottom's hairline or shade"): where it begins and where it ends, in the
 * window's pixels; null where the table does not tell the part's face.
 */
export function faceRows(drawn: Drawn, box: Rect, ground: boolean = false): { top: number; foot: number } | null {
  if (!('part' in drawn)) return null;
  const row = EDGES[drawn.part];
  if (row?.face === undefined) return null;
  // Up and down the lit flat face (`flat`: less the shade, the highlight and the hairline inside the gold line); the face where the table tells no such rows.
  // `ground`: the plate's whole ground instead, from under its top rim to the last row before its gold line (`face`).
  const [topIn, footIn] = ground ? [row.face[1], row.face[3]] : row.flat ?? [row.face[1], row.face[3]];
  const whole = drawn.kind === 'whole';
  const sy = whole ? drawn.height / row.size[1] : (drawn as { scale: number }).scale;
  const high = whole ? drawn.height : drawn.height * sy;
  return { top: Math.max(box.y, drawn.y) + topIn * sy, foot: Math.min(box.y + box.height, drawn.y + high) - footIn * sy };
}

/** The frames' faces, in each picture's own pixels (src/ui/frame-faces.json, made by tests/ui/frame-faces.py from the kit's pictures). */
const FRAMES = (frameFaces as unknown as { parts: Record<string, { size: [number, number]; top: number; foot: number }> }).parts;

/**
 * The PAINTED FACE of a frame as the part is laid on `box`, up and down (src/ui/frame-faces.json): from the first row
 * under its top band to the last row over its foot band, in the window's pixels; null where the part is not laid in
 * slices or the table does not tell it. A frame's band is drawn at the scale of its corners, however high its box.
 */
export function frameRows(drawn: Drawn, box: Rect): { top: number; foot: number } | null {
  if (!('part' in drawn) || drawn.kind !== 'slices') return null;
  const row = FRAMES[drawn.part];
  if (row === undefined) return null;
  const { scale, y, height } = drawn as { scale: number; y: number; height: number };
  return { top: Math.max(box.y, y) + row.top * scale, foot: Math.min(box.y + box.height, y + height * scale) - row.foot * scale };
}

/**
 * The LIT FLAT FACE of a plate as the part is laid on `box`, ACROSS, at the rows where a word stands
 * (src/ui/part-edges.json `flat_ends`: where the shade its rim throws on the face ends; `face` where the table
 * tells no such columns): its inner rims, in the window's pixels; null where the table does not tell the face.
 */
export function faceEnds(drawn: Drawn, box: Rect): { left: number; right: number } | null {
  if (!('part' in drawn)) return null;
  const row = EDGES[drawn.part];
  if (row?.face === undefined) return null;
  const [leftIn, rightIn] = row.flat_ends ?? [row.face[0], row.face[2]];
  const whole = drawn.kind === 'whole';
  const sx = whole ? drawn.width / row.size[0] : (drawn as { scale: number }).scale;
  const wide = whole ? drawn.width : drawn.width * sx;
  return { left: Math.max(box.x, drawn.x) + leftIn * sx, right: Math.min(box.x + box.width, drawn.x + wide) - rightIn * sx };
}

/** What `capsOnPlates` asks of the kit about a thing that is drawn. */
export interface PlateWords {
  /** The screen the words are of (the carried file's own `screen_id`). */
  screen: string;
  /** The window the items are laid in, in their own px: a thing that holds all of it is a backdrop, no container of a word. */
  window?: { width: number; height: number };
  /** A plate of the kit: a button, a tab, a pill, a strip, a bar's track (the register's own word). */
  plate(item: Item): boolean;
  /** A plate with a well: a bar's track, whose fill is laid in it. */
  well(item: Item): boolean;
  /** A piece painted as the dead form of a plate and no plate of the kit's register itself: the empty twin of a lit plate (a spent tool's dashed box). */
  dead(item: Item): boolean;
  /** The plate's lit flat face as laid, up and down; null where the table does not tell it. */
  face(item: Item): { top: number; foot: number } | null;
  /** The lit flat face of the live plate in whose place the item is drawn dead (a control its binder turned off), as laid in the item's box; null where the item is no such plate. */
  alive?(item: Item): { top: number; foot: number } | null;
  /** The plate's whole ground as laid, up and down, from under its top rim to the last row before its gold line; null where the table does not tell it. */
  ground(item: Item): { top: number; foot: number } | null;
  /** The plate's lit flat face as laid, across: its inner rims (`faceEnds`); null where the table does not tell it. */
  ends(item: Item): { left: number; right: number } | null;
  /** A frame of the kit as laid, up and down: its painted face inside its band (src/ui/frame-faces.json); null where the table does not tell it. */
  frame?(item: Item): { top: number; foot: number } | null;
  /** A switch's track (the piece a toggle is drawn on, its knob lying in it). */
  toggle?(item: Item): boolean;
  /** A picture of the kit as laid, up and down: the rows its whole picture is drawn on in its box; null where it is not laid whole. */
  rows?(item: Item): { top: number; foot: number } | null;
  /** How wide a word stands on one line, its letters with the picture beside it and their gap (the breaker's measure); null where the measure is not told. */
  wide?(item: Item): number | null;
  /** Where a piece's picture is drawn across, as the register lays it in its box. */
  across(item: Item): { left: number; right: number };
  /** The window that moves the item, by its name (a list that scrolls; the innermost where one lies in another); null where no window moves it. */
  moving?(item: Item): string | null;
  /** What the window that moves the item leaves of it in sight, up and down, where that is less than the whole of it; null where it is whole. `whole` is false where the item's own box was cut down to that part (a plain plate), so that its whole is not told. */
  seen?(item: Item): { top: number; foot: number; whole: boolean } | null;
}

/**
 * WHICH WORDS ARE SET UP AND DOWN BY THEIR CAPITALS (the lead's orders of Dec 6, 2026, 4:09 and 4:25 AM MT: "the
 * ink shift moves only words that stand on a plate, a heading with no plate keeps main's baseline to the
 * pixel"): of the words the composer marks `caps`, the mark stays only on a word that stands ALONE in the
 * MIDDLE of a PLATE of the kit; every other loses it and is drawn on main's baseline. Read from what is drawn,
 * after everything is laid, so one rule holds for a label of its own part, a word laid on a part, and a word in
 * a part's children:
 * - what a word stands on: the last thing drawn before it, no word, that is a piece of the kit or a filled
 *   shape (a shade, a panel) and holds the word's middle;
 * - it is a plate (`isPlate`: the register's word for a button, a tab, a pill, a strip) and its middle row is
 *   the word's, within half a point: a heading over a rule and a diamond stands on a panel or on nothing (the
 *   seventh reader's row 139), the words of a card or a box on a frame (rows 84 and 70);
 * - no other word that is seen stands on the same plate: a name over its kind word on one banner keep the
 *   file's own lines (row 100).
 * A BAR'S FILL IS NO SECOND PLATE: where the thing a word stands on is no plate and lies inside a plate with a
 * well drawn before it that holds the word's middle too (the fill in its track), the word stands on that
 * plate: a figure on a bar keeps its mark whatever share the fill shows.
 * A DASH IS NOT MARKED: a word with no letter and no figure has no capital to stand by, and set by a capital's
 * height it lands where a hyphen sits, under the middle (the sixth and seventh readers, on 870c50b92).
 * ONE PLATE, ONE LINE (the lead's ruling of Dec 6, 2026, 6:41 AM MT, over his tail rule of 4:09 AM: "The line of
 * a plate's words is fixed by the plate and its text size, never by the word that stands on it and never by the
 * moment: (i) the capitals' box stands in the middle of the lit flat face where a tail on that line would leave
 * 2 clear rows of the face under it; (ii) where it would not, the line is the highest that leaves a tail
 * exactly 2 clear rows, and no higher; (iii) a word with no tail stands on the same line as a word with one, so
 * two like plates in a row, and one plate at two moments, read level"), COUNTED IN WHOLE ROWS as a reader
 * counts them on the still: the baseline's row is the painter's (`inkRow`: the capitals' middle at the box's
 * middle, on a whole pixel); the tail is the face's deepest at the word's drawn size (`deepTail`), whatever
 * letters the word holds, and its last row is `tailRow`; the face's rows are `litRows` of the plate as laid
 * where it stands (so one plate at two places of half a pixel apart leaves the same rows clear). A marked word
 * whose line would leave a tail fewer than `TAIL_CLEAR_PX` rows carries a `lift`, in whole pixels, that leaves
 * just so many. ON A PLATE TOO LOW FOR ITS LETTERS (so lifted, the capitals would stand over the first row of
 * the face) the lift ends where the capitals' top stands on the face's first row (THE BOUND, the lead's ruling
 * 163 of 8:05 AM MT: no ink of a capital outside the lit flat face),
 * OR, where that is higher, on the line main draws the word on (`lineBase`: the lead's rule of the round,
 * "nothing rides that makes a thing worse than main"), and never past what the tail needs. Such a row is the
 * kit's (the plate is too low). ON THE PLATES SO NAMED (`RIM_PLATES`: the boss's name plate) A TAIL STILL COMES NO NEARER THAN 2 ROWS TO THE INNER RIM (his
 * ruling of 4:09 AM MT; his ruling (B) of 10:35 AM MT on the sixth reader's sixteenth table: the boss name on
 * the computer keeps "T52's row", one over main's, with 2 clear rows under its tail): the word rises until its
 * tail keeps 2 rows of the plate's whole ground (`ground`) under it, as far as its capitals stay on that ground.
 * A plate whose face the table does not tell lifts nothing. A word wider than
 * its room is counted as the painter draws it, smaller (`fit`, by the widths' table).
 * ONE BASELINE IN A ROW (the lead's ruling of Dec 6, 2026, 5:37 AM MT: "words that stand on like plates in one
 * row share ONE baseline, as main had them [...] a lift for a tail is the ROW's and not the word's"): the
 * marked words whose plates stand on the same rows, whose own boxes stand on the same rows, and whose letters
 * are of one size and weight are one row, and each carries the greatest lift of them.
 * A LIT PLATE AND ITS EMPTY TWIN ARE LIKE PLATES (the 6:41 AM ruling, the seventh reader's row 156: "Hold 0"
 * moves with "Reroll 2"): a word alone in the middle of a piece painted as the dead form of a plate, no plate
 * of the kit's register itself (`dead`: a spent tool's dashed box), keeps its mark where a marked word of the same size and weight stands on a plate of the kit of
 * the same size, its box as far under the plate's top and as high: it is drawn on that word's line, with its
 * lift. Where no such word stands on its screen (the chest's spent Redraw), it keeps its mark if it has no letter
 * with a tail, and is held by its middle alone, as its lit plate's word is in the screen's other moment.
 * A WORD WITH NO TAIL IS HELD BY ITS MIDDLE ALONE (the lead's ruling of Dec 6, 2026, 9:11 AM MT, over (iii) of
 * 6:41 AM: "line (ii) binds a plate only where the word carries a letter with a tail; capitals with no tail are
 * held by the middle alone"; his order of 10:06 AM on the seventh reader's rows 310 and 311: the one large
 * strip's name, "Greatsword", stood 3 px over the middle, lifted "as if a tail could come"; "a word with no
 * letter that hangs below the line is held by its middle alone; the lift comes only for a word that has a
 * tail"). So the line of a tail is the line of a word that holds a tail itself (`tailOf`); every other word
 * stands by (i) and is lifted only as one of a row.
 * A PLATE WHOSE WORD CHANGES IN PLACE KEEPS ONE LINE (his bound (2) of 10:11 AM MT: "a plate whose word CHANGES IN
 * PLACE under the player's eye (a cycled value of Settings, a toggle such as On and Off, a button whose label
 * turns, a name plate that swaps in a twin's fight) keeps ONE line for all the words it can show: the lifted
 * line if any of them has a tail, else the middle; no word hops when it changes"): on such a plate
 * (`TURNING_PLATES`) a word of small letters (`canTail`) stands on the line a word with a tail would.
 * A FRAME THAT IS A PLATE OF ONE LINE (the lesson's plate; `LINE_FRAMES`; the lead's order of Dec 6, 2026, 8:40 AM
 * MT, row (4), on the sixth reader's thirteenth table: its words stood 5 and 6 px high) is a plate here: a word
 * of one line alone in its middle keeps its mark. The table tells no face of it, so nothing is lifted on it:
 * every lesson's line is (i).
 * EVERY OTHER WORD ON A CONTAINER IS LAID BY ITS CAPITALS TOO (the lead's ruling (A) of Dec 7, 2026, 1:05 PM MT, for Brandon's first point of Dec 5, "pretty much everything is
 * misaligned inside of its container": "a word that the pass capitals on plates does not mark is marked and laid by its capitals"). A word the composer marked (one line, in the
 * middle of its own box up and down) that loses the mark here although it stands on a thing (not alone on its plate, off its plate's middle row, on a frame, a piece or a filled
 * shape) is GIVEN BACK: the painter then sets the middle of its capitals on the middle of its own box, where the line's box stood its capitals 2 to 8 px over it. Such a word
 * takes no lift and is of no row. The caller marks the words given back after the passes that read the mark as "alone in the middle of a plate" (`capRooms`, `besideInk`) and
 * before `besideRows`, which brings a picture up to a word that is not so laid. A bare word (on nothing) and a word with no letter keep the line's box.
 * The marks are changed in `items` in place.
 */
export function capsOnPlates(items: Item[], kit: PlateWords): (Item & { kind: 'text' })[] {
  const midOf = (r: Rect): { x: number; y: number } => ({ x: r.x + r.width / HALF, y: r.y + r.height / HALF });
  const inside = (inner: Rect, outer: Rect): boolean => inner.x >= outer.x - FILL_HAIR_PX && inner.y >= outer.y - FILL_HAIR_PX && inner.x + inner.width <= outer.x + outer.width + FILL_HAIR_PX && inner.y + inner.height <= outer.y + outer.height + FILL_HAIR_PX;
  // A plate of the kit, or a frame that is a plate of one line (`LINE_FRAMES`: the lesson's plate).
  const isPlate = (it: Item): boolean => kit.plate(it) || (it.kind !== 'text' && it.piece !== undefined && LINE_FRAMES.has(it.piece.part));
  // A BACKDROP IS NO CONTAINER (the lead's order of Dec 6, 2026, 2:27 AM MT: "a painting or a backdrop is never a strip's piece"; tests/ui/strip-backdrop.test.ts): what lies
  // behind everything, its box holding the whole window (`window`: a field, a painting, the Title's painting given a part of the kit), is what the screen lies ON; a word on
  // nothing but it stands on nothing.
  const whole = kit.window;
  const behindAll = (r: Rect): boolean => whole !== undefined && r.x <= FILL_HAIR_PX && r.y <= FILL_HAIR_PX && r.x + r.width >= whole.width - FILL_HAIR_PX && r.y + r.height >= whole.height - FILL_HAIR_PX;
  const under = (n: number): number => {
    // A WORD A WINDOW CUTS STANDS ON THE THING UNDER THE PART OF IT IN SIGHT (row O2901 of work/OWED.md; tests/ui/list-words-follow.test.ts with the table of widths
    // come: 6 red of 12 before this). A line of the Armoury's detail, told on two lines and set in the middle of its box, stood on its panel as a block, moved by
    // the block's 5 to 8.2 px; at the one or two last places of the list's way before it left the window, the middle of its box stood over the window's top, past
    // the panel: it stood on nothing, was a bare block left as laid, and leapt those 5 to 8.2 px (MEASURED by a probe, the iPad at Text size 150: place 712 on the
    // panel, place 713 on nothing). The middle of a box that is out of sight is no place a player reads, and what lies there (a tab, a chip over the list) would
    // count the list's word among its own for a pixel or two of the way.
    // PICK (the rule of 1:00 PM names "its container" and no word a window cuts): the place a word stands at is the middle of its box brought into the part of it
    // in sight. To undo: `mid` the middle of the box alone.
    const self = items[n]!;
    const part = self.kind === 'text' ? self.clip : undefined;
    const box = midOf(self.rect);
    const mid = part === undefined ? box : { x: Math.min(Math.max(box.x, part.x), part.x + part.width), y: Math.min(Math.max(box.y, part.y), part.y + part.height) };
    let first = -1;
    for (let i = n - 1; i >= 0; i -= 1) {
      const it = items[i]!;
      if (it.kind === 'text' || (it.piece === undefined && it.fill === null) || behindAll(it.rect)) continue;
      if (!(mid.x >= it.rect.x && mid.x <= it.rect.x + it.rect.width && mid.y >= it.rect.y && mid.y <= it.rect.y + it.rect.height)) continue;
      // A THING ITS PANE HIDES AT THE WORD'S PLACE IS NOT UNDER THE WORD (row O3034 of work/OWED.md, found by floor reader 8 and reckoned by the second screens' helper;
      // tests/ui/hidden-plate-no-word.test.ts, red before this). A row of a list that its pane cuts keeps its whole box and carries the part of it in sight (`clip`); the
      // box of the second row of the Pause's build ran on under the legend below the pane, its middle 7 px under the legend's, and the legend's cap and word were taken for
      // the hidden row's own and moved with it (the wide window at Text 150, under a save's banner).
      // PICK (the same rule as for the word, above: the middle of a box that is out of sight is no place a player reads): a thing counts only where the part of it in
      // sight holds the word's place. To undo: drop this line.
      if (it.clip !== undefined && !(mid.x >= it.clip.x && mid.x <= it.clip.x + it.clip.width && mid.y >= it.clip.y && mid.y <= it.clip.y + it.clip.height)) continue;
      if (first < 0) { if (isPlate(it)) return i; first = i; continue; }
      if (kit.well(it) && inside(items[first]!.rect, it.rect)) return i;
    }
    return first;
  };
  if (!items.some((item) => (item.kind === 'text' && (item.caps === true || (item.told?.length ?? 0) > 1)) || (item.kind !== 'text' && item.piece !== undefined && STACK_PLATES.has(item.piece.part)))) return [];
  type Text = Item & { kind: 'text' };
  /** The words that lose the mark here and stand on a thing: laid by their capitals in their own box all the same (the caller marks them). */
  const back = new Set<Text>();
  /** The two words of a block on a button (`STACK_PLATES`): laid by their lines' boxes below, and left so. */
  const stacked = new Set<Text>();
  const stands = items.map((item, n) => (item.kind === 'text' && item.alpha > 0 ? under(n) : -1));
  // THE WORDS LEFT AS THE FILE LAYS THEM, neither moved nor given the mark: the words of a piece so named (`STACK_LEFT`: the boss warning's banner, whose name and kind word
  // are laid by the warning's own rule, the name clear of the kind word), and below the cells of a stat's plate too narrow for its figures.
  const asLaid = new Set<Text>();
  items.forEach((item, n) => {
    const plate = stands[n]! >= 0 ? items[stands[n]!]! : null;
    const part = plate === null || plate.kind === 'text' ? undefined : plate.piece?.part;
    // ... the piece, or a kind of it (its tall kind: the banner of a name on two lines).
    if (item.kind === 'text' && part !== undefined && [...STACK_LEFT].some((left) => part === left || part.startsWith(`${left}.`))) asLaid.add(item);
  });
  // A word moved up or down takes the part of it a pane leaves in sight with it (`clip`): an edge the pane does not cut moves with the box, an edge it cuts stays the pane's.
  // A word that would so leave the pane is not moved.
  // EVERY MOVE OF A WORD UP OR DOWN IN THIS PASS GOES BY THIS ONE HAND (work/OWED.md O2184, found by the third screens' helper: "a word cut by its list and then moved up or
  // down by a later pass keeps its cut where it was"; MEASURED before this, tests/ui/moved-cut-word.test.ts: seven ways of this pass wrote the box alone). `stand` sets the
  // box's top where the pass names it, by the very sum the pass wrote before, so a word with no part in sight stands to the last bit where it stood (the words' middles are
  // judged on the boxes: the lead's rule of Dec 7, 2026); `shift` is `stand` by how far. A cap moved with its word goes the same way.
  // PICK (no line of the plan; the rule is this pass's own, two lines above, and nothing carried meets these today, tests/ui/moved-cut-word.test.ts): of two words moved as
  // a block, one that would leave the part of it in sight is left alone and the other goes; a boss's name so left keeps its leading; a cap is left where its word is left.
  // To undo: move the pair, the leading or the cap only where every `stand` of the group says yes.
  const stand = (word: Item, y: number): boolean => {
    const [was, now] = [word.rect, { ...word.rect, y }];
    if (word.clip !== undefined) {
      const cut = word.clip;
      const top = Math.abs(cut.y - was.y) <= FILL_HAIR_PX ? now.y : Math.max(cut.y, now.y);
      const foot = Math.abs(cut.y + cut.height - (was.y + was.height)) <= FILL_HAIR_PX ? now.y + now.height : Math.min(cut.y + cut.height, now.y + now.height);
      if (!(foot > top)) return false;
      word.clip = { ...cut, y: top, height: foot - top };
    }
    word.rect = now;
    return true;
  };
  const shift = (word: Text, dy: number): boolean => stand(word, word.rect.y + dy);
  const count = new Map<number, number>();
  for (const on of stands) if (on >= 0) count.set(on, (count.get(on) ?? 0) + 1);
  // THE WORDS OF A PLATE THAT ITS LIST'S WINDOW LEAVES WHOLLY OUT OF SIGHT ARE THE PLATE'S WORDS STILL (src/ui/compose.ts `hid`; row O3220 of work/OWED.md;
  // tests/ui/seat-grown-plate.test.ts, red before this). They are not in the list and are never drawn, so a plate of a word and two lines whose last line stood under
  // its window's foot was read as a block of two and its words moved to the middle of the face (17 px on the computer), and came back as the list brought the line into
  // sight. PICK (the rule of O2901, a word of a list goes with its list and does not leap on the way): where this pass asks how many words a plate carries to tell a
  // block of two or a word alone, the hidden ones count, and a block of two with one of them hidden is laid as the block it is. To undo: `hiddenOn` answering none.
  const hiddenOn = (on: number): Text[] => {
    const plate = on >= 0 ? items[on] : undefined;
    return plate !== undefined && plate.kind === 'rect' && plate.hid !== undefined ? plate.hid.filter((word): word is Text => word.kind === 'text' && word.alpha > 0) : [];
  };
  // A NAME ON MORE LINES THAN ONE WHOSE LAST LINE HOLDS NO TAIL STANDS BY ITS MIDDLE on a plate drawn as its tall kind (`TALL_PARTS`: the chest's ribbon; the lead's word of
  // Dec 6, 2026, 6:44 PM MT on the kit builder's pick, told by him at 8:24 PM MT: "a name of two lines whose last line has no tail, by its middle"; the first line's tail
  // hangs into the gap of the lines). The painter sets the lines' block in the middle of the word's box, so the ink (the first line's capitals' top to the last line's
  // baseline) stood over the middle by half the leading and what the face keeps under its baseline: 7 to 7.5 px on the phones. The box is moved so that the middle of that
  // ink stands on the middle of the lit flat face; the painter then puts the first baseline on a whole point. A name whose last line holds a tail is left as laid: so
  // lowered its tail would leave the face (a plate too low for two lines with a tail is a row of the kit's). A block the painter draws smaller than its size is left too.
  items.forEach((item, n) => {
    if (item.kind !== 'text' || item.alpha <= 0 || item.told === undefined || item.told.length < HALF || item.valign !== 'middle') return;
    const plate = stands[n]! >= 0 ? items[stands[n]!]! : null;
    if (plate === null || plate.kind === 'text' || plate.piece === undefined || !TALL_PARTS.has(plate.piece.part) || count.get(stands[n]!) !== 1) return;
    const face = kit.face(plate);
    const caps = capsOf(item.sizePx, item.weight);
    const line = item.sizePx * Math.max(item.lineHeight, 1);
    const high = line * item.told.length;
    if (face === null || caps === null || high > Math.max(item.rect.height, item.sizePx * item.lines) + FILL_HAIR_PX || tailOf(item.told[item.told.length - 1]!, item.sizePx, item.weight) !== null) return;
    const unit = item.unit ?? 1;
    const under = baseUnder(line, { rise: Math.round((LINE.rise * item.sizePx) / unit), fall: Math.round((LINE.fall * item.sizePx) / unit), unit });
    // The ink's middle as the painter would lay it: the block's top, down to the first baseline, half the capitals up and half the lines after the first down.
    const ink = item.rect.y + (item.rect.height - high) / HALF + under - caps / HALF + (high - line) / HALF;
    stand(item, item.rect.y + (face.top + face.foot) / HALF - ink);
  });
  // A BOSS'S NAME ON TWO LINES STANDS INSIDE THE LIT FLAT FACE OF ITS PLATE (`NAME_BARS`; the lead's ruling R1 of Dec 7, 2026, 3:22 AM MT: "a name on that plate
  // stands inside the LIT FLAT FACE with its tails 2 clear rows off the rim"; his order of 10:39 AM MT: the two-line lay "so that the first line stands in the lit
  // face", on the kit's plate with the larger lit face, KIT 105). `namePlates` lays the block's ink, its first line's capitals' top to its last line's baseline, about
  // the middle of the face; the deepest tail of the name's size under its last line then stood past the face's last row (6 rows on the upright phone). Here, in the
  // window's own rows: the block rises by whole pixels until that tail keeps `TAIL_CLEAR_PX` clear rows over the face's last row, never so far that its first
  // capitals begin over the face's first row; and where the face is too low for both at the file's leading, the lines stand nearer each other by whole pixels, as
  // few as hold both, never nearer than the size of the letters (PICK: the leading gives way before the size: the order sets a name of two lines at its full
  // size, and nothing of the plate's height may move, LR515). A name no leading holds is left as laid (a row of the kit's: the plate is too low).
  items.forEach((item, n) => {
    if (item.kind !== 'text' || item.alpha <= 0 || item.told === undefined || item.told.length < HALF) return;
    const plate = stands[n]! >= 0 ? items[stands[n]!]! : null;
    if (plate === null || plate.kind === 'text' || plate.piece === undefined || NAME_BARS[plate.piece.part] === undefined || count.get(stands[n]!) !== 1) return;
    const face = kit.face(plate);
    const caps = capsOf(item.sizePx, item.weight);
    const deep = deepTail(item.sizePx, item.weight);
    if (face === null || caps === null || deep === null) return;
    const unit = item.unit ?? 1;
    const lit = litRows(face);
    const more = item.told.length - 1;
    // The lowest row the last baseline may stand on (the row under the capitals' last): the tail's rows and the clear rows over the face's last row.
    const lowest = lit.last + 1 - Math.round(deep) - TAIL_CLEAR_PX;
    const full = item.sizePx * Math.max(item.lineHeight, 1);
    // The ink's top at a leading: about the face's middle, raised by whole pixels as far as the tail asks; null where the capitals would begin over the face.
    const topAt = (line: number): number | null => {
      const high = caps + line * more;
      const foot = (face.top + face.foot) / HALF + high / HALF;
      const top = foot - Math.max(0, Math.round(foot) - lowest) - high;
      return Math.round(top) >= lit.first ? top : null;
    };
    let line = full;
    let top = topAt(line);
    for (let tight = Math.ceil(full) - 1; top === null && tight >= item.sizePx; tight -= 1) { line = tight; top = topAt(line); }
    if (top === null) return;
    // The painter lays the block of the lines in the middle of the word's box, each baseline under its line's top by what the face keeps (`baseUnder`).
    const under = baseUnder(line, { rise: Math.round((LINE.rise * item.sizePx) / unit), fall: Math.round((LINE.fall * item.sizePx) / unit), unit });
    // A name that would leave the part of it in sight is left as laid, its leading with it.
    if (stand(item, top - under + caps + (line * item.told.length) / HALF - item.rect.height / HALF) && line !== full) item.lineHeight = line / item.sizePx;
  });
  // A BLOCK OF LINES STANDS BY THE TOP OF ITS FIRST CAPITALS AND ITS LAST BASELINE (the lead's ruling (A) of Dec 7, 2026, 1:05 PM MT: "a block of lines by the top of
  // its first capitals and its last baseline"; his rule of 1:00 PM: "where a plate carries two lines, the lines taken together"). The painter sets the lines' boxes in the
  // middle of the word's box, so the ink (the first line's capitals' top to the last line's baseline) stood over that middle by half of what a line keeps over its
  // capitals less what it keeps under its baseline: 2.5 to 8 px (a tab of two lines, a chip, a row's label, a card's name). The box of a block told on more lines than
  // one, set in the middle up and down, that stands on a thing, is moved so that the middle of that ink stands on the middle the box had; the painter then puts the
  // first baseline on a whole point. Left as laid: a block on a plate of the two passes above or of a group laid by its ink (`GROUP_PLATES`; laid there), a block under its own icon, a block the painter draws
  // smaller than its size, a bare block.
  const blocks = new Map<Text, { ink: number; over: number }>();
  items.forEach((item, n) => {
    if (item.kind !== 'text' || item.alpha <= 0 || item.told === undefined || item.told.length < HALF || item.icon !== undefined || stands[n]! < 0 || asLaid.has(item)) return;
    // A BLOCK SET AT THE TOP OR THE FOOT OF A BOX AS HIGH AS ITS LINES, THE ONE WORD ON ITS THING, IS A BLOCK IN THE MIDDLE (the lead's yes of Dec 8, 2026, 9:20 AM MT, to
    // the notice of the found weapon on three lines at Text 125 and 150: 4.5 to 7.5 px high on its plate, MEASURED on the built page): where the box holds its lines and no
    // more (to the carry's half unit) the top, the foot and the middle are one place, as for the word of one line below. A block beside another word on its thing is one
    // of a column the file lays, and a box higher than its lines sets a place: both left as laid.
    const spare = item.valign === 'middle' ? 0 : item.rect.height - item.sizePx * Math.max(item.lineHeight, 1) * item.told.length;
    if (item.valign !== 'middle' && (count.get(stands[n]!) !== 1 || spare < -FILL_HAIR_PX || spare > GRID * (item.unit ?? 1) + FILL_HAIR_PX)) return;
    const plate = items[stands[n]!]!;
    if (plate.kind !== 'text' && plate.piece !== undefined && ((TALL_PARTS.has(plate.piece.part) && count.get(stands[n]!) === 1) || NAME_BARS[plate.piece.part] !== undefined || GROUP_PLATES.has(`${kit.screen} ${plate.piece.part}`))) return;
    // The words of a stat's plate whose figures carry pictures are its cells' (below): laid as cells, or left as main lays them.
    if (plate.kind !== 'text' && plate.piece !== undefined && STACK_FIGURES[plate.piece.part] !== undefined && (count.get(stands[n]!) ?? 0) > HALF
      && items.some((it, i) => it.kind === 'text' && stands[i] === stands[n] && it.icon !== undefined)) return;
    // A notice over its bar is laid by its ink already (`noticePlates`: "up and down the sentence stands by its ink").
    const noticeBar = plate.kind === 'text' || plate.piece === undefined ? undefined : NOTICE_BARS[plate.piece.part];
    if (noticeBar !== undefined && items.some((it) => it.kind !== 'text' && it.piece !== undefined && it.piece.part.startsWith(noticeBar))) return;
    const caps = capsOf(item.sizePx, item.weight);
    const line = item.sizePx * Math.max(item.lineHeight, 1);
    const high = line * item.told.length;
    const unit = item.unit ?? 1;
    if (caps === null || high > Math.max(item.rect.height, item.sizePx * item.lines) + FILL_HAIR_PX) return;
    const under = baseUnder(line, { rise: Math.round((LINE.rise * item.sizePx) / unit), fall: Math.round((LINE.fall * item.sizePx) / unit), unit });
    // How far the ink's middle stands over the box's as the painter would lay it: the block's top, down to the first baseline, half the capitals up and half the lines after the first down.
    // The capitals as drawn stand on the rows of their height and one more (MEASURED on the built page, Dec 7, 2026: a title of two lines at 60 px, its first capitals on 42 rows over their baseline, 40.74 by the face's table).
    const rows = Math.round(caps) + 1;
    // ... and a block set at the top or the foot of its box, by the half of what the box holds over its lines: the middle is the box's.
    const over = high / HALF - (under - rows / HALF + (high - line) / HALF) + (item.valign === 'top' ? spare / HALF : item.valign === 'bottom' ? -spare / HALF : 0);
    if (over !== 0 && !shift(item, over)) return;
    blocks.set(item, { ink: rows + (high - line), over });
  });
  // A WORD OF ONE LINE IN A BOX ONE LINE HIGH STANDS BY ITS CAPITALS WHEREVER ITS BOX SETS IT (the same ruling: "a word that the pass capitals on plates does not mark
  // is marked and laid by its capitals"): the composer marks no word set at its box's top or foot, and where the box holds one line and no more (higher than its line by no more than the rule's own margin over and under) the top, the foot and the
  // middle are one place, so its capitals stood 3 to 5 px over the middle of the strip under it (the chest's "Rank 2 to 3"). Such a word on a thing is given the mark.
  items.forEach((item, n) => {
    if (item.kind !== 'text' || item.alpha <= 0 || item.caps === true || item.valign === 'middle' || item.lines !== 1 || (item.told?.length ?? 1) > 1 || item.icon !== undefined || stands[n]! < 0 || asLaid.has(item)) return;
    if (!LETTER.test(item.text) || item.rect.height > item.sizePx * Math.max(item.lineHeight, 1) + HALF * TAIL_LIFT_MOST_PX + FILL_HAIR_PX) return;
    back.add(item);
  });
  // TWO WORDS, ONE OVER THE OTHER, ALONE ON ONE BUTTON ARE ONE BLOCK IN THE MIDDLE OF ITS LIT FLAT FACE (`STACK_PLATES`; the lead's rule of a word in its box, Dec 6, 2026,
  // 1:50 AM MT; the eighth of his nine crops, the hand's Skip with "+18 XP" under it: 6 rows over, 16 under on the upright phone). The files lay the two boxes in the plate's
  // middle; the upper line holds its leading and its tail's room and the lower ends on its baseline, so the ink stood up to 5.5 px over the middle, and on the menu's button
  // of two lines up to 6.5 under it. Both boxes are moved alike, by whole points (the painter puts a baseline on a whole point), so that the middle of the ink, the upper
  // word's capitals' top to the lower word's baseline, stands on the middle of the face. WHERE THE LOWER WORD HOLDS A TAIL that so keeps fewer than 2 clear rows, the block
  // rises a point at a time until it keeps them, as long as it then stands less than `TOO_HIGH_ROWS` high (half of the rows under its baseline less the rows over its
  // capitals) with its capitals on the face; a plate that asks more is too short for two lines and a tail (listed by the test): the block keeps the middle.
  // On a plate whose figure may carry a mark that hangs (`STACK_FIGURES`: a stat's count and its comma) the block keeps the middle and CLOSES for the mark's room instead.
  // Left as laid: a word of more lines than one, a word not in its box's middle, a word the painter draws smaller than its size, a plate that tells no face.
  /** The words of the cells of a stat's plate: each keeps its mark to stand by its capitals in its own box. */
  const celled = new Set<Text>();
  for (const [on, n] of count) {
    const plate = items[on]!;
    if (plate.kind === 'text' || plate.piece === undefined) continue;
    if (n > HALF && STACK_FIGURES[plate.piece.part] !== undefined) {
      // THE CELLS OF A STAT'S PLATE (the pause's four: Time, Gold so far, Hits taken, Kills; a row of four on the phones, two rows of two on the wide windows): every box
      // across the plate holds a label over its figure, each told on one line.
      // (1) EVERY WORD OF A CELL STANDS BY ITS CAPITALS in the middle of its own box (the mark `caps`, kept for it below): the painter stands a figure's picture by the
      // middle of the box, so the figure and its picture share one middle (on main the figure stood on its line's box, its capitals over the picture's middle).
      // (2) THE CELLS ARE ONE BLOCK: from the head of the capitals of the first row of labels to the line of the last row of figures, in the middle of the plate's lit flat
      // face, every cell moved by the same whole points, so the cells of a row keep their two lines; where the mark a figure may carry would come nearer the plate's ground
      // than its room, the block goes up for it (tests/ui/stacked-words.test.ts "THE CELLS", "A FIGURE AND THE PICTURE").
      const boxes = new Map<string, Text[]>();
      items.forEach((item, i) => {
        if (item.kind === 'text' && stands[i] === on) boxes.set(`${item.rect.x} ${item.rect.width}`, [...(boxes.get(`${item.rect.x} ${item.rect.width}`) ?? []), item]);
      });
      // THE WORDS OF A STAT'S PLATE THAT IS NOT LAID AS CELLS STAND AS MAIN LAYS THEM (`asLaid`: nothing rides that makes a thing worse than main): a label given the mark alone
      // comes down in its box while its figure's picture is raised to the figure, and the picture then stands on the label's letters (the pause's Hits taken at Text 125 on
      // the upright phone, 8 px; tests/ui/beside-ink.test.ts "no picture is raised onto the letters of a word it did not meet").
      // (A stat's plate with no picture beside a figure, the bestiary's three, has no such picture to meet: its words take the rule of every word.)
      const pictured = [...boxes.values()].some((pair) => pair.some((word) => word.icon !== undefined));
      const leave = (): void => { if (pictured) for (const pair of boxes.values()) for (const word of pair) asLaid.add(word); };
      const cells = [...boxes.values()].map((pair) => [...pair].sort((p, q) => p.rect.y - q.rect.y));
      if (cells.length < HALF || cells.some((pair) => pair.length !== HALF || pair.some((word) => (word.told?.length ?? 1) > 1 || word.valign !== 'middle' || (word.fit ?? 1) !== 1))) { leave(); continue; }
      const [face, ground, unit] = [kit.face(plate), kit.ground(plate), cells[0]![0]!.unit];
      // A PLATE TOO NARROW FOR ITS FIGURES IS LEFT AS MAIN LAYS IT: where a figure with its picture would stand outside the plate's lit flat face across (the wide window at
      // Text 150: the 4 of 2,504 on the plate's gold line), the cells keep their lines, for a block that comes down there comes down into the plate's cut corner. Listed
      // by the test for the kit builder (the lead's rule of a word in its box, point 4: no ink on a border).
      const ends = kit.ends(plate);
      if (ends !== null && cells.some(([, lower]) => {
        const wide = kit.wide?.(lower!) ?? null;
        return wide !== null && (midOf(lower!.rect).x - wide / HALF < ends.left || midOf(lower!.rect).x + wide / HALF > ends.right);
      })) { leave(); continue; }
      const inks = cells.map(([upper, lower]) => {
        const [high, low, hang] = [capsOf(upper!.sizePx, upper!.weight), capsOf(lower!.sizePx, lower!.weight), hangOf(lower!.text + STACK_FIGURES[plate.piece!.part]!, lower!.sizePx, lower!.weight)];
        // The line of a word set by its capitals, as the painter rounds it (`inkRow`).
        return high === null || low === null || hang === null ? null : { head: Math.round(midOf(upper!.rect).y + high / HALF) - high, last: Math.round(midOf(lower!.rect).y + low / HALF), hang };
      });
      if (face === null || ground === null || unit === undefined || inks.some((ink) => ink === null)) { leave(); continue; }
      const [head, foot] = [Math.min(...inks.map((ink) => ink!.head)), Math.max(...inks.map((ink) => ink!.last))];
      let dy = Math.round(((face.top + face.foot) / HALF - (head + foot) / HALF) / unit) * unit;
      const floor = litRows(ground).last;
      while (inks.some((ink) => floor - tailRow(ink!.last + dy, ink!.hang) < TAIL_CLEAR_PX * unit) && head + dy - unit >= litRows(face).first) dy -= unit;
      for (const pair of cells) for (const word of pair) {
        word.caps = true;
        celled.add(word);
        if (dy !== 0) stand(word, word.rect.y + dy);
      }
      continue;
    }
    if (n + hiddenOn(on).length !== HALF || !STACK_PLATES.has(plate.piece.part)) continue;
    const [upper, lower] = [...items.filter((item, i): item is Text => item.kind === 'text' && stands[i] === on), ...hiddenOn(on)].sort((p, q) => p.rect.y - q.rect.y) as [Text, Text];
    if ([upper, lower].some((word) => word.lines !== 1 || (word.told?.length ?? 1) > 1 || word.valign !== 'middle' || (word.fit ?? 1) !== 1) || lower.rect.y < upper.rect.y + upper.rect.height - FILL_HAIR_PX) continue;
    // A BUTTON ITS BINDER TURNED OFF KEEPS ITS BLOCK WHERE IT STOOD: its dead plate's lit face is not the live plate's to the row, and a part of a row is a whole point after
    // the rounding, so the block is laid by the face of the plate it stood as alive (`alive`; tests/ui/dead-words.test.ts "where they stood", tests/ui/stacked-words.test.ts).
    const face = kit.alive?.(plate) ?? kit.face(plate);
    const caps = capsOf(upper.sizePx, upper.weight);
    const [first, last] = [lineBase(upper, 1), lineBase(lower, 1)];
    const unit = upper.unit;
    if (face === null || caps === null || first === null || last === null || unit === undefined) continue;
    // The two are laid here by their lines' boxes, as the painter draws a word with no mark: they are not given the mark back.
    stacked.add(upper); stacked.add(lower);
    let dy = Math.round(((face.top + face.foot) / HALF - (first - caps + last) / HALF) / unit) * unit;
    const marks = STACK_FIGURES[plate.piece.part];
    if (marks !== undefined) {
      // THE BLOCK CLOSES for the mark its figure may carry (`STACK_FIGURES`): the middle holds.
      const [ground, hang, under] = [kit.ground(plate), hangOf(lower.text + marks, lower.sizePx, lower.weight), capsOf(lower.sizePx, lower.weight)];
      let close = 0;
      if (ground !== null && hang !== null && under !== null) {
        const foot = litRows(ground).last;
        const least = (deepTail(upper.sizePx, upper.weight) ?? 0) + TAIL_CLEAR_PX;
        while (foot - tailRow(last + dy - close, hang) < TAIL_CLEAR_PX * unit && last - close - unit - under - (first + close + unit) >= least) close += unit;
      }
      if (dy + close !== 0) stand(upper, upper.rect.y + dy + close);
      if (dy - close !== 0) stand(lower, lower.rect.y + dy - close);
      continue;
    }
    const tail = tailOf(lower.text, lower.sizePx, lower.weight);
    if (tail !== null) {
      const lit = litRows(face, FADE_PLATES.has(plate.piece.part));
      const short = (by: number): boolean => lit.last - tailRow(last + by, tail) < TAIL_CLEAR_PX;
      // Rows over the capitals and under the baseline with the block moved so far.
      const high = (by: number): number => (lit.last - (last + by - 1) - (first + by - Math.round(caps) - lit.first)) / HALF;
      let up = dy;
      while (short(up) && first + up - unit - Math.round(caps) >= lit.first && high(up - unit) < TOO_HIGH_ROWS) up -= unit;
      // THE LIFT FOR A TAIL IS CAPPED AT 2 PX (`TAIL_LIFT_MOST_PX`; ruling (B) of the words rule, the lead, Dec 7, 2026): the block rises for its tail only where the
      // middle of its ink, the upper word's capitals' top to the lower word's line, then stands no more than that over the middle of the face. On a plate tall enough for
      // two lines and a tail by the bound above, where the rise is farther (a point of the sideways phone is 3 px: the menu's gold button of two lines stood 2.1 px over
      // the middle by this sum, 2.5 on the built page; row O2130, the third piece), THE BLOCK CLOSES FROM BELOW INSTEAD: the lower word alone comes up a point at a time
      // until its tail keeps its rows, half as far over the middle, as long as the lines keep between them the room of the upper line's deepest tail and 2 rows (the
      // room the block of a stat keeps, above). Where neither is had the block keeps the middle (listed by the test).
      const over = (by: number): number => (face.top + face.foot) / HALF - (first - caps + last) / HALF - by;
      if (!short(up) && over(up) <= TAIL_LIFT_MOST_PX + FILL_HAIR_PX) dy = up;
      else if (!short(up)) {
        const under = capsOf(lower.sizePx, lower.weight);
        const least = (deepTail(upper.sizePx, upper.weight) ?? 0) + TAIL_CLEAR_PX;
        let close = 0;
        while (under !== null && short(dy - close) && last - close - unit - under - first >= least && over(dy - (close + unit) / HALF) <= TAIL_LIFT_MOST_PX + FILL_HAIR_PX) close += unit;
        if (close > 0 && !short(dy - close)) {
          if (dy !== 0) stand(upper, upper.rect.y + dy);
          stand(lower, lower.rect.y + dy - close);
          continue;
        }
      }
    }
    if (dy === 0) continue;
    stand(upper, upper.rect.y + dy);
    stand(lower, lower.rect.y + dy);
  }
  // A WORD AND THE FIGURE AFTER IT ARE ONE GROUP ON THEIR PLATE (the buy button: its word, the coins, the price; `pairWords`): the two stand as a word alone does.
  const grouped = new Set<number>();
  for (const [on, n] of count) {
    if (n !== HALF) continue;
    const [first, second] = items.filter((item, i): item is Text => item.kind === 'text' && stands[i] === on).sort((p, q) => p.rect.x - q.rect.x) as [Text, Text];
    if (first.lines === 1 && second.lines === 1 && first.valign === 'middle' && second.valign === 'middle' && Math.abs(midOf(first.rect).y - midOf(second.rect).y) <= FILL_HAIR_PX
      && first.align === 'center' && first.icon === undefined && second.align === 'left' && second.icon !== undefined && second.icon.side === 'left' && first.rect.x + first.rect.width <= second.rect.x + FILL_HAIR_PX) grouped.add(on);
  }
  const rows = new Map<string, { words: Text[]; lift: number }>();
  /** The marked words on plates of the kit, each with its plate and its row; and the words on a piece that is no plate, to be told as a twin or not. */
  const marks: { word: Text; plate: Item; size: number; row: { lift: number }; base: number; boxed?: boolean; faced?: boolean }[] = [];
  const twins: { word: Text; plate: Item; size: number }[] = [];
  items.forEach((item, n) => {
    if (item.kind !== 'text') return;
    if (item.caps !== true) { delete item.fit; return; }
    // A word of a cell of a stat's plate keeps its mark: it stands by its capitals in its own box, on no plate alone (`celled`).
    if (celled.has(item)) return;
    const on = item.alpha > 0 ? stands[n]! : under(n);
    const plate = on >= 0 ? items[on]! : null;
    const alone = plate !== null && hiddenOn(on).length === 0 && ((count.get(on) ?? 0) <= (item.alpha > 0 ? 1 : 0) || (item.alpha > 0 && grouped.has(on)));
    // IN THE MIDDLE: the word's middle row on the plate's, or on the middle row of the plate's lit flat face where that stands off the picture's middle
    // (a plate whose top shade is the deeper: the gate clock's strip, src/ui/strip-words.ts `tallPlates`).
    const faced = plate === null || plate.kind === 'text' || plate.piece === undefined ? null : kit.face(plate);
    const middle = plate !== null && (Math.abs(midOf(plate.rect).y - midOf(item.rect).y) <= (item.unit ?? 1) / HALF || (faced !== null && Math.abs((faced.top + faced.foot) / HALF - midOf(item.rect).y) <= (item.unit ?? 1) / HALF));
    if (plate === null || !alone || !middle || !LETTER.test(item.text)) {
      delete item.caps; delete item.fit;
      if (plate !== null && LETTER.test(item.text) && !stacked.has(item) && !asLaid.has(item)) back.add(item);
      return;
    }
    // As the painter draws it: a word wider than its room is drawn smaller, its capitals and its tail with it.
    const fit = item.fit ?? 1;
    const size = item.sizePx * fit;
    if (!isPlate(plate)) {
      if (kit.dead(plate)) twins.push({ word: item, plate, size });
      else { delete item.caps; delete item.fit; back.add(item); }
      return;
    }
    const caps = capsOf(size, item.weight);
    if (caps === null) return;
    // (i) The baseline's row with the capitals in the middle of the box, as the painter rounds it.
    const base = Math.round(midOf(item.rect).y + caps / HALF);
    // ONE BASELINE IN A ROW: the words that stand so on plates of one row (the plates' rows the same, the words' boxes and letters the same).
    // A TILTED PLATE STANDS ON NO ROW WITH AN UPRIGHT ONE (the lead's word of Dec 6, 2026, 6:44 PM MT on the kit builder's pick: "the middle card of the fan is no row with its tilted
    // neighbours, its name by its middle"): a row is plates that stand level, so the plate's turn is of its row, and of its kind of like plates (`likeOf`).
    const row = [plate.rect.y, plate.rect.height, item.rect.y, item.rect.height, base, item.weight, plate.turn ?? 0].join(' ');
    const of = rows.get(row) ?? { words: [], lift: 0 };
    of.words.push(item);
    rows.set(row, of);
    const mark: (typeof marks)[number] = { word: item, plate, size, row: of, base };
    // On the face's middle row and not on the box's: a part whose word `tallPlates` laid there, with the pieces beside it.
    if (Math.abs(midOf(plate.rect).y - midOf(item.rect).y) > (item.unit ?? 1) / HALF) mark.faced = true;
    marks.push(mark);
    // A PLATE LAID BY ITS WORD'S BOX (src/ui/tail-plates.json `boxed`) was made as high as its letters ask on the file (`boxedPlates`): here its word stands by the rule of every plate,
    // ON ITS OWN PLATE'S LINE: a word of small letters on it keeps the line a word with a tail would stand on, whichever letters it holds, and takes no line from a like plate elsewhere on
    // the screen (the sheet a resting finger lays over a card bears such a pill again, a part of a pixel off the card's: what was drawn under it stands, tests/app/hand-sheet-every-window.test.ts).
    const boxed = plate.kind !== 'text' && plate.piece !== undefined && BOXED[kit.screen]?.includes(plate.piece.part) === true && canTail(item.text);
    if (boxed) mark.boxed = true;
    // A WORD WITH NO TAIL IS HELD BY ITS MIDDLE ALONE (the lead's ruling of 9:11 AM MT): it stands by (i), and is lifted only with its row.
    // ... but for a word of small letters on A PLATE WHOSE WORD CHANGES IN PLACE (his bound (2) of 10:11 AM MT): it keeps the line a word with a tail would stand on, so that no word hops when it changes.
    if (tailOf(item.text, size, item.weight) === null && !boxed && !(canTail(item.text) && plate.kind !== 'text' && plate.piece !== undefined && TURNING_PLATES.has(`${kit.screen} ${plate.piece.part}`))) return;
    // THE PLATE'S LINE OF A TAIL: by the face's deepest tail at this size, whichever tail the word holds.
    const tail = deepTail(size, item.weight);
    const face = tail === null ? null : kit.face(plate);
    if (tail === null || face === null) return;
    // A clear row of a face that fades to its foot, and of a plate laid by its word's box, is a whole row (`lineKeeps`).
    const fades = boxed || (plate.kind !== 'text' && plate.piece !== undefined && FADE_PLATES.has(plate.piece.part));
    const lit = litRows(face, fades);
    // (ii) So many rows short of 2 clear under a tail: the line is the highest that leaves exactly 2, and no higher.
    // A TAIL MAY STAND ON THE BOTTOM SHADE of the plates so named (`SHADE_PLATES`; the lead's ruling of 10:06 AM MT on the chest's name strips: "so long as
    // 2 dark rows or more stay between it and the gold line"): there the clear rows are counted to the last row of the ground, not of the lit face.
    const ground = plate.kind !== 'text' && plate.piece !== undefined && SHADE_PLATES.has(plate.piece.part) ? kit.ground(plate) : null;
    const last = ground === null ? lit.last : litRows({ top: face.top, foot: ground.foot }, fades).last;
    const need = tailRow(base, tail) + TAIL_CLEAR_PX - last;
    if (need <= 0) return;
    // The capitals' first row, and how far it may rise and stay on the face.
    const top = base - Math.round(caps);
    if (need <= top - lit.first) { of.lift = Math.max(of.lift, need); return; }
    // THE PLATE IS TOO LOW FOR ITS LETTERS. THE BOUND (the lead's ruling 163 of Dec 6, 2026, 8:05 AM MT): "no ink of a capital stands outside the lit flat face. Where line (ii) would lift the
    // capitals' top off the face, the word comes down until the capitals' top is on the face's first row" ...
    const room = Math.max(0, top - lit.first);
    // ... or, NOTHING WORSE THAN MAIN, the line main draws the word on where that is higher.
    const main = lineBase(item, fit);
    const kept = main === null ? 0 : Math.max(0, base - main);
    // ... and, on the plates so named (`RIM_PLATES`), A TAIL COMES NO NEARER THAN 2 ROWS TO THE INNER RIM (the lead's ruling of 4:09 AM MT; his ruling (B) of 10:35 AM MT, the boss name on the computer: "T52's row
    // stays", one row over main's): the word rises until its tail keeps 2 rows of the plate's whole ground under it, as far as its capitals stay on that ground.
    const whole = plate.kind !== 'text' && plate.piece !== undefined && RIM_PLATES.has(plate.piece.part) ? kit.ground(plate) : null;
    const rim = whole === null ? null : litRows(whole, fades);
    const clear = rim === null ? 0 : Math.max(0, Math.min(tailRow(base, tail) + TAIL_CLEAR_PX - rim.last, top - rim.first));
    of.lift = Math.max(of.lift, Math.min(need, Math.max(room, kept)), clear);
  });
  // LIKE PLATES OF ONE SCREEN SHARE ONE LINE, IN A COLUMN AS IN A ROW (the seventh reader's row 382 of Dec 6, 2026, 12:30 PM MT: "Relics moved 5 px down (T7 B9) while Weapons keeps T2 B14: two like
  // plates of one screen on two lines"; the lead's word of 12:32 PM MT: "row 382 by my ruling of 12:06 PM (Relics on the line of Weapons)"). Like plates: of one part of the kit, as high as each
  // other, their words' boxes of one height as far under the plate's top, the letters of one drawn size and weight, turned alike (an upright plate and a tilted one are not like). They take the highest line any of them stands on, and their rows with them.
  // THE LIFT FOR A TAIL IS CAPPED (`TAIL_LIFT_MOST_PX`): a row is lifted no further, whichever clause asked it; a tail that then keeps fewer clear rows is a row of the kit's.
  for (const row of rows.values()) row.lift = Math.min(row.lift, TAIL_LIFT_MOST_PX);
  // ... and no further than keeps the middle of its capitals within as much of the middle of its plate (a word whose plate stands on a part of a pixel is half a row off before any lift).
  const mostOf = new Map<(typeof marks)[number]['row'], number>();
  for (const m of marks) {
    const caps = capsOf(m.size, m.word.weight);
    if (caps === null) continue;
    // The capitals' body as a reader counts its rows on the still: the row over the capitals' whole rows holds ink too.
    // By the plate's middle or by the middle of its lit flat face, whichever leaves the more room (the check's readings, tests/ui/words-middle.mjs: a word is off only where every reading says so).
    const body = m.base - (Math.round(caps) + 1) / HALF;
    const lit = m.plate.kind === 'text' || m.plate.piece === undefined ? null : kit.face(m.plate);
    const down = Math.max(body - midOf(m.plate.rect).y, lit === null ? -Infinity : body - (lit.top + lit.foot) / HALF);
    mostOf.set(m.row, Math.min(mostOf.get(m.row) ?? TAIL_LIFT_MOST_PX, Math.max(0, Math.floor(TAIL_LIFT_MOST_PX + down + FILL_HAIR_PX))));
  }
  for (const [row, most] of mostOf) row.lift = Math.min(row.lift, most);
  const likeOf = (m: (typeof marks)[number]): string => [m.plate.kind !== 'text' ? m.plate.piece?.part : '', m.plate.rect.height, m.word.rect.y - m.plate.rect.y, m.word.rect.height, m.size, m.word.weight, m.plate.turn ?? 0].join(' ');
  // A ROW STANDS IN BY ITS HIGHEST LIKE PLATE, AND THE PASSES ARE COUNTED. Like plates of one row share the row's lift, and their lines can fall a pixel apart (a plate's own top on a
  // part of a pixel): told mark by mark, the lower of the two chased the higher and raised it with itself without end (tests/app/hand-cards.test.ts, the Level Up hand, never came
  // back). So of each row the like plate with the highest line is read, the others of the row ride with it; and no more passes are made than there are marks.
  for (let pass = 0, moved = true; moved && pass < marks.length; pass += 1) {
    moved = false;
    /** By kind of like plates, by row: how far under its plate's top the highest baseline of the row's like plates stands, before any lift. */
    const tops = new Map<string, Map<(typeof marks)[number]['row'], number>>();
    for (const m of marks) {
      // A plate laid by its word's box has its own line and is left.
      if (m.boxed === true) continue;
      const of = tops.get(likeOf(m)) ?? new Map<(typeof marks)[number]['row'], number>();
      tops.set(likeOf(m), of);
      of.set(m.row, Math.min(of.get(m.row) ?? Infinity, m.base - m.plate.rect.y));
    }
    for (const of of tops.values()) {
      // The highest line of the kind ...
      const highest = Math.min(...[...of].map(([row, own]) => own - row.lift));
      // ... and every row of it raised to that, as near as whole pixels come and never over it (a plate on a half pixel stands half a pixel under).
      for (const [row, own] of of) {
        const lift = Math.min(mostOf.get(row) ?? TAIL_LIFT_MOST_PX, Math.ceil(own - highest - 1 / HALF - FILL_HAIR_PX));
        if (lift > row.lift) { row.lift = lift; moved = true; }
      }
    }
  }
  for (const { words, lift } of rows.values()) if (lift > 0) for (const word of words) word.lift = lift;
  // THE PIECES BESIDE SUCH A WORD RIDE ITS LIFT (the chevrons at the two ends of the gate clock's word): marks of the word's own line, no wider than their plate is high, laid on
  // the word's middle row beside it. They stand on the middle row of its capitals as they do where the word is not lifted.
  for (const { word, plate, row, faced } of marks) {
    if (faced !== true || row.lift <= 0) continue;
    for (const piece of items) {
      if (piece.kind === 'text' || piece === plate || piece.piece === undefined || piece.rect.width > plate.rect.height) continue;
      const mid = midOf(piece.rect);
      if (mid.x < plate.rect.x || mid.x > plate.rect.x + plate.rect.width || mid.y < plate.rect.y || mid.y > plate.rect.y + plate.rect.height) continue;
      if (Math.abs(midOf(piece.rect).y - midOf(word.rect).y) > (word.unit ?? 1) / HALF) continue;
      if (piece.rect.x < word.rect.x + word.rect.width && word.rect.x < piece.rect.x + piece.rect.width) continue;
      piece.rect = { ...piece.rect, y: piece.rect.y - row.lift };
    }
  }
  // A LIT PLATE AND ITS EMPTY TWIN: the word on a piece that is no plate takes the line of a marked word on a plate of the same size, or loses its mark.
  const same = (a: number, b: number): boolean => Math.abs(a - b) <= FILL_HAIR_PX;
  for (const twin of twins) {
    const like = marks.find((m) => m.word.weight === twin.word.weight && same(m.size, twin.size) && same(m.plate.rect.width, twin.plate.rect.width) && same(m.plate.rect.height, twin.plate.rect.height)
      && same(m.word.rect.y - m.plate.rect.y, twin.word.rect.y - twin.plate.rect.y) && same(m.word.rect.height, twin.word.rect.height));
    // A TWIN WITH NO LIT LIKE PLATE ON ITS SCREEN (the chest's spent Redraw: its lit plate is another moment of the screen) keeps its mark where it has no letter with a tail: a
    // word with no tail is held by its middle alone, so it stands where its lit plate's word stands, and the picture beside it at the box's middle with its capitals.
    if (like === undefined) {
      if (tailOf(twin.word.text, twin.size, twin.word.weight) !== null) { delete twin.word.caps; delete twin.word.fit; back.add(twin.word); }
      continue;
    }
    if (like.row.lift > 0) twin.word.lift = like.row.lift;
  }
  // A WORD THAT SHARES ITS PLATE WITH A PICTURE STANDS IN THE MIDDLE OF THE ROOM THE PICTURE LEAVES (the lead's ruling (C) of Dec 7, 2026, 1:05 PM MT: "a word that
  // shares its plate with a picture stands in the middle of the room the picture leaves; that room is its container under the rule of 1:00 PM"): the number of a level
  // over its padlock or its tick, a title under its crest and seal. And A WORD ALONE ON A THING, OVER THE MIDDLE OF ITS FACE, STANDS ON THAT MIDDLE where its box does not (a title's
  // plate whose file lays the box a few rows low for the line's box). Of the words given back: one that is the only word on its thing. THE ROOM: the thing's lit flat
  // face (the table's; else its ground; else its box), less every picture drawn on it after it (a piece of the kit, no part of a bar, smaller than `PICTURE_SHARE` of
  // the thing, its middle on the thing, reaching over the word's letters across) that stands wholly over the capitals' top or under the baseline, a row or two aside
  // (under the baseline as the file lays the line, where that is the higher).
  // The word's box is moved so that the middle of its capitals stands on the middle of that room. Left as laid: a word whose capitals do not reach over the middle of
  // the room as the file lays it (a title at the head of a panel is meant for no middle), a block of lines with no picture, a room lower than the capitals.
  for (const word of [...back, ...blocks.keys()]) {
    const on = stands[items.indexOf(word)]!;
    const plate = on >= 0 ? items[on]! : null;
    // A block's ink: the first line's capitals' top to the last line's baseline (the pass of the blocks above set its middle on the box's).
    const caps = blocks.get(word)?.ink ?? capsOf(word.sizePx, word.weight);
    if (plate === null || plate.kind === 'text' || count.get(on) !== 1 || hiddenOn(on).length > 0 || caps === null || asLaid.has(word) || (!blocks.has(word) && (word.told?.length ?? 1) > 1)) continue;
    // A WORD OF A LIST THAT SCROLLS GOES WITH ITS LIST (row O2901 of work/OWED.md; floor reader 1's tests/ui/list-words-follow.test.ts, red 12 of 12 before this). The
    // head of a section of the Armoury stands on the panel BEHIND its list, between the tile rows over and under it: while both rows were in sight it was set in the
    // middle between them, and once the window had cut the row above away its room ran up to the chips outside the list, which stand still: the head stood still over
    // some twenty pixels of the list's way and then went all of them at once (MEASURED by the test, before: 13.03 px on the computer to 24.25 px on the phones).
    // PICK (no line of the plan names a word of a list on a thing outside it; the rule of 1:00 PM names "a container", and a panel that does not move is none of a word
    // that does): a word a window moves is given a room only on a thing the same window moves; on any other it keeps its own box, its capitals in the box's middle, as
    // the file lays it (between the two rules beside it, which are laid on the box's middle too). To undo: this line.
    if ((kit.moving?.(word) ?? null) !== null && kit.moving!(plate) !== kit.moving!(word)) continue;
    // The middle of the word's ink: of its box; of a block, the middle its box had before the pass of the blocks moved it.
    const mid = { x: midOf(word.rect).x, y: midOf(word.rect).y - (blocks.get(word)?.over ?? 0) };
    const [top, base] = [mid.y - caps / HALF, mid.y + caps / HALF];
    // WHAT STOOD UNDER THE LINE AS THE FILE LAYS IT IS UNDER THE WORD STILL. A word given its mark back stands by its capitals in its box, lower than the line main laid
    // (`lineBase`): a picture that stood clear under that line (the diamond of a title's rule) would be told as under the word no longer, the room would run on to the foot
    // of the face, and the word be set down onto the picture. So a picture is under the word where it is under the higher of the two lines. NOT a plate of the
    // kit (the button of a prompt laid over a row, a few rows over the foot of the row's label): by the file's line the label would rise while the prompt is shown and
    // fall back after; such a one is told by the capitals alone, as before.
    const filed = blocks.has(word) ? null : lineBase(word, 1);
    const line = filed === null ? base : Math.min(base, filed);
    const wide = Math.min(kit.wide?.(word) ?? word.rect.width, word.rect.width);
    const left = word.align === 'left' ? word.rect.x : word.align === 'right' ? word.rect.x + word.rect.width - wide : mid.x - wide / HALF;
    const face = kit.face(plate) ?? kit.ground(plate);
    const [plateTop, plateFoot] = [plate.rect.y, plate.rect.y + plate.rect.height];
    const room = { top: face?.top ?? plateTop, foot: face?.foot ?? plateFoot };
    let shared = false;
    // A PLATE OF THE KIT UNDER THE WORD, ON A THING WHOSE FACE THE TABLE DOES NOT TELL, MAKES THE THING A PANEL OF ROWS (a row of the settings, its label over its stepper;
    // the check sets such a row aside: "on a container that holds a plate beside the word"): a label and its control, no word and its picture, and the far rim such a
    // thing is given is a picture's own, which a stepper and the arrow inside it do not share. MEASURED on the built page of a1e435a4, Dec 8, 2026 (upright phone, Text
    // 150): "Touch stick placement" on two lines stood 29.8 px low, its last line on its stepper. Such a word is left as laid. A plate OVER the word (the tag of a card,
    // the pill of a section) leaves the word its room as before.
    let panel = false;
    for (let i = on + 1; i < items.length; i += 1) {
      const p = items[i]!;
      if (p.kind === 'text' || p.piece === undefined || p.alpha <= 0 || BAR_PARTS.some((bar) => p.piece!.part.startsWith(bar))) continue;
      if (p.rect.width * p.rect.height >= PICTURE_SHARE * plate.rect.width * plate.rect.height) continue;
      const at = midOf(p.rect);
      if (at.x < plate.rect.x || at.x > plate.rect.x + plate.rect.width || at.y < plate.rect.y - TAIL_CLEAR_PX || at.y > plate.rect.y + plate.rect.height + TAIL_CLEAR_PX) continue;
      if (p.rect.x >= left + wide || p.rect.x + p.rect.width <= left) continue;
      const rows = kit.rows?.(p) ?? { top: p.rect.y, foot: p.rect.y + p.rect.height };
      if (face === null && isPlate(p) && rows.top >= base - TAIL_CLEAR_PX) { panel = true; break; }
      // A thing whose face the table does not tell (a round of the map) keeps at its far side the rim the picture keeps at its own.
      if (rows.top >= (isPlate(p) ? base : line) - TAIL_CLEAR_PX) { room.foot = Math.min(room.foot, rows.top); if (face === null) room.top = Math.max(room.top, plateTop + plateFoot - rows.foot); shared = true; }
      else if (rows.foot <= top + TAIL_CLEAR_PX) { room.top = Math.max(room.top, rows.foot); if (face === null) room.foot = Math.min(room.foot, plateFoot - (rows.top - plateTop)); shared = true; }
    }
    const dy = (room.top + room.foot) / HALF - mid.y;
    if (panel || (!shared && blocks.has(word)) || room.foot - room.top < caps || Math.abs(dy) >= caps / HALF) continue;
    // A ROOM THE LIST'S WINDOW CUTS IS NO ROOM (the same row O2901; the same test, the iPad at Text size 100: the name in the detail of the Armoury stood 2 px lower
    // over the two places of the list's way where the line under it, its fellow on the panel, was still under the window's foot: taken there for a word alone on its
    // panel, in a room that ran down into what the window had cut away). What the window has cut off the word's thing may hold a fellow word or a picture, and the
    // middle of a face half out of sight is none a player reads.
    // PICK (the rule of 1:00 PM judges "the painted face of its container", and names no face a window cuts): a word a window moves is given a room on a thing the
    // window cuts only where the whole room is in sight; where the thing's own box was cut down to its part in sight (a plain plate), never. To undo: these two lines.
    const cutTo = kit.moving?.(word) != null ? kit.seen?.(plate) ?? null : null;
    if (cutTo !== null && (!cutTo.whole || room.top < cutTo.top - FILL_HAIR_PX || room.foot > cutTo.foot + FILL_HAIR_PX)) continue;
    if (dy !== 0) shift(word, dy);
  }
  // THE WORDS OF A ROW OVER ITS SLIDER STAND TOGETHER IN THE MIDDLE OF THE ROOM THE SLIDER LEAVES (the same ruling (C); the rule of 1:00 PM: "where a plate carries two
  // lines, the lines taken together"). MEASURED on the built page of a1e435a4, Dec 8, 2026 (upright phone, Settings): a row's label and its value over the knob of the
  // row's slider stood HIGH between the row's painted top and the knob, 13.2 px at Text 100 and up to 35.2 px at Text 150 (a label on two lines 37 px under the top, 107
  // over its own slider). THE ROW: a frame whose painted face the kit tells (`frame`), no plate. THE SLIDER: the one piece on the row beside the parts of a bar, its
  // middle on one of them (the knob on its track). THE WORDS: every word that stands on the row, each laid by its capitals or a block laid by its ink, all wholly over
  // the knob's top. Their ink taken together, the highest capitals' top to the lowest baseline, is moved, every word alike, so that its middle stands on the middle
  // between the frame's painted top and the knob's top. Left as laid: a row with another piece on it, a word beside the slider or under it, a room lower than the ink.
  for (const on of count.keys()) {
    const row = items[on]!;
    if (row.kind === 'text' || isPlate(row)) continue;
    const face = kit.frame?.(row) ?? null;
    if (face === null) continue;
    const onRow = (r: Rect): boolean => { const at = midOf(r); return at.x >= row.rect.x && at.x <= row.rect.x + row.rect.width && at.y >= row.rect.y && at.y <= row.rect.y + row.rect.height; };
    const pieces = items.filter((p, i) => i > on && p.kind !== 'text' && p.piece !== undefined && p.alpha > 0 && onRow(p.rect));
    const isBar = (p: Item): boolean => p.kind !== 'text' && p.piece !== undefined && BAR_PARTS.some((bar) => p.piece!.part.startsWith(bar));
    const knobs = pieces.filter((p) => !isBar(p));
    const knob = knobs[0];
    if (knob === undefined || knobs.length !== 1) continue;
    const at = midOf(knob.rect);
    if (!pieces.some((p) => isBar(p) && at.x >= p.rect.x && at.x <= p.rect.x + p.rect.width && at.y >= p.rect.y && at.y <= p.rect.y + p.rect.height)) continue;
    const knobTop = (kit.rows?.(knob) ?? { top: knob.rect.y }).top;
    const words = items.filter((it, i): it is Text => it.kind === 'text' && it.alpha > 0 && stands[i] === on);
    let [top, base] = [Infinity, -Infinity];
    let told = words.length > 0;
    for (const word of words) {
      const block = blocks.get(word);
      const high = block?.ink ?? (word.caps === true || back.has(word) ? capsOf(word.sizePx, word.weight) : null);
      if (high === null || asLaid.has(word) || (block === undefined && (word.told?.length ?? 1) > 1)) { told = false; break; }
      const mid = midOf(word.rect).y - (block?.over ?? 0);
      [top, base] = [Math.min(top, mid - high / HALF), Math.max(base, mid + high / HALF)];
    }
    if (!told || base > knobTop + TAIL_CLEAR_PX || knobTop - face.top < base - top) continue;
    const dy = (face.top + knobTop) / HALF - (top + base) / HALF;
    if (dy !== 0) for (const word of words) shift(word, dy);
  }
  // THE LABEL OF A ROW OVER ITS SWITCH STANDS SO THAT THE GROUP, THE LABEL WITH THE SWITCH, IS IN THE MIDDLE OF THE ROW'S PAINTED FACE (the lead's ruling of Dec 9, 2026,
  // 6:47 AM MT: "The lines and a picture that stands over them, or beside one of them and taller, are ONE GROUP, and the group is what stands in the middle"; row O2130,
  // piece 1). MEASURED on the built page of 230a272bf over main 988badfcc, Dec 9, 2026, 11:44 AM MT (upright phone, Settings, Text 125 and 150): a toggle's row whose
  // label takes a line of its own over its value and its switch stood 2.2 to 2.7 px HIGH, read as the check reads a group (tests/ui/words-middle.mjs: the body from the
  // first line's capitals' top to the picture's foot by its box, or to the last baseline where that is lower). THE ROW: a frame whose painted face the kit tells
  // (`frame`), no plate. THE SWITCH: the one track of a toggle on the row (`toggle`), every other piece of the row lying in it (its knob). THE LABEL: every word of the
  // row that stands wholly over the switch's top, each laid by its capitals or a block laid by its ink; every other word of the row stands on the switch's own rows
  // (its value, beside it). Only the label is moved, as far as sets the middle of the body on the middle of the face: the switch and its value stay, so no control
  // moves under a finger. Left as laid: a row with another piece on it, a word neither over the switch nor on its rows, a label the move would bring onto the
  // switch's rows or over the face's top.
  for (const on of count.keys()) {
    const row = items[on]!;
    if (row.kind === 'text' || isPlate(row)) continue;
    const face = kit.frame?.(row) ?? null;
    if (face === null) continue;
    const onRow = (r: Rect): boolean => { const at = midOf(r); return at.x >= row.rect.x && at.x <= row.rect.x + row.rect.width && at.y >= row.rect.y && at.y <= row.rect.y + row.rect.height; };
    const pieces = items.filter((p, i) => i > on && p.kind !== 'text' && p.piece !== undefined && p.alpha > 0 && onRow(p.rect));
    const tracks = pieces.filter((p) => kit.toggle?.(p) === true);
    const track = tracks[0];
    if (track === undefined || tracks.length !== 1 || !pieces.every((p) => p === track || inside(p.rect, track.rect))) continue;
    const [trackTop, trackFoot] = [track.rect.y, track.rect.y + track.rect.height];
    const words = items.filter((it, i): it is Text => it.kind === 'text' && it.alpha > 0 && stands[i] === on);
    const over: Text[] = [];
    let [head, base, foot] = [Infinity, -Infinity, trackFoot];
    let told = true;
    for (const word of words) {
      const block = blocks.get(word);
      const high = block?.ink ?? (word.caps === true || back.has(word) ? capsOf(word.sizePx, word.weight) : null);
      if (high === null || asLaid.has(word) || (block === undefined && (word.told?.length ?? 1) > 1)) { told = false; break; }
      const mid = midOf(word.rect).y - (block?.over ?? 0);
      const [top, line] = [mid - high / HALF, mid + high / HALF];
      if (line <= trackTop + TAIL_CLEAR_PX) { over.push(word); [head, base] = [Math.min(head, top), Math.max(base, line)]; }
      else if (top >= trackTop - TAIL_CLEAR_PX && line <= trackFoot + TAIL_CLEAR_PX) foot = Math.max(foot, line);
      else { told = false; break; }
    }
    if (!told || over.length === 0) continue;
    const dy = face.top + face.foot - (head + foot);
    if (dy === 0 || base + dy > trackTop + TAIL_CLEAR_PX || head + dy < face.top) continue;
    for (const word of over) shift(word, dy);
  }
  // THE LIFT FOR A TAIL, OF A WORD GIVEN ITS MARK BACK (the lead's ruling (B) of Dec 7, 2026, 1:05 PM MT: "the lift for a tail is capped at 2 px. One plate one line stays ... A tail
  // that then keeps fewer than 2 clear rows to the last row of the lit face is LISTED as a row of the kit ..., not lifted further"): such a word of one line that holds a tail, the
  // only word on a plate of the kit, is lifted as the pass's own words are, by the deepest tail of its size, as far as leaves 2 clear rows, no further than `TAIL_LIFT_MOST_PX` and no
  // further than keeps the middle of its capitals within as much of the middle of its plate or of its plate's lit face (the check's readings, tests/ui/words-middle.mjs). The words of one row of plates share the lift.
  const givenRows = new Map<string, { words: Text[]; need: number; most: number }>();
  for (const word of back) {
    if (asLaid.has(word) || word.alpha <= 0 || word.lines !== 1 || word.lift !== undefined) continue;
    const on = stands[items.indexOf(word)] ?? -1;
    if (on < 0 || (count.get(on) ?? 0) !== 1 || hiddenOn(on).length > 0) continue;
    const plate = items[on]!;
    if (plate.kind === 'text' || plate.piece === undefined || !isPlate(plate)) continue;
    const caps = capsOf(word.sizePx, word.weight);
    const tail = tailOf(word.text, word.sizePx, word.weight) === null ? null : deepTail(word.sizePx, word.weight);
    const face = kit.face(plate);
    if (caps === null || face === null) continue;
    const base = Math.round(midOf(word.rect).y + caps / HALF);
    const fades = FADE_PLATES.has(plate.piece.part);
    const ground = SHADE_PLATES.has(plate.piece.part) ? kit.ground(plate) : null;
    const last = ground === null ? litRows(face, fades).last : litRows({ top: face.top, foot: ground.foot }, fades).last;
    const body = base - (Math.round(caps) + 1) / HALF;
    const down = Math.max(body - midOf(plate.rect).y, body - (face.top + face.foot) / HALF);
    const key = [plate.rect.y, plate.rect.height, word.rect.y, word.rect.height, base, word.sizePx, word.weight, plate.turn ?? 0].join(' ');
    const row = givenRows.get(key) ?? { words: [], need: 0, most: TAIL_LIFT_MOST_PX };
    givenRows.set(key, row);
    row.words.push(word);
    row.most = Math.min(row.most, Math.max(0, Math.floor(TAIL_LIFT_MOST_PX + down + FILL_HAIR_PX)));
    if (tail !== null) row.need = Math.max(row.need, tailRow(base, tail) + TAIL_CLEAR_PX - last);
  }
  for (const row of givenRows.values()) {
    const lift = Math.min(row.need, row.most);
    if (lift > 0) for (const word of row.words) word.lift = lift;
  }
  // A KEY CAP STANDS ON THE LINE OF ITS LEGEND (the lead's ruling (4) of Dec 6, 2026, 12:29 PM MT on the sixth reader's N2: "The word stands in the middle of its cap AND on the baseline of the label
  // beside it: the cap is lifted with its word [...]; the word is not moved inside the cap"). The legend: the nearest bare word of one line, of the cap's letters and weight, in a box as high as the
  // cap on the cap's rows, no further off across than the cap is high. A cap whose word would move further than a quarter of the cap's height is no cap of a legend and is left.
  // (After the pass of the rooms above: a legend alone on its thing has been set on the middle of that thing's face, and the cap takes the line it stands on then.)
  // A cap's word that is given its mark back (ruling (A)) is a cap's word as well: it stands by its capitals in its cap, and its legend, a bare word, on the file's line.
  const given = [...back].filter((word) => !asLaid.has(word) && word.alpha > 0).flatMap((word) => {
    const on = stands[items.indexOf(word)] ?? -1;
    return on < 0 ? [] : [{ word, plate: items[on]!, size: word.sizePx }];
  });
  for (const { word, plate: cap, size } of [...marks, ...given]) {
    if (cap.kind === 'text' || cap.piece === undefined || !KEY_CAPS.some((begin) => cap.piece!.part.startsWith(begin))) continue;
    const caps = capsOf(size, word.weight);
    if (caps === null) continue;
    const gapTo = (r: Rect): number => Math.max(r.x - (cap.rect.x + cap.rect.width), cap.rect.x - (r.x + r.width));
    const legend = items.filter((it): it is Text => it.kind === 'text' && it !== word && it.alpha > 0 && it.lines === 1 && it.caps !== true && it.sizePx === word.sizePx && it.weight === word.weight
      && Math.abs(it.rect.height - cap.rect.height) <= 1 && gapTo(it.rect) >= -1 && gapTo(it.rect) <= cap.rect.height
      && Math.abs(midOf(it.rect).y - midOf(word.rect).y) <= cap.rect.height / HALF).sort((p, q) => gapTo(p.rect) - gapTo(q.rect))[0];
    // A legend that is given its mark back stands by its capitals in its own box, as the painter rounds it.
    const own = legend === undefined || !back.has(legend) ? null : capsOf(legend.sizePx, legend.weight);
    const line = legend === undefined ? null : own !== null ? Math.round(midOf(legend.rect).y + own / HALF) : lineBase(legend, legend.fit ?? 1);
    if (line === null) continue;
    const down = Math.round(midOf(word.rect).y + caps / HALF) - (word.lift ?? 0) - line;
    if (down === 0 || Math.abs(down) > cap.rect.height / (HALF * HALF)) continue;
    // The word is not moved inside its cap: where the word would leave the part of it in sight, neither is moved.
    if (stand(word, word.rect.y - down)) stand(cap, cap.rect.y - down);
  }
  return [...back].filter((word) => !asLaid.has(word));
}

/** The kit's key caps, by the beginnings of their parts' names (src/ui/tail-plates.json `caps`). */
const KEY_CAPS = (tailPlates as unknown as { caps: string[] }).caps;

/**
 * A KEY CAP ON THE PLATE ENDS THE WORD'S ROOM (the lead's ruling (A) of Dec 6, 2026, 10:35 AM MT on the sixth
 * reader's sixteenth table: "THE TOOL ROW ON THE COMPUTER: the room is the lit face from the inner rim to the key
 * cap, NEVER the plate's outer box [...] within 1.0, lit and dimmed alike"). The files lay the word's box from
 * the plate's outer box to the cap, one pad at both ends; the rim of the plate is no room, and a dead plate's rim
 * is wider than a lit one's, so the words stood 2 to 5 px left of what the eye takes for the middle. Here a word
 * of one line that keeps the mark for its capitals (alone in the middle of a plate of the kit, or of a piece
 * painted as a plate's dead form), set in the middle across, with a key cap (`KEY_CAPS`) on its plate beside it
 * at its own rows, has its box moved, as wide as laid, so that the box's middle is the middle of the room from
 * the inner rim of the plate's lit flat face (`ends`) to the cap's near edge (to the other inner rim on a side
 * with no cap). The painter sets the word, or the group of its icon and it, in the box's middle, and
 * `besideInk` tells the group's ink from there. Left as laid: a word on a plate with no cap beside it (its box
 * stands in the middle of its plate as the file lays it), a plate whose face the table does not tell.
 * Called after `capsOnPlates`. The boxes are changed in `items` in place.
 */
export function capRooms(items: Item[], kit: PlateWords): void {
  items.forEach((item, n) => {
    if (item.kind !== 'text' || item.caps !== true || item.align !== 'center' || item.lines !== 1 || item.alpha <= 0) return;
    const [mx, my] = [item.rect.x + item.rect.width / HALF, item.rect.y + item.rect.height / HALF];
    const holds = (r: Rect): boolean => mx >= r.x && mx <= r.x + r.width && my >= r.y && my <= r.y + r.height;
    let on = n - 1;
    while (on >= 0 && (items[on]!.kind === 'text' || ((items[on] as { piece?: unknown }).piece === undefined && (items[on] as { fill?: unknown }).fill === null) || !holds(items[on]!.rect))) on -= 1;
    const plate = on < 0 ? null : items[on]!;
    if (plate === null || !(kit.plate(plate) || kit.dead(plate))) return;
    const caps = items.filter((it, i) => i > on && it.kind !== 'text' && it.piece !== undefined && KEY_CAPS.some((cap) => it.piece!.part.startsWith(cap)) && it.alpha > 0
      && my >= it.rect.y && my <= it.rect.y + it.rect.height && (mx < it.rect.x || mx > it.rect.x + it.rect.width)
      && it.rect.x >= plate.rect.x - FILL_HAIR_PX && it.rect.x + it.rect.width <= plate.rect.x + plate.rect.width + FILL_HAIR_PX && it.rect.y >= plate.rect.y - FILL_HAIR_PX && it.rect.y + it.rect.height <= plate.rect.y + plate.rect.height + FILL_HAIR_PX);
    const room = caps.length === 0 ? null : kit.ends(plate);
    if (room === null) return;
    for (const cap of caps) {
      const drawn = kit.across(cap);
      if ((drawn.left + drawn.right) / HALF > mx) room.right = Math.min(room.right, drawn.left);
      else room.left = Math.max(room.left, drawn.right);
    }
    const by = (room.left + room.right) / HALF - mx;
    if (by !== 0) item.rect = { ...item.rect, x: item.rect.x + by };
  });
}

/**
 * AN ICON AND ITS WORD, ALONE IN THE MIDDLE OF A PLATE, ARE ONE GROUP BY THEIR INK (the lead's rule of a word in
 * its box, Dec 6, 2026, 1:50 AM MT, point 2; his orders of 8:40 AM, row (5), and of 9:11 AM, (b), on the seventh
 * reader's fourteenth table: Cancel on the upright phone stood 5.5 px right of its face's middle, Hold 1 2.5 px
 * left). The painter sets the group (the icon's box, the gap, the word's letters) in the middle of the word's
 * room (src/ui/beside.ts `groupOf`); the paint of an icon does not fill its box (the arms of the X of Cancel)
 * and a word's last letter keeps a margin of its own. Here the painter is told how far to move the two as one
 * (`across`, in the window's pixels, to the right), so that THE INK has its middle at the room's: half of what
 * the word's far letter leaves empty less what the icon's paint leaves empty at its own end (the icon's paint at
 * its farthest: src/ui/part-edges.json `ends`).
 * Called after `capsOnPlates`: only a word that keeps the mark for its capitals (one line, alone in the middle
 * of a plate of the kit), set in the middle across, with its icon at its left or its right. `iconWide`: how wide
 * the painter draws the icon, or null where the icon and its word are no such group (no whole picture of the
 * kit; an icon of a plate's seat, which the painter sets in its socket). Left as laid: every other word.
 */
export function besideInk(items: Item[], iconWide: (icon: NonNullable<(Item & { kind: 'text' })['icon']>) => number | null): void {
  for (const item of items) {
    if (item.kind !== 'text' || item.icon === undefined || item.icon.side === 'top' || item.caps !== true || item.align !== 'center' || item.lines !== 1 || item.alpha <= 0) continue;
    const ends = EDGES[item.icon.piece.part];
    const wide = iconWide(item.icon);
    const letters = wordInk(item.text, item.sizePx * (item.fit ?? 1), item.weight);
    if (ends?.ends === undefined || wide === null || letters === null) continue;
    const [left, right] = [(ends.ends[0] / ends.size[0]) * wide, (ends.ends[1] / ends.size[0]) * wide];
    const across = (item.icon.side === 'left' ? letters.right - left : right - letters.left) / HALF;
    if (across !== 0) item.across = across;
  }
}

/**
 * A WORD AND THE PICTURE BESIDE IT SHARE ONE MIDDLE (the lead's order of Dec 7, 2026, 2:26 AM MT: "capitals in
 * their own box, one middle for a figure and its picture", and his yes of 2:29 AM to G3's pick: "the word holds,
 * the picture comes to it (the composer tells the painter how far up the picture stands so its middle is on the
 * middle of the capitals); no word moves"). The painter stands a picture at the middle of its word's box
 * (src/ui/beside.ts `groupOf`) and a word that is not set by its capitals on its line's box (`besideBase`), so the
 * middle of the capitals stood over the picture's: the arrows of Skip on the hand's plate 8 px on the upright
 * phone, the coins of Gold kept on Defeat, the horseshoe of a mutation's line.
 * Here the painter is told how far up the picture stands (`iconRise`, whole pixels of the window, so the picture
 * keeps the part of a pixel main draws it on): from the box's middle to the middle of the capitals on the word's
 * line. The word and its row keep their line.
 * Called after `capsOnPlates`: only a word that does NOT keep the mark for its capitals (the picture of a marked
 * word stands at the box's middle with the capitals, `inkRow`), seen, in the middle of its box up and down, on
 * one line (as it is told; where the page breaks its lines, where the word with its picture has the room of one,
 * `wide`), with its picture at its left or its right. `seated`: the icon of a plate's seat, which the painter sets
 * in its socket. Left as laid: every other word.
 */
/**
 * The baseline's row of a one-line word BESIDE ITS PICTURE that is not set by its capitals, drawn at `fit` of its
 * size: the painter lays the line's box in the middle of the room and puts the canvas on a whole PIXEL
 * (src/ui/paint.ts `beside`), where a word with no picture stands on a whole point (`lineBase`); null where the
 * item does not tell the pixels of a point.
 */
export function besideBase(item: { rect: Rect; sizePx: number; lineHeight: number; unit?: number }, fit: number): number | null {
  const unit = item.unit;
  if (unit === undefined || !(unit > 0)) return null;
  const line = item.sizePx * Math.max(item.lineHeight, 1);
  const under = baseUnder(line, { rise: Math.round((LINE.rise * item.sizePx) / unit), fall: Math.round((LINE.fall * item.sizePx) / unit), unit });
  return Math.round(item.rect.y + (item.rect.height - line * fit) / HALF + under * fit);
}

export function besideRows(items: Item[], wide: (item: Item) => number | null, seated: (icon: NonNullable<(Item & { kind: 'text' })['icon']>) => boolean): void {
  for (const item of items) {
    if (item.kind !== 'text' || item.icon === undefined || item.icon.side === 'top' || item.caps === true || item.valign !== 'middle' || item.alpha <= 0 || seated(item.icon)) continue;
    const all = wide(item);
    // A word of one line is made smaller to its room, never broken (src/ui/paint.ts `layingOf`).
    const one = item.told !== undefined ? item.told.length === 1 : item.lines === 1 || (all !== null && all <= item.rect.width);
    if (!one) continue;
    const fit = all !== null && all > item.rect.width ? item.fit : 1;
    const caps = fit === undefined ? null : capsOf(item.sizePx * fit, item.weight);
    const line = fit === undefined ? null : besideBase(item, fit);
    if (caps === null || line === null) continue;
    const rise = Math.round(item.rect.y + item.rect.height / HALF - (line - caps / HALF));
    if (rise !== 0) item.iconRise = rise;
  }
}
