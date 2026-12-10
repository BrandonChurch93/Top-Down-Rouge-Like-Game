// KIT 38: THE WORDS THE PAINTER LAYS THE SEAT OF A BUTTON'S ICON BY (the row `button.seat`, its `seat`).
//
// The lead's word of Dec 5, 2026, 8:58 AM MT: the seat is laid BY THE PAINTER, no layout file moves; "every number
// of the seat (its places along the plates height, the rules thickness) as WORDS of the row button.seat, so that
// he reads them by name and types none; the row stays awaited_by until the planning lays it". The names are the
// third screens helper's (9:00 AM MT). This file holds that the register's row carries the words as the bind
// writes them, of the right kinds and in their order along a plate, on plates the kit holds, and that the rule's
// paint is one the carried layouts write. It types NO number of a seat: every one is read from binds.json. Where
// the numbers come from (the approved Main Menu, measured) is held by assets-src/ui-kit/pieces/seat_measure.py
// `--check`, the builder's check: this clone holds no references/approved/, so no test of `npm test` can read it.
//
// KIT 41 (the third screens helper's ask of Dec 5, 2026, 10:28 AM MT, of what the lead saw: on the wide window's
// one-line plate the icon in its seat is near the limit of reading; the rule is faint, gold on gold): the seat is
// never smaller against the plate's WIDTH than UI5-1 paints it (`across_least`), and the rule stands on a dark edge
// (`rule_edge`, `rule_edge_thick`). Held here: the words' kinds, that the seat grown stands inside the face of
// every plate the carried layouts lay a seat's note on, read on the plates' own pictures, and that it leaves the
// word more than half the plate.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';
import { LAYOUTS, OFFERED, ROOT, SEAT_EDGE, SEAT_FOR, SEAT_ON, SEAT_PAINT, SEAT_SHARES, SRC, build, seatGrows, seatOf } from '../../../pipeline/art/ui_kit.mjs';

/** Every test of this file reads the built kit or a carried file: a named limit of its own in ms, not the runner's
 * (the lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 60,000 for one that reads a pack, a carried file or
 * decodes pictures; none stands on vitest's own 5,000"). */
const READS_MS = 60_000;

type Seat = Record<string, unknown> & { on: string[]; icons: string[] };
type Row = { file: string; kind: string; size: [number, number]; status?: string; awaited_by?: string[]; asked_by?: string[]; seat?: Seat; caps?: [number, number]; run?: number };
type Element = { fill?: unknown; note?: string; children?: Element[]; box?: [number, number, number, number]; part?: string; icon?: string };
type Img = { width: number; height: number; data: Uint8Array };

const ROW = 'button.seat';
const STATUS = 'not approved';
/** A plate a seat stands on is one of the buttons' (the layouts' part `button`, its states' rows). */
const PLATES = 'button.';
/** The kit as it is cut (`lossless: false`): a picture let go at a land's load ships as the lossless WebP of the PNG read here, the same pixels (pipeline/art/ui_kit.mjs LOSSLESS; tests/world/kit/ui_kit.lossless.test.ts holds it px for px). */
const made = build(ROOT, { lossless: false }) as { register: { parts: Record<string, Row> }; faults: string[]; files: Map<string, Uint8Array> };
/** The words of a seat that are paints: the rule's and its edge's. */
const PAINTS = [SEAT_PAINT as string, SEAT_EDGE as string];
/** A px of a plate's picture is part of the plate where it is whole (of 255). */
const WHOLE = 255;
const parts = made.register.parts;
const bind = (JSON.parse(readFileSync(join(ROOT, SRC, 'binds.json'), 'utf8')) as { rows: Record<string, { seat?: Record<string, unknown>; seat_why?: string }> }).rows[ROW]!;
const num = (seat: Record<string, unknown>, word: string): number => seat[word] as number;

