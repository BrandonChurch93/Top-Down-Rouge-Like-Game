/**
 * A FRAME THAT IS A PLATE OF ONE LINE (the lesson's plate): its words and what stands beside them.
 *
 * The sixth reader's thirteenth table (Dec 6, 2026, about 8:40 AM MT, on e0731ec4) and the lead's order of 8:40 AM,
 * row (4): "the lesson plate's words with the four key caps as one group: computer T13 B23 (5 high) and L40 R46
 * (3 left); iPad T13 B25 (6 high) and L38 R48 (5 left)". The kit's register calls the lesson's plate a frame (it
 * is cut in nine), so the rule of a word alone on a plate did not reach it: its words stood by the face's line
 * box, not by their capitals, and the group (the keys or the touch ring, the words, the trail) stood by the
 * boxes the layout tool measured, not by its ink. The frames that are plates of one line are told by
 * src/ui/tail-plates.json `lines`. Held here on every carried file that draws one, in its family's own window:
 *  (a) a word of one line that stands alone in the middle of such a frame is marked for its capitals, as on a
 *      plate of the kit (src/ui/strip-words.ts `capsOnPlates`): the capitals' middle on the frame's middle row;
 *  (b) where pieces stand on both sides of that word (a key cap or a ring before it, the trail after it), the group's ink has its middle on
 *      the frame's middle across, within a whole pixel: from the first lit paint of its first piece to the
 *      last of its last, a piece's lit paint as src/ui/part-edges.json tells it at its farthest, the word's
 *      ink by the widths' and the ink's tables. The frame's own ends (its studs: like pieces that mirror each
 *      other about its middle) are no part of the group.
 * No number of the game and no word of it stands here.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { COMMITTED, lay } from '../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { lineMeasure } from '../../src/ui/own-words';
import edges from '../../src/ui/part-edges.json';
import { wordInk } from '../../src/ui/strip-words';
import tailPlates from '../../src/ui/tail-plates.json';
import { composed, holds, ready, type Word } from './warning-walk';

/** This test's own time limit, in milliseconds: it composes carried files (the lead's rule of the named limit). */
const LINES_MS = 240_000;
const SHOWN = 8;
const HALF = 2;
const WHOLE_PX = 1;
const LINES = new Set((tailPlates as unknown as { lines: string[] }).lines);
const EDGES = (edges as unknown as { parts: Record<string, { size: [number, number]; paint?: number[]; lit?: number[]; lit_rows?: [number, number][] } | undefined> }).parts;
const LAYOUTS = new URL('../../src/ui/layouts/', import.meta.url);
type Thing = ReturnType<typeof composed>[number];
const midX = (r: { x: number; width: number }): number => r.x + r.width / HALF;
const midY = (r: { y: number; height: number }): number => r.y + r.height / HALF;
const partOf = (it: Thing): string | undefined => (it.kind !== 'text' && it.piece !== undefined ? it.piece.part : undefined);
/** How far in from its picture's left and right a piece's lit paint ends at its farthest, as shares of the picture's width. */
function litEnds(part: string | undefined): [number, number] {
  const row = part === undefined ? undefined : EDGES[part];
  if (row === undefined) return [0, 0];
  const four = row.lit ?? row.paint;
  const [left, right] = row.lit_rows !== undefined ? [Math.min(...row.lit_rows.map((r) => r[0])), Math.min(...row.lit_rows.map((r) => r[1]))] : four !== undefined ? [four[0]!, four[2]!] : [0, 0];
  return [left / row.size[0], right / row.size[0]];
}
/** The layout's own word elements on a frame of `LINES`, by what they say. */
function wordsOf(elements: readonly LayoutElement[], out: LayoutElement[] = [], on = false): LayoutElement[] {
  for (const el of elements) {
    if (on && el.part === undefined && (el.text !== undefined || el.text_key !== undefined || el.name_id !== undefined)) out.push(el);
    if (el.children !== undefined) wordsOf(el.children, out, el.part !== undefined && LINES.has(el.part));
  }
  return out;
}

let frames = 0;
let alone = 0;
let groups = 0;
const shapes = new Set<string>();
const unmarked: string[] = [];
const offMiddle: string[] = [];
const offAcross: string[] = [];

