// THE QUARRELMASTER'S CRANK GLINT IN THE GAME (the plan, game-plan/boss-cards/LA1-borderland-keep.md l.65, Crank Wind, Sees: "after every
// Fan Volley the crank handle spins by itself with a fast ratchet clatter and a glint on the gear, for `quarrel.crank_wind_s`"; l.66: "if
// the rider comes within 2.5 L while the crank spins, Fall Back cannot fire"; the mapper's row O1461).
// THE LEAD'S RULINGS of Dec 7, 2026:
//   6:53 AM MT: (b) the knuckle YES; "on the stronger form the glint lies on the wheel at its side"; (c) the rules' whole window YES;
//     (d) Reduced and Off: the steady glint alone YES (game-plan/GAME-PLAN-settings.md l.36); (e) the twinkle's pace read from the data's cap YES.
//   3:58 PM MT, on the strip of the film: "(1) C, your pick: the small four-pointed gleam reads as light on metal on both windows and stays as
//     a faint one under Flashing off ... (2) Built, the glint takes the place of the handles knuckle from the layers book and from no point
//     picked by eye on your page: ... knuckleOf(body, item, now, frames) in src/world/bodies/big/layered.ts ... Build C over 2a449e4b, red first".
// WHAT IT READS: the BODY's own item (kind enemy): its `spin` (src/contracts/world.ts, WorldItem.spin: "the rules' own count ... on every tick
// on which crankSpins(fight) is true"; absent where the crank does not spin), and the place the giants' painter's knuckleOf tells for it.
// RED before the build: no module of the glint (src/world/effects/crank.ts).
// No number of the game is typed: the window's length, the ticks of a second and the cap of flashes are read by name; the shares are the look's.
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { ROOT, buildPart, readPart, sharpest } from '../../../pipeline/art/pack.mjs';
import { settingNumber } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { STRONGER_PICTURE } from '../../../src/world/bodies/big/big';
import { LINES } from '../../../src/world/bodies/big/index';
import { knuckleOf, layersOf } from '../../../src/world/bodies/big/layered';
import type { LayeredBody } from '../../../src/world/bodies/big/layered';
import { QUARRELMASTER_PART, quarrelmasterBody } from '../../../src/world/bodies/big/quarrelmaster';
import { wholePart } from '../../../src/world/bodies/big/whole-part.mjs';
import type { FrameBook } from '../../../src/world/bodies/regular';
import { CRANK_GLINT, CRANK_GLINT_PIECE, crankGlint, crankWindTicks } from '../../../src/world/effects/crank';

// The time limit of this file's tests is a named number of its own (the lead's rule: a reader of the pack no less than this).
const OWN_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: OWN_LIMIT_MS });

type Pic = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number; ax: number | undefined; ay: number | undefined; add: boolean };
type Laid = { pics: Pic[]; shapes: number; discs: number };
type Word = { flashing?: string };
function sink(now: number, word: Word = {}): { laid: Laid; sink: WorldSink } {
  const laid: Laid = { pics: [], shapes: 0, discs: 0 };
  const s = {
    now, brightnessPct: 100, ...word,
    add: () => { laid.discs++; },
    picture: (frame: string, x: number, y: number, sx: number, sy: number, rot: number, tint: number, alpha: number, ax?: number, ay?: number, add?: boolean) => { laid.pics.push({ frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add: add === true }); },
    shapeOf: () => { laid.shapes++; },
  };
  return { laid, sink: s as unknown as WorldSink };
}

