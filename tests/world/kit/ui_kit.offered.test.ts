// KIT 24 (the lead's order of Dec 4, 2026, 7:57 AM MT): the pieces offered ahead of the layouts that will name
// them, where a carried layout still holds a stand-in: the chest seen from the front, closed and open (the alpha
// lifted by script at the cut, one width, the body at one scale), the pointed divider's arm and star, and the
// picture's field as nine slices, with its states chosen and locked. Every number here is read on the pictures or on the layouts; the takes are
// working looks, NOT APPROVED.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';
import { LAYOUTS, OFFERED, ROOT, SRC, build } from '../../../pipeline/art/ui_kit.mjs';

type Sides = { left: number; top: number; right: number; bottom: number };
type Row = { file: string; size: [number, number]; kind: string; slice?: Sides; slice_pt?: number; caps?: [number, number]; middle?: string; copy_of?: string; from: string; status?: string; asked_by?: string[]; awaited_by?: string[]; bound?: string };
type Picture = { width: number; height: number; data: Uint8Array };
type Element = { name?: string; part?: string; note?: string; stroke_w?: number; children?: Element[] };

/** The limit of a test of this file, in ms of the runner's clock (no number of the game): each reads the built kit and decodes pictures. */
const READS_MS = 60_000;

/** The offered names, each with the kind the lead ruled for it (7:47 and 7:57 AM MT). */
const KINDS: Record<string, string> = { 'button.seat': 'piece', 'chest.front.closed': 'piece', 'chest.front.open': 'piece', 'divider.arm': 'plate', 'divider.star': 'piece', 'well.art.field': 'frame', 'well.art.field.chosen': 'frame', 'well.art.field.locked': 'frame' };
/** The field and its two states (the lead's word of Dec 4, 2026, 7:47 AM MT: "The states of the field (chosen, locked) after it"), each with the kit's own tile it is the nine slices of. */
const FIELDS: Record<string, string> = { 'well.art.field': 'well.art', 'well.art.field.chosen': 'well.art.chosen', 'well.art.field.locked': 'well.art.locked' };
/** The word every one of them is registered by. */
const STATUS = 'not approved';
/** An alpha this high is whole (the makers' WHOLE); a pixel fainter than DRAWN is not drawn; one above HALF is of the shape. No number of the game. */
const WHOLE = 250;
const MOST = 255;
const DRAWN = 8;
const HALF = 127;
const CHANNELS = 4;
/** How far two measures of one thing may lie apart, in px of the picture: the rounding of a reduction and of a middle. */
const ROUNDING = 1;
/** How far beyond the cut corner a slice of the field may reach, in px of the picture. */
const SPARE = 2;
/** How far the rim, drawn at the part's `slice_pt`, may lie from the layout's own line, in units of the layout. */
const NEAR = 0.5;
/** How deep the outline band of the open chest's lid is read, in px of the picture: past its dark outline, well inside its rim. */
const BAND = 12;
/** Gold, as against the kit's iron and its wood: a pixel whose greatest channel is at least BRIGHT and whose least channel is under 1 / FAR of it. Iron is grey, the outline dark. */
const BRIGHT = 140;
const FAR = 2;
/** The share of the lid's outline band that may still be gold: the two ends of the body's back rim lie in it, and they stay gold. */
const GOLD_LEFT = 0.05;
/** How far from the lid's outline the mending may reach, in px of the picture: the rim, its corner blocks, its clasp and its hinge blocks lie no deeper (READ on the take). */
const REACH = 68;
/** The layout whose line the field's rim is held to, and its element (the wide window's tile by code, at the plain size of the words). */
const TILE = { layout: 'teach_captions/teach_first_chest_summary_computer.json', element: 'Greatsword picture tile' };

/** How a stand-in's note begins, and the words by which a note says it waits for the kit's tile as nine slices (READ on the carried layouts' notes). */
const STAND_IN = 'STAND-IN';
const NINE = 'until well.art is painted as a nine-slice';
/** How many letters of a note a failure shows: the test's own, no number of the game. */
const SHOWN = 72;

