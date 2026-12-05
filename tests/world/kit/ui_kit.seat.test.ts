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
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { LAYOUTS, ROOT, SEAT_ON, SEAT_PAINT, SEAT_SHARES, SRC, build, seatOf } from '../../../pipeline/art/ui_kit.mjs';

/** Every test of this file reads the built kit or a carried file: a named limit of its own in ms, not the runner's
 * (the lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 60,000 for one that reads a pack, a carried file or
 * decodes pictures; none stands on vitest's own 5,000"). */
const READS_MS = 60_000;

type Seat = Record<string, unknown> & { on: string[] };
type Row = { file: string; kind: string; size: [number, number]; status?: string; awaited_by?: string[]; asked_by?: string[]; seat?: Seat; caps?: [number, number] };
type Element = { fill?: unknown; children?: Element[] };

const ROW = 'button.seat';
const STATUS = 'not approved';
/** A plate a seat stands on is one of the buttons' (the layouts' part `button`, its states' rows). */
const PLATES = 'button.';
const made = build(ROOT) as { register: { parts: Record<string, Row> }; faults: string[] };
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
    expect(Object.keys(bind.seat!).sort()).toEqual([...(SEAT_SHARES as string[]), SEAT_PAINT as string].sort());
    expect(Object.keys(seat).sort()).toEqual([...(SEAT_SHARES as string[]), SEAT_PAINT as string, SEAT_ON as string].sort());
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

  it('faults a seat that is ill-made: a word that is none of a seat, a share that is none, a rule on the seat, a seat past the tip', () => {
    const good = bind.seat!;
    expect(() => seatOf(ROW, good)).not.toThrow();
    expect(() => seatOf(ROW, { ...good, other: 1 })).toThrow(/no word of a seat/);
    for (const word of SEAT_SHARES as string[]) expect(() => seatOf(ROW, { ...good, [word]: 0 }), word).toThrow();
    expect(() => seatOf(ROW, { ...good, [SEAT_PAINT as string]: '' })).toThrow();
    expect(() => seatOf(ROW, { ...good, rule_in: num(good, 'in') })).toThrow(/not after it/);
    expect(() => seatOf(ROW, { ...good, in: num(good, 'across') / 2 })).toThrow(/tip/);
    expect(() => seatOf(ROW, [])).toThrow();
  });
});
