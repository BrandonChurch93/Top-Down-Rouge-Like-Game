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
import { addressOf, COMMITTED, readRegister, wellOf, type KitRegister, type Piece, type SeatWord } from '../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import type { Kit } from '../../src/ui/paint';
import { growOf, HAIR_PX, seatIn, seatOf, type SeatOf } from '../../src/ui/seat';
import { layoutWindow, referenceInsets, referenceSize } from '../../src/ui/window-rule';
import type { Family, Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { lineWidth } from './fit/measure';
import { everyElement, layoutsOf, screenFolders, type Held } from './fit/walk';

/** The time the walk of every file of the four screens may take, in ms: each is composed and painted once or twice. A test's patience, not a number of the game. */
const SEAT_WALK_MS = 240_000;
/** What a drawn place may differ by from its sum, in px: the word is laid on whole pixels. */
const WHOLE_PX = 1;
const FINE = 1e-6;

/** The note of a plate whose icon has no seat, and the plate it names (research/round7/compose: "STAND-IN on `button.iron`: the icon ... has no seat at the plate's left end with a rule after it"). */
const NOTE = /STAND-IN on `([^`]+)`: the icon `([^`]+)` has no seat at the plate's left end with a rule after it/;
/** A button the note stands on: its plate, its icon, and its word (the element's own, or its first child's that carries the icon). */
interface Noted { plate: string; icon: string; text: string }
const textOf = (el: LayoutElement): string | null => (el.text !== undefined ? el.text : el.text_key !== undefined ? words(el.text_key, el.vars) : el.name_id !== undefined ? nameOf(el.name_id) : null);
function notedOf(held: Held): Noted[] {
  const out: Noted[] = [];
  for (const { el } of everyElement(held.file)) {
    const said = NOTE.exec((el as unknown as { note?: string }).note ?? '');
    if (said === null) continue;
    const bearer = el.icon !== undefined ? el : (el.children ?? []).find((child) => child.icon !== undefined);
    out.push({ plate: said[1]!, icon: said[2]!, text: (bearer !== undefined ? textOf(bearer) : null) ?? '' });
  }
  return out;
}
const noteOf = (held: Held): string[] => notedOf(held).map((one) => one.plate);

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
    if (part === undefined) return;
    const laying = all.filter((held) => everyElement(held.file).some(({ el }) => (el as unknown as { part?: string }).part === part)).map((held) => `${held.screen}/${held.name}`);
    console.log(`the seat: ${laying.length} carried files lay \`${part}\` themselves`);
    for (const name of laying) expect(noted.map((held) => `${held.screen}/${held.name}`), `${name} lays the seat and still says it has none`).not.toContain(name);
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
    const count = { files: 0, plates: 0, lines: 0, moved: 0, smaller: 0, smallerToday: 0, under: 0, led: 0, parted: 0, edges: 0, grown: 0 };
    const EDGE = `${of.part}:edge`;
    const windows = new Set<string>();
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
        const laid = seatIn(on, of, HAIR_PX);
        const who = `${name}: "${item.text}"`;
        if (growOf(of.seat, on) > 1) count.grown += 1;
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
        if (icon !== undefined && item.icon !== undefined) sizes.set(`${held.file.shape}, ${item.icon.piece.part} on ${(plate.kind !== 'text' ? plate.piece?.part : undefined) ?? ''} ${on.height.toFixed(1)} px high`, `grown ${growOf(of.seat, on).toFixed(2)}, socket ${laid.seat.width.toFixed(1)} px, its left edge ${(laid.seat.x - on.x).toFixed(1)} px from the plate's, icon ${Math.max(icon.width, icon.height).toFixed(1)} px in it, ${item.icon.h.toFixed(1)} px as laid today`);
        const text = drawn.find((node, i) => i > at && node.label === `word:${item.text}`);
        if (text === undefined) { faults.push(`${who}: no word drawn after the socket`); continue; }
        const box: Rect = { x: text.x, y: text.y, width: text.width, height: text.height };
        if (box.x < right(laid.rule)) faults.push(`${who}: the word starts at ${box.x}, on the rule that ends at ${right(laid.rule)}`);
        if (box.x < laid.from - WHOLE_PX) faults.push(`${who}: the word starts at ${box.x}, nearer the rule than its gap (${laid.from})`);
        if (right(box) > right(on) + WHOLE_PX) faults.push(`${who}: the word ends at ${right(box)}, outside its plate (${right(on)})`);
        if (box.y < on.y - WHOLE_PX || bottom(box) > bottom(on) + WHOLE_PX) faults.push(`${who}: the word stands over or under its plate`);
        const fit = fitOf.get(item.text) ?? 1;
        const was = today.get(item.text) ?? 1;
        if (was < 1) count.smallerToday += 1;
        if (fit < was - FINE) { count.smaller += 1; least = Math.min(least, fit / was); smaller.push(`${name} "${item.text}" to ${(fit / was).toFixed(3)}`); }
        const own = item.rect.x + (item.rect.width - box.width) / 2;
        if (Math.abs(box.x - own) > WHOLE_PX) count.moved += 1;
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
          const apartToday = other.rect.x + other.rect.width / 2 - (item.rect.x + item.rect.width / 2);
          const apart = line.x + line.width / 2 - (box.x + box.width / 2);
          const lineOwn = other.rect.x + (other.rect.width - line.width) / 2;
          if (Math.abs(box.x - own) > WHOLE_PX || Math.abs(line.x - lineOwn) > WHOLE_PX) count.led += 1;
          if (Math.abs(apart - apartToday) > WHOLE_PX + FINE) {
            const [less, room] = line.x - lineOwn < box.x - own ? [{ x: line.x, width: line.width }, other.rect] : [box, item.rect];
            if (Math.abs(less.x + less.width - right(room)) <= WHOLE_PX) count.parted += 1;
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
    for (const [where, size] of [...sizes].sort()) console.log(`the seat: SIZE ${where}: ${size}`);
    for (const line of smaller) console.log(`the seat: SMALLER ${line}`);
    for (const line of faults.slice(0, 40)) console.log(`the seat: FAULT ${line}`);
    expect(windows.size).toBe(4);
    expect(count.plates).toBeGreaterThan(0);
    expect(faults).toEqual([]);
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
