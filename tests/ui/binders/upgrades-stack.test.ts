// A PRICE UNDER ITS PIPS STANDS IN THE MIDDLE OF THE ROOM THE PIPS LEAVE (the lead's row of Dec 8, 2026, 2:32 PM
// MT, on the measure of the words' judge at Text 150: "on the upright phone the prices of Upgrades on plate.row
// stand 4 px high in all 72 looks, and the same prices on Buy Confirm (2) and Refund Confirm (2)").
// THE RULE: the lead's of Dec 7, 2026, 1:00 PM MT, "every word judged on a container stands with the middle of
// its capitals body within 2 px of the middle of the painted face of its container, up and down"; his ruling (C)
// of 1:05 PM MT: the room a picture leaves is the word's container. A row that has no room for its name, its
// pips and its price on one line carries the pips OVER the price at its right end: the price's room runs from
// the pips' foot to the foot of the row's PAINTED FACE (the lead's rule of Dec 6, 2026, 1:50 AM MT: "the flat
// face the eye sees inside the rim, the bevel [...], and not in the middle of the picture's box").
// THE FAULT: the carried files lay the pips and the price as one group whose BOXES have their middle on the
// row's box. The price's box is so the higher in its room, the more the taller the row is.
// WHAT IS READ: every carried file of Upgrades and of the two prompts that show it under them (each window at
// each Text size), bound as the page binds it on a new save and, Upgrades, as the file's own sample; each
// composed as the page composes it. On every row plate: its pips, and each word that stands under them.
// HOW THE CAPITALS ARE READ (Node has no canvas): as tests/ui/ink-middle.test.ts reads them: the composer's own
// item and the painter's own sums of where a word's canvas is put (src/ui/paint.ts `lineBox`, `wordPlace`;
// src/ui/strip-words.ts `inkPlace`, `inkRow` for a word the composer marks), the widths of the game's table and
// the capitals of the face (src/ui/face-ink.json). The drawn pixels are read on the built page by the words'
// judge. A word under pips that is not the end cell of a row, or whose capitals no table tells, is a fault here.
// THE FACE'S FOOT: the row's picture is laid in nine slices at the scale src/ui/kit-register.ts `lay` gives;
// how many rows of the picture are its foot rim is told by src/ui/frame-faces.json, the one table of the
// frames' faces, made from the pictures by tests/ui/frame-faces.py. No word and no number of the game is typed here.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { iconWidth, wordsRoom } from '../../../src/ui/beside';
import type { Binder } from '../../../src/ui/bind';
import * as buy from '../../../src/ui/binders/buy_confirm';
import * as refund from '../../../src/ui/binders/refund_confirm';
import * as forge from '../../../src/ui/binders/upgrades';
import type { Item } from '../../../src/ui/compose';
import ink from '../../../src/ui/face-ink.json';
import faces from '../../../src/ui/frame-faces.json';
import { COMMITTED, lay } from '../../../src/ui/kit-register';
import type { LayoutElement } from '../../../src/ui/layouts';
import { lineMeasure, widths } from '../../../src/ui/own-words';
import { capsOf, inkPlace, inkRow, wordInk } from '../../../src/ui/strip-words';
import type { Rect } from '../../../src/ui/window-rule';
import { G2_READS_FILES_MS, boundOf, carried, composedOf, forgeOn, said } from './g2-kit';
import type { Carried } from './g2-kit';

// The time limit of every test of this file, by its name (tests/ui/binders/g2-kit.ts; the lead's rule 1 of Dec 4, 2026, 1:22 AM MT).
vi.setConfig({ testTimeout: G2_READS_FILES_MS });

/** The three screens that show the list of Upgrades, each with its binder. */
const SHOWS: readonly { screen: string; bind: Binder }[] = [forge, buy, refund].map((m) => ({ screen: m.screens[0], bind: m.bind }));
const NONE = [].length;
const ONE = [SHOWS[0]].length;
/** The row's plate and its pips, as the kit names them (public/assets/ui/kit/register.json). */
const [ROW, PIPS] = ['plate.row', 'pips'] as const;
/** The rule's own measure: "within 2 px of the middle" (the lead, Dec 7, 2026, 1:00 PM MT). */
const RULE_PX = 2;
/** What a sum of the composer's lengths may add, in px: far under a pixel. */
const HAIR_PX = 0.01;
const HALF = 2;
/** How many faults a red test shows of all it found. */
const SHOWN = 8;
/** The row of the table for the row's picture: `foot`, how many rows in from the picture's foot its face begins. */
const FACE = (faces as unknown as { parts: Record<string, { foot: number } | undefined> }).parts[ROW];

