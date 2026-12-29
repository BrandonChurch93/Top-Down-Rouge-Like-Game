// THE WILD HUNT (game-plan/BALANCE-weapons.md l.1038 to l.1054, its row; l.1119 to l.1124, its rules: "Keeps from
// the Falcons: three falcons diving at the strongest, Shock. From the Longbow: arrows, pierce, Chill. A falcon
// dive marks its target for 4.0 s. Each volley shoots two arrows that home on marked foes (turning up to 360 deg
// a second), else on the nearest"; game-plan/GAME-PLAN-catalogue.md l.202, which names no picture;
// game-plan/SOUND.md l.350, W076: "two arrows hissing away on a curve, and a faint crackle of sparks riding with
// them").
// THE LEAD'S ORDER of Dec 9, 2026, 3:57 AM MT: "the look BUILT as your line on your own head ..., a failing test
// first for each rule the look must hold"; the rules he names: BALANCE-weapons.md l.1208 to l.1211 (held down
// inside a danger mark: "and all six fusions"), l.1212 (never the danger colour).
// What the painter lays for the rules' shapes of the look `the_wild_hunt` (src/sim/weapons/the_wild_hunt.ts):
// the flock's circles, the Falcons' own (`dive<k>@<born>`, `tell<k>@<born>`; no lightning, its `bolt` is 0), and
// `arrow<n>`, a capsule from where the arrow was to where it is on this tick, `flight`.
// A WORKING LOOK under the guard of the lead's fx20 (Dec 9, 2026, 1:51 PM MT), never a finished one.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { ROOT } from '../../../pipeline/art/pack.mjs';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { fusions, settingNumber } from '../../../src/data/index';
import { edgeAndShadow } from '../../../src/world/bodies/plan';
import { FALCON_CUT, FALCON_FRAME, FALCON_LOOK, FALCON_PART_SETTING, FALCON_RIM, FALCON_STRIKE } from '../../../src/world/effects/falcons';
import { HUNT, HUNT_ARROW, HUNT_LOOK, HUNT_SPARK } from '../../../src/world/effects/hunt';
import { PACK, WAITS_ON_A_LOOK, installEffects, weaponLines } from '../../../src/world/effects/index';
import { ARROW_PART_SETTING } from '../../../src/world/effects/starters';
import type { FrameBook } from '../../../src/world/effects/steel';
import { DIM_IN_MARK } from '../../../src/world/effects/weapons';
import { FLARE } from '../../../src/world/effects/flare';
import { expectPaintStays, lightOver, raised } from './flare-pairs';
import { dangerPalette } from '../../../src/world/marks/numbers';
import { solidCircle } from '../../../src/sim/contract/index';
import { fusionRow, run, still, weaponFixture } from '../../sim/weapons/helper';

// The time limit of this file's tests is a named number of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own).
const OWN_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: OWN_LIMIT_MS });

type Pic = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number; ax: number | undefined; ay: number | undefined; add: boolean };
type Part = { shape: string; x: number; y: number; sx: number; sy: number; rot: number; colour: number; alpha: number };
type Laid = { pics: Pic[]; parts: Part[]; order: string[] };
function sink(now: number, over: Partial<WorldSink> = {}): { laid: Laid; sink: WorldSink } {
  const laid: Laid = { pics: [], parts: [], order: [] };
  return {
    laid,
    sink: {
      now,
      add: (shape, x, y, sx, sy, rot, colour, alpha) => { laid.parts.push({ shape, x, y, sx, sy, rot, colour, alpha }); laid.order.push(shape); },
      picture: (frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add) => { laid.pics.push({ frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add: add === true }); laid.order.push(frame); },
      ...over,
    } as WorldSink,
  };
}
/** The pack of this tree alone, as the game reads it (public/assets/common/pack.json): no frame of the look read from assets-src. */
const COMMON = JSON.parse(readFileSync(join(ROOT, 'public/assets/common/pack.json'), 'utf8')) as { sheets: unknown[]; parts: Record<string, unknown>; frames: Record<string, { sheet: number; wL: number; hL: number; ax: number; ay: number }> };
const packed: FrameBook = (name) => { const f = COMMON.frames[name]; return f ? { wL: f.wL, hL: f.hL, ax: f.ax, ay: f.ay } : null; };
const without = (...gone: string[]): FrameBook => (name) => (gone.includes(name) ? null : packed(name));

