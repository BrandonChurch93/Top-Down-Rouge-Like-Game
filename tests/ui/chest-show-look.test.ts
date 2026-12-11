// THE LOOK OF THE CHEST'S SHOW, THE PURE DRAWER (src/ui/chest-show-look.ts; kit/addenda/030-the-chests-show.md;
// the lead's ruling of Dec 6, 2026, 10:49 PM MT: "the sounds triggers and the shows lengths unmoved, no setting
// read in the drawer, the shares handed to it").
//
// What is held: the drawer reads shares and nothing else (no import of the app, of the data or of the
// painter); a moment's length is never its own (the same share of a longer moment is the same look); it
// flashes on the schedule's steps alone (rule 11: "The flashes are these and no others"); Reduce Motion's word
// stills everything; every moved piece is at rest as its moment ends, so the next file's still meets it; every
// item has risen before the burst ends, for a chest of every count; the lists it gives are whole.
//
// No number of the game is typed: the windows, the boxes and the lengths below are made up for the test.
import './fit/limit-files';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { settings } from '../../src/data/index';
import { CHEST_SHOW_DEPTHS, chestShowCoinDraw, chestShowLook, chestShowPlaces } from '../../src/ui/chest-show-look';
import type { ChestShowLights, ChestShowLook, ChestShowPart, ChestShowPlaces, ChestShowShares } from '../../src/ui/chest-show-look';
import type { Rect } from '../../src/ui/window-rule';

/** A made-up window and a made-up moment's length in steps: the test's own, not the game's. */
const WINDOW = { width: 1600, height: 900 };
const STEPS = 40;
/** Twice: the length a moment is stretched to, to show the look reads a share. */
const TWICE = 2;
/** How near two figures of a look are held (window pixels and shares). */
const NEAR = 1e-6;
/** How near rest a piece stands on a moment's last step: a share of its size and of the chest's breadth. */
const AT_REST = 0.05;
const PARTS: readonly ChestShowPart[] = ['lands', 'lid', 'rise', 'lock', 'peak', 'calm'];
/** The counts of places a chest may hold, as the data names them. */
const COUNTS = Object.keys(settings.chest_odds.value as Record<string, number>).map(Number).sort((a, b) => a - b);

const rect = (x: number, y: number, width: number, height: number): Rect => ({ x, y, width, height });
/** A made-up page: a chest low in the middle, `n` items in a row over it, the counter's coin in a corner. */
function page(n: number, chest = true): ChestShowPlaces {
  const wide = WINDOW.width / (n + TWICE);
  const side = wide / TWICE;
  return {
    chest: chest ? rect(WINDOW.width / TWICE - side, WINDOW.height - side * TWICE, side * TWICE, side * TWICE * (TWICE + 1) / (TWICE + TWICE)) : null,
    items: Array.from({ length: n }, (_, i) => ({ place: i, rect: rect(wide * (i + 1), WINDOW.height / (TWICE + TWICE), side, side) })),
    coin: rect(WINDOW.width - side, WINDOW.height - side / TWICE, side / (TWICE + TWICE), side / (TWICE + TWICE)),
    window: WINDOW,
  };
}
function shares(part: ChestShowPart, step: number, more: Partial<ChestShowShares> = {}): ChestShowShares {
  return { part, step, steps: STEPS, place: part === 'lock' ? 0 : null, count: 1, sinceFlash: null, rays: false, steady: false, ...more };
}
const lists = (look: ChestShowLook): ChestShowLights[] => [look.back, look.front, look.top];
const brightest = (l: ChestShowLights): number => Math.max(0, ...l.strength);
const same = (a: ChestShowLook, b: ChestShowLook): boolean => JSON.stringify(a) === JSON.stringify(b);
/** Every step of every part for a chest of `n`, with the place that locks where the part is a lock. */
function* everyStep(n: number, more: Partial<ChestShowShares> = {}): Generator<{ at: ChestShowShares; places: ChestShowPlaces }> {
  const places = page(n);
  for (const part of PARTS) {
    const locks = part === 'lock' ? n : 1;
    for (let place = 0; place < locks; place++) for (let step = 0; step < STEPS; step++) {
      yield { at: shares(part, step, { count: n, ...(part === 'lock' ? { place } : {}), ...more }), places };
    }
  }
}

