// THE WORDS THE PASS CAPITALS ON PLATES DID NOT MARK, one clause a test (src/ui/strip-words.ts `capsOnPlates`), on things
// made here: no word of the game is read, and of its files one table alone, src/ui/face-ink.json: the rise and the fall
// of a line, for the yardstick as the painter lays it. The rule of the lead (Dec 7, 2026, 1:00 PM MT), for Brandon's
// first point of Dec 5 ("Pretty much everything is misaligned inside of its container"): "every word judged on a
// container stands with the middle of its capitals body within 2 px of the middle of the painted face of its container,
// up and down and across ...; where a plate carries two lines, the lines taken together". His rulings of 1:05 PM MT:
// (A) "a word that the pass capitals on plates does not mark is marked and laid by its capitals; a block of lines by the
// top of its first capitals and its last baseline"; (B) "the lift for a tail is capped at 2 px"; (C) "a word that shares
// its plate with a picture stands in the middle of the room the picture leaves; that room is its container".
// The same rule on the built page, by the pixels: tests/ui/words-middle-page-check.mjs.
import { describe, expect, it } from 'vitest';
import type { Item } from '../../src/ui/compose';
import ink from '../../src/ui/face-ink.json';
import { baseUnder, capsOf, capsOnPlates, lineBase, TAIL_CLEAR_PX, TAIL_LIFT_MOST_PX } from '../../src/ui/strip-words';
import type { PlateWords } from '../../src/ui/strip-words';

/** A test of made things alone: no pack and no picture is read, and no loop is ridden. */
const LIMIT_MS = 60_000;
type Text = Item & { kind: 'text' };
type Thing = Exclude<Item, { kind: 'text' }>;
interface Rect { x: number; y: number; width: number; height: number }
const SIZE = 40;
const WEIGHT = 700;
const CAPS = capsOf(SIZE, WEIGHT)!;
const LINE = ink as unknown as { rise: number; fall: number };
const PAINT = { color: 0xffffff, alpha: 1 };

const word = (text: string, rect: Rect, more: Partial<Text> = {}): Text => ({
  kind: 'text', rect, text, color: PAINT, sizePx: SIZE, weight: WEIGHT, align: 'center', valign: 'middle', lines: 1, lineHeight: 1.2, alpha: 1, unit: 1, caps: true, ...more,
});
const thing = (part: string, rect: Rect): Thing => ({ kind: 'rect', rect, fill: null, stroke: null, strokeW: 0, radius: 0, alpha: 1, piece: { part, pt: 1 } });
/** The kit as the pass asks it: `plates` are plates of the kit, each with its lit flat face; every other thing is a picture or a frame. */
const kit = (plates: Map<Item, { top: number; foot: number } | null>): PlateWords => ({
  screen: 'made', plate: (item) => plates.has(item), well: () => false, dead: () => false, face: (item) => plates.get(item) ?? null, ground: () => null, ends: () => null,
  across: (item) => ({ left: item.rect.x, right: item.rect.x + item.rect.width }),
});
const middle = (r: Rect): number => r.y + r.height / 2;
const PLATE: Rect = { x: 100, y: 100, width: 600, height: 80 };
const whole = (r: Rect): { top: number; foot: number } => ({ top: r.y, foot: r.y + r.height });

