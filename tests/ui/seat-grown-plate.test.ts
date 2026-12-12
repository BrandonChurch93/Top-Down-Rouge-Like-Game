// THE SEAT ON A PLATE THAT GROWS FOR A SECOND LINE UNDER ITS WORD (my ruling as the seat's owner, Dec 11, 2026,
// 8:23 PM MT, on the second screens' helper's ask; the keeper's row O3220, marked for the first ten minutes).
// UI5-1 paints the seat on a plate of a word and one line. The planning's LEVEL SELECT takes a second line under
// the land's once a ride on the open level has ended (`menu.main.longest`; its module: "the plate grows; no word
// is set smaller"). The seat's lengths are shares of the plate's HEIGHT, so on the grown plate the socket, the
// rule's place and the gap grew with it and the room after the rule shrank: on the sideways phone LEVEL SELECT
// ended on the plate's rivet (the second helper's measure on his twins of 645d1f08: 54.9 px of room lost, ink
// 37.1 px on the rivet).
// THE RULING: the seat's lengths along the plate are reckoned from the plate's height WITHOUT what the lines
// beyond the first under its word add to it; socket and rule stay on the grown plate's middle line; the rule
// stays as tall as its share of the grown plate (it parts the whole plate).
// HELD HERE on plates made in the test (the planning's own twins are the second helper's files and lie on his
// line): for every window and Text size where Main seats its first button (the upright phone's carries no icon),
// the first carried moment of Main whose seated plate carries a word and
// one line is painted as carried, and again with the plate grown by that line's room and a second line, a copy
// of the first, laid under it. No number of the game is typed: every length is the carried file's own.
import './fit/limit-files';
import { beforeAll, describe, expect, it } from 'vitest';
import { compose, type Composed, type Item } from '../../src/ui/compose';
import { COMMITTED, lay, wellOf, type KitRegister, type Piece } from '../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import type { Kit } from '../../src/ui/paint';
import { seatOf } from '../../src/ui/seat';
import { capsOf, paintedClear, wordInk } from '../../src/ui/strip-words';
import { layoutWindow, referenceInsets, referenceSize } from '../../src/ui/window-rule';
import type { Family, Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { lineWidth } from './fit/measure';
import { READS_FILES_MS } from './fit/patience';
import { everyElement, layoutsOf, type Held } from './fit/walk';

/** The screen whose first button carries a line under its word. */
const SCREEN = 'main_menu';
/** The note of a plate whose icon has no seat (tests/ui/seat-moments.test.ts reads the same). */
const NOTE = /STAND-IN on `([^`]+)`: the icon `([^`]+)` has no seat at the plate's left end with a rule after it/;
/** What a drawn place may differ by from another drawing of it, in px: a sum of the same numbers made twice. */
const FINE = 1e-6;
/** The name the made line bears, told from the carried one's. */
const MADE = ' made second line';

const textOf = (el: LayoutElement): string | null => (el.text !== undefined ? el.text : el.text_key !== undefined ? words(el.text_key, el.vars) : el.name_id !== undefined ? nameOf(el.name_id) : null);
/** The first seated plate of a file that carries a word with its icon and lines without: the plate, the word, the lines. */
function plateOf(file: LayoutFile): { plate: LayoutElement; word: LayoutElement; lines: LayoutElement[] } | null {
  for (const { el } of everyElement(file)) {
    if (!NOTE.test((el as unknown as { note?: string }).note ?? '')) continue;
    const kids = el.children ?? [];
    const word = kids.find((kid) => kid.icon !== undefined && textOf(kid) !== null);
    const lines = kids.filter((kid) => kid.icon === undefined && textOf(kid) !== null);
    if (word !== undefined && lines.length > 0 && kids.length === lines.length + 1) return { plate: el, word, lines };
  }
  return null;
}
/** The first file with ONE line on such a plate, of each window, Text size and plate of the kit (the gold plate bears rivets, the others cut corners). */
const partOf = (held: Held): string => (plateOf(held.file)!.plate as unknown as { part?: string }).part ?? '';
const cases: Held[] = [];
for (const held of layoutsOf(SCREEN)) {
  if (plateOf(held.file)?.lines.length !== 1) continue;
  if (!cases.some((had) => had.file.shape === held.file.shape && had.file.text_scale === held.file.text_scale && partOf(had) === partOf(held))) cases.push(held);
}
/** The same file with the plate grown by its line's room and a copy of the line laid under the line. */
function grown(held: Held): Held {
  const file = structuredClone(held.file);
  const { plate, lines } = plateOf(file)!;
  const line = lines[0]!;
  const [x, y, width, height] = line.box as [number, number, number, number];
  plate.box = [plate.box![0]!, plate.box![1]!, plate.box![2]!, plate.box![3]! + height];
  plate.children!.push({ ...structuredClone(line), name: `${line.name}${MADE}`, box: [x, y + height, width, height] });
  return { ...held, file };
}

/** The name of the made list. */
const LIST = 'made list';
/**
 * The grown file with its plate set alone in a made list that scrolls up and down, the list's window ending where the made second line begins: the plate's foot and
 * that line are out of sight (src/ui/compose.ts `cut`: a word wholly out of sight is dropped), as on a list scrolled so, or at rest where the planning's own list ends
 * in the middle of the plate (the second helper's twins of the save that cannot be read, on the sideways phone at the larger Text sizes).
 */
function cutAtLine(held: Held, whole = false): Held {
  const out = whole ? { ...held, file: structuredClone(held.file) } : grown(held);
  const { plate, lines } = plateOf(out.file)!;
  // `whole`: the plate as carried, of a word and one line, the window ending where that line begins.
  const second = whole ? lines[0]! : plate.children!.find((kid) => kid.name.endsWith(MADE))!;
  const [x, y, width, height] = plate.box as [number, number, number, number];
  const homeOf = (list: LayoutElement[]): LayoutElement[] | null => {
    if (list.includes(plate)) return list;
    for (const el of list) { const found = el.children !== undefined ? homeOf(el.children) : null; if (found !== null) return found; }
    return null;
  };
  const home = homeOf(out.file.elements)!;
  home[home.indexOf(plate)] = { name: LIST, box: [x, y, width, second.box![1]!], clip: 'y', children: [{ ...plate, box: [0, 0, width, height] }] } as LayoutElement;
  return out;
}

describe('the seat on a plate grown for a second line under its word (O3220)', () => {
  type Pixi = typeof import('pixi.js');
  type Paint = typeof import('../../src/ui/paint');
  let pixi: Pixi;
  let paint: Paint;
  let Painter: Paint['ScreenPainter'];
  let styleOf = new Map<string, string>();

  beforeAll(async () => {
    // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none.
    if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
    pixi = await import('pixi.js');
    paint = await import('../../src/ui/paint');
    pixi.DOMAdapter.set({ ...pixi.DOMAdapter.get(), createCanvas: () => ({ getContext: () => null }) as unknown as ReturnType<ReturnType<typeof pixi.DOMAdapter.get>['createCanvas']> });
    Painter = class extends paint.ScreenPainter {
      // The word unmeasured, told the width of the plan's typeface and fitted in its room as the painter fits it (tests/ui/seat-moments.test.ts).
      protected override word(item: Item & { kind: 'text' }) {
        const style = styleOf.get(item.text);
        const natural = style !== undefined ? Math.max(...item.text.split('\n').map((line) => lineWidth(line, style, item.sizePx))) : 0;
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
  type Node = { label: string; x: number; y: number; width: number; height: number; scale: { x: number; y: number }; children?: Node[] };
  const isA = (node: Node, kind: unknown): boolean => (node as { constructor: unknown }).constructor === kind;
  const drawnOf = (node: Node, into: Node[] = []): Node[] => {
    for (const kid of node.children ?? []) {
      into.push(kid);
      if (!isA(kid, pixi.Sprite) && !isA(kid, pixi.Text) && !isA(kid, pixi.Graphics)) drawnOf(kid, into);
    }
    return into;
  };
  function composed(held: Held): Composed {
    const family = held.file.shape as Family;
    const ref = referenceSize(family);
    const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
    styleOf = new Map();
    for (const { el } of everyElement(held.file)) {
      const text = textOf(el);
      if (text !== null && el.style !== undefined) styleOf.set(text, el.style);
    }
    return compose(held.file, layoutWindow(win), {
      overScene: false, words, nameOf, deviceScale: win.deviceScale,
      cut: (part: string): boolean => COMMITTED.parts[part] !== undefined,
      well: (piece: Piece, rect: Rect): Rect => wellOf(COMMITTED, piece, rect),
    });
  }
  /** The seat of a file's plate as painted: the socket, the rule, the word (its place and how it is fitted), the plate's box. */
  function seatOn(held: Held): { socket: Node; rule: Node; word: Node; plate: Rect; ground: number } {
    const of = seatOf(COMMITTED)!;
    const made = composed(held);
    const { plate, word } = plateOf(held.file)!;
    const said = textOf(word)!;
    const at = made.items.findIndex((item) => item.kind === 'text' && item.text === said && item.icon !== undefined);
    const item = made.items[at]!;
    let on: Rect | null = null;
    let piece: Piece | undefined;
    for (let i = at - 1; i >= 0 && on === null; i -= 1) {
      const one = made.items[i]!;
      const [x, y] = [item.rect.x + item.rect.width / 2, item.rect.y + item.rect.height / 2];
      if (one.kind !== 'text' && x >= one.rect.x && x <= one.rect.x + one.rect.width && y >= one.rect.y && y <= one.rect.y + one.rect.height) [on, piece] = [one.rect, one.piece];
    }
    expect(plate.box).toBeDefined();
    const painter = new Painter(kitOf(COMMITTED));
    painter.show(made, null, null);
    const drawn = drawnOf(painter.root as unknown as Node);
    const inPlate = (node: Node): boolean => node.x >= on!.x - FINE && node.x <= on!.x + on!.width && node.y >= on!.y - FINE && node.y <= on!.y + on!.height;
    const socket = drawn.find((node) => node.label === of.part && inPlate(node))!;
    const rule = drawn.find((node) => node.label === `${of.part}:rule` && inPlate(node))!;
    const text = drawn.find((node, i) => i > drawn.indexOf(socket) && node.label === `word:${said}`)!;
    // The ground between the word's ink and the face's end in the rows of its capitals (its own shape, a cut corner, and what is painted on it, a rivet, alike): under nothing, the ink ends on the plate's rim or its rivet.
    let ground = Number.POSITIVE_INFINITY;
    const worded = item as Item & { kind: 'text' };
    const face = piece !== undefined ? paintedClear(lay(COMMITTED, piece, on!), on!, { kind: 'plate', left: 0, right: 0 }) : null;
    const caps = capsOf(worded.sizePx * text.scale.y, worded.weight);
    const ink = wordInk(worded.text, worded.sizePx * text.scale.y, worded.weight);
    if (face !== null && face.kind === 'plate' && face.faceAt !== undefined && caps !== null && ink !== null) {
      const middle = text.y + text.height / 2;
      for (let row = Math.floor(middle - caps / 2); row < middle + caps / 2; row += 1) ground = Math.min(ground, on!.x + on!.width - face.faceAt(row - on!.y, row + 1 - on!.y).right - (text.x + text.width - ink.right));
    }
    const out = { socket: { label: socket.label, x: socket.x, y: socket.y, width: socket.width, height: socket.height, scale: { x: 1, y: 1 } }, rule: { label: rule.label, x: rule.x, y: rule.y, width: rule.width, height: rule.height, scale: { x: 1, y: 1 } }, word: { label: text.label, x: text.x, y: text.y, width: text.width, height: text.height, scale: { x: text.scale.x, y: text.scale.y } }, plate: on!, ground };
    painter.destroy();
    return out;
  }
  const who = (held: Held): string => `${held.screen}/${held.name}`;

  it('the kit holds a seat, and a carried moment of Main with a word and one line on a seated plate is found for every window and Text size where Main seats such a plate', () => {
    expect(seatOf(COMMITTED)).not.toBeNull();
    const seats = layoutsOf(SCREEN).filter((held) => plateOf(held.file) !== null);
    const pairOf = (held: Held): string => `${held.file.shape} ${held.file.text_scale}`;
    expect(cases.length).toBeGreaterThan(0);
    expect([...new Set(cases.map(pairOf))].sort()).toEqual([...new Set(seats.map(pairOf))].sort());
    // More than one plate of the kit among them: one that bears rivets, one whose corners are cut.
    expect(new Set(cases.map(partOf)).size).toBeGreaterThan(1);
  }, READS_FILES_MS);

  it('the socket is no larger and stands no further in on the grown plate: its width, its height and its place across are those of the plate without the line', () => {
    const faults: string[] = [];
    for (const held of cases) {
      const [was, now] = [seatOn(held), seatOn(grown(held))];
      expect(now.plate.height).toBeGreaterThan(was.plate.height);
      for (const key of ['x', 'width', 'height'] as const) if (Math.abs(now.socket[key] - was.socket[key]) > FINE) faults.push(`${who(held)}: the socket's ${key} ${was.socket[key].toFixed(2)} becomes ${now.socket[key].toFixed(2)}`);
    }
    expect(faults).toEqual([]);
  }, READS_FILES_MS);

  it('the rule stands where it stood and as thick: the room after the rule is that of the plate without the line', () => {
    const faults: string[] = [];
    for (const held of cases) {
      const [was, now] = [seatOn(held), seatOn(grown(held))];
      for (const key of ['x', 'width'] as const) if (Math.abs(now.rule[key] - was.rule[key]) > FINE) faults.push(`${who(held)}: the rule's ${key} ${was.rule[key].toFixed(2)} becomes ${now.rule[key].toFixed(2)}`);
    }
    expect(faults).toEqual([]);
  }, READS_FILES_MS);

  // The word's PLACE is not held here: a plate's picture is laid by its height, so the grown plate's ends, and the
  // rivets on its face, stand further in (MEASURED on the second helper's twins, sideways phone, the gold plate:
  // the face clear to 1044.0 px on the plate without the line, to 1031.7 with it) and the room after the rule
  // ends sooner by the kit's own law. What the seat owes the word is its size.
  it('the word is fitted no smaller on the grown plate', () => {
    const faults: string[] = [];
    for (const held of cases) {
      const [was, now] = [seatOn(held), seatOn(grown(held))];
      if (now.word.scale.x < was.word.scale.x - FINE) faults.push(`${who(held)}: the word is fitted at ${was.word.scale.x.toFixed(3)}, on the grown plate at ${now.word.scale.x.toFixed(3)}`);
    }
    expect(faults).toEqual([]);
  }, READS_FILES_MS);

  // On the grown plate the word stands in the upper rows, where the face narrows to its cut corner or bears the upper rivet, and the plate's picture, laid by its height,
  // stands further in (src/ui/paint.ts `wordRoom`): its room ends where the face ends in the rows of its own capitals, and where that room does not hold it at its size the
  // gap after the rule yields what lacks. BEFORE THE CURE (MEASURED on the second helper's twins of 645d1f08, the sideways phone at Text 150): 24.8 px of the word's ink on
  // the gold plate's rivet, 5.5 on the second plate's rim and 6.1 on the dead plate's.
  it('on the grown plate, as on the carried one, the word\'s ink ends before the face ends in the rows of its capitals: on no rivet and on no rim', () => {
    const faults: string[] = [];
    let read = 0;
    for (const held of cases) {
      const [was, now] = [seatOn(held), seatOn(grown(held))];
      if (Number.isFinite(now.ground)) read += 1;
      if (was.ground < 0) faults.push(`${who(held)}: as carried, the word's ink ends ${(-was.ground).toFixed(1)} px past the face's end in its rows`);
      if (now.ground < 0) faults.push(`${who(held)}: on the grown plate the word's ink ends ${(-now.ground).toFixed(1)} px past the face's end in its rows`);
    }
    expect(read).toBeGreaterThan(0);
    expect(faults).toEqual([]);
  }, READS_FILES_MS);

  // A LIST'S WINDOW THAT LEAVES THE SECOND LINE OUT OF SIGHT hides the line from the painter (the composing drops a word wholly out of sight): reckoned from the words in
  // sight alone, the seat of a plate so cut was the larger one of the whole grown height, so the socket grew and the word moved as the list's window crossed the line.
  it('a list\'s window that leaves the second line out of sight changes nothing of the seat: the socket, the rule and the word stand as on the grown plate whole in sight', () => {
    const faults: string[] = [];
    for (const held of cases) {
      const [whole, cut] = [seatOn(grown(held)), seatOn(cutAtLine(held))];
      expect(cut.plate, who(held)).toEqual(whole.plate);
      for (const thing of ['socket', 'rule', 'word'] as const) for (const side of ['x', 'y', 'width', 'height'] as const) {
        if (Math.abs(cut[thing][side] - whole[thing][side]) > FINE) faults.push(`${who(held)}: the ${thing}'s ${side} ${whole[thing][side].toFixed(2)} becomes ${cut[thing][side].toFixed(2)}`);
      }
    }
    expect(faults).toEqual([]);
  }, READS_FILES_MS);

  // THE SAME ON THE PLATE AS CARRIED, of a word and one line (the two are one block in the middle of the plate's face, src/ui/strip-words.ts `capsOnPlates`): with the
  // line under the window's foot the word was read as alone on its plate and set in the plate's middle, and came back as the list brought the line into sight.
  it('a list\'s window that leaves the one line of a carried plate out of sight changes nothing of the seat either, and the word stands where it stands over its line', () => {
    const faults: string[] = [];
    for (const held of cases) {
      const [whole, cut] = [seatOn(held), seatOn(cutAtLine(held, true))];
      expect(cut.plate, who(held)).toEqual(whole.plate);
      for (const thing of ['socket', 'rule', 'word'] as const) for (const side of ['x', 'y', 'width', 'height'] as const) {
        if (Math.abs(cut[thing][side] - whole[thing][side]) > FINE) faults.push(`${who(held)}: the ${thing}'s ${side} ${whole[thing][side].toFixed(2)} becomes ${cut[thing][side].toFixed(2)}`);
      }
    }
    expect(faults).toEqual([]);
  }, READS_FILES_MS);

  it('GUARD: socket and rule stand on the grown plate\'s middle line, and the rule is as tall as its share of the grown plate', () => {
    const of = seatOf(COMMITTED)!;
    for (const held of cases) {
      const now = seatOn(grown(held));
      const middle = now.plate.y + now.plate.height / 2;
      expect(Math.abs(now.socket.y + now.socket.height / 2 - middle), who(held)).toBeLessThan(FINE);
      expect(Math.abs(now.rule.y + now.rule.height / 2 - middle), who(held)).toBeLessThan(FINE);
      expect(Math.abs(now.rule.height - of.seat.rule_tall * now.plate.height), who(held)).toBeLessThan(FINE);
    }
  }, READS_FILES_MS);
});
