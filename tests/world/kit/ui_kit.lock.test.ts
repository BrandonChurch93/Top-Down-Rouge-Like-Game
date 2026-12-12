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
// KIT 116, A RIDE HOLDS THE CUT ALONE (the lead's ruling of Dec 8, 2026, 1:59 AM MT, after his look at KIT 110's sheet:
// "the cut by the rule, 400 x 383, is kept ... the large picture goes back to the screens outside a ride and a ride
// holds the cut alone", red first). The binder's piece is in (the second screens helper's 50290fbc): every tile of
// the locks that the carried files name by the large picture is given the cut's name before the composer sees it,
// or no name while its place has not begun to lock. So the large picture is drawn by no ride: the kit reads the
// swap (pipeline/art/ui_kit.mjs `LAID_AS`), the screen still ASKS the large picture and HOLDS the cut, and the
// large picture is let go at a land's load and ships as its lossless WebP again (KIT 108). The last test here is
// the proof that list stands on: the game's own binder run on every carried file of the moment.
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
import * as kit from '../../../pipeline/art/ui_kit.mjs';
import * as trim from '../../../pipeline/art/ui_kit.trim.mjs';
import { rankCards, settings } from '../../../src/data/index';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { ChestOverlay, ChestPlace, DataId, Modules, Sim, State } from '../../../src/sim/index';
import { LOCK_WELL, bind, chestOf, rewardsOf, showMoment } from '../../../src/ui/binders/chest';
import { freshRunUi } from '../../../src/ui/flow';
import type { LayoutElement } from '../../../src/ui/layouts';
import { carried, composedOf } from '../../ui/binders/g2-kit';

/** Every test of this file reads the built kit or a carried file: a named limit of its own in ms (the lead's rule
 * of Dec 4, 2026, 1:22 AM MT: "at least 60,000 for one that reads a pack, a carried file or decodes pictures"). */
const READS_MS = 60_000;
/** The last test rides the real loop to a chest's show and runs the game's binder and composer on every file of the
 * moment: a named limit of its own in ms (the same rule: "at least 240,000 for a test that rides the real loop"). */
const RIDES_MS = 240_000;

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
/** The file of the binder that gives the tiles the cut's name. */
const BINDER = 'src/ui/binders/chest.ts';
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