describe('a word that the pass capitals on plates does not mark is marked and laid by its capitals (the ruling (A))', () => {
  it('two words side by side on one plate are both given back to be laid by their capitals', () => {
    const plate = thing('made.plate', PLATE);
    const left = word('ABC', { ...PLATE, width: PLATE.width / 2 });
    const right = word('DEF', { ...PLATE, x: PLATE.x + PLATE.width / 2, width: PLATE.width / 2 });
    const back = capsOnPlates([plate, left, right], kit(new Map([[plate, whole(PLATE)]])));
    expect(back).toEqual([left, right]);
  }, LIMIT_MS);

  it('a bare word, on no thing, and a word with no letter and no figure are not given back', () => {
    const plate = thing('made.plate', PLATE);
    const bare = word('ABC', { x: 100, y: 400, width: 300, height: 60 });
    const dash = word('\u2014', { ...PLATE, width: PLATE.width / 2 });
    const other = word('DEF', { ...PLATE, x: PLATE.x + PLATE.width / 2, width: PLATE.width / 2 });
    expect(capsOnPlates([plate, dash, other, bare], kit(new Map([[plate, whole(PLATE)]])))).toEqual([other]);
  }, LIMIT_MS);

  it('a word of one line set at the top of a box one line high, on a thing, is given back; in a box of two lines it is not', () => {
    const plate = thing('made.plate', { ...PLATE, height: 400 });
    const faces = new Map([[plate, whole(plate.rect)]]);
    // A word beside it on the plate, so that the pass has a mark to judge at all.
    const marked = word('GHI', { x: 100, y: 400, width: 300, height: 60 });
    const one = word('ABC', { x: 100, y: 120, width: 300, height: SIZE * 1.2 }, { valign: 'top', caps: undefined });
    expect(capsOnPlates([plate, one, marked], kit(faces))).toContain(one);
    const two = word('ABC', { x: 100, y: 120, width: 300, height: SIZE * 1.2 * 2 }, { valign: 'top', caps: undefined });
    expect(capsOnPlates([plate, two, marked], kit(faces))).not.toContain(two);
  }, LIMIT_MS);

  it('a block of two lines on a thing is moved so that its ink, the first capitals top to the last baseline, stands about the middle its box had', () => {
    const frame = thing('made.frame', { x: 100, y: 100, width: 600, height: 300 });
    const box: Rect = { x: 200, y: 150, width: 400, height: 200 };
    const block = word('ABC DEF', box, { lines: 2, told: ['ABC', 'DEF'], caps: undefined });
    capsOnPlates([frame, block], kit(new Map()));
    const line = SIZE * 1.2;
    // As the painter lays it: the two lines' boxes in the middle of the word's box, the first baseline `baseUnder` under the block's top.
    const base = block.rect.y + (box.height - 2 * line) / 2 + baseUnder(line, { rise: Math.round(LINE.rise * SIZE), fall: Math.round(LINE.fall * SIZE), unit: 1 });
    const [top, foot] = [base - (Math.round(CAPS) + 1), base + line];
    expect(block.rect.y).not.toBe(box.y);
    expect(Math.abs((top + foot) / 2 - middle(box))).toBeLessThan(1e-6);
  }, LIMIT_MS);

  it('a block of three lines set at the top of a box as high as its three lines, the one word on its thing, stands by its ink about the middle of its box; in a higher box, or beside another word, it is left as laid', () => {
    const line = SIZE * 1.2;
    const frame = thing('made.frame', { x: 100, y: 100, width: 600, height: 300 });
    const told = ['ABC', 'DEF', 'GHI'];
    // The box as high as the three lines, and half a unit over (the carry lays on half units): top, foot and middle are one place.
    for (const [valign, spare] of [['top', 0], ['top', 0.5], ['bottom', 0], ['bottom', 0.5]] as const) {
      const box: Rect = { x: 200, y: 150, width: 400, height: told.length * line + spare };
      const block = word(told.join(' '), box, { valign, lines: told.length, told, caps: undefined });
      capsOnPlates([frame, block], kit(new Map()));
      // As the painter lays it: the lines from the top of the word's box, or up from its foot; the first baseline `baseUnder` under the block's top.
      const base = block.rect.y + (valign === 'top' ? 0 : spare) + baseUnder(line, { rise: Math.round(LINE.rise * SIZE), fall: Math.round(LINE.fall * SIZE), unit: 1 });
      const [top, foot] = [base - (Math.round(CAPS) + 1), base + (told.length - 1) * line];
      expect(block.rect.y, `${valign}, ${spare} over`).not.toBe(box.y);
      expect(Math.abs((top + foot) / 2 - middle(box)), `${valign}, ${spare} over`).toBeLessThan(1e-6);
    }
    // A box that holds more than its lines sets a place: the block at its top is left there.
    const high: Rect = { x: 200, y: 150, width: 400, height: (told.length + 1) * line };
    const headed = word(told.join(' '), high, { valign: 'top', lines: told.length, told, caps: undefined });
    capsOnPlates([frame, headed], kit(new Map()));
    expect(headed.rect.y).toBe(high.y);
    // Beside another word on the thing it is one of a column's lines, laid by the file: left there.
    const tight: Rect = { x: 200, y: 110, width: 400, height: told.length * line };
    const first = word(told.join(' '), tight, { valign: 'top', lines: told.length, told, caps: undefined });
    const second = word('JKL', { x: 200, y: 330, width: 400, height: line }, { valign: 'top', caps: undefined });
    capsOnPlates([frame, first, second], kit(new Map()));
    expect(first.rect.y).toBe(tight.y);
  }, LIMIT_MS);
});

