// THE PIECES OF A LEVEL-UP CARD, A MEASURE AND NO LOOK (the look sample's lines level_up.135, level_up.136 and
// level_up.137; the lead's order of Dec 10, 2026, 10:21 AM MT, sm30, and his word of 10:44 AM MT, sm31: "Go on
// with the sample lines").
//
// THE PICK (mine, rule 24, inside the keeping of the sample; no line of the plan): after the Pause's icons
// (tests/lands/look/pause-icons-are-the-kits.test.ts) these three are the next lines of
// work/reports/look-sample.md whose proof names no test, and they are one part, the card of a hand. The
// stand-in list (research/round7/compose/STAND-INS.md, the rows `level_up 135`, `level_up 136`, `level_up 137`)
// says of them: the mutation's picture on a foot line is "untrimmed art that shows as a speck"; the library
// "still writes" a STAND-IN note on card.frame.default; and on pill.dark, the counter of the hands still owed.
// The sample says all three are gone or built on the word and the stills of the screens and app builder, and
// of the counter: "READ, NOT SEEN" by him.
//
// WHAT IS MEASURED. Every carried layout of the hand is composed in its family's own window, the four judged
// ones, as the app composes it over a ride (the register's `cut`, `well` and `iconWidth`), with what the file
// itself holds (its own hands queued: the counter stands as the file lays it). Each place the card's frame,
// the counter's pill and the mount line's icon are laid is counted, and ITS SCALE, a px of its picture drawn as
// so many px of the window (the painter's own laying, src/ui/kit-register.ts `lay`: a piece whole, or a frame
// and a plate by their slices).
//
// WHAT IS HELD, each needing no eye:
//   1. NO PLACEHOLDER: the three are rows of the committed register whose pictures are carried, of the size the
//      rows say, and none is laid as a stand-in anywhere.
//   2. level_up.135: no carried file of the hand names the picture the line names; every foot line that
//      carries the mount's icon is composed with the kit's own, in every window.
//   3. level_up.136: every carried file of the hand lays the card's frame, and no element that lays it carries
//      a note of a stand-in.
//   4. level_up.137: every counter of the carried files stands on the pill, with no note of a stand-in, and is
//      composed with it in every window.
//      SINCE (row O3968, the sample mapper's own FIND 7; Dec 15, 2026): "with it" is held by the counter's OWN
//      WORDS. The items of a compose bear no element's name, so the walk looks for the words the composer says
//      of the counter and asks a pill under their middle. Before, a file's pills were only counted against its
//      counters (no fewer), and in the files that lay other pills another pill could make up for the counter's.
//   5. THE KIT'S RULE of a picture drawn soft (the lead's ruling of Dec 5, 2026, 5:03 AM MT, as
//      pipeline/art/ui_kit.trim.mjs carries it): the pill and the icon are drawn larger than cut nowhere.
//      THE CLAUSE THAT FAILED UNTIL KIT 178 (an expected fail, counted in tests/tools/skips.list.ts): "the frame
//      of a card of the hand is drawn larger than it is cut in no judged window". It is, on the iPad and on both
//      phones, in every card of every file of the hand. A measure and no look.
//      THE KIT'S BUILDER'S RULING (rule 24; the lead's kt88 of Dec 12, 2026, 4:04 AM MT: "THE BAR IS ONE AND A HALF
//      TIMES THE CUT. A kit picture drawn at the bar or over it in a judged window is a fault; under the bar it
//      stands as drawn"): THE FRAME STANDS AS DRAWN, as the land badges do (row O2051, KIT 176). So the clause is
//      now a plain test AT THE BAR, read by its one name (`OWED_LARGER_AT` of pipeline/art/ui_kit.trim.mjs): the
//      frame is drawn at the bar or over in no judged window. It turns red when the frame's ends are cut smaller,
//      or a carried file lays a card so that a window draws them at the bar. The first clause still prints every
//      scale: no figure of the measure is hidden. A working bar under the guard: no look is called finished by it.
// What is NOT held: the look (the register's status of each is printed and is the kit's and the lead's; no
// painted look is called finished before Brandon approves the sample, addendum 052), and whether a ride of
// level 1 meets a counter (it stands only with hands queued: not ridden here).
//
// No number of the game is typed: sizes, boxes and windows are read by name. No file of the kit's or of src is
// touched by this file.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { iconWidth } from '../../../src/ui/beside';
import { each } from '../../../src/ui/bind';
import { compose } from '../../../src/ui/compose';
import { OWED_LARGER_AT } from '../../../pipeline/art/ui_kit.trim.mjs';
import { COMMITTED, lay, REGISTER_FILE, wellOf, type KitRegister, type Piece } from '../../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { FAMILIES, layoutWindow, referenceInsets, referenceSize } from '../../../src/ui/window-rule';
import type { Family, Rect } from '../../../src/ui/window-rule';
import { nameOf, words } from '../../../src/ui/words';
import { layoutsOf, type Held } from '../../ui/fit/walk';

