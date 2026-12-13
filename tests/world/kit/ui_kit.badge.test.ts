// KIT 36 (the lead's ruling of Dec 5, 2026, 8:26 AM MT: "todays tick stands on the long badge squeezed into a
// square with its two studs behind the tick, a plain fault ... YES, cut it and lay it ... It stays a working
// picture, NOT APPROVED"): the square tick badge, a plate made of its take, stands IN THE PLACE of the record's
// row of `badge`'s state `iron` (assets-src/ui-kit/binds.json, `in_place_of_the_record`), because the carried
// layouts lay that state in a square box under `icon.tick` and nowhere else. This file holds that reason, the
// record's row and file kept untouched, the plate's shape and the run a square box leaves it. Every number here
// is read on the pictures, on the layouts or on the kit's own files; none is a number of the game.
//
// KIT 203 (the apps builder's fault of Dec 13, 2026, 9:08 AM MT, his test tests/ui/paint-hold-ride.test.ts): his hand of the
// sideways phone lays the part on two screens of a ride by its code (src/ui/lay-hand.mjs l.332 and l.337, the count
// of a tool on this plate, a stand-in until `badge.count` is laid; his head 255fb52589bf9b039b7151f19abbccca26ce4f74
// on origin agent/screens-hand-laid, STATED by him, not under this tree), and the kit let the picture go at a land's
// load: its hold was `menus`, the kit's own reckoning of KIT 36, while screens of the menus alone drew it. So the row
// stands in `LAID_BY_CODE` for those two screens, is held for a run as they hold it, and a picture of a run ships as
// the PNG the kit cuts, not as its lossless WebP.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';
import { HOLDS, IN_PLACE, LAID_BY_CODE, LAYOUTS, LOSSLESS, OUT, ROOT, SRC, build } from '../../../pipeline/art/ui_kit.mjs';
import { KNOWN } from '../../../pipeline/art/ui_kit.no_run.mjs';
import { ASKED, BESIDE_THE_BASE } from '../../../pipeline/art/ui_kit.trim.mjs';

type Row = { file: string; size: [number, number]; kind: string; caps?: [number, number]; from: string; status?: string; take?: string; hold?: string; awaited_by?: string[]; bound?: string; states?: Record<string, string>; default_state?: string; trimmed?: unknown; record_row?: { kind: string; status: string; caps: [number, number]; size: [number, number]; source: string; original: string; sha256: string } };
type Element = { name?: string; part?: string; state?: string; icon?: string; box?: number[]; children?: Element[] };
type Picture = { width: number; height: number; data: Uint8Array };

/** The limit of a test of this file, in ms of the runner's clock (no number of the game): each reads the built kit and decodes pictures. */
const READS_MS = 60_000;

/** The part, its state the square badge stands in, the state drawn long, the row of each, and the mark the layouts lay over the square one. */
const PART = 'badge';
const STATE = 'iron';
const LONG = 'gold';
const ROW = 'badge.iron';
const LONG_ROW = 'badge.gold';
const TICK = 'icon.tick';
/** KIT 203. The word of a picture a ride holds from its first step (the first of HOLDS). */
const RUN = 'run';
/** KIT 203. The two screens of a ride on which the hand of the sideways phone lays the part by its code (src/ui/lay-hand.mjs; the apps builder's word of Dec 13, 2026, 9:12 AM MT: "the whole list"). */
const HAND_SCREENS = ['banish_confirm', 'level_up'];
/** The kit's register as it is shipped, under OUT. */
const REGISTER = 'kit/register.json';
/** The word every working picture is registered by. */
const STATUS = 'not approved';
/** A box is square where its sides lie no farther apart than this, in units of the layout. */
const SQUARE = 0.01;
/** The places of a box's width and height in a layout's `box` (left, top, width, height). */
const WIDTH = 2;
const HEIGHT = 3;
/** A pixel above HALF is of the shape. No number of the game. */
const HALF = 127;
const CHANNELS = 4;
/** Gold, as against the kit's iron: a pixel whose greatest channel is at least BRIGHT and whose least channel is under 1 / FAR of it (tests/world/kit/ui_kit.offered.test.ts). */
const BRIGHT = 140;
const FAR = 2;
/** The face is read this part of the plate's height in from every side: well inside the rim. */
const INSIDE = 1 / 4;
/** How much of a cap may differ from the other cap mirrored: a painted edge, not a ruled one (ui_kit.no_run.test.ts). */
const UNLIKE = 1 / 100;
/** How far the outline of a column of the run may lie from the first column's, in px of the picture: the tool's edge is painted. */
const EDGE = 2;

