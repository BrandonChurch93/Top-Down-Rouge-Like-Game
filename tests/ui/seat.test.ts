// THE SEAT (the lead's ruling of Dec 5, 2026, 8:58 AM MT, "(b), BY THE PAINTER"; the kit's part `button.seat`,
// the kit builder's mail of 8:55 AM MT; the approved picture UI5-1, the Main menu's NEW RUN and SETTINGS): on a
// button's plate the icon stands in a round socket at the plate's left end, one upright gold rule after it, the
// word after the rule. The carried layouts lay the icon and the word as one centred group and say so in a note
// (219 files, "STAND-IN ... has no seat at the plate's left end with a rule after it"); they are the planning's
// and stay byte for byte, so the seat is a rule of how the painter draws a word that carries an icon on such a
// plate. THE BOUNDS of the ruling held here: (ii) every number of the seat is a word of the kit's row, read by
// name (`seat`: the plates it stands on, its places, the rule's, the rule's paint, the room before the word);
// (iii) the painter draws the seat only where the layout itself lays none in that plate; (v) where the register
// holds no seat, or its picture is not loaded, the plate is drawn as today. (i) and (iv) are held on the carried
// files, in tests/ui/seat-moments.test.ts.
// PICKS (the ruling names the places; these it does not): (a) a length of the seat is a share of the PLATE'S
// drawn height, the seat's middle on the plate's middle line (the kit builder's reading of UI5-1 is in shares of
// the button's height); (b) the word stays where its own room lays it while it stands clear of the rule by the
// seat's `gap` (UI5-1's NEW RUN stands about the plate's middle), else it lies by its `align` in the room after
// the rule, and it is always fitted in that room; (c) the socket and the rule take the icon's strength (a dead
// label's icon is dim); (d) only an icon at the LEFT of its word is seated; (e) the plate of a word is the last
// plate drawn before it whose box holds the word's middle. The made-up boxes, sizes, shares and colours of this
// file are no number of the game.
import './fit/limit-files';
import { beforeAll, describe, expect, it } from 'vitest';
import { groupOf, iconWidth, wordsRoom, type IconRoom } from '../../src/ui/beside';
import type { Beside, Item } from '../../src/ui/compose';
import { addressOf, lay, readRegister, type KitRegister, type Piece } from '../../src/ui/kit-register';
import type { Kit } from '../../src/ui/paint';
import edges from '../../src/ui/part-edges.json';
import { GAP_YIELDS, HAIR_PX, iconIn, lineFrom, seatIn, seatOf, seatTall, wordFrom } from '../../src/ui/seat';
import { faceEnds, wordInk } from '../../src/ui/strip-words';
import type { Rect } from '../../src/ui/window-rule';

const PLATE = 'made.plate';
const OTHER = 'made.other';
const SEAT = 'made.seat';
const ICON = 'icon.made_wide';
const TALL = 'icon.made_tall';
/** An icon the seat is not for. */
const COIN = 'icon.made_coin';
const SEAT_FILE = 'kit/made.seat.png';
const WORD = { on: [PLATE], icons: [ICON, TALL], across: 0.5, in: 0.7, icon: 0.6, rule_in: 1.1, rule_tall: 0.6, rule_thick: 0.025, rule_fill: '#b58a2e', gap: 0.1 };
const rows = (seat: unknown, more: object = {}): Record<string, unknown> => ({
  [PLATE]: { file: 'kit/made.plate.png', size: [300, 40], kind: 'plate', caps: [30, 40] },
  [OTHER]: { file: 'kit/made.other.png', size: [300, 40], kind: 'plate', caps: [30, 40] },
  [SEAT]: { file: SEAT_FILE, size: [120, 100], kind: 'piece', hold: 'menus', seat, ...more },
  [ICON]: { file: 'kit/made.wide.png', size: [120, 40], kind: 'piece' },
  [TALL]: { file: 'kit/made.tall.png', size: [40, 120], kind: 'piece' },
  [COIN]: { file: 'kit/made.coin.png', size: [120, 40], kind: 'piece' },
});
const read = readRegister({ version: 1, fonts: {}, parts: rows(WORD) });
const MADE: KitRegister = read.register;
/** The same register with no seat in it: an older pack. */
const NO_SEAT: KitRegister = readRegister({ version: 1, fonts: {}, parts: Object.fromEntries(Object.entries(rows(WORD)).filter(([name]) => name !== SEAT)) }).register;
const BOX: Rect = { x: 100, y: 60, width: 600, height: 80 };
/** A room cut in four: a quarter of a made plate's height, of a made word's spare room. */
const QUARTERS = 4;
const H = BOX.height;
const mid = (r: Rect): { x: number; y: number } => ({ x: r.x + r.width / 2, y: r.y + r.height / 2 });
const right = (r: Rect): number => r.x + r.width;
const near = (a: number, b: number, what = ''): void => expect(Math.abs(a - b), `${what} ${a} ${b}`).toBeLessThan(1e-9);

describe('the seat: its word on the kit\'s row', () => {
  it('(ii) a well-made `seat` is read with its row, without a fault, every number kept by its name', () => {
    expect(read.faults).toEqual([]);
    expect(MADE.parts[SEAT]!.seat).toEqual(WORD);
    const of = seatOf(MADE);
    expect(of?.part).toBe(SEAT);
    expect(of?.seat).toEqual(WORD);
    expect(of?.row).toBe(MADE.parts[SEAT]);
  });

  it('(v) a register that holds no row with a seat has none', () => {
    expect(seatOf(NO_SEAT)).toBeNull();
  });

  it('a row is never lost for its `seat`: a plate that says a `seat` of another kind (the kit\'s own four numbers of a plate) is read as the plate it is, the socket\'s row with an ill-made seat as the piece it is; the seat alone is not read, and it is said once', () => {
    const plain = readRegister({ version: 1, fonts: {}, parts: rows(WORD) });
    for (const bad of [[21, 61, 23, 133], 'seat', 3, [], null, { ...WORD, across: 0 }]) {
      const all = rows(WORD);
      const got = readRegister({ version: 1, fonts: {}, parts: { ...all, [PLATE]: { ...(all[PLATE] as object), seat: bad }, [OTHER]: { ...(all[OTHER] as object), seat: bad } } });
      for (const plate of [PLATE, OTHER]) {
        expect(got.register.parts[plate], `${plate} ${JSON.stringify(bad)}`).toEqual(plain.register.parts[plate]);
        expect(got.register.parts[plate]?.seat, plate).toBeUndefined();
      }
      expect(got.faults.length, JSON.stringify(bad)).toBe(2);
      // The socket's own seat is read as before: the plates' word is none of it.
      expect(seatOf(got.register)?.seat, JSON.stringify(bad)).toEqual(WORD);
      const socket = readRegister({ version: 1, fonts: {}, parts: rows(bad) });
      expect(socket.register.parts[SEAT], JSON.stringify(bad)).toEqual(readRegister({ version: 1, fonts: {}, parts: rows(undefined) }).register.parts[SEAT]);
      expect(socket.faults.length, JSON.stringify(bad)).toBe(1);
      expect(seatOf(socket.register), JSON.stringify(bad)).toBeNull();
    }
  });

  it('an ill-made `seat` is no seat and one fault, so the plate is drawn as today: each word wrong in turn, a word lacking, no object', () => {
    const wrong: [string, unknown][] = [['on', []], ['on', 'made.plate'], ['on', ['']], ['on', [3]], ['icons', []], ['icons', 'icon.made_wide'], ['icons', ['']], ['icons', [3]], ['rule_fill', ''], ['rule_fill', 3]];
    for (const word of ['across', 'in', 'icon', 'rule_in', 'rule_tall', 'rule_thick', 'gap']) for (const bad of [-1, 'a half', null, Number.NaN]) wrong.push([word, bad]);
    for (const word of ['across', 'icon', 'rule_tall', 'rule_thick']) wrong.push([word, 0]);
    for (const [word, bad] of wrong) {
      const got = readRegister({ version: 1, fonts: {}, parts: rows({ ...WORD, [word]: bad }) });
      expect(got.faults.length, `${word} ${String(bad)}`).toBe(1);
      expect(seatOf(got.register), `${word} ${String(bad)}`).toBeNull();
    }
    for (const word of Object.keys(WORD)) {
      const got = readRegister({ version: 1, fonts: {}, parts: rows(Object.fromEntries(Object.entries(WORD).filter(([name]) => name !== word))) });
      expect(got.faults.length, word).toBe(1);
      expect(seatOf(got.register), word).toBeNull();
    }
    for (const bad of ['seat', 3, [], null]) expect(readRegister({ version: 1, fonts: {}, parts: rows(bad) }).faults.length, String(bad)).toBe(1);
  });
});

