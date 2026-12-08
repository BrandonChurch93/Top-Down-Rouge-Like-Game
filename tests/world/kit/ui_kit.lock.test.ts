// KIT 110 and KIT 111: THE CHOSEN TILE OF THE CHEST'S LOCKS (chest_lock_in), THE SAFE STATE, AND ITS CUT HELD FOR A RIDE.
//
// The lead's order of Dec 7, 2026, 6:21 PM MT: "THE LOCK (O1923) was ruled Dec 6: the row well.art.chosen.lock lands
// WITH the carry of chest_lock_in"; his ruling of 6:25 PM MT: "ONE sha over 9b4a108d with a015b1f7 merged in, the
// SAFE state: well.art.chosen held for a ride and a PNG again, the row well.art.chosen.lock beside it and not drawn
// yet, red first"; his ruling of 6:29 PM MT: "The rule of Dec 5, 1:53 AM stands: the row is cut 400 x 383, the
// widest it is drawn in any window the game is shown or recorded in".
//
// WHY. The twelve carried layouts chest/chest_lock_in_* (the apps' builder's a015b1f7) name `well.art.chosen` on
// three tiles each, on a screen of a ride. The picture is the menus' large one, which the kit had let go at a
// land's load (KIT 107) and shipped as a lossless WebP (KIT 108): joined with the carry and no rev of the kit, the
// kit's own check was red (assets-src/ui-kit/red/, KIT 110). THE SAFE STATE held here: the large picture is held
// through a ride again and ships as it is cut, and beside it stands a row of its own name, the same picture cut
// once to the widest draw of a tile of the locks, which no code draws yet (pipeline/art/ui_kit.mjs
// `NOT_DRAWN_YET`): the chest's binder writes its name in a rev after this one, and only then does the cut ride
// and the large picture go back to the menus.
//
// KIT 111, THE CUT IS HELD FOR A RIDE BEFORE THE BINDER'S PIECE JOINS. The second screens helper's binder (built
// ahead, aeb08e57: src/ui/binders/chest.ts `LOCK_WELL`, `layLockWell`) gives a locked tile the cut's name WHERE THE
// REGISTER HOLDS THE ROW, and builds that name from pieces. The kit's watches see a name only where it is written
// whole (pipeline/art/ui_kit.mjs: "NOT SEEN BY ANY OF THIS: a name a painter builds from pieces at a ride's own
// moment"), so over KIT 110 alone his piece would draw on a ride's screen a picture let go at the land's load, and
// no check or test of the kit would go red. So the row stands OFF the list of the undrawn before his piece can
// join: it is held as its waiter holds it, for a ride, and ships as it is cut. The large picture rides beside it
// while the carried layouts name it; it goes back to the menus in a rev after the lead's look.
//
// No size of the game is typed here: the tiles' boxes are read from the carried files, the px a unit from
// src/data/ui/rules.json, the cut from the trim's plan (assets-src/ui-kit/trim/asked.json, which
// `node pipeline/art/ui_kit.trim.mjs --check` holds to the game's own composer in every window the game is shown
// or recorded in).
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { HOLDS, LAID_BY_CODE, LAYOUTS, NOT_DRAWN_YET, ROOT, SRC, build } from '../../../pipeline/art/ui_kit.mjs';
import * as trim from '../../../pipeline/art/ui_kit.trim.mjs';

/** Every test of this file reads the built kit or a carried file: a named limit of its own in ms (the lead's rule
 * of Dec 4, 2026, 1:22 AM MT: "at least 60,000 for one that reads a pack, a carried file or decodes pictures"). */
const READS_MS = 60_000;

type Row = { file: string; kind: string; size: [number, number]; well?: number[]; status?: string; hold?: string; awaited_by?: string[]; asked_by?: string[]; take?: string; bound?: string; sha256?: string; from?: string; copy_of?: string };
type Element = { part?: string; box?: number[]; children?: Element[] };
type Plan = { of: string; of_sha256: string; from: [number, number]; scale: number; to?: Record<string, unknown>; widest: { window?: string; layout?: string; how: string }; size: [number, number]; rows: Record<string, { well?: number[] }> };