type Word = Item & { kind: 'text' };
type Paint = typeof import('../../../src/ui/paint');
let paint: Paint;
const LINE = ink as unknown as { rise: number; fall: number };
const bottom = (r: Rect): number => r.y + r.height;
const right = (r: Rect): number => r.x + r.width;
const midY = (r: Rect): number => r.y + r.height / HALF;
const within = (inner: Rect, outer: Rect): boolean => inner.x >= outer.x - HAIR_PX && inner.y >= outer.y - HAIR_PX && right(inner) <= right(outer) + HAIR_PX && bottom(inner) <= bottom(outer) + HAIR_PX;
const lapsAcross = (a: Rect, b: Rect): boolean => Math.min(right(a), right(b)) - Math.max(a.x, b.x) > HAIR_PX;
const isRow = (item: Item): boolean => item.kind === 'rect' && item.piece?.part === ROW;

/**
 * The row of the middle of a one-line word's capitals as the painter draws them, in px (tests/ui/ink-middle.test.ts
 * `inkDrawn`, up and down): the canvas of the word put where the painter's sums put it, its baseline on its row,
 * the capitals' height over it. Null where no table holds a measure of the word.
 */
function capitalsOf(item: Word, el: LayoutElement): number | null {
  const measure = lineMeasure(el.style, (el as { weight?: number }).weight, el.tracking_em);
  const of = wordInk(item.text, item.sizePx, item.weight);
  const caps = capsOf(item.sizePx, item.weight);
  if (measure === null || caps === null || item.unit === undefined) return null;
  const letters = measure(item.text, item.sizePx);
  // Beside an icon the words are fitted in the room the icon and its gap leave (src/ui/paint.ts `beside`).
  const room = item.icon === undefined ? item.rect : wordsRoom(item.rect, { width: iconWidth(COMMITTED, item.icon.piece, item.icon.h), height: item.icon.h, gap: item.icon.gap, side: item.icon.side });
  const fit = Math.min(ONE, room.width > NONE ? room.width / Math.max(ONE, letters) : ONE);
  const line = Math.max(ONE, item.sizePx * Math.max(item.lineHeight, ONE));
  const points = item.sizePx / item.unit;
  // The canvas of the model has its baseline on its first row: only where the canvas is put is asked.
  const box = paint.lineBox(line, ONE, { ascent: NONE, content: line }, { rise: Math.round(LINE.rise * points), fall: Math.round(LINE.fall * points), unit: item.unit });
  const row = box.top + (box.base ?? NONE);
  const y = item.ink === true && of !== null ? inkPlace(room, of, letters - (item.tracking ?? NONE) * item.sizePx, row, fit).y
    : item.caps === true ? inkRow(item.rect, caps, row, fit)
    : item.icon !== undefined ? Math.round(item.rect.y + (item.rect.height - box.height * fit) / HALF - box.top * fit)
    : paint.wordPlace(room, item.align, item.valign, letters * fit, box, fit).y;
  return y + Math.round(row) * fit - (caps * fit) / HALF;
}

interface Read { where: string; file: string; screen: string; window: string; off: number; box: number }
const READ: Read[] = [];
const UNREAD: string[] = [];
let unlaid = NONE;

/**
 * Every word that stands under the pips of its row plate, with how far the middle of its capitals stands off
 * the middle of its room (`off`, px; under nought is high), and the middle of its box (`box`).
 */
