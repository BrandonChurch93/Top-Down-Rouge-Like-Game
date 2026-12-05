// KIT 13 and KIT 14: how far a frame's painted band reaches in from its edge, AS DRAWN (`band_pt` on a frame's
// row of the register; the lead's order of Dec 3, 2026, 3:35 PM MT, and its ruling of 3:44 PM MT: "THE BAND IS
// AS DRAWN, not the record's function's figure ... band_pt is a list of four numbers in pt in the order left,
// top, right, bottom"). KIT 14 (the lead's ruling of 5:36 PM MT): "a number that is not the band as drawn is not
// written": a frame that cannot be read names no band_pt, band_px or band_from, but where the record's own row
// says its band.
//
// The reaches are read by assets-src/ui-kit/bands/make.py with the record's own walk; this file holds what the
// register and the index say of them, and reads the PNG frames again itself. No number of a band is typed here.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';
import { BANDS, ROOT, SRC, build } from '../../../pipeline/art/ui_kit.mjs';
import { frameIn, type KitRegister } from '../../../src/ui/kit-register';

/** Every test of this file reads the built kit, a carried file or decodes pictures: a named limit of its own in ms,
 * not the runner's (the lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 60,000 for one that reads a pack, a carried
 * file or decodes pictures; none stands on vitest's own 5,000"). tests/world/kit/ui_kit.test.ts holds that every
 * suite of the kit's tests names it. */
const READS_MS = 60_000;

type Sides = { left: number; top: number; right: number; bottom: number };
type KitRow = { kind?: string; original?: string; sha256?: string; slice?: Sides; slice_pt?: number; band_pt?: number };
type Part = { file: string; size: [number, number]; kind: string; slice?: Sides; slice_pt?: number; floor_inset_pt?: number; band_pt?: number[]; band_px?: number[]; band_from?: string; copy_of?: string; states?: Record<string, string> };
type Band = { of: string; of_sha256: string; size: [number, number]; slice_pt: number; top: number; px: number[] | null; unread?: string[]; band_pt: number[] | null; from: string; ruled?: string };

/**
 * THE FRAMES AS CUT (KIT 32): a band is read on a frame's picture as the record cut it, and this file holds the
 * reading, so it reads the kit before any trim. A frame no window draws as large as it is cut ships smaller: its
 * `band_pt` (pt, as drawn) does not move, its `band_px` is given in the made file's px, to the nearest px
 * (tests/world/kit/ui_kit.trim.test.ts holds both). The screens' reader is held on the kit as it ships too: `shipped`.
 */
const made = build(ROOT, { trim: {} });
const shipped = build(ROOT);
const parts = (made.register as { parts: Record<string, Part> }).parts;
const files = made.files as Map<string, Uint8Array>;
const kit = JSON.parse(readFileSync(join(ROOT, SRC, 'kit.json'), 'utf8')).rows as Record<string, KitRow>;
const index = JSON.parse(readFileSync(join(ROOT, SRC, BANDS), 'utf8')) as { measure: { file: string; blob: string; lines: [number, number]; sha256: string; function: string; walk: string }; order: string[]; rows: Record<string, Band>; ruled_none?: Record<string, string> };
const maker = readFileSync(join(ROOT, SRC, 'bands/make.py'), 'utf8');

/** The frames: the rows of the record that are frames and have a picture. Read from kit.json, not from the index. */
const frames = Object.entries(kit).filter(([, r]) => r.kind === 'frame' && typeof r.original === 'string').map(([name]) => name).sort();
/** The frames of the register: every row the painter lays as a frame, by whatever name. */
const laid = Object.entries(parts).filter(([, p]) => p.kind === 'frame');
/** To the hundredth, as the maker rounds. */
const hundredth = (v: number) => Math.round(v * 100) / 100;
const SIDES = ['left', 'top', 'right', 'bottom'] as const;
/** The frames ruled to name no band though their row of the record says one: the index's own list, each with its ruling. */
const ruled = index.ruled_none ?? {};
/** The row the lead ruled so (Dec 3, 2026, 6:48 PM MT: "plate.row names no band"). */
const ROW = 'plate.row';

/** A frame's shipped PNG: its middle row from the left and from the right, its middle column from the top and from the bottom (alpha), in the order of SIDES. */
function middleLines(name: string): number[][] {
  const { width, height, data } = decodePng(Buffer.from(files.get(parts[name]!.file)!), parts[name]!.file);
  const alpha = (x: number, y: number) => data[(y * width + x) * 4 + 3]!;
  const row = Array.from({ length: width }, (_, x) => alpha(x, Math.floor(height / 2)));
  const col = Array.from({ length: height }, (_, y) => alpha(Math.floor(width / 2), y));
  return [row, col, [...row].reverse(), [...col].reverse()];
}