/**
 * THE PIECES AS CUT (KIT 32): this file holds each offered piece to its take, its shape and the numbers read on
 * it, so it reads the kit before any trim. A piece no window draws as large as it is cut ships smaller, and
 * tests/world/kit/ui_kit.trim.test.ts holds that: the made file to the file read here, and its row to the row
 * read here but for its px (size, frame and cuts, in the made file's px).
 */
const made = build(ROOT, { trim: {} });
const parts = (made.register as { parts: Record<string, Row>; lacking: { name: string }[] }).parts;
const files = made.files as Map<string, Uint8Array>;
const pictureOf = (name: string): Picture => decodePng(Buffer.from(files.get(parts[name]!.file)!), name) as Picture;
const alpha = (p: Picture, x: number, y: number): number => p.data[(y * p.width + x) * CHANNELS + CHANNELS - 1]!;
/** A row of a picture: its first and last pixel of the shape, and the width between; null where it holds none. */
const span = (p: Picture, y: number): { first: number; last: number; wide: number } | null => {
  let first = -1, last = -1;
  for (let x = 0; x < p.width; x += 1) if (alpha(p, x, y) > HALF) { if (first < 0) first = x; last = x; }
  return first < 0 ? null : { first, last, wide: last - first + 1 };
};
/** Whether a row of a picture holds a drawn pixel. */
const drawnRow = (p: Picture, y: number): boolean => { for (let x = 0; x < p.width; x += 1) if (alpha(p, x, y) > DRAWN) return true; return false; };
/** A chest's body (pieces/make.py `body`, the same reading, written again): the waist's width and its middle. */
const bodyOf = (p: Picture): { waist: number; middle: number } => {
  const rows = Array.from({ length: p.height }, (_, y) => span(p, y));
  const wide = rows.map((r) => r?.wide ?? 0);
  const foot = p.height - 1;
  const widest = wide.indexOf(Math.max(...wide));
  const from = widest + Math.floor((foot - widest + 1) / 2);
  const feet = from + wide.slice(from).indexOf(Math.max(...wide.slice(from)));
  const between = wide.slice(widest + 1, feet);
  const at = widest + 1 + between.indexOf(Math.min(...between));
  return { waist: wide[at]!, middle: (rows[at]!.first + rows[at]!.last + 1) / 2 };
};
/** Every element of every carried layout, with its screen. */
const elements = (): [string, Element][] => {
  const out: [string, Element][] = [];
  for (const screen of readdirSync(join(ROOT, LAYOUTS), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort()) {
    for (const f of readdirSync(join(ROOT, LAYOUTS, screen)).filter((n) => n.endsWith('.json')).sort()) {
      const walk = (e: Element): void => { out.push([screen, e]); for (const c of e.children ?? []) walk(c); };
      for (const e of JSON.parse(readFileSync(join(ROOT, LAYOUTS, screen, f), 'utf8')).elements ?? []) walk(e);
    }
  }
  return out;
};

describe('the pieces offered ahead of the layouts that will name them (KIT 24)', { timeout: READS_MS }, () => {
  it('builds with no fault', () => {
    expect(made.faults).toEqual([]);
  });

  it('each has a row of its kind, not approved, and says who waits for it: the screens whose layouts hold its stand-in, until one names it', () => {
    expect(Object.keys(OFFERED).sort()).toEqual(Object.keys(KINDS).sort());
    const all = elements();
    for (const [name, notes] of Object.entries(OFFERED as Record<string, string[]>)) {
      const row = parts[name];
      expect(row, name).toBeDefined();
      expect(row!.kind, name).toBe(KINDS[name]);
      expect(row!.status, name).toBe(STATUS);
      expect(typeof row!.bound, name).toBe('string');
      const waits = [...new Set(all.filter(([, e]) => typeof e.note === 'string' && notes.some((n) => e.note!.startsWith(n))).map(([s]) => s))].sort();
      const names = [...new Set(all.filter(([, e]) => e.part === name).map(([s]) => s))].sort();
      // A name no layout stands in for and none names is offered to no one.
      expect(waits.length + names.length, name).toBeGreaterThan(0);
      if (names.length === 0) { expect(row!.awaited_by, name).toEqual(waits); expect(row!.asked_by ?? [], name).toEqual([]); }
      else { expect(row!.asked_by, name).toEqual(names); expect(row!.awaited_by, name).toBeUndefined(); }
      expect((made.register as { lacking: { name: string }[] }).lacking.map((l) => l.name), name).not.toContain(name);
    }
  });

  it('the two chests are of one width, their alpha lifted, the body at one scale and one place, the foot on the foot, the open one taller by its lid', () => {
    const closed = pictureOf('chest.front.closed'), open = pictureOf('chest.front.open');
    expect(closed.width).toBe(open.width);
    expect(open.height).toBeGreaterThan(closed.height);
    const a = bodyOf(closed), b = bodyOf(open);
    expect(Math.abs(a.waist - b.waist)).toBeLessThanOrEqual(ROUNDING);
    expect(Math.abs(a.middle - b.middle)).toBeLessThanOrEqual(ROUNDING);
    for (const [name, p, body] of [['closed', closed, a], ['open', open, b]] as const) {
      // The body stands in the middle of the canvas, and the foot on its last row: no clear row under it.
      expect(Math.abs(body.middle - p.width / 2), name).toBeLessThanOrEqual(ROUNDING);
      expect(drawnRow(p, p.height - 1), name).toBe(true);
      expect(drawnRow(p, 0), name).toBe(true);
      // Lifted: no pixel is left as near whole as the tool leaves an inside, and the inside is whole.
      let near = 0, whole = 0, drawn = 0;
      for (let i = CHANNELS - 1; i < p.data.length; i += CHANNELS) { const v = p.data[i]!; if (v >= WHOLE && v < MOST) near += 1; if (v === MOST) whole += 1; if (v > DRAWN) drawn += 1; }
      expect(near, name).toBe(0);
      expect(whole / drawn, name).toBeGreaterThan(HALF / MOST);
    }
    // The takes themselves hold the near-whole inside (so the lifting is a thing done, not a thing found).
    for (const take of ['chest_closed_t1.png', 'chest_open_t1.png']) {
      const p = decodePng(readFileSync(join(ROOT, SRC, 'original/takes', take)), take) as Picture;
      let near = 0;
      for (let i = CHANNELS - 1; i < p.data.length; i += CHANNELS) if (p.data[i]! >= WHOLE && p.data[i]! < MOST) near += 1;
      expect(near, take).toBeGreaterThan(0);
    }
  });

  it('the open chest\'s lid is rimmed in iron as the closed chest\'s is banded (BUILD-53, point 11 (a)): its outline band holds no gold, and nothing but the lid\'s rim is repainted: no alpha, no pixel of the body', () => {
    const open = pictureOf('chest.front.open');
    const take = decodePng(readFileSync(join(ROOT, SRC, 'original/takes/chest_open_t1.png')), 'the take') as Picture;
    const wide = Array.from({ length: open.height }, (_, y) => span(open, y)?.wide ?? 0);
    const widest = wide.indexOf(Math.max(...wide));
    // The neck: the narrowest row of the lower half of the way from the top down to the picture's widest row; the lid lies above it.
    const from = Math.floor(widest / 2);
    const neck = from + wide.slice(from, widest).indexOf(Math.min(...wide.slice(from, widest)));
    expect(neck).toBeGreaterThan(from);
    // Whether a pixel of the piece is not of the shape (outside the picture is not).
    const clear = (x: number, y: number): boolean => x < 0 || y < 0 || x >= open.width || y >= open.height || alpha(open, x, y) <= HALF;
    // How near the outline a pixel lies: whether a pixel not of the shape stands within `reach` of it, along the rows and the columns.
    const nearOutline = (reach: number): Uint8Array => {
      const rows = new Uint8Array(open.width * open.height), out = new Uint8Array(open.width * open.height);
      for (let y = 0; y < open.height; y += 1) for (let x = 0; x < open.width; x += 1) for (let d = -reach; d <= reach; d += 1) if (clear(x + d, y)) { rows[y * open.width + x] = 1; break; }
      for (let y = 0; y < open.height; y += 1) for (let x = 0; x < open.width; x += 1) for (let d = -reach; d <= reach; d += 1) { const yy = y + d; if (yy < 0 || yy >= open.height || rows[yy * open.width + x] === 1) { out[y * open.width + x] = 1; break; } }
      return out;
    };
    const gold = (p: Picture, i: number): boolean => { const c = [p.data[i]!, p.data[i + 1]!, p.data[i + 2]!]; return Math.max(...c) >= BRIGHT && Math.min(...c) * FAR < Math.max(...c); };
    const band = nearOutline(BAND);
    let inBand = 0, goldInBand = 0;
    for (let y = 0; y < neck; y += 1) for (let x = 0; x < open.width; x += 1) if (!clear(x, y) && band[y * open.width + x] === 1) { inBand += 1; if (gold(open, (y * open.width + x) * CHANNELS)) goldInBand += 1; }
    expect(inBand).toBeGreaterThan(0);
    expect(goldInBand / inBand).toBeLessThan(GOLD_LEFT);
    // The piece against its take: the take's drawn box, not scaled, laid at the piece's own drawn box.
    const box = (p: Picture): { x0: number; y0: number; x1: number; y1: number } => {
      let x0 = p.width, y0 = p.height, x1 = -1, y1 = -1;
      for (let y = 0; y < p.height; y += 1) for (let x = 0; x < p.width; x += 1) if (alpha(p, x, y) > DRAWN) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      return { x0, y0, x1, y1 };
    };
    const a = box(take), b = box(open);
    expect([b.x1 - b.x0, b.y1 - b.y0]).toEqual([a.x1 - a.x0, a.y1 - a.y0]);
    const deep = nearOutline(REACH);
    let alphaOther = 0, repainted = 0, astray = 0, stillGold = 0;
    for (let y = 0; y <= a.y1 - a.y0; y += 1) for (let x = 0; x <= a.x1 - a.x0; x += 1) {
      const px = x + b.x0, py = y + b.y0;
      const i = (py * open.width + px) * CHANNELS, j = ((y + a.y0) * take.width + x + a.x0) * CHANNELS;
      const was = take.data[j + CHANNELS - 1]!, is = open.data[i + CHANNELS - 1]!;
      if (is !== (was >= WHOLE ? MOST : was)) alphaOther += 1;
      if (was === 0) continue;
      let differs = false;
      for (let c = 0; c < CHANNELS - 1; c += 1) if (open.data[i + c] !== take.data[j + c]) differs = true;
      if (!differs) continue;
      repainted += 1;
      if (py >= neck || deep[py * open.width + px] !== 1) astray += 1;
      if (gold(open, i)) stillGold += 1;
    }
    expect(alphaOther).toBe(0);
    expect(repainted).toBeGreaterThan(0);
    expect(astray).toBe(0);
    expect(stillGold).toBe(0);
  });

  it('the divider\'s arm and star are boxes of the take on its whole drawn rows, pixel for pixel but for the lifted alpha; the arm a plate with the caps read on it', () => {
    const take = decodePng(readFileSync(join(ROOT, SRC, 'original/takes/divider_t1.png')), 'the take') as Picture;
    const colDrawn = Array.from({ length: take.width }, (_, x) => { for (let y = 0; y < take.height; y += 1) if (alpha(take, x, y) > DRAWN) return true; return false; });
    const rowDrawn = Array.from({ length: take.height }, (_, y) => { for (let x = 0; x < take.width; x += 1) if (alpha(take, x, y) > DRAWN) return true; return false; });
    const top = rowDrawn.indexOf(true), foot = rowDrawn.lastIndexOf(true);
    const runs: [number, number][] = [];
    for (let x = 0; x < take.width; x += 1) if (colDrawn[x] && !colDrawn[x - 1]) { let end = x; while (colDrawn[end + 1]) end += 1; runs.push([x, end + 1]); }
    // An arm, the star, an arm.
    expect(runs.length).toBe(['arm', 'star', 'arm'].length);
    const boxes: Record<string, [number, number]> = { 'divider.arm': [runs[0]![0], runs[1]![0]], 'divider.star': runs[1]! };
    for (const [name, [x0, x1]] of Object.entries(boxes)) {
      const p = pictureOf(name);
      expect([p.width, p.height], name).toEqual([x1 - x0, foot - top + 1]);
      expect(parts[name]!.size, name).toEqual([p.width, p.height]);
      let other = 0, lifted = 0;
      for (let y = 0; y < p.height; y += 1) for (let x = 0; x < p.width; x += 1) {
        const i = (y * p.width + x) * CHANNELS, j = ((y + top) * take.width + x + x0) * CHANNELS;
        const was = take.data[j + CHANNELS - 1]!, is = p.data[i + CHANNELS - 1]!;
        if (was >= WHOLE && was < MOST) { lifted += 1; if (is !== MOST) other += 1; } else if (is !== was) other += 1;
        if (was > 0) for (let c = 0; c < CHANNELS - 1; c += 1) if (p.data[i + c] !== take.data[j + c]) other += 1;
      }
      expect(other, name).toBe(0);
      expect(lifted, name).toBeGreaterThan(0);
    }
    // One height: a box of the rule's height gives the arm its own thickness beside the star.
    const arm = pictureOf('divider.arm'), star = pictureOf('divider.star');
    expect(arm.height).toBe(star.height);
    // The caps, read on the arm: the tip up to the last column of the first half more than a px off its neighbour;
    // the end all that lies after the last column of the greatest thickness (the notch and the gap to the star).
    const thick = Array.from({ length: arm.width }, (_, x) => { let n = 0; for (let y = 0; y < arm.height; y += 1) if (alpha(arm, x, y) > HALF) n += 1; return n; });
    let tip = 0;
    for (let x = 1; x < Math.floor(arm.width / 2); x += 1) if (Math.abs(thick[x]! - thick[x - 1]!) > 1) tip = x;
    const end = arm.width - 1 - thick.lastIndexOf(Math.max(...thick));
    expect(parts['divider.arm']!.caps).toEqual([tip, end]);
    expect(tip).toBeGreaterThan(0);
    // The end holds the gap: its last columns are clear, as many as the take leaves between the arm and the star.
    const gap = runs[1]![0] - runs[0]![1];
    expect(gap).toBeGreaterThan(0);
    expect(end).toBeGreaterThan(gap);
    for (let x = arm.width - gap; x < arm.width; x += 1) expect(thick[x], `column ${x}`).toBe(0);
    // Between the caps the arm is a plain taper toward the star: what a plate may lay along.
    for (let x = tip + 1; x < arm.width - end; x += 1) { expect(Math.abs(thick[x]! - thick[x - 1]!), `column ${x}`).toBeLessThanOrEqual(1); expect(thick[x]!, `column ${x}`).toBeGreaterThanOrEqual(thick[tip]!); }
    expect(thick[arm.width - end - 1]).toBeGreaterThan(thick[tip]!);
  });

  it.each(Object.entries(FIELDS))('%s is the kit\'s %s as nine slices with its own centre: one file, each slice holding its cut corner, the rim as thick as the layout\'s line', (name, tile_of) => {
    const row = parts[name];
    expect(row, name).toBeDefined();
    if (row === undefined) return;
    expect(row.middle).toBe('own');
    expect(row.copy_of).toBe(tile_of);
    expect(row.file).toBe(parts[tile_of]!.file);
    expect(row.size).toEqual(parts[tile_of]!.size);
    // The kit's own tile keeps its file's name and is no one's copy: a name offered ahead renames nothing the kit ships.
    expect(parts[tile_of]!.copy_of).toBeUndefined();
    expect(parts[tile_of]!.file.slice(0, parts[tile_of]!.file.lastIndexOf('.'))).toBe(`kit/${tile_of}`);
    const p = pictureOf(name);
    /** How light a pixel is (its three colours summed); null where it is clear. */
    const lum = (x: number, y: number): number | null => { const i = (y * p.width + x) * CHANNELS; return alpha(p, x, y) > DRAWN ? p.data[i]! + p.data[i + 1]! + p.data[i + 2]! : null; };
    // The inner line of the rim: from a side inward over the first eighth, the darkest pixel behind the lightest
    // (the rim's bright band lies between its outer line and its inner one). Along a side it lies at one depth
    // (to a px) but in the cut corners; a corner reaches as far as it does not.
    const deep = (at: (d: number) => number | null, most: number): number => {
      let light = 0, best = -1;
      for (let d = 1; d < most; d += 1) if ((at(d) ?? -1) > (at(light) ?? -1)) light = d;
      for (let d = light + 1; d < most; d += 1) { const v = at(d); if (v !== null && (best < 0 || v < at(best)!)) best = d; }
      return best;
    };
    const reach = (line: number[]): [number, number] => {
      const mid = line[Math.floor(line.length / 2)]!;
      let a = Math.floor(line.length / 2), b = a;
      while (a > 0 && Math.abs(line[a - 1]! - mid) <= ROUNDING) a -= 1;
      while (b < line.length - 1 && Math.abs(line[b + 1]! - mid) <= ROUNDING) b += 1;
      return [a, line.length - 1 - b];
    };
    const eighthW = Math.floor(p.width / 8), eighthH = Math.floor(p.height / 8);
    const topLine = Array.from({ length: p.width }, (_, x) => deep((d) => lum(x, d), eighthH));
    const footLine = Array.from({ length: p.width }, (_, x) => deep((d) => lum(x, p.height - 1 - d), eighthH));
    const leftLine = Array.from({ length: p.height }, (_, y) => deep((d) => lum(d, y), eighthW));
    const rightLine = Array.from({ length: p.height }, (_, y) => deep((d) => lum(p.width - 1 - d, y), eighthW));
    const across = [reach(topLine), reach(footLine)], down = [reach(leftLine), reach(rightLine)];
    const corner: Sides = { left: Math.max(across[0]![0], across[1]![0]), right: Math.max(across[0]![1], across[1]![1]), top: Math.max(down[0]![0], down[1]![0]), bottom: Math.max(down[0]![1], down[1]![1]) };
    const slice = row.slice!;
    for (const side of ['left', 'top', 'right', 'bottom'] as const) {
      expect(corner[side], side).toBeGreaterThan(0);
      expect(slice[side], side).toBeGreaterThanOrEqual(corner[side]);
      expect(slice[side], side).toBeLessThanOrEqual(corner[side] + SPARE);
    }
    // The rim's thickness on each side, at the side's middle: to its inner line. Drawn at the part's `slice_pt`
    // (the top slice drawn that many units high), it is the layout's own line by code.
    const rims = [topLine, footLine, leftLine, rightLine].map((line) => line[Math.floor(line.length / 2)]! + 1);
    const tile = (() => {
      let found: Element | undefined;
      const walk = (e: Element): void => { if (found === undefined && e.name === TILE.element) found = e; for (const c of e.children ?? []) walk(c); };
      for (const e of JSON.parse(readFileSync(join(ROOT, LAYOUTS, TILE.layout), 'utf8')).elements) walk(e);
      return found;
    })();
    expect(typeof tile?.stroke_w).toBe('number');
    for (const rim of rims) expect(Math.abs((rim * row.slice_pt!) / slice.top - tile!.stroke_w!), `a rim of ${rim} px`).toBeLessThanOrEqual(NEAR);
  });

  it('every stand-in of the carried layouts that waits for well.art as nine slices is one the field\'s row names: none is left out of who waits', () => {
    const notes = (OFFERED as Record<string, string[]>)['well.art.field']!;
    const waiting = elements().filter(([, e]) => typeof e.note === 'string' && e.note.startsWith(STAND_IN) && e.note.includes(NINE));
    expect(waiting.length).toBeGreaterThan(0);
    const unnamed = [...new Set(waiting.filter(([, e]) => !notes.some((n) => e.note!.startsWith(n))).map(([screen, e]) => `${screen}: ${e.note!.slice(0, SHOWN)}`))];
    expect(unnamed).toEqual([]);
    // And the row says every screen of them waits, until a layout names the part.
    const screens = [...new Set(waiting.map(([screen]) => screen))].sort();
    if ((parts['well.art.field']!.asked_by ?? []).length === 0) expect(parts['well.art.field']!.awaited_by).toEqual(screens);
  });

  it('a tile that changes its state does not move: the two states are cut and drawn as the field is, and each is told from it on its picture', () => {
    const field = parts['well.art.field']!;
    const states = Object.keys(FIELDS).filter((n) => n !== 'well.art.field');
    expect(states.length).toBeGreaterThan(0);
    for (const name of states) {
      const row = parts[name];
      expect(row, name).toBeDefined();
      if (row === undefined) continue;
      expect(row.size, name).toEqual(field.size);
      expect(row.slice, name).toEqual(field.slice);
      expect(row.slice_pt, name).toBe(field.slice_pt);
      // Another picture than the field's, shipped once under the kit's own tile of that state.
      expect(row.file, name).not.toBe(field.file);
    }
    const colour = (p: Picture, x: number, y: number): [number, number, number] => { const i = (y * p.width + x) * CHANNELS; return [p.data[i]!, p.data[i + 1]!, p.data[i + 2]!]; };
    /** How yellow a picture's rim is: over its drawn pixels in the outer half of its slices, all round, the mean of green less blue (gold is yellow; the field's rim is bronze, its ground brown). */
    const yellow = (name: string): number => {
      const p = pictureOf(name), s = parts[name]!.slice!;
      let sum = 0, all = 0;
      for (let y = 0; y < p.height; y += 1) for (let x = 0; x < p.width; x += 1) {
        const rim = x < s.left / FAR || y < s.top / FAR || x >= p.width - s.right / FAR || y >= p.height - s.bottom / FAR;
        if (!rim || alpha(p, x, y) <= HALF) continue;
        const [, g, b] = colour(p, x, y);
        all += 1;
        sum += g - b;
      }
      return sum / all;
    };
    /** How light a picture's ground is: its middle pixel's three colours summed. */
    const ground = (name: string): number => { const p = pictureOf(name); return colour(p, Math.floor(p.width / 2), Math.floor(p.height / 2)).reduce((a, b) => a + b, 0); };
    if (parts['well.art.field.chosen'] === undefined || parts['well.art.field.locked'] === undefined) return;
    // Chosen: the rim is gold where the field's is bronze (more than twice as yellow); the ground is the field's (to a few steps of a channel).
    expect(yellow('well.art.field.chosen')).toBeGreaterThan(yellow('well.art.field') * FAR);
    expect(Math.abs(ground('well.art.field.chosen') - ground('well.art.field'))).toBeLessThanOrEqual(DRAWN);
    // Locked: the rim is the field's bronze still (no gold: under half the chosen rim's yellow); the ground is darker than the field's.
    expect(yellow('well.art.field.locked') * FAR).toBeLessThan(yellow('well.art.field.chosen'));
    expect(ground('well.art.field.locked')).toBeLessThan(ground('well.art.field'));
  });
});