describe('the words the painter lays the seat of a button\'s icon by', { timeout: READS_MS }, () => {
  it('builds with no fault, and the row is a working picture offered ahead of its layouts', () => {
    expect(made.faults).toEqual([]);
    const row = parts[ROW]!;
    expect(row, ROW).toBeDefined();
    expect(row.kind).toBe('piece');
    expect(row.status).toBe(STATUS);
    expect(row.asked_by ?? []).toEqual([]);
    expect((row.awaited_by ?? []).length).toBeGreaterThan(0);
  });

  it('carries every word of the bind as the bind writes it, and the plates the script names; the bind says why', () => {
    const seat = parts[ROW]!.seat!;
    expect(seat, `${ROW}: its seat`).toBeDefined();
    expect(bind.seat, 'the bind\'s seat').toBeDefined();
    expect(Object.keys(bind.seat!).sort()).toEqual([...(SEAT_SHARES as string[]), ...PAINTS].sort());
    expect(Object.keys(seat).sort()).toEqual([...(SEAT_SHARES as string[]), ...PAINTS, SEAT_ON as string, SEAT_FOR as string].sort());
    for (const word of Object.keys(bind.seat!)) expect(seat[word], word).toEqual(bind.seat![word]);
    expect(typeof bind.seat_why).toBe('string');
    for (const word of Object.keys(bind.seat!)) expect(bind.seat_why!, `the why names \`${word}\``).toContain(`\`${word}\``);
  });

  it('names plates the kit holds: rows of the buttons, each a plate with two ends', () => {
    const on = parts[ROW]!.seat!.on;
    expect(on.length).toBeGreaterThan(0);
    expect(new Set(on).size).toBe(on.length);
    for (const name of on) {
      expect(name.startsWith(PLATES), name).toBe(true);
      expect(parts[name], name).toBeDefined();
      expect(parts[name]!.kind, name).toBe('plate');
      expect(Array.isArray(parts[name]!.caps), name).toBe(true);
    }
  });

  it('names in `on` and `icons` the plates and the icons of the layouts\' notes, no more and no fewer: every note the seat is offered for is one of a plate and an icon of them, and each of them stands in a note', () => {
    const seat = parts[ROW]!.seat!;
    const begins = (OFFERED as Record<string, string[]>)[ROW]!;
    const NOTE = /^STAND-IN on `([^`]+)`: the icon `([^`]+)`/;
    const plates = new Set<string>();
    const icons = new Set<string>();
    let notes = 0;
    const walk = (e: Element): void => {
      if (typeof e.note === 'string' && begins.some((b) => e.note!.startsWith(b))) {
        const m = NOTE.exec(e.note)!;
        expect(m, e.note).not.toBeNull();
        plates.add(m[1]!); icons.add(m[2]!); notes += 1;
      }
      for (const c of e.children ?? []) walk(c);
    };
    const root = join(ROOT, LAYOUTS as string);
    for (const d of readdirSync(root, { withFileTypes: true }).filter((x) => x.isDirectory())) {
      for (const f of readdirSync(join(root, d.name)).filter((n) => n.endsWith('.json') && n !== 'MANIFEST.json')) {
        for (const e of (JSON.parse(readFileSync(join(root, d.name, f), 'utf8')) as { elements?: Element[] }).elements ?? []) walk(e);
      }
    }
    expect(notes).toBeGreaterThan(0);
    expect([...seat.on].sort()).toEqual([...plates].sort());
    expect(seat.icons).toEqual([...icons].sort());
    for (const icon of seat.icons) expect(parts[icon], icon).toBeDefined();
  });

  it('gives shares over nothing, in their order along the plate: the seat inside the plate from its tip, the icon inside the seat, the rule after the seat and no taller than the plate, thinner than it is tall', () => {
    const seat = parts[ROW]!.seat!;
    for (const word of SEAT_SHARES as string[]) { expect(typeof seat[word], word).toBe('number'); expect(num(seat, word), word).toBeGreaterThan(0); }
    expect(num(seat, 'in') - num(seat, 'across') / 2).toBeGreaterThan(0);
    expect(num(seat, 'across')).toBeLessThan(1);
    expect(num(seat, 'icon')).toBeLessThan(1);
    expect(num(seat, 'rule_in') - num(seat, 'rule_thick') / 2).toBeGreaterThan(num(seat, 'in') + num(seat, 'across') / 2);
    expect(num(seat, 'rule_tall')).toBeLessThan(1);
    expect(num(seat, 'rule_thick')).toBeLessThan(num(seat, 'rule_tall'));
  });

  it('paints the rule as the carried layouts paint a line: the same words stand as a `fill` in a layout', () => {
    const paint = parts[ROW]!.seat![SEAT_PAINT as string];
    expect(typeof paint).toBe('string');
    let met = 0;
    const walk = (e: Element): void => { if (e.fill === paint) met += 1; for (const c of e.children ?? []) walk(c); };
    const root = join(ROOT, LAYOUTS as string);
    for (const d of readdirSync(root, { withFileTypes: true }).filter((x) => x.isDirectory())) {
      for (const f of readdirSync(join(root, d.name)).filter((n) => n.endsWith('.json') && n !== 'MANIFEST.json')) {
        for (const e of (JSON.parse(readFileSync(join(root, d.name, f), 'utf8')) as { elements?: Element[] }).elements ?? []) walk(e);
      }
    }
    expect(met).toBeGreaterThan(0);
  });

  it('stands the rule on an edge of its own: a paint that is not the rule\'s, wider than the rule, clear of the seat', () => {
    const seat = parts[ROW]!.seat!;
    const edge = seat[SEAT_EDGE as string];
    expect(typeof edge).toBe('string');
    expect((edge as string).length).toBeGreaterThan(0);
    expect(edge).not.toBe(seat[SEAT_PAINT as string]);
    expect(num(seat, 'rule_edge_thick')).toBeGreaterThan(num(seat, 'rule_thick'));
    expect(num(seat, 'rule_in') - num(seat, 'rule_edge_thick') / 2).toBeGreaterThan(num(seat, 'in') + num(seat, 'across') / 2);
  });

  it('grows the seat by the plate\'s width and never shrinks it: one share for a plate, 1 where the plate is no wider against its height than `across` over `across_least`, and the socket `across_least` of the width past that', () => {
    const seat = parts[ROW]!.seat!;
    const across = num(seat, 'across');
    const least = num(seat, 'across_least');
    expect(least).toBeLessThan(across);
    const high = parts[seat.on[0]!]!.size[1];
    const even = (high * across) / least;
    expect(seatGrows(seat, even, high)).toBeCloseTo(1);
    expect(seatGrows(seat, even / 2, high)).toBe(1);
    expect(seatGrows(seat, even * 2, high)).toBeCloseTo(2);
    expect(across * seatGrows(seat, even * 2, high) * high).toBeCloseTo(least * even * 2);
  });

  it('keeps the seat, grown, inside the face of every plate the carried layouts lay a seat\'s note on, and leaves the word more than half the plate', () => {
    const seat = parts[ROW]!.seat!;
    const begins = (OFFERED as Record<string, string[]>)[ROW]!;
    // A plate's face, of its height: between the darkest row of its top quarter and the darkest of its bottom
    // quarter on the middle column of its run (where its bevel ends in its dark line), read on the picture.
    const face = new Map<string, number>();
    for (const name of seat.on) {
      const row = parts[name]!;
      const img = decodePng(Buffer.from(made.files.get(row.file)!), row.file) as Img;
      const x = row.caps![0] + Math.floor(row.run! / 2);
      const tone = (y: number): number => { const at = (y * img.width + x) * 4; return img.data[at + 3] === WHOLE ? img.data[at]! + img.data[at + 1]! + img.data[at + 2]! : Number.POSITIVE_INFINITY; };
      const quarter = Math.floor(img.height / 4);
      const darkest = (from: number, to: number): number => { let best = from; for (let y = from; y < to; y += 1) if (tone(y) < tone(best)) best = y; return best; };
      const top = darkest(0, quarter);
      const bottom = darkest(img.height - quarter, img.height);
      expect(Number.isFinite(tone(top)) && Number.isFinite(tone(bottom)), name).toBe(true);
      face.set(name, (bottom - top - 1) / img.height);
    }
    const piece = parts[ROW]!.size;
    const shape = piece[1] / piece[0];
    const reach = num(seat, 'rule_in') + num(seat, 'rule_thick') / 2 + num(seat, 'gap');
    let places = 0;
    let grown = 0;
    const walk = (e: Element, where: string): void => {
      if (typeof e.note === 'string' && begins.some((b) => e.note!.startsWith(b))) {
        const [, , wide, high] = e.box!;
        const k = seatGrows(seat, wide, high) as number;
        expect(k, where).toBeGreaterThanOrEqual(1);
        expect(num(seat, 'across') * k * shape, `${where}: the socket in the face of ${e.part}`).toBeLessThanOrEqual(face.get(e.part!)!);
        expect(reach * k * high, `${where}: the word's room`).toBeLessThan(wide / 2);
        places += 1;
        if (k > 1) grown += 1;
      }
      for (const c of e.children ?? []) walk(c, where);
    };
    const root = join(ROOT, LAYOUTS as string);
    for (const d of readdirSync(root, { withFileTypes: true }).filter((x) => x.isDirectory())) {
      for (const f of readdirSync(join(root, d.name)).filter((n) => n.endsWith('.json') && n !== 'MANIFEST.json')) {
        for (const e of (JSON.parse(readFileSync(join(root, d.name, f), 'utf8')) as { elements?: Element[] }).elements ?? []) walk(e, `${d.name}/${f}`);
      }
    }
    // Both hold something: a plate that grows its seat and one that keeps it.
    expect(grown).toBeGreaterThan(0);
    expect(places).toBeGreaterThan(grown);
  });

  it('is the one `seat` of the register: no other row carries the word (the record\'s own `seat` of a plate, four numbers of its drawing, is none of the register\'s)', () => {
    const seated = Object.entries(parts).filter(([, row]) => row.seat !== undefined).map(([name]) => name);
    expect(seated).toEqual([ROW]);
    // (The record does hold the word on a plate: the clause holds something.)
    const record = (JSON.parse(readFileSync(join(ROOT, SRC, 'kit.json'), 'utf8')) as { rows: Record<string, { seat?: unknown }> }).rows;
    expect(Object.entries(record).filter(([name, row]) => name !== ROW && row.seat !== undefined).length).toBeGreaterThan(0);
  });

  it('faults a seat that is ill-made: a word that is none of a seat, a share that is none, a paint that is none, a rule on the seat, a seat past the tip, an edge no wider than its rule', () => {
    const good = bind.seat!;
    expect(() => seatOf(ROW, good)).not.toThrow();
    expect(() => seatOf(ROW, { ...good, other: 1 })).toThrow(/no word of a seat/);
    for (const word of SEAT_SHARES as string[]) expect(() => seatOf(ROW, { ...good, [word]: 0 }), word).toThrow();
    for (const word of PAINTS) expect(() => seatOf(ROW, { ...good, [word]: '' }), word).toThrow();
    expect(() => seatOf(ROW, { ...good, rule_edge_thick: num(good, 'rule_thick') })).toThrow(/no wider than the rule/);
    expect(() => seatOf(ROW, { ...good, rule_in: num(good, 'in') })).toThrow(/not after it/);
    expect(() => seatOf(ROW, { ...good, in: num(good, 'across') / 2 })).toThrow(/tip/);
    expect(() => seatOf(ROW, [])).toThrow();
  });
});