/** The menus' picture of a chosen tile, which the carried layouts of the locks name. */
const LARGE = 'well.art.chosen';
/** The row of the cut. */
const LOCK = 'well.art.chosen.lock';
/** The kit's own picture both are of (the record's, byte for byte, under original/). */
const TAKE = 'original/redraw/well.art.chosen.png';
const SCREEN = 'chest';
/** The moment whose carried files name the tiles: `<SCREEN>/<MOMENT>_<family>[_t125|_t150]`. */
const MOMENT = 'chest_lock_in';
const STATUS = 'not approved';
const REGISTER = 'public/assets/ui/kit/register.json';
const PACK = 'public/assets/ui';
const ASKED = `${SRC}/trim/asked.json`;
const RULES = 'src/data/ui/rules.json';
const [RUN, , MENUS] = HOLDS as [string, string, string];
/** A side of a well, reduced with its picture, lies within this many px of its share (it is rounded once). */
const NEAR_PX = 1;

const sha256 = (bytes: Uint8Array): string => createHash('sha256').update(bytes).digest('hex');
/** The kit as it is cut (`lossless: false`), and as it ships. */
const cut = build(ROOT, { lossless: false }) as { register: { parts: Record<string, Row> }; faults: string[]; files: Map<string, Uint8Array> };
const ships = build(ROOT) as { register: { parts: Record<string, Row> }; faults: string[]; files: Map<string, Uint8Array> };
const parts = cut.register.parts;

/** The carried files of the moment, and the boxes of the tiles that name the large picture in each: [w, h] in px of the family's judged window. */
const tiles = (): { layout: string; px: [number, number] }[] => {
  const rules = (JSON.parse(readFileSync(join(ROOT, RULES), 'utf8')) as { shapes: Record<string, { px_per_pt: number }> }).shapes;
  const out: { layout: string; px: [number, number] }[] = [];
  for (const f of readdirSync(join(ROOT, LAYOUTS, SCREEN)).filter((n) => n.startsWith(`${MOMENT}_`) && n.endsWith('.json')).sort()) {
    const file = JSON.parse(readFileSync(join(ROOT, LAYOUTS, SCREEN, f), 'utf8')) as { shape: string; elements: Element[] };
    const k = rules[file.shape]!.px_per_pt;
    const walk = (e: Element): void => {
      if (e.part === LARGE && Array.isArray(e.box)) out.push({ layout: `${SCREEN}/${f.slice(0, -'.json'.length)}`, px: [e.box[2]! * k, e.box[3]! * k] });
      for (const c of e.children ?? []) walk(c);
    };
    for (const e of file.elements) walk(e);
  }
  return out;
};