/** The time the walk of every carried file of the hand may take, in ms: each is composed once. A test's patience, not a number of the game. */
const WALK_MS = 240_000;
/** The slack of a sum of floats. A fineness of the test's own. */
const FINE = 1e-9;
/** The lines of the look sample this file measures. */
const LINES = 'level_up.135 to level_up.137';
/** The screen of the hand, by its folder. */
const HAND = 'level_up';
/** The three pieces by their names in the register. */
const FRAME = 'card.frame.default';
const PILL = 'pill.dark';
const MOUNT = 'icon.horseshoe.ink';
const PIECES = [FRAME, PILL, MOUNT];
/** The text key of the counter of the hands still owed (src/ui/binders/level_up.ts sets it by this name; game-plan/GAME-PLAN-text.md). */
const COUNTER = 'run.card.queue';
/** The picture the stand-in list names on a foot line (its row `level_up 135`: "untrimmed art that shows as a speck"). A name, as the line writes it. */
const MUTATION_ART = 'mutation_steel_war_barding';
/** How the composing tool marks a stand-in in a file's note (the stand-in list's own word of the two notes). */
const STAND_IN = 'STAND-IN';
/** A picture drawn px for px. */
const AS_CUT = 1;
/** The bar: a px of a picture drawn as this many px of a judged window, or more, is owed a larger cut (the lead's kt88; the kit's name for it). */
const BAR: number = OWED_LARGER_AT;
/** The register's own words of a row that this file prints and src does not type. */
interface Told { status?: string; from?: string }
const TOLD = (JSON.parse(readFileSync(new URL(`../../../${REGISTER_FILE}`, import.meta.url), 'utf8')) as { parts: Record<string, Told> }).parts;
/** Where the carried pictures lie beside the register. */
const PICTURES = REGISTER_FILE.slice(0, REGISTER_FILE.lastIndexOf('/', REGISTER_FILE.lastIndexOf('/') - 1) + 1);

/** One piece laid in one place. Lengths in px of the family's reference window. */
interface Place { family: Family; file: string; piece: string; row: string; how: 'beside' | 'box'; box: [number, number]; scale: number }
/** What a carried file itself says, before any composing. */
interface Said { family: Family; file: string; frames: number; counters: { part: string | undefined; note: string }[]; mounts: number; notes: { part: string; note: string }[]; art: boolean }
interface Walk { places: Place[]; said: Said[]; lost: string[] }
/** Row O3968: the counters whose own words stand over no laid pill, a line a counter, as the walk finds them. */
const BARE: string[] = [];
/** The middle of the box `b` lies in the box `a`. */
const holdsMiddle = (a: Rect, b: Rect): boolean => { const [x, y] = [b.x + b.width / 2, b.y + b.height / 2]; return x >= a.x && x <= a.x + a.width && y >= a.y && y <= a.y + a.height; };

/** The width and height a PNG says of itself (its first chunk). */
function sizeOfPng(path: URL): [number, number] {
  const bytes = readFileSync(path);
  const at = bytes.indexOf('IHDR', 0, 'latin1') + 'IHDR'.length;
  return [bytes.readUInt32BE(at), bytes.readUInt32BE(at + Uint32Array.BYTES_PER_ELEMENT)];
}

/** The note a carried element bears, as the composing tool wrote it; none is the empty word. */
const noteOf = (el: LayoutElement): string => { const note = (el as { note?: unknown }).note; return typeof note === 'string' ? note : ''; };

