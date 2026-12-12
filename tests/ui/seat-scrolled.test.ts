// THE SEAT OF A NOTED BUTTON UNDER A SCROLLING LIST'S FOOT, ONCE SCROLLED INTO SIGHT (row O2788 of work/OWED.md,
// rev 257, by the third screens helper's asking of Dec 10, 2026, 1:01 PM MT: "the seat of a noted button under
// a scrolling list's foot, once scrolled into sight, is judged on no file"). The test alone: no file of src and
// no other file is moved by it. The seat is src/ui/seat.ts (the third screens helper's).
//
// WHY: tests/ui/seat-moments.test.ts composes every carried file with its lists at rest. A noted button a list
// that scrolls holds under its foot at rest is laid by the composer not at all (src/ui/compose.ts: a list
// "shows only what lies inside its box"), so that walk counts it OUT OF SIGHT AT REST and judges nothing of it
// (the hunk c9d3f4e0, by the third screens helper's yes of 12:50 PM MT). Main's dark Resume card (O2618) lays
// the sideways phone's column in a list that scrolls at Text 125 and 150: under the other tab's banner the
// noted button UPGRADES lies under that list's foot.
//
// THE RULE the seat is held to is the lead's ruling of Dec 5, 2026, 8:58 AM MT, bound (iv), as tests/ui/
// seat-moments.test.ts words it: "on every moment: the socket and its rule inside the plate, the icon inside
// the socket, the rule after the socket, the word (and the line under it) after the rule and inside its plate,
// nothing else of the plate under the socket or the rule, no socket astray."
//
// WHAT IS HELD: every NOTED button (the `note` of its element says "STAND-IN on `<plate>`: the icon `<icon>` has
// no seat at the plate's left end with a rule after it") that lies in a list that scrolls and does not stand
// whole in that list's sight at rest is judged at every place of its list, walked from rest to its end, at
// which its plate stands whole in the list's sight:
//   the socket and the rule inside the plate, the rule after the socket, the rule's edge (where the kit has one)
//   inside the plate, after the socket and about the rule; room after the rule; a socket drawn about the seat's
//   middle, an icon drawn after it and inside the socket, the word drawn after it, after the rule and its gap,
//   inside its plate; the socket inside the list's sight; and as many sockets and rules drawn as noted buttons
//   laid at that place (no socket astray, none lacking).
//   Each such button stands whole in its list's sight at some place of the list.
// Where all sit right the walk says MET with its count.
//
// PICKS of this test (its own):
//   PICK (no line names the places a list is judged at): from rest to the list's end by a share of the list's
//     own height (`STEPS` to a height, the test's own), the end itself with them. To undo: judge the end alone.
//   PICK (a button the list's edge cuts is not judged here: the ruling speaks of a plate, and a plate cut by
//     its list is the list's matter): judged only where the plate stands whole in the list's sight.
//   PICK (the room after the rule, the lead's order of Dec 8, 2026, 12:16 AM MT, and the line under a word are
//     not judged anew here: tests/ui/seat-moments.test.ts holds them by the painter's own figures on the files at
//     rest, and its figures are private to it). NOT HELD HERE.
//   PICK (a tree whose carried files hold no such button): the walk is red, not silent, so that it is never
//     empty. To undo: say NONE and pass.
// The reader of the notes stands beside the one of tests/ui/seat-moments.test.ts (nothing private of that file
// is imported). The seat is the kit's own where the committed register holds one; else a made-up one laid over
// the committed register, as that file does. The made-up shares below are no number of the game.
// The words' widths are those of the plan's own typefaces (tests/ui/fit/measure.ts): Node has no canvas.
import './fit/limit-files';
import { beforeAll, describe, expect, it } from 'vitest';
import { compose, type Composed, type Item, type Scroll } from '../../src/ui/compose';
import { COMMITTED, readRegister, wellOf, type KitRegister, type Piece, type SeatWord } from '../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import type { Kit } from '../../src/ui/paint';
import { HAIR_PX, seatIn, seatOf, type SeatOf } from '../../src/ui/seat';
import { tallOn } from './seat-tall';
import { layoutWindow, referenceInsets, referenceSize } from '../../src/ui/window-rule';
import type { Family, Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { lineWidth } from './fit/measure';
import { READS_FILES_MS } from './fit/patience';
import { everyElement, layoutsOf, screenFolders, type Held } from './fit/walk';

/** This file's own time limit: it reads every carried file once, and composes and paints those few that hold such a button at each place of their list. */
const SEAT_SCROLLED_MS = READS_FILES_MS;
/** What a drawn place may differ by from its sum, in px: the word is laid on whole pixels. */
const WHOLE_PX = 1;
const FINE = 1e-6;
/** How many places a list is walked by to one height of its window (the test's own). */
const STEPS = 4;
/** How many faults a red line shows of all it found (the test's own). */
const SHOWN = 6;

/** The note of a plate whose icon has no seat, and the plate and the icon it names. */
const NOTE = /STAND-IN on `([^`]+)`: the icon `([^`]+)` has no seat at the plate's left end with a rule after it/;
/** A button the note stands on: its plate, its icon, its word, and the list that scrolls it lies in (none: it lies in no list). */
interface Noted { plate: string; icon: string; text: string; list: string | null }
const textOf = (el: LayoutElement): string | null => (el.text !== undefined ? el.text : el.text_key !== undefined ? words(el.text_key, el.vars) : el.name_id !== undefined ? nameOf(el.name_id) : null);
function notedOf(held: Held): Noted[] {
  const out: Noted[] = [];
  for (const { el, outer } of everyElement(held.file)) {
    const said = NOTE.exec((el as unknown as { note?: string }).note ?? '');
    if (said === null) continue;
    const bearer = el.icon !== undefined ? el : (el.children ?? []).find((child) => child.icon !== undefined);
    const list = [...outer].reverse().find((one) => one.clip !== undefined && one.clip !== false);
    out.push({ plate: said[1]!, icon: said[2]!, text: (bearer !== undefined ? textOf(bearer) : null) ?? '', list: list?.name ?? null });
  }
  return out;
}

const all: Held[] = screenFolders().flatMap((folder) => layoutsOf(folder));
/** The files that hold a noted button in a list that scrolls. */
const listed: Held[] = all.filter((held) => notedOf(held).some((one) => one.list !== null));
const plates: string[] = [...new Set(all.flatMap((held) => notedOf(held).map((one) => one.plate)))].sort();
const icons: string[] = [...new Set(all.flatMap((held) => notedOf(held).map((one) => one.icon)))].sort();

/** A made-up seat for a register that holds none: its picture a part the register already has, its shares made up. */
const MADE_SEAT = 'made.seat';
const MADE_WORD: SeatWord = { on: plates, icons, across: 0.5, in: 0.7, icon: 0.6, rule_in: 1.15, rule_tall: 0.6, rule_thick: 0.02, rule_fill: '#123456', gap: 0.1, across_least: 0.07, rule_edge: '#654321', rule_edge_thick: 0.05 };
/** The register the walk paints by: the kit's own seat, or the made-up one. */
function seated(): { register: KitRegister; whose: string } {
  if (seatOf(COMMITTED) !== null) return { register: COMMITTED, whose: 'the kit\'s own' };
  const lent = Object.values(COMMITTED.parts).find((row) => row.kind === 'piece');
  const row = { file: lent?.file ?? 'kit/made.seat.png', size: [100, 100], kind: 'piece', seat: MADE_WORD };
  const { register, faults } = readRegister({ version: COMMITTED.version, fonts: COMMITTED.fonts, parts: { ...COMMITTED.parts, [MADE_SEAT]: row } });
  expect(faults).toEqual([]);
  return { register, whose: 'made up' };
}

const right = (r: Rect): number => r.x + r.width;
const bottom = (r: Rect): number => r.y + r.height;
const mid = (r: Rect): { x: number; y: number } => ({ x: r.x + r.width / 2, y: r.y + r.height / 2 });
const within = (inner: Rect, outer: Rect, slack = FINE): boolean => inner.x >= outer.x - slack && inner.y >= outer.y - slack && right(inner) <= right(outer) + slack && bottom(inner) <= bottom(outer) + slack;
const holds = (outer: Rect, inner: Rect): boolean => { const m = mid(inner); return m.x >= outer.x && m.x <= right(outer) && m.y >= outer.y && m.y <= bottom(outer); };

describe('O2788: the seat of a noted button under a scrolling list\'s foot, once scrolled into sight (the lead\'s ruling of Dec 5, 2026, 8:58 AM MT, bound (iv))', () => {
  type Pixi = typeof import('pixi.js');
  type Paint = typeof import('../../src/ui/paint');
  let pixi: Pixi;
  let paint: Paint;
  let Painter: Paint['ScreenPainter'];
  /** The style of each word of the file being painted, by the word: the composer's item does not carry it. */
  let styleOf = new Map<string, string>();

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
        const lines = item.text.split('\n');
        const natural = style !== undefined ? Math.max(...lines.map((line) => lineWidth(line, style, item.sizePx))) : 0;
        const fit = item.lines > 1 ? 1 : Math.min(1, item.rect.width > 0 && natural > 0 ? item.rect.width / natural : 1);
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
  });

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

  /** One carried file as the app composes it in its family's own window, with the register's wells and cuts, its lists where `scroll` says. */
  function composed(held: Held, register: KitRegister, scroll: Record<string, number>): Composed {
    const family = held.file.shape as Family;
    const ref = referenceSize(family);
    const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
    styleOf = new Map();
    for (const { el } of everyElement(held.file)) {
      const text = textOf(el);
      if (text !== null && el.style !== undefined) styleOf.set(text, el.style);
    }
    return compose(held.file as LayoutFile, layoutWindow(win), {
      overScene: false, words, nameOf, deviceScale: win.deviceScale, scroll,
      cut: (part: string): boolean => register.parts[part] !== undefined,
      well: (piece: Piece, rect: Rect): Rect => wellOf(register, piece, rect),
    });
  }

  /** The plate of a word: the last thing drawn before it that holds its middle, where that is a plate of the seat's (the painter's own rule, read from the items). */
  const plateOf = (items: readonly Item[], at: number, of: SeatOf): Exclude<Item, { kind: 'text' }> | null => {
    for (let i = at - 1; i >= 0; i -= 1) {
      const one = items[i]!;
      if (one.kind !== 'text' && holds(one.rect, items[at]!.rect)) return one.piece !== undefined && of.seat.on.includes(one.piece.part) ? one : null;
    }
    return null;
  };
  /** The noted buttons of a file that a composing lays, each with its word's item and its plate, in the notes' order (null: not laid). */
  function laidOf(held: Held, items: readonly Item[], of: SeatOf): ({ item: Item & { kind: 'text' }; plate: Item } | null)[] {
    const had: Item[] = [];
    return notedOf(held).map((one) => {
      const at = items.findIndex((item, i) => item.kind === 'text' && item.text === one.text && item.icon?.piece.part === one.icon && plateOf(items, i, of)?.piece?.part === one.plate && !had.includes(item));
      if (at < 0) return null;
      had.push(items[at]!);
      return { item: items[at] as Item & { kind: 'text' }, plate: plateOf(items, at, of)! };
    });
  }
  /** The places a list is walked by: from rest to its end, `STEPS` to a height of its window, the end itself with them. */
  function placesOf(list: Scroll): number[] {
    const out: number[] = [];
    for (let at = 0; at < list.over; at += list.rect.height / STEPS) out.push(at);
    return [...out, list.over];
  }

  it('the carried files hold noted buttons in a list that scrolls, and some of them do not stand whole in the list\'s sight at rest', () => {
    const { register } = seated();
    const of = seatOf(register)!;
    let under = 0;
    for (const held of listed) {
      const rest = composed(held, register, {});
      const laid = laidOf(held, rest.items, of);
      notedOf(held).forEach((one, i) => {
        const list = rest.scrolls.find((sc) => sc.name === one.list);
        if (list !== undefined && (laid[i] === null || !within(laid[i]!.plate.rect, list.rect))) under += 1;
      });
    }
    console.log(`the seat scrolled: ${listed.length} of ${all.length} carried files hold a noted button in a list that scrolls; ${under} such buttons do not stand whole in their list's sight at rest`);
    expect(listed.length, 'some carried file holds a noted button in a list that scrolls').toBeGreaterThan(0);
    expect(under, 'some noted button of a list that scrolls does not stand whole in its list\'s sight at rest').toBeGreaterThan(0);
  }, SEAT_SCROLLED_MS);

  it('every noted button a scrolling list does not show whole at rest, at every place of the list at which its plate stands whole in the list\'s sight: socket, icon and rule inside the plate and in their order, the word after the rule and inside the plate, the socket inside the list\'s sight, no socket astray', () => {
    const { register, whose } = seated();
    const of = seatOf(register)!;
    const RULE = `${of.part}:rule`;
    const EDGE = `${of.part}:edge`;
    const faults: string[] = [];
    const count = { files: 0, buttons: 0, places: 0, judged: 0 };
    const said: string[] = [];
    for (const held of listed) {
      const name = `${held.screen}/${held.name}`;
      const notes = notedOf(held);
      const rest = composed(held, register, {});
      const atRest = laidOf(held, rest.items, of);
      let mine = 0;
      notes.forEach((one, i) => {
        const list = rest.scrolls.find((sc) => sc.name === one.list);
        // In no list, in a list that does not move, or whole in its list's sight at rest: tests/ui/seat-moments.test.ts judges it.
        if (list === undefined || (atRest[i] !== null && within(atRest[i]!.plate.rect, list.rect))) return;
        mine += 1;
        count.buttons += 1;
        const who = `${name}: "${one.text}" in "${list.name}"`;
        let whole = 0;
        for (const at of placesOf(list)) {
          const made = composed(held, register, { [list.name]: at });
          const window = made.scrolls.find((sc) => sc.name === list.name)?.rect ?? list.rect;
          const laidAll = laidOf(held, made.items, of);
          const here = laidAll[i];
          if (here === null || here === undefined || !within(here.plate.rect, window)) continue;
          whole += 1;
          count.places += 1;
          const where = `${who}, the list at ${Math.round(at)} of ${Math.round(list.over)} px`;
          const before = faults.length;
          const painter = new Painter(kitOf(register));
          painter.show(made, null, null);
          const drawn = drawnOf(painter.root as unknown as Node);
          const sockets = drawn.filter((node) => node.label === of.part);
          const rules = drawn.filter((node) => node.label === RULE);
          const edges = drawn.filter((node) => node.label === EDGE);
          // No socket astray, none lacking: as many as the noted buttons the composing lays at this place.
          const wanted = laidAll.filter((one2) => one2 !== null).length;
          if (sockets.length !== wanted || rules.length !== wanted) faults.push(`${where}: ${wanted} noted buttons laid, ${sockets.length} sockets and ${rules.length} rules drawn`);
          if (edges.length !== (of.seat.rule_edge !== undefined ? wanted : 0)) faults.push(`${where}: ${wanted} noted buttons laid, ${edges.length} edges drawn`);
          const on = here.plate.rect;
          const laid = seatIn(on, of, HAIR_PX, tallOn(made.items, here.plate, of));
          if (!within(laid.seat, on)) faults.push(`${where}: the socket ${JSON.stringify(laid.seat)} is not inside its plate ${JSON.stringify(on)}`);
          if (!within(laid.seat, window)) faults.push(`${where}: the socket is not inside the list's sight`);
          if (!within(laid.rule, on)) faults.push(`${where}: the rule is not inside its plate`);
          if (laid.rule.x < right(laid.seat) - FINE) faults.push(`${where}: the rule stands on the socket`);
          if (laid.edge !== null) {
            if (!within(laid.edge, on)) faults.push(`${where}: the rule's edge is not inside its plate`);
            if (laid.edge.x < right(laid.seat) - FINE) faults.push(`${where}: the rule's edge stands on the socket`);
            if (!within(laid.rule, laid.edge)) faults.push(`${where}: the rule is not inside its edge`);
            if (laid.from < right(laid.edge) - FINE) faults.push(`${where}: the word may start on the rule's edge`);
          }
          if (laid.from >= right(on)) faults.push(`${where}: no room after the rule`);
          const socket = sockets.find((node) => Math.abs(node.x + node.width / 2 - mid(laid.seat).x) < FINE && Math.abs(node.y + node.height / 2 - mid(laid.seat).y) < FINE);
          if (socket === undefined) faults.push(`${where}: no socket drawn about the seat's middle`);
          else {
            const from = drawn.indexOf(socket);
            const icon = drawn[from + 1];
            if (icon === undefined || icon.label === RULE || isA(icon, pixi.Text)) faults.push(`${where}: no icon drawn after the socket`);
            else if (isA(icon, pixi.Sprite) && !within({ x: icon.x, y: icon.y, width: icon.width, height: icon.height }, laid.seat, WHOLE_PX)) faults.push(`${where}: the icon is not inside the socket`);
            const text = drawn.find((node, k) => k > from && node.label === `word:${here.item.text}`);
            if (text === undefined) faults.push(`${where}: no word drawn after the socket`);
            else {
              const box: Rect = { x: text.x, y: text.y, width: text.width, height: text.height };
              if (box.x < right(laid.rule)) faults.push(`${where}: the word starts at ${box.x}, on the rule that ends at ${right(laid.rule)}`);
              if (box.x < laid.from - WHOLE_PX) faults.push(`${where}: the word starts at ${box.x}, nearer the rule than its gap (${laid.from})`);
              if (right(box) > right(on) + WHOLE_PX) faults.push(`${where}: the word ends at ${right(box)}, outside its plate (${right(on)})`);
              if (box.y < on.y - WHOLE_PX || bottom(box) > bottom(on) + WHOLE_PX) faults.push(`${where}: the word stands over or under its plate`);
            }
          }
          painter.destroy();
          if (faults.length === before) count.judged += 1;
        }
        if (whole === 0) faults.push(`${who}: its plate stands whole in the list's sight at no place of the list (${placesOf(list).length} walked, the list ${Math.round(list.over)} px longer than its sight)`);
        said.push(`${who}: whole in sight at ${whole} of ${placesOf(list).length} places`);
      });
      if (mine > 0) count.files += 1;
    }
    for (const line of said) console.log(`the seat scrolled: ${line}`);
    for (const line of faults.slice(0, SHOWN * SHOWN)) console.log(`the seat scrolled: FAULT ${line}`);
    console.log(`the seat scrolled (${whose}): ${faults.length === 0 ? 'MET' : 'NOT MET'}: ${count.buttons} noted buttons of ${count.files} files that their list does not show whole at rest, judged at ${count.places} places where the plate stands whole in the list's sight; ${count.judged} places sit right, ${faults.length} faults`);
    expect(count.buttons, 'some noted button of a list that scrolls does not stand whole in its list\'s sight at rest').toBeGreaterThan(0);
    expect(faults.length, `${faults.length} faults: ${faults.slice(0, SHOWN).join(' | ')}`).toBe(0);
  }, SEAT_SCROLLED_MS);
});
