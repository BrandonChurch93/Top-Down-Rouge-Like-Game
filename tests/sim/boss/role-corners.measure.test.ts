/**
 * A MEASURE, NO CURE (the mapper's row O790, BUILD-36's lanes, its two things NOT DONE of Dec 3, 2026:
 * "W4's told sides reach beyond the ring's walls along the march and into no aisle; they stay until the box
 * or a form the manager names" and "The STAND-IN's four corners: a place in a corner of a card's rectangle is
 * neither told nor hurt. UNKNOWN how it looks beside the box the paint draws"; the lead's YES of Dec 6, 2026,
 * 1:12 PM MT: "a measure first on the code of today, no cure before the numbers are with me").
 *
 * IT RUNS ONLY WHEN ASKED: `LANE_CORNERS=1 npx vitest run tests/sim/boss/role-corners.measure.test.ts`.
 * Without the word it is skipped whole: it holds no rule of the plan. What it prints is the measure (lines
 * that open `MEASURE-CORNERS`); what it holds is only that each ride laid, told and struck its card.
 *
 * WHAT IS RIDDEN: a role alone in its locked ring on the roles' fixture (role-helpers.ts, roleFixture), as
 * tests/sim/boss/lane-ends.test.ts rides it, for the same count of ticks.
 *
 * WHAT IS READ, of the five cards whose mark carries the card's rectangle as a box (S1, S4, the drum of land
 * 4, R3, Bo2): on every tick a hazard of the card is told, how far the four corners of its mark's box lie
 * from what is told; on every tick it hurts, the radius of what hurts and how far the four corners of the
 * rectangle that holds it lie from it (the corners of the leading band). Beside them two numbers of the data,
 * read and not typed: the rider's hurt radius (a rider whose middle stands that near what hurts is hit) and
 * the paint's outset (the marks' painter lays the rectangle grown by it: src/world/marks/numbers.ts).
 *
 * SINCE THE KEEPER'S ROW O783 (Dec 10, 2026) what is told and what hurts of those five cards is the card's
 * rectangle itself, the contract's box (role.ts, bandOn; held by tests/sim/boss/role-band-box.test.ts): the
 * measure reads a box as it reads a capsule (its half width for the radius, its own four corners for the
 * band's rectangle) and says nought for the corners. W4's told sides are capsules still and are measured as
 * before.
 *
 * SINCE THE KEEPER'S ROW O2045 (Dec 11, 2026) W4's marching row is the contract's box too (warlord.ts, rowOf:
 * its length across the march from the aisle's edge to the wall, its half width half the row's depth; a side
 * with no floor is a point without size, a capsule still). Until Dec 12, 2026 this measure read capsules
 * alone on a tick the row hurts and so counted none: its red on `live.ticks` with the word was the
 * measure's, no row that did not hurt (the floor reader's two rides of Dec 12, 2026, 3:44 and 3:47 PM MT).
 * It reads the row's box as it reads the lanes' (its half width for the radius, its own four corners, and
 * those of the box grown by the paint's outset).
 *
 * OF W4, MUSTER LINE: its two told sides against the ring's wall (how far each reaches beyond it, in any way
 * and along the march; how far the rectangle the paint lays about a capsule does), a grid of places laid
 * over the ring's floor and beyond it on the first tell (is every place of the floor beside the aisle told,
 * is any place of the aisle; how much of what is told lies on the floor and how much beyond the wall), and
 * the marching row (whether any tick hurts with the told sides' own shape; how far the corners of the
 * rectangle that holds the row lie beyond the round wall; whether anything of the card is still told while
 * the row marches). And what the scene lists of a told side on that first tell (src/scenes/level/model.ts,
 * SceneModel.list): the item's kind, its two ends and its size, so that it is seen whether the picture's
 * item is cut at the ring's wall or handed to the painter as wide as the rules' shape.
 */