const HZ = settingNumber('sim_step_hz');
/** The arrow as the rules loose it with no card: its radius and its step of one tick, both by the names of the data. */
const R = settingNumber(ARROW_PART_SETTING);
const STEP = settingNumber('f_wildhunt_arrow_speed_L_s') / HZ;
const FALCON_R = settingNumber(FALCON_PART_SETTING);
const FALCON_STEP = settingNumber('w_falcons_dive_speed_L_s') / HZ;
const HIT = Math.round(settingNumber('w_falcons_hit_s') * HZ);
const BORN = 400;
const KNIGHT = { x: 5, y: 6 };
const FOE = { x: 9, y: 8 };
const base = (over: Partial<WorldItem>): WorldItem => ({
  kind: 'shape', id: 7, x: FOE.x, y: FOE.y, x2: KNIGHT.x, y2: KNIGHT.y, size: FALCON_R, size2: 0, angle: 0, arc: 0, facing: 1,
  look: HUNT_LOOK, form: 'fusion', t: 1, value: 0, shape: 'circle', stateSince: BORN, until: BORN, state: 'live', ...over,
} as WorldItem);
/**
 * The arrow's capsule as the rules say it and the scene carries it, `ticks` ticks into its flight along `way`:
 * x, y where it was at the tick's start, x2, y2 where it is; from the tick it was loosed to this tick.
 */
const AT = { x: 7, y: 5 };
const arrow = (ticks: number, way = 0, over: Partial<WorldItem> = {}): WorldItem => base({
  shape: 'capsule', size: R, x: AT.x - Math.cos(way) * STEP, y: AT.y - Math.sin(way) * STEP, x2: AT.x, y2: AT.y,
  stateSince: BORN, until: BORN + ticks - 1, ...over,
});
/** The flock's dive in flight and at its strike, as tests/world/effects/falcons.test.ts makes them. */
const flight = (ticks: number, way = 0, over: Partial<WorldItem> = {}): WorldItem =>
  base({ x: 3 + Math.cos(way) * FALCON_STEP * ticks, y: 4 + Math.sin(way) * FALCON_STEP * ticks, size2: FALCON_STEP, angle: way, arc: FALCON_STEP * ticks, until: BORN + 18 + ticks, ...over });
const STRIKE_FROM = BORN + 40;
const strike = (over: Partial<WorldItem> = {}): WorldItem => base({ until: STRIKE_FROM + HIT - 1, ...over });

const lineOf = (look: string, b: FrameBook = packed) => {
  const l = weaponLines(b).find((x) => x.look === look);
  if (!l) throw new Error(`no line for ${look}`);
  return l;
};
const lay = (it: WorldItem, now: number, over: Partial<WorldSink> = {}, b: FrameBook = packed, look = HUNT_LOOK): Laid => { const s = sink(now, over); lineOf(look, b).painter(it, s.sink); return s.laid; };
const shot = (ticks: number, way = 0, over: Partial<WorldItem> = {}, s: Partial<WorldSink> = {}, b: FrameBook = packed): Laid => lay(arrow(ticks, way, over), BORN + ticks - 1, s, b);
const traces = (l: Laid): Part[] => l.parts.filter((p) => p.shape === 'fade');
const sparks = (l: Laid): Pic[] => l.pics.filter((p) => p.frame === HUNT_SPARK);
const shaft = (l: Laid): Pic => { const p = l.pics.filter((x) => x.frame === HUNT_ARROW); if (p.length !== 1) throw new Error(`${p.length} arrows laid`); return p[0]!; };
const near = (a: number, b: number, eps = 1e-9): boolean => Math.abs(a - b) <= eps;
const WAYS = [0, 0.6, 1.4, 2.2, Math.PI, -2.4, -1.5, -0.5];
const PALETTES = ['default', 'red_green', 'blue_yellow'];
/** Ticks of flight after which the trace is as long as it ever is. */
const LONG = Math.ceil((HUNT.traceR * R) / STEP) + 1;
const ARROW = packed(HUNT_ARROW)!;