const P = QUARRELMASTER_PART;
const body = quarrelmasterBody() as LayeredBody;
const l = layersOf(P);
// The glint's piece as the pack's own script makes it of the steel part's part.json (pipeline/art/pack.mjs), not as this file thinks it is.
const STEEL = (() => {
  const read = readPart(join(ROOT, 'assets-src', CRANK_GLINT_PIECE.split('/')[0]!)) as { part: unknown; faults: string[] };
  if (read.faults.length) throw new Error(read.faults.join('; '));
  const out = new Map<string, { wL: number; hL: number; ax: number; ay: number }>();
  for (const f of (buildPart(read.part, sharpest().pxPerL) as { frames: { key: string; wL: number; hL: number; ax: number; ay: number }[] }).frames) out.set(f.key, { wL: f.wL, hL: f.hL, ax: f.ax, ay: f.ay });
  return out;
})();
// The body's frames: every name the part holds (its part.json and further.json), so that the giants' painter's knuckleOf finds what it asks for.
const NAMES = new Set((wholePart(P, ROOT) as { frames: { name: string }[] }).frames.map((f) => `${P}/${f.name}`));
const UNIT = { wL: 1, hL: 1, ax: 0.5, ay: 0.5 };
const book: FrameBook = (name) => STEEL.get(name) ?? (NAMES.has(name) ? UNIT : null);
const noBody: FrameBook = (name) => STEEL.get(name) ?? null;
const noPiece: FrameBook = (name) => (NAMES.has(name) ? UNIT : null);
const PIECE = STEEL.get(CRANK_GLINT_PIECE);

/** The window's whole length in ticks, the ticks of a second and the most flashes a second, each by its name in the data. */
const WHOLE = ticksOf(settingNumber('quarrel.crank_wind_s'));
const PER_S = ticksOf(1);
const MOST = settingNumber('chest_flashes_most_per_s');
const REDUCED = 'reduced', OFF = 'off', ON = 'on';

const AT = { x: 3, y: 4 };
const item = (over: Record<string, unknown> = {}): WorldItem => ({ kind: 'enemy', id: 9, x: AT.x, y: AT.y, x2: 0, y2: 0, size: body.radiusL, size2: 0, angle: 0, arc: 0, facing: 1, look: body.id, form: 'boss', t: 0, value: 1, flags: 0, speed: 0, ...over } as WorldItem);
/** The Fan Volley's recovery, `left` ticks of the spin still to run: the body's item as the scene says it. */
const spinning = (left: number, over: Record<string, unknown> = {}): WorldItem => item({ state: 'recovery', stateSince: 0, until: WHOLE, spin: left, ...over });
const painter = (b: FrameBook = book): WorldPainter => crankGlint(b, body);
/** What the glint lays for an item on the tick `now`. */
const laidFor = (it: WorldItem, now: number, word: Word = {}, b: FrameBook = book): Laid => {
  const s = sink(now, word);
  painter(b)(it, s.sink);
  return s.laid;
};
/** The window, tick by tick: what is laid on each of its ticks, the first tick first (`now` runs with it). */
const windowOf = (word: Word = {}, over: Record<string, unknown> = {}, from = 500): { left: number; now: number; it: WorldItem; laid: Laid }[] =>
  Array.from({ length: WHOLE }, (_, k) => { const left = WHOLE - k, now = from + k, it = spinning(left, over); return { left, now, it, laid: laidFor(it, now, word) }; });
const steep = (l.handOverRad + Math.PI / 2) / 2;