import { describe, expect, it, vi } from 'vitest';
// THE TIME LIMIT of every test of this file, in milliseconds: a named number of the file's own (the lead's
// rule 1 of Dec 4, 2026, 1:22 AM MT: no test file stands on vitest's own 5,000). Its ground: a ride of a
// fixture is under a second alone, the grid of W4 a second or two; a whole run on two cores has made a file
// many times slower. No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });
import { wholeOf } from '../../../src/sim/contract/index';
import type { Hazard, Vec } from '../../../src/sim/contract/index';
import { bombardier } from '../../../src/sim/boss/bombardier';
import type { BombardierKit } from '../../../src/sim/boss/bombardier';
import { runner } from '../../../src/sim/boss/runner';
import type { RunnerKit } from '../../../src/sim/boss/runner';
import { skylord } from '../../../src/sim/boss/skylord';
import type { SkylordKit } from '../../../src/sim/boss/skylord';
import { warlord, warlordOwn } from '../../../src/sim/boss/warlord';
import type { WarlordKit } from '../../../src/sim/boss/warlord';
import { unitOf } from '../../../src/sim/boss/role';
// The scene's own list of a picture, read and not changed (as tests/scenes/level/stampede.test.ts reads it).
import { SceneModel } from '../../../src/scenes/level/model';
import { awayFrom, inside, rideTo, roleFixture, tick } from './role-helpers';
import type { RoleFixture } from './role-helpers';

const ASKED = process.env['LANE_CORNERS'] === '1';

/** As many ticks as tests/sim/boss/lane-ends.test.ts rides: a limit of the test, no number of the game. */
const RIDE_TICKS = 9000;
/** The rider's place for the Runner's card, as lane-ends.test.ts keeps it: a condition of the test. */
const CLOSE = 2.5;
/** The land whose block rolls (LA4-scorched-wastes.md l.123). */
const DRUM_LAND = 4;
/** The step of W4's grid of places, in L: the fineness of the measure, no number of the game. */
const GRID_L = 0.05;

type Capsule = { x0: number; y0: number; x1: number; y1: number; r: number };

/** How far a place lies from a capsule's edge: 0 or less inside it. */
function awayOf(c: Capsule, p: Vec): number {
  const dx = c.x1 - c.x0;
  const dy = c.y1 - c.y0;
  const len2 = dx * dx + dy * dy;
  const t = len2 > 0 ? Math.min(1, Math.max(0, ((p.x - c.x0) * dx + (p.y - c.y0) * dy) / len2)) : 0;
  return Math.hypot(p.x - (c.x0 + dx * t), p.y - (c.y0 + dy * t)) - c.r;
}

/** The four corners of the rectangle that holds a capsule: its two ends drawn out by its radius, as wide as it. */
function holdingCorners(c: Capsule, grown = 0): Vec[] {
  const len = Math.hypot(c.x1 - c.x0, c.y1 - c.y0);
  // A capsule with no length is a disc: its square stands along the axes (no way of its own).
  const ux = len > 0 ? (c.x1 - c.x0) / len : 1;
  const uy = len > 0 ? (c.y1 - c.y0) / len : 0;
  const out: Vec[] = [];
  const reach = c.r + grown;
  for (const a of [-1, 1]) {
    const ex = a < 0 ? c.x0 : c.x1;
    const ey = a < 0 ? c.y0 : c.y1;
    for (const b of [-1, 1]) out.push({ x: ex + a * ux * reach - b * uy * reach, y: ey + a * uy * reach + b * ux * reach });
  }
  return out;
}

/**
 * The four corners of a box of the contract (its middle, its half vector along its length, its half width),
 * or of that box grown on every side by a measure.
 */
function boxCorners(b: { x: number; y: number; hx: number; hy: number; w: number }, grown = 0): Vec[] {
  const half = Math.hypot(b.hx, b.hy);
  const ux = half > 0 ? b.hx / half : 0;
  const uy = half > 0 ? b.hy / half : 0;
  const out: Vec[] = [];
  for (const a of [1, -1]) for (const s of [1, -1]) out.push({ x: b.x + a * (b.hx + ux * grown) - s * uy * (b.w + grown), y: b.y + a * (b.hy + uy * grown) + s * ux * (b.w + grown) });
  return out;
}

