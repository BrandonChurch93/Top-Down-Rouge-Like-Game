// THE WORDS OF THE RUN'S TOP STRIP STAND CENTRED (the lead's rule of Dec 5, 2026, 10:01 PM MT, on Brandon's word
// of 9:31 PM after playing; src/ui/strip-words.ts): "every word of the top strip [...] stands centred BOTH WAYS
// in the CLEAR ROOM of its plate: the room the plate leaves between its own inner edges once its seal or icon
// and that icon's gap are taken off. Across: the middle of the word's drawn ink at the middle of that room. Up
// and down: the middle of the digits' or capitals' height at the middle of the plate (the ink, not the line
// box). [...] The coin and the skull are centred up and down in their plates as well."
// WHAT IS READ: every carried file of the HUD (its states, in the four windows, at the Text sizes), twice: at the
// start of a ride (the binder's own values of a run just begun: the shortest) and as carried (the record's
// values, which its boxes were cut for: the longest the files hold).
// HOW THE INK IS READ (Node has no canvas): the composer's own item of the word; the painter's own sums of where
// a word's canvas is put (src/ui/paint.ts `lineBox`, `wordPlace`; src/ui/strip-words.ts `inkPlace` where the
// item is set by its ink); the widths of the game's table (src/ui/own-words.ts); and where the ink of the
// face's letters stands in their advance and over the baseline (src/ui/face-ink.json, from the font file by
// tests/ui/fit/face-ink.py). The face's line is counted as the browser counts it (whole points of its rise and
// fall at the word's size). THE ROOM is worked out here on its own, from the composed plates and icons, the
// register's rows and the carried gap, and not taken from the rule under test.
// TO WHAT: half a device pixel, both ways (a word's canvas is put on a whole pixel). It is the sums' half
// pixel: the drawn pixels themselves are read on the built page by a probe, not by this test.
// No word and no number of the game is typed.
import { readdirSync, readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore } from '../../src/app/core';
import { bindHud } from '../../src/ui/bind';
import type { Item } from '../../src/ui/compose';
import ink from '../../src/ui/face-ink.json';
import { COMMITTED, rowOf } from '../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { lineMeasure } from '../../src/ui/own-words';
import { inkPlace, STRIP_KEYS, wordInk } from '../../src/ui/strip-words';
import { FAMILIES, referenceWindow, textScales } from '../../src/ui/window-rule';
import type { Rect } from '../../src/ui/window-rule';
import { words } from '../../src/ui/words';
import { bottom, composed, ready, right, type Word } from './warning-walk';

/** The limit of each test here, its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT): the core is stepped to a run's start and every carried file of the HUD is read and composed twice. */
const STRIP_MS = 240_000;
/** Half a device pixel: what the middle of a word's ink may stand off the middle of its room. A unit of the measure. */
const HALF_PX = 0.5;
/** What a sum of the table's rounded lengths may add to it, in px: far under a pixel. */
const HAIR_PX = 0.01;
/** How many faults a red test shows of all it found. */
const SHOWN = 6;
const HUD = new URL('../../src/ui/layouts/hud/', import.meta.url);
type Paint = typeof import('../../src/ui/paint');
let paint: Paint;
const midX = (r: Rect): number => r.x + r.width / 2;
const midY = (r: Rect): number => r.y + r.height / 2;
const rowsMeet = (a: Rect, b: Rect): boolean => a.y < bottom(b) && b.y < bottom(a);
const face = ink as unknown as { rise: number; fall: number };

/** A run on the registry, just begun (tests/ui/binders/hud.test.ts makes one so). */
function startOfRide() {
  const windows = showcase.windows as unknown as Record<string, { width: number; height: number }>;
  const core = createCore({ window: referenceWindow('wide', windows['wide']!), seed: showcase.seed });
  core.openScreen('title', 'first_ride');
  core.act('menu.title.ride');
  core.step();
  const state = core.state();
  if (state === null) throw new Error('no run started');
  return state;
}

