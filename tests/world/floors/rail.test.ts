// The Bridge's rail (src/world/floors/walls.ts, 1r and 2; assets-src/walls-la1/rail.py): a wall along x on a
// ground that is open at both ends of x is laid from the rail's own runs, one every spacing of the rules'
// gates, so that a painted gate stands on every gate of the rules and nowhere else; past it the river's tile,
// no land and no dusk. The lead's mail of Dec 4, 2026, 10:00 AM MT ("on levels 5 and 8 a painted gate stands
// at 17 to 19 L where the rules have none, and bare wall stands where the rules' gates are (12 and 24 L)");
// his orders (1) to (4) for the pictures are held on the facts make.py reads back (make.json), which
// `make.py --check` holds to the pictures. WORKING pictures, not approved. No size of the game is typed here:
// the ground, the wall and the frames' sizes below are the test's own.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { levels, settingNumber, type SettingName } from '../../../src/data/index';
import { MAP_GATE, MAP_WALL, blankItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { levelId } from '../../../src/sim/contract/data';
import type { Bounds } from '../../../src/sim/contract/types';
import { BRIDGE, WALLED_COURTYARD, bridgeGateX, mapShape } from '../../../src/sim/field/maps';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { WALL_LOOK } from '../../../src/world/floors/look';
import { registerSolids, unregisterSolids } from '../../../src/world/floors/solids';
import { FOOT_FRAMES, MAP_GATE_CLASS, RAIL_FRAMES, RAIL_RUN_SETTING, WALLS_PART, WALL_FRAMES, gateIsPainted, gatePainter, isRail, railOrigin, sideOf, wallPainter, type WallSide } from '../../../src/world/floors/walls';
import { lookFor } from '../../../src/world/index';
import { drop, hold } from '../../../src/world/sheets/pack';
import { READ_MS, RIDE_MS, SUMS_MS } from './limits';

const ROOT = join(import.meta.dirname, '..', '..', '..');
const PART = 'rail-test';
// The test's own Bridge: open along x, a wall's half depth, where the wall's item lies and how far it runs.
const OPEN: Bounds = { x0: null, x1: null, y0: -6, y1: 8 };
const CLOSED: Bounds = { x0: -30, x1: 30, y0: -6, y1: 8 };
const HALF = 1.5;
const MID = 7;
const REACH = 41;
// The test's own pack: a run in two pieces (not as long as the gates stand apart: the painter fits it), the
// lower run in one, the river's tile, and the wall's own run beside them.
const TOP = [{ wL: 9, hL: 1.6, ax: 0, ay: 0.7 }, { wL: 11, hL: 1.6, ax: 0, ay: 0.7 }] as const;
const LOW = { wL: 20, hL: 1.5, ax: 0, ay: 0 };
const TILE = { wL: 4, hL: 2, ax: 0, ay: 0 };
const WALL_RUN = { wL: 24, hL: 2, ax: 0, ay: 0.75 };
const frame = (f: { wL: number; hL: number; ax: number; ay: number }): object => ({ sheet: 0, x: 0, y: 0, w: 8, h: 8, ...f, from: [] });
const WALL_ONLY = { [`${PART}/${WALL_FRAMES.run.y0}`]: frame(WALL_RUN), [`${PART}/${WALL_FRAMES.run.y1}`]: frame(WALL_RUN) };
const PACK = { packer: 1, pack: 'rail-test', frames: {
  ...WALL_ONLY,
  [`${PART}/${RAIL_FRAMES.run.y0}_0`]: frame(TOP[0]), [`${PART}/${RAIL_FRAMES.run.y0}_1`]: frame(TOP[1]),
  [`${PART}/${RAIL_FRAMES.run.y1}_0`]: frame(LOW), [`${PART}/${RAIL_FRAMES.river}`]: frame(TILE),
} };

interface Laid { what: string; x: number; y: number; sx: number; sy: number; colour: number; alpha: number; ax: number | undefined; ay: number | undefined }
function sinkOf(laid: Laid[]): WorldSink {
  return {
    add: (shape: string, x: number, y: number, sx: number, sy: number, _rot: number, colour: number, alpha: number) => { laid.push({ what: shape, x, y, sx, sy, colour, alpha, ax: undefined, ay: undefined }); },
    picture: (name: string, x: number, y: number, sx: number, sy: number, _rot: number, tint: number, alpha: number, ax?: number, ay?: number) => { laid.push({ what: name, x, y, sx, sy, colour: tint, alpha, ax, ay }); },
    now: 0,
  } as unknown as WorldSink;
}
/** A wall along x as the scene lists it on a ground: its middle, half its run, half its depth, the ground it stands on. */
function wall(side: 'y0' | 'y1', ground: Bounds): WorldItem {
  const out = side === 'y0' ? -HALF : HALF;
  return Object.freeze({ ...blankItem(), kind: 'solid', look: 'wall', id: 0, x: MID, y: ground[side]! + out, x2: REACH, y2: 0, size: HALF, bounds: Object.freeze({ ...ground }) }) as unknown as WorldItem;
}
const painter = (side: WallSide) => wallPainter(PART, { side: () => side });
const SPACING = settingNumber(RAIL_RUN_SETTING as SettingName);
const whole = (n: number): boolean => Math.abs(n - Math.round(n)) < 1e-9;

describe('the Bridge\'s rail', () => {
  it('a wall along x on a ground open at both ends of x is a rail; a side wall and a wall of a closed ground are none', { timeout: SUMS_MS }, () => {
    expect(isRail('y0', OPEN)).toBe(true);
    expect(isRail('y1', OPEN)).toBe(true);
    expect(isRail('x0', OPEN)).toBe(false);
    expect(isRail('y0', CLOSED)).toBe(false);
    expect(isRail('y0', { ...OPEN, x1: 30 })).toBe(false);
  });

  it('a run\'s middle stands on a gate of the rules: the upper rail\'s on a whole spacing from the start, the lower rail\'s half a spacing on', { timeout: SUMS_MS }, () => {
    for (const k of [-3, 0, 1, 12]) {
      expect(railOrigin('y0', SPACING) + k * SPACING + SPACING / 2).toBe(bridgeGateX(SPACING, k, false));
      expect(railOrigin('y1', SPACING) + k * SPACING + SPACING / 2).toBe(bridgeGateX(SPACING, k, true));
    }
  });

  for (const side of ['y0', 'y1'] as const) {
    it(`lays the ${side === 'y0' ? 'upper' : 'lower'} rail: the river past it first, no land and no dusk; then its own runs, each as long as the rules' gates stand apart, a gate of the rules in every run's middle and every gate of the rules in a run's middle`, { timeout: SUMS_MS }, () => {
      const laid: Laid[] = [];
      hold(PACK as never);
      try { painter(side)(wall(side, OPEN), sinkOf(laid)); } finally { drop(PACK as never); }
      const face = OPEN[side]!;
      const left = MID - REACH, right = MID + REACH;
      const top = side === 'y0' ? face - 2 * HALF : face, bottom = side === 'y0' ? face : face + 2 * HALF;
      // the river: one box of the water's colour, the wall's own box, then the tile side by side
      expect(laid[0]).toMatchObject({ what: 'box', x: MID, y: (top + bottom) / 2, sx: right - left, sy: bottom - top, colour: WALL_LOOK.river.colour, alpha: 1 });
      const tiles = laid.filter((q) => q.what === `${PART}/${RAIL_FRAMES.river}`);
      expect(tiles.length).toBeGreaterThan(0);
      for (const q of tiles) {
        expect([q.sx, q.sy, q.ax, q.ay]).toEqual([TILE.wL, TILE.hL, 0, 0]);
        expect(whole(q.x / TILE.wL)).toBe(true);
        // never over the legal ground
        if (side === 'y0') expect(q.y + q.sy).toBeLessThanOrEqual(face + 1e-9); else expect(q.y).toBeGreaterThanOrEqual(face - 1e-9);
      }
      expect(Math.min(...tiles.map((q) => q.x))).toBeLessThanOrEqual(left);
      expect(Math.max(...tiles.map((q) => q.x + q.sx))).toBeGreaterThanOrEqual(right);
      expect(Math.min(...tiles.map((q) => q.y))).toBeLessThanOrEqual(top);
      expect(Math.max(...tiles.map((q) => q.y + q.sy))).toBeGreaterThanOrEqual(bottom);
      // no land past it: no dusk, none of its steps, nothing of the wall's own run
      expect(laid.filter((q) => q.what === 'box' && q.colour === WALL_LOOK.beyond.colour)).toEqual([]);
      expect(laid.filter((q) => q.what === `${PART}/${WALL_FRAMES.run[side]}`)).toEqual([]);
      // the runs, after the river
      const pieces = side === 'y0' ? TOP : [LOW];
      const first = laid.filter((q) => q.what === `${PART}/${RAIL_FRAMES.run[side]}_0`);
      const lastTile = Math.max(...tiles.map((q) => laid.indexOf(q)));
      expect(Math.min(...first.map((q) => laid.indexOf(q)))).toBeGreaterThan(lastTile);
      const long = pieces.reduce((n, p) => n + p.wL, 0);
      const k = SPACING / long;
      const middles = new Set<number>();
      for (const q of first) {
        expect([q.y, q.ax, q.ay]).toEqual([face, 0, pieces[0]!.ay]);
        expect(q.sx).toBeCloseTo(pieces[0]!.wL * k, 9);
        expect(q.sy).toBe(pieces[0]!.hL);
        const gate = (q.x + SPACING / 2 - bridgeGateX(SPACING, 0, side === 'y1')) / SPACING;
        expect(whole(gate), `a run from ${q.x}: its middle on a gate of the rules`).toBe(true);
        middles.add(Math.round(gate));
        // the run's next piece follows it end to end
        if (pieces.length > 1) {
          const next = laid[laid.indexOf(q) + 1]!;
          expect(next.what).toBe(`${PART}/${RAIL_FRAMES.run[side]}_1`);
          expect(next.x).toBeCloseTo(q.x + pieces[0]!.wL * k, 9);
          expect(next.sx).toBeCloseTo(pieces[1]!.wL * k, 9);
        }
      }
      // every gate of the rules along the wall stands in a run's middle
      let gates = 0;
      for (let g = Math.floor(left / SPACING) - 1; g <= Math.ceil(right / SPACING) + 1; g++) {
        const x = bridgeGateX(SPACING, g, side === 'y1');
        if (x < left || x > right) continue;
        gates += 1;
        expect(middles.has(g), `the gate of the rules at ${x} L`).toBe(true);
      }
      expect(gates).toBeGreaterThan(1);
      // the runs cover the wall from end to end
      expect(Math.min(...first.map((q) => q.x))).toBeLessThanOrEqual(left);
      expect(Math.max(...first.map((q) => q.x + SPACING))).toBeGreaterThanOrEqual(right);
    });
  }

  it('a pack that holds no rail lays the wall\'s own run on a Bridge as before, and a closed ground is never laid from the rail', { timeout: SUMS_MS }, () => {
    const bare = { packer: 1, pack: 'rail-test-bare', frames: WALL_ONLY };
    let laid: Laid[] = [];
    hold(bare as never);
    try { painter('y0')(wall('y0', OPEN), sinkOf(laid)); } finally { drop(bare as never); }
    expect(laid.filter((q) => q.what === `${PART}/${WALL_FRAMES.run.y0}`).length).toBeGreaterThan(0);
    expect(laid[0]).toMatchObject({ what: 'box', colour: WALL_LOOK.beyond.colour });
    laid = [];
    hold(PACK as never);
    try { painter('y0')(wall('y0', CLOSED), sinkOf(laid)); } finally { drop(PACK as never); }
    expect(laid.filter((q) => q.what === `${PART}/${WALL_FRAMES.run.y0}`).length).toBeGreaterThan(0);
    expect(laid.filter((q) => q.what.startsWith(`${PART}/rail`) || q.what === `${PART}/${RAIL_FRAMES.river}`)).toEqual([]);
    expect(laid.filter((q) => q.what === 'box' && q.colour === WALL_LOOK.river.colour)).toEqual([]);
  });

  it('gives the same list for the same rail, whatever was laid before, and changes nothing of the item', { timeout: SUMS_MS }, () => {
    const a: Laid[] = [], b: Laid[] = [];
    hold(PACK as never);
    try {
      painter('y1')(wall('y1', OPEN), sinkOf(a));
      painter('y0')(wall('y0', OPEN), sinkOf([]));
      painter('y1')(wall('y1', OPEN), sinkOf(b));
    } finally { drop(PACK as never); }
    expect(b).toEqual(a);
  });

  it('the part holds the rail as made: a run as long as the rules\' gates stand apart, its gate as wide as the plan\'s in its middle, and the lead\'s four orders read back on the pictures', { timeout: READ_MS }, () => {
    type Run = { wall_px: [number, number]; px: [number, number]; anchor_px: [number, number]; gate_iron: { bars: number }; pieces: { count: number }; over_the_bound_px?: number };
    type Rail = {
      from: string; look: string; setting: string; run_L: number; run_px: number;
      gate: { setting: SettingName; middle_L: number; wide_L: number };
      rail_top: Run; rail_low: Run;
      cutwater: { high_L: number; rail_high_L: number; light: number; rail_light: number; lower_than_coping: boolean; darker_than_rail: boolean };
      soft: { river: number; rail_face: number; river_softer: boolean };
      river: { mean_rgb: [number, number, number] };
      band: { setting: SettingName; L: number; upper: { rail_L: number; past_the_coping_L: number }; lower: { stone_L: number; past_the_stone_L: number } };
    };
    const dir = join(ROOT, 'assets-src', WALLS_PART);
    const made = JSON.parse(readFileSync(join(dir, 'make.json'), 'utf8')) as { px_per_L: number; originals: Record<string, string>; rail: Rail };
    const part = JSON.parse(readFileSync(join(dir, 'part.json'), 'utf8')) as { frames: { name: string; from: string; anchor: [number, number] }[] };
    const rail = made.rail;
    const onePx = 1 / made.px_per_L;
    expect(rail.setting).toBe(RAIL_RUN_SETTING);
    expect(rail.run_L).toBe(SPACING);
    expect(rail.run_px).toBe(Math.round(SPACING * made.px_per_L));
    expect(made.originals[rail.from], 'the take\'s sha256').toMatch(/^[0-9a-f]{64}$/);
    // the gate: as wide as the plan's, in the run's middle, iron in it, on both rails
    expect(Math.abs(rail.gate.wide_L - settingNumber(rail.gate.setting))).toBeLessThanOrEqual(onePx);
    expect(Math.abs(rail.gate.middle_L - SPACING / 2)).toBeLessThanOrEqual(onePx);
    for (const [name, run] of [[RAIL_FRAMES.run.y0, rail.rail_top], [RAIL_FRAMES.run.y1, rail.rail_low]] as const) {
      expect(run.wall_px[0], `${name}: its length`).toBe(rail.run_px);
      expect(run.gate_iron.bars, `${name}: its iron`).toBeGreaterThan(0);
      // The run's pieces; and, of the upper rail, each piece's foot, cut from it on the face line (walls.ts, MAP_WALL_FOOT).
      const frames = part.frames.filter((f) => f.name.startsWith(`${name}_`) && !f.name.endsWith(FOOT_FRAMES.foot));
      expect(frames.length).toBe(run.pieces.count);
      const feet = part.frames.filter((f) => f.name.startsWith(`${name}_`) && f.name.endsWith(FOOT_FRAMES.foot));
      expect(feet.map((f) => f.name).sort()).toEqual(name === RAIL_FRAMES.run.y0 ? frames.map((f) => `${f.name}${FOOT_FRAMES.foot}`).sort() : []);
      for (const f of feet) expect(f.from).toBe(rail.from);
      for (const f of frames) {
        expect(f.from).toBe(rail.from);
        expect(f.anchor).toEqual(run.anchor_px);
      }
    }
    // the upper rail stands on the bound's line (its foot line is its anchor); the lower lies wholly past it
    expect(rail.rail_top.anchor_px).toEqual([0, rail.rail_top.wall_px[1]]);
    expect(rail.rail_low.anchor_px).toEqual([0, 0]);
    expect(rail.rail_low.over_the_bound_px).toBe(0);
    // (2) the cutwaters low and dark
    expect(rail.cutwater.high_L).toBeLessThan(rail.cutwater.rail_high_L);
    expect(rail.cutwater.light).toBeLessThan(rail.cutwater.rail_light);
    expect([rail.cutwater.lower_than_coping, rail.cutwater.darker_than_rail]).toEqual([true, true]);
    // (4) the water quieter than the stone
    expect(rail.soft.river).toBeLessThan(rail.soft.rail_face);
    expect(rail.soft.river_softer).toBe(true);
    // (5) the camera's band at the wall: what is rail and what lies past it adds up to the setting
    expect(rail.band.L).toBe(settingNumber(rail.band.setting));
    expect(rail.band.upper.rail_L + rail.band.upper.past_the_coping_L).toBeCloseTo(rail.band.L, 3);
    expect(rail.band.lower.stone_L + rail.band.lower.past_the_stone_L).toBeCloseTo(rail.band.L, 3);
    expect(rail.band.upper.past_the_coping_L).toBeGreaterThan(0);
    expect(rail.band.lower.past_the_stone_L).toBeGreaterThan(0);
    // the river's tile: its frame, and the box under it in its own mean colour
    const tile = part.frames.find((f) => f.name === RAIL_FRAMES.river);
    expect(tile?.from).toBe(rail.look);
    const [r, g, b] = rail.river.mean_rgb.map((c) => Math.round(c)) as [number, number, number];
    expect(WALL_LOOK.river.colour).toBe((r << 16) | (g << 8) | b);
  });

  // The lead's word of Dec 4, 2026, 11:07 AM MT, 3: "THE WALL'S PICTURES AT ALPHA 255: YES". The take's own
  // alpha stood at 252 of 255 over most of a piece's face, so the ground showed through the stone (the fault
  // (b) the eleventh sheet found). make.py writes every piece whole (WHOLE) and reads the count back before
  // and after; `make.py --check` holds these facts to the pictures.
  it('every piece of the wall is stone, whole: none holds a px that is nearly but not wholly there, and the run\'s pieces held some before', { timeout: READ_MS }, () => {
    const whole = (JSON.parse(readFileSync(join(ROOT, 'assets-src', 'walls-la1', 'make.json'), 'utf8')) as { whole: { from: number; px: Record<string, [number, number]> } }).whole;
    const files = Object.keys(whole.px);
    expect(whole.from).toBeGreaterThan(0);
    expect(whole.from).toBeLessThan(255);
    for (const frames of [WALL_FRAMES.run, RAIL_FRAMES.run]) for (const run of Object.values(frames)) expect(files.filter((f) => f.startsWith(`${run}_`)).length, run).toBeGreaterThan(0);
    for (const f of files) expect(whole.px[f]![1], f).toBe(0);
    expect(files.filter((f) => whole.px[f]![0] > 0).length).toBeGreaterThan(files.length / 2);
  });
});

// THE GATES OF THE RULES. The scene lists each gate of the rules as an item of its own (`solid`, `gate`)
// after the map's walls (the scene's builder, Dec 4, 2026, 10:13 AM MT); with no painter named for it the
// scene's stand-in, a pale capsule with bars, lies over the gate the wall's run paints there. The gates'
// painter lays nothing where a run holds its painted gate, and a dark opening with bars anywhere else.
describe('the gates of the rules on land 1\'s walled levels, as the scene lists them', () => {
  const SEED = 20261202;
  // The game's own part, as a pack of the test: the same frames' names, the test's sizes.
  const SIDE = { wL: 1.5, hL: 36, ax: 0.8, ay: 0 };
  const game = (rail: boolean): object => ({ packer: 1, pack: 'gates-test', frames: {
    [`${WALLS_PART}/${WALL_FRAMES.run.y0}`]: frame(WALL_RUN), [`${WALLS_PART}/${WALL_FRAMES.run.y1}`]: frame(WALL_RUN),
    [`${WALLS_PART}/${WALL_FRAMES.run.x0}`]: frame(SIDE), [`${WALLS_PART}/${WALL_FRAMES.run.x1}`]: frame(SIDE),
    ...(rail ? { [`${WALLS_PART}/${RAIL_FRAMES.run.y0}_0`]: frame(TOP[0]), [`${WALLS_PART}/${RAIL_FRAMES.run.y0}_1`]: frame(TOP[1]), [`${WALLS_PART}/${RAIL_FRAMES.run.y1}_0`]: frame(LOW), [`${WALLS_PART}/${RAIL_FRAMES.river}`]: frame(TILE) } : {}),
  } });
  /** The first level of land 1 of a map shape, started by the rules: its state. */
  function levelOf(shape: string) {
    const land = levels[0]!;
    for (const row of land.levels) {
      const sim = createSim({ ...firstRideStart(), level: levelId({ land: land.number, level: row.level }) }, SEED, 'computer', buildModules());
      if (mapShape(sim.state) === shape) return sim.state;
    }
    throw new Error(`land 1 has no level of the shape ${shape}`);
  }
  /** Every gate of the rules of a state with the wall it stands in, as the scene lists them with the view's middle on the gate. */
  function listed(state: ReturnType<typeof levelOf>): { gate: WorldItem; wall: WorldItem }[] {
    const out: { gate: WorldItem; wall: WorldItem }[] = [];
    const gates = (state.field.solids ?? []).filter((q) => q.class === MAP_GATE);
    for (const g of gates) {
      state.view.x = g.shape.x;
      state.view.y = g.shape.y;
      const model = new SceneModel();
      model.tick(state, []);
      const items = model.list(state, 0).filter((it) => it.kind === 'solid').map((it) => ({ ...it }) as unknown as WorldItem);
      const gate = items.find((it) => it.look === MAP_GATE && it.id === g.id);
      expect(gate, `the gate ${g.id} of the rules is an item of the scene's list`).toBeDefined();
      const along = gate!.x2 > 0;
      const wall = items.find((it) => it.look === MAP_WALL && (it.x2 > 0) === along && Math.abs(along ? it.y - gate!.y : it.x - gate!.x) <= it.size);
      expect(wall, `the wall the gate ${g.id} stands in`).toBeDefined();
      // The wall carries the legal ground as the scene fills it under R80 (walls.test.ts holds that fill by itself).
      out.push({ gate: gate!, wall: { ...wall!, bounds: state.field.bounds } as unknown as WorldItem });
    }
    return out;
  }

  it('on the Bridge every gate of the rules stands in the middle of a run the rail\'s painter lays, and the gates\' painter lays nothing over it', { timeout: RIDE_MS }, () => {
    const state = levelOf(BRIDGE);
    const pairs = listed(state);
    expect(pairs.length).toBeGreaterThan(1);
    const sides = new Set<string>();
    hold(game(true) as never);
    try {
      for (const { gate, wall: w } of pairs) {
        const side = sideOf(w);
        expect(side === 'y0' || side === 'y1', `the gate ${gate.id}: its wall is the upper or the lower`).toBe(true);
        sides.add(side!);
        const laid: Laid[] = [];
        wallPainter(WALLS_PART, { side: sideOf })(w, sinkOf(laid));
        const runs = laid.filter((q) => q.what === `${WALLS_PART}/${RAIL_FRAMES.run[side as 'y0' | 'y1']}_0`);
        expect(runs.some((q) => Math.abs(q.x + SPACING / 2 - gate.x) < 1e-9), `the gate ${gate.id} at ${gate.x} L: a run's middle`).toBe(true);
        expect(gateIsPainted(WALLS_PART, gate)).toBe(true);
        const over: Laid[] = [];
        gatePainter(WALLS_PART)(gate, sinkOf(over));
        expect(over, `nothing over the painted gate ${gate.id}`).toEqual([]);
      }
    } finally { drop(game(true) as never); }
    expect([...sides].sort()).toEqual(['y0', 'y1']);
  });

  it('on the Courtyard every gate of the rules stands in the middle of its wall, where each run holds its painted gate, and the gates\' painter lays nothing over it', { timeout: RIDE_MS }, () => {
    const state = levelOf(WALLED_COURTYARD);
    const pairs = listed(state);
    expect(pairs.length).toBe(settingNumber('courtyard_escape_gate_count'));
    const sides = new Set<string>();
    hold(game(false) as never);
    try {
      for (const { gate, wall: w } of pairs) {
        const side = sideOf(w)!;
        sides.add(side);
        const b = state.field.bounds!;
        // the run is laid from corner to corner and holds its gate in its middle (walls.test.ts; make.json)
        if (side === 'y0' || side === 'y1') expect(gate.x).toBe((b.x0! + b.x1!) / 2); else expect(gate.y).toBe((b.y0! + b.y1!) / 2);
        expect(gateIsPainted(WALLS_PART, gate), `the gate ${gate.id} in the wall ${side}`).toBe(true);
        const over: Laid[] = [];
        gatePainter(WALLS_PART)(gate, sinkOf(over));
        expect(over).toEqual([]);
      }
    } finally { drop(game(false) as never); }
    expect([...sides].sort()).toEqual(['x0', 'x1', 'y0', 'y1']);
  });

  it('a gate no run paints is never unseen: a dark opening as wide as the plan\'s gate and pale bars across its depth; so is every gate when the pack holds no run', { timeout: SUMS_MS }, () => {
    const R = 0.75, SPINE = 1.75;
    const gate = (x: number, y: number, along: boolean): WorldItem => Object.freeze({ ...blankItem(), kind: 'solid', look: MAP_GATE, id: 3, x, y, x2: along ? SPINE : 0, y2: along ? 0 : SPINE, size: R }) as unknown as WorldItem;
    const wide = settingNumber('escape_gate_width_L');
    const open = (laid: Laid[], g: WorldItem, along: boolean): void => {
      expect(laid.length).toBe(1 + WALL_LOOK.gate.bars);
      expect(laid[0]).toMatchObject({ what: 'box', x: g.x, y: g.y, sx: wide, sy: 2 * R, colour: WALL_LOOK.gate.opening, alpha: 1 });
      for (const bar of laid.slice(1)) {
        expect(bar).toMatchObject({ what: 'box', sy: 2 * R, colour: WALL_LOOK.gate.bar });
        expect(bar.sx).toBeLessThan(wide / WALL_LOOK.gate.bars);
        expect(Math.abs((along ? bar.x - g.x : bar.y - g.y))).toBeLessThan(wide / 2);
      }
    };
    hold(game(true) as never);
    try {
      // between two gates of the rules on the upper rail; off the middle of a side wall
      for (const [g, along] of [[gate(SPACING / 4, -11.75, true), true], [gate(SPACING / 2, -11.75, true), true], [gate(SPACING, 11.75, true), true], [gate(-18.75, 3, false), false]] as const) {
        expect(gateIsPainted(WALLS_PART, g)).toBe(false);
        const laid: Laid[] = [];
        gatePainter(WALLS_PART)(g, sinkOf(laid));
        open(laid, g, along);
      }
    } finally { drop(game(true) as never); }
    // no pack: no run paints it
    const g = gate(0, -18.75, true);
    expect(gateIsPainted(WALLS_PART, g)).toBe(false);
    const laid: Laid[] = [];
    gatePainter(WALLS_PART)(g, sinkOf(laid));
    open(laid, g, true);
  });

  it('the solids\' painter of the game names the gates\' painter for a solid of the look gate', { timeout: SUMS_MS }, () => {
    expect(MAP_GATE_CLASS).toBe(MAP_GATE);
    hold(game(true) as never); registerSolids();
    try {
      const painter = lookFor('solid', MAP_GATE, '');
      expect(painter, 'the game names a painter for a solid of the look gate').not.toBeNull();
      const laid: Laid[] = [];
      painter!(Object.freeze({ ...blankItem(), kind: 'solid', look: MAP_GATE, id: 3, x: SPACING, y: -11.75, x2: 1.75, y2: 0, size: 0.75 }) as unknown as WorldItem, sinkOf(laid));
      expect(laid).toEqual([]);
    } finally { unregisterSolids(); drop(game(true) as never); }
    expect(lookFor('solid', MAP_GATE, '')).toBeNull();
  });
});