function readOf(screen: string, of: Carried, what: string, elements: LayoutElement[]): void {
  const items = composedOf(of.file, elements).items;
  // The end cells of the rows, by what each says: a price, a count, the word of a thing owned.
  const cells = new Map(forge.rowsOf(elements).flatMap(({ row }) => { const cell = forge.endCell(row); return cell === null ? [] : [[said(cell), cell] as const]; }));
  items.forEach((plate, at) => {
    if (!isRow(plate) || plate.kind !== 'rect') return;
    const laid = lay(COMMITTED, plate.piece, plate.rect);
    if (laid.kind !== 'slices' || FACE === undefined) { unlaid += ONE; return; }
    const face = bottom(plate.rect) - FACE.foot * laid.scale;
    // What the row carries: what is drawn after its plate and inside it, up to the first thing that is not.
    const end = items.findIndex((item, i) => i > at && (isRow(item) || !within(item.rect, plate.rect)));
    const on = items.slice(at + ONE, end < NONE ? undefined : end);
    const pips = on.filter((item) => item.kind === 'rect' && item.piece?.part === PIPS);
    for (const word of on) {
      if (word.kind !== 'text') continue;
      const over = pips.filter((pip) => bottom(pip.rect) <= word.rect.y + HAIR_PX && lapsAcross(pip.rect, word.rect));
      if (over.length === NONE) continue;
      const where = `${of.name} (${what}) "${word.text}"`;
      const cell = cells.get(word.text);
      const capitals = cell === undefined || (word.told?.length ?? ONE) > ONE || word.valign !== 'middle' ? null : capitalsOf(word, cell);
      if (capitals === null) { UNREAD.push(where); continue; }
      const room = (Math.max(...over.map((pip) => bottom(pip.rect))) + face) / HALF;
      READ.push({ where, file: `${screen}/${of.name}`, screen, window: `${of.family}${of.size}`, off: capitals - room, box: midY(word.rect) - room });
    }
  });
}

describe('a price under its pips stands in the middle of the room the pips leave', () => {
  // The hook's own time limit, by its name (the lead's ruling of Dec 9, 2026, 3:57 AM MT: "Every beforeAll of
  // tests/ui/binders that READS THE CARRIED FILES carries the named limit G2_READS_FILES_MS as its second argument"):
  // it binds the carried files, as the tests do.
  beforeAll(async () => {
    await widths();
    // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none (tests/ui/warning-walk.ts `ready`).
    if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
    paint = await import('../../../src/ui/paint');
    for (const { screen, bind } of SHOWS) {
      for (const of of carried(screen)) {
        readOf(screen, of, 'a new save', boundOf(bind, screen, of));
        if (screen === forge.screens[0]) readOf(screen, of, 'the file\'s own', boundOf(bind, screen, of, forgeOn(structuredClone(of.file.elements))));
      }
    }
  }, G2_READS_FILES_MS);

  it('the rows are read: each of the three screens carries prices under pips, and every row plate is laid by its picture', () => {
    const by = SHOWS.map(({ screen }) => `${screen} ${READ.filter((r) => r.screen === screen).length}`);
    const windows = [...new Set(READ.map((r) => r.window))].sort();
    console.log(`upgrades-stack: ${READ.length} words under pips (${by.join(', ')}) in ${windows.length} windows and sizes: ${windows.join(', ')}; row plates not laid by the picture: ${unlaid}`);
    for (const { screen } of SHOWS) expect(READ.filter((r) => r.screen === screen).length, screen).toBeGreaterThan(NONE);
    expect(unlaid).toBe(NONE);
  });

  it('every word under pips is the end cell of its row, on one line in the middle of its box, and the tables tell its capitals', () => {
    console.log(`upgrades-stack: ${UNREAD.length} words under pips are not read${UNREAD.slice(NONE, SHOWN).map((b) => `\n  ${b}`).join('')}`);
    expect(UNREAD.slice(NONE, SHOWN)).toEqual([]);
  });

  it('the middle of its capitals stands within the rule of the middle of the room from the pips\' foot to the foot of the row\'s painted face', () => {
    const off = READ.filter((r) => Math.abs(r.off) > RULE_PX);
    const told = [...new Set(READ.map((r) => r.window))].sort().map((window) => {
      const of = READ.filter((r) => r.window === window);
      const offs = of.map((r) => r.off);
      const boxes = of.map((r) => r.box);
      return `\n  ${window}: ${of.length} read in ${new Set(of.map((r) => r.file)).size} files, ${of.filter((r) => Math.abs(r.off) > RULE_PX).length} off, the capitals from ${Math.min(...offs).toFixed(HALF)} to ${Math.max(...offs).toFixed(HALF)} px, the boxes from ${Math.min(...boxes).toFixed(HALF)} to ${Math.max(...boxes).toFixed(HALF)} px`;
    });
    console.log(`upgrades-stack: ${off.length} of ${READ.length} words under pips stand more than ${RULE_PX} px off the middle of their room (under nought is high)${told.join('')}`);
    expect(off.slice(NONE, SHOWN).map((r) => `${r.where}: ${r.off.toFixed(HALF)} px`)).toEqual([]);
  });
});