describe('the chosen tile of the chest\'s locks: the large picture rides while the layouts name it, its cut stands beside it and is held for a ride before the binder\'s piece joins', { timeout: READS_MS }, () => {
  it('builds with no fault; the carried layouts of the locks name the menus\' picture on a screen of a ride, so it is held through a ride and ships as it is cut, a PNG', () => {
    expect(cut.faults).toEqual([]);
    expect(ships.faults).toEqual([]);
    const named = tiles();
    expect(named.length, `tiles of ${LAYOUTS}/${SCREEN}/${MOMENT}_* that name ${LARGE}`).toBeGreaterThan(0);
    expect(parts[LARGE]!.asked_by ?? []).toContain(SCREEN);
    expect(parts[LARGE]!.hold).toBe(RUN);
    expect(ships.register.parts[LARGE]!.file).toBe(parts[LARGE]!.file);
    expect(parts[LARGE]!.file.endsWith('.png')).toBe(true);
  });

  it('holds a row of the cut: a piece of its own file from the kit\'s own picture, not approved, its well the large picture\'s, laid by the chest\'s binder and by no layout, off the list of the undrawn and held through a ride as its waiter holds it', () => {
    const row = parts[LOCK]!;
    expect(row, `the register's row ${LOCK}`).toBeDefined();
    expect(row.kind).toBe(parts[LARGE]!.kind);
    expect(row.status).toBe(STATUS);
    expect(row.take).toBe(TAKE);
    expect(typeof row.bound).toBe('string');
    expect(row.bound).toContain('NOT APPROVED');
    expect(row.file).not.toBe(parts[LARGE]!.file);
    expect(row.copy_of).toBeUndefined();
    const laid = (LAID_BY_CODE as Record<string, { screens: string[] }>)[LOCK]!;
    expect(laid, `LAID_BY_CODE: ${LOCK}`).toBeDefined();
    expect(laid.screens).toEqual([SCREEN]);
    expect(row.asked_by ?? []).toEqual([]);
    expect(row.awaited_by ?? []).toEqual([SCREEN]);
    // KIT 111: a painter may draw it as soon as the register holds it, so it is never let go at a land's load.
    expect(Object.hasOwn(NOT_DRAWN_YET as Record<string, unknown>, LOCK), `NOT_DRAWN_YET: ${LOCK}`).toBe(false);
    expect(row.hold).toBe(RUN);
    expect(row.hold).not.toBe(MENUS);
    // One held for a ride ships as it is cut, a PNG (KIT 108 turns only the pictures let go into WebP).
    expect(ships.register.parts[LOCK]!.file).toBe(row.file);
    expect(row.file.endsWith('.png')).toBe(true);
  });

  it('cuts it once, from the large picture\'s own px, to the widest draw of a tile of the locks: no smaller than any tile of a judged window, smaller than the large picture, its sides and its well in the large picture\'s proportion', () => {
    const row = parts[LOCK]!;
    const large = parts[LARGE]!;
    expect(row, `the register's row ${LOCK}`).toBeDefined();
    const to = ((trim as unknown as { CUT_TO?: Record<string, Record<string, unknown>> }).CUT_TO ?? {})[LOCK];
    expect(to, `pipeline/art/ui_kit.trim.mjs CUT_TO: ${LOCK}`).toEqual({ drawn_as: LARGE, on: `${SCREEN}/${MOMENT}_` });
    const asked = JSON.parse(readFileSync(join(ROOT, ASKED), 'utf8')) as { windows: string[]; rows: Record<string, Plan> };
    const plan = asked.rows[row.file]!;
    expect(plan, `${ASKED}: ${row.file}`).toBeDefined();
    // The plan is of the large picture's own px: the piece is the kit's picture byte for byte.
    expect(plan.of_sha256).toBe(sha256(readFileSync(join(ROOT, SRC, TAKE))));
    expect(plan.from).toEqual(large.size);
    expect(plan.size).toEqual(row.size);
    expect(plan.to).toEqual(to);
    expect(asked.windows).toContain(plan.widest.window);
    expect(plan.widest.layout!.startsWith(`${SCREEN}/${MOMENT}_`), plan.widest.layout).toBe(true);
    const named = tiles();
    for (const t of named) {
      expect(row.size[0], `${t.layout}: a tile ${t.px.join(' x ')} px`).toBeGreaterThanOrEqual(t.px[0]);
      expect(row.size[1], `${t.layout}: a tile ${t.px.join(' x ')} px`).toBeGreaterThanOrEqual(t.px[1]);
    }
    expect(row.size[0]).toBeLessThan(large.size[0]);
    // No larger than its widest draw asks: the longer side the whole px over the plan's scale, the other in proportion.
    const k = row.size[0] / large.size[0];
    expect(row.size[0]).toBeLessThan(large.size[0] * plan.scale + NEAR_PX);
    expect(Math.abs(row.size[1] - large.size[1] * k)).toBeLessThanOrEqual(NEAR_PX);
    expect(row.well, 'its well').toBeDefined();
    expect(row.well!.length).toBe(large.well!.length);
    row.well!.forEach((v, i) => expect(Math.abs(v - large.well![i]! * k), `side ${i} of its well`).toBeLessThanOrEqual(NEAR_PX));
  });

  it('is in the pack as committed, as it is built, and the large picture there as a PNG', () => {
    const shipped = (JSON.parse(readFileSync(join(ROOT, REGISTER), 'utf8')) as { parts: Record<string, Row> }).parts;
    expect(shipped[LOCK], `${REGISTER}: ${LOCK}`).toEqual(ships.register.parts[LOCK]);
    expect(shipped[LARGE], `${REGISTER}: ${LARGE}`).toEqual(ships.register.parts[LARGE]);
    for (const name of [LOCK, LARGE]) {
      const file = ships.register.parts[name]!.file;
      expect(sha256(readFileSync(join(ROOT, PACK, file))), `${PACK}/${file}`).toBe(sha256(ships.files.get(file)!));
    }
  });
});