it('splits a Hunt volley at a shot barrier and a map face while the diving bird marks the shielded body', () => {
  const row = fusionRow(HUNT_LOOK);
  const fx = weaponFixture(HUNT_LOOK, row.rank, row.form);
  const origin = fx.state.rider.pos;
  const blocked = still(fx, 4, 0);
  const clear = still(fx, 0, 3);
  clear.hp /= 2;
  blocked.hurtRadius = clear.hurtRadius = FALCON_R;
  const bounds = { x0: null, x1: null, y0: null, y1: origin.y + 4 };
  fx.state.field.bounds = bounds;
  const stop = origin.x + 2;
  fx.modules.field.raise!(fx.state, fx.ctx, {
    shape: solidCircle(stop, origin.y, FALCON_R), owner: 'enemies', stopsShots: true, until: fx.state.clock.tick + HZ,
  });
  let barrier = false, wall = false, marked = false, landed = false;
  for (let tick = 0; tick < HZ && !(barrier && wall && marked && landed); tick++) {
    run(fx, 1);
    const now = fx.state.clock.tick - 1;
    for (const s of fx.state.shapes ?? []) {
      if (s.phase !== 'live') continue;
      const g = s.shape;
      const common = { id: s.id, stateSince: s.from, until: s.until, what: s.what };
      if (g.kind === 'capsule') {
        const p = shaft(lay(base({ ...common, shape: g.kind, x: g.x0, y: g.y0, x2: g.x1, y2: g.y1, size: g.r, bounds }), now));
        const head = (1 - p.ax!) * p.sx;
        expect(p.y + Math.sin(p.rot) * head).toBeLessThanOrEqual(bounds.y1 + 1e-8);
        if (near(g.y1, bounds.y1)) wall = true;
        if (near(g.x1, stop - FALCON_R - g.r, 1e-6)) {
          expect(p.x + Math.cos(p.rot) * head).toBeLessThanOrEqual(stop - FALCON_R);
          barrier = true;
        }
      } else if (g.kind === 'circle' && !s.flight && near(g.x, blocked.pos.x)) {
        const l = lay(base({ ...common, x: g.x, y: g.y, x2: origin.x, y2: origin.y, size: g.r }), now);
        if (s.what === 'mark') {
          expect(l.parts.find(p => p.shape === 'sector')).toMatchObject(blocked.pos);
          marked = true;
        } else {
          expect(l.pics.find(p => p.frame === FALCON_FRAME)?.x).toBeCloseTo(blocked.pos.x);
          landed = true;
        }
      }
    }
  }
  expect({ barrier, wall, marked, landed }).toEqual({ barrier: true, wall: true, marked: true, landed: true });
  expect(fx.hits.some(h => h.enemyId === clear.id && h.pierces)).toBe(true);
  expect(fx.hits.some(h => h.enemyId === blocked.id && h.pierces)).toBe(false);
});