interface Corners {
  hazards: number; toldTicks: number; liveTicks: number;
  toldR: [number, number]; toldCorner: [number, number];
  liveR: [number, number]; liveCorner: [number, number];
}

const span = (): [number, number] => [Infinity, -Infinity];
const widen = (s: [number, number], v: number): void => {
  s[0] = Math.min(s[0], v);
  s[1] = Math.max(s[1], v);
};
const said = (s: [number, number]): string => (s[0] === Infinity ? 'none' : Math.abs(s[1] - s[0]) < 0.0005 ? s[1].toFixed(3) : `${s[0].toFixed(3)} to ${s[1].toFixed(3)}`);

/**
 * A role's ride: of every hazard of the card that carries a box in its mark, the corners against what is
 * told and what hurts.
 */
function ride(f: RoleFixture, attack: string, chase = 0): Corners {
  const seen = new Set<number>();
  const c: Corners = { hazards: 0, toldTicks: 0, liveTicks: 0, toldR: span(), toldCorner: span(), liveR: span(), liveCorner: span() };
  for (let t = 0; t < RIDE_TICKS; t++) {
    if (chase > 0) {
      const ring = f.fight.ring!;
      const dx = ring.x - f.body.pos.x;
      const dy = ring.y - f.body.pos.y;
      const d = Math.hypot(dx, dy) || 1;
      rideTo(f, { x: f.body.pos.x + (dx / d) * chase, y: f.body.pos.y + (dy / d) * chase });
    }
    tick(f);
    for (const h of f.state.hazards) {
      if (h.owner !== 'boss' || h.attack !== attack || h.phase === 'spent') continue;
      const shape = wholeOf(h.shape);
      const mark = h.mark?.shape;
      if ((shape.kind !== 'capsule' && shape.kind !== 'box') || !mark || mark.kind !== 'box') continue;
      // A box's half width stands where a capsule's radius does; how far a place lies from either is the
      // helpers' own reader (role-helpers.ts, awayFrom: 0 or less inside it).
      const half = shape.kind === 'box' ? shape.w : shape.r;
      const away = (p: Vec): number => (shape.kind === 'box' ? Math.max(0, awayFrom(shape, p)) : awayOf(shape, p));
      if (!seen.has(h.id)) {
        seen.add(h.id);
        c.hazards += 1;
      }
      if (h.phase === 'live') {
        c.liveTicks += 1;
        widen(c.liveR, half);
        // The leading band's own rectangle: the box itself, or the one that holds a capsule that hurts.
        for (const p of shape.kind === 'box' ? boxCorners(shape) : holdingCorners(shape)) widen(c.liveCorner, away(p));
      } else {
        c.toldTicks += 1;
        widen(c.toldR, half);
        for (const p of boxCorners(mark)) widen(c.toldCorner, away(p));
      }
    }
  }
  return c;
}

function line(card: string, wideL: number, f: RoleFixture, c: Corners): string {
  const hurt = f.data.number('rider_hurt_radius_L');
  const outset = f.data.number('mark_paint_outset_L');
  const worst = Math.max(c.toldCorner[1], c.liveCorner[1]);
  return `MEASURE-CORNERS ${card}: wide ${wideL} L; ${c.hazards} hazards, ${c.toldTicks} ticks told, ${c.liveTicks} ticks live; `
    + `TOLD radius ${said(c.toldR)} L, the corners of the mark's box ${said(c.toldCorner)} L from what is told; `
    + `LIVE radius ${said(c.liveR)} L, the corners of the band's rectangle ${said(c.liveCorner)} L from what hurts; `
    + `the rider's hurt radius ${hurt} L: a rider whose middle stands on the farthest corner ${c.liveCorner[1] <= hurt ? 'IS hit' : `is NOT hit, by ${(c.liveCorner[1] - hurt).toFixed(3)} L`}; `
    + `the paint's outset ${outset} L: the paint's round corner lies ${(worst + outset).toFixed(3)} L from the shape, its long sides ${outset} L`;
}