const sha = (b: Uint8Array): string => createHash('sha256').update(b).digest('hex');
/** The kit as it is cut (`lossless: false`): a picture let go at a land's load ships as the lossless WebP of the PNG read here, the same pixels (pipeline/art/ui_kit.mjs LOSSLESS; tests/world/kit/ui_kit.lossless.test.ts holds it px for px). */
const made = build(ROOT, { lossless: false }) as { register: { parts: Record<string, Row>; originals: Record<string, string> }; files: Map<string, Uint8Array>; faults: string[] };
/** The kit before any trim: the piece as pieces/make.py made it. */
const cut = build(ROOT, { trim: {} }) as typeof made;
const parts = made.register.parts;
const binds = (JSON.parse(readFileSync(join(ROOT, SRC, 'binds.json'), 'utf8')) as { rows: Record<string, Record<string, unknown>> }).rows;

/** Every node of every carried layout, with its screen (the layout's folder). */
function elements(): [string, Element][] {
  const out: [string, Element][] = [];
  const walk = (screen: string, e: Element): void => { out.push([screen, e]); for (const c of e.children ?? []) walk(screen, c); };
  for (const screen of readdirSync(join(ROOT, LAYOUTS)).sort()) {
    let names: string[] = [];
    try { names = readdirSync(join(ROOT, LAYOUTS, screen)).filter((n) => n.endsWith('.json')).sort(); } catch { continue; }
    for (const n of names) for (const e of (JSON.parse(readFileSync(join(ROOT, LAYOUTS, screen, n), 'utf8')) as { elements?: Element[] }).elements ?? []) walk(screen, e);
  }
  return out;
}