describe('the Quarrelmaster\'s crank glint: what it reads', () => {
  it('the data names a window, a tick rate and a cap of flashes, and the pack holds the piece', () => {
    expect(WHOLE).toBeGreaterThan(1);
    expect(PER_S).toBeGreaterThan(1);
    expect(MOST).toBeGreaterThan(0);
    expect(PIECE, `the steel part holds no ${CRANK_GLINT_PIECE}`).toBeDefined();
    expect(crankWindTicks()).toBe(WHOLE);
  });

  it('lays nothing where the body\'s item says no spin', () => {
    for (const over of [{}, { spin: 0 }, { spin: -1 }, { spin: undefined }, { spin: Number.NaN }]) {
      for (const word of [{}, { flashing: ON }, { flashing: REDUCED }, { flashing: OFF }]) {
        const laid = laidFor(item({ state: 'recovery', stateSince: 0, until: WHOLE, ...over }), 40, word);
        expect([laid.pics.length, laid.discs, laid.shapes], JSON.stringify(over)).toEqual([0, 0, 0]);
      }
    }
  });

  it('lays nothing where no knuckle is told (no weapon laid, the body not drawn) and where the pack holds no piece', () => {
    // a whole key holds the weapon itself: the giants' painter tells no knuckle there, and no glint hangs in the air
    for (const whole of [spinning(WHOLE, { deadAt: 190 }), spinning(WHOLE, { state: 'opening' })]) {
      expect(knuckleOf(body, whole, 200, book)).toBeUndefined();
      for (const word of [{ flashing: ON }, { flashing: OFF }]) expect(laidFor(whole, 200, word).pics).toEqual([]);
    }
    expect(knuckleOf(body, spinning(WHOLE), 7, noBody)).toBeUndefined();
    expect(laidFor(spinning(WHOLE), 7, {}, noBody).pics).toEqual([]);
    expect(knuckleOf(body, spinning(WHOLE), 7, noPiece)).toBeDefined();
    expect(laidFor(spinning(WHOLE), 7, {}, noPiece).pics).toEqual([]);
  });
});

describe('the Quarrelmaster\'s crank glint: the form C under Flashing on', () => {
  it('a steady small glint lies on the knuckle the layers\' book tells, on every tick of the rules\' whole window, as light, in the look\'s tint', () => {
    for (const word of [{}, { flashing: ON }]) {
      for (const row of windowOf(word)) {
        const k = knuckleOf(body, row.it, row.now, book);
        expect(k, `tick ${row.now}: no knuckle told`).toBeDefined();
        const first = row.laid.pics[0];
        expect(first, `${row.left} ticks left: nothing laid`).toBeDefined();
        expect([row.laid.discs, row.laid.shapes]).toEqual([0, 0]);
        expect(first!.frame).toBe(CRANK_GLINT_PIECE);
        expect(first!.x).toBeCloseTo(k![0], 9);
        expect(first!.y).toBeCloseTo(k![1], 9);
        expect(first!.rot).toBe(0);
        expect(first!.tint).toBe(CRANK_GLINT.tint);
        expect(first!.add).toBe(true);
        expect(first!.alpha).toBeGreaterThan(0);
        // the steady glint is the smaller of the two: a share of the piece below the whole of it
        expect(first!.sx).toBeCloseTo(PIECE!.wL * CRANK_GLINT.steady, 9);
        expect(first!.sy).toBeCloseTo(PIECE!.hL * CRANK_GLINT.steady, 9);
        expect(CRANK_GLINT.steady).toBeLessThan(1);
      }
    }
  });

  it('twinkles over it: born on the window\'s first tick, each dead before the next is born, and never more of them a second than the data\'s cap of flashes', () => {
    const rows = windowOf({ flashing: ON });
    const twinkle = (r: { laid: Laid }): Pic | undefined => r.laid.pics[1];
    for (const r of rows) expect(r.laid.pics.length, `${r.left} ticks left`).toBeLessThanOrEqual(2);
    expect(twinkle(rows[0]!), 'no twinkle on the window\'s first tick').toBeDefined();
    const births: number[] = [];
    rows.forEach((r, k) => { if (twinkle(r) && (k === 0 || !twinkle(rows[k - 1]!))) births.push(k); });
    // every twinkle is told from the next by ticks of the steady glint alone, so the births are counted whole
    let twinkling = 0;
    for (const r of rows) if (twinkle(r)) twinkling++;
    expect(twinkling).toBeLessThan(rows.length);
    expect(births.length).toBeGreaterThan(0);
    for (let k = 1; k < births.length; k++) expect((births[k]! - births[k - 1]!) / PER_S, `the twinkles of ticks ${births[k - 1]} and ${births[k]}`).toBeGreaterThanOrEqual(1 / MOST);
    expect(births.length).toBeLessThanOrEqual(Math.ceil((WHOLE / PER_S) * MOST));
    for (const r of rows) {
      const t = twinkle(r), k = knuckleOf(body, r.it, r.now, book)!;
      if (!t) continue;
      expect(t.frame).toBe(CRANK_GLINT_PIECE);
      expect(t.x).toBeCloseTo(k[0], 9);
      expect(t.y).toBeCloseTo(k[1], 9);
      expect(t.tint).toBe(CRANK_GLINT.tint);
      expect(t.add).toBe(true);
      expect(t.alpha).toBeGreaterThan(0);
      expect(t.alpha).toBeLessThanOrEqual(1);
    }
    // a twinkle swells and dies: it is larger somewhere in its life than on its first tick, and it is at its faintest on its last
    const firstLife = rows.slice(births[0]!, births[1] ?? rows.length).map(twinkle).filter((p): p is Pic => !!p);
    expect(firstLife.length).toBeGreaterThan(2);
    expect(Math.max(...firstLife.map((p) => p.sx))).toBeGreaterThan(firstLife[0]!.sx);
    expect(firstLife[firstLife.length - 1]!.alpha).toBe(Math.min(...firstLife.map((p) => p.alpha)));
  });

  it('holds whole and dies inside the window: steady until its last share, thinner on each tick of that share, something left on the last tick', () => {
    const steady = windowOf({ flashing: ON }).map((r) => r.laid.pics[0]!.alpha);
    expect(steady[0]).toBe(CRANK_GLINT.steadyAlpha);
    const whole = steady.filter((a) => a === steady[0]).length;
    // whole on a run from the first tick, then falling and never rising again
    for (let k = 0; k < whole; k++) expect(steady[k]).toBe(steady[0]);
    for (let k = Math.max(1, whole); k < steady.length; k++) expect(steady[k]!, `tick ${k} of the window`).toBeLessThan(steady[k - 1]!);
    expect(whole).toBeLessThan(steady.length);
    expect(whole / WHOLE).toBeGreaterThanOrEqual(1 - CRANK_GLINT.steadyFade - 1 / WHOLE);
    expect(steady[steady.length - 1]).toBeGreaterThan(0);
  });
});

