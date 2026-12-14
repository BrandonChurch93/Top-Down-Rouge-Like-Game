// THE SEAT ON THE CARRIED FILES (the lead's ruling of Dec 5, 2026, 8:58 AM MT; bounds (i) and (iv)): the four
// screens whose layouts say their buttons' icons have no seat (abandon_confirm, main_menu, resume_panel and
// save_notices, found here by the note itself, none typed), in the four windows, every Text size; and every
// other carried screen, where no seat is drawn. THE SEAT'S BUTTONS ARE THE NOTES' OWN, no more: the same plates
// carry an icon and a word with no note on Pause, Level up, the Store, Upgrades and the confirms.
//   (i)   no layout file moves: each file that carries the note is the bytes its manifest names, and still
//         carries the note; no carried file lays the seat's part itself.
//   (iv)  on every moment: the socket and its rule inside the plate, the icon inside the socket, the rule after
//         the socket, the word (and the line under it) after the rule and inside its plate, nothing else of
//         the plate under the socket or the rule, no socket astray.
//   THE ROOM AFTER THE RULE (the lead's order of Dec 8, 2026, 12:16 AM MT, on LEVEL SELECT of the sideways
//         phone's Main Menu, which stood hard right with its last letter on the plate's rivet): "the ink's middle
//         of a pushed word, and of the line under it, on the middle of the room between rule plus gap and the end
//         of the plate's face, within 1 px by the painter's own figures; no ink on a rivet or stud"; "one measure
//         over every seated button in the four windows ...: how many words move, by how much at most, none made
//         smaller, none on a rivet". A word that room does not hold at its size is counted and named, not moved.
// The seat is the kit's own where the committed register holds one; else a made-up one laid over the committed
// register, so the walk is never empty. The made-up shares below are no number of the game: the kit's row
// alone says where the seat of the game stands (src/ui/kit-register.ts `SeatWord`).
// The words' widths are those of the plan's own typefaces (tests/ui/fit/measure.ts): Node has no canvas.
import './fit/limit-files';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import manifest from '../../src/ui/layouts/MANIFEST.json';
import { screenSums } from '../../src/ui/carry-screen.mjs';
import { compose, type Composed, type Item } from '../../src/ui/compose';
import { addressOf, COMMITTED, lay, readRegister, wellOf, type KitRegister, type Piece, type SeatWord } from '../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import type { Kit } from '../../src/ui/paint';
import { GAP_YIELDS, growOf, HAIR_PX, seatIn, seatOf, wordFrom, type SeatOf } from '../../src/ui/seat';
import { tallOn } from './seat-tall';
import { capsOf, faceEnds, paintedClear, wordInk } from '../../src/ui/strip-words';
import { layoutWindow, referenceInsets, referenceSize } from '../../src/ui/window-rule';
import type { Family, Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { lineWidth } from './fit/measure';
import { everyElement, layoutsOf, screenFolders, type Held } from './fit/walk';

/** The time the walk of every file of the four screens may take, in ms: each is composed and painted once or twice. A test's patience, not a number of the game. */
const SEAT_WALK_MS = 240_000;
/** What a drawn place may differ by from its sum, in px: the word is laid on whole pixels. */
const WHOLE_PX = 1;
/** How many faults of the lines pushed alone a red test shows of all it found. */
const LINE_FAULTS_SHOWN = 2;
/** How many of them the walk's log names. */
const LINE_FAULTS_LOGGED = 60;
const FINE = 1e-6;

/** The note of a plate whose icon has no seat, and the plate it names (research/round7/compose: "STAND-IN on `button.iron`: the icon ... has no seat at the plate's left end with a rule after it"). */
const NOTE = /STAND-IN on `([^`]+)`: the icon `([^`]+)` has no seat at the plate's left end with a rule after it/;
/** A button the note stands on: its plate, its icon, and its word (the element's own, or its first child's that carries the icon). */
interface Noted { plate: string; icon: string; text: string; scrolls: boolean }
const textOf = (el: LayoutElement): string | null => (el.text !== undefined ? el.text : el.text_key !== undefined ? words(el.text_key, el.vars) : el.name_id !== undefined ? nameOf(el.name_id) : null);
function notedOf(held: Held): Noted[] {
  const out: Noted[] = [];
  for (const { el, outer } of everyElement(held.file)) {
    const said = NOTE.exec((el as unknown as { note?: string }).note ?? '');
    if (said === null) continue;
    const bearer = el.icon !== undefined ? el : (el.children ?? []).find((child) => child.icon !== undefined);
    // A button kept in a list that scrolls (`clip`) may lie under the list's foot at rest: the composer lays nothing of it (src/ui/compose.ts: "shows only what lies inside its box").
    out.push({ plate: said[1]!, icon: said[2]!, text: (bearer !== undefined ? textOf(bearer) : null) ?? '', scrolls: outer.some((one) => one.clip !== undefined && one.clip !== false) });
  }
  return out;
}
const noteOf = (held: Held): string[] => notedOf(held).map((one) => one.plate);
/** Of `files`, those that lay the part `part` themselves, and of them those that still carry the note of a button with no seat: by name. */
function layingOf(files: readonly Held[], part: string): { laying: string[]; stillNoted: string[] } {
  const laying = files.filter((held) => everyElement(held.file).some(({ el }) => (el as unknown as { part?: string }).part === part));
  const named = (held: Held): string => `${held.screen}/${held.name}`;
  return { laying: laying.map(named), stillNoted: laying.filter((held) => noteOf(held).length > 0).map(named) };
}

const all: Held[] = screenFolders().flatMap((folder) => layoutsOf(folder));
const noted: Held[] = all.filter((held) => noteOf(held).length > 0);
const screens: string[] = [...new Set(noted.map((held) => held.screen))].sort();
const plates: string[] = [...new Set(noted.flatMap(noteOf))].sort();
const icons: string[] = [...new Set(noted.flatMap((held) => notedOf(held).map((one) => one.icon)))].sort();
/** Every file of the screens the note stands on: a moment with no button of the seat's is walked too (nothing astray). */
const walked: Held[] = all.filter((held) => screens.includes(held.screen));
/** The sums of both lists of copies (CARRY.json's manifest and a file a screen of src/ui/carry/), as tests/ui/carry.test.ts reads them. */
const sums: Record<string, { sha256: string; bytes: number }> = { ...(manifest as unknown as { files: Record<string, { sha256: string; bytes: number }> }).files, ...(screenSums() as Record<string, { sha256: string; bytes: number }>) };

/** A made-up seat for a register that holds none: its picture a part the register already has, its shares made up. */
const MADE_SEAT = 'made.seat';
const MADE_WORD: SeatWord = { on: plates, icons, across: 0.5, in: 0.7, icon: 0.6, rule_in: 1.15, rule_tall: 0.6, rule_thick: 0.02, rule_fill: '#123456', gap: 0.1, across_least: 0.07, rule_edge: '#654321', rule_edge_thick: 0.05 };
/** The register the walk paints by: the kit's own seat, or the made-up one; a seat of the kit's that is ill made (a fault of the register) is the made-up one too, and said. */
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
const meets = (a: Rect, b: Rect): boolean => a.x < right(b) - FINE && b.x < right(a) - FINE && a.y < bottom(b) - FINE && b.y < bottom(a) - FINE;

describe('(i) the seat moves no layout file', () => {
  it('the note stands on four screens\' files, and names the plates the seat is for', () => {
    expect(screens.length).toBeGreaterThan(0);
    expect(noted.length).toBeGreaterThan(0);
    expect(plates.length).toBeGreaterThan(0);
    console.log(`the seat: the note stands on ${noted.reduce((n, held) => n + notedOf(held).length, 0)} buttons in ${noted.length} files of ${screens.join(', ')} (${walked.length} files of theirs, ${all.length} carried files in all), on the plates ${plates.join(', ')} and the icons ${icons.join(', ')}`);
    const kit = seatOf(COMMITTED);
    if (kit !== null) {
      expect([...kit.seat.on].sort(), 'the kit\'s seat is for the plates the notes name').toEqual(plates);
      expect([...kit.seat.icons].sort(), 'the kit\'s seat is for the icons the notes name').toEqual(icons);
    }
  }, SEAT_WALK_MS);

  it('every file that carries the note is the bytes its manifest names (the planning\'s own), note and all', () => {
    for (const held of noted) {
      const name = `${held.screen}/${held.name}`;
      const bytes = readFileSync(new URL(`../../src/ui/layouts/${name}`, import.meta.url));
      expect(sums[name], name).toBeDefined();
      expect(createHash('sha256').update(bytes).digest('hex'), name).toBe(sums[name]!.sha256);
      expect(bytes.length, name).toBe(sums[name]!.bytes);
    }
  }, SEAT_WALK_MS);

  it('(iii) no carried file lays the seat\'s part today: the painter\'s seat is the only one, and gives way the day a layout lays it', () => {
    const part = seatOf(COMMITTED)?.part;
    // A kit with no seat has no part a layout could lay: said, not passed by.
    if (part === undefined) { expect(seatOf(COMMITTED)).toBeNull(); return; }
    // PICK J107 (the third screens helper's, Dec 13, 2026; the lead's ruling of Dec 5, 2026, 8:58 AM MT, bound (i),
    // as this clause's own title has it: "gives way the day a layout lays it"): the clause does NOT hold that no
    // carried file lays the seat's part; it holds that a file that lays it no longer says its buttons have no seat.
    // Today's count is printed, not held. To undo: hold `laying` to none beside `stillNoted`.
    const { laying, stillNoted } = layingOf(all, part);
    console.log(`the seat: ${laying.length} carried files lay \`${part}\` themselves`);
    expect(stillNoted, 'these lay the seat and still say it has none').toEqual([]);
  }, SEAT_WALK_MS);

  it('(iii) the reader of the files that lay the seat\'s part names one that lays it and still carries the note, and none that lays it without (made cases)', () => {
    const part = seatOf(COMMITTED)?.part ?? MADE_SEAT;
    const real = noted[0]!;
    const name = `${real.screen}/${real.name}`;
    const made = (turn: (file: LayoutFile) => void): Held => { const file = structuredClone(real.file); turn(file); return { ...real, file }; };
    const loose = (el: LayoutElement): { part?: string; note?: string } => el as unknown as { part?: string; note?: string };
    // The file as carried lays no seat.
    expect(layingOf([real], part)).toEqual({ laying: [], stillNoted: [] });
    // A button of the note that lays the seat's part while its note still stands: named twice.
    const both = made((file) => { for (const { el } of everyElement(file)) if (NOTE.test(loose(el).note ?? '')) { loose(el).part = part; break; } });
    expect(layingOf([both], part)).toEqual({ laying: [name], stillNoted: [name] });
    // The same with every note gone: it lays the seat, and says nothing against it.
    const lays = made((file) => { let first = true; for (const { el } of everyElement(file)) if (NOTE.test(loose(el).note ?? '')) { if (first) loose(el).part = part; first = false; delete loose(el).note; } });
    expect(layingOf([lays], part)).toEqual({ laying: [name], stillNoted: [] });
    // Another part than the seat's is no laying of the seat.
    expect(layingOf([both], `${part}.other`)).toEqual({ laying: [], stillNoted: [] });
  }, SEAT_WALK_MS);
});

describe('(iv) the seat on every moment of the four screens, in the four windows', () => {
  type Pixi = typeof import('pixi.js');
  type Paint = typeof import('../../src/ui/paint');
  let pixi: Pixi;
  let paint: Paint;
  let Painter: Paint['ScreenPainter'];
  /** The style of each word of the file being painted, by the word: the composer's item does not carry it. */
  let styleOf = new Map<string, string>();
  /** How much each word was made smaller to fit its room, by the word's room: 1 where it fits. */
  let fits: { text: string; room: Rect; fit: number }[] = [];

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
        fits.push({ text: item.text, room: item.rect, fit });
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

  /** What the walk of the first clause read of the room after the rule, for the clauses after it: the faults, the words pushed, those the room holds, and those by file. */
  let roomWalk: { faults: string[]; pushed: number; held: number; heldIn: Map<string, number>; rivetIn: Map<string, number>; pastRivet: string[]; lineFaults: string[]; pushedLines: Map<string, number> } | null = null;
  /** The two cases of the lead's order of Dec 8, 2026, 12:16 AM MT, by their carried files (the kit builder's stills of 12:24 AM MT are of the same two moments). */
  const ROOM_CASES = ['main_menu/early_locked_sideways_phone.json', 'main_menu/second_tab_sideways_phone.json'];
  const asked = new Set<string>();
  const kitOf = (register: KitRegister): Kit => ({ register, texture: (address) => { asked.add(address); return pixi.Texture.WHITE; }, face: () => paint.STAND_IN_FACE, stamp: () => 1, ready: Promise.resolve(), faults: () => [] });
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

  it('every button of the notes: socket, icon and rule inside the plate and in their order, the word and the line under it after the rule and inside the plate, nothing else of the plate under them, no socket astray', () => {
    const { register, whose } = seated();
    const of = seatOf(register)!;
    const RULE = `${of.part}:rule`;
    const faults: string[] = [];
    const count = { files: 0, plates: 0, lines: 0, moved: 0, smaller: 0, smallerToday: 0, under: 0, led: 0, parted: 0, edges: 0, grown: 0, pushed: 0, held: 0, heldLines: 0, onRivet: 0, byRivet: 0, fittedLines: 0, ownRoomLines: 0, yielded: 0, byRows: 0 };
    /** THE ROOM AFTER THE RULE: the pushed words the room to the face's end does not hold at their size (laid as before), by window and word; how far the held ones stand from where the room to their box's end laid them, how far their ink's middle (and their lines') stands from the room's, and the least ground between an ink's end and what is painted on the face at its capitals' rows (a rivet), all in px of the family's own window. */
    const notHeld = new Map<string, number>();
    const cases = new Map<string, number>();
    const byRivet = new Map<string, number>();
    const fitted = new Map<string, number>();
    /** The lines at their size that their own room holds back from the middle of their word's room, by what is said of them. */
    const ownRoom = new Map<string, number>();
    /** The words the gap after the rule yields to, and those whose own rows end their room, by what is said of them. */
    const yieldedAt = new Map<string, number>();
    const byRows = new Map<string, number>();
    const roomFaults: string[] = [];
    /** THE LINE THE RULE PUSHES UNDER A WORD IT DOES NOT: those judged, by window and plate, and their faults. */
    const pushedLines = new Map<string, number>();
    const lineFaults: string[] = [];
    const lineRoom = { off: 0, wordOff: 0, moved: 0 };
    const heldIn = new Map<string, number>();
    const after = { moved: 0, off: 0, lineOff: 0, ground: Number.POSITIVE_INFINITY, groundAt: '', rivetGround: Number.POSITIVE_INFINITY };
    /** The pushed words whose room ends at a rivet, by file; and those the room to the rivet does not hold at their size though the room to the face's end does, by window and word. */
    const rivetIn = new Map<string, number>();
    const pastRivet = new Map<string, number>();
    const leanOf = (text: string, size: number, weight: number): number => { const ink = wordInk(text, size, weight); return ink === null ? 0 : (ink.left - ink.right) / 2; };
    const EDGE = `${of.part}:edge`;
    const windows = new Set<string>();
    /** The noted buttons a scrolling list holds under its foot at rest, by file. */
    const outOfSight: string[] = [];
    const smaller: string[] = [];
    let least = 1;
    /** The reading of the sizes (the lead's ask of Dec 5, 2026, 10:07 AM MT): by window, icon and plate height, the socket's width, the icon's greatest side in it and its height as laid today, in px of the family's own window. */
    const sizes = new Map<string, string>();
    for (const held of walked) {
      const name = `${held.screen}/${held.name}`;
      asked.clear();
      const made = composed(held, register);
      const items = made.items;
      windows.add(held.file.shape);
      // How each word is fitted today (no seat in the register), for what the seat makes smaller.
      fits = [];
      const before = new Painter(kitOf({ ...register, parts: Object.fromEntries(Object.entries(register.parts).filter(([part]) => part !== of.part)) }));
      before.show(made, null, null);
      const today = new Map(fits.map((one) => [one.text, one.fit]));
      before.destroy();
      fits = [];
      const painter = new Painter(kitOf(register));
      painter.show(made, null, null);
      const drawn = drawnOf(painter.root as unknown as Node);
      const fitOf = new Map(fits.map((one) => [one.text, one.fit]));
      // The buttons the seat is for: the notes' own, each found among the items by its word, its icon and its plate.
      const wanted: { item: Item & { kind: 'text' }; plate: Item }[] = [];
      for (const one of notedOf(held)) {
        const at = items.findIndex((item, i) => item.kind === 'text' && item.text === one.text && item.icon?.piece.part === one.icon && plateOf(items, i, of)?.piece?.part === one.plate && !wanted.some((had) => had.item === item));
        // Scrolled out of its list's window at rest (no word of it is laid at all): no seat to judge on this file; counted and named.
        if (at < 0 && one.scrolls && !items.some((item) => item.kind === 'text' && item.text === one.text)) { outOfSight.push(`${name}: "${one.text}"`); continue; }
        if (at < 0) { faults.push(`${name}: the noted button "${one.text}" (${one.icon} on ${one.plate}) is not among the items`); continue; }
        wanted.push({ item: items[at] as Item & { kind: 'text' }, plate: plateOf(items, at, of)! });
      }
      const sockets = drawn.filter((node) => node.label === of.part);
      const rules = drawn.filter((node) => node.label === RULE);
      if (sockets.length !== wanted.length || rules.length !== wanted.length) faults.push(`${name}: ${wanted.length} buttons of the seat's, ${sockets.length} sockets and ${rules.length} rules drawn`);
      const edges = drawn.filter((node) => node.label === EDGE);
      if (edges.length !== (of.seat.rule_edge !== undefined ? wanted.length : 0)) faults.push(`${name}: ${wanted.length} buttons of the seat's, ${edges.length} edges drawn`);
      for (const edge of edges) if (drawn[drawn.indexOf(edge) + 1]?.label !== RULE) faults.push(`${name}: an edge is not drawn just under its rule`);
      if (wanted.length > 0) count.files += 1;
      else if (asked.has(addressOf(of.row.file))) faults.push(`${name}: no button of the notes, and the kit was asked for the socket's picture`);
      for (const { item, plate } of wanted) {
        count.plates += 1;
        const on = plate.rect;
        // The seat's lengths along the plate are reckoned from the plate without what a second line under its word adds (row O3220; tests/ui/seat-tall.ts).
        const tall = tallOn(items, plate, of);
        const laid = seatIn(on, of, HAIR_PX, tall);
        const who = `${name}: "${item.text}"`;
        if (growOf(of.seat, { ...on, height: tall }) > 1) count.grown += 1;
        if (!within(laid.seat, on)) faults.push(`${who}: the socket ${JSON.stringify(laid.seat)} is not inside its plate ${JSON.stringify(on)}`);
        if (!within(laid.rule, on)) faults.push(`${who}: the rule is not inside its plate`);
        if (laid.rule.x < right(laid.seat) - FINE) faults.push(`${who}: the rule stands on the socket`);
        // KIT 41: the edge under the rule: inside the plate, after the socket, the rule inside it, and drawn just before the rule.
        if (laid.edge !== null) {
          if (!within(laid.edge, on)) faults.push(`${who}: the rule's edge is not inside its plate`);
          if (laid.edge.x < right(laid.seat) - FINE) faults.push(`${who}: the rule's edge stands on the socket`);
          if (!within(laid.rule, laid.edge)) faults.push(`${who}: the rule is not inside its edge`);
          if (laid.from < right(laid.edge) - FINE) faults.push(`${who}: the word may start on the rule's edge`);
          count.edges += 1;
        }
        if (laid.from >= right(on)) faults.push(`${who}: no room after the rule`);
        const socket = sockets.find((node) => Math.abs(node.x + node.width / 2 - mid(laid.seat).x) < FINE && Math.abs(node.y + node.height / 2 - mid(laid.seat).y) < FINE);
        if (socket === undefined) { faults.push(`${who}: no socket drawn about the seat's middle`); continue; }
        const at = drawn.indexOf(socket);
        const icon = drawn[at + 1];
        if (icon === undefined || icon.label === RULE || isA(icon, pixi.Text)) faults.push(`${who}: no icon drawn after the socket`);
        else if (isA(icon, pixi.Sprite) && !within({ x: icon.x, y: icon.y, width: icon.width, height: icon.height }, laid.seat, WHOLE_PX)) faults.push(`${who}: the icon is not inside the socket`);
        if (icon !== undefined && item.icon !== undefined) sizes.set(`${held.file.shape}, ${item.icon.piece.part} on ${(plate.kind !== 'text' ? plate.piece?.part : undefined) ?? ''} ${on.height.toFixed(1)} px high`, `grown ${growOf(of.seat, { ...on, height: tall }).toFixed(2)}, socket ${laid.seat.width.toFixed(1)} px, its left edge ${(laid.seat.x - on.x).toFixed(1)} px from the plate's, icon ${Math.max(icon.width, icon.height).toFixed(1)} px in it, ${item.icon.h.toFixed(1)} px as laid today`);
        const text = drawn.find((node, i) => i > at && node.label === `word:${item.text}`);
        if (text === undefined) { faults.push(`${who}: no word drawn after the socket`); continue; }
        const box: Rect = { x: text.x, y: text.y, width: text.width, height: text.height };
        if (box.x < right(laid.rule)) faults.push(`${who}: the word starts at ${box.x}, on the rule that ends at ${right(laid.rule)}`);
        if (right(box) > right(on) + WHOLE_PX) faults.push(`${who}: the word ends at ${right(box)}, outside its plate (${right(on)})`);
        if (box.y < on.y - WHOLE_PX || bottom(box) > bottom(on) + WHOLE_PX) faults.push(`${who}: the word stands over or under its plate`);
        const fit = fitOf.get(item.text) ?? 1;
        const was = today.get(item.text) ?? 1;
        if (was < 1) count.smallerToday += 1;
        if (fit < was - FINE) { count.smaller += 1; least = Math.min(least, fit / was); smaller.push(`${name} "${item.text}" to ${(fit / was).toFixed(3)}`); }
        const own = item.rect.x + (item.rect.width - box.width) / 2;
        if (Math.abs(box.x - own) > WHOLE_PX) count.moved += 1;
        // THE ROOM AFTER THE RULE: a word set in the middle that its own room would lay before the rule's gap is pushed; it stands in the middle between
        // the rule plus the gap and the inner rim of the plate's face, by its ink, where that room holds it at its size.
        const laidPlate = plate.kind !== 'text' && plate.piece !== undefined ? lay(register, plate.piece, on) : null;
        const faceEnd = laidPlate !== null ? faceEnds(laidPlate, on)?.right ?? null : null;
        const to = faceEnd === null ? null : Math.min(right(item.rect), faceEnd);
        const holdsIt = (width: number): boolean => to !== null && width <= to - laid.from + FINE;
        /** How far right the plate's face is clear of what is painted ON it (a rivet, a stud) in every row from `top` to `foot`, told from the plate's own shape as for the pushed word below; no end where nothing is painted on it in those rows. */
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
            const at = row - first;
            if (Math.min(Math.max(...shape.slice(0, at + 1)), Math.max(...shape.slice(at))) - shape[at]! > laid.rule.width) stud = Math.min(stud, ends[at]!);
          }
          return stud;
        };
        /** The rows the body of a drawn word's capitals stands in, about the middle of its box (as the pushed word's are read below). */
        const capRows = (node: { y: number; height: number }, size: number, weight: number): [number, number] => { const caps = capsOf(size, weight) ?? node.height; const middle = node.y + node.height / 2; return [middle - caps / 2, middle + caps / 2]; };
        /** Where the face itself ends in every row from `top` to `foot`: its own shape (a cut corner) and what is painted on it alike. */
        const faceIn = (top: number, foot: number): number => {
          const clear = laidPlate !== null ? paintedClear(laidPlate, on, { kind: 'plate', left: 0, right: 0 }) : null;
          if (clear === null || clear.kind !== 'plate' || clear.faceAt === undefined) return Number.POSITIVE_INFINITY;
          let end = Number.POSITIVE_INFINITY;
          for (let row = Math.max(Math.floor(on.y), Math.floor(top)); row < foot && row < on.y + on.height; row += 1) end = Math.min(end, right(on) - clear.faceAt(row - on.y, row + 1 - on.y).right);
          return end;
        };
        // THE GAP YIELDS TO THE PLATE'S WORD (src/ui/paint.ts `wordRoom`, row O3220): a word at its size that the room between the gap and the face's end in its own
        // capitals' rows does not hold starts nearer the rule by what lacks, no more than `GAP_YIELDS` of the gap, and ends where the face is clear. Any other word that
        // starts nearer the rule than its gap is a fault.
        const gap = laid.from - right(laid.rule);
        const rowsEnd = faceIn(...capRows(box, item.sizePx * fit, item.weight));
        const yielded = box.x < laid.from - WHOLE_PX && fit >= 1 - FINE && box.x >= laid.from - gap * GAP_YIELDS - WHOLE_PX && Math.abs(right(box) - rowsEnd) <= WHOLE_PX;
        if (box.x < laid.from - WHOLE_PX && !yielded) faults.push(`${who}: the word starts at ${box.x}, nearer the rule than its gap (${laid.from})`);
        if (yielded) { count.yielded += 1; yieldedAt.set(`${held.file.shape}, "${item.text}" on ${(plate.kind !== 'text' ? plate.piece?.part : undefined) ?? ''}: ${box.width.toFixed(1)} px wide, the room to the face's end in its rows ${(rowsEnd - laid.from).toFixed(1)} px, the gap ${gap.toFixed(1)} px yields ${(laid.from - box.x).toFixed(1)}`, (yieldedAt.get(`${held.file.shape}, "${item.text}" on ${(plate.kind !== 'text' ? plate.piece?.part : undefined) ?? ''}: ${box.width.toFixed(1)} px wide, the room to the face's end in its rows ${(rowsEnd - laid.from).toFixed(1)} px, the gap ${gap.toFixed(1)} px yields ${(laid.from - box.x).toFixed(1)}`) ?? 0) + 1); }
        const pushed = item.align === 'center' && own < laid.from - FINE;
        let wordMid: number | null = null;
        let wordEnd: number | null = null;
        const here = `${held.file.shape}, "${item.text}" on ${(plate.kind !== 'text' ? plate.piece?.part : undefined) ?? ''}`;
        if (pushed) {
          count.pushed += 1;
          cases.set(`${held.screen}, ${here}`, (cases.get(`${held.screen}, ${here}`) ?? 0) + 1);
          if (!holdsIt(box.width)) {
            const what = `${here}: ${box.width.toFixed(1)} px wide (made ${(fit * 100).toFixed(1)} percent of its size by its room), the room to the face's end ${to === null ? 'not told' : `${(to - laid.from).toFixed(1)} px`}`;
            notHeld.set(what, (notHeld.get(what) ?? 0) + 1);
          } else {
            count.held += 1;
            heldIn.set(name, (heldIn.get(name) ?? 0) + 1);
            const lean = leanOf(item.text, item.sizePx * fit, item.weight);
            after.moved = Math.max(after.moved, Math.abs(box.x - wordFrom(item.rect, laid.from, box.width, item.align)));
            // No ink on a rivet: the ink's end is no further right than the face is clear at ANY row of the word's capitals (the rule's own reading takes the middle one of the rows; a rivet stands in a few).
            const clear = laidPlate !== null ? paintedClear(laidPlate, on, { kind: 'plate', left: 0, right: 0 }) : null;
            const caps = capsOf(item.sizePx * fit, item.weight);
            const ink = wordInk(item.text, item.sizePx * fit, item.weight);
            let end = to!;
            // What is painted ON the face (a rivet, a stud), told from the plate's own shape (a cut corner): a row where the face ends further in than in a row above it AND in a row below it, by more than the seat's own rule is thick (the grain of the table's reading is finer than that).
            let stud = Number.POSITIVE_INFINITY;
            if (clear !== null && clear.kind === 'plate' && clear.faceAt !== undefined && caps !== null && ink !== null) {
              const first = Math.floor(on.y);
              const ends: number[] = [];
              for (let row = first; row < on.y + on.height; row += 1) ends.push(right(on) - clear.faceAt(row - on.y, row + 1 - on.y).right);
              // The plate's own shape is read past the ends it is drawn in slices by (there `faceAt` tells the whole face's end, which is no row's).
              const whole = 'cut' in laidPlate! ? paintedClear({ ...laidPlate!, cut: { left: Number.POSITIVE_INFINITY, right: Number.POSITIVE_INFINITY } }, on, { kind: 'plate', left: 0, right: 0 }) : null;
              const shapeAt = whole !== null && whole.kind === 'plate' && whole.faceAt !== undefined ? whole.faceAt : clear.faceAt;
              const shape = ends.map((_, i) => right(on) - shapeAt(first + i - on.y, first + i + 1 - on.y).right);
              const above = shape.map((_, i) => Math.max(...shape.slice(0, i + 1)));
              const below = shape.map((_, i) => Math.max(...shape.slice(i)));
              const middle = box.y + box.height / 2;
              for (let row = Math.floor(middle - caps / 2); row < middle + caps / 2; row += 1) {
                const at = ends[row - first]!;
                end = Math.min(end, at);
                if (Math.min(above[row - first]!, below[row - first]!) - shape[row - first]! > laid.rule.width) stud = Math.min(stud, at);
              }
              const ground = end - (box.x + box.width - ink.right);
              if (ground < after.ground) [after.ground, after.groundAt] = [ground, `${name}, ${here}`];
              if (ground < 0) { count.onRivet += 1; roomFaults.push(`${who}: its ink ends ${(-ground).toFixed(1)} px on what is painted on the plate's face at its capitals' rows (a rivet): the face is clear to ${end.toFixed(1)}`); }
            }
            // Its room: to the end of the face; where its ink, set in that room's middle, would end on a rivet, to where the face is clear in its rows (the rivet is a picture on its plate).
            const inked = ink === null ? box.width : box.width - ink.left - ink.right;
            // THE RIVET ENDS THE ROOM AT EVERY TEXT SIZE (the lead's ruling of Dec 8, 2026, 1:54 AM MT, (b): "on a plate whose face bears a picture in the rows of the word ... one rule and no case by size"), where that room holds the word at its size; one it does not hold is counted and named, not moved.
            const rivet = stud < to! && box.width <= stud - laid.from + FINE;
            let roomEnd = rivet ? stud : to!;
            let roomFrom = laid.from;
            // THE WORD'S OWN ROWS END THE ROOM (src/ui/paint.ts `wordRoom`, row O3220): where its ink, set in the middle of that room, would end past the face's end in the rows
            // of its capitals (`end`: a cut corner, a rivet), the room ends there where that holds the word at its size; where it does not and the gap yields, the word fills
            // the room from where it starts to that end.
            if (end < roomEnd && Math.max(laid.from, (laid.from + roomEnd - box.width) / 2 - lean) + box.width - (ink?.right ?? 0) > end + FINE) {
              if (box.width <= end - laid.from + FINE) { roomEnd = end; count.byRows += 1; byRows.set(here, (byRows.get(here) ?? 0) + 1); }
              else if (yielded) [roomFrom, roomEnd] = [end - box.width, end];
            }
            if (rivet) { count.byRivet += 1; byRivet.set(here, (byRivet.get(here) ?? 0) + 1); rivetIn.set(name, (rivetIn.get(name) ?? 0) + 1); after.rivetGround = Math.min(after.rivetGround, stud - (box.x + box.width - (ink?.right ?? 0))); }
            else if (stud < to! && !yielded) pastRivet.set(`${here}: ${box.width.toFixed(1)} px wide, the room to the rivet ${(stud - laid.from).toFixed(1)} px`, (pastRivet.get(`${here}: ${box.width.toFixed(1)} px wide, the room to the rivet ${(stud - laid.from).toFixed(1)} px`) ?? 0) + 1);
            // (A word the gap yields to fills its room: its box is the room, and is held so above.)
            const off = yielded ? 0 : box.x + box.width / 2 + lean - (roomFrom + roomEnd) / 2;
            after.off = Math.max(after.off, Math.abs(off));
            if (Math.abs(off) > WHOLE_PX) roomFaults.push(`${who}: pushed by the rule, the middle of its ink stands ${off.toFixed(2)} px from the middle of the room between the rule's gap (${laid.from.toFixed(1)}) and the end of its plate's face (${to!.toFixed(1)}${rivet ? `; a rivet in its rows, the face clear to ${stud.toFixed(1)}` : ''}); it starts at ${box.x.toFixed(1)}, ${box.width.toFixed(1)} px wide, its ink ${inked.toFixed(1)}, the face clear in its capitals' rows to ${end.toFixed(1)}`);
            wordMid = roomFrom + (roomEnd - roomFrom) / 2;
            wordEnd = roomEnd;
          }
        }
        // The line under the word, and every other word of the plate: clear of the rule.
        items.forEach((other, i) => {
          if (other === item || other.kind !== 'text' || other.icon !== undefined || plateOf(items, i, of) !== plate) return;
          count.lines += 1;
          const line = drawn.find((node) => node.label === `word:${other.text}`);
          if (line === undefined) { faults.push(`${who}: the line "${other.text}" is not drawn`); return; }
          if (line.x < laid.from - WHOLE_PX) faults.push(`${who}: the line "${other.text}" starts at ${line.x}, on the socket or the rule (${laid.from})`);
          if (line.x + line.width > right(on) + WHOLE_PX) faults.push(`${who}: the line "${other.text}" ends outside its plate`);
          // The line goes with its word: the two stand over one another as the layout lays them (each is placed on a whole px).
          // The one of the two that is moved less went as far as its own room lets it, or it is a fault.
          // THE ROOM AFTER THE RULE: the line under a pushed word that stands in that room, laid on its word's middle and not made smaller by its own room: its ink's middle on the room's too.
          // A line its own room after the rule makes smaller fills that room from the rule's gap to its end (as before the order); it is counted and named, not judged.
          let byInk = false;
          if (wordMid !== null && other.align === 'center' && Math.abs(mid(other.rect).x - mid(item.rect).x) < WHOLE_PX) {
            const lineFit = fitOf.get(other.text) ?? 1;
            if (lineFit < 1 - FINE) {
              count.fittedLines += 1;
              const what = `${here}, the line "${other.text}": made ${(lineFit * 100).toFixed(1)} percent of its size by its own room after the rule (${laid.from.toFixed(1)} to ${right(other.rect).toFixed(1)}), which it fills; its middle ${(line.x + line.width / 2 - wordMid).toFixed(1)} px from its word's room's`;
              fitted.set(what, (fitted.get(what) ?? 0) + 1);
            } else if (line.x + line.width / 2 < wordMid && Math.abs(line.x + line.width - right(other.rect)) <= WHOLE_PX) {
              // A LINE ITS OWN ROOM HOLDS BACK (row O3220, the plates grown for a second line): at its size, it ends at its own room's end and so stands left of the room's
              // middle; no line ends past the room the planning gives it. Counted and named, not judged by its ink; the clause after this one holds that it went as far as its room lets it.
              count.ownRoomLines += 1;
              const what = `${here}, the line "${other.text}": at its size, it ends at its own room's end (${right(other.rect).toFixed(1)}); its middle ${(line.x + line.width / 2 - wordMid).toFixed(1)} px from its word's room's`;
              ownRoom.set(what, (ownRoom.get(what) ?? 0) + 1);
            } else {
              count.heldLines += 1;
              byInk = true;
              const lineOff = line.x + line.width / 2 + leanOf(other.text, other.sizePx * lineFit, other.weight) - wordMid;
              after.lineOff = Math.max(after.lineOff, Math.abs(lineOff));
              if (Math.abs(lineOff) > WHOLE_PX) roomFaults.push(`${who}: the line "${other.text}" under the pushed word: the middle of its ink stands ${lineOff.toFixed(2)} px from the middle of the room after the rule (the word ${box.x.toFixed(1)} and ${box.width.toFixed(1)} wide in a room to ${right(item.rect).toFixed(1)}, the line ${line.x.toFixed(1)} and ${line.width.toFixed(1)} wide in a room ${other.rect.x.toFixed(1)} to ${right(other.rect).toFixed(1)})`);
            }
          }
          // THE LINE THE RULE PUSHES UNDER A WORD IT DOES NOT (the first button of the iPad's Main Menu at Text 150: the word stands clear of the rule on its own room, the
          // line under it is the wider): the order of the room is the same (the lead's, Dec 8, 2026, 12:16 AM MT: "the ink's middle of a pushed word, and of the line under
          // it, on the middle of the room between rule plus gap and the end of the plate's face"; 1:54 AM, (b): the rivet ends the room). The two go together, so the room
          // ends at what is painted on the face in the rows of EITHER; the line is set in its middle, no further right than its own room's end. A line its own room
          // makes smaller, and one the room to the face's end does not hold, are laid as before and not judged here.
          const pushedAlone = !pushed && faceEnd !== null && item.align === 'center' && other.align === 'center' && Math.abs(mid(other.rect).x - mid(item.rect).x) < WHOLE_PX
            && other.rect.x + (other.rect.width - line.width) / 2 < laid.from - FINE && (fitOf.get(other.text) ?? 1) >= 1 - FINE && line.width <= Math.min(right(other.rect), faceEnd) - laid.from + FINE;
          if (pushedAlone) {
            // Judged here by their ink on one middle, the two are not judged again by their boxes as laid (the planning's rooms of a grown plate stand half a point apart; row O3220).
            byInk = true;
            const where = `${held.screen}, ${here}`;
            pushedLines.set(where, (pushedLines.get(where) ?? 0) + 1);
            const stud = Math.min(studIn(...capRows(box, item.sizePx * fit, item.weight)), studIn(...capRows(line, other.sizePx, other.weight)));
            const lean = leanOf(other.text, other.sizePx, other.weight);
            const faced = stud < faceEnd! && line.width <= stud - laid.from + FINE ? stud : faceEnd!;
            const roomEnd = Math.min(faced, 2 * (right(other.rect) + lean) - laid.from - line.width);
            const want = (laid.from + roomEnd) / 2;
            const lineOff = line.x + line.width / 2 + lean - want;
            const wordOff = box.x + box.width / 2 + leanOf(item.text, item.sizePx * fit, item.weight) - want;
            lineRoom.off = Math.max(lineRoom.off, Math.abs(lineOff));
            lineRoom.moved = Math.max(lineRoom.moved, Math.abs(line.x - wordFrom(other.rect, laid.from, line.width, other.align)));
            if (Math.abs(lineOff) > WHOLE_PX) lineFaults.push(`${who}: the line "${other.text}" the rule pushes under a word it does not: the middle of its ink stands ${lineOff.toFixed(2)} px from the middle of the room between the rule's gap (${laid.from.toFixed(1)}) and ${roomEnd.toFixed(1)} (the face ends at ${faceEnd!.toFixed(1)}, clear of what is painted on it in the two lines' rows to ${Number.isFinite(stud) ? stud.toFixed(1) : 'its end'}); the line ${line.x.toFixed(1)} and ${line.width.toFixed(1)} wide in a room ${other.rect.x.toFixed(1)} to ${right(other.rect).toFixed(1)}`);
            // The word goes with it: on the same middle, or as far as its own room and that room let it.
            const wordRoom = Math.min(right(item.rect), faced);
            if (Math.abs(wordOff) > WHOLE_PX && !(wordOff < 0 && right(box) >= wordRoom - WHOLE_PX)) lineFaults.push(`${who}: the word over the line "${other.text}" the rule pushes: the middle of its ink stands ${wordOff.toFixed(2)} px from the middle of the line's room (${want.toFixed(1)}), and it has room left (it ends at ${right(box).toFixed(1)}, its room at ${wordRoom.toFixed(1)})`);
            else lineRoom.wordOff = Math.max(lineRoom.wordOff, Math.abs(wordOff));
          }
          const apartToday = other.rect.x + other.rect.width / 2 - (item.rect.x + item.rect.width / 2);
          const apart = line.x + line.width / 2 - (box.x + box.width / 2);
          const lineOwn = other.rect.x + (other.rect.width - line.width) / 2;
          if (Math.abs(box.x - own) > WHOLE_PX || Math.abs(line.x - lineOwn) > WHOLE_PX) count.led += 1;
          // (A line judged above by its ink on the room's middle stands over its word by their ink, not by their boxes as laid: the two are laid within a px of one middle.)
          if (!byInk && Math.abs(apart - apartToday) > WHOLE_PX + FINE) {
            const [less, room] = line.x - lineOwn < box.x - own ? [{ x: line.x, width: line.width }, other.rect] : [box, item.rect];
            // It went as far as the room after the rule lets it: to the end of the plate's face where that room holds it, else to its own room's end.
            const ends = [right(room), ...(holdsIt(less.width) ? [Math.min(right(room), to!)] : []), ...(wordEnd !== null && less === box ? [wordEnd] : [])];
            // A line its own room after the rule makes smaller fills that room, from the rule's gap to its end, whatever room its word stands in the middle of (row O3220: on a
            // plate grown for a second line the word's rows end its room before the line's own ends).
            const fills = (fitOf.get(other.text) ?? 1) < 1 - FINE && Math.abs(line.x - laid.from) <= WHOLE_PX && Math.abs(line.x + line.width - right(other.rect)) <= WHOLE_PX;
            if (fills || ends.some((one) => Math.abs(less.x + less.width - one) <= WHOLE_PX)) count.parted += 1;
            else faults.push(`${who}: the line "${other.text}" stands ${apart.toFixed(1)} px from its word's middle, ${apartToday.toFixed(1)} as laid, and the one moved less has room left`);
          }
        });
        // Nothing else of the plate (a picture, a badge, a mark drawn between the plate and its word) lies under the socket or the rule.
        items.forEach((other, i) => {
          if (other.kind === 'text' || i <= items.indexOf(plate) || i >= items.indexOf(item) || !holds(on, other.rect)) return;
          if (meets(other.rect, laid.seat) || meets(other.rect, laid.rule)) { count.under += 1; faults.push(`${who}: ${other.piece?.part ?? other.kind} of the plate lies under the socket or the rule`); }
        });
      }
      painter.destroy();
    }
    console.log(`the seat (${whose}): ${walked.length} files of ${[...windows].sort().join(', ')}; ${count.plates} buttons seated in ${count.files} files (${count.grown} grown by their plate's width, ${count.edges} rules on an edge), ${count.lines} lines under a word, ${count.led} of them moved with their word by the rule, ${count.parted} of those parted from it at their own room's end; ${count.moved} words moved from their own middle, ${count.smaller} words made smaller by the seat (the least to ${least.toFixed(3)} of its size today), ${count.smallerToday} already made smaller today; ${faults.length} faults`);
    console.log(`the seat's room after the rule: ${count.pushed} words pushed by the rule; ${count.held} of them stand in the room between the rule's gap and the end of the plate's face (moved at most ${after.moved.toFixed(1)} px from where the room to their box's end laid them; their ink's middle at most ${after.off.toFixed(2)} px from the room's; ${count.heldLines} lines under them, at most ${after.lineOff.toFixed(2)} px; ${count.onRivet} on a rivet, the least ground to one ${Number.isFinite(after.ground) ? after.ground.toFixed(1) : 'not told'} px; ${count.byRivet} stand in the room a rivet in their rows leaves); ${count.pushed - count.held} are laid as before (that room does not hold them at their size); ${count.fittedLines} lines under them are made smaller by their own room, as before, and fill it`);
    for (const [where, n] of [...byRivet].sort()) console.log(`the seat's room: BY A RIVET ${where}: ${n} files`);
    for (const [where, n] of [...pushedLines].sort()) console.log(`the seat's room: LINE PUSHED ALONE ${where}: ${n} files`);
    console.log(`the seat's room: ${[...pushedLines.values()].reduce((sum, n) => sum + n, 0)} lines the rule pushes under a word it does not: their ink's middle at most ${lineRoom.off.toFixed(2)} px from their room's, their words' ${lineRoom.wordOff.toFixed(2)} px; moved at most ${lineRoom.moved.toFixed(1)} px from where the room to their own end laid them; ${lineFaults.length} faults`);
    for (const line of lineFaults.slice(0, LINE_FAULTS_LOGGED)) console.log(`the seat's room: LINE FAULT ${line}`);
    console.log(`the seat's room: the least clear ground is ${after.ground.toFixed(1)} px, in ${after.groundAt}; in a room a rivet ends, ${Number.isFinite(after.rivetGround) ? after.rivetGround.toFixed(1) : 'none'}`);
    for (const [where, n] of [...pastRivet].sort()) console.log(`the seat's room: NOT HELD BEFORE THE RIVET ${where}: ${n} files`);
    for (const [where, n] of [...fitted].sort()) console.log(`the seat's room: LINE FITTED ${where}: ${n} files`);
    for (const [where, n] of [...yieldedAt].sort()) console.log(`the seat's room: THE GAP YIELDS (${count.yielded} in all) ${where}: ${n} files`);
    for (const [where, n] of [...byRows].sort()) console.log(`the seat's room: BY ITS OWN ROWS (${count.byRows} in all) ${where}: ${n} files`);
    for (const [where, n] of [...ownRoom].sort()) console.log(`the seat's room: LINE HELD BACK BY ITS OWN ROOM (${count.ownRoomLines} in all) ${where}: ${n} files`);
    for (const [where, n] of [...cases].sort()) console.log(`the seat's room: PUSHED ${where}: ${n} files`);
    for (const [where, n] of [...notHeld].sort()) console.log(`the seat's room: NOT HELD ${where}: ${n} files`);
    for (const [where, size] of [...sizes].sort()) console.log(`the seat: SIZE ${where}: ${size}`);
    for (const line of smaller) console.log(`the seat: SMALLER ${line}`);
    for (const line of outOfSight) console.log(`the seat: OUT OF SIGHT AT REST ${line}`);
    for (const line of faults.slice(0, 40)) console.log(`the seat: FAULT ${line}`);
    for (const line of roomFaults.slice(0, 40)) console.log(`the seat's room: FAULT ${line}`);
    roomWalk = { faults: roomFaults, pushed: count.pushed, held: count.held, heldIn, rivetIn, pastRivet: [...pastRivet.keys()], lineFaults, pushedLines };
    expect(windows.size).toBe(4);
    expect(count.plates).toBeGreaterThan(0);
    expect(faults).toEqual([]);
  }, SEAT_WALK_MS);

  it('THE ROOM AFTER THE RULE: every word the rule pushes, that the room between the rule\'s gap and the end of its plate\'s face holds at its size, has the middle of its ink within a px of that room\'s middle, the line under it too, and no ink on a rivet (read in the walk above)', () => {
    expect(roomWalk, 'the walk above did not end').not.toBeNull();
    expect(roomWalk!.pushed).toBeGreaterThan(0);
    expect(roomWalk!.held).toBeGreaterThan(0);
    expect(roomWalk!.faults).toEqual([]);
  }, SEAT_WALK_MS);

  it('the two cases of that order are among them: the first button of the sideways phone\'s Main Menu at Text 100, on the gold plate and on the second tab\'s dead plate', () => {
    expect(roomWalk, 'the walk above did not end').not.toBeNull();
    for (const name of ROOM_CASES) {
      expect(noted.some((held) => `${held.screen}/${held.name}` === name), `${name} is a file of the notes`).toBe(true);
      expect(roomWalk!.heldIn.get(name) ?? 0, name).toBeGreaterThan(0);
      expect(roomWalk!.faults.filter((fault) => fault.startsWith(`${name}:`)), name).toEqual([]);
    }
  }, SEAT_WALK_MS);

  it('THE RIVET ENDS THE ROOM AT EVERY TEXT SIZE: the gold case of that order at Text 100 stands in the room a rivet ends, and no pushed word is left in the room to the face\'s end because the room to the rivet does not hold it', () => {
    expect(roomWalk, 'the walk above did not end').not.toBeNull();
    expect(roomWalk!.rivetIn.get(ROOM_CASES[0]!) ?? 0, ROOM_CASES[0]).toBeGreaterThan(0);
    expect(roomWalk!.pastRivet).toEqual([]);
  }, SEAT_WALK_MS);

  it('A LINE THE RULE PUSHES UNDER A WORD IT DOES NOT: the two go together, the middle of the line\'s ink within a px of the middle of the room between the rule\'s gap and the end of the plate\'s face (a rivet in the rows of either line ends it), no further right than the line\'s own room, and the word on the same middle or at its room\'s end (read in the walk above)', () => {
    expect(roomWalk, 'the walk above did not end').not.toBeNull();
    expect([...roomWalk!.pushedLines.values()].reduce((sum, n) => sum + n, 0)).toBeGreaterThan(0);
    expect({ count: roomWalk!.lineFaults.length, first: roomWalk!.lineFaults.slice(0, LINE_FAULTS_SHOWN) }).toEqual({ count: 0, first: [] });
  }, SEAT_WALK_MS);

  it('on every other carried screen (Pause, Level up, the Store, Upgrades, the confirms: the same plates with an icon and no note) no socket and no rule is drawn, and the kit is not asked for the socket\'s picture', () => {
    const { register, whose } = seated();
    const of = seatOf(register)!;
    const RULE = `${of.part}:rule`;
    const others = all.filter((held) => !screens.includes(held.screen));
    const astray: string[] = [];
    let carrying = 0;
    for (const held of others) {
      asked.clear();
      fits = [];
      const made = composed(held, register);
      carrying += made.items.filter((item, at) => item.kind === 'text' && item.icon?.side === 'left' && plateOf(made.items, at, of) !== null).length;
      const painter = new Painter(kitOf(register));
      painter.show(made, null, null);
      const drawn = drawnOf(painter.root as unknown as Node);
      const seats = drawn.filter((node) => node.label === of.part || node.label === RULE).length;
      if (seats > 0 || asked.has(addressOf(of.row.file))) astray.push(`${held.screen}/${held.name}: ${seats} sockets and rules${asked.has(addressOf(of.row.file)) ? ', the socket\'s picture asked for' : ''}`);
      painter.destroy();
    }
    console.log(`the seat (${whose}): ${others.length} files of the other ${new Set(others.map((held) => held.screen)).size} screens; ${carrying} words carry an icon at their left on a plate of the seat's with no note; ${astray.length} files with a seat astray`);
    for (const line of astray.slice(0, 20)) console.log(`the seat: ASTRAY ${line}`);
    expect(others.length).toBeGreaterThan(0);
    expect(astray).toEqual([]);
  }, SEAT_WALK_MS);
});