/** The scale a piece is drawn at in a box: the painter's own laying; null where a stand-in is laid. */
function scaleOf(register: KitRegister, piece: Piece, rect: Rect): { scale: number; row: string } | null {
  const drawn = lay(register, piece, rect);
  if (drawn.kind === 'slices') return { scale: drawn.scale, row: drawn.part };
  if (drawn.kind !== 'whole') return null;
  const row = register.parts[drawn.part];
  return row === undefined ? null : { scale: drawn.width / row.size[0], row: drawn.part };
}

function walk(): Walk {
  const register: KitRegister = COMMITTED;
  const out: Walk = { places: [], said: [], lost: [] };
  BARE.length = 0;
  const all: Held[] = layoutsOf(HAND);
  for (const held of all) {
    const family = held.file.shape as Family;
    const els = [...each(held.file.elements)];
    out.said.push({
      family, file: held.name,
      frames: els.filter((el) => el.part === FRAME).length,
      counters: els.filter((el) => el.text_key === COUNTER).map((el) => ({ part: el.part, note: noteOf(el) })),
      mounts: els.filter((el) => el.icon === MOUNT).length,
      notes: els.filter((el) => noteOf(el).includes(STAND_IN)).map((el) => ({ part: el.part ?? el.icon ?? 'no part', note: noteOf(el) })),
      art: JSON.stringify(held.file).includes(MUTATION_ART),
    });
    const ref = referenceSize(family);
    const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
    const items = compose(held.file as LayoutFile, layoutWindow(win), {
      overScene: true, words, nameOf, deviceScale: win.deviceScale,
      cut: (part: string): boolean => register.parts[part] !== undefined,
      well: (piece: Piece, rect: Rect): Rect => wellOf(register, piece, rect),
      iconWidth: (piece: Piece, h: number): number => iconWidth(register, piece, h),
    }).items;
    // Row O3968: the counter's words as the composer says them (src/ui/compose.ts: `options.words(el.text_key, el.vars)`), and the pill under them.
    for (const el of els.filter((el) => el.text_key === COUNTER)) {
      const said = words(COUNTER, el.vars);
      const word = items.find((item) => item.kind === 'text' && item.text === said);
      const under = word === undefined ? undefined : items.find((item) => item.kind !== 'text' && item.piece?.part === PILL && holdsMiddle(item.rect, word.rect));
      if (under === undefined) BARE.push(`${held.name}: the counter "${said}" ${word === undefined ? 'is not among the composed words' : 'stands over no laid pill'}`);
    }
    for (const item of items) {
      const beside = item.kind === 'text' ? item.icon : undefined;
      const piece = beside?.piece ?? (item.kind === 'text' ? undefined : item.piece);
      if (piece === undefined || !PIECES.includes(piece.part)) continue;
      const rect: Rect = beside === undefined ? item.rect : { x: 0, y: 0, width: iconWidth(register, piece, beside.h), height: beside.h };
      const drawn = scaleOf(register, piece, rect);
      if (drawn === null) { out.lost.push(`${held.name}: ${piece.part} is laid as a stand-in`); continue; }
      out.places.push({ family, file: held.name, piece: piece.part, row: drawn.row, how: beside === undefined ? 'box' : 'beside', box: [rect.width, rect.height], scale: drawn.scale });
    }
  }
  return out;
}