describe('The Wild Hunt in the weapons\' register', () => {
  it('has one line, named by the fusion\'s id of the data; the plan holds "all six fusions" down inside a danger mark (BALANCE-weapons.md l.1208), so the line says the word of a held look', () => {
    expect(Object.keys(fusions)).toContain(HUNT_LOOK);
    expect(weaponLines(packed).filter((l) => l.look === HUNT_LOOK).length).toBe(1);
    expect(DIM_IN_MARK).toContain(HUNT_LOOK);
    expect(lineOf(HUNT_LOOK).painter.dimInMark).toBe(true);
    expect(lineOf(HUNT_LOOK).forms).toBeUndefined();
  });

  it('IS IN THE GAME\'S REGISTER, not on the list of looks that wait (every picture of it stands in the common pack already): the register is handed the look\'s one painter for every form, for the common pack, and it lays what this file\'s clauses measure', () => {
    expect(WAITS_ON_A_LOOK).not.toContain(HUNT_LOOK);
    const got = new Map<string, { pack: string; painter: WorldPainter }>();
    installEffects({ paint: (pack, kind, look, form, painter) => { got.set(`${kind}|${look}|${form}`, { pack, painter }); }, frameInfo: packed, ANY: '*' });
    const every = got.get(`shape|${HUNT_LOOK}|*`);
    expect(every).toBeDefined();
    expect([...got.keys()].filter((k) => k.startsWith(`shape|${HUNT_LOOK}|`))).toEqual([`shape|${HUNT_LOOK}|*`]);
    expect(every!.pack).toBe(PACK);
    expect(every!.painter.dimInMark).toBe(true);
    for (const [what, it, now] of EVERY) {
      const a = sink(now); every!.painter(it, a.sink);
      expect(a.laid, what).toEqual(lay(it, now));
      expect(a.laid.order.length, what).toBeGreaterThan(0);
    }
  });

  it('EVERY PICTURE IT LAYS STANDS IN THE COMMON PACK OF THIS TREE (public/assets/common/pack.json), on a sheet the pack names, and the pack is on the game\'s list: the falcon and its edge, the Thunder Bell\'s crackle, the Longbow\'s arrow, and no other; no take', () => {
    const listed = (JSON.parse(readFileSync(join(ROOT, 'src/world/sheets/packs.json'), 'utf8')) as { packs: string[] }).packs;
    expect(listed).toContain(PACK);
    const seen = new Set<string>();
    for (const [what, it, now] of EVERY) {
      for (const p of lay(it, now).pics) {
        seen.add(p.frame);
        const f = COMMON.frames[p.frame];
        expect(f, `${what} ${p.frame}`).toBeDefined();
        expect(COMMON.sheets[f!.sheet], `${what} ${p.frame}`).toBeDefined();
      }
    }
    expect([...seen].sort()).toEqual([FALCON_FRAME, FALCON_RIM, FALCON_STRIKE, HUNT_ARROW].sort());
    expect(HUNT_SPARK).toBe(FALCON_STRIKE);
  });

  it('A TELL LAYS NOTHING: neither the dive\'s circle while the bird rises nor the tell at the foe is a shape on the floor before the blow (weapons.ts, notTell), and no shape the rules do not lay for the look lays a thing', () => {
    expect(lay(base({ state: 'tell', until: BORN + 17 }), BORN + 5).order).toEqual([]);
    expect(lay(base({ state: 'tell', x: FOE.x, y: FOE.y, until: BORN + 40 }), BORN + 30).order).toEqual([]);
    for (const shape of ['sector', 'ring', 'box']) expect(lay({ ...arrow(LONG), shape }, BORN + LONG - 1).order, shape).toEqual([]);
  });
});