/** Where the ink of a one-line word is drawn, in device px: across, the ink of its first letter to the ink of its last; up and down, the height of its capitals and figures over its baseline. */
function inkDrawn(item: Word, el: LayoutElement): Rect {
  const measure = lineMeasure(el.style, (el as { weight?: number }).weight, el.tracking_em);
  const of = wordInk(item.text, item.sizePx, item.weight);
  if (measure === null || of === null || item.unit === undefined) throw new Error(`no measure of ${item.text}`);
  const spacing = (item.tracking ?? 0) * item.sizePx;
  const letters = measure(item.text, item.sizePx);
  const fit = Math.min(1, item.rect.width > 0 ? item.rect.width / Math.max(1, letters) : 1);
  const line = Math.max(1, item.sizePx * Math.max(item.lineHeight, 1));
  const points = item.sizePx / item.unit;
  // The canvas of the model has its baseline on its first row: only where the canvas is put is asked.
  const box = paint.lineBox(line, 1, { ascent: 0, content: line }, { rise: Math.round(face.rise * points), fall: Math.round(face.fall * points), unit: item.unit });
  const row = box.top + (box.base ?? 0);
  const at = item.ink === true ? inkPlace(item.rect, of, letters - spacing, row, fit) : paint.wordPlace(item.rect, item.align, item.valign, letters * fit, box, fit);
  const base = at.y + Math.round(row) * fit;
  return { x: at.x + of.left * fit, y: base - of.caps * fit, width: (letters - spacing - of.left - of.right) * fit, height: of.caps * fit };
}

interface Judged { file: string; when: string; word: string; ink: Rect; room: Rect; plate: Rect; icon: Rect | null }

/** The clear room of a word among the composed items: see the head of this file and src/ui/strip-words.ts. */
function roomOf(items: readonly Item[], at: number, mid: { x: number; y: number }, own: Rect, gap: (part: string) => number): { room: Rect; plate: Rect; icon: Rect | null } {
  const rowAt = (k: number) => { const it = items[k]!; return it.kind !== 'text' && it.piece !== undefined && !('well' in it) ? rowOf(COMMITTED, it.piece)?.row : undefined; };
  const edges = (k: number): [number, number] | undefined => rowAt(k)?.clear_from;
  let on = -1;
  for (let k = 0; k < at; k += 1) {
    const r = items[k]!.rect;
    if ((rowAt(k)?.kind === 'piece' || edges(k) !== undefined) && mid.x >= r.x && mid.x <= right(r) && mid.y >= r.y && mid.y <= bottom(r)) on = k;
  }
  if (on < 0) return { room: own, plate: own, icon: null };
  const plate = items[on]!.rect;
  const clear = edges(on);
  if (clear === undefined) return { room: plate, plate, icon: null };
  const scale = plate.height / rowAt(on)!.size[1];
  let left = plate.x + clear[0] * scale;
  const end = right(plate) - clear[1] * scale;
  let icon: Rect | null = null;
  items.forEach((other, k) => {
    const r = other.rect;
    if (k === on || rowAt(k) === undefined || !rowsMeet(r, plate) || !(midX(r) < mid.x && right(r) > plate.x && r.x < right(plate))) return;
    if (rowAt(k)!.kind === 'piece' && k > on && k < at && other.kind !== 'text') { icon = r; left = Math.max(left, right(r) + gap(other.piece!.part)); }
    else if (edges(k) !== undefined && k > on) left = Math.max(left, right(r));
  });
  return { room: { x: left, y: plate.y, width: end - left, height: plate.height }, plate, icon };
}

const judged: Judged[] = [];
let files = 0;