describe('the square tick badge, in the place of the record\'s long iron badge', { timeout: READS_MS }, () => {
  it('builds with no fault', () => {
    expect(made.faults).toEqual([]);
    expect(cut.faults).toEqual([]);
  });

  it('is asked by the layouts in a square box under the tick and nowhere else; the gold badge is drawn long with no mark', () => {
    const asked = elements().filter(([, e]) => e.part === PART || (typeof e.part === 'string' && e.part.startsWith(`${PART}.`)));
    // No layout names a row of the badge by itself, and none asks the part with no state (which would show iron).
    expect(asked.filter(([, e]) => e.part !== PART || (e.state !== STATE && e.state !== LONG))).toEqual([]);
    const square = (e: Element): boolean => Math.abs(e.box![WIDTH]! - e.box![HEIGHT]!) <= SQUARE;
    const iron = asked.filter(([, e]) => e.state === STATE), gold = asked.filter(([, e]) => e.state === LONG);
    expect(iron.length).toBeGreaterThan(0);
    expect(gold.length).toBeGreaterThan(0);
    for (const [screen, e] of iron) {
      expect(square(e), `${screen}: ${e.name}`).toBe(true);
      expect(e.icon, `${screen}: ${e.name}`).toBe(TICK);
    }
    for (const [screen, e] of gold) {
      expect(square(e), `${screen}: ${e.name}`).toBe(false);
      expect(e.icon, `${screen}: ${e.name}`).toBeUndefined();
    }
    // The two states stand on no common screen.
    const on = (list: [string, Element][]): string[] => [...new Set(list.map(([s]) => s))].sort();
    expect(on(iron).filter((s) => on(gold).includes(s))).toEqual([]);
  });

  it('stands as the row of that state, a plate made of its take, not approved; the record\'s row and its file stay in the kit untouched', () => {
    const b = binds[ROW]!;
    expect(b[IN_PLACE]).toBe(true);
    expect(b.status).toBe(STATUS);
    // No other bind stands in the place of a picture of the record.
    expect(Object.entries(binds).filter(([, v]) => v[IN_PLACE] !== undefined).map(([n]) => n)).toEqual([ROW]);
    for (const name of [ROW, PART]) {
      const row = parts[name]!;
      expect(row.kind, name).toBe('plate');
      expect(row.status, name).toBe(STATUS);
      expect(row.take, name).toBe(b.take);
      expect(row.from, name).toBe(`${SRC}/${b.take as string}`);
      // KIT 203: held for a run. (Before: `toBe(HOLDS[2])`, `menus`: screens of the menus alone drew it.)
      expect(row.hold, name).toBe(RUN);
      expect(typeof row.bound, name).toBe('string');
      // What the record's row held: its file lies where it lay, byte for byte.
      const was = row.record_row!;
      expect(was.kind, name).toBe('plate');
      expect(was.original, name).toMatch(/^original\/(?!takes\/)/);
      expect(sha(readFileSync(join(ROOT, SRC, was.original))), name).toBe(was.sha256);
      const record = decodePng(readFileSync(join(ROOT, SRC, was.original)), was.original) as Picture;
      expect([record.width, record.height], name).toEqual(was.size);
      // The record's badge had no run in a square box: its caps alone were wider than it is high.
      expect(was.caps[0] + was.caps[1], name).toBeGreaterThan(was.size[1]);
    }
    expect(HOLDS[2]).toBe('menus');
    // The part shows the square badge in its state and with none; the long gold badge is the record's row as it was.
    expect(parts[PART]!.states).toEqual({ [LONG]: LONG_ROW, [STATE]: ROW });
    expect(parts[PART]!.default_state).toBe(STATE);
    expect(parts[PART]!.file).toBe(parts[ROW]!.file);
    expect(parts[LONG_ROW]!.take).toBeUndefined();
    expect(parts[LONG_ROW]!.record_row).toBeUndefined();
    expect(parts[LONG_ROW]!.file).not.toBe(parts[ROW]!.file);
  });

  it('is laid by code on the two screens of the hand, awaited by them and so held for a run, and ships as its PNG: in no row of the lossless index, and so in the register as shipped (KIT 203)', () => {
    // PICK (the kit builder's, a WORKING pick, KIT 203; no line of the plan, of an addendum or of a ruling says how a
    // test of several faults reports them): each clause is an `expect.soft`, so one ride shows every one of them.
    // UNDO: write `expect` for each `expect.soft` of this test; nothing else of it moves.
    const laid = (LAID_BY_CODE as Record<string, { screens: string[]; what?: string }>)[ROW];
    expect.soft([...(laid?.screens ?? [])].sort(), `LAID_BY_CODE: ${ROW}, its screens`).toEqual(HAND_SCREENS);
    expect.soft(laid?.what, `LAID_BY_CODE: ${ROW}, what it is`).toBe('part');
    expect.soft([...(parts[ROW]!.awaited_by ?? [])].sort(), `${ROW}: awaited_by`).toEqual(HAND_SCREENS);
    // A picture of a run stays the PNG the kit cuts (pipeline/art/ui_kit.mjs LOSSLESS): the index of the lossless files holds no row of it,
    const png = parts[ROW]!.file;
    const index = JSON.parse(readFileSync(join(ROOT, SRC, LOSSLESS), 'utf8')) as { files: Record<string, unknown> };
    expect.soft(Object.keys(index.files), `${SRC}/${LOSSLESS}`).not.toContain(png);
    // PICK (the kit builder's, a WORKING pick, KIT 203; as tests/world/kit/ui_kit.bestlord.test.ts l.39 reads it): the
    // last clause reads the register AS SHIPPED, on disk, so it is red from the cure's commit until the pack's own
    // commit (kt121: the pack in a commit of its own): it names that PNG for the row and for the part, each held for
    // a run. UNDO: take the two lines below out; the clauses above hold the register as made, not as shipped.
    const shipped = (JSON.parse(readFileSync(join(ROOT, OUT, REGISTER), 'utf8')) as { parts: Record<string, Row> }).parts;
    expect.soft([ROW, PART].map((name) => [shipped[name]?.file, shipped[name]?.hold]), `${OUT}/${REGISTER}`).toEqual([[png, RUN], [png, RUN]]);
  });

  it('as cut is the piece byte for byte: a cornered plate with nothing on its face, its corners whole in its caps, the right cap the left one mirrored', () => {
    const row = cut.register.parts[ROW]!;
    const bytes = Buffer.from(cut.files.get(row.file)!);
    expect(bytes.equals(readFileSync(join(ROOT, SRC, b().piece as string)))).toBe(true);
    expect(row.caps).toEqual(b().caps);
    const img = decodePng(bytes, row.file) as Picture;
    const [w, h] = [img.width, img.height];
    expect([w, h]).toEqual(row.size);
    const [l, r] = row.caps!;
    const at = (x: number, y: number): number => (y * w + x) * CHANNELS;
    const solid = (x: number, y: number): boolean => img.data[at(x, y) + CHANNELS - 1]! > HALF;
    const gold = (x: number, y: number): boolean => {
      const c = [img.data[at(x, y)]!, img.data[at(x, y) + 1]!, img.data[at(x, y) + 2]!];
      return solid(x, y) && Math.max(...c) >= BRIGHT && Math.min(...c) * FAR < Math.max(...c);
    };
    // Nothing on its face: no gold inside the rim (the record's long badge holds two studs there).
    const inset = Math.round(h * INSIDE);
    let onFace = 0, rim = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (gold(x, y)) { if (x >= inset && x < w - inset && y >= inset && y < h - inset) onFace++; else rim++; }
    expect(onFace).toBe(0);
    expect(rim).toBeGreaterThan(0);
    // Every column of the run has the outline of the run's first, to the painted edge: the slanted corners lie in the caps.
    const ends = (x: number): [number, number] => { let top = 0, bottom = h - 1; while (top < h && !solid(x, top)) top++; while (bottom >= 0 && !solid(x, bottom)) bottom--; return [top, bottom]; };
    const first = ends(l);
    for (let x = l; x < w - r; x++) {
      const e = ends(x);
      expect(Math.abs(e[0] - first[0]), `column ${x}, its top`).toBeLessThanOrEqual(EDGE);
      expect(Math.abs(e[1] - first[1]), `column ${x}, its bottom`).toBeLessThanOrEqual(EDGE);
    }
    // The corners are cut: the plate's first column is shorter than its run's.
    const [top0, bottom0] = ends(0);
    expect(bottom0 - top0).toBeLessThan(first[1] - first[0]);
    // The right cap is the left one mirrored.
    expect(r).toBe(l);
    let differ = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < l; x++) if (solid(x, y) !== solid(w - 1 - x, y)) differ++;
    expect(differ / (l * h)).toBeLessThan(UNLIKE);
    // It is wider than tall, and a square box leaves it a run: what is laid narrower is the flat run alone.
    expect(w).toBeGreaterThan(h);
    expect(h - l - r).toBeGreaterThan(0);
  });

  it('ships reduced once to its widest draw of every window by the trim\'s plan of a plate, and a square box leaves it a run', () => {
    const row = parts[ROW]!;
    expect(BESIDE_THE_BASE).toContain(row.file);
    const plan = (JSON.parse(readFileSync(join(ROOT, SRC, ASKED), 'utf8')) as { rows: Record<string, { of: string; from: [number, number]; size: [number, number]; by: string; scale: number; rows: Record<string, { caps: [number, number] }> }> }).rows[row.file]!;
    expect(plan.of).toBe(`${SRC}/${b().piece as string}`);
    expect(plan.from).toEqual(cut.register.parts[ROW]!.size);
    expect(plan.by).toBe('the height of a plate');
    expect(row.trimmed).toBeDefined();
    expect(row.size).toEqual(plan.size);
    expect(row.caps).toEqual(plan.rows[ROW]!.caps);
    expect(parts[PART]!.caps).toEqual(row.caps);
    // No smaller than its widest draw, and less than a px above it.
    expect(row.size[1]).toBeGreaterThanOrEqual(plan.from[1] * plan.scale);
    expect(row.size[1] - plan.from[1] * plan.scale).toBeLessThan(1);
    const img = decodePng(Buffer.from(made.files.get(row.file)!), row.file) as Picture;
    expect([img.width, img.height]).toEqual(row.size);
    // In a square box the plate is laid at its box's height: its caps take their own px and the run what is left.
    expect(row.size[1] - row.caps![0] - row.caps![1]).toBeGreaterThan(0);
    // The list of the plates drawn with no run holds it no more.
    expect(Object.keys(KNOWN)).not.toContain(ROW);
  });
});

/** The bind of the row. */
function b(): Record<string, unknown> { return binds[ROW]!; }
