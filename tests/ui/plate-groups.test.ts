// THE PICTURES BEFORE A PLATE'S WORDS AND THE WORDS ARE ONE GROUP IN THE MIDDLE OF THE PLATE (the lead's order of
// Dec 6, 2026, 4:12 PM MT on the sixth reader's row of 4:08 PM, the mount's plate of the card a change is shown
// on: "The squares are a picture owed: say whose", "and lay the words by the middle of the face they have"; his
// rule of a word in its box, 1:50 AM MT, point 2: an icon and its word stand as one group).
// AS THE FILES LAY IT: the plate is as long as the layout tool's measure of the words made it, the pictures stand
// at its left end and the words are set left after them, so the group ends where the drawn words end and the
// rest of the plate stands empty: the group's middle is left of the plate's.
// THE RULE (src/ui/strip-words.ts `plateGroups`): the pictures and the words are moved as one, the room between
// them the file's, so that THEIR INK has its middle at the middle between the plate's inner rims: from the first
// picture's left to the last ink of the widest line the window draws.
// A PICTURE THE WINDOW DOES NOT DRAW IS NO INK (PICK, the rule of the round: nothing rides that makes a thing worse
// than main): the mount's pictures are owed, and their place is the composer's stand-in, a dark plate at half
// strength that shows nothing on the plate's dark face. With it counted the words stood up to 41 px RIGHT of the
// middle of a plate that shows words alone (STATED, stills of 8c928a8f). So such a picture stays where the file
// lays it and the words alone stand in the middle, from their first ink to their last; the day the picture is
// drawn it is the group's first ink, with no change here. PICK (the order names the middle of the
// face and no line of a block): a word on more lines than one stands up and down by its ink too, the middle
// between its first line's capitals' top and its last line's baseline at the middle of the lit flat face, as a
// word of one line stands by its capitals.
// WHICH PLATES: src/ui/tail-plates.json `groups`, by screen (the carried file's `screen_id`), then part. Nothing
// here and nothing in the composer types a size, a part or a word of the game.
// WHAT IS READ: every carried layout file of the screens so named, composed in its own window at its own Text
// size. No file is changed: the composer lays a copy.
import { readdirSync, readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import ink from '../../src/ui/face-ink.json';
import { COMMITTED, lay } from '../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { linesTold } from '../../src/ui/line-break';
import edges from '../../src/ui/part-edges.json';
import { baseUnder, capsOf, plateGroups, tailOf, TAIL_CLEAR_PX, wordInk, type GroupLines } from '../../src/ui/strip-words';
import tailPlates from '../../src/ui/tail-plates.json';
import { composed, lineBoxes, linesOf, ready, type Word } from './warning-walk';

/** The limit of each test here, its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT): carried files are read and composed. */
const GROUPS_MS = 240_000;
const HALF = 2;
/** THE MARK (the lead's rule of a word in its box): more than this many px off the middle is a fault. */
const MARK_PX = 2;
/** Two lengths are one length within this part of a pixel. */
const HAIR = 0.01;
const LAYOUTS = new URL('../../src/ui/layouts/', import.meta.url);
const GROUPS = (tailPlates as unknown as { groups: Record<string, string[]> }).groups;
const EDGES = (edges as unknown as { parts: Record<string, { size: [number, number]; flat?: [number, number]; flat_ends?: [number, number]; face?: [number, number, number, number] }> }).parts;
const LINE = ink as unknown as { rise: number; fall: number };
type Rect = { x: number; y: number; width: number; height: number };
type Box = [number, number, number, number];
type Thing = ReturnType<typeof composed>[number];
const inside = (outer: Rect, inner: Rect): boolean => inner.x >= outer.x - HAIR && inner.y >= outer.y - HAIR && inner.x + inner.width <= outer.x + outer.width + HAIR && inner.y + inner.height <= outer.y + outer.height + HAIR;
const boxIn = (outer: Box, inner: Box): boolean => inside({ x: outer[0], y: outer[1], width: outer[2], height: outer[3] }, { x: inner[0], y: inner[1], width: inner[2], height: inner[3] });
const isWordEl = (el: LayoutElement): boolean => el.part === undefined && (el.text !== undefined || el.text_key !== undefined || el.name_id !== undefined);

/** The lit flat face of a plate as laid: its inner rims across and its first and last row (src/ui/part-edges.json `flat_ends`, `flat`). */
function faceOf(plate: Thing): { left: number; right: number; top: number; foot: number } | null {
  const laid = plate.kind === 'text' || plate.piece === undefined ? null : lay(COMMITTED, plate.piece, plate.rect);
  const edge = laid !== null && (laid.kind === 'slices' || laid.kind === 'whole') ? EDGES[laid.part] : undefined;
  if (laid === null || (laid.kind !== 'slices' && laid.kind !== 'whole') || edge?.flat === undefined || edge.flat_ends === undefined) return null;
  // A plate in slices is drawn on its whole box at one scale; a whole picture where the register lays it.
  const [sx, sy] = laid.kind === 'slices' ? [laid.scale, laid.scale] : [laid.width / edge.size[0], laid.height / edge.size[1]];
  const on: Rect = laid.kind === 'slices' ? plate.rect : { x: laid.x, y: laid.y, width: laid.width, height: laid.height };
  return { left: on.x + edge.flat_ends[0] * sx, right: on.x + on.width - edge.flat_ends[1] * sx, top: on.y + edge.flat[0] * sy, foot: on.y + on.height - edge.flat[1] * sy };
}

/** A file's plates of the parts named that hold exactly one word, with what else stands on them, in the file's order. */
function laidOn(file: Pick<LayoutFile, 'elements'>, parts: readonly string[]): { el: LayoutElement; word: LayoutElement; pieces: LayoutElement[] }[] {
  const laid: { el: LayoutElement; word: LayoutElement; pieces: LayoutElement[] }[] = [];
  const walk = (els: LayoutElement[]): void => {
    els.forEach((el, at) => {
      if (el.part !== undefined && parts.includes(el.part) && el.box !== undefined && el.hidden !== true) {
        const on = els.filter((other, k) => k > at && other.box !== undefined && other.hidden !== true && boxIn(el.box as Box, other.box as Box));
        const words = on.filter(isWordEl);
        if (words.length === 1) laid.push({ el, word: words[0]!, pieces: on.filter((other) => other !== words[0]) });
      }
      walk(el.children ?? []);
    });
  };
  walk(file.elements);
  return laid;
}

/** A plate of the table as a file lays it and as the composer draws it: the pictures and the words that stand on it. */
interface Plate {
  file: string; part: string;
  /** The carried file, and which of its plates of the table this is (of `laidOn`). */
  source: LayoutFile; nth: number;
  /** The carried boxes: the plate's, its pictures', its word's, and how the word is set. */
  laid: { plate: Box; pieces: Box[]; word: Box; align: string | undefined };
  /** The composed: the plate, the pictures, the word, its lines as drawn and each line's box. */
  plate: Thing; pieces: Thing[]; word: Word; lines: string[]; boxes: Rect[];
  /** Of each picture: whether the window draws it (the composer tells its file's address); else its place is the stand-in plate alone. */
  seen: boolean[];
  /** The lines the breaker tells of the word in the box the file gives it; null where it tells none. */
  fileLines: string[] | null;
  /** A GROUP: pictures before a word set left, nothing after it. */
  group: boolean;
}
const plates: Plate[] = [];
/** By screen and part of the table: the plates met, and the groups among them. */
const met = new Map<string, { plates: number; groups: number }>();
const unpaired: string[] = [];
/** The files that lay such a plate and draw none of them at rest. */
const unseen: string[] = [];

beforeAll(async () => {
  await ready();
  for (const screen of readdirSync(LAYOUTS, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort()) {
    const dir = new URL(`${screen}/`, LAYOUTS);
    for (const name of readdirSync(dir).filter((n) => n.endsWith('.json')).sort()) {
      const file = JSON.parse(readFileSync(new URL(name, dir), 'utf8')) as LayoutFile;
      const parts = GROUPS[file.screen_id];
      if (parts === undefined) continue;
      const laid = laidOn(file, parts);
      const items = composed(file);
      // The same plates as drawn: a plate of the table with exactly one word wholly on it, in the order drawn.
      const drawn = items.flatMap((plate, at) => {
        if (plate.kind === 'text' || plate.piece === undefined || !parts.includes(plate.piece.part)) return [];
        const on = items.filter((other, k) => k > at && inside(plate.rect, other.rect));
        const words = on.filter((other): other is Word => other.kind === 'text');
        return words.length === 1 ? [{ plate, word: words[0]!, pieces: on.filter((other) => other.kind !== 'text') }] : [];
      });
      // Of them, those that hold PICTURES and nothing else beside their word: an element with a `picture` and no part of the kit, drawn as no piece of the kit.
      const told = laid.filter((l) => l.pieces.length > 0 && l.pieces.every((piece) => piece.picture !== undefined && piece.part === undefined));
      const shown = drawn.filter((d) => d.pieces.length > 0 && d.pieces.every((piece) => piece.piece === undefined));
      // A plate laid in a list that scrolls may wait out of sight at rest: none of the file's is drawn then.
      if (told.length > 0 && shown.length === 0) { unseen.push(`${screen}/${name}`); continue; }
      if (told.length !== shown.length) { unpaired.push(`${screen}/${name}: ${told.length} laid, ${shown.length} drawn`); continue; }
      told.forEach((l, k) => {
        const d = shown[k]!;
        const lines = linesOf(d.word, l.word, file);
        const group = l.word.align === 'left' && l.pieces.every((piece) => piece.box![0]! + piece.box![2]! <= l.word.box![0]! + HAIR);
        plates.push({
          file: `${screen}/${name}`, part: l.el.part!, source: file, nth: laid.indexOf(l), laid: { plate: l.el.box as Box, pieces: l.pieces.map((piece) => piece.box as Box), word: l.word.box as Box, align: l.word.align },
          plate: d.plate, pieces: d.pieces, seen: d.pieces.map((piece) => piece.art !== undefined), word: d.word, lines, boxes: lineBoxes(d.word, l.word, lines), group, fileLines: linesTold(l.word, file, d.word.text),
        });
        const key = `${file.screen_id} ${l.el.part!}`;
        const count = met.get(key) ?? { plates: 0, groups: 0 };
        met.set(key, { plates: count.plates + 1, groups: count.groups + (group ? 1 : 0) });
      });
    }
  }
}, GROUPS_MS);

/** Where the group's ink begins and ends across: the left of the first picture the window draws, else the first ink of the lines; the last ink of the widest line. */
function inkAcross(p: Plate): { from: number; to: number } {
  const starts = p.lines.map((line, i) => p.boxes[i]!.x + (wordInk(line, p.word.sizePx, p.word.weight)?.left ?? 0));
  const ends = p.lines.map((line, i) => p.boxes[i]!.x + p.boxes[i]!.width - (wordInk(line, p.word.sizePx, p.word.weight)?.right ?? 0));
  return { from: Math.min(...starts, ...p.pieces.filter((_, i) => p.seen[i]).map((piece) => piece.rect.x)), to: Math.max(...ends) };
}
/** The rows of a word's ink: its first line's capitals' top and its last line's baseline. */
function inkRows(p: Plate): { top: number; base: number } {
  const size = p.word.sizePx;
  const tall = p.boxes[0]!.height;
  // The painter's own sum (src/ui/paint.ts `lineBox`): the face's rise and fall in whole points, the half leading floored to a whole point.
  const unit = p.word.unit;
  const under = unit === undefined ? baseUnder(tall, { rise: LINE.rise * size, fall: LINE.fall * size })
    : baseUnder(tall, { rise: Math.round((LINE.rise * size) / unit), fall: Math.round((LINE.fall * size) / unit), unit });
  return { top: p.boxes[0]!.y + under - capsOf(size, p.word.weight)!, base: p.boxes[p.boxes.length - 1]!.y + under };
}

describe('the pictures before a plate\'s words and the words are one group in the middle of the plate', () => {
  it('THE TABLE NAMES PLATES THE FILES HOLD: every screen and part of `groups` holds a group in a carried file, and every such plate is found drawn', () => {
    expect(unpaired).toEqual([]);
    const none = Object.entries(GROUPS).flatMap(([screen, parts]) => parts.filter((part) => (met.get(`${screen} ${part}`)?.groups ?? 0) === 0).map((part) => `${screen} ${part}`));
    console.log(`plate-groups: ${plates.length} plates of the table that hold pictures beside one word, ${plates.filter((p) => p.group).length} of them groups; by screen and part: ${[...met].map(([key, n]) => `${key}: ${n.groups} of ${n.plates}`).join(', ')}; laid and not drawn at rest (a list that scrolls): ${unseen.join(', ')}`);
    expect(none).toEqual([]);
  }, GROUPS_MS);

  it('ACROSS: the group\'s ink, from the left of the first picture the window draws (else the first ink of the words) to the last ink of the widest line, has its middle within the mark of the middle between the plate\'s inner rims', () => {
    const off = plates.filter((p) => p.group).map((p) => {
      const face = faceOf(p.plate)!;
      const { from, to } = inkAcross(p);
      return { file: p.file, by: (from + to) / HALF - (face.left + face.right) / HALF };
    });
    console.log(`plate-groups: across, the group's middle right of the face's (px), least ${Math.min(...off.map((o) => o.by)).toFixed(1)}, most ${Math.max(...off.map((o) => o.by)).toFixed(1)}`);
    expect(off.length).toBeGreaterThan(0);
    expect(off.filter((o) => Math.abs(o.by) > MARK_PX).map((o) => `${o.file}: ${o.by.toFixed(1)} px`)).toEqual([]);
  }, GROUPS_MS);

  it('THE GROUP STAYS ON THE FACE: its first ink begins and its widest line ends between the plate\'s inner rims', () => {
    const out = plates.filter((p) => p.group).flatMap((p) => {
      const face = faceOf(p.plate)!;
      const { from, to } = inkAcross(p);
      return from >= face.left - HAIR && to <= face.right + HAIR ? [] : [`${p.file}: ${from.toFixed(1)}..${to.toFixed(1)} on ${face.left.toFixed(1)}..${face.right.toFixed(1)}`];
    });
    expect(out).toEqual([]);
  }, GROUPS_MS);

  it('UP AND DOWN: a group\'s word on more lines than one has the middle of its ink, from its first line\'s capitals\' top to its last line\'s baseline, within the mark of the middle of the lit flat face', () => {
    const off = plates.filter((p) => p.group && p.lines.length > 1).map((p) => {
      const face = faceOf(p.plate)!;
      const rows = inkRows(p);
      return { file: p.file, by: (rows.top + rows.base) / HALF - (face.top + face.foot) / HALF };
    });
    console.log(`plate-groups: up and down, the ink's middle under the face's (px), least ${Math.min(...off.map((o) => o.by)).toFixed(1)}, most ${Math.max(...off.map((o) => o.by)).toFixed(1)}; ${off.length} words on more lines than one`);
    expect(off.length).toBeGreaterThan(0);
    expect(off.filter((o) => Math.abs(o.by) > MARK_PX).map((o) => `${o.file}: ${o.by.toFixed(1)} px`)).toEqual([]);
  }, GROUPS_MS);

  it('A TAIL OF THE LAST LINE keeps its clear rows over the foot of the lit flat face', () => {
    const near = plates.filter((p) => p.group).flatMap((p) => {
      const face = faceOf(p.plate)!;
      const tail = tailOf(p.lines[p.lines.length - 1]!, p.word.sizePx, p.word.weight);
      const clear = tail === null ? null : face.foot - (inkRows(p).base + tail);
      return clear === null || clear >= TAIL_CLEAR_PX ? [] : [`${p.file}: ${clear.toFixed(1)} px`];
    });
    expect(near).toEqual([]);
  }, GROUPS_MS);

  it('A PICTURE THE WINDOW DOES NOT DRAW STAYS: the stand-in of an owed picture stands on the plate where the file lays it', () => {
    const owed = plates.filter((p) => p.group).flatMap((p) => p.pieces.map((piece, i) => ({ p, piece, i })).filter((q) => !p.seen[q.i]));
    const moved = owed.flatMap(({ p, piece, i }) => {
      const px = p.plate.rect.width / p.laid.plate[2];
      const [wasX, wasY] = [(p.laid.pieces[i]![0] - p.laid.plate[0]) * px, (p.laid.pieces[i]![1] - p.laid.plate[1]) * px];
      const [isX, isY] = [piece.rect.x - p.plate.rect.x, piece.rect.y - p.plate.rect.y];
      return Math.abs(wasX - isX) > HAIR || Math.abs(wasY - isY) > HAIR ? [`${p.file}: picture ${i + 1} stood ${wasX.toFixed(2)}, ${wasY.toFixed(2)} px from the plate's corner, stands ${isX.toFixed(2)}, ${isY.toFixed(2)}`] : [];
    });
    console.log(`plate-groups: ${owed.length} pictures of ${plates.filter((p) => p.group).length} groups that the window does not draw (owed)`);
    expect(moved).toEqual([]);
  }, GROUPS_MS);

  it('MOVED AS ONE: where the window draws the pictures, the room between them and between the last picture and the word is the file\'s, and the pictures keep the file\'s rows on the plate', () => {
    const moved = plates.filter((p) => p.group && p.seen.every((seen) => seen)).flatMap((p) => {
      // The pixels of a unit of the file, by the plate itself.
      const px = p.plate.rect.width / p.laid.plate[2];
      const laid = [...p.laid.pieces.map((b) => ({ x: b[0], y: b[1], w: b[2] })), { x: p.laid.word[0], y: p.laid.word[1], w: 0 }];
      const drawn = [...p.pieces.map((piece) => ({ x: piece.rect.x, y: piece.rect.y, w: piece.rect.width })), { x: p.word.rect.x, y: p.word.rect.y, w: 0 }];
      if (laid.length !== drawn.length) return [`${p.file}: ${laid.length - 1} pictures laid, ${drawn.length - 1} drawn`];
      const wrong: string[] = [];
      for (let i = 0; i + 1 < laid.length; i += 1) {
        const [was, is] = [(laid[i + 1]!.x - laid[i]!.x - laid[i]!.w) * px, drawn[i + 1]!.x - drawn[i]!.x - drawn[i]!.w];
        if (Math.abs(was - is) > HAIR) wrong.push(`${p.file}: the room after picture ${i + 1} was ${was.toFixed(2)} px, is ${is.toFixed(2)}`);
        const [high, now] = [(laid[i]!.y - p.laid.plate[1]) * px, drawn[i]!.y - p.plate.rect.y];
        if (Math.abs(high - now) > HAIR) wrong.push(`${p.file}: picture ${i + 1} stood ${high.toFixed(2)} px under the plate's top, stands ${now.toFixed(2)}`);
      }
      return wrong;
    });
    expect(moved).toEqual([]);
  }, GROUPS_MS);

  it('THE DAY A PICTURE IS DRAWN it is the group\'s first ink: the rule, told that every picture is drawn, moves the pictures and the word as one, the room between them and the pictures\' rows the file\'s, and their ink has its middle at the middle between the plate\'s inner rims', () => {
    const groups = plates.filter((p) => p.group);
    const wrong = groups.flatMap((p) => {
      const px = p.plate.rect.width / p.laid.plate[2];
      const sides = p.lines.map((line) => wordInk(line, p.word.sizePx, p.word.weight));
      const told: GroupLines = {
        lines: p.lines, starts: sides.map((side) => (side?.left ?? 0) / px), ends: p.lines.map((_, i) => (p.boxes[i]!.width - (sides[i]?.right ?? 0)) / px),
        size: p.word.sizePx / px, weight: p.word.weight, line: p.boxes[0]!.height / px,
      };
      const key = laidOn(p.source, GROUPS[p.source.screen_id]!)[p.nth]!.word.text_key;
      const after = laidOn(plateGroups(p.source, (el) => (el.text_key === key ? told : null), () => true), GROUPS[p.source.screen_id]!)[p.nth];
      if (after === undefined) return [`${p.file}: the plate is not found after the rule`];
      const [plate, word, pieces] = [after.el.box as Box, after.word.box as Box, after.pieces.map((piece) => piece.box as Box)];
      const edge = EDGES[p.part]!;
      const times = plate[3] / edge.size[1];
      const middle = (plate[0] + edge.flat_ends![0] * times + plate[0] + plate[2] - edge.flat_ends![1] * times) / HALF;
      const by = (Math.min(...pieces.map((b) => b[0])) + word[0] + Math.max(...told.ends)) / HALF - middle;
      const dx = word[0] - p.laid.word[0];
      const bad: string[] = [];
      if (Math.abs(by) * px > HAIR) bad.push(`${p.file}: the group's middle ${(by * px).toFixed(2)} px right of the plate's`);
      if (Math.abs(dx) * px <= MARK_PX) bad.push(`${p.file}: the group is not moved (${(dx * px).toFixed(2)} px)`);
      pieces.forEach((b, i) => {
        if (Math.abs(b[0] - p.laid.pieces[i]![0] - dx) * px > HAIR || b[1] !== p.laid.pieces[i]![1]) bad.push(`${p.file}: picture ${i + 1} moved ${(b[0] - p.laid.pieces[i]![0]).toFixed(2)} for the word's ${dx.toFixed(2)}, down ${(b[1] - p.laid.pieces[i]![1]).toFixed(2)}`);
      });
      return bad;
    });
    expect(groups.length).toBeGreaterThan(0);
    expect(wrong).toEqual([]);
  }, GROUPS_MS);

  it('THE LINES ARE THE FILE\'S: a group\'s word is drawn on the lines the breaker tells of it in the box the file gives it, none broken anew by the move', () => {
    const anew = plates.filter((p) => p.group && p.fileLines !== null && JSON.stringify(p.word.told ?? [p.word.text]) !== JSON.stringify(p.fileLines)).map((p) => `${p.file}: ${JSON.stringify(p.word.told)} for ${JSON.stringify(p.fileLines)}`);
    expect(plates.filter((p) => p.group && p.fileLines !== null).length).toBeGreaterThan(0);
    expect(anew).toEqual([]);
  }, GROUPS_MS);

  it('THE PICTURES OVER THE WORDS: a word on more lines than one under its pictures has the middle of its ink, from its first line\'s capitals\' top to its last line\'s baseline, within the mark of the middle of the room they leave on the lit flat face (the ruling (C))', () => {
    const under = plates.filter((p) => !p.group && p.lines.length > 1 && p.laid.align !== 'left' && p.laid.pieces.every((piece) => piece[1] + piece[3] <= p.laid.word[1] + HAIR));
    const off = under.map((p) => {
      const face = faceOf(p.plate)!;
      // The room the pictures leave: from the foot of the lowest picture the window draws (else the face's first row) to the face's foot.
      const top = Math.max(face.top, ...p.pieces.filter((_, i) => p.seen[i]).map((piece) => piece.rect.y + piece.rect.height));
      const rows = inkRows(p);
      return { file: p.file, by: (rows.top + rows.base) / HALF - (top + face.foot) / HALF, room: face.foot - top, ink: rows.base - rows.top };
    });
    console.log(`plate-groups: the pictures over the words, the ink's middle under the room's (px): ${off.map((o) => `${o.file} ${o.by.toFixed(2)} (the room ${o.room.toFixed(1)}, the ink ${o.ink.toFixed(1)})`).join('; ')}`);
    expect(off.length).toBeGreaterThan(0);
    expect(off.filter((o) => Math.abs(o.by) > MARK_PX).map((o) => `${o.file}: ${o.by.toFixed(1)} px`)).toEqual([]);
  }, GROUPS_MS);

  it('THE PICTURES OVER THE WORDS ARE LAID, NOT MET: the composer sets the middle of such a word\'s ink on the middle of the room its pictures leave on the PAINTED face (src/ui/part-edges.json `face`: the face the check reads a word under a picture on, tests/ui/words-middle.mjs), as it sets a group\'s on the middle of its face', () => {
    const under = plates.filter((p) => !p.group && p.lines.length > 1 && p.laid.align !== 'left' && p.laid.pieces.every((piece) => piece[1] + piece[3] <= p.laid.word[1] + HAIR));
    const off = under.map((p) => {
      // The painted face's first and last row: a plate in slices is drawn on its whole box at one scale (as `faceOf` reads the lit flat face).
      const laid = p.plate.kind === 'text' || p.plate.piece === undefined ? null : lay(COMMITTED, p.plate.piece, p.plate.rect);
      const edge = laid !== null && laid.kind === 'slices' ? EDGES[laid.part] : undefined;
      if (laid === null || laid.kind !== 'slices' || edge?.face === undefined) return { file: p.file, by: Number.NaN };
      const face = { top: p.plate.rect.y + edge.face[1] * laid.scale, foot: p.plate.rect.y + p.plate.rect.height - edge.face[3] * laid.scale };
      const top = Math.max(face.top, ...p.pieces.filter((_, i) => p.seen[i]).map((piece) => piece.rect.y + piece.rect.height));
      const rows = inkRows(p);
      return { file: p.file, by: (rows.top + rows.base) / HALF - (top + face.foot) / HALF };
    });
    expect(off.length).toBeGreaterThan(0);
    expect(off.filter((o) => !(Math.abs(o.by) <= HAIR)).map((o) => `${o.file}: ${o.by.toFixed(2)} px`)).toEqual([]);
  }, GROUPS_MS);

  it('RED CONTROL: a plate of the table whose word is not set left after its pictures (the pictures over the words) is left across as the file lays it', () => {
    const others = plates.filter((p) => !p.group);
    const moved = others.flatMap((p) => {
      const px = p.plate.rect.width / p.laid.plate[2];
      const wrong: string[] = [];
      p.pieces.forEach((piece, i) => {
        const [was, is] = [(p.laid.pieces[i]![0] - p.laid.plate[0]) * px, piece.rect.x - p.plate.rect.x];
        if (Math.abs(was - is) > HAIR) wrong.push(`${p.file}: picture ${i + 1} stood ${was.toFixed(2)} px from the plate's left, stands ${is.toFixed(2)}`);
      });
      const [was, is] = [(p.laid.word[0] + p.laid.word[2] / HALF - p.laid.plate[0]) * px, p.word.rect.x + p.word.rect.width / HALF - p.plate.rect.x];
      if (Math.abs(was - is) > HAIR) wrong.push(`${p.file}: the word's box had its middle ${was.toFixed(2)} px from the plate's left, has it ${is.toFixed(2)}`);
      return wrong;
    });
    console.log(`plate-groups: ${others.length} plates of the table that hold no group: ${others.map((p) => `${p.file} (${p.laid.align ?? 'no side'})`).join(', ')}`);
    expect(others.length).toBeGreaterThan(0);
    expect(moved).toEqual([]);
  }, GROUPS_MS);
});