describe('the bands of the frames as drawn (KIT 13, KIT 14)', { timeout: READS_MS }, () => {
  it('holds a row of the index for every frame of the record that has a picture, read on that picture, and for nothing else', () => {
    expect(frames.length).toBeGreaterThan(0);
    expect(Object.keys(index.rows).sort()).toEqual(frames);
    expect(index.order).toEqual([...SIDES]);
    for (const name of frames) {
      const b = index.rows[name]!, r = kit[name]!;
      expect([name, b.of, b.of_sha256]).toEqual([name, r.original, r.sha256]);
      expect([name, b.slice_pt, b.top]).toEqual([name, r.slice_pt, r.slice!.top]);
    }
  });

  it('names band_pt on every frame the register lays whose band is known: four numbers over 0, and where it is from; a frame with none names nothing of a band', () => {
    expect(laid.length).toBeGreaterThanOrEqual(frames.filter((n) => parts[n]).length);
    const named = laid.filter(([, p]) => p.band_pt !== undefined);
    expect(named.length).toBeGreaterThan(0);
    for (const [name, p] of named) {
      expect(p.band_pt, name).toHaveLength(4);
      for (const v of p.band_pt!) { expect(typeof v, name).toBe('number'); expect(v, name).toBeGreaterThan(0); }
      expect(['picture', 'record'], name).toContain(p.band_from);
      expect(p.band_px !== undefined, name).toBe(p.band_from === 'picture');
    }
    for (const [name, p] of laid.filter(([, q]) => q.band_pt === undefined)) { expect(p.band_px, name).toBeUndefined(); expect(p.band_from, name).toBeUndefined(); }
    // A row that is no frame names none.
    for (const [name, p] of Object.entries(parts)) if (p.kind !== 'frame') { expect(p.band_pt, name).toBeUndefined(); expect(p.band_px, name).toBeUndefined(); expect(p.band_from, name).toBeUndefined(); }
  });

  it('lays a read band AS DRAWN: the reach in px times slice_pt over the frame\'s top slice, to the hundredth, side by side', () => {
    const read = laid.filter(([, p]) => p.band_from === 'picture');
    expect(read.length).toBeGreaterThan(0);
    for (const [name, p] of read) {
      expect(p.band_px, name).toHaveLength(4);
      expect(p.band_pt, name).toEqual(p.band_px!.map((px) => hundredth((px * p.slice_pt!) / p.slice!.top)));
      for (const px of p.band_px!) expect(Number.isInteger(px) && px > 0, name).toBe(true);
    }
    // Not the record's function's figure (the mean of the four slices): a frame whose four slices differ, and
    // whose top slice is not their mean, would read otherwise by it, and at least one such frame is laid.
    const uneven = read.filter(([, p]) => { const s = p.slice!; return (s.left + s.top + s.right + s.bottom) / 4 !== s.top; });
    expect(uneven.length).toBeGreaterThan(0);
    for (const [name, p] of uneven) {
      const s = p.slice!, mean = (s.left + s.top + s.right + s.bottom) / 4;
      expect(p.band_pt, name).not.toEqual(p.band_px!.map((px) => hundredth((px * p.slice_pt!) / mean)));
    }
  });

  it('carries the index\'s own numbers to the row, a copy and a state of a frame as its frame', () => {
    for (const [name, p] of laid) {
      const of = [name, p.copy_of, ...(p.states ? Object.values(p.states) : [])].find((n) => n !== undefined && index.rows[n] && parts[n]?.file === p.file) ?? Object.keys(index.rows).find((n) => parts[n]?.file === p.file);
      expect(of, name).toBeDefined();
      const b = index.rows[of!]!;
      expect([name, p.band_pt ?? null, p.band_px ?? null, p.band_from ?? 'none']).toEqual([name, b.band_pt, b.px, b.from]);
    }
  });

  it('writes no number that is not the band as drawn: a frame that cannot be read keeps the record\'s own band_pt of its row, four times, and names none where the record says none (never its slice_pt)', () => {
    const unread = frames.filter((n) => index.rows[n]!.from !== 'picture');
    expect(unread.some((n) => kit[n]!.band_pt === undefined)).toBe(true);
    for (const name of unread) {
      const b = index.rows[name]!, r = kit[name]!;
      expect(b.px, name).toBeNull();
      expect(b.unread!.length, name).toBeGreaterThan(0);
      for (const side of b.unread!) expect(SIDES as readonly string[], name).toContain(side);
      // A frame ruled to name no band (below) names none though its row of the record says one.
      const one = ruled[name] === undefined ? r.band_pt : undefined;
      expect([name, b.from, b.band_pt]).toEqual([name, one !== undefined ? 'record' : 'none', one !== undefined ? [one, one, one, one] : null]);
      const row = parts[name];
      if (row && one === undefined) expect([name, row.band_pt, row.band_px, row.band_from]).toEqual([name, undefined, undefined, undefined]);
    }
    for (const name of frames.filter((n) => index.rows[n]!.from === 'picture')) expect(index.rows[name]!.unread, name).toBeUndefined();
  });

  it('plate.row names no band: its band_pt of the record is its gold line\'s inner edge, not where its face begins, so the register\'s row carries none and a reader of a frame\'s room finds nothing on it', () => {
    // The lead's ruling of Dec 3, 2026, 6:48 PM MT ("plate.row names no band ... the register's row of plate.row
    // carries no band_pt"), on the measure of work/reports/kit_builder.md ("plate.row: which line is the band").
    expect(Object.keys(ruled)).toEqual([ROW]);
    for (const why of Object.values(ruled)) expect(why.length).toBeGreaterThan(0);
    // The record's own row is not touched: it still says its number, and the frame still cannot be read.
    expect(typeof kit[ROW]!.band_pt).toBe('number');
    const b = index.rows[ROW]!;
    expect([b.from, b.band_pt, b.px, b.ruled]).toEqual(['none', null, null, ruled[ROW]]);
    expect(b.unread!.length).toBeGreaterThan(0);
    // Only a ruled row carries the word, and a ruled row is one the record names a band for.
    for (const name of frames) expect(index.rows[name]!.ruled, name).toBe(ruled[name]);
    for (const name of Object.keys(ruled)) expect(kit[name]?.band_pt, name).not.toBeUndefined();
    // The register: nothing of a band, and no floor inset either (the two things a reader of a frame's room takes:
    // the screens' `frameIn` reads `band_pt`, else `floor_inset_pt`, else gives null and the word is held as composed).
    const row = parts[ROW]!;
    expect(row.kind).toBe('frame');
    expect([row.band_pt, row.band_px, row.band_from, row.floor_inset_pt]).toEqual([undefined, undefined, undefined, undefined]);
    // The other frame that keeps the record's own band is let be.
    const kept = frames.filter((n) => index.rows[n]!.from === 'record');
    expect(kept.length).toBeGreaterThan(0);
    expect(kept).not.toContain(ROW);
    // The maker types no number for it: the list is names and words.
    expect(maker).toMatch(/RULED_NONE = \{/);
    expect(/RULED_NONE = \{[^}]*\d+\.\d+[^}]*\}/.test(maker)).toBe(false);
  });

  it('the screens\' reader of a frame\'s room (frameIn) gives null on plate.row, so a word laid on it is held as composed; a frame whose band is read still gives its band', () => {
    // The lead's ruling of Dec 3, 2026, 6:48 PM MT: "frameIn on a plate.row gives null (a head word on it is held as composed)".
    const register = made.register as unknown as KitRegister;
    expect(frameIn(register, ROW)).toBeNull();
    const read = laid.filter(([, p]) => p.band_from === 'picture').map(([name]) => name);
    expect(read.length).toBeGreaterThan(0);
    for (const name of read) expect(frameIn(register, name)?.band, name).toBe(Math.max(...parts[name]!.band_pt!));
    // The same of the kit as it ships: a trimmed frame's band in pt is the band it had.
    const ships = shipped.register as unknown as KitRegister;
    expect(frameIn(ships, ROW)).toBeNull();
    for (const name of read) expect(frameIn(ships, name)?.band, `${name}, as it ships`).toBe(Math.max(...parts[name]!.band_pt!));
  });

  it('reads the same on the PNG frames as cut: ink right before the reach, and from the reach to the middle of the line nothing as strong as it; a frame not read has a painted middle', () => {
    const png = frames.filter((n) => parts[n]?.file.endsWith('.png'));
    const read = png.filter((n) => index.rows[n]!.from === 'picture');
    expect(read.length).toBeGreaterThan(0);
    for (const name of read) {
      const lines = middleLines(name);
      index.rows[name]!.px!.forEach((reach, i) => {
        const line = lines[i]!, before = line[reach - 1]!;
        expect(before, `${name} ${SIDES[i]}: ink before the reach`).toBeGreaterThan(0);
        for (let at = reach; at < Math.floor(line.length / 2); at++) if (line[at]! >= before) throw new Error(`${name} ${SIDES[i]}: px ${at} from the edge is as strong as the band's last px (${line[at]} against ${before})`);
      });
    }
    const unread = png.filter((n) => index.rows[n]!.from !== 'picture');
    expect(unread.length).toBeGreaterThan(0);
    for (const name of unread) {
      const lines = middleLines(name);
      // The middle of the picture, where the two lines cross: painted.
      expect(lines[0]![Math.floor(lines[0]!.length / 2)], name).toBeGreaterThan(0);
      expect(lines[1]![Math.floor(lines[1]!.length / 2)], name).toBeGreaterThan(0);
    }
  });

  it('names the walk the reaches were read by: the record\'s own, by its blob and its lines; the maker types none of its numbers and no scale but slice_pt over the top slice', () => {
    expect(index.measure.file).toBe('research/round7/compose/dk/widgets.py');
    expect([index.measure.function, index.measure.walk]).toEqual(['band_pt', 'reach']);
    expect(index.measure.blob).toMatch(/^[0-9a-f]{40}$/);
    expect(index.measure.sha256).toMatch(/^[0-9a-f]{64}$/);
    expect(index.measure.lines[1]).toBeGreaterThan(index.measure.lines[0]);
    expect(maker).toContain('exec(textwrap.dedent(text), scope)');
    expect(maker).not.toMatch(/def reach\(line\):\s*\n\s+seen\s*=/);      // the walk is not written again in the maker
    expect(maker).toContain("round(g * slice_pt / top, 2)");
    expect(maker).not.toMatch(/\/\s*4\b/);                                  // no mean of the four slices
  });
});
