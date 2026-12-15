// A PLATE LAID BY ITS WORD'S BOX (the lead's order of Dec 6, 2026, 12:03 PM MT: "C21, the pale pill of a Level Up
// card on the computer (2 rows too low at Text 100, 3 at Text 150, the kit's row (v) ...): the pill's box by your
// rule, as his (x); no new picture"; his word of Dec 11, 2026, 4:17 AM MT to the kit's builder, the keeper's row
// O3097: rows (v) and (x) of the kit's lay test wait on a rule of the composer and no new picture).
// THE BOX SAYS HOW TALL THE PLATE IS MADE, NOT WHERE THE LINE STANDS IN IT (the lead's ruling of Dec 6, 2026, 2:20 PM
// MT, on the plates that grew about their middle in the window's pixels and lay on their neighbours: "the box says
// how tall the plate is made, not where the line stands in it; the line stands by the rule of 6:41 AM MT"; "the
// plates come back in the round after, with a test that no boxed or tall plate takes rows from the thing under it").
// So a plate the table names, with a word of small letters on one line, is laid higher ON THE FILE, in the file's own
// units, until the line rule of every plate (src/ui/strip-words.ts `capsOnPlates`: the capitals in the middle of the
// lit flat face, lifted for a tail no further than `TAIL_LIFT_MOST_PX`) keeps 2 clear rows of the face over the
// capitals and 2 under the deepest tail of the word's size, whichever letters the word holds; and it takes no row
// from a piece over it or under it: it grows about its own middle, what stands right over it goes up with its top,
// what stands right under it down with its foot, each as one block as far as the first empty room that holds that
// half; where one side has no such room it grows to the other side alone. No piece is made smaller, none is laid on
// another.
// A CLEAR ROW IS A WHOLE ROW OF THE STILL (the lead's word of Dec 6, 2026, 6:44 PM MT): under the flat of such a plate
// stands a darker row, so a row that is part the face's and part that row's is no row of the face (MEASURED on the
// iPad's Level Up of 7816229a, the kit's row (v): the face read to y785 where the share's rule counted y786).
// AND ACROSS: the face of such a plate is cut at its four corners, so its lit flat is narrower at its first and its
// last row than in its middle. A plate made higher is made wider with it, about its middle, until the word's letters
// stand between the face's ends at those rows too (MEASURED on the computer's Level Up at Text 150 of 7816229a: the
// corners stood in the letters' columns from the fifth row over the face's foot, and the kit read the face 3 rows
// short). Where it has no room across it keeps its width.
// WHICH PLATES: src/ui/tail-plates.json `boxed`, by screen (the carried file's `screen_id`), the parts. The faces
// are src/ui/part-edges.json's, the letters' heights src/ui/face-ink.json's: no size, part or word is typed here.
// WHAT IS READ: every carried layout file of the screens so named: the file as `boxedIn` lays it beside the file as
// it is carried, and the file composed in its own window at its own Text size.
import { readdirSync, readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { boxedIn } from '../../src/ui/compose';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import edges from '../../src/ui/part-edges.json';
import { canTail, capsOf, deepTail, litRows, TAIL_CLEAR_PX, TAIL_LIFT_MOST_PX, tailOf, tailRow } from '../../src/ui/strip-words';
import tailPlates from '../../src/ui/tail-plates.json';
import { lineMeasure } from '../../src/ui/own-words';
import { layoutWindow, referenceInsets, referenceSize } from '../../src/ui/window-rule';
import type { Family } from '../../src/ui/window-rule';
import { nameOf, words as said } from '../../src/ui/words';
import { composed, ready } from './warning-walk';

/** The limit of each test here, its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT): carried files are read and composed. */
const BOXED_MS = 240_000;
const HALF = 2;
/** What two places of the file may differ by and be the same, in its units: its boxes stand on halves of a unit. */
const SAME = 1e-6;
const LAYOUTS = new URL('../../src/ui/layouts/', import.meta.url);
const BOXED = (tailPlates as unknown as { boxed: Record<string, string[]> }).boxed;
const EDGES = (edges as unknown as { parts: Record<string, { size: [number, number]; flat?: [number, number]; flat_ends?: [number, number]; face?: [number, number, number, number]; face_rows?: [number, number][] }> }).parts;

/**
 * How far in from a side of its picture the lit flat face of a part begins at its narrowest row, the first or the last of its flat, in the
 * picture's own pixels: the face's end there (the table's runs of rows that the row's two halves reach; a run that tells no cut tells the
 * middle's end) and the shade the rim throws inside it (the table's `flat_ends` less its `face`).
 */
function cornerOf(part: string, side: 0 | 1): number {
  const edge = EDGES[part]!;
  const [face, bands, flat] = [edge.face!, edge.face_rows, edge.flat!];
  const plain = side === 0 ? face[0] : face[2];
  const shade = (edge.flat_ends?.[side] ?? plain) - plain;
  if (bands === undefined) return plain + shade;
  const run = (edge.size[1] - face[1] - face[3]) / bands.length;
  const at = (row: number): number => Math.max(...bands.filter((_, k) => face[1] + (k + 1) * run > row && face[1] + k * run < row + 1).map((band) => band[side]), plain);
  return Math.max(at(flat[0]), at(edge.size[1] - flat[1] - 1)) + shade;
}


/** A word that stands on a named plate, composed: the rows the line rule counts over its capitals and under the deepest tail of its size, and how far it is lifted. */
interface Word { file: string; part: string; text: string; over: number; under: number; lift: number; tail: boolean; /** How far the word's letters stand inside the face's ends at the flat's first and last row, the lesser side, in px; null where the word's width is not told. */ beside: number | null }
const words: Word[] = [];
/** A named plate of a file that carries a word of small letters: how far its top went up and its foot down, in the file's units. */
interface Grown { file: string; part: string; text: string; up: number; down: number; wider: number; /** The empty room it keeps across as it is laid, the lesser side: to the nearest piece of its list in its rows, or to the edge of the piece that holds it; in the file's units. */ room: number }
/** The style of the word a named plate carries, by its file and its letters. */
const styles = new Map<string, { style: string | undefined; tracking: number | undefined }>();
const plates: Grown[] = [];
/** What the laid file does that the rule forbids, in words. */
const faults: string[] = [];
/** Every shown one-line word of small letters on a plate the table names for its screen that is turned: the lines here do not judge it, so the first clause asks that there is none. */
const turned: string[] = [];
/** The screen and the part, as the table names them, of every word that is judged here, and of every plate that is. */
const boreWords = new Set<string>();
const borePlates = new Set<string>();

type Box = [number, number, number, number];
const footOf = (b: Box): number => b[1] + b[3];
const across = (a: Box, b: Box): boolean => a[0] < b[0] + b[2] - SAME && b[0] < a[0] + a[2] - SAME;
/** How far one box stands clear of another up and down: under nought, how deep they lie on each other. */
const apart = (a: Box, b: Box): number => Math.max(b[1] - footOf(a), a[1] - footOf(b));

/** One list of a file beside the same list as it is laid: what moved, and whether it may. */
function judge(file: string, parts: readonly string[], before: readonly LayoutElement[], after: readonly LayoutElement[], parent: LayoutElement | null): void {
  if (before.length !== after.length) { faults.push(`${file}: a list of ${before.length} pieces is laid as ${after.length}`); return; }
  const grown: { was: Box; up: number; down: number }[] = [];
  const moved: { name: string; was: Box; by: number }[] = [];
  before.forEach((el, at) => {
    const laid = after[at]!;
    const [was, now] = [el.box as Box | undefined, laid.box as Box | undefined];
    if (el.children !== undefined && laid.children !== undefined) judge(file, parts, el.children, laid.children, el);
    if (was === undefined || now === undefined) { if (was !== now) faults.push(`${file}: ${el.name} lost or took a box`); return; }
    const named = el.part !== undefined && parts.includes(el.part);
    const text = named && el.text_key !== undefined ? said(el.text_key, el.vars) : named && el.text !== undefined ? el.text : null;
    if (text !== null && (el.lines ?? 1) === 1 && canTail(text)) {
      const [up, down, wider] = [was[1] - now[1], footOf(now) - footOf(was), now[2] - was[2]];
      if (up < -SAME || down < -SAME) faults.push(`${file}: ${el.name} was made lower`);
      // Wider about its middle, never narrower, and only where it was made higher.
      if (wider < -SAME || Math.abs(now[0] + now[2] / HALF - was[0] - was[2] / HALF) > SAME || (wider > SAME && up <= SAME && down <= SAME)) faults.push(`${file}: ${el.name} moved or changed across`);
      styles.set(`${file} ${text}`, { style: el.style, tracking: el.tracking_em });
      const beside = after.map((other) => other.box as Box | undefined).filter((own, k): own is Box => k !== at && own !== undefined && own[1] < footOf(now) - SAME && footOf(own) > now[1] + SAME);
      const wide = (parent?.box as Box | undefined)?.[2] ?? Infinity;
      const room = Math.min(now[0], wide - now[0] - now[2], ...beside.map((own) => (own[0] + own[2] <= now[0] + SAME ? now[0] - own[0] - own[2] : own[0] >= now[0] + now[2] - SAME ? own[0] - now[0] - now[2] : 0)));
      plates.push({ file, part: el.part!, text, up, down, wider, room });
      if (up > SAME || down > SAME) grown.push({ was, up, down });
      return;
    }
    if (Math.abs(now[0] - was[0]) > SAME || Math.abs(now[2] - was[2]) > SAME) faults.push(`${file}: ${el.name} moved or changed across`);
    if (Math.abs(now[3] - was[3]) > SAME) faults.push(`${file}: ${el.name} is ${now[3]} high, the file lays it ${was[3]}`);
    if (Math.abs(now[1] - was[1]) > SAME) moved.push({ name: el.name, was, by: now[1] - was[1] });
  });
  // What moved went with a grown plate's edge: a piece that stood over it up by as much as its top, one that stood under it down by as much as its foot.
  for (const piece of moved) {
    // ... or with a piece that went with it: what is pushed pushes on what stands in its own columns.
    const pushed = (p: { was: Box }): boolean => across(piece.was, p.was) || moved.some((other) => other !== piece && Math.abs(other.by - piece.by) <= SAME && across(piece.was, other.was) && across(other.was, p.was) && (piece.by < 0 ? footOf(piece.was) <= other.was[1] + SAME : piece.was[1] >= footOf(other.was) - SAME));
    const with_ = grown.some((p) => pushed(p) && ((piece.by < 0 && footOf(piece.was) <= p.was[1] + SAME && Math.abs(piece.by + p.up) <= SAME) || (piece.by > 0 && piece.was[1] >= footOf(p.was) - SAME && Math.abs(piece.by - p.down) <= SAME)));
    if (!with_) faults.push(`${file}: ${piece.name} moved ${piece.by} with no boxed plate's edge`);
  }
  // No piece is laid on another: two pieces of a list that stood clear of each other, one over the other, still do; two that lay on each other lie no deeper.
  for (let a = 0; a < before.length; a += 1) for (let b = a + 1; b < before.length; b += 1) {
    const [wasA, wasB, nowA, nowB] = [before[a]!.box as Box | undefined, before[b]!.box as Box | undefined, after[a]!.box as Box | undefined, after[b]!.box as Box | undefined];
    if (wasA === undefined || wasB === undefined || nowA === undefined || nowB === undefined) continue;
    // ... nor beside it: two that did not lie on each other and now do, a wider plate on its neighbour.
    if (across(nowA, nowB) && apart(nowA, nowB) < -SAME && !(across(wasA, wasB) && apart(wasA, wasB) < -SAME)) faults.push(`${file}: ${before[a]!.name} and ${before[b]!.name} did not lie on each other and now do`);
    if (!across(wasA, wasB)) continue;
    const [was, now] = [apart(wasA, wasB), apart(nowA, nowB)];
    if (now < Math.min(was, 0) - SAME) faults.push(`${file}: ${before[a]!.name} and ${before[b]!.name} stood ${was} apart and now ${now}`);
  }
  // None leaves the rows of the piece that holds it: a piece that stood within its parent's box, up and down, still does.
  const high = (parent?.box as Box | undefined)?.[3];
  if (high !== undefined) before.forEach((el, at) => {
    const [was, now] = [el.box as Box | undefined, after[at]!.box as Box | undefined];
    if (was === undefined || now === undefined) return;
    const wide = (parent!.box as Box)[2];
    if ((was[0] >= -SAME && now[0] < -SAME) || (was[0] + was[2] <= wide + SAME && now[0] + now[2] > wide + SAME)) faults.push(`${file}: ${el.name} left the columns of ${parent!.name}`);
    if ((was[1] >= -SAME && now[1] < -SAME) || (footOf(was) <= high + SAME && footOf(now) > high + SAME)) faults.push(`${file}: ${el.name} left the rows of ${parent!.name}`);
  });
}

beforeAll(async () => {
  await ready();
  for (const screen of readdirSync(LAYOUTS, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort()) {
    const dir = new URL(`${screen}/`, LAYOUTS);
    for (const name of readdirSync(dir).filter((n) => n.endsWith('.json')).sort()) {
      const file = JSON.parse(readFileSync(new URL(name, dir), 'utf8')) as LayoutFile;
      const parts = BOXED[file.screen_id];
      if (parts === undefined) continue;
      // The file as the rule lays it in its family's own window, beside the file as it is carried.
      const family = file.shape as Family;
      const ref = referenceSize(family);
      const lay = layoutWindow({ name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) });
      const from = plates.length;
      judge(`${screen}/${name}`, parts, file.elements, boxedIn(file, lay, { words: said, nameOf }).elements, null);
      for (const p of plates.slice(from)) borePlates.add(`${file.screen_id} ${p.part}`);
      // The file composed: the words that stand on the named plates, by the rows the line rule counts.
      const items = composed(file);
      items.forEach((word, n) => {
        if (word.kind !== 'text' || word.alpha <= 0 || word.lines !== 1 || !canTail(word.text)) return;
        const mid = { x: word.rect.x + word.rect.width / HALF, y: word.rect.y + word.rect.height / HALF };
        // The plate the word stands on: the last piece laid before it that holds its middle.
        const plate = items.slice(0, n).reverse().find((it) => it.kind !== 'text' && it.piece !== undefined && mid.x >= it.rect.x && mid.x <= it.rect.x + it.rect.width && mid.y >= it.rect.y && mid.y <= it.rect.y + it.rect.height);
        if (plate === undefined || plate.kind === 'text' || !parts.includes(plate.piece!.part)) return;
        if (plate.turn !== undefined) { turned.push(`${screen}/${name} ${word.text}`); return; }
        const edge = EDGES[plate.piece!.part]!;
        const scale = plate.rect.height / edge.size[1];
        const lit = litRows({ top: plate.rect.y + edge.flat![0] * scale, foot: plate.rect.y + plate.rect.height - edge.flat![1] * scale }, true);
        const size = word.sizePx * (word.fit ?? 1);
        const caps = capsOf(size, word.weight)!;
        const lift = word.lift ?? 0;
        const base = Math.round(mid.y + caps / HALF) - lift;
        const known = styles.get(`${screen}/${name} ${word.text}`);
        const measure = known === undefined ? null : lineMeasure(known.style, word.weight, known.tracking);
        const beside = measure === null ? null : (plate.rect.width - measure(word.text, size)) / HALF - Math.max(cornerOf(plate.piece!.part, 0), cornerOf(plate.piece!.part, 1)) * scale;
        words.push({ file: `${screen}/${name}`, part: plate.piece!.part, text: word.text, over: base - Math.round(caps) - lit.first, under: lit.last - tailRow(base, deepTail(size, word.weight)!), lift, tail: tailOf(word.text, size, word.weight) !== null, beside });
        boreWords.add(`${file.screen_id} ${plate.piece!.part}`);
      });
    }
  }
}, BOXED_MS);

/** Of a list of faults, each plate's count and its first two. */
const told = <T extends { part: string; file: string; text: string }>(off: readonly T[], of: (w: T) => string): string[] => [...new Set(off.map((w) => w.part))].map((part) => `${part}: ${off.filter((w) => w.part === part).length}, e.g. ${off.filter((w) => w.part === part).slice(0, HALF).map((w) => `${w.file} ${w.text} ${of(w)}`).join('; ')}`);

// THE TABLE STOOD EMPTY from Dec 6, 2026, 2:20 PM MT until the rule here (row O3097): the clauses below are ridden always, and with no plate named the first of them falls.
describe('a plate laid by its word\'s box is as high as its letters ask and takes no row from a piece over it or under it', () => {
  it('the table names such plates by screen, each with a flat face in the table of edges, and carried files lay words on every one', () => {
    expect(Object.keys(BOXED).length).toBeGreaterThan(0);
    const named = Object.entries(BOXED).flatMap(([screen, parts]) => parts.map((part) => ({ screen, part })));
    expect(named.filter(({ part }) => EDGES[part]?.flat === undefined).map(({ part }) => part)).toEqual([]);
    expect([...new Set(Object.values(BOXED).flat())].filter((part) => !words.some((w) => w.part === part))).toEqual([]);
    expect([...new Set(Object.values(BOXED).flat())].filter((part) => !plates.some((p) => p.part === part))).toEqual([]);
    // None is left unjudged for a turn of its plate; and every plate the table names, screen by screen, bore a word and a plate that are judged here.
    expect(turned).toEqual([]);
    expect(named.filter(({ screen, part }) => !boreWords.has(`${screen} ${part}`) || !borePlates.has(`${screen} ${part}`)).map(({ screen, part }) => `${screen} ${part}`)).toEqual([]);
  }, BOXED_MS);

  it('the rows of the lit flat face that the rule keeps clear stay clear over the capitals of every one-line word of small letters on such a plate', () => {
    console.log(`boxed-plates: ${words.length} words, ${words.filter((w) => w.tail).length} with a tail; least over ${Math.min(...words.map((w) => w.over))}, least under a tail ${Math.min(...words.filter((w) => w.tail).map((w) => w.under))}, most lifted ${Math.max(...words.map((w) => w.lift))}`);
    expect(told(words.filter((w) => w.over < TAIL_CLEAR_PX), (w) => `${w.over} over`)).toEqual([]);
  }, BOXED_MS);

  it('the rows of the lit flat face that the rule keeps clear stay clear under the deepest tail of the size of every one-line word of small letters on such a plate that has a tail', () => {
    expect(told(words.filter((w) => w.tail && w.under < TAIL_CLEAR_PX), (w) => `${w.under} under`)).toEqual([]);
  }, BOXED_MS);

  // ITS OWN PLATE'S LINE: a word of small letters on such a plate stands on the line a word with a tail would, whichever letters it holds, so that the words of like plates read level and
  // none takes its line from what else stands on the screen (the sheet a resting finger lays over a card: tests/app/hand-sheet-every-window.test.ts, "what was drawn stands").
  it('a one-line word of small letters with no tail on such a plate stands on the line of one with a tail: the rows that the rule keeps clear stay clear under where the deepest tail of its size would reach', () => {
    console.log(`boxed-plates: least under where a tail would reach, of the ${words.filter((w) => !w.tail).length} words with none: ${Math.min(...words.filter((w) => !w.tail).map((w) => w.under))}`);
    expect(told(words.filter((w) => !w.tail && w.under < TAIL_CLEAR_PX), (w) => `${w.under} under`)).toEqual([]);
  }, BOXED_MS);

  // ACROSS. A plate takes of the room it has a half unit at a time and as much at each side, and no more at a side than it leaves there: one that could take a half unit more and still leave as much has room left.
  it('the lit flat face stands whole over the letters: the one-line word of small letters of such a plate stands between the face\'s ends at the first and the last row of its flat, or its plate has taken of the room across all that it may, as much as it leaves', () => {
    const tight = words.filter((w) => w.beside !== null && w.beside < 0);
    const wider = plates.filter((p) => p.wider > SAME);
    // The word's own plate where a file lays two of one word: every plate of that word in the file has the room.
    const left = tight.filter((w) => plates.filter((p) => p.file === w.file && p.text === w.text).every((p) => p.room - p.wider / HALF >= 1 - SAME));
    console.log(`boxed-plates: ${wider.length} plates made wider, by ${Math.max(0, ...wider.map((p) => p.wider))} units at most; ${tight.length} words whose letters stand in a corner's columns, by ${Math.max(0, ...tight.map((w) => -w.beside!)).toFixed(1)} px at most; ${left.length} of them on a plate with room across left`);
    expect(words.filter((w) => w.beside === null).map((w) => `${w.file} ${w.text}`)).toEqual([]);
    expect(wider.length).toBeGreaterThan(0);
    expect(told(left, (w) => `${w.beside!.toFixed(1)} px beside`)).toEqual([]);
  }, BOXED_MS);

  it('the box says how tall the plate is made, not where the line stands in it: no one-line word of small letters on such a plate is lifted further than the cap of every plate', () => {
    expect(told(words.filter((w) => w.lift > TAIL_LIFT_MOST_PX), (w) => `lifted ${w.lift}`)).toEqual([]);
  }, BOXED_MS);

  it('such a plate is made higher on the file and never lower, its middle across kept and its width never made less, made wider only where it is made higher, and some grow', () => {
    console.log(`boxed-plates: ${plates.length} plates with small letters, ${plates.filter((p) => p.up > SAME || p.down > SAME).length} made higher: ${plates.filter((p) => p.up > SAME && p.down > SAME).length} about their middle, ${plates.filter((p) => p.up <= SAME && p.down > SAME).length} downward alone, ${plates.filter((p) => p.up > SAME && p.down <= SAME).length} upward alone`);
    expect(plates.some((p) => p.up > SAME || p.down > SAME)).toBe(true);
    expect(faults.filter((f) => f.endsWith('was made lower') || f.endsWith('across'))).toEqual([]);
  }, BOXED_MS);

  it('NO BOXED PLATE TAKES ROWS FROM A THING OVER IT OR UNDER IT: every other piece of the file keeps its size; what moved went up with a grown plate\'s top or down with its foot, by as much; no two pieces of a list that stood clear of each other meet, none lies deeper on another, none leaves the rows of the piece that holds it', () => {
    expect([...new Set(faults.map((f) => f.replace(/^\S+: /u, '')))].length, faults.slice(0, HALF + HALF).join('\n')).toBe(0);
  }, BOXED_MS);
});