describe('the lift for a tail is capped (the ruling (B))', () => {
  // The face ends on the baseline's row: a tail kept clear of it would ask for more rows than the rule gives.
  const LOW = { top: PLATE.y + 4, foot: middle(PLATE) + CAPS / 2 };

  it('a word with a tail, alone on a plate whose lit face ends just under its line, is lifted by the most the rule allows and no further', () => {
    const plate = thing('made.plate', PLATE);
    const tailed = word('Agy', PLATE);
    capsOnPlates([plate, tailed], kit(new Map([[plate, LOW]])));
    expect(tailed.caps).toBe(true);
    expect(tailed.lift).toBe(TAIL_LIFT_MOST_PX);
  }, LIMIT_MS);

  it('a word of capitals alone on the same plate takes no lift', () => {
    const plate = thing('made.plate', PLATE);
    const flat = word('ABC', PLATE);
    capsOnPlates([plate, flat], kit(new Map([[plate, LOW]])));
    expect(flat.lift ?? 0).toBe(0);
  }, LIMIT_MS);
});

describe('a word that shares its thing with a picture stands in the middle of the room the picture leaves (the ruling (C))', () => {
  const ROUND: Rect = { x: 100, y: 100, width: 160, height: 160 };
  const UNDER: Rect = { x: 159, y: 200, width: 42, height: 42 };

  it('a figure over a picture on a thing whose face the table does not tell: the room runs from the rim the picture keeps at the foot, at the top, to the picture', () => {
    const round = thing('made.round', ROUND);
    const figure = word('7', { ...ROUND, height: 100 });
    capsOnPlates([round, figure, thing('made.picture', UNDER)], kit(new Map()));
    const rim = ROUND.y + ROUND.height - (UNDER.y + UNDER.height);
    expect(middle(figure.rect)).toBe((ROUND.y + rim + UNDER.y) / 2);
  }, LIMIT_MS);

  it('a word under a picture on a plate whose face the table tells: the room runs from the picture to the foot of the face', () => {
    const plate = thing('made.plate', { ...PLATE, height: 160 });
    const face = { top: 110, foot: 250 };
    const over: Rect = { x: 350, y: 100, width: 100, height: 40 };
    const name = word('ABC', { x: 200, y: 150, width: 400, height: 80 });
    capsOnPlates([plate, thing('made.picture', over), name], kit(new Map([[plate, face]])));
    expect(middle(name.rect)).toBe((over.y + over.height + face.foot) / 2);
  }, LIMIT_MS);

  // Found by the measure of the words under a shade (Dec 7, 2026, 8:33 PM MT), on a title between its crest and the diamond of its rule (iPad, EVOLUTION READY): given
  // its mark, the word's capitals stand lower in its box than the line the file laid, and a picture that stood clear under that line was no longer told as under the word:
  // the room ran on to the foot of the face and the word was set down onto the picture. The rule of the round: nothing rides that makes a thing worse than main.
  it('a picture that stood clear under the line as the file lays it is under the word still, where the capitals in the word\'s box reach onto it: the room ends at the picture', () => {
    const plate = thing('made.plate', { ...PLATE, height: 160 });
    const face = { top: 110, foot: 215 };
    const over: Rect = { x: 350, y: 100, width: 100, height: 40 };
    const name = word('ABC', { x: 200, y: 150, width: 400, height: SIZE }, { lineHeight: 1 });
    // The line as main lays it, and the capitals' foot in the middle of the box: the picture begins on the first, over the second by more than a tail's clear rows.
    const line = lineBase(name, 1)!;
    expect(middle(name.rect) + CAPS / 2 - line).toBeGreaterThan(TAIL_CLEAR_PX);
    const under: Rect = { x: 380, y: line, width: 40, height: 20 };
    capsOnPlates([plate, thing('made.picture', over), name, thing('made.picture', under)], kit(new Map([[plate, face]])));
    expect(middle(name.rect)).toBe((over.y + over.height + under.y) / 2);
  }, LIMIT_MS);

  it('a picture that the line as the file lays it stood on already is no end of the room: the word is laid between the picture over it and the foot of the face', () => {
    const plate = thing('made.plate', { ...PLATE, height: 160 });
    const face = { top: 110, foot: 215 };
    const over: Rect = { x: 350, y: 100, width: 100, height: 40 };
    const name = word('ABC', { x: 200, y: 150, width: 400, height: SIZE }, { lineHeight: 1 });
    const under: Rect = { x: 380, y: lineBase(name, 1)! - TAIL_CLEAR_PX - 1, width: 40, height: 20 };
    capsOnPlates([plate, thing('made.picture', over), name, thing('made.picture', under)], kit(new Map([[plate, face]])));
    expect(middle(name.rect)).toBe((over.y + over.height + face.foot) / 2);
  }, LIMIT_MS);

  // Found by a walk of every carried file on the clause above (Dec 7, 2026, 8:55 PM MT; 59,578 words in 3,435 files): the button of a prompt laid over a row of the
  // remap list (capture_pad_not_approved, upright phone, Text 150) begins three rows over the foot of the row's label, and by the file's line the label would rise
  // 6 px while the prompt is shown and fall back after: a word must not move in place.
  it('a plate of the kit laid over the foot of the capitals (the button of a prompt over a row) is told by the capitals alone, as before: it is no end of the room', () => {
    const plate = thing('made.plate', { ...PLATE, height: 160 });
    const face = { top: 110, foot: 215 };
    const over: Rect = { x: 350, y: 100, width: 100, height: 40 };
    const name = word('ABC', { x: 200, y: 150, width: 400, height: SIZE }, { lineHeight: 1 });
    const button = thing('made.button', { x: 380, y: lineBase(name, 1)!, width: 40, height: 20 });
    capsOnPlates([plate, thing('made.picture', over), name, button], kit(new Map<Item, { top: number; foot: number } | null>([[plate, face], [button, null]])));
    expect(middle(name.rect)).toBe((over.y + over.height + face.foot) / 2);
  }, LIMIT_MS);

  // MEASURED on the built page of a1e435a4, Dec 8, 2026, 2:29 PM MT (upright phone, Text 150, Settings, Controls): the label "Touch stick placement" on two lines over its
  // stepper stood 29.8 px LOW, its last line on the stepper, 41 px under where the file lays it: the row is a frame whose face the table does not tell, and the room was
  // told from the rims the stepper AND the arrow inside it keep at the foot. A row that holds a plate of the kit under its label is a panel of rows (the check sets it
  // aside so: "on a container that holds a plate beside the word"), no word and its picture.
  it('a block over a plate of the kit, on a thing whose face the table does not tell, is a row of a panel: it stands where it stands with no plate under it', () => {
    const ROW: Rect = { x: 100, y: 100, width: 600, height: 456 };
    const BOX: Rect = { x: 120, y: 210, width: 560, height: 96 };
    const STEPPER: Rect = { x: 300, y: 380, width: 380, height: 100 };
    const ARROW: Rect = { x: 320, y: 400, width: 60, height: 60 };
    const alone = word('ABC DEF', { ...BOX }, { lines: 2, told: ['ABC', 'DEF'], caps: undefined, align: 'left' });
    capsOnPlates([thing('made.frame', ROW), alone], kit(new Map()));
    const label = word('ABC DEF', { ...BOX }, { lines: 2, told: ['ABC', 'DEF'], caps: undefined, align: 'left' });
    const stepper = thing('made.plate', STEPPER);
    capsOnPlates([thing('made.frame', ROW), label, stepper, thing('made.picture', ARROW), word('ON', { ...STEPPER })], kit(new Map<Item, { top: number; foot: number } | null>([[stepper, whole(STEPPER)]])));
    expect(label.rect.y).toBe(alone.rect.y);
  }, LIMIT_MS);

  it('a word alone on a plate whose box the file lays a few rows off the middle of the face is set on that middle', () => {
    const plate = thing('made.plate', PLATE);
    const name = word('ABC', { x: 200, y: PLATE.y + 16, width: 400, height: 60 });
    capsOnPlates([plate, name], kit(new Map([[plate, whole(PLATE)]])));
    expect(middle(name.rect)).toBe(middle(PLATE));
  }, LIMIT_MS);

  it('a word at the head of a tall thing, its capitals not over the middle, is left where the file lays it', () => {
    const panel = thing('made.plate', { ...PLATE, height: 400 });
    const title = word('ABC', { x: 200, y: 110, width: 400, height: 60 });
    capsOnPlates([panel, title], kit(new Map([[panel, whole(panel.rect)]])));
    expect(title.rect.y).toBe(110);
  }, LIMIT_MS);
});