describe('the seat: where it, its rule and the word stand on a plate', () => {
  const of = seatOf(MADE)!;

  it('the socket is `across` of the plate\'s height wide, in its picture\'s own shape, its middle `in` of the height from the plate\'s left end and on the plate\'s middle line', () => {
    const { seat } = seatIn(BOX, of, HAIR_PX);
    near(seat.width, WORD.across * H);
    near(seat.height, (seat.width * 100) / 120);
    near(mid(seat).x, BOX.x + WORD.in * H);
    near(mid(seat).y, mid(BOX).y);
  });

  it('the socket\'s shape is its picture less the bleed', () => {
    const bled = readRegister({ version: 1, fonts: {}, parts: rows(WORD, { bleed: { left: 10, top: 5, right: 10, bottom: 15 } }) });
    expect(bled.faults).toEqual([]);
    const { seat } = seatIn(BOX, seatOf(bled.register)!, HAIR_PX);
    near(seat.width, WORD.across * H);
    near(seat.height, (seat.width * 80) / 100);
  });

  it('the rule is upright: its middle `rule_in` of the height from the left end and on the middle line, `rule_tall` tall, `rule_thick` thick', () => {
    const { rule } = seatIn(BOX, of, HAIR_PX);
    near(rule.width, WORD.rule_thick * H);
    near(rule.height, WORD.rule_tall * H);
    near(mid(rule).x, BOX.x + WORD.rule_in * H);
    near(mid(rule).y, mid(BOX).y);
  });

  it('the rule is never thinner than a hair: on a low plate it is the hair wide, about the same middle', () => {
    const low: Rect = { ...BOX, height: 20 };
    const { rule } = seatIn(low, of, HAIR_PX);
    expect(WORD.rule_thick * low.height).toBeLessThan(HAIR_PX);
    near(rule.width, HAIR_PX);
    near(mid(rule).x, low.x + WORD.rule_in * low.height);
  });

  it('the rule stands after the socket, and the word may start `gap` of the height after the rule', () => {
    const { seat, rule, from } = seatIn(BOX, of, HAIR_PX);
    expect(rule.x).toBeGreaterThan(right(seat));
    near(from, right(rule) + WORD.gap * H);
  });

  it('the icon is drawn in the socket: `icon` of the socket\'s width at its widest or highest, its own shape kept, about the socket\'s middle', () => {
    const { seat } = seatIn(BOX, of, HAIR_PX);
    const side = WORD.icon * seat.width;
    for (const [shape, width, height] of [[3, side, side / 3], [1 / 3, side / 3, side], [1, side, side]] as const) {
      const icon = iconIn(seat, WORD.icon, shape);
      near(icon.width, width, 'width');
      near(icon.height, height, 'height');
      near(mid(icon).x, mid(seat).x);
      near(mid(icon).y, mid(seat).y);
    }
  });

  it('the word stays where its own room lays it while it stands clear of the rule, by every align', () => {
    const room: Rect = { x: 100, y: 60, width: 600, height: 80 };
    const from = 220;
    near(wordFrom(room, from, 200, 'center'), 300);
    near(wordFrom(room, from, 200, 'right'), 500);
    near(wordFrom(room, 90, 200, 'left'), 100);
  });

  it('a word that would stand on the rule lies by its align in the room after the rule', () => {
    const room: Rect = { x: 100, y: 60, width: 600, height: 80 };
    const from = 220;
    // Centred on its room it would start at 190, before the rule's end: it is centred between the rule and the room's end.
    near(wordFrom(room, from, 420, 'center'), from + (right(room) - from - 420) / 2);
    near(wordFrom(room, from, 200, 'left'), from);
    // Wider than the room after the rule: it starts where it may and hangs out at its far end, never over the rule.
    near(wordFrom(room, from, 500, 'center'), from);
    near(wordFrom(room, from, 500, 'right'), from);
  });

  // THE ROOM AFTER THE RULE ENDS WHERE THE PAINTER TELLS IT (the lead's order of Dec 8, 2026, 12:16 AM MT: "the ink's middle of a pushed word,
  // and of the line under it, on the middle of the room between rule plus gap and the end of the plate's face"): LEVEL SELECT on the sideways
  // phone's Main Menu stood in the middle between the rule and the plate's OUTER end, its last letter on the plate's rivet.
  it('a pushed word set in the middle stands in the middle between the rule and the end it is told, not its own room\'s end', () => {
    const room: Rect = { x: 100, y: 60, width: 600, height: 80 };
    const from = 220;
    const to = right(room) - 20;
    near(wordFrom(room, from, 420, 'center', to), from + (to - from - 420) / 2);
    // Set to the right it is clear of the rule and ends at its own room's end as before; set to the left it starts after the rule as before.
    near(wordFrom(room, from, 420, 'right', to), right(room) - 420);
    near(wordFrom(room, from, 420, 'left', to), from);
    // Wider than the room to that end: it starts where it may, never over the rule.
    near(wordFrom(room, from, 470, 'center', to), from);
  });

  it('a pushed word set in the middle is set by its ink: as far left as the middle of its ink stands right of the middle of its letters (`lean`)', () => {
    const room: Rect = { x: 100, y: 60, width: 600, height: 80 };
    const from = 220;
    const to = right(room) - 20;
    const lean = 3;
    near(wordFrom(room, from, 420, 'center', to, lean), from + (to - from - 420) / 2 - lean);
    near(wordFrom(room, from, 420, 'center', to, -lean), from + (to - from - 420) / 2 + lean);
    // Never over the rule for it, and no other align is moved by it.
    near(wordFrom(room, from, 460 - lean, 'center', to, lean), from);
    near(wordFrom(room, from, 420, 'right', to, lean), right(room) - 420);
    near(wordFrom(room, from, 420, 'left', to, lean), from);
  });

  it('a word that stands clear of the rule stays where its own room lays it, whatever end and lean it is told', () => {
    const room: Rect = { x: 100, y: 60, width: 600, height: 80 };
    // The rule ends before the room begins: by every align the word is clear of it.
    const from = 90;
    for (const align of ['left', 'center', 'right'] as const) for (const to of [right(room), right(room) - 20, right(room) - 200]) for (const lean of [0, 3]) near(wordFrom(room, from, 200, align, to, lean), wordFrom(room, Number.NEGATIVE_INFINITY, 200, align), `${align} ${to} ${lean}`);
    // Set in the middle it is clear of a rule that ends at 220 too.
    near(wordFrom(room, 220, 200, 'center', right(room) - 200, 3), 300);
  });

  it('a line goes with its word no further than the end it is told: it ends there, never past it', () => {
    const room: Rect = { x: 100, y: 100, width: 600, height: 30 };
    const from = 220;
    const to = right(room) - 20;
    // Moved 300 it would end at 800: it ends at the end told, 680.
    near(lineFrom(room, from, 200, 'center', 300, to), to - 200);
    near(lineFrom(room, from, 200, 'left', 1000, to), to - 200);
    // Moved 40 it ends at 540, short of that end: it goes as far as its word.
    near(lineFrom(room, from, 200, 'center', 40, to), 340);
    // A line whose word was not moved is laid as a word is, to that end.
    for (const align of ['left', 'center', 'right'] as const) for (const width of [100, 200, 420, 470]) near(lineFrom(room, from, width, align, 0, to, 3), wordFrom(room, from, width, align, to, 3), `${align} ${width}`);
  });

  it('the line under a word goes with its word: moved as far as the word was (`lead`), so the two stand over one another as the layout lays them', () => {
    const room: Rect = { x: 100, y: 100, width: 600, height: 30 };
    const from = 220;
    // Clear of the rule on its own room (it starts at 300); its word was pushed 40 to the right: so is the line.
    near(lineFrom(room, from, 200, 'center', 40), 340);
    near(lineFrom(room, from, 200, 'left', 150), 250);
    near(lineFrom(room, from, 200, 'right', 0), 500);
  });

  it('a line whose word was not moved is laid as a word is, by every align', () => {
    const room: Rect = { x: 100, y: 100, width: 600, height: 30 };
    for (const align of ['left', 'center', 'right'] as const) for (const width of [100, 200, 420, 500]) for (const from of [90, 220]) near(lineFrom(room, from, width, align, 0), wordFrom(room, from, width, align), `${align} ${width} ${from}`);
  });

  it('a line goes with its word no further than its own room lets it: it ends at its room\'s end, never outside', () => {
    const room: Rect = { x: 100, y: 100, width: 600, height: 30 };
    const from = 220;
    // Moved 300 it would end at 800, past its room's end at 700: it ends there.
    near(lineFrom(room, from, 200, 'center', 300), 500);
    near(lineFrom(room, from, 200, 'left', 1000), 500);
    near(lineFrom(room, from, 200, 'right', 1), 500);
  });

  it('a line that, moved with its word, would still stand on the rule, or is wider than the room after it, is laid as a word is', () => {
    const room: Rect = { x: 100, y: 100, width: 600, height: 30 };
    const from = 220;
    // Moved 40 it would start at 140, before the rule's end.
    near(lineFrom(room, from, 200, 'left', 40), wordFrom(room, from, 200, 'left'));
    // 500 wide in a room of 480 after the rule: it starts where it may and hangs out at its far end.
    for (const align of ['left', 'center', 'right'] as const) near(lineFrom(room, from, 500, align, 60), from, align);
  });
});