function held(c: Corners): void {
  expect(c.hazards).toBeGreaterThan(0);
  expect(c.toldTicks).toBeGreaterThan(0);
  expect(c.liveTicks).toBeGreaterThan(0);
}

describe.skipIf(!ASKED)('O790, a measure: the corners of a card\'s rectangle beside the STAND-IN, and W4\'s told sides beside the ring\'s wall', () => {
  it('S1 Swoop', () => {
    const f = roleFixture<SkylordKit>(skylord, 'Skylord');
    const c = ride(f, f.kit.swoop.name);
    console.log(line('S1 Swoop', f.kit.swoop.wideL, f, c));
    held(c);
  });

  it('S4 Cross Swoop', () => {
    const f = roleFixture<SkylordKit>(skylord, 'Skylord', true);
    const c = ride(f, f.kit.cross.name);
    console.log(line('S4 Cross Swoop', f.kit.cross.wideL, f, c));
    held(c);
  });

  it('S2 Block Drop, the drum of land 4', () => {
    const f = roleFixture<SkylordKit>(skylord, 'Skylord', false, DRUM_LAND);
    expect(f.kit.drop.roll).not.toBeNull();
    const c = ride(f, f.kit.drop.name);
    console.log(line('S2 the drum', f.kit.drop.roll!.wideL, f, c));
    held(c);
  });

  it('R3 Wheel and Gore', () => {
    const f = roleFixture<RunnerKit>(runner, 'Runner');
    const c = ride(f, f.kit.gore.name, CLOSE);
    console.log(line('R3 Wheel and Gore', f.kit.gore.wideL, f, c));
    held(c);
  });

  it('Bo2 Fuse Roll', () => {
    const f = roleFixture<BombardierKit>(bombardier, 'Bombardier');
    const c = ride(f, f.kit.roll.name);
    console.log(line('Bo2 Fuse Roll', f.kit.roll.wideL, f, c));
    held(c);
  });

  it('W4 Muster Line: the told sides and the marching row beside the ring\'s wall', () => {
    const f = roleFixture<WarlordKit>(warlord, 'Warlord', true);
    const ring = f.fight.ring!;
    const outset = f.data.number('mark_paint_outset_L');
    const m = f.kit.muster;
    const away = (p: Vec): number => Math.hypot(p.x - ring.x, p.y - ring.y);
    const told = { musters: 0, ticks: 0, r: span(), beyond: span(), along: span(), paint: span(), paintAlong: span() };
    const live = { ticks: 0, r: span(), asTold: 0, corner: span(), paintCorner: span(), toldBeside: 0 };
    let grid: string | null = null;
    let listed = 'no tick with both sides told';
    let listedLive: string | null = null;
    /**
     * The scene's items of some hazards in the picture of this tick, as its own list says them: a lane's
     * item is the capsule that lies in its box (`size` its half width, `size2` the box's half length), so
     * the box's two ends along the march are read from the two and said from the ring's middle.
     */
    const itemsSaid = (of: Hazard[]): string => {
      const u = unitOf(warlordOwn(f.fight).aim);
      const model = new SceneModel();
      model.tick(f.state, []);
      // (A mark listed once more as its edges, kinds.ts, DrawItem.edges, is no second hazard: not counted; the
      // scene builder's list, the lead's word of Dec 7, 2026, 11:53 AM MT.)
      const items = model.list(f.state, 0).filter((it) => of.some((h) => h.id === it.id) && (it.kind === 'hazard' || it.kind === 'shot' || it.kind === 'warning') && it.edges !== true);
      return `${items.length} items of ${of.length} hazards: ` + items.map((it) => {
        const far = Math.max(away({ x: it.x, y: it.y }), away({ x: it.x2, y: it.y2 })) + it.size - ring.r;
        const mid = ((it.x + it.x2) / 2 - ring.x) * u.x + ((it.y + it.y2) / 2 - ring.y) * u.y;
        const half = it.size2 > 0 ? it.size2 : Math.hypot(it.x2 - it.x, it.y2 - it.y) / 2 + it.size;
        return `${it.kind} size ${it.size.toFixed(3)} L, ${Math.hypot(it.x2 - it.x, it.y2 - it.y).toFixed(3)} L from end to end, size2 ${it.size2.toFixed(3)}, `
          + `along the march from ${(mid - half).toFixed(3)} to ${(mid + half).toFixed(3)} L of the ring's middle, `
          + `reaching ${far.toFixed(3)} L beyond the wall, mark ${it.mark ?? 'none'}, cut ${it.cut === undefined ? 'none' : 'given'}, paintCut ${it.paintCut === undefined ? 'none' : 'given'}`;
      }).join('; ');
    };
    const first = new Set<number>();
    for (let t = 0; t < RIDE_TICKS; t++) {
      tick(f);
      const own = warlordOwn(f.fight);
      const u = unitOf(own.aim);
      const of: Hazard[] = f.state.hazards.filter((h) => h.owner === 'boss' && h.attack === m.name && h.phase !== 'spent');
      const tells = of.filter((h) => h.phase === 'tell');
      const lives = of.filter((h) => h.phase === 'live');
      // While any of the card's hazards hurts: is any of them still told (the floor ahead of the row)?
      if (lives.length > 0) live.toldBeside += tells.length;
      for (const h of tells) {
        const s = wholeOf(h.shape);
        if (s.kind !== 'capsule') continue;
        if (!first.has(h.id)) {
          first.add(h.id);
          if (first.size % 2 === 1) told.musters += 1;
        }
        told.ticks += 1;
        widen(told.r, s.r);
        for (const p of [{ x: s.x0, y: s.y0 }, { x: s.x1, y: s.y1 }]) {
          widen(told.beyond, away(p) + s.r - ring.r);
          widen(told.along, Math.abs((p.x - ring.x) * u.x + (p.y - ring.y) * u.y) + s.r - ring.r);
        }
        for (const p of holdingCorners(s, outset)) {
          widen(told.paint, away(p) - ring.r);
          widen(told.paintAlong, Math.abs((p.x - ring.x) * u.x + (p.y - ring.y) * u.y) - ring.r);
        }
      }
      // The grid, once: on the first tick both sides of the first Muster Line are told.
      if (grid === null && tells.length === 2) {
        const reach = ring.r + 2 * (ring.r + m.offsetL + m.gapL) + m.gapL + m.offsetL + 1;
        let floorBeside = 0;
        let floorBesideTold = 0;
        let aisle = 0;
        let aisleTold = 0;
        let beyondTold = 0;
        for (let gx = -reach; gx <= reach; gx += GRID_L) {
          for (let gy = -reach; gy <= reach; gy += GRID_L) {
            const p = { x: ring.x + gx, y: ring.y + gy };
            const isTold = tells.some((h) => inside(h.shape, p));
            if (Math.hypot(gx, gy) > ring.r) {
              if (isTold) beyondTold += 1;
              continue;
            }
            // Across the march from the ring's middle, to the left of the march as warlord.ts counts it
            // (leftOf; lane-ends.test.ts reads it so).
            const across = gx * u.y - gy * u.x;
            if (Math.abs(across - own.gap) < m.gapL / 2) {
              aisle += 1;
              if (isTold) aisleTold += 1;
            } else {
              floorBeside += 1;
              if (isTold) floorBesideTold += 1;
            }
          }
        }
        // The scene's items of the two told sides in the picture of this tick.
        listed = itemsSaid(tells);
        const cell = GRID_L * GRID_L;
        grid = `the grid of the first tell (a place every ${GRID_L} L): the ring's floor beside the aisle ${floorBeside} places, ${floorBesideTold} of them told; `
          + `the aisle on the floor ${aisle} places, ${aisleTold} of them told; told on the floor ${(floorBesideTold * cell).toFixed(1)} L2, `
          + `told beyond the wall ${(beyondTold * cell).toFixed(1)} L2 (${(beyondTold / Math.max(1, floorBesideTold)).toFixed(1)} times the floor's)`;
      }
      // The scene's items of the two sides on the middle tick of the first march, with the row's back and
      // the Warlord's own place along the march (the scene keeps a lane from the back of what hurts or of
      // the body that owns the hazard, src/scenes/level/footprint.ts, keptLane).
      if (listedLive === null && lives.length === 2 && f.state.clock.tick >= (lives[0]!.liveAt + lives[0]!.endAt) / 2) {
        const alongOf = (p: Vec): number => (p.x - ring.x) * u.x + (p.y - ring.y) * u.y;
        const backs = lives.map((h) => wholeOf(h.shape)).map((s) => (s.kind === 'box' ? Math.min(...boxCorners(s).map(alongOf)) : s.kind === 'capsule' && s.r > 0 ? Math.min(alongOf({ x: s.x0, y: s.y0 }), alongOf({ x: s.x1, y: s.y1 })) - s.r : NaN));
        const body = f.body.pos;
        listedLive = `tick ${f.state.clock.tick} (the march from ${lives[0]!.liveAt} to ${lives[0]!.endAt}): the rows' backs ${backs.map((b) => b.toFixed(3)).join(' and ')} L along the march of the ring's middle; `
          + `the Warlord ${((body.x - ring.x) * u.x + (body.y - ring.y) * u.y).toFixed(3)} L along it and ${((body.x - ring.x) * u.y - (body.y - ring.y) * u.x).toFixed(3)} L across it (the aisle's middle ${own.gap.toFixed(3)}), his radius ${f.body.radius}; `
          + itemsSaid(lives);
      }
      for (const h of lives) {
        const s = wholeOf(h.shape);
        // A row with floor is a box, its half width where the capsule's radius stood; a side with no floor is
        // a point without size, a capsule (O2045).
        if (s.kind !== 'capsule' && s.kind !== 'box') continue;
        const half = s.kind === 'box' ? s.w : s.r;
        live.ticks += 1;
        widen(live.r, half);
        // The told sides' own shape, still, on a tick that hurts: wider than the row is deep.
        if (half > m.deepL / 2 + 1 / 1000) live.asTold += 1;
        if (half > 0) {
          for (const p of s.kind === 'box' ? boxCorners(s) : holdingCorners(s)) widen(live.corner, away(p) - ring.r);
          for (const p of s.kind === 'box' ? boxCorners(s, outset) : holdingCorners(s, outset)) widen(live.paintCorner, away(p) - ring.r);
        }
      }
    }
    console.log(
      `MEASURE-CORNERS W4 Muster Line, TOLD: the ring ${ring.r} L, the aisle ${m.gapL} L, the row ${m.deepL} L deep; ${told.musters} Muster Lines, ${told.ticks} ticks of a told side; `
      + `a side's radius ${said(told.r)} L; it reaches ${said(told.beyond)} L beyond the wall at its farthest, ${said(told.along)} L beyond it along the march; `
      + `the rectangle that holds it, grown by the paint's outset ${outset} L: its corners ${said(told.paint)} L beyond the wall, ${said(told.paintAlong)} L along the march; ${grid ?? 'no grid: no tick with both sides told'}`,
    );
    console.log(
      `MEASURE-CORNERS W4 Muster Line, LIVE: ${live.ticks} ticks of a row that hurts; its radius ${said(live.r)} L; ${live.asTold} ticks hurt with the told sides' own shape; `
      + `the corners of the rectangle that holds a row ${said(live.corner)} L beyond the wall (grown by the paint's outset: ${said(live.paintCorner)} L); `
      + `hazards of the card still told on a tick a row hurts: ${live.toldBeside}`,
    );
    console.log(`MEASURE-CORNERS W4 Muster Line, THE SCENE'S LIST on the first tell: ${listed}`);
    console.log(`MEASURE-CORNERS W4 Muster Line, THE SCENE'S LIST on a marching tick: ${listedLive ?? 'no tick with both rows marching'}`);
    expect(told.ticks).toBeGreaterThan(0);
    expect(live.ticks).toBeGreaterThan(0);
  });
});
