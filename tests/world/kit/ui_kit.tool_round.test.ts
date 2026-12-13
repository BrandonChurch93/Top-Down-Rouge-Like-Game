// KIT 192, THE ROUND TOOLS OF LEVEL UP, THE SHEETS (the keeper's row O3525; the lead's sa145 (3) and kt115 of
// Dec 12, 2026: "the round tool button with its count badge and its states, and the four tool icons, are yours by
// rule 17 of 037 (the first round, sheets first). They are drawn to the boxes the layout names and swapped in by
// name, moving no box"; his kp120 (2): "the sheets first, as WORKING PICTURES NOT APPROVED ... nothing is cut into a
// pack before my word on the sheets").
//
// WHAT IS HELD HERE, of the sheets alone: two takes of the picture tool lie under original/takes/ as the tool gave
// them, and assets-src/ui-kit/tool_round/sheet.json says of each its model, its px, its sha256 and which piece
// stands in which cell. Held of them:
//   - A TAKE IS THE TOOL'S FILE, untouched: its px and its sha256 are the sheet's, and its own `caBX` chunk names
//     the model the sheet names (every take names its model);
//   - EVERY PIECE STANDS WHOLE AND ALONE IN ITS CELL: what is drawn of it touches no edge of its cell, so that a
//     cut of one piece takes nothing of another;
//   - THE ROUND BUTTONS ARE ROUND AND OF ONE SIZE, so that one is swapped for another by name and no box moves;
//   - NO TAKE IS ENLARGED IN A JUDGED WINDOW: a round button holds at least the px of a tool's box in each of the
//     four windows of config/showcase.json. The box is READ, never typed: the plan's point 6 as
//     kit/addenda/037-level-up-is-a-moment.md quotes it (a tool's side in pt of the sketch, and the sketch's
//     width), times the window's px over the sketch's width; the iPad as the computer's scaled to its width (the
//     addendum's rule 8). NOT ASKED HERE: the film's wide window and the stores' captures, which the kit's base
//     table measures by itself once a layout names the pieces; the badges and the icons, whose boxes the plan's
//     point 6 does not give (the layout names them);
//   - BOUND NOWHERE: no row of binds.json and no part of the built kit names a take of the sheet, and no part
//     bears a name of the sheet's new pieces (the four icons keep the names the kit holds today, and today's rows
//     stand on their own pictures). This clause is turned, and named in the commit that turns it, when the lead's
//     word on the sheets lets a cut be bound.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';
import { ROOT, SRC, build } from '../../../pipeline/art/ui_kit.mjs';

/** The limit of a test that reads carried files and decodes pictures (the lead's rule: a named number of its own). */
const READS_MS = 60_000;
const SHEET = `${SRC}/tool_round/sheet.json`;
const TAKES = `${SRC}/original/takes`;
const PLAN = 'kit/addenda/037-level-up-is-a-moment.md';
/** The chunk of a PNG file in which the picture tool says what made it. */
const MADE_BY = 'caBX';
/** A pixel fainter than this is not drawn (the makers' DRAWN, of the picture alone; no number of the game). */
const DRAWN = 8;
/** How far two sides that should be one may lie apart, as a share of the longer (of the picture alone). */
const ONE_SIZE = 0.02;
/** The names of the round buttons begin so; the new names of the sheet that the kit holds no row of begin with one of these. */
const ROUND = 'button.round.';
const NEW = [ROUND, 'badge.count'];
/** The plan's point 6, one line a sketched window: the window's key of config/showcase.json and how its line begins. */
const SKETCHED: Record<string, string> = { phoneSideways: '> - Phone held sideways, ', wide: '> - Computer, ', phoneUpright: '> - Upright phone, ' };
/** The window that takes another's layout scaled to its width (the addendum's rule 8), and whose. */
const SCALED: Record<string, string> = { ipad: 'wide' };

type Picture = { width: number; height: number; data: Uint8Array };
type Take = { model: string; says: string; size: [number, number]; bytes: number; sha256: string; grid: [number, number]; pieces: Record<string, [number, number]> };
type Sheet = { note: string; status: string; takes: Record<string, Take> };
type Window = { width: number; height: number };
type Box = { x: number; y: number; w: number; h: number; cell: { x: number; y: number; w: number; h: number } };