// KIT 41 (the kit builder's mail of Dec 5, 2026, 11:51 AM MT, on what the lead saw at 10:07 AM MT: the icon in its
// seat near the limit of reading on the wide window's one-line plate): three words more on the row, each read by
// name. `across_least`: the seat's least width as a share of the plate's drawn WIDTH (UI5-1 paints one socket
// down a column of plates of two heights); the seat GROWS by k = the greater of 1 and across_least x the plate's
// width over across x its height, and every length of the seat ALONG the plate is laid by it (`across`, `in`,
// `rule_in`, `rule_thick`, `rule_edge_thick`, `gap`); the rule's height is not. `rule_edge`, `rule_edge_thick`:
// a paint laid UNDER the rule, on the rule's middle, as tall as the rule, so a gold rule is read on a gold plate;
// it moves no word. A row without them is laid as before. PICKS (the mail names none): (f) the two words of the
// edge go together, one without the other is an ill-made seat; (g) an edge whose paint cannot be read is left
// out alone, the seat is drawn; (h) the edge is never thinner than the rule as drawn.
const MORE = { across_least: 0.07, rule_edge: '#261d14', rule_edge_thick: 0.06 };
const GROWN = { ...WORD, ...MORE };
describe('the seat grows by the plate\'s width, and its rule stands on an edge (KIT 41)', () => {
  const grown = readRegister({ version: 1, fonts: {}, parts: rows(GROWN) });
  const of = seatOf(grown.register)!;
  const plain = seatOf(MADE)!;
  /** A plate so wide for its height that the seat grows, and one so narrow that it does not. */
  const WIDE: Rect = { x: 100, y: 60, width: 900, height: 80 };
  const NARROW: Rect = { x: 100, y: 60, width: 400, height: 80 };
  const k = (box: Rect): number => Math.max(1, (MORE.across_least * box.width) / (WORD.across * box.height));

  it('the three words are read with the row, each kept by its name, without a fault', () => {
    expect(grown.faults).toEqual([]);
    expect(of.seat).toEqual(GROWN);
  });

  it('an ill-made word of the three is no seat and one fault: each wrong in turn, and one word of the edge without the other', () => {
    const wrong: [string, unknown][] = [['rule_edge', ''], ['rule_edge', 3], ['rule_edge', null]];
    for (const word of ['across_least', 'rule_edge_thick']) for (const bad of [-1, 0, 'a half', null, Number.NaN]) wrong.push([word, bad]);
    for (const [word, bad] of wrong) {
      const got = readRegister({ version: 1, fonts: {}, parts: rows({ ...GROWN, [word]: bad }) });
      expect(got.faults.length, `${word} ${String(bad)}`).toBe(1);
      expect(seatOf(got.register), `${word} ${String(bad)}`).toBeNull();
    }
    for (const word of ['rule_edge', 'rule_edge_thick']) {
      const got = readRegister({ version: 1, fonts: {}, parts: rows(Object.fromEntries(Object.entries(GROWN).filter(([name]) => name !== word))) });
      expect(got.faults.length, word).toBe(1);
      expect(seatOf(got.register), word).toBeNull();
    }
    // The growth alone, or the edge alone, is a well-made seat.
    for (const lacking of [['across_least'], ['rule_edge', 'rule_edge_thick']]) {
      const got = readRegister({ version: 1, fonts: {}, parts: rows(Object.fromEntries(Object.entries(GROWN).filter(([name]) => !lacking.includes(name)))) });
      expect(got.faults, lacking.join()).toEqual([]);
      expect(seatOf(got.register), lacking.join()).not.toBeNull();
    }
  });

  it('on a plate wide for its height the socket is `across_least` of the plate\'s WIDTH, and every length along the plate grows with it from the plate\'s left end', () => {
    expect(k(WIDE)).toBeGreaterThan(1);
    const h = WIDE.height;
    const { seat, rule, from } = seatIn(WIDE, of, HAIR_PX);
    near(seat.width, MORE.across_least * WIDE.width, 'socket');
    near(seat.height, (seat.width * 100) / 120, 'shape');
    near(mid(seat).x, WIDE.x + WORD.in * h * k(WIDE), 'in');
    near(mid(rule).x, WIDE.x + WORD.rule_in * h * k(WIDE), 'rule_in');
    near(rule.width, WORD.rule_thick * h * k(WIDE), 'rule_thick');
    near(from, right(rule) + WORD.gap * h * k(WIDE), 'gap');
  });

  it('the rule\'s height does not grow, and the seat and the rule stay on the plate\'s middle line', () => {
    const { seat, rule } = seatIn(WIDE, of, HAIR_PX);
    near(rule.height, WORD.rule_tall * WIDE.height);
    near(mid(rule).y, mid(WIDE).y);
    near(mid(seat).y, mid(WIDE).y);
  });

  it('on a plate where `across` of the height is already `across_least` of the width or more, the seat is laid as without the word', () => {
    expect((MORE.across_least * NARROW.width) / (WORD.across * NARROW.height)).toBeLessThan(1);
    const [now, before] = [seatIn(NARROW, of, HAIR_PX), seatIn(NARROW, plain, HAIR_PX)];
    expect(now.seat).toEqual(before.seat);
    expect(now.rule).toEqual(before.rule);
    expect(now.from).toBe(before.from);
  });

  it('a row without `across_least` never grows, however wide the plate', () => {
    const { seat } = seatIn(WIDE, plain, HAIR_PX);
    near(seat.width, WORD.across * WIDE.height);
  });

  it('the edge lies on the rule\'s middle, as tall as the rule, `rule_edge_thick` of the height wide, grown as the seat is', () => {
    for (const box of [WIDE, NARROW]) {
      const { rule, edge } = seatIn(box, of, HAIR_PX);
      expect(edge).not.toBeNull();
      near(edge!.width, MORE.rule_edge_thick * box.height * k(box), 'edge');
      near(edge!.height, rule.height);
      near(mid(edge!).x, mid(rule).x);
      near(mid(edge!).y, mid(rule).y);
    }
  });

  it('the edge moves no word: the word may start where it starts without the edge', () => {
    const bare = seatOf(readRegister({ version: 1, fonts: {}, parts: rows({ ...WORD, across_least: MORE.across_least }) }).register)!;
    for (const box of [WIDE, NARROW]) expect(seatIn(box, of, HAIR_PX).from).toBe(seatIn(box, bare, HAIR_PX).from);
  });

  it('a row without the edge\'s words has no edge', () => {
    expect(seatIn(WIDE, plain, HAIR_PX).edge).toBeNull();
  });

  it('the edge is never thinner than the rule as drawn: on a low plate where the rule is a hair, the edge is the hair wide at the least', () => {
    const low: Rect = { ...NARROW, width: 60, height: 10 };
    expect(k(low)).toBe(1);
    expect(MORE.rule_edge_thick * low.height * k(low)).toBeLessThan(HAIR_PX);
    const { rule, edge } = seatIn(low, of, HAIR_PX);
    near(edge!.width, rule.width);
  });
});

