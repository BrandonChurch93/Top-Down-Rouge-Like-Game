// THE LINE UNDER A SEATED WORD STANDS UNDER IT (OWED O2902; the keeper's row: "on the sideways phone at a larger
// Text size the words of the Main Menu's button of the land and its level stand off to the left, in two looks of
// the page measure"; its finder, the data's builder, STATED: `main_menu/early_locked` 6 px left on button.gold,
// `main_menu/saved` 7.5 px left on button.second2, at Text 150). The page's own red is a command of the built page
// (floor reader 6's tests/ui/main-menu-land-line-page-check.mjs, on a head that is not main); this file holds the
// thing by the painter's own figures on the carried files, as a test of `npm test`.
//
// THE RULING IT HOLDS (the lead's pr296 of Dec 13, 2026, 5:44 AM MT, on his order of Dec 8, 2026, 12:16 AM MT: "the
// ink's middle of a pushed word, and of the line under it, on the middle of the room between rule plus gap and the
// end of the plate's face"): "a line under its word MAY END PAST ITS OWN BOX, on these bounds: (1) never past the
// room of the order: the inner rim of the plate's face, or where the face is clear of what is painted in the rows
// of the lines ..., the lesser of the two; no ink on a rivet, a stud or another piece of the button; (2) nothing
// drawn smaller than today, and the line never larger than the size its layout names for it at that Text size ...;
// (3) a line that does not fit that room at its size stays where it is today and is named in the test as a gap: no
// cure by size; (4) the measure in your test: the ink's middle of the line on the ink's middle of its word within
// 1 px, at Text 100, 125 and 150 in the four windows, over every seated plate with a line under its word and not
// the main menu alone ..., with the count of lines that move".
// WHAT IS WALKED: every carried file of the screens whose notes name the seat's plates (found by the note, none
// typed), every window and Text size they are carried in; on each seated button every line with no picture, set
// in the middle, that the layout lays on the middle of its word.
// NAMED, NOT JUDGED (each printed with its figure and its count of files, none silent):
//   (i) a line that neither its own room nor the room of the order holds at its size: laid as before (the
//       ruling's (3)), and held to that: from the rule's gap to its own box's end;
//   (ii) a line and a word the rule pushes NEITHER of: the seat moves neither, each stands where the layout's own
//       room lays it by its letters, on a whole pixel (tests/ui/seat.test.ts, "a word that stands clear of the
//       rule stays where its own room lays it, whatever end and lean it is told"; "a line whose word was not moved
//       is laid as a word is"). Held to that; where the two inks' middles then stand more than a px apart it is
//       the layout's two roundings and the two words' leans, not the seat's rule, and is named with its figure.
//       THE LEAD'S WORD ON THEM (pr300 of Dec 13, 2026, 6:26 AM MT): "its 1 px binds every pair where a word or a
//       line is pushed and all that the cure moves; an unpushed pair is measured, printed and counted, and not
//       failed by it"; "(1) the test names the unpushed pairs by a clause of their own (each stands where its own
//       room lays it) and prints for each its figure, with the count; (2) the count and the largest figure are
//       held as measured today (15 files; 1.02 px, to the places you print): a sixteenth file or a larger figure
//       fails until it is read and sorted". The second clause of this file is that one.
// NOT HELD HERE: the ink as a browser draws it (the page check's), up and down, a line the layout lays aside of
// its word.
// The words' widths are those of the plan's own typefaces (tests/ui/fit/measure.ts): Node has no canvas. The
// painter is given its words as tests/ui/seat-moments.test.ts gives them, and the room, the face's end and what is
// painted on the face are read as that file reads them. No number of the game is typed here.
import './fit/limit-files';
import { beforeAll, describe, expect, it } from 'vitest';
import { compose, type Composed, type Item } from '../../src/ui/compose';
import { COMMITTED, lay, wellOf, type KitRegister, type Piece } from '../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import type { Kit } from '../../src/ui/paint';
import { HAIR_PX, seatIn, seatOf, type SeatOf } from '../../src/ui/seat';
import { capsOf, faceEnds, paintedClear, wordInk } from '../../src/ui/strip-words';
import { layoutWindow, referenceInsets, referenceSize } from '../../src/ui/window-rule';
import type { Family, Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { lineWidth } from './fit/measure';
import { everyElement, layoutsOf, screenFolders, type Held } from './fit/walk';

/** The time the walk of every file of the notes' screens may take, in ms: each is composed and painted once. A test's patience, not a number of the game. */
const WALK_MS = 240_000;
/** What a drawn place may differ by from its sum, in px: a word is laid on whole pixels. */
const WHOLE_PX = 1;
const FINE = 1e-6;
/** How many of the faults found a red test shows, of all it found. */
const SHOWN = 12;
/** The places an unpushed pair's figure is printed with and held to. */
const PLACES = 2;
/**
 * THE UNPUSHED PAIRS MORE THAN A PX APART, AS MEASURED on Dec 13, 2026 (the lead's pr300, bound (2)): the files that
 * hold one, and how far the farthest stands, to the places printed. Held so that a sixteenth file or a larger
 * figure is read and sorted before it stands. A measure of this test, by the lead's order; not a number of the game.
 */
const UNPUSHED_APART = { files: 15, px: 1.02 };

/** The note of a plate whose icon has no seat, and the plate it names (as tests/ui/seat-moments.test.ts reads it). */
const NOTE = /STAND-IN on `([^`]+)`: the icon `([^`]+)` has no seat at the plate's left end with a rule after it/;
const textOf = (el: LayoutElement): string | null => (el.text !== undefined ? el.text : el.text_key !== undefined ? words(el.text_key, el.vars) : el.name_id !== undefined ? nameOf(el.name_id) : null);
/** The buttons of a file the note stands on: the plate, the icon and the word. */
function notedOf(held: Held): { plate: string; icon: string; text: string }[] {
  const out: { plate: string; icon: string; text: string }[] = [];
  for (const { el } of everyElement(held.file)) {
    const said = NOTE.exec((el as unknown as { note?: string }).note ?? '');
    if (said === null) continue;
    const bearer = el.icon !== undefined ? el : (el.children ?? []).find((child) => child.icon !== undefined);
    out.push({ plate: said[1]!, icon: said[2]!, text: (bearer !== undefined ? textOf(bearer) : null) ?? '' });
  }
  return out;
}
const all: Held[] = screenFolders().flatMap((folder) => layoutsOf(folder));
/** The screens the note stands on, and every carried file of theirs: a file with no button of the seat's is walked too. */
const screens: string[] = [...new Set(all.filter((held) => notedOf(held).length > 0).map((held) => held.screen))].sort();
const walked: Held[] = all.filter((held) => screens.includes(held.screen));

const right = (r: Rect): number => r.x + r.width;
const mid = (r: Rect): { x: number; y: number } => ({ x: r.x + r.width / 2, y: r.y + r.height / 2 });
const meets = (a: Rect, b: Rect): boolean => a.x < right(b) - FINE && b.x < right(a) - FINE && a.y < b.y + b.height - FINE && b.y < a.y + a.height - FINE;
const holds = (outer: Rect, inner: Rect): boolean => { const m = mid(inner); return m.x >= outer.x && m.x <= right(outer) && m.y >= outer.y && m.y <= outer.y + outer.height; };

describe('the line under a seated word (OWED O2902; the lead\'s pr296)', () => {
  type Pixi = typeof import('pixi.js');
  type Paint = typeof import('../../src/ui/paint');
  let pixi: Pixi;
  let paint: Paint;
  let Painter: Paint['ScreenPainter'];
  /** The style of each word of the file being painted, by the word: the composer's item does not carry it. */
  let styleOf = new Map<string, string>();
  /** How much each word was made smaller to fit its room, by the word: 1 where it fits. The last laying of a word is the one drawn. */
  let fits = new Map<string, number>();

  beforeAll(async () => {
    // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none.
    if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
    pixi = await import('pixi.js');
    paint = await import('../../src/ui/paint');
    // A filter asks the canvas how fine its sums are when the first one is made; node has no canvas, and none is asked for more.
    pixi.DOMAdapter.set({ ...pixi.DOMAdapter.get(), createCanvas: () => ({ getContext: () => null }) as unknown as ReturnType<ReturnType<typeof pixi.DOMAdapter.get>['createCanvas']> });
    Painter = class extends paint.ScreenPainter {
      // The word unmeasured, told the width of the plan's typeface and fitted in its room as the painter fits it.
      protected override word(item: Item & { kind: 'text' }) {
        const style = styleOf.get(item.text);
        const natural = style !== undefined ? Math.max(...item.text.split('\n').map((line) => lineWidth(line, style, item.sizePx))) : 0;
        const fit = item.lines > 1 ? 1 : Math.min(1, item.rect.width > 0 && natural > 0 ? item.rect.width / natural : 1);
        fits.set(item.text, fit);
        const made = new pixi.Text({ text: item.text });
        made.label = `word:${item.text}`;
        const width = item.lines > 1 ? Math.min(natural, item.rect.width) : natural * fit;
        const height = item.sizePx * Math.max(item.lineHeight, 1) * fit;
        Object.defineProperties(made, { width: { value: width }, height: { value: height } });
        made.scale.set(fit);
        made.position.set(item.rect.x + (item.rect.width - width) / 2, item.rect.y + (item.rect.height - height) / 2);
        return made;
      }
    };
  }, WALK_MS);

  const kitOf = (register: KitRegister): Kit => ({ register, texture: () => pixi.Texture.WHITE, face: () => paint.STAND_IN_FACE, stamp: () => 1, ready: Promise.resolve(), faults: () => [] });
  type Node = { label: string; x: number; y: number; width: number; height: number; children?: Node[] };
  const isA = (node: Node, kind: unknown): boolean => (node as { constructor: unknown }).constructor === kind;
  /** Every drawn thing of a painter in its order, the things inside a holder after it. */
  const drawnOf = (node: Node, into: Node[] = []): Node[] => {
    for (const kid of node.children ?? []) {
      into.push(kid);
      if (!isA(kid, pixi.Sprite) && !isA(kid, pixi.Text) && !isA(kid, pixi.Graphics)) drawnOf(kid, into);
    }
    return into;
  };
  /** One carried file as the app composes it in its family's own window, with the register's wells and cuts. */
  function composed(held: Held, register: KitRegister): Composed {
    const family = held.file.shape as Family;
    const ref = referenceSize(family);
    const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
    styleOf = new Map();
    for (const { el } of everyElement(held.file)) {
      const text = textOf(el);
      if (text !== null && el.style !== undefined) styleOf.set(text, el.style);
    }
    return compose(held.file as LayoutFile, layoutWindow(win), {
      overScene: false, words, nameOf, deviceScale: win.deviceScale,
      cut: (part: string): boolean => register.parts[part] !== undefined,
      well: (piece: Piece, rect: Rect): Rect => wellOf(register, piece, rect),
    });
  }
  /** The plate of a word: the last thing drawn before it that holds its middle, where that is a plate of the seat's (the painter's own rule, read here from the items). */
  const plateOf = (items: readonly Item[], at: number, of: SeatOf): Exclude<Item, { kind: 'text' }> | null => {
    for (let i = at - 1; i >= 0; i -= 1) {
      const one = items[i]!;
      if (one.kind !== 'text' && holds(one.rect, items[at]!.rect)) return one.piece !== undefined && of.seat.on.includes(one.piece.part) ? one : null;
    }
    return null;
  };
  /** How far the middle of a word's ink stands right of the middle of its letters as drawn; nothing where the face's ink is not told. */
  const leanOf = (text: string, size: number, weight: number): number => { const ink = wordInk(text, size, weight); return ink === null ? 0 : (ink.left - ink.right) / 2; };

  /** What the walk found: made once, read by both clauses. */
  type Found = { shapes: number; lines: number; judged: number; listed: string[]; unpushed: number; apartFiles: number; apartMost: number };
  let found: Found | null = null;
  const walkAll = (): Found => {
    if (found !== null) return found;
    const of = seatOf(COMMITTED);
    // The kit's own seat: where the register holds none, no word is seated and there is nothing to hold.
    expect(of, 'the committed register holds a seat').not.toBeNull();
    const faults = new Map<string, number>();
    const gaps = new Map<string, number>();
    const moved = new Map<string, number>();
    const free = new Map<string, number>();
    /** Every pair the rule pushes neither of, by its figure; and the files that hold one more than a px apart. */
    const unpushedAt = new Map<string, number>();
    const apart = new Set<string>();
    const fault = (what: string): void => { faults.set(what, (faults.get(what) ?? 0) + 1); };
    const count = { files: 0, buttons: 0, pushed: 0, lines: 0, judged: 0, gaps: 0, moved: 0, most: 0, past: 0, free: 0, freeMost: 0, unpushed: 0 };
    /** The files walked, the buttons seated and the lines under their words, by window and Text scale. */
    const by = new Map<string, { files: number; buttons: number; lines: number; moved: number; gaps: number }>();
    for (const held of walked) {
      const name = `${held.screen}/${held.name}`;
      const made = composed(held, COMMITTED);
      const items = made.items;
      fits = new Map();
      const painter = new Painter(kitOf(COMMITTED));
      painter.show(made, null, null);
      const drawn = drawnOf(painter.root as unknown as Node);
      const fitOf = fits;
      const where = `${held.file.shape} at the Text scale ${held.file.text_scale}`;
      const tally = by.get(where) ?? { files: 0, buttons: 0, lines: 0, moved: 0, gaps: 0 };
      by.set(where, tally);
      tally.files += 1;
      count.files += 1;
      for (const one of notedOf(held)) {
        const at = items.findIndex((item, i) => item.kind === 'text' && item.text === one.text && item.icon?.piece.part === one.icon && plateOf(items, i, of!)?.piece?.part === one.plate);
        // A button a scrolling list holds under its foot at rest is not laid at all: tests/ui/seat-moments.test.ts counts those.
        if (at < 0) continue;
        const item = items[at] as Item & { kind: 'text' };
        const plate = plateOf(items, at, of!)!;
        const on = plate.rect;
        const laid = seatIn(on, of!, HAIR_PX);
        const word = drawn.find((node) => node.label === `word:${item.text}` && holds(on, node));
        expect(word, `${name}: the word "${item.text}" is drawn on its plate`).toBeDefined();
        count.buttons += 1;
        tally.buttons += 1;
        // Pushed by the rule: its own room, as the layout lays it, would start it before the rule's gap.
        if (item.align === 'center' && item.rect.x + (item.rect.width - word!.width) / 2 < laid.from - FINE) count.pushed += 1;
        const wordFit = fitOf.get(item.text) ?? 1;
        /** The rule pushes it not, and it stands where its own room lays it by its letters, on a whole pixel. */
        const asLaid = (one: Item & { kind: 'text' }, node: { x: number; width: number }): boolean => { const by = one.rect.x + (one.rect.width - node.width) / 2; return one.align === 'center' && by >= laid.from - FINE && Math.abs(node.x - by) <= WHOLE_PX / 2 + FINE; };
        const wordMid = word!.x + word!.width / 2 + leanOf(item.text, item.sizePx * wordFit, item.weight);
        // The end of the plate's face, and how far it is clear of what is painted ON it (a rivet, a stud) in every row from `top` to `foot`, as tests/ui/seat-moments.test.ts reads them.
        const laidPlate = plate.piece !== undefined ? lay(COMMITTED, plate.piece, on) : null;
        const faceEnd = laidPlate !== null ? faceEnds(laidPlate, on)?.right ?? null : null;
        const studIn = (top: number, foot: number): number => {
          const clear = laidPlate !== null ? paintedClear(laidPlate, on, { kind: 'plate', left: 0, right: 0 }) : null;
          if (clear === null || clear.kind !== 'plate' || clear.faceAt === undefined) return Number.POSITIVE_INFINITY;
          const whole = 'cut' in laidPlate! ? paintedClear({ ...laidPlate!, cut: { left: Number.POSITIVE_INFINITY, right: Number.POSITIVE_INFINITY } }, on, { kind: 'plate', left: 0, right: 0 }) : null;
          const shapeAt = whole !== null && whole.kind === 'plate' && whole.faceAt !== undefined ? whole.faceAt : clear.faceAt;
          const first = Math.floor(on.y);
          const ends: number[] = [];
          const shape: number[] = [];
          for (let row = first; row < on.y + on.height; row += 1) { ends.push(right(on) - clear.faceAt(row - on.y, row + 1 - on.y).right); shape.push(right(on) - shapeAt(row - on.y, row + 1 - on.y).right); }
          let stud = Number.POSITIVE_INFINITY;
          for (let row = Math.max(first, Math.floor(top)); row < foot && row - first < shape.length; row += 1) {
            const here = row - first;
            if (Math.min(Math.max(...shape.slice(0, here + 1)), Math.max(...shape.slice(here))) - shape[here]! > laid.rule.width) stud = Math.min(stud, ends[here]!);
          }
          return stud;
        };
        /** The rows the body of a drawn word's capitals stands in, about the middle of its box. */
        const capRows = (node: { y: number; height: number }, size: number, weight: number): [number, number] => { const caps = capsOf(size, weight) ?? node.height; const middle = node.y + node.height / 2; return [middle - caps / 2, middle + caps / 2]; };
        items.forEach((other, i) => {
          if (other === item || other.kind !== 'text' || other.icon !== undefined || other.align !== 'center' || other.lines !== 1 || plateOf(items, i, of!) !== plate) return;
          // The layout lays the line on its word's middle.
          if (Math.abs(mid(other.rect).x - mid(item.rect).x) >= WHOLE_PX) return;
          const line = drawn.find((node) => node.label === `word:${other.text}` && holds(on, node));
          expect(line, `${name}: the line "${other.text}" is drawn on its plate`).toBeDefined();
          count.lines += 1;
          tally.lines += 1;
          const fit = fitOf.get(other.text) ?? 1;
          const style = styleOf.get(other.text);
          const natural = style !== undefined ? lineWidth(other.text, style, other.sizePx) : line!.width;
          const own = right(other.rect);
          // THE ROOM OF THE ORDER: from the rule's gap to the inner rim of the plate's face, or to where the face is clear of what is painted on it in the rows of the plate's lines, the lesser.
          const stud = Math.min(studIn(...capRows(word!, item.sizePx * wordFit, item.weight)), studIn(...capRows(line!, other.sizePx * fit, other.weight)));
          const room = faceEnd === null ? own : Math.min(faceEnd, stud);
          const under = line!.x + line!.width / 2 + leanOf(other.text, other.sizePx * fit, other.weight) - wordMid;
          const said = `${where}, "${other.text}" under "${item.text}" on ${plate.piece?.part ?? ''}`;
          const figures = `it starts at ${line!.x.toFixed(1)} and is ${line!.width.toFixed(1)} px wide, ${natural.toFixed(1)} at its size; the rule's gap at ${laid.from.toFixed(1)}, its own box ends at ${own.toFixed(1)}, the room of the order at ${room.toFixed(1)}; its word's ink has its middle at ${wordMid.toFixed(1)}`;
          // (2) never larger than the size its layout names.
          if (fit > 1 + FINE) fault(`${said}: drawn larger than its size (${(fit * 100).toFixed(1)} percent)`);
          // (3) A LINE NEITHER ROOM HOLDS AT ITS SIZE: laid as before (it fills its own room after the rule, from the gap to its box's end), named, and not judged by its middle. No cure by size.
          if (natural > Math.max(own, room) - laid.from + FINE) {
            count.gaps += 1;
            tally.gaps += 1;
            const what = `${said}: ${Math.abs(under).toFixed(1)} px ${under < 0 ? 'LEFT' : 'RIGHT'} of its word's middle; ${natural.toFixed(1)} px wide at its size, the room of the order ${(room - laid.from).toFixed(1)} px and its own ${(own - laid.from).toFixed(1)} px; made ${(fit * 100).toFixed(1)} percent of its size by its own room`;
            gaps.set(what, (gaps.get(what) ?? 0) + 1);
            if (Math.abs(line!.x - laid.from) > WHOLE_PX || Math.abs(line!.x + line!.width - own) > WHOLE_PX) fault(`${said}: a line neither room holds at its size is not laid as before, from the rule's gap to its own box's end (${figures})`);
            return;
          }
          // AN UNPUSHED PAIR (the lead's pr300): measured, printed and counted; the px of (4) is not asked of it.
          const unpushed = asLaid(item, word!) && asLaid(other, line!);
          if (unpushed) {
            count.unpushed += 1;
            const what = `${said}: ${Math.abs(under).toFixed(PLACES)} px ${under < 0 ? 'LEFT' : 'RIGHT'} of its word's middle`;
            unpushedAt.set(what, (unpushedAt.get(what) ?? 0) + 1);
          }
          count.judged += 1;
          // (2) and (3): a line the room holds at its size is drawn at its size.
          if (fit < 1 - FINE) fault(`${said}: made ${(fit * 100).toFixed(1)} percent of its size though the room of the order holds it at its size; ${Math.abs(under).toFixed(1)} px too far ${under < 0 ? 'LEFT' : 'RIGHT'} (${figures})`);
          // (4) the ink's middle of the line on the ink's middle of its word, within a px.
          else if (Math.abs(under) > WHOLE_PX) {
            // (ii) THE RULE PUSHES NEITHER: the seat moves neither, and each stands where the layout's own room lays it. Named with its figure, not judged.
            if (unpushed) {
              count.free += 1;
              apart.add(name);
              count.freeMost = Math.max(count.freeMost, Math.abs(under));
              const what = `${said}: ${Math.abs(under).toFixed(PLACES)} px ${under < 0 ? 'LEFT' : 'RIGHT'} of its word's middle; the rule's gap at ${laid.from.toFixed(1)}, the word starts at ${word!.x.toFixed(1)} and the line at ${line!.x.toFixed(1)}, each where its own room lays it by its letters`;
              free.set(what, (free.get(what) ?? 0) + 1);
            } else fault(`${said}: ${Math.abs(under).toFixed(1)} px too far ${under < 0 ? 'LEFT' : 'RIGHT'} (${figures})`);
          } else count.most = Math.max(count.most, fit < 1 - FINE ? 0 : Math.abs(under));
          // THE LINES THAT MOVE: those their own room after the rule does not hold at their size (it made them smaller, and they filled it).
          if (natural > own - laid.from + FINE && fit >= 1 - FINE) {
            count.moved += 1;
            tally.moved += 1;
            const past = line!.x + line!.width - own;
            count.past = Math.max(count.past, past);
            const what = `${said}: at its size (it was made ${(((own - laid.from) / natural) * 100).toFixed(1)} percent), ${Math.abs(under).toFixed(2)} px from its word's middle, it ends ${past.toFixed(1)} px past its own box and ${(room - line!.x - line!.width).toFixed(1)} px before the end of the room of the order`;
            moved.set(what, (moved.get(what) ?? 0) + 1);
          }
          // (1) never past the room of the order, where it ends past its own box; and on no other piece of the button.
          if (line!.x + line!.width > own + WHOLE_PX && line!.x + line!.width > room + WHOLE_PX) fault(`${said}: it ends past its own box and past the room of the order (${figures})`);
          if (line!.x < laid.from - WHOLE_PX) fault(`${said}: it starts before the rule's gap (${figures})`);
          const box: Rect = { x: line!.x, y: line!.y, width: line!.width, height: line!.height };
          items.forEach((piece, j) => {
            if (piece.kind === 'text' || piece === plate || j <= items.indexOf(plate) || !holds(on, piece.rect) || !meets(piece.rect, box)) return;
            // A piece that lies in the line's own box as the layout lays it is the layout's own; one the line meets only past its own box is met by the move.
            if (!meets(piece.rect, { ...box, width: Math.max(0, Math.min(right(box), own) - box.x) })) fault(`${said}: past its own box it stands on ${piece.piece?.part ?? piece.kind}, a piece of its button (${figures})`);
          });
        });
      }
      painter.destroy();
    }
    const listed = [...faults].sort().map(([what, files]) => `${what}: ${files} files`);
    console.log(`the line under its word: ${count.files} files of ${screens.join(', ')}; ${count.buttons} buttons seated, ${count.pushed} of their words pushed by the rule, ${count.lines} lines under their words; ${count.judged} judged, the furthest of those drawn at their size ${count.most.toFixed(2)} px from its word's middle; ${count.moved} lines stand at their size in the room of the order that their own room made smaller (the furthest ends ${count.past.toFixed(1)} px past its own box); ${count.gaps} lines neither room holds at their size, laid as before; ${count.unpushed} lines the rule pushes neither them nor their words; ${count.free} of them over a px from their word's middle, each where its own room lays it, in ${apart.size} files (the furthest ${count.freeMost.toFixed(PLACES)} px); ${listed.length} kinds of fault in ${[...faults.values()].reduce((sum, n) => sum + n, 0)} files`);
    for (const [where, n] of [...by].sort()) console.log(`the line under its word: WALKED ${where}: ${n.files} files, ${n.buttons} buttons seated, ${n.lines} lines under their words, ${n.moved} that move, ${n.gaps} laid as before`);
    for (const [what, n] of [...moved].sort()) console.log(`the line under its word: MOVES ${what}: ${n} files`);
    for (const [what, n] of [...gaps].sort()) console.log(`the line under its word: GAP, LAID AS BEFORE ${what}: ${n} files`);
    for (const [what, n] of [...free].sort()) console.log(`the line under its word: GAP, THE RULE PUSHES NEITHER ${what}: ${n} files`);
    for (const [what, n] of [...unpushedAt].sort()) console.log(`the line under its word: UNPUSHED ${what}: ${n} files`);
    for (const line of listed) console.log(`the line under its word: FAULT ${line}`);
    found = { shapes: new Set(walked.map((held) => held.file.shape)).size, lines: count.lines, judged: count.judged, listed, unpushed: count.unpushed, apartFiles: apart.size, apartMost: Number(count.freeMost.toFixed(PLACES)) };
    return found;
  };

  it('stands with the middle of its ink within a px of the middle of its word\'s ink on every seated button of the carried files where the rule pushes the word or the line, drawn at its size; it ends past its own box only in the room of the order, on no rivet and no other piece of the button; a line that room does not hold at its size is laid as before, and named', () => {
    const got = walkAll();
    expect(got.shapes).toBeGreaterThan(0);
    expect(got.lines).toBeGreaterThan(0);
    expect(got.judged).toBeGreaterThan(0);
    expect({ kinds: got.listed.length, first: got.listed.slice(0, SHOWN) }).toEqual({ kinds: 0, first: [] });
  }, WALK_MS);

  it('where the rule pushes neither the word nor the line, each stands where its own room lays it: the pair is measured, printed and counted, and the px of the pushed is not asked of it; the files that hold such a pair more than a px apart, and the farthest of them, are no more than measured on Dec 13, 2026', () => {
    const got = walkAll();
    expect(got.unpushed).toBeGreaterThan(0);
    expect(got.apartFiles, 'the files that hold an unpushed pair more than a px apart: one more is read and sorted before it stands').toBeLessThanOrEqual(UNPUSHED_APART.files);
    expect(got.apartMost, 'how far the farthest unpushed pair stands apart, in px: a larger figure is read and sorted before it stands').toBeLessThanOrEqual(UNPUSHED_APART.px);
  }, WALK_MS);
});