const text = (path: string) => readFileSync(join(ROOT, path), 'utf8');
/** Read as it stands at each test, so that the file fails in its tests and not at its head while the sheet is not there. */
const sheet = (): Sheet => JSON.parse(text(SHEET)) as Sheet;
const bytesOf = (take: string) => readFileSync(join(ROOT, TAKES, take));
/** The chunks of a PNG file: each one's type and its bytes. */
function chunks(bytes: Buffer): { type: string; data: Buffer }[] {
  const out: { type: string; data: Buffer }[] = [];
  for (let at = 8; at + 8 <= bytes.length;) {
    const n = bytes.readUInt32BE(at);
    out.push({ type: bytes.subarray(at + 4, at + 8).toString('latin1'), data: bytes.subarray(at + 8, at + 8 + n) });
    at += 12 + n;
  }
  return out;
}
/** What is drawn of a piece in its cell of a take: the box of every pixel not fainter than DRAWN, in px of the take. */
function drawn(p: Picture, grid: [number, number], at: [number, number]): Box {
  const cell = { x: Math.floor((p.width * at[0]) / grid[0]), y: Math.floor((p.height * at[1]) / grid[1]), w: Math.floor(p.width / grid[0]), h: Math.floor(p.height / grid[1]) };
  let x0 = Infinity, y0 = Infinity, x1 = -1, y1 = -1;
  for (let y = cell.y; y < cell.y + cell.h; y++) {
    for (let x = cell.x; x < cell.x + cell.w; x++) {
      if (p.data[(y * p.width + x) * 4 + 3]! < DRAWN) continue;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
  }
  return { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1, cell };
}
/** Every piece of the sheet with what is drawn of it, by its name. */
function pieces(): Map<string, Box> {
  const out = new Map<string, Box>();
  for (const [take, row] of Object.entries(sheet().takes)) {
    const p = decodePng(bytesOf(take), take) as Picture;
    for (const [name, at] of Object.entries(row.pieces)) out.set(name, drawn(p, row.grid, at));
  }
  return out;
}
/** The px of a tool's box in each judged window, by the plan's point 6 as the addendum quotes it. */
function toolPx(): Record<string, number> {
  const windows = (JSON.parse(text('config/showcase.json')) as { windows: Record<string, Window | string> }).windows;
  const lines = text(PLAN).split('\n');
  const out: Record<string, number> = {};
  for (const [key, begins] of Object.entries(SKETCHED)) {
    const line = lines.filter((l) => l.startsWith(begins));
    if (line.length !== 1) throw new Error(`${PLAN}: one line beginning "${begins}" is looked for and ${line.length} stand`);
    const tool = /\bTools (\d+(?:\.\d+)?)\b/.exec(line[0]!);
    // the sketch's width in pt: the size in brackets where the line gives one (the computer's), else the size the line begins with
    const size = /\((\d+) x \d+\)/.exec(line[0]!) ?? /^(\d+) x \d+/.exec(line[0]!.slice(begins.length));
    if (!tool || !size) throw new Error(`${PLAN}: the line beginning "${begins}" no longer gives a tool's side and the sketch's width`);
    out[key] = (Number(tool[1]) * (windows[key] as Window).width) / Number(size[1]);
  }
  for (const [key, of] of Object.entries(SCALED)) out[key] = (out[of]! * (windows[key] as Window).width) / (windows[of] as Window).width;
  return out;
}

describe('the round tools of Level up, the sheets: working pictures, not approved (KIT 192)', { timeout: READS_MS }, () => {
  it('a take is the tool\'s file, untouched: its px and its sha256 are the sheet\'s, and its own chunk names the model the sheet names', () => {
    const takes = Object.entries(sheet().takes);
    expect(takes.length).toBeGreaterThan(0);
    expect(sheet().status).toBe('not approved');
    for (const [take, row] of takes) {
      const bytes = bytesOf(take);
      expect(bytes.length, take).toBe(row.bytes);
      expect(createHash('sha256').update(bytes).digest('hex'), take).toBe(row.sha256);
      const p = decodePng(bytes, take) as Picture;
      expect([p.width, p.height], take).toEqual(row.size);
      const said = chunks(bytes).filter((c) => c.type === MADE_BY);
      expect(said.length, take).toBeGreaterThan(0);
      expect(row.model, take).toMatch(/^[a-z0-9_]+$/);
      expect(row.says.length, take).toBeGreaterThan(0);
      // the model's name as the tool's call takes it and as the file says it are one name, its marks apart
      expect(row.says.replace(/[^a-z0-9]/g, ''), take).toBe(row.model.replace(/[^a-z0-9]/g, ''));
      expect(said.some((c) => c.data.includes(Buffer.from(row.says, 'latin1'))), take).toBe(true);
    }
  });

  it('every piece stands whole and alone in its cell: what is drawn of it touches no edge of the cell', () => {
    const all = pieces();
    expect(all.size).toBeGreaterThan(0);
    for (const [name, b] of all) {
      expect(b.w, name).toBeGreaterThan(0);
      expect(b.x, name).toBeGreaterThan(b.cell.x);
      expect(b.y, name).toBeGreaterThan(b.cell.y);
      expect(b.x + b.w, name).toBeLessThan(b.cell.x + b.cell.w);
      expect(b.y + b.h, name).toBeLessThan(b.cell.y + b.cell.h);
    }
  });

  it('the round buttons are round and of one size, so that one is swapped for another by name and no box moves', () => {
    const round = [...pieces()].filter(([name]) => name.startsWith(ROUND));
    expect(round.length).toBeGreaterThan(1);
    const sides = round.flatMap(([, b]) => [b.w, b.h]);
    for (const [name, b] of round) expect(Math.abs(b.w - b.h) / Math.max(b.w, b.h), name).toBeLessThanOrEqual(ONE_SIZE);
    expect((Math.max(...sides) - Math.min(...sides)) / Math.max(...sides)).toBeLessThanOrEqual(ONE_SIZE * 2);
  });

  it('no take is enlarged in a judged window: a round button holds at least the px of a tool\'s box there, read on the plan\'s point 6', () => {
    const asked = toolPx();
    expect(Object.keys(asked).sort()).toEqual([...Object.keys(SKETCHED), ...Object.keys(SCALED)].sort());
    const round = [...pieces()].filter(([name]) => name.startsWith(ROUND));
    expect(round.length).toBeGreaterThan(1);
    for (const [key, px] of Object.entries(asked)) {
      expect(px, key).toBeGreaterThan(0);
      for (const [name, b] of round) expect(Math.min(b.w, b.h), `${name} in ${key}`).toBeGreaterThanOrEqual(px);
    }
  });

  it('bound nowhere: no row of the binds and no part of the built kit names a take of the sheet or bears a new name of it', () => {
    const takes = Object.keys(sheet().takes);
    expect(takes.length).toBeGreaterThan(0);
    const names = Object.values(sheet().takes).flatMap((t) => Object.keys(t.pieces));
    expect(names.filter((n) => NEW.some((b) => n.startsWith(b))).length).toBeGreaterThan(0);
    const binds = (JSON.parse(text(`${SRC}/binds.json`)) as { rows: Record<string, { take?: string }> }).rows;
    const parts = (build(ROOT) as { register: { parts: Record<string, { from?: string }> } }).register.parts;
    for (const take of takes) {
      expect(Object.entries(binds).filter(([, b]) => String(b.take ?? '').endsWith(`/${take}`)).map(([n]) => n), take).toEqual([]);
      expect(Object.entries(parts).filter(([, p]) => String(p.from ?? '').endsWith(`/${take}`)).map(([n]) => n), take).toEqual([]);
    }
    expect(Object.keys(parts).filter((n) => NEW.some((b) => n.startsWith(b)))).toEqual([]);
    expect(Object.keys(binds).filter((n) => NEW.some((b) => n.startsWith(b)))).toEqual([]);
  });
});