describe('the look of the chest\'s show, the pure drawer', () => {
  it('reads shares and no setting: it imports a type alone, nothing of the app, the data, the rules or the painter', () => {
    const code = readFileSync(new URL('../../src/ui/chest-show-look.ts', import.meta.url), 'utf8');
    const imports = [...code.matchAll(/^import\s+(type\s+)?[^;]*?from\s+'([^']+)';/gm)].map((m) => ({ type: m[1] !== undefined, from: m[2]! }));
    expect(imports.filter((i) => !i.type)).toEqual([]);
    expect(imports.map((i) => i.from).filter((from) => /app|data|sim|pixi|settings/.test(from))).toEqual([]);
    expect(code.includes('import(')).toBe(false);
    expect(/\b(Date|performance|Math\.random|window\.|document\.|localStorage)\b/.test(code.replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, ''))).toBe(false);
  });

  it('the depths have one name each, and the places are read back from the depths the composer tells', () => {
    const names = [CHEST_SHOW_DEPTHS.chest, CHEST_SHOW_DEPTHS.under, CHEST_SHOW_DEPTHS.mid, CHEST_SHOW_DEPTHS.over, CHEST_SHOW_DEPTHS.coin, ...COUNTS.map((_, i) => CHEST_SHOW_DEPTHS.place(i))];
    expect(new Set(names).size).toBe(names.length);
    const made = page(COUNTS.length);
    // Told out of order, with a mark that holds no box of the show among them.
    const depths = [
      ...made.items.map((item) => ({ name: CHEST_SHOW_DEPTHS.place(item.place), rect: item.rect })).reverse(),
      { name: CHEST_SHOW_DEPTHS.under, rect: rect(0, 0, 0, 0) },
      { name: CHEST_SHOW_DEPTHS.coin, rect: made.coin! },
      { name: CHEST_SHOW_DEPTHS.chest, rect: made.chest! },
    ];
    expect(chestShowPlaces(depths, WINDOW)).toEqual(made);
    expect(chestShowPlaces([], WINDOW)).toEqual({ chest: null, items: [], coin: null, window: WINDOW });
  });

  it('the lists it gives are whole on every step of every part, for a chest of every count', () => {
    const told: string[] = [];
    for (const n of COUNTS) for (const more of [{}, { sinceFlash: 0 }, { rays: true, sinceFlash: 0 }, { steady: true }]) for (const { at, places } of everyStep(n, more)) {
      const look = chestShowLook(at, places);
      const where = `${at.part} ${at.step} of ${n} ${JSON.stringify(more)}`;
      for (const l of lists(look)) {
        const corners = l.strength.length;
        if (l.positions.length !== corners * TWICE || l.pale.length !== corners) told.push(`${where}: a list's corners do not agree`);
        if (l.indices.length % (TWICE + 1) !== 0 || l.indices.some((i) => !Number.isInteger(i) || i < 0 || i >= corners)) told.push(`${where}: a triangle names no corner`);
        if (l.positions.some((v) => !Number.isFinite(v))) told.push(`${where}: a corner stands nowhere`);
        if ([...l.strength, ...l.pale].some((v) => !(v >= 0 && v <= 1))) told.push(`${where}: a light is not a share`);
      }
      for (const c of look.coins) {
        if (![c.x, c.y, c.size, c.spin].every(Number.isFinite) || !(c.size > 0) || !(c.light >= 0 && c.light <= 1)) told.push(`${where}: a coin is not whole`);
        const drawn = chestShowCoinDraw(c);
        if (!(drawn.wide > 0 && drawn.high > 0 && drawn.high <= drawn.wide + NEAR) || !Number.isFinite(drawn.lean)) told.push(`${where}: a coin is drawn wrong`);
      }
      const known = new Set([CHEST_SHOW_DEPTHS.chest, ...places.items.map((item) => CHEST_SHOW_DEPTHS.place(item.place))]);
      for (const m of look.moves) {
        if (!known.has(m.depth)) told.push(`${where}: moves ${m.depth}, which the page does not hold`);
        if (![m.about.x, m.about.y, m.sx, m.sy, m.dx, m.dy].every(Number.isFinite) || !(m.sx > 0 && m.sy > 0) || !(m.alpha >= 0 && m.alpha <= 1)) told.push(`${where}: a move is not whole`);
      }
      if (new Set(look.moves.map((m) => m.depth)).size !== look.moves.length) told.push(`${where}: a piece is moved twice`);
    }
    expect(told.slice(0, 20)).toEqual([]);
  });

  it('a moment\'s length is not the drawer\'s: the same share of a moment twice as long is the same look', () => {
    for (const n of COUNTS) for (const { at, places } of everyStep(n, { sinceFlash: TWICE })) {
      const long = chestShowLook({ ...at, step: at.step * TWICE, steps: at.steps * TWICE, sinceFlash: at.sinceFlash! * TWICE }, places);
      expect(same(long, chestShowLook(at, places)), `${at.part} ${at.step} of ${n}`).toBe(true);
    }
  });

  it('a light flashes on the schedule\'s steps alone: before the locks the look does not read the flash, and with none named nothing flashes', () => {
    for (const n of COUNTS) for (const { at, places } of everyStep(n)) {
      const dark = chestShowLook(at, places);
      const lit = chestShowLook({ ...at, sinceFlash: 0 }, places);
      const reads = at.part === 'lock' || (at.part === 'peak' && n > COUNTS[0]!);
      if (!reads) expect(same(dark, lit), `${at.part} ${at.step} of ${n} reads the flash`).toBe(true);
    }
    // A lock: on the flash's own step the tile that locks is lit over all; with none named the top light is the steady rim's.
    const most = COUNTS[COUNTS.length - 1]!;
    const places = page(most);
    const flashed = chestShowLook(shares('lock', 0, { count: most, sinceFlash: 0 }), places);
    const steady = chestShowLook(shares('lock', 0, { count: most }), places);
    expect(brightest(flashed.top)).toBeGreaterThan(brightest(steady.top));
    // The flash dies: long after it the top light is no brighter than with none named.
    const after = chestShowLook(shares('lock', STEPS - 1, { count: most, sinceFlash: STEPS - 1 }), places);
    expect(brightest(after.top)).toBeLessThanOrEqual(brightest(chestShowLook(shares('lock', STEPS - 1, { count: most }), places).top) + NEAR);
    // With none named the lights of a lock rise and stand: none falls from one step to the next.
    let before = 0;
    for (let step = 0; step < STEPS; step++) {
      const now = brightest(chestShowLook(shares('lock', step, { count: most }), places).top);
      expect(now).toBeGreaterThanOrEqual(before - NEAR);
      before = now;
    }
  });

  it('the strobe is the peak\'s beat above the least count; the wheel of rays turns and does not flash', () => {
    const [least, ...above] = COUNTS;
    for (const n of above) {
      const places = page(n);
      const beat = chestShowLook(shares('peak', 0, { count: n, sinceFlash: 0 }), places);
      const still = chestShowLook(shares('peak', 0, { count: n }), places);
      expect(brightest(beat.back)).toBeGreaterThan(brightest(still.back));
      // The wheel: the same whatever the flash, and turned from one step to the next.
      const wheel = (step: number, sinceFlash: number | null): ChestShowLook => chestShowLook(shares('peak', step, { count: n, rays: true, sinceFlash }), places);
      expect(same(wheel(1, 0), wheel(1, STEPS))).toBe(true);
      expect(same(wheel(1, STEPS), wheel(TWICE, STEPS))).toBe(false);
      expect(wheel(STEPS / TWICE, STEPS).coins.length).toBeGreaterThan(0);
    }
    // A chest of the least count keeps its single column: its peak does not read the flash.
    const one = page(least!);
    expect(same(chestShowLook(shares('peak', 0, { count: least!, sinceFlash: 0 }), one), chestShowLook(shares('peak', 0, { count: least! }), one))).toBe(true);
    expect(brightest(chestShowLook(shares('peak', STEPS - 1, { count: least! }), one).front)).toBeGreaterThan(0);
    // A peak whose file holds no chest lights its cards alone, and moves nothing.
    const bare = chestShowLook(shares('peak', 0, { count: above[0]!, sinceFlash: 0 }), page(above[0]!, false));
    expect(brightest(bare.back)).toBeGreaterThan(0);
    expect(bare.moves).toEqual([]);
  });

  it('Reduce Motion\'s word stills the show: nothing moves, no coin flies, and the light stands the same on every step', () => {
    for (const n of COUNTS) {
      const first = new Map<string, ChestShowLook>();
      for (const { at, places } of everyStep(n, { steady: true })) {
        const look = chestShowLook(at, places);
        const where = `${at.part} ${at.place}`;
        expect(look.moves, `${where} ${at.step}`).toEqual([]);
        expect(look.coins, `${where} ${at.step}`).toEqual([]);
        if (!first.has(where)) first.set(where, look);
        expect(same(look, first.get(where)!), `${where} ${at.step} of ${n}`).toBe(true);
      }
    }
    // The calm frame is lit, and holds no Skip of the show's motion: a steady glow in the open mouth.
    expect(brightest(chestShowLook(shares('calm', 0, { steady: true }), page(COUNTS[0]!)).front)).toBeGreaterThan(0);
  });

  it('the chest keeps its foot: it is moved about the middle of its foot, never under it, and stands at rest as the landing and the lid end', () => {
    const places = page(COUNTS[0]!);
    const chest = places.chest!;
    for (const part of ['lands', 'lid'] as const) {
      let moved = 0;
      for (let step = 0; step < STEPS; step++) {
        const move = chestShowLook(shares(part, step), places).moves.find((m) => m.depth === CHEST_SHOW_DEPTHS.chest);
        if (move === undefined) continue;
        moved++;
        expect(Math.abs(move.about.x - (chest.x + chest.width / TWICE))).toBeLessThan(NEAR);
        expect(Math.abs(move.about.y - (chest.y + chest.height))).toBeLessThan(NEAR);
        expect(move.dy).toBeLessThanOrEqual(NEAR);
        expect(move.dx).toBe(0);
      }
      expect(moved).toBeGreaterThan(0);
      const last = chestShowLook(shares(part, STEPS - 1), places).moves.find((m) => m.depth === CHEST_SHOW_DEPTHS.chest);
      if (last !== undefined) {
        expect(Math.abs(last.sx - 1)).toBeLessThan(AT_REST);
        expect(Math.abs(last.sy - 1)).toBeLessThan(AT_REST);
        expect(last.dy).toBe(0);
        expect(last.alpha).toBe(1);
      }
    }
    // It falls in from above: on the landing's first step it stands over its place, and is not yet whole.
    const first = chestShowLook(shares('lands', 0), places).moves[0]!;
    expect(first.dy).toBeLessThan(-chest.height);
    expect(first.alpha).toBeLessThan(1);
  });

  it('the burst: every item leaves the chest\'s mouth unseen and stands whole at its own place before the moment ends, for a chest of every count', () => {
    for (const n of COUNTS) {
      const places = page(n);
      const chest = places.chest!;
      const first = chestShowLook(shares('rise', 0, { count: n }), places);
      expect(first.moves.map((m) => m.depth)).toEqual(places.items.map((item) => CHEST_SHOW_DEPTHS.place(item.place)));
      for (const m of first.moves) {
        expect(m.alpha).toBe(0);
        // It begins in the chest: its middle, moved, lies inside the chest's box.
        expect(m.about.x + m.dx).toBeGreaterThan(chest.x);
        expect(m.about.x + m.dx).toBeLessThan(chest.x + chest.width);
        expect(m.about.y + m.dy).toBeGreaterThan(chest.y);
        expect(m.about.y + m.dy).toBeLessThan(chest.y + chest.height);
      }
      // One after another: on some step the first is seen and the last is not.
      const order = Array.from({ length: STEPS }, (_, step) => chestShowLook(shares('rise', step, { count: n }), places).moves);
      if (n > COUNTS[0]!) expect(order.some((moves) => moves.length === n && moves[0]!.alpha > 0 && moves[n - 1]!.alpha === 0)).toBe(true);
      // At the end none is moved any more: the picture is the file's own, each item at its place.
      expect(order[STEPS - 1]).toEqual([]);
      expect(chestShowLook(shares('rise', STEPS - 1, { count: n }), places).coins.every((c) => c.light < AT_REST)).toBe(true);
    }
  });

  it('the locks: the tile that locks swells and settles to rest, a locked tile is not moved, a waiting one is small and dim; the coins stream to the counter and the last has landed as the last lock ends', () => {
    const n = COUNTS[COUNTS.length - 1]!;
    const places = page(n);
    const coin = places.coin!;
    for (let place = 0; place < n; place++) {
      const name = CHEST_SHOW_DEPTHS.place(place);
      const begun = chestShowLook(shares('lock', 0, { count: n, place }), places);
      const ended = chestShowLook(shares('lock', STEPS - 1, { count: n, place }), places);
      expect(begun.moves.find((m) => m.depth === name)!.sx).toBeGreaterThan(1);
      const rest = ended.moves.find((m) => m.depth === name)!;
      expect(Math.abs(rest.sx - 1)).toBeLessThan(AT_REST);
      expect(rest.alpha).toBe(1);
      for (const m of ended.moves) {
        const of = places.items.find((item) => CHEST_SHOW_DEPTHS.place(item.place) === m.depth)!.place;
        expect(of).toBeGreaterThanOrEqual(place);
        if (of > place) { expect(m.sx).toBeLessThan(1); expect(m.alpha).toBeLessThan(1); }
      }
      // Every coin of the stream flies over all, toward the counter.
      for (const c of ended.coins) expect(c.layer).toBe('over');
    }
    const middle = { x: coin.x + coin.width / TWICE, y: coin.y + coin.height / TWICE };
    const last = chestShowLook(shares('lock', STEPS - 1, { count: n, place: n - 1 }), places);
    for (const c of last.coins) expect(Math.hypot(c.x - middle.x, c.y - middle.y)).toBeLessThan(Math.hypot(WINDOW.width, WINDOW.height) * AT_REST);
    expect(chestShowLook(shares('lock', STEPS / TWICE, { count: n, place: 0 }), places).coins.length).toBeGreaterThan(0);
    // A page with no counter's coin has no stream.
    expect(chestShowLook(shares('lock', STEPS / TWICE, { count: n, place: 0 }), { ...places, coin: null }).coins).toEqual([]);
  });
});