// A PLATE GROWN FOR A FURTHER LINE UNDER ITS WORD (the keeper's row O3220; my ruling as the seat's owner, Dec 11, 2026, 8:23 PM MT): the seat's lengths along the
// plate are reckoned from the plate's height less what the lines beyond the first under its word add. Held on the carried files and on plates made from them in
// tests/ui/seat-grown-plate.test.ts and tests/ui/seat-moments.test.ts; here the sums themselves, on made boxes.
describe('the seat on a plate grown for a further line under its word (O3220)', () => {
  const of = seatOf(MADE)!;
  /** A plate of a word and one line, and the same plate grown by `MORE_PX` for a second line under the first. */
  const MORE_PX = 30;
  const ONE: Rect = { x: 100, y: 60, width: 400, height: 80 };
  const TWO: Rect = { ...ONE, height: ONE.height + MORE_PX };
  const word: Rect = { x: ONE.x, y: ONE.y + 10, width: ONE.width, height: 30 };
  const first: Rect = { x: ONE.x, y: ONE.y + 44, width: ONE.width, height: 26 };
  const second: Rect = { ...first, y: first.y + MORE_PX };

  it('a plate of a word alone, or of a word and one line, is reckoned from its own height', () => {
    expect(seatTall(ONE, word, [])).toBe(ONE.height);
    expect(seatTall(ONE, word, [first])).toBe(ONE.height);
  });

  it('a plate with two lines under its word is reckoned from its height less what the second adds: from the foot of the first line to the foot of the last', () => {
    expect(seatTall(TWO, word, [first, second])).toBe(ONE.height);
    expect(seatTall(TWO, word, [second, first])).toBe(ONE.height);
  });

  it('a line that stands over the word (its middle above the word\'s foot) is no line under it', () => {
    const over: Rect = { ...first, y: word.y - first.height };
    expect(seatTall(TWO, word, [over, first])).toBe(TWO.height);
  });

  it('lines that would leave nothing of the plate leave it its own height', () => {
    const far: Rect = { ...first, y: first.y + TWO.height };
    expect(seatTall(TWO, word, [first, far])).toBe(TWO.height);
  });

  it('reckoned from that height, the socket, the rule\'s place and thickness and where the word may start are those of the plate without the line', () => {
    const [was, now] = [seatIn(ONE, of, HAIR_PX), seatIn(TWO, of, HAIR_PX, seatTall(TWO, word, [first, second]))];
    near(now.seat.x, was.seat.x, 'socket x');
    near(now.seat.width, was.seat.width, 'socket width');
    near(now.seat.height, was.seat.height, 'socket height');
    near(now.rule.x, was.rule.x, 'rule x');
    near(now.rule.width, was.rule.width, 'rule thick');
    near(now.from, was.from, 'from');
  });

  it('the socket and the rule stay on the GROWN plate\'s middle line, and the rule is as tall as its share of the grown plate: it parts every line of it', () => {
    const now = seatIn(TWO, of, HAIR_PX, ONE.height);
    near(mid(now.seat).y, mid(TWO).y);
    near(mid(now.rule).y, mid(TWO).y);
    near(now.rule.height, WORD.rule_tall * TWO.height);
  });

  it('told no height, the seat is reckoned from the plate\'s own, as it was', () => {
    expect(seatIn(TWO, of, HAIR_PX)).toEqual(seatIn(TWO, of, HAIR_PX, TWO.height));
    expect(seatIn(TWO, of, HAIR_PX).from).toBeGreaterThan(seatIn(TWO, of, HAIR_PX, ONE.height).from);
  });

  it('the gap after the rule yields a part of itself and never the half or more that would leave the word nearer the rule than the gap\'s far end', () => {
    expect(GAP_YIELDS).toBeGreaterThan(0);
    expect(GAP_YIELDS).toBeLessThanOrEqual(1 / 2);
  });
});