describe('the chosen tile of the chest\'s locks: a ride holds the cut alone, and the large picture the layouts name is of the screens outside a ride', { timeout: READS_MS }, () => {
  it('builds with no fault; the carried layouts of the locks name the menus\' picture on a screen of a ride and the chest\'s binder lays every such tile under the cut\'s name, so the large picture is held by no ride, is let go at a land\'s load and ships as its lossless WebP', () => {
    expect(cut.faults).toEqual([]);
    expect(ships.faults).toEqual([]);
    const named = tiles();
    expect(named.length, `tiles of ${LAYOUTS}/${SCREEN}/${MOMENT}_* that name ${LARGE}`).toBeGreaterThan(0);
    // The screen still ASKS the large picture: its files lay it.
    expect(parts[LARGE]!.asked_by ?? []).toContain(SCREEN);
    // The swap is a row of the kit's list, by the binder's own file.
    const swaps = ((kit as unknown as { LAID_AS?: { part: string; screen: string; moment: string; as: string; code: string; by: string; proof: string }[] }).LAID_AS ?? []).filter((l) => l.part === LARGE);
    expect(swaps.map(({ part, screen, moment, as, code }) => ({ part, screen, moment, as, code })), 'pipeline/art/ui_kit.mjs LAID_AS').toEqual([{ part: LARGE, screen: SCREEN, moment: MOMENT, as: LOCK, code: BINDER }]);
    for (const l of swaps) { expect(l.by.length, 'its ruling').toBeGreaterThan(0); expect(l.proof.length, 'its proof').toBeGreaterThan(0); }
    // The name the binder writes is the row's.
    expect(LOCK_WELL).toBe(LOCK);
    // HELD AS IT IS DRAWN: no ride draws the large picture, so it is not held through one.
    expect(parts[LARGE]!.hold, `${LARGE}: its hold`).not.toBe(RUN);
    // THE WORD ITSELF (KIT 163; the keeper's row O1982, what it leaves: "the test of the word"): the large picture is
    // held for the menus, by name, and so is the file it ships as. (It stood so from KIT 116; the clause above asked
    // only that it be no picture of a ride. Green at its first run: no red of it exists.)
    expect(parts[LARGE]!.hold, `${LARGE}: its hold`).toBe(MENUS);
    expect(ships.register.parts[LARGE]!.hold, `${LARGE}: its hold as it ships`).toBe(MENUS);
    // One let go at a land's load ships as the lossless WebP of its PNG (KIT 108).
    expect(parts[LARGE]!.file.endsWith('.png')).toBe(true);
    expect(ships.register.parts[LARGE]!.file, `${LARGE}: the file it ships as`).toBe(parts[LARGE]!.file.replace(/\.png$/, '.webp'));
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

  it('is in the pack as committed, as it is built, and the large picture there as it is built', () => {
    const shipped = (JSON.parse(readFileSync(join(ROOT, REGISTER), 'utf8')) as { parts: Record<string, Row> }).parts;
    expect(shipped[LOCK], `${REGISTER}: ${LOCK}`).toEqual(ships.register.parts[LOCK]);
    expect(shipped[LARGE], `${REGISTER}: ${LARGE}`).toEqual(ships.register.parts[LARGE]);
    for (const name of [LOCK, LARGE]) {
      const file = ships.register.parts[name]!.file;
      expect(sha256(readFileSync(join(ROOT, PACK, file))), `${PACK}/${file}`).toBe(sha256(ships.files.get(file)!));
    }
  });

  it('THE PROOF THE LIST STANDS ON: the game\'s own binder, on every carried file of the locks, at every count of places the data names and every count of them locked, leaves the large picture\'s name on no element that is shown and in no piece the composer lays, and every framed tile wears the cut\'s name', () => {
    const sim = opened();
    let files = 0;
    let framed = 0;
    for (const n of counts()) {
      const { state, overlay } = chestOfCount(sim, n);
      const moment = showMoment('lock', overlay);
      expect(moment).toBe(MOMENT);
      const places = rewardsOf(state, overlay).length;
      for (const { name, file } of carried(SCREEN).filter((c) => c.moment === moment)) {
        files += 1;
        // The count as the app gives it: none locked, each number locked in turn, all; and no count at all (the file at its end).
        const counted: (number | null)[] = [null, ...Array.from({ length: places + 1 }, (_, k) => k)];
        for (const locked of counted) {
          const at = `${name}, ${n} places, ${locked === null ? 'no count of the app' : `${locked} locked`}`;
          const elements = structuredClone(file.elements);
          const ui = locked === null ? freshRunUi() : { ...freshRunUi(), chestShow: { locked, gold: null, part: 'lock' as const, count: n } };
          bind(elements, { screen: SCREEN, state, ui, file });
          const named = shownOf(elements).map((el) => el.part);
          expect(named.filter((part) => part === LARGE), `${at}: elements shown that name ${LARGE}`).toEqual([]);
          const pieces = composedOf(file, elements).items.map((item) => (item.kind === 'text' ? undefined : item.piece?.part));
          expect(pieces.filter((part) => part === LARGE), `${at}: pieces the composer lays of ${LARGE}`).toEqual([]);
          const wears = named.filter((part) => part === LOCK).length;
          expect(wears, `${at}: tiles that wear ${LOCK}`).toBe(locked === null ? places : Math.min(locked, places));
          expect(pieces.filter((part) => part === LOCK).length, `${at}: pieces the composer lays of ${LOCK}`).toBe(wears);
          framed += wears;
        }
      }
    }
    // Every carried file of the moment was read, and tiles were framed.
    expect(files).toBe(counts().length * readdirSync(join(ROOT, LAYOUTS, SCREEN)).filter((f) => f.startsWith(`${MOMENT}_`) && f.endsWith('.json')).length);
    expect(framed).toBeGreaterThan(0);
  }, RIDES_MS);
});

// What follows stands the chest's show up as tests/ui/binders/chest-show.test.ts does (the second screens helper's
// file, read and not edited): a first ride whose first tick drops a chest under the rider, and that chest as one
// of `n` places, each a rank of another item.
type RankCard = { weaponId: string; rank: number };
/** The seed of this ride: the test's own, no figure of the game. */
const SEED = 1;
const FIRST = 1;
/** The counts of places a chest may hold, by the data, rising. */
const counts = (): number[] => Object.keys(settings.chest_odds.value as Record<string, number>).map(Number).sort((a, b) => a - b);
/** As many ranks the data can pay as asked, each of another item: the weapons' rank cards in the data's order. */
function ranks(n: number): { item: DataId; rank: number }[] {
  const out: { item: DataId; rank: number }[] = [];
  for (const card of Object.values(rankCards as unknown as Record<string, RankCard>)) {
    if (out.length < n && !out.some((o) => o.item === card.weaponId)) out.push({ item: card.weaponId, rank: card.rank });
  }
  return out;
}
/** A first ride whose first tick drops a chest under the rider: the rules open it, and its show stands. */
function opened(): Sim {
  const base = buildModules();
  const modules: Modules = {
    ...base,
    enemies: { ...base.enemies, init() {}, move(state, ctx) { if (state.clock.tick === FIRST) ctx.modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite'); } },
  };
  const sim = createSim(firstRideStart(), SEED, 'computer', modules);
  while (sim.state.run.overlay === null) sim.step([]);
  return sim;
}
/** That chest as a chest of `n` places, each a rank of another item. */
function chestOfCount(sim: Sim, n: number): { state: State; overlay: ChestOverlay } {
  const state = structuredClone(sim.state);
  const overlay = chestOf(state)!;
  const pattern = overlay.places.find((p) => p.kind === 'rank')!;
  overlay.count = n;
  overlay.places = ranks(n).map((r): ChestPlace => ({ ...pattern, item: r.item, rank: r.rank }));
  return { state, overlay };
}
/** Every element that is shown, at any depth: one hidden hides what it holds. */
function shownOf(elements: LayoutElement[]): LayoutElement[] {
  const out: LayoutElement[] = [];
  const walk = (el: LayoutElement): void => { if (el.hidden === true) return; out.push(el); for (const c of el.children ?? []) walk(c); };
  for (const el of elements) walk(el);
  return out;
}