describe('the Hunt\'s falcons (BALANCE-weapons.md l.1121: "Keeps from the Falcons: three falcons diving at the strongest")', () => {
  it('keeps the base bird aloft but plants the Hunt crackle on the full damage circle at contact', () => {
    const endAt = STRIKE_FROM + HIT - 1;
    const cases: [string, WorldItem, number][] = [
      ...WAYS.map((way): [string, WorldItem, number] => [`flight ${way}`, flight(9, way), BORN + 27]),
      ['the first tick of flight', flight(1, -2.4), BORN + 19],
      ['strike', strike(), STRIKE_FROM],
      ['let go', strike({ endAt, keptUntil: endAt + 6 }), endAt + 2],
    ];
    for (const [what, it, now] of cases) {
      const hunt = lay(it, now);
      expect(hunt.order.length, what).toBeGreaterThan(0);
      const parent = lay({ ...it, look: FALCON_LOOK, form: 'base' }, now, {}, packed, FALCON_LOOK);
      if (it.size2 === 0) {
        const flashes = hunt.pics.filter(p => p.frame === FALCON_STRIKE);
        expect(flashes.length).toBeGreaterThan(0);
        for (const flash of flashes) {
          expect([flash.x, flash.y]).toEqual([it.x, it.y]);
          expect(flash.sx).toBeCloseTo(2 * it.size);
          expect(flash.sy / flash.sx).toBeCloseTo(packed(FALCON_STRIKE)!.hL / packed(FALCON_STRIKE)!.wL);
        }
      }
      const bird = (l: Laid) => l.pics.filter(p => p.frame !== FALCON_STRIKE);
      expect(bird(hunt), what).toEqual(bird(parent));
      expect(hunt.order).toEqual(parent.order);
      expect(hunt.parts).toEqual(parent.parts);
      expect(hunt.pics.filter((p) => p.frame === FALCON_FRAME).length, what).toBe(1);
      expect(hunt.pics.some((p) => p.frame.startsWith('fx-eagle/dive') || p.frame.startsWith('fx-eaglebolt/')), what).toBe(false);
    }
  });
});