// MEASURED on the built page of a1e435a4, Dec 8, 2026, 1:10 to 2:29 PM MT (upright phone, Settings): the label and the value of a row over its slider stood HIGH in the room
// between the row's painted top and the knob: 13.2 px at Text 100, 9 to 12.5 at Text 125, 14.7 to 35.2 at Text 150, where a label on two lines keeps 37 px over it and
// 107 under it to its own slider. The room a picture leaves is the word's container (the ruling (C)); a row's words side by side are one row of it, taken together.
describe('the words of a row over its slider stand together in the middle of the room the slider leaves', () => {
  const ROW: Rect = { x: 100, y: 100, width: 600, height: 300 };
  /** The row's face as painted, inside its band (the kit's `frame`). */
  const FACE = { top: 110, foot: 390 };
  const TRACK: Rect = { x: 120, y: 290, width: 560, height: 24 };
  const KNOB: Rect = { x: 300, y: 260, width: 84, height: 84 };
  const ROOM = (FACE.top + KNOB.y) / 2;
  const framed = (row: Item, face: { top: number; foot: number } | null): PlateWords => ({ ...kit(new Map()), frame: (item) => (item === row ? face : null) });
  const slider = (): Thing[] => [thing('bar.made', TRACK), thing('made.knob', KNOB)];

  it('a label and its value of one line each, both over the knob: the middle of their capitals on the middle between the painted top and the knob', () => {
    const row = thing('made.frame', ROW);
    const label = word('ABC', { x: 120, y: 124, width: 400, height: 72 }, { align: 'left' });
    const value = word('12', { x: 540, y: 124, width: 140, height: 72 }, { align: 'right' });
    capsOnPlates([row, label, value, ...slider()], framed(row, FACE));
    expect([middle(label.rect), middle(value.rect)]).toEqual([ROOM, ROOM]);
  }, LIMIT_MS);

  it('a label on two lines: the block and the value move alike, the middle of the block (its first capitals to its last baseline) onto the middle of the room', () => {
    const BOX: Rect = { x: 120, y: 124, width: 400, height: 96 };
    const made = (): [Thing, Text, Text] => [thing('made.frame', ROW), word('ABC DEF', { ...BOX }, { lines: 2, told: ['ABC', 'DEF'], caps: undefined, align: 'left' }), word('12', { ...BOX, x: 540, width: 140 }, { align: 'right' })];
    const [bare, alone, beside] = made();
    capsOnPlates([bare, alone, beside], framed(bare, FACE));
    const [row, label, value] = made();
    capsOnPlates([row, label, value, ...slider()], framed(row, FACE));
    // With no slider the block's ink stands on the middle of its box as the file lays it (the pass of the blocks).
    expect([label.rect.y - alone.rect.y, middle(value.rect) - middle(beside.rect)]).toEqual([ROOM - middle(BOX), ROOM - middle(BOX)]);
  }, LIMIT_MS);

  it('a row whose painted top the kit does not tell is left as the file lays it', () => {
    const row = thing('made.frame', ROW);
    const label = word('ABC', { x: 120, y: 124, width: 400, height: 72 }, { align: 'left' });
    const value = word('12', { x: 540, y: 124, width: 140, height: 72 }, { align: 'right' });
    capsOnPlates([row, label, value, ...slider()], framed(row, null));
    expect([label.rect.y, value.rect.y]).toEqual([124, 124]);
  }, LIMIT_MS);

  it('a label beside its slider, on the knob\'s own rows, is no label over it: left as the file lays it', () => {
    const row = thing('made.frame', ROW);
    const label = word('ABC', { x: 120, y: 266, width: 160, height: 72 }, { align: 'left' });
    capsOnPlates([row, label, thing('bar.made', { ...TRACK, x: 300, width: 380 }), thing('made.knob', { ...KNOB, x: 400 })], framed(row, FACE));
    expect(label.rect.y).toBe(266);
  }, LIMIT_MS);
});