describe('the seat: what the painter draws', () => {
  type Pixi = typeof import('pixi.js');
  type Paint = typeof import('../../src/ui/paint');
  let pixi: Pixi;
  let paint: Paint;
  // Node has no canvas to measure a word on: the word is made unmeasured and told a size; the room it was fitted in is kept.
  const SIZE = { width: 120, height: 22 };
  let rooms: Rect[] = [];
  let Painter: Paint['ScreenPainter'];

  beforeAll(async () => {
    // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none.
    if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
    pixi = await import('pixi.js');
    paint = await import('../../src/ui/paint');
    Painter = class extends paint.ScreenPainter {
      protected override word(item: Item & { kind: 'text' }) {
        rooms.push(item.rect);
        const made = new pixi.Text({ text: item.text });
        made.label = item.text;
        Object.defineProperties(made, { width: { value: SIZE.width }, height: { value: SIZE.height } });
        return made;
      }
    };
  });

  const INK = { color: 0x123456, alpha: 0.8 };
  const ALPHA = 0.5;
  const ICON_H = 24;
  const GAP = 8;
  const TEXT = 'made up';
  const asked: string[] = [];
  const kitOf = (register: KitRegister, missing: readonly string[] = []): Kit => ({ register, texture: (address) => { asked.push(address); return missing.includes(address) ? undefined : pixi.Texture.WHITE; }, face: () => paint.STAND_IN_FACE, stamp: () => 1, ready: Promise.resolve(), faults: () => [] });
  const piece = (part: string): Piece => ({ part, pt: 1 });
  const plate = (part: string = PLATE, rect: Rect = BOX): Item => ({ kind: 'rect', rect, fill: null, stroke: null, strokeW: 0, radius: 0, alpha: 1, piece: piece(part) });
  const beside = (part: string = ICON, side: Beside['side'] = 'left'): Beside => ({ piece: piece(part), h: ICON_H, gap: GAP, side, alpha: ALPHA, ink: INK });
  const word = (icon: Beside | null = beside(), more: Partial<Item & { kind: 'text' }> = {}): Item => ({ kind: 'text', rect: BOX, text: TEXT, color: INK, sizePx: 20, weight: 700, align: 'center', valign: 'middle', lines: 1, lineHeight: 1, alpha: 1, ...(icon !== null ? { icon } : {}), ...more });
  const shown = (register: KitRegister, items: Item[], missing: readonly string[] = []) => {
    rooms = [];
    asked.length = 0;
    const painter = new Painter(kitOf(register, missing));
    painter.show({ items, controls: [], scrolls: [] }, null, null);
    return painter;
  };
  type Kid = { constructor: unknown; label: string; x: number; y: number; width: number; height: number; alpha: number; getLocalBounds(): { x: number; y: number; width: number; height: number } };
  const kids = (painter: { root: unknown }): Kid[] => (painter.root as { children: Kid[] }).children;
  const labels = (painter: { root: unknown }): string[] => kids(painter).map((kid) => kid.label);
  const RULE = `${SEAT}:rule`;
  const seated = (box: Rect = BOX) => seatIn(box, seatOf(MADE)!, HAIR_PX);
  /** A word and its icon as they are laid today: one group, by the word's align. */
  const today = (painter: { root: unknown }, room: Rect = BOX, part: string = ICON, side: Beside['side'] = 'left'): void => {
    const icon: IconRoom = { width: iconWidth(MADE, piece(part), ICON_H), height: ICON_H, gap: GAP, side };
    const at = groupOf(room, icon, SIZE, 'center', 'middle');
    expect(labels(painter)).not.toContain(RULE);
    expect(rooms).toEqual([wordsRoom(room, icon)]);
    const drawn = kids(painter).find((kid) => kid.label === part)!;
    near(drawn.x, at.icon.x);
    near(drawn.y, at.icon.y);
    near(drawn.width, at.icon.width);
    const text = kids(painter).find((kid) => kid.label === TEXT)!;
    expect([text.x, text.y]).toEqual([Math.round(at.words.x), Math.round(at.words.y)]);
  };

  it('a word with an icon on a plate of the seat\'s: the plate, then the socket, the icon, the rule and the word, in that order', () => {
    const painter = shown(MADE, [plate(), word()]);
    expect(labels(painter)).toEqual([PLATE, SEAT, ICON, RULE, TEXT]);
    expect(asked).toContain(addressOf(SEAT_FILE));
    painter.destroy();
  });

  it('the socket is drawn in the seat\'s box and the icon inside it, in the icon\'s own shape', () => {
    for (const part of [ICON, TALL]) {
      const painter = shown(MADE, [plate(), word(beside(part))]);
      const { seat } = seated();
      const socket = kids(painter).find((kid) => kid.label === SEAT)!;
      for (const [got, want] of [[socket.x, seat.x], [socket.y, seat.y], [socket.width, seat.width], [socket.height, seat.height]] as const) near(got, want, 'socket');
      const want = iconIn(seat, WORD.icon, iconWidth(MADE, piece(part), 1));
      const icon = kids(painter).find((kid) => kid.label === part)!;
      for (const [got, wanted] of [[icon.x, want.x], [icon.y, want.y], [icon.width, want.width], [icon.height, want.height]] as const) near(got, wanted, part);
      expect(icon.x).toBeGreaterThanOrEqual(seat.x);
      expect(icon.x + icon.width).toBeLessThanOrEqual(right(seat));
      expect(icon.y).toBeGreaterThanOrEqual(seat.y);
      expect(icon.y + icon.height).toBeLessThanOrEqual(seat.y + seat.height);
      painter.destroy();
    }
  });

  it('the rule is drawn in the rule\'s box, in the row\'s paint: a plain colour by a shape, a fading one by a picture of bytes', () => {
    const plain = shown(MADE, [plate(), word()]);
    const { rule } = seated();
    const drawn = kids(plain).find((kid) => kid.label === RULE)!;
    expect(drawn.constructor).toBe(pixi.Graphics);
    const box = drawn.getLocalBounds();
    for (const [got, want] of [[box.x, rule.x], [box.y, rule.y], [box.width, rule.width], [box.height, rule.height]] as const) near(got, want, 'rule');
    plain.destroy();
    const fading = readRegister({ version: 1, fonts: {}, parts: rows({ ...WORD, rule_fill: 'linear-gradient(180deg,#0000,#b58a2e 25%,#b58a2e 75%,#0000)' }) }).register;
    const painter = shown(fading, [plate(), word()]);
    const faded = kids(painter).find((kid) => kid.label === RULE)!;
    expect(faded.constructor).toBe(pixi.Sprite);
    for (const [got, want] of [[faded.x, rule.x], [faded.y, rule.y], [faded.width, rule.width], [faded.height, rule.height]] as const) near(got, want, 'faded rule');
    painter.destroy();
  });

  it('the word is fitted in the room after the rule and stands where its own room lays it while clear of the rule', () => {
    const painter = shown(MADE, [plate(), word()]);
    const { from } = seated();
    expect(rooms).toEqual([{ ...BOX, x: from, width: right(BOX) - from }]);
    const text = kids(painter).find((kid) => kid.label === TEXT)!;
    // 120 wide, centred on a room 600 wide from 100: it starts at 340, clear of the rule.
    expect(text.x).toBe(Math.round(wordFrom(BOX, from, SIZE.width, 'center')));
    expect(text.x).toBe(Math.round(BOX.x + (BOX.width - SIZE.width) / 2));
    expect(text.y).toBe(Math.round(BOX.y + (BOX.height - SIZE.height) / 2));
    painter.destroy();
  });

  it('on a narrow plate the word lies after the rule and inside the plate', () => {
    const narrow: Rect = { ...BOX, width: 240 };
    const painter = shown(MADE, [plate(PLATE, narrow), word(beside(), { rect: narrow })]);
    const { from, rule } = seated(narrow);
    const text = kids(painter).find((kid) => kid.label === TEXT)!;
    expect(text.x).toBe(Math.round(wordFrom(narrow, from, SIZE.width, 'center')));
    expect(text.x).toBeGreaterThanOrEqual(Math.floor(from));
    expect(text.x).toBeGreaterThan(right(rule));
    expect(text.x + SIZE.width).toBeLessThanOrEqual(right(narrow));
    painter.destroy();
  });

  it('a word that is one line of a taller plate: the socket and the rule stand on the PLATE\'S middle line, by the plate\'s height', () => {
    const line: Rect = { ...BOX, height: BOX.height / 2 };
    const painter = shown(MADE, [plate(), word(beside(), { rect: line })]);
    const { seat } = seated();
    const socket = kids(painter).find((kid) => kid.label === SEAT)!;
    near(socket.y + socket.height / 2, mid(BOX).y);
    near(socket.width, seat.width);
    expect(kids(painter).find((kid) => kid.label === TEXT)!.y).toBe(Math.round(line.y + (line.height - SIZE.height) / 2));
    painter.destroy();
  });

  it('the plate of a word is the last plate drawn before it that holds its middle', () => {
    const under: Rect = { x: 0, y: 0, width: 900, height: 400 };
    const painter = shown(MADE, [plate(PLATE, under), plate(), word()]);
    const socket = kids(painter).find((kid) => kid.label === SEAT)!;
    near(socket.x, seated().seat.x);
    painter.destroy();
  });

  it('(c) the socket and the rule take the icon\'s strength', () => {
    const painter = shown(MADE, [plate(), word()]);
    for (const label of [SEAT, ICON, RULE]) expect(kids(painter).find((kid) => kid.label === label)!.alpha, label).toBe(ALPHA);
    painter.destroy();
  });

  it('(iii) where the layout itself lays a seat in the plate the painter draws none: one socket, no rule, the word and its icon as today', () => {
    const laid: Rect = { x: BOX.x + 10, y: BOX.y + 20, width: 40, height: 40 };
    const painter = shown(MADE, [plate(), { ...plate(SEAT, laid) }, word()]);
    expect(labels(painter)).toEqual([PLATE, SEAT, ICON, TEXT]);
    today(painter);
    painter.destroy();
  });

  it('(iii) a seat the layout lays in another plate does not take this plate\'s', () => {
    const far: Rect = { x: BOX.x, y: BOX.y + 300, width: BOX.width, height: BOX.height };
    const painter = shown(MADE, [plate(PLATE, far), plate(SEAT, { x: far.x + 10, y: far.y + 20, width: 40, height: 40 }), plate(), word()]);
    expect(labels(painter).filter((label) => label === RULE).length).toBe(1);
    expect(labels(painter).filter((label) => label === SEAT).length).toBe(2);
    painter.destroy();
  });

  it('(v) a register with no seat: the plate, the icon and the word as today', () => {
    const painter = shown(NO_SEAT, [plate(), word()]);
    expect(labels(painter)).toEqual([PLATE, ICON, TEXT]);
    today(painter);
    painter.destroy();
  });

  it('(v) the seat\'s picture not loaded: asked of the kit, and the word and its icon as today', () => {
    const painter = shown(MADE, [plate(), word()], [addressOf(SEAT_FILE)]);
    expect(asked).toContain(addressOf(SEAT_FILE));
    expect(labels(painter)).toEqual([PLATE, ICON, TEXT]);
    today(painter);
    painter.destroy();
  });

  it('(v) a rule whose paint cannot be read: as today', () => {
    const unread = readRegister({ version: 1, fonts: {}, parts: rows({ ...WORD, rule_fill: 'gold' }) }).register;
    const painter = shown(unread, [plate(), word()]);
    expect(labels(painter)).toEqual([PLATE, ICON, TEXT]);
    today(painter);
    painter.destroy();
  });

  it('a word with an icon on no plate, or on a plate that is not the seat\'s, is drawn as today', () => {
    const bare = shown(MADE, [word()]);
    expect(labels(bare)).toEqual([ICON, TEXT]);
    today(bare);
    bare.destroy();
    const other = shown(MADE, [plate(OTHER), word()]);
    expect(labels(other)).toEqual([OTHER, ICON, TEXT]);
    today(other);
    other.destroy();
    const away = shown(MADE, [plate(PLATE, { ...BOX, y: BOX.y + 300 }), word()]);
    expect(labels(away)).toEqual([PLATE, ICON, TEXT]);
    away.destroy();
  });

  it('an icon the seat is not for (not one of its `icons`) on a plate of the seat\'s is one group with its word as today, the line under it too, and the kit is not asked for the socket', () => {
    const painter = shown(MADE, [plate(), word(beside(COIN))]);
    expect(labels(painter)).toEqual([PLATE, COIN, TEXT]);
    today(painter, BOX, COIN);
    expect(asked).not.toContain(addressOf(SEAT_FILE));
    painter.destroy();
    const half: Rect = { ...BOX, height: BOX.height / 2 };
    const low: Rect = { ...BOX, y: BOX.y + BOX.height / 2, height: BOX.height / 2 };
    const two = shown(MADE, [plate(), word(beside(COIN), { rect: half }), { ...(word(null, { rect: low }) as Item & { kind: 'text' }), text: 'made under' }]);
    expect(labels(two)).not.toContain(SEAT);
    expect(rooms[rooms.length - 1]).toEqual(low);
    expect(asked).not.toContain(addressOf(SEAT_FILE));
    two.destroy();
  });

  it('(d) an icon on the right of its word or over it is not seated', () => {
    for (const side of ['right', 'top'] as const) {
      const painter = shown(MADE, [plate(), word(beside(ICON, side))]);
      expect(labels(painter), side).not.toContain(SEAT);
      expect(labels(painter), side).not.toContain(RULE);
      painter.destroy();
    }
  });

  // THE LINE UNDER THE WORD (UI5-1's RESUME: the socket and the rule stand left of both lines of the plate).
  const UNDER = 'made under';
  const lower = (rect: Rect, more: Partial<Item & { kind: 'text' }> = {}): Item => ({ ...(word(null, { rect, ...more }) as Item & { kind: 'text' }), text: UNDER });
  const upper: Rect = { ...BOX, height: BOX.height / 2 };
  const below: Rect = { ...BOX, y: BOX.y + BOX.height / 2, height: BOX.height / 2 };

  it('a word with no icon on a seated plate (the line under the word) is fitted in the room after the rule and stays where its own room lays it while clear of the rule', () => {
    const painter = shown(MADE, [plate(), word(beside(), { rect: upper }), lower(below)]);
    const { from } = seated();
    expect(labels(painter)).toEqual([PLATE, SEAT, ICON, RULE, TEXT, UNDER]);
    expect(rooms).toEqual([{ ...upper, x: from, width: right(upper) - from }, { ...below, x: from, width: right(below) - from }]);
    const text = kids(painter).find((kid) => kid.label === UNDER)!;
    expect(text.x).toBe(Math.round(below.x + (below.width - SIZE.width) / 2));
    expect(text.y).toBe(Math.round(below.y + (below.height - SIZE.height) / 2));
    painter.destroy();
  });

  it('the line under a word that the rule pushed goes with it: moved as far as its word, wherever it stands in the list', () => {
    // The word's own room is the plate's left part: centred there it would start before the rule's end, and it is pushed right. The line's room is the whole plate: it is clear of the rule where it lies.
    const left: Rect = { ...upper, width: 260 };
    const { from } = seated();
    const own = left.x + (left.width - SIZE.width) / 2;
    const lead = wordFrom(left, from, SIZE.width, 'center') - own;
    expect(own).toBeLessThan(from);
    expect(lead).toBeGreaterThan(1);
    for (const first of [true, false]) {
      const pair = [word(beside(), { rect: left }), lower(below)];
      const painter = shown(MADE, [plate(), ...(first ? pair : pair.reverse())]);
      const text = kids(painter).find((kid) => kid.label === UNDER)!;
      expect(text.x, String(first)).toBe(Math.round(below.x + (below.width - SIZE.width) / 2 + lead));
      expect(text.x, String(first)).toBe(Math.round(lineFrom(below, from, SIZE.width, 'center', lead)));
      // The word itself is drawn once, where the rule pushed it.
      expect(kids(painter).filter((kid) => kid.label === TEXT).map((kid) => kid.x), String(first)).toEqual([Math.round(own + lead)]);
      painter.destroy();
    }
  });

  it('the line under the word that would stand on the socket or the rule lies after the rule, by every align, wherever it stands in the list', () => {
    const narrow: Rect = { ...BOX, width: 240 };
    const top: Rect = { ...narrow, height: narrow.height / 2 };
    const low: Rect = { ...narrow, y: narrow.y + narrow.height / 2, height: narrow.height / 2 };
    for (const align of ['left', 'center', 'right'] as const) for (const first of [true, false]) {
      const pair = [word(beside(), { rect: top }), lower(low, { align })];
      const painter = shown(MADE, [plate(PLATE, narrow), ...(first ? pair : pair.reverse())]);
      const { from, rule } = seated(narrow);
      const text = kids(painter).find((kid) => kid.label === UNDER)!;
      expect(text.x, `${align} ${first}`).toBe(Math.round(wordFrom(low, from, SIZE.width, align)));
      expect(text.x).toBeGreaterThan(right(rule));
      expect(text.x + SIZE.width).toBeLessThanOrEqual(right(narrow));
      painter.destroy();
    }
  });

  it('(v) the line under a word that is not seated (no seat in the register, the picture not loaded, a seat the layout lays, an icon on the right) is laid as today', () => {
    const laidBy: Item = { kind: 'rect', rect: seated().seat, fill: null, stroke: null, strokeW: 0, radius: 0, alpha: 1, piece: piece(SEAT) };
    const cases: [KitRegister, Item[], readonly string[]][] = [
      [NO_SEAT, [plate(), word(beside(), { rect: upper }), lower(below)], []],
      [MADE, [plate(), word(beside(), { rect: upper }), lower(below)], [addressOf(SEAT_FILE)]],
      [MADE, [plate(), laidBy, word(beside(), { rect: upper }), lower(below)], []],
      [MADE, [plate(), word(beside(ICON, 'right'), { rect: upper }), lower(below)], []],
      [MADE, [plate(), lower(below)], []],
    ];
    for (const [register, items, missing] of cases) {
      const painter = shown(register, items, missing);
      expect(labels(painter)).not.toContain(RULE);
      expect(rooms[rooms.length - 1]).toEqual(below);
      painter.destroy();
    }
  });

  it('a word that stands on a thing drawn over a plate (a panel over a covered button) is not the plate\'s: with its icon it is one group as today, with none it is laid as today', () => {
    const panel: Item = { kind: 'rect', rect: { x: BOX.x + 200, y: BOX.y - 50, width: 300, height: 300 }, fill: INK, stroke: null, strokeW: 0, radius: 0, alpha: 1 };
    const over: Rect = { x: BOX.x + 220, y: BOX.y + 10, width: 260, height: 40 };
    const OVER = 'made over';
    const overWord = (icon: Beside | null): Item => ({ ...(word(icon, { rect: over }) as Item & { kind: 'text' }), text: OVER });
    for (const icon of [beside(), null]) {
      const painter = shown(MADE, [plate(), word(), panel, overWord(icon)]);
      // The button under the panel keeps its seat; the panel's word has none and is not moved for the button's.
      expect(labels(painter).filter((label) => label === SEAT || label === RULE)).toEqual([SEAT, RULE]);
      expect(rooms[rooms.length - 1]).toEqual(icon === null ? over : wordsRoom(over, { width: iconWidth(MADE, piece(ICON), ICON_H), height: ICON_H, gap: GAP, side: 'left' }));
      painter.destroy();
    }
  });

  it('a word with no icon on a plate of the seat\'s has no socket and no rule', () => {
    const painter = shown(MADE, [plate(), word(null)]);
    expect(labels(painter)).toEqual([PLATE, TEXT]);
    painter.destroy();
  });

  // KIT 41: the edge under the rule, and the seat grown by the plate's width.
  const EDGE = `${SEAT}:edge`;
  const WIDE_PLATE: Rect = { x: 100, y: 60, width: 900, height: 80 };
  const grownOf = (seat: object = GROWN): KitRegister => readRegister({ version: 1, fonts: {}, parts: rows(seat) }).register;

  it('(KIT 41) a seat with an edge: the plate, the socket, the icon, the EDGE, then the rule over it, and the word', () => {
    const painter = shown(grownOf(), [plate(), word()]);
    expect(labels(painter)).toEqual([PLATE, SEAT, ICON, EDGE, RULE, TEXT]);
    painter.destroy();
  });

  it('(KIT 41) the edge is drawn in its box, in the row\'s paint (a plain colour by a shape, a fading one by a picture of bytes), at the icon\'s strength', () => {
    const register = grownOf();
    const { edge } = seatIn(BOX, seatOf(register)!, HAIR_PX);
    const plain = shown(register, [plate(), word()]);
    const drawn = kids(plain).find((kid) => kid.label === EDGE)!;
    expect(drawn.constructor).toBe(pixi.Graphics);
    expect(drawn.alpha).toBe(ALPHA);
    const box = drawn.getLocalBounds();
    for (const [got, want] of [[box.x, edge!.x], [box.y, edge!.y], [box.width, edge!.width], [box.height, edge!.height]] as const) near(got, want, 'edge');
    plain.destroy();
    const painter = shown(grownOf({ ...GROWN, rule_edge: 'linear-gradient(#0000,#261d14,#0000)' }), [plate(), word()]);
    const faded = kids(painter).find((kid) => kid.label === EDGE)!;
    expect(faded.constructor).toBe(pixi.Sprite);
    expect(faded.alpha).toBe(ALPHA);
    for (const [got, want] of [[faded.x, edge!.x], [faded.y, edge!.y], [faded.width, edge!.width], [faded.height, edge!.height]] as const) near(got, want, 'faded edge');
    painter.destroy();
  });

  it('(KIT 41, pick g) an edge whose paint cannot be read is left out alone: the socket, the icon, the rule and the word are drawn', () => {
    const painter = shown(grownOf({ ...GROWN, rule_edge: 'dark' }), [plate(), word()]);
    expect(labels(painter)).toEqual([PLATE, SEAT, ICON, RULE, TEXT]);
    painter.destroy();
  });

  it('(KIT 41) on a plate wide for its height the socket, the icon and the rule are drawn grown, and the word is fitted after the grown rule', () => {
    const register = grownOf();
    const laid = seatIn(WIDE_PLATE, seatOf(register)!, HAIR_PX);
    expect(laid.seat.width).toBeGreaterThan(seated(WIDE_PLATE).seat.width);
    const painter = shown(register, [plate(PLATE, WIDE_PLATE), word(beside(), { rect: WIDE_PLATE })]);
    const socket = kids(painter).find((kid) => kid.label === SEAT)!;
    for (const [got, want] of [[socket.x, laid.seat.x], [socket.y, laid.seat.y], [socket.width, laid.seat.width], [socket.height, laid.seat.height]] as const) near(got, want, 'socket');
    const want = iconIn(laid.seat, GROWN.icon, iconWidth(register, piece(ICON), 1));
    const icon = kids(painter).find((kid) => kid.label === ICON)!;
    for (const [got, wanted] of [[icon.x, want.x], [icon.y, want.y], [icon.width, want.width], [icon.height, want.height]] as const) near(got, wanted, 'icon');
    const rule = kids(painter).find((kid) => kid.label === RULE)!.getLocalBounds();
    near(rule.x, laid.rule.x, 'rule');
    near(rule.width, laid.rule.width, 'rule');
    expect(rooms[rooms.length - 1]!.x).toBe(laid.from);
    painter.destroy();
  });

  // THE ROOM AFTER THE RULE ENDS AT THE PLATE'S FACE (the lead's order of Dec 8, 2026, 12:16 AM MT; src/ui/paint.ts `roomAfter`). The plate is made up, under the name of a
  // plate whose face the table tells (src/ui/part-edges.json): the painter reads the face's end by that name.
  const FACED = Object.entries((edges as unknown as { parts: Record<string, { face?: number[]; flat_ends?: number[] }> }).parts).find(([, row]) => row.face !== undefined && row.flat_ends !== undefined)![0];
  const facedRegister = (): KitRegister => {
    const all = rows({ ...WORD, on: [FACED] });
    const got = readRegister({ version: 1, fonts: {}, parts: { ...all, [FACED]: all[PLATE] } });
    expect(got.faults).toEqual([]);
    return got.register;
  };
  /** The end of the face of the made plate on a box, as the painter is told it. */
  const faceEnd = (register: KitRegister, box: Rect): number => faceEnds(lay(register, piece(FACED), box), box)!.right;
  /** How far the middle of the made word's ink stands right of the middle of its letters. */
  const leanOf = (): number => { const ink = wordInk(TEXT, (word() as Item & { kind: 'text' }).sizePx, (word() as Item & { kind: 'text' }).weight); return ink === null ? 0 : (ink.left - ink.right) / 2; };

  it('a word the rule pushes stands in the middle between the rule and the inner rim of its plate\'s face, by its ink, where the table tells the face', () => {
    const register = facedRegister();
    const narrow: Rect = { ...BOX, width: 260 };
    const { from } = seatIn(narrow, seatOf(register)!, HAIR_PX);
    const to = faceEnd(register, narrow);
    // The face ends inside the plate, and the word (120 wide) is held between the rule and that end; on its own room it would start before the rule's end.
    expect(to).toBeLessThan(right(narrow) - 1);
    expect(to - from).toBeGreaterThan(SIZE.width);
    expect(narrow.x + (narrow.width - SIZE.width) / 2).toBeLessThan(from);
    const painter = shown(register, [plate(FACED, narrow), word(beside(), { rect: narrow })]);
    const text = kids(painter).find((kid) => kid.label === TEXT)!;
    expect(text.x).toBe(Math.round(from + (to - from - SIZE.width) / 2 - leanOf()));
    expect(text.x).not.toBe(Math.round(wordFrom(narrow, from, SIZE.width, 'center')));
    // Its ink's middle within a pixel of the middle of that room.
    expect(Math.abs(text.x + SIZE.width / 2 + leanOf() - (from + to) / 2)).toBeLessThanOrEqual(1 / 2);
    painter.destroy();
  });

  it('the line under a pushed word goes with it to that room: the two share its middle, and neither ends past the face\'s end', () => {
    const register = facedRegister();
    const narrow: Rect = { ...BOX, width: 260 };
    // The two in the plate's middle rows, where nothing is painted on the made plate's face (its corners are; the clause after this one).
    const top: Rect = { ...narrow, y: narrow.y + narrow.height / QUARTERS, height: narrow.height / QUARTERS };
    const low: Rect = { ...narrow, y: narrow.y + narrow.height / 2, height: narrow.height / QUARTERS };
    const { from } = seatIn(narrow, seatOf(register)!, HAIR_PX);
    const to = faceEnd(register, narrow);
    for (const first of [true, false]) {
      const pair = [word(beside(), { rect: top }), lower(low)];
      const painter = shown(register, [plate(FACED, narrow), ...(first ? pair : pair.reverse())]);
      const text = kids(painter).find((kid) => kid.label === TEXT)!;
      const line = kids(painter).find((kid) => kid.label === UNDER)!;
      const lineInk = wordInk(UNDER, (word() as Item & { kind: 'text' }).sizePx, (word() as Item & { kind: 'text' }).weight);
      const lineLean = lineInk === null ? 0 : (lineInk.left - lineInk.right) / 2;
      expect(Math.abs(text.x + SIZE.width / 2 + leanOf() - (from + to) / 2), String(first)).toBeLessThanOrEqual(1 / 2);
      expect(Math.abs(line.x + SIZE.width / 2 + lineLean - (from + to) / 2), String(first)).toBeLessThanOrEqual(1 / 2);
      expect(text.x + SIZE.width, String(first)).toBeLessThanOrEqual(to);
      expect(line.x + SIZE.width, String(first)).toBeLessThanOrEqual(to);
      painter.destroy();
    }
  });

  it('THE LINES OF A PLATE STAND IN ONE ROOM: a thing painted on the face in the rows of the line under ends the room of the word over it too, and the two share the middle of the room it leaves', () => {
    const register = facedRegister();
    const narrow: Rect = { ...BOX, width: 260 };
    // The line under in the plate's lower half: its rows reach those where the made plate's face is painted on (its corner), the word's do not.
    const top: Rect = { ...narrow, height: narrow.height / 2 };
    const low: Rect = { ...narrow, y: narrow.y + narrow.height / 2, height: narrow.height / 2 };
    const { from } = seatIn(narrow, seatOf(register)!, HAIR_PX);
    const to = faceEnd(register, narrow);
    for (const first of [true, false]) {
      const pair = [word(beside(), { rect: top }), lower(low)];
      const painter = shown(register, [plate(FACED, narrow), ...(first ? pair : pair.reverse())]);
      const text = kids(painter).find((kid) => kid.label === TEXT)!;
      const line = kids(painter).find((kid) => kid.label === UNDER)!;
      const lineInk = wordInk(UNDER, (word() as Item & { kind: 'text' }).sizePx, (word() as Item & { kind: 'text' }).weight);
      const lineLean = lineInk === null ? 0 : (lineInk.left - lineInk.right) / 2;
      const [wordMid, lineMid] = [text.x + SIZE.width / 2 + leanOf(), line.x + SIZE.width / 2 + lineLean];
      // One middle for the two, and it is the middle of a room that ends before the face's end: more than a px left of the middle of the room to that end.
      expect(Math.abs(wordMid - lineMid), String(first)).toBeLessThanOrEqual(1);
      expect(wordMid, String(first)).toBeLessThan((from + to) / 2 - 1);
      expect(lineMid, String(first)).toBeLessThan((from + to) / 2 - 1);
      expect(text.x, String(first)).toBeGreaterThanOrEqual(from);
      expect(line.x, String(first)).toBeGreaterThanOrEqual(from);
      painter.destroy();
    }
  });

  it('THE ROOM IS THE PLATE\'S, NOT THE LINE\'S OWN: a pushed word whose own room ends before the face\'s end is set in the middle of the room between the rule and the face\'s end all the same', () => {
    const register = facedRegister();
    const narrow: Rect = { ...BOX, width: 260 };
    const { from } = seatIn(narrow, seatOf(register)!, HAIR_PX);
    const to = faceEnd(register, narrow);
    const spare = to - from - SIZE.width;
    expect(spare).toBeGreaterThan(QUARTERS * QUARTERS);
    // Its own room, about the plate's middle, ends a quarter of the spare room before the face's end: set in the middle of the room to the face's end, the word ends inside it.
    const short = right(narrow) - (to - spare / QUARTERS);
    const own: Rect = { ...narrow, x: narrow.x + short, width: narrow.width - 2 * short };
    expect(own.x + (own.width - SIZE.width) / 2).toBeLessThan(from);
    expect(right(own) - from).toBeGreaterThan(SIZE.width);
    const painter = shown(register, [plate(FACED, narrow), word(beside(), { rect: own })]);
    const text = kids(painter).find((kid) => kid.label === TEXT)!;
    expect(text.x).toBe(Math.round(from + (to - from - SIZE.width) / 2 - leanOf()));
    expect(text.x).not.toBe(Math.round(wordFrom(own, from, SIZE.width, 'center', right(own), leanOf())));
    expect(text.x + SIZE.width).toBeLessThanOrEqual(right(own));
    painter.destroy();
  });

  it('and no further right than its own room ends: where the middle of that room would lay its last letter past its own room, it ends at its own room\'s end', () => {
    const register = facedRegister();
    const narrow: Rect = { ...BOX, width: 260 };
    const { from } = seatIn(narrow, seatOf(register)!, HAIR_PX);
    const to = faceEnd(register, narrow);
    const spare = to - from - SIZE.width;
    // Its own room ends three quarters of the spare room before the face's end: the middle of the room to that end would lay it a quarter of the spare room past its own.
    const short = right(narrow) - (to - (spare * (QUARTERS - 1)) / QUARTERS);
    const own: Rect = { ...narrow, x: narrow.x + short, width: narrow.width - 2 * short };
    expect(own.x + (own.width - SIZE.width) / 2).toBeLessThan(from);
    expect(right(own) - from).toBeGreaterThan(SIZE.width);
    expect(from + (to - from - SIZE.width) / 2 - leanOf() + SIZE.width).toBeGreaterThan(right(own) + 1);
    const painter = shown(register, [plate(FACED, narrow), word(beside(), { rect: own })]);
    const text = kids(painter).find((kid) => kid.label === TEXT)!;
    expect(Math.abs(text.x + SIZE.width - right(own))).toBeLessThanOrEqual(1);
    expect(text.x).toBeGreaterThanOrEqual(from);
    painter.destroy();
  });

  it('a word clear of the rule on a plate with a face stays where its own room lays it', () => {
    const register = facedRegister();
    const painter = shown(register, [plate(FACED), word()]);
    const text = kids(painter).find((kid) => kid.label === TEXT)!;
    expect(text.x).toBe(Math.round(BOX.x + (BOX.width - SIZE.width) / 2));
    painter.destroy();
  });

  it('a pushed word that the room between the rule and the face\'s end does not hold at its size is laid as before: to its own room\'s end, by its letters, and no smaller', () => {
    const register = facedRegister();
    // The plate as narrow as leaves the room to the face's end one px short of the word.
    const open: Rect = { ...BOX, width: 260 };
    const spare = faceEnd(register, open) - seatIn(open, seatOf(register)!, HAIR_PX).from - SIZE.width;
    const narrow: Rect = { ...BOX, width: open.width - spare - 1 };
    const { from } = seatIn(narrow, seatOf(register)!, HAIR_PX);
    const to = faceEnd(register, narrow);
    expect(to - from).toBeLessThan(SIZE.width);
    expect(right(narrow) - from).toBeGreaterThan(SIZE.width);
    const painter = shown(register, [plate(FACED, narrow), word(beside(), { rect: narrow })]);
    const text = kids(painter).find((kid) => kid.label === TEXT)!;
    expect(text.x).toBe(Math.round(wordFrom(narrow, from, SIZE.width, 'center')));
    expect(rooms).toEqual([{ ...narrow, x: from, width: right(narrow) - from }]);
    painter.destroy();
  });
});