describe('the Hunt\'s arrow (l.1121, "From the Longbow: arrows"; SOUND.md l.350, "a faint crackle of sparks riding with them")', () => {
  it('IS THE LONGBOW\'S ARROW, wood and steel: one picture, paint and not light, untinted and whole, the root of its head on the rules\' place of this tick, pointing along its last move, as large as the rules\' radius says (Area grows it), laid as the look of the Longbow lays its own', () => {
    for (const way of WAYS) {
      const l = shot(LONG, way);
      const p = shaft(l);
      expect(near(p.x, AT.x) && near(p.y, AT.y), `${way}`).toBe(true);
      expect(near(Math.cos(p.rot), Math.cos(way)) && near(Math.sin(p.rot), Math.sin(way)), `${way}`).toBe(true);
      expect([p.tint, p.alpha, p.add]).toEqual([0xffffff, 1, false]);
      expect(near(p.sx, ARROW.wL) && near(p.sy, ARROW.hL)).toBe(true);
      const bow = lay({ ...arrow(LONG, way), look: 'longbow', form: 'base' }, BORN + LONG - 1, {}, packed, 'longbow');
      expect(bow.pics.length).toBe(1);
      expect(p).toEqual(bow.pics[0]);
    }
    const big = shaft(shot(LONG, 0.6, { size: R * 1.5 }));
    expect(near(big.sx, ARROW.wL * 1.5) && near(big.sy, ARROW.hL * 1.5)).toBe(true);
  });

  it('TRAILS THE STORM: under the arrow a trace in the falcon\'s own violet and pale, a wide faint halo, the line and its pale core, each falling to nothing behind it; its near end on the arrow\'s place, straight back along its last move on every way', () => {
    for (const way of WAYS) {
      const l = shot(LONG, way);
      const t = traces(l);
      expect(t.map((p) => p.colour), `${way}`).toEqual([FALCON_CUT.violet, FALCON_CUT.violet, FALCON_CUT.pale]);
      expect(l.order.slice(0, 3)).toEqual(['fade', 'fade', 'fade']);
      expect(l.order.indexOf(HUNT_ARROW)).toBe(3);
      const long = HUNT.traceR * R;
      for (const p of t) {
        expect(near(p.sx, long), `${way}`).toBe(true);
        // the shape's middle lies half its length behind the arrow, and it falls away from the arrow
        expect(near(p.x, AT.x - (Math.cos(way) * long) / 2) && near(p.y, AT.y - (Math.sin(way) * long) / 2), `${way}`).toBe(true);
        expect(near(Math.cos(p.rot), Math.cos(way + Math.PI)) && near(Math.sin(p.rot), Math.sin(way + Math.PI)), `${way}`).toBe(true);
      }
      expect(t[0]!.sy).toBeGreaterThan(t[1]!.sy);
      expect(t[1]!.sy).toBeGreaterThan(t[2]!.sy);
      expect(t[0]!.alpha).toBeLessThan(t[1]!.alpha);
      expect(near(t[1]!.sy, HUNT.traceWide * R) && near(t[1]!.alpha, HUNT.traceAlpha)).toBe(true);
    }
  });

  it('THE TRACE LIES ON NO GROUND THE ARROW HAS NOT FLOWN: never longer than the arrow\'s steps since it was loosed, growing tick by tick to its most and never longer than that; an arrow whose age is not told trails one step, and one that has not moved trails nothing', () => {
    let before = 0;
    for (let ticks = 1; ticks <= LONG + 3; ticks++) {
      const t = traces(shot(ticks, 0.6));
      expect(t.length, `${ticks}`).toBe(3);
      const long = t[1]!.sx;
      expect(long, `${ticks}`).toBeLessThanOrEqual(ticks * STEP + 1e-9);
      expect(long, `${ticks}`).toBeLessThanOrEqual(HUNT.traceR * R + 1e-9);
      expect(long, `${ticks}`).toBeGreaterThanOrEqual(before);
      before = long;
    }
    expect(near(before, HUNT.traceR * R)).toBe(true);
    expect(near(traces(shot(1, 0.6))[1]!.sx, STEP)).toBe(true);
    const untold = lay(arrow(LONG, 0.6, { stateSince: undefined, until: undefined }), BORN + LONG - 1);
    expect(near(traces(untold)[1]!.sx, STEP)).toBe(true);
    const still = lay(arrow(LONG, 0.6, { x: AT.x, y: AT.y, angle: 0.6 }), BORN + LONG - 1);
    expect(traces(still)).toEqual([]);
    expect(near(shaft(still).rot, 0.6)).toBe(true);
  });

  it('SPARKS RIDE WITH IT: over the arrow the storm\'s crackle, small, as paint and then as light added over it, each on the shaft behind the steel head (the pick\'s share of the shaft: the point stays an arrow\'s point) and never behind the tail of the arrow\'s own picture, never larger than its file; so many as the pick says', () => {
    const crackle = packed(HUNT_SPARK)!;
    const tail = ARROW.wL * ARROW.ax;
    for (const way of WAYS) {
      for (const ticks of [1, 2, LONG, LONG + 7]) {
        const l = shot(ticks, way);
        const s = sparks(l);
        expect(s.length, `${way} ${ticks}`).toBe(HUNT.sparks * 2);
        expect(l.order.indexOf(HUNT_SPARK)).toBeGreaterThan(l.order.indexOf(HUNT_ARROW));
        for (let i = 0; i < s.length; i += 2) {
          const paint = s[i]!, light = s[i + 1]!;
          expect([paint.add, light.add]).toEqual([false, true]);
          expect({ ...light, add: false, alpha: 0 }).toEqual({ ...paint, alpha: 0 });
          // with Flashing on the light at its share and the paint raised by what the light gave up (flare.ts, FLARE)
          expect(near(paint.alpha, raised(HUNT.sparkBody, HUNT.sparkGlow)) && near(light.alpha, HUNT.sparkGlow * FLARE.share)).toBe(true);
          // on the shaft: back along the way from the arrow's place, no farther than the tail, and not off its line
          const dx = paint.x - AT.x, dy = paint.y - AT.y;
          const back = -(dx * Math.cos(way) + dy * Math.sin(way)), off = -dx * Math.sin(way) + dy * Math.cos(way);
          expect(back, `${way} ${ticks}`).toBeGreaterThanOrEqual(HUNT.sparkFrom * tail - 1e-9);
          // ... and its paint, as wide as the pick says, does not reach past the head's root
          expect(back - (HUNT.sparkWide * R) / 2, `${way} ${ticks}`).toBeGreaterThanOrEqual(0);
          expect(back, `${way} ${ticks}`).toBeLessThanOrEqual(tail + 1e-9);
          expect(near(off, 0), `${way} ${ticks}`).toBe(true);
          expect(Math.abs(paint.sx)).toBeLessThanOrEqual(crackle.wL);
          expect(near(Math.abs(paint.sx), HUNT.sparkWide * R)).toBe(true);
          expect(near(Math.abs(paint.sy) / Math.abs(paint.sx), crackle.hL / crackle.wL, 1e-6)).toBe(true);
        }
      }
    }
    // a great arrow's spark is still no larger than its file
    for (const p of sparks(shot(LONG, 0, { size: R * 40 }))) expect(Math.abs(p.sx)).toBeLessThanOrEqual(crackle.wL + 1e-9);
  });

  it('THE CRACKLE MOVES BY THE TICK OF THE RULES, not by a clock: the sparks stand as they are for the pick\'s ticks and stand elsewhere on the next beat; two arrows of one volley do not crackle alike', () => {
    const beat = HUNT.sparkTicks;
    const at = (now: number, id = 7): Pic[] => sparks(lay(arrow(LONG, 0.6, { id, until: now }), now));
    const first = Math.ceil((BORN + LONG) / beat) * beat;
    for (let i = 1; i < beat; i++) expect(at(first + i)).toEqual(at(first));
    expect(at(first + beat)).not.toEqual(at(first));
    expect(at(first, 8)).not.toEqual(at(first, 7));
  });

  it('UNDER THE PLAYER\'S FLASHING reduced and off the light is NOT LAID and the paint stays as it was (GAME-PLAN-settings.md l.36; the lead, Dec 6, 2026): the arrow, its trace and the crackle\'s paint', () => {
    const on = shot(LONG, 0.6);
    expect(on.pics.filter((x) => x.add).length).toBe(HUNT.sparks);
    for (const flashing of ['reduced', 'off']) {
      const l = shot(LONG, 0.6, {}, { flashing });
      expect(l.pics.filter((x) => x.add).length, flashing).toBe(0);
      // the paint stays at its strength; with `on` the paint under the light is raised from it by what the light gave up (flare.ts, FLARE)
      expectPaintStays(on.pics, l.pics, flashing);
      expect(l.parts, flashing).toEqual(on.parts);
    }
  });

  it('IS WHERE THE RULES SAY AND NOWHERE AFTER: an arrow the rules let go is not laid, nor one without a radius, nor one whose picture the pack does not hold (no trace and no spark without its arrow); without the crackle\'s frame the arrow and its trace are laid and no spark', () => {
    expect(lay(arrow(LONG, 0.6, { endAt: BORN + LONG - 1, keptUntil: BORN + LONG + 5 }), BORN + LONG).order).toEqual([]);
    expect(shot(LONG, 0.6, { size: 0 }).order).toEqual([]);
    expect(shot(LONG, 0.6, {}, {}, without(HUNT_ARROW)).order).toEqual([]);
    const bare = shot(LONG, 0.6, {}, {}, without(HUNT_SPARK));
    expect(bare.order).toEqual(['fade', 'fade', 'fade', HUNT_ARROW]);
  });
});