beforeAll(async () => {
  await ready();
  for (const screen of readdirSync(LAYOUTS, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort()) {
    const dir = new URL(`${screen}/`, LAYOUTS);
    for (const name of readdirSync(dir).filter((n) => n.endsWith('.json')).sort()) {
      const text = readFileSync(new URL(name, dir), 'utf8');
      if (![...LINES].some((part) => text.includes(`"${part}"`))) continue;
      const file = JSON.parse(text) as LayoutFile;
      if (!Array.isArray(file.elements) || typeof file.shape !== 'string') continue;
      let items: Thing[];
      try { items = composed(file); } catch { continue; }
      const laid = wordsOf(file.elements);
      items.forEach((frame, at) => {
        const part = partOf(frame);
        if (part === undefined || !LINES.has(part)) return;
        frames += 1;
        shapes.add(file.shape);
        // What is drawn on the frame: everything after it whose middle the frame holds, to the next frame.
        const next = items.findIndex((it, n) => n > at && partOf(it) !== undefined && LINES.has(partOf(it)!));
        const on = items.slice(at + 1, next < 0 ? items.length : next).filter((it) => holds(frame.rect, it.rect));
        const pieces = on.filter((it) => it.kind !== 'text' && it.alpha > 0);
        // A word on a piece of the group (a key's letter on its cap) is that piece's.
        const words = on.filter((it): it is Word => it.kind === 'text' && it.alpha > 0 && !pieces.some((p) => holds(p.rect, it.rect)));
        if (words.length !== 1 || words[0]!.lines !== 1) return;
        const word = words[0]!;
        const told = `${screen}/${name}: "${word.text}" on ${part}`;
        alone += 1;
        // (a) Marked for its capitals, in the frame's middle row.
        if (word.caps !== true) unmarked.push(told);
        if (Math.abs(midY(word.rect) - midY(frame.rect)) > (word.unit ?? 1) / HALF) offMiddle.push(told);
        // (b) The group across: the pieces that are not the frame's own ends, and the word.
        const ends = new Set(pieces.filter((p) => pieces.some((q) => q !== p && partOf(q) !== undefined && partOf(q) === partOf(p) && Math.abs(q.rect.y - p.rect.y) < WHOLE_PX && Math.abs(q.rect.width - p.rect.width) < WHOLE_PX
          && Math.abs(midX(p.rect) + midX(q.rect) - HALF * midX(frame.rect)) < WHOLE_PX)));
        const members = pieces.filter((p) => !ends.has(p));
        // Only where the word is closed in from both sides: with no piece after it, it is a line set left that runs on to the frame's end (the note of the resume panel).
        if (word.align !== 'left' || !members.some((p) => midX(p.rect) < word.rect.x) || !members.some((p) => midX(p.rect) > word.rect.x + word.rect.width)) return;
        const el = laid.find((w) => w.size !== undefined);
        const measure = el === undefined ? null : lineMeasure(el.style, (el as { weight?: number }).weight, el.tracking_em);
        const ink = wordInk(word.text, word.sizePx, word.weight);
        if (measure === null || ink === null) { offAcross.push(`${told}: no measure of the word`); return; }
        groups += 1;
        // A piece's paint AS THE REGISTER LAYS ITS PICTURE in its box (the lead's ruling (C) of Dec 6, 2026, 10:35 AM MT on the sixth reader's sixteenth table: the
        // mouse plates on the computer stood 2.0 px right, room from inner rim to inner rim; the mouse is a tall picture in a square box and does not fill it across).
        const drawnOf = (p: Thing): { x: number; width: number } => {
          const drawn = p.kind !== 'text' && p.piece !== undefined ? lay(COMMITTED, p.piece, p.rect) : null;
          return drawn !== null && drawn.kind === 'whole' ? { x: drawn.x, width: drawn.width } : p.rect;
        };
        const lefts = [word.rect.x + ink.left, ...members.map((p) => drawnOf(p).x + litEnds(partOf(p))[0] * drawnOf(p).width)];
        const rights = [word.rect.x + measure(word.text, word.sizePx) - ink.right, ...members.map((p) => drawnOf(p).x + drawnOf(p).width - litEnds(partOf(p))[1] * drawnOf(p).width)];
        const off = (Math.min(...lefts) + Math.max(...rights)) / HALF - midX(frame.rect);
        if (Math.abs(off) > WHOLE_PX) offAcross.push(`${told}: the group's ink stands ${Math.abs(off).toFixed(1)} px ${off < 0 ? 'left' : 'right'} of the frame's middle`);
      });
    }
  }
}, LINES_MS);

const told = (faults: string[]): { count: number; first: string[] } => ({ count: faults.length, first: faults.slice(0, SHOWN) });

describe('a frame that is a plate of one line (the lesson\'s plate)', () => {
  it('is read on carried files of more than one window, with a word alone on it and with a group beside the word', () => {
    expect(LINES.size).toBeGreaterThan(0);
    expect(shapes.size).toBeGreaterThan(1);
    expect(alone).toBeGreaterThan(shapes.size);
    expect(groups).toBeGreaterThan(shapes.size);
    expect(frames).toBeGreaterThanOrEqual(alone);
  }, LINES_MS);

  it('(a) a word of one line alone on it is marked for its capitals and stands in the frame\'s middle row', () => {
    expect(told(unmarked)).toEqual(told([]));
    expect(told(offMiddle)).toEqual(told([]));
  }, LINES_MS);

  it('(b) the pieces on both sides of the word and the word are one group: its ink has its middle on the frame\'s middle across, within a whole pixel', () => {
    expect(told(offAcross)).toEqual(told([]));
  }, LINES_MS);
});