describe('the Quarrelmaster\'s crank glint: the settings', () => {
  it('Flashing reduced and off: the steady glint alone, as paint with no light laid, never brighter than on the tick before, the same under both words', () => {
    const reduced = windowOf({ flashing: REDUCED }), off = windowOf({ flashing: OFF }), on = windowOf({ flashing: ON });
    expect(reduced.map((r) => r.laid)).toEqual(off.map((r) => r.laid));
    reduced.forEach((r, k) => {
      expect(r.laid.pics.length, `${r.left} ticks left`).toBe(1);
      expect([r.laid.discs, r.laid.shapes]).toEqual([0, 0]);
      const p = r.laid.pics[0]!, lit = on[k]!.laid.pics[0]!;
      expect(p.frame).toBe(CRANK_GLINT_PIECE);
      expect(p.add).toBe(false);
      expect(p.rot).toBe(0);
      expect([p.x, p.y, p.sx, p.sy, p.tint]).toEqual([lit.x, lit.y, lit.sx, lit.sy, lit.tint]);
      expect(p.alpha).toBeGreaterThan(0);
      expect(p.alpha).toBeLessThanOrEqual(CRANK_GLINT.calmAlpha);
      expect(p.alpha).toBeLessThanOrEqual(lit.alpha);
      if (k > 0) expect(p.alpha).toBeLessThanOrEqual(reduced[k - 1]!.laid.pics[0]!.alpha);
    });
  });
});