// MEASURED on the built page of 230a272bf over main 988badfcc, Dec 9, 2026, 11:44 AM MT (upright phone, Settings, Text 125 and 150): a toggle's row whose label
// takes a line of its own over its value and its switch stood 2.2 to 2.7 px HIGH on the row's painted face, the label, the value and the switch read as one group
// (the lead's ruling of Dec 9, 2026, 6:47 AM MT: "The lines and a picture that stands over them, or beside one of them and taller, are ONE GROUP, and the group is
// what stands in the middle"; the group's body runs from the first line's capitals' top to the picture's foot, tests/ui/words-middle.mjs).
describe('the label of a row over its switch stands so that the group, the label with the switch, is in the middle of the row\'s painted face', () => {
  const ROW: Rect = { x: 100, y: 100, width: 600, height: 300 };
  /** The row's face as painted, inside its band (the kit's `frame`). */
  const FACE = { top: 110, foot: 390 };
  const TRACK: Rect = { x: 500, y: 260, width: 180, height: 80 };
  const KNOB: Rect = { x: 590, y: 265, width: 70, height: 70 };
  const VALUE: Rect = { x: 380, y: 260, width: 100, height: 80 };
  const LABEL: Rect = { x: 120, y: 124, width: 400, height: 72 };
  const foot = (r: Rect): number => r.y + r.height;
  /** How near two middles are that are one: what a sum of laid lengths may add, far under a pixel. */
  const HAIR_PX = 1e-6;
  const switched = (row: Item, track: Item, face: { top: number; foot: number } | null): PlateWords => ({ ...kit(new Map()), frame: (item) => (item === row ? face : null), toggle: (item) => item === track });
  /** Where the label's middle stands when the body, its capitals' top to the switch's foot, has its middle on the middle of the face. */
  const LAID = FACE.top + FACE.foot - foot(TRACK) + CAPS / 2;

  it('a label of one line over the switch, the value beside the switch: the label is moved, and the value and the switch stay', () => {
    const [row, track, knob] = [thing('made.frame', ROW), thing('made.track', TRACK), thing('made.knob', KNOB)];
    const label = word('ABC', { ...LABEL }, { align: 'left' });
    const value = word('ON', { ...VALUE }, { align: 'right' });
    capsOnPlates([row, label, value, track, knob], switched(row, track, FACE));
    expect(LAID).not.toBe(middle(LABEL));
    expect(Math.abs(middle(label.rect) - LAID)).toBeLessThan(HAIR_PX);
    expect([value.rect.y, track.rect.y, knob.rect.y]).toEqual([VALUE.y, TRACK.y, KNOB.y]);
  }, LIMIT_MS);

  it('a label on two lines is moved by the same law: over a switch whose foot stands lower, the block stands as much higher', () => {
    const LOWER = 10;
    const laid = (down: number): number => {
      const [row, track] = [thing('made.frame', ROW), thing('made.track', { ...TRACK, y: TRACK.y + down })];
      const label = word('ABC DEF', { ...LABEL, height: 96 }, { lines: 2, told: ['ABC', 'DEF'], caps: undefined, align: 'left' });
      capsOnPlates([row, label, track, thing('made.knob', { ...KNOB, y: KNOB.y + down })], switched(row, track, FACE));
      return label.rect.y;
    };
    expect(laid(0) - laid(LOWER)).toBe(LOWER);
    // WHERE the block stands, which the line over this one does not ask: the body, from the top of its first capitals as the painter lays them (the yardstick of the first block of this file; the label's box holds its two lines and no more) to the switch's foot, has its middle on the middle of the face.
    const top = laid(0) + baseUnder(SIZE * 1.2, { rise: Math.round(LINE.rise * SIZE), fall: Math.round(LINE.fall * SIZE), unit: 1 }) - (Math.round(CAPS) + 1);
    expect(Math.abs((top + foot(TRACK)) / 2 - (FACE.top + FACE.foot) / 2)).toBeLessThan(HAIR_PX);
  }, LIMIT_MS);

  it('a label beside its switch, on the switch\'s own rows, is no label over it: left as the file lays it', () => {
    const [row, track] = [thing('made.frame', ROW), thing('made.track', TRACK)];
    const label = word('ABC', { ...LABEL, y: TRACK.y, height: TRACK.height }, { align: 'left' });
    capsOnPlates([row, label, track, thing('made.knob', KNOB)], switched(row, track, FACE));
    expect(label.rect.y).toBe(TRACK.y);
  }, LIMIT_MS);

  it('a row whose painted face the kit does not tell is left as the file lays it', () => {
    const [row, track] = [thing('made.frame', ROW), thing('made.track', TRACK)];
    const label = word('ABC', { ...LABEL }, { align: 'left' });
    capsOnPlates([row, label, track, thing('made.knob', KNOB)], switched(row, track, null));
    expect(label.rect.y).toBe(LABEL.y);
  }, LIMIT_MS);

  it('a row that holds another piece beside the switch is left as the file lays it', () => {
    const [row, track] = [thing('made.frame', ROW), thing('made.track', TRACK)];
    const label = word('ABC', { ...LABEL }, { align: 'left' });
    capsOnPlates([row, label, track, thing('made.knob', KNOB), thing('made.picture', { x: 120, y: 280, width: 40, height: 40 })], switched(row, track, FACE));
    expect(label.rect.y).toBe(LABEL.y);
  }, LIMIT_MS);

  it('a label that the move would bring onto the switch\'s rows is left as the file lays it', () => {
    // The switch's foot stands high in the row, so the body's middle is far over the face's: the law would lay the label's baseline under the switch's top.
    const HIGH: Rect = { ...TRACK, y: 200, height: 40 };
    const [row, track] = [thing('made.frame', ROW), thing('made.track', HIGH)];
    const label = word('ABC', { ...LABEL }, { align: 'left' });
    capsOnPlates([row, label, track, thing('made.knob', { ...KNOB, y: HIGH.y + 5, width: 30, height: 30 })], switched(row, track, FACE));
    expect(FACE.top + FACE.foot - foot(HIGH) + CAPS).toBeGreaterThan(HIGH.y);
    expect(label.rect.y).toBe(LABEL.y);
  }, LIMIT_MS);
});