/** One of every thing the look lays. */
const END_AT = STRIKE_FROM + HIT - 1;
const EVERY: [string, WorldItem, number][] = [
  ['flight', flight(9, 0.6), BORN + 27],
  ['the first tick of flight', flight(1, -2.4), BORN + 19],
  ['strike', strike(), STRIKE_FROM + 1],
  ['let go', strike({ endAt: END_AT, keptUntil: END_AT + 6 }), END_AT + 2],
  ['arrow', arrow(LONG, 0.6), BORN + LONG - 1],
  ['the arrow\'s first tick', arrow(1, -2.4), BORN],
  ['an arrow flying left', arrow(LONG + 4, Math.PI), BORN + LONG + 3],
];

describe('the rules every look of a weapon holds', () => {
  it('NEVER THE DANGER COLOUR (BALANCE-weapons.md l.1212): no part is laid in a colour of any of the three danger palettes, the shadow\'s is the plan\'s, the traces\' are the falcon\'s own violet and pale and no red, and no picture is tinted', () => {
    const danger = PALETTES.flatMap((name) => { const p = dangerPalette(name); return [p.rim, p.core, p.fill, p.bright]; });
    for (const [what, it, now] of EVERY) {
      const l = lay(it, now);
      expect(l.order.length, what).toBeGreaterThan(0);
      for (const p of l.parts) {
        expect(danger, what).not.toContain(p.colour);
        expect([edgeAndShadow().shadowRgb, FALCON_CUT.violet, FALCON_CUT.pale], what).toContain(p.colour);
      }
      for (const p of l.pics) expect(p.tint, what).toBe(0xffffff);
    }
  });

  it('answers to the player\'s Effect brightness (l.1209) in its light, its crackle and its traces; the bird, its shadow and the arrow are bodies and are not dimmed', () => {
    const bodies = [FALCON_FRAME, FALCON_RIM, HUNT_ARROW];
    for (const [what, it, now] of EVERY) {
      const whole = lay(it, now, { brightnessPct: 100 }), half = lay(it, now, { brightnessPct: 50 });
      expect(half.order, what).toEqual(whole.order);
      half.pics.forEach((p, i) => {
        const w = whole.pics[i]!;
        if (bodies.includes(p.frame)) expect(p.alpha, what).toBe(w.alpha);
        else if (lightOver(half.pics, i)) return;   // a paint under its light: held below, against the paint alone
        else expect(near(p.alpha, w.alpha / 2), `${what} ${p.frame}`).toBe(true);
      });
      // the paint under a light is raised by what the light gave up and held at 1 (flare.ts, FLARE): the paint alone (the light not laid) halves, and the paint under the half light is raised from that half
      const wholeAlone = lay(it, now, { brightnessPct: 100, flashing: 'reduced' }), halfAlone = lay(it, now, { brightnessPct: 50, flashing: 'reduced' });
      halfAlone.pics.forEach((p, i) => {
        if (bodies.includes(p.frame)) expect(p.alpha, what).toBe(wholeAlone.pics[i]!.alpha);
        else expect(near(p.alpha, wholeAlone.pics[i]!.alpha / 2), `${what} ${p.frame} alone`).toBe(true);
      });
      expectPaintStays(half.pics, halfAlone.pics, what);
      half.parts.forEach((p, i) => {
        const w = whole.parts[i]!;
        if (p.shape === 'fade') expect(near(p.alpha, w.alpha / 2), what).toBe(true);
        else expect(p.alpha, what).toBe(w.alpha);
      });
    }
  });

  it('reads the item and the sink and nothing else: the same item into the same picture lays the same, twice over; and nothing is laid at an opacity over the whole or under nothing', () => {
    for (const [what, it, now] of EVERY) {
      const a = lay(it, now), b = lay(it, now);
      expect(a.order.length, what).toBeGreaterThan(0);
      expect(a, what).toEqual(b);
      for (const p of [...a.pics, ...a.parts]) {
        expect(p.alpha, what).toBeGreaterThan(0);
        expect(p.alpha, what).toBeLessThanOrEqual(1);
      }
    }
  });
});