describe('the Quarrelmaster\'s crank glint: the place and the size', () => {
  it('rides the knuckle wherever the giants\' painter lays the weapon: mirrored with his facing, on the stronger form\'s own layer, on the layer of a steep aim down, at rest after the recovery', () => {
    const seen = new Set<string>();
    for (const strong of [false, true]) {
      for (const facing of [1, -1]) {
        for (const down of [false, true]) {
          for (const state of ['recovery', undefined]) {
            for (const now of [0, 7, 23]) {
              const aim = down ? (facing > 0 ? steep : Math.PI - steep) : (facing > 0 ? 0 : Math.PI);
              const it = item({ facing, angle: aim, spin: WHOLE, ...(state ? { state, stateSince: 0, until: WHOLE } : {}), ...(strong ? { picture: STRONGER_PICTURE } : {}) });
              const k = knuckleOf(body, it, now, book);
              const said = `${strong ? 'stronger' : 'plain'}, facing ${facing}, ${down ? 'steep down' : 'level'}, ${state}, tick ${now}`;
              expect(k, `${said}: no knuckle told`).toBeDefined();
              const laid = laidFor(it, now, { flashing: ON });
              expect(laid.pics.length, said).toBeGreaterThan(0);
              for (const p of laid.pics) { expect(p.x).toBeCloseTo(k![0], 9); expect(p.y).toBeCloseTo(k![1], 9); }
              seen.add(`${strong}|${facing}|${down}|${(k![0] - AT.x).toFixed(6)},${(k![1] - AT.y).toFixed(6)}`);
            }
          }
        }
      }
    }
    // the cases are not one place said eight times: the two forms, the two facings and the two layers each move it
    const places = new Set([...seen].map((s) => s.split('|')[3]));
    expect(places.size).toBeGreaterThanOrEqual(8);
  });

  it('is never drawn larger than the pack holds the piece, whatever his size, and smaller with a smaller body', () => {
    expect(PIECE).toBeDefined();
    for (const share of [0.5, 1, 1.5, 3]) {
      for (const word of [{ flashing: ON }, { flashing: OFF }]) {
        for (const r of windowOf(word, { size: body.radiusL * share })) {
          for (const p of r.laid.pics) {
            expect(Math.abs(p.sx), `at ${share} of his radius`).toBeLessThanOrEqual(PIECE!.wL);
            expect(Math.abs(p.sy)).toBeLessThanOrEqual(PIECE!.hL);
          }
        }
      }
    }
    const small = windowOf({ flashing: OFF }, { size: body.radiusL / 2 })[0]!.laid.pics[0]!, own = windowOf({ flashing: OFF })[0]!.laid.pics[0]!, great = windowOf({ flashing: OFF }, { size: body.radiusL * 3 })[0]!.laid.pics[0]!;
    expect(small.sx).toBeLessThan(own.sx);
    expect(great.sx).toBe(own.sx);
  });

  it('reads the item and the sink alone: the same item on the same tick lays the same, and nothing is kept from one call to the next', () => {
    const one = painter();
    const a = sink(31, { flashing: ON }), b = sink(31, { flashing: ON }), c = sink(31, { flashing: ON });
    one(spinning(WHOLE - 3), a.sink);
    one(spinning(1), c.sink);
    one(spinning(WHOLE - 3), b.sink);
    expect(b.laid).toEqual(a.laid);
    expect(painter()(spinning(WHOLE - 3), sink(31, { flashing: ON }).sink)).toBeUndefined();
  });
});

describe('the Quarrelmaster\'s crank glint: in the game', () => {
  // WIRED (the lead's ruling of Dec 7, 2026, 4:57 PM MT, way B; this comment is the giants' painter's, lent to him): the register holds one painter
  // for a kind, a look and a form (src/world/index.ts, register: "A second naming replaces the first"), and the Quarrelmaster's is the giants'
  // painter's line (src/world/bodies/big/index.ts, LINES), not touched. His body names the glint as its `over` (src/world/bodies/big/quarrelmaster.ts)
  // and the layered painter that line makes lays it after the body's own pictures. An expected failure until that sha; a plain clause since.
  it('the game\'s own line of the Quarrelmaster lays the glint on a tick his crank spins', () => {
    const line = LINES.find((x) => x.look === body.id);
    expect(line, 'no line of the Quarrelmaster').toBeDefined();
    const s = sink(12, { flashing: ON });
    line!.painter(book)(spinning(WHOLE), s.sink);
    expect(s.laid.pics.some((p) => p.frame === CRANK_GLINT_PIECE)).toBe(true);
  });
});