beforeAll(async () => {
  await ready();
  paint = await import('../../src/ui/paint');
  const state = startOfRide();
  for (const name of readdirSync(HUD).filter((n) => n.endsWith('.json')).sort()) {
    files += 1;
    const carried = JSON.parse(readFileSync(new URL(name, HUD), 'utf8')) as LayoutFile;
    const begun = structuredClone(carried);
    bindHud(begun.elements, state);
    for (const [when, file] of [['at the start of a ride', begun], ['as carried', carried]] as const) {
      const items = composed(file);
      let from = 0;
      for (const el of file.elements) {
        if (el.text_key === undefined || !el.text_key.startsWith(STRIP_KEYS) || el.hidden === true || el.box === undefined) continue;
        const text = words(el.text_key, el.vars);
        const at = items.findIndex((item, k) => k >= from && item.kind === 'text' && item.text === text);
        if (at < 0) throw new Error(`${name}: ${text} is not composed`);
        from = at + 1;
        const item = items[at] as Word;
        const drawn = inkDrawn(item, el);
        // The icon's gap as the file carries it: from the icon's end to the word's left edge, in the layout's units.
        const gap = (part: string): number => {
          const piece = file.elements.find((e) => e.part === part && e.box !== undefined && e.box[1]! < el.box![1]! + el.box![3]! && el.box![1]! < e.box[1]! + e.box[3]! && e.box[0]! < el.box![0]!);
          return piece === undefined ? 0 : Math.max(0, el.box![0]! - piece.box![0]! - piece.box![2]!) * item.unit!;
        };
        judged.push({ file: name, when, word: text, ink: drawn, ...roomOf(items, at, { x: midX(drawn), y: midY(drawn) }, item.rect, gap) });
      }
    }
  }
}, STRIP_MS);

const off = (n: number): string => n.toFixed(2);
const told = (faults: string[]): { count: number; first: string[] } => ({ count: faults.length, first: faults.slice(0, SHOWN) });

describe('the words of the run\'s top strip stand centred in the clear room of their plates', () => {
  it('every carried file of the HUD is read: its states in every window at every Text size, and words of the strip in each', () => {
    const states = new Set(readdirSync(HUD).filter((n) => n.endsWith('.json')).map((n) => FAMILIES.reduce((s, f) => s.replace(new RegExp(`_${f}(_t\\d+)?\\.json$`), ''), n)));
    expect(files).toBe(states.size * FAMILIES.length * textScales().length);
    expect(judged.length).toBeGreaterThan(files);
  }, STRIP_MS);

  it('ACROSS: the middle of a word\'s ink stands at the middle of its clear room, to half a device pixel, at the start of a ride and as carried', () => {
    const faults = judged.filter((j) => Math.abs(midX(j.ink) - midX(j.room)) > HALF_PX + HAIR_PX)
      .map((j) => `${j.file} ${j.when}: "${j.word}" stands ${off(midX(j.ink) - midX(j.room))} px right of the middle of its room (${off(j.room.x)} to ${off(right(j.room))})`);
    expect(told(faults)).toEqual(told([]));
  }, STRIP_MS);

  it('UP AND DOWN: the middle of the height of a word\'s capitals and figures stands at the middle of its plate, to half a device pixel', () => {
    const faults = judged.filter((j) => Math.abs(midY(j.ink) - midY(j.plate)) > HALF_PX + HAIR_PX)
      .map((j) => `${j.file} ${j.when}: "${j.word}" stands ${off(midY(j.ink) - midY(j.plate))} px under the middle of its plate (${off(j.plate.y)} to ${off(bottom(j.plate))})`);
    expect(told(faults)).toEqual(told([]));
  }, STRIP_MS);

  it('THE ICONS: the seal or icon before a word on its plate stands with its middle at the plate\'s, up and down, to half a device pixel', () => {
    const withIcon = judged.filter((j) => j.icon !== null);
    expect(withIcon.length).toBeGreaterThan(files);
    const faults = withIcon.filter((j) => Math.abs(midY(j.icon!) - midY(j.plate)) > HALF_PX + HAIR_PX)
      .map((j) => `${j.file} ${j.when}: the piece before "${j.word}" stands ${off(midY(j.icon!) - midY(j.plate))} px under the middle of its plate`);
    expect(told(faults)).toEqual(told([]));
  }, STRIP_MS);
});