describe(`the look sample, ${LINES}: the frame of a card of the hand, the counter's pill and the mount line's icon in the four judged windows`, () => {
  /** The walk, made once by the first clause that asks it, inside that clause's own time limit. */
  let made: Walk | null = null;
  const walked = (): Walk => (made ??= walk());
  const fix = (n: number, places = 3): string => n.toFixed(places);
  const span = (ns: number[], places = 3): string => { const [lo, hi] = [Math.min(...ns), Math.max(...ns)]; return fix(lo, places) === fix(hi, places) ? fix(lo, places) : `${fix(lo, places)} to ${fix(hi, places)}`; };
  const laidIn = (read: Walk, file: string, piece: string): number => read.places.filter((p) => p.file === file && p.piece === piece).length;

  it('prints, by window and piece: the places, the boxes and the scale against the cut; and the notes of a stand-in the files of the hand still bear', () => {
    const read = walked();
    const lines: string[] = PIECES.map((piece) => `${piece}: cut ${COMMITTED.parts[piece]?.size.join(' x ') ?? 'NOT IN THE REGISTER'} px, a ${COMMITTED.parts[piece]?.kind ?? 'nothing'}, the register's status "${TOLD[piece]?.status ?? 'none'}", from ${TOLD[piece]?.from ?? 'no file named'}`);
    for (const family of FAMILIES) {
      const files = read.said.filter((s) => s.family === family);
      lines.push(`${family} (${referenceSize(family).pxPerPt} px per pt), ${files.length} files: ${files.reduce((n, s) => n + s.frames, 0)} frames, ${files.reduce((n, s) => n + s.counters.length, 0)} counters and ${files.reduce((n, s) => n + s.mounts, 0)} mount icons said by the files`);
      for (const piece of PIECES) {
        const ps = read.places.filter((p) => p.family === family && p.piece === piece);
        if (ps.length === 0) { lines.push(`    ${piece}: laid nowhere`); continue; }
        const rows = [...new Set(ps.map((p) => p.row))].sort();
        lines.push(`    ${piece}: ${ps.length} places in ${new Set(ps.map((p) => p.file)).size} files (${[...new Set(ps.map((p) => p.how))].sort().join(' and ')}${rows.length === 1 && rows[0] === piece ? '' : `; rows ${rows.join(', ')}`}), ${span(ps.map((p) => p.box[0]), 1)} x ${span(ps.map((p) => p.box[1]), 1)} px, scale ${span(ps.map((p) => p.scale))}`);
      }
    }
    const notes = new Map<string, number>();
    for (const s of read.said) for (const n of s.notes) { const key = `${n.part}: "${n.note}"`; notes.set(key, (notes.get(key) ?? 0) + 1); }
    lines.push(notes.size === 0 ? `no element of a file of the hand bears a note of a stand-in` : `the notes of a stand-in the files of the hand bear, on other pieces than these three unless said below:\n${[...notes].sort().map(([key, n]) => `    ${n} times, ${key}`).join('\n')}`);
    console.log(`THE LOOK SAMPLE, ${LINES}, MEASURED:\n${lines.join('\n')}`);
    expect(read.lost).toEqual([]);
    expect(read.places.length).toBeGreaterThan(0);
    expect(new Set(read.said.map((s) => s.family)).size, 'every judged window holds files of the hand').toBe(FAMILIES.length);
  }, WALK_MS);

  it('no placeholder: each of the three pieces is a row of the committed register whose picture is carried at the size the row says', () => {
    for (const piece of PIECES) {
      const row = COMMITTED.parts[piece];
      expect(row, `${piece} is a row of the register`).toBeDefined();
      expect(sizeOfPng(new URL(`../../../${PICTURES}${row!.file}`, import.meta.url)), `${piece}: the carried picture ${row!.file}`).toEqual(row!.size);
    }
  }, WALK_MS);

  it('level_up.135: no file of the hand names the picture the line names, and every foot line that carries the mount\'s icon is composed with the kit\'s own, in every window', () => {
    const read = walked();
    expect(read.said.filter((s) => s.art).map((s) => s.file)).toEqual([]);
    const faults: string[] = [];
    for (const family of FAMILIES) {
      const files = read.said.filter((s) => s.family === family && s.mounts > 0);
      expect(files.length, `${family}: files with a mount line`).toBeGreaterThan(0);
      for (const s of files) if (laidIn(read, s.file, MOUNT) !== s.mounts) faults.push(`${s.file}: ${s.mounts} said, ${laidIn(read, s.file, MOUNT)} laid`);
    }
    expect(faults).toEqual([]);
  }, WALK_MS);

  it('level_up.136: every file of the hand lays the card\'s frame, and no element that lays it bears a note of a stand-in', () => {
    const read = walked();
    expect(read.said.filter((s) => s.frames === 0 || laidIn(read, s.file, FRAME) === 0).map((s) => s.file)).toEqual([]);
    expect(read.said.flatMap((s) => s.notes.filter((n) => n.part === FRAME).map((n) => `${s.file}: ${n.note}`))).toEqual([]);
  }, WALK_MS);

  it('level_up.137: every counter of the files of the hand stands on the pill with no note of a stand-in, and is composed with it in every window', () => {
    const read = walked();
    const faults: string[] = [];
    for (const family of FAMILIES) {
      const files = read.said.filter((s) => s.family === family && s.counters.length > 0);
      expect(files.length, `${family}: files with a counter`).toBeGreaterThan(0);
      for (const s of files) {
        for (const c of s.counters) {
          if (c.part !== PILL) faults.push(`${s.file}: the counter stands on ${c.part ?? 'no part'}`);
          if (c.note.includes(STAND_IN)) faults.push(`${s.file}: the counter's note: ${c.note}`);
        }
        if (laidIn(read, s.file, PILL) < s.counters.length) faults.push(`${s.file}: ${s.counters.length} counters said, ${laidIn(read, s.file, PILL)} pills laid`);
      }
    }
    expect(faults).toEqual([]);
    // THE ASK (row O3968): the pill is laid under the counter's own words, in every file; no other pill makes up for it.
    expect(BARE).toEqual([]);
  }, WALK_MS);

  /** The places of a piece drawn over a scale (larger than it is cut, where none is named), a line a window. */
  const drawnSoft = (read: Walk, pieces: string[], over_ = AS_CUT + FINE, said = 'larger than cut'): string[] => {
    const faults: string[] = [];
    for (const family of FAMILIES) {
      for (const piece of pieces) {
        const over = read.places.filter((p) => p.family === family && p.piece === piece && p.scale > over_);
        if (over.length === 0) continue;
        const most = over.reduce((a, p) => (p.scale > a.scale ? p : a));
        faults.push(`${family}: ${piece} drawn ${said} in ${over.length} places, at most ${fix(most.scale)} (${most.file}, box ${fix(most.box[0], 1)} x ${fix(most.box[1], 1)} px)`);
      }
    }
    return faults;
  };

  it('the kit\'s rule of a picture drawn soft: neither the counter\'s pill nor the mount line\'s icon is drawn larger than it is cut in a judged window', () => {
    expect(drawnSoft(walked(), [PILL, MOUNT])).toEqual([]);
  }, WALK_MS);

  // UNTIL KIT 178 AN EXPECTED FAIL at "larger than it is cut" (the form the lead ordered of the land badges, Dec 10,
  // 2026, 10:13 AM MT, sm29; "its owner takes the mark and the row of tests/tools/skips.list.ts out"). MEASURED: the
  // frame's corners are laid by the band (src/ui/kit-register.ts `lay`: the slice in pt times the px of a unit, over
  // the slice in px of the carried picture), and on the iPad and both phones that is more than 1: the carried picture,
  // shipped with a short run and its ends as cut (pipeline/art/ui_kit.trim.mjs `SHORT`), is drawn larger than it is
  // cut, and under the bar in every window. The kit's builder ruled that the frame stands under the lead's bar (the
  // head of this file, 5): the clause is a plain test at the bar, and its row is out of the list.
  it('level_up.136: the frame of a card of the hand is drawn at the bar or over in no judged window (the lead\'s bar of a picture owed a larger cut, by the kit\'s name; O1401 ruled by the kit\'s builder: under it the frame stands as drawn)', () => {
    expect(BAR).toBeGreaterThan(AS_CUT);
    expect(walked().places.filter((p) => p.piece === FRAME).length).toBeGreaterThan(0);
    expect(drawnSoft(walked(), [FRAME], BAR - FINE, 'at the bar or over')).toEqual([]);
  }, WALK_MS);

  it('the measure the clause above stands on: the frame is laid in every window, and its scale is one figure a window', () => {
    const read = walked();
    for (const family of FAMILIES) {
      const mine = read.places.filter((p) => p.family === family && p.piece === FRAME);
      expect(mine.length, `${family}: places of the frame`).toBeGreaterThan(0);
      expect([...new Set(mine.map((p) => fix(p.scale)))], `${family}: the frame's scale`).toEqual([fix(mine[0]!.scale)]);
    }
  }, WALK_MS);
});
