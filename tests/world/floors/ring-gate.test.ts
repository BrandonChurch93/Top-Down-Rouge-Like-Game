// A ring's gates (src/world/floors/ring-gate.ts; look.ts, RING_GATE): a WORKING look by code, on a sheet first,
// not in the game (the lead's mail of Dec 4, 2026, 12:17 PM MT; work/manager/BUILD-57.md, 1). Measured by the
// plan's words (game-plan/ENEMIES-bosses.md l.540: "two gates ... at the top and the bottom of the ring
// (LR277), drawn as barred gaps in the wall"; l.542: "The gate farthest from the knight unbars"). No size of
// the game is typed here: the ring's radius, the band, a Boss's drawn length and hurt circle and the two
// neutral cue colours are read by name from src/data; the rules' own gates are runnerGates of the Runner's role.
import { describe, expect, it } from 'vitest';
import type { WorldShape, WorldSink } from '../../../src/contracts/world';
import { planTable } from '../../../src/data/plan-tables';
import { settingNumber, settingWord } from '../../../src/data/settings';
import { proseNumber } from '../../../src/data/views';
import { runnerGates } from '../../../src/sim/boss/runner';
import { RING_GATE } from '../../../src/world/floors/look';
import { ringGate, ringGateHalfAngle, ringGateNumbers, ringGates } from '../../../src/world/floors/ring-gate';
import { SUMS_MS } from './limits';

interface Part { shape: WorldShape; x: number; y: number; sx: number; sy: number; rot: number; colour: number; alpha: number; p0: number; p1: number }

/** A sink that keeps what is laid; it holds no picture, and to ask it the moment is a fault. */
function keeper(): { sink: WorldSink; parts: Part[] } {
  const parts: Part[] = [];
  const sink = {
    add(shape: WorldShape, x: number, y: number, sx: number, sy: number, rot: number, colour: number, alpha: number, p0 = 0, p1 = 0) { parts.push({ shape, x, y, sx, sy, rot, colour, alpha, p0, p1 }); },
    picture() { throw new Error('a ring\'s gate lays no picture'); },
    get now(): number { throw new Error('a ring\'s gate reads no clock'); },
  } as unknown as WorldSink;
  return { sink, parts };
}

/** Whether a place lies in a part (the two shapes a gate lays). */
function inPart(p: Part, x: number, y: number): boolean {
  const dx = x - p.x, dy = y - p.y;
  const c = Math.cos(-p.rot), s = Math.sin(-p.rot);
  const u = (dx * c - dy * s) / p.sx, v = (dx * s + dy * c) / p.sy;
  if (p.shape === 'box') return Math.abs(u) <= 0.5 && Math.abs(v) <= 0.5;
  if (p.shape === 'sector') { const d = Math.hypot(u, v); return d <= 1 && d >= p.p1 && Math.abs(Math.atan2(v, u)) <= p.p0; }
  throw new Error(`the test reads no shape "${p.shape}"`);
}

/** The four corners of a box, or the four ends of a sector's piece: the places of a part farthest in and out. */
function reach(p: Part, cx: number, cy: number): { least: number; most: number } {
  const at: number[] = [];
  if (p.shape === 'box') {
    for (const [u, v] of [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5], [-0.5, 0], [0.5, 0], [0, -0.5], [0, 0.5]] as const) {
      const x = p.x + Math.cos(p.rot) * u * p.sx - Math.sin(p.rot) * v * p.sy;
      const y = p.y + Math.sin(p.rot) * u * p.sx + Math.cos(p.rot) * v * p.sy;
      at.push(Math.hypot(x - cx, y - cy));
    }
  } else at.push(p.sx * p.p1, p.sx);
  return { least: Math.min(...at), most: Math.max(...at) };
}

const hex = (word: string): number => Number.parseInt(word.replace('#', ''), 16);
const R = settingNumber('boss_arena_radius_runner_L');
const BAND = proseNumber('boss_arena_band_L');
const DARK = hex(settingWord('neutral_cue_outer_rgb'));
const PALE = hex(settingWord('neutral_cue_inner_rgb'));
const RING = { x: 3, y: -2, r: R };
/** A step of the tests' own along the gap, in L. */
const STEP = 0.01;

function bossOfThePlan(): { drawnL: number; hurtL: number } {
  for (const table of planTable('BALANCE-feel').tables) {
    const drawn = table.header.indexOf('Drawn length (L)');
    const hurt = table.header.indexOf('Hurt radius (L)');
    if (drawn < 0 || hurt < 0) continue;
    const row = table.rows.find((r) => r[0] === 'Boss');
    if (row) return { drawnL: Number(row[drawn]), hurtL: Number(row[hurt]) };
  }
  throw new Error('the plan\'s table of drawn lengths holds no Boss');
}

function laid(dir: number, open: boolean): Part[] {
  const { sink, parts } = keeper();
  ringGate(sink, RING, { dir, open });
  return parts;
}

/** A place of the wall's inner face, `a` L along the straight line across the gap from its middle. */
function onFace(dir: number, a: number): [number, number] {
  const angle = dir + Math.asin(a / R);
  return [RING.x + Math.cos(angle) * R, RING.y + Math.sin(angle) * R];
}

describe('a ring\'s gates, a working look by code: barred gaps in the wall, and the one that unbarred', () => {
  const gates = runnerGates('bottom');

  it('the rules name two gates, at the top and the bottom of the ring, and one of them unbarred', { timeout: SUMS_MS }, () => {
    expect(gates).toHaveLength(settingNumber('runner.gates'));
    expect(gates.map((g) => Math.round(Math.sin(g.dir)))).toEqual([-1, 1]);
    expect(gates.map((g) => g.open)).toEqual([false, true]);
  });

  it('the clear way between the posts is the one named pick, and it holds a Boss\'s drawn length and hurt circle whole', { timeout: SUMS_MS }, () => {
    const boss = bossOfThePlan();
    expect(RING_GATE.widthName).toBe('runner_ring_gate_width_L');
    expect(RING_GATE.widthL).toBeGreaterThan(boss.drawnL);
    expect(RING_GATE.widthL).toBeGreaterThan(boss.hurtL * 2);
    for (const gate of gates) {
      const posts = laid(gate.dir, gate.open).filter((p) => p.shape === 'box' && p.colour === PALE && Math.abs(p.sy - RING_GATE.post.alongL) < 1e-9);
      // Each post: a pale rim, the dark within it, a pale core.
      expect(laid(gate.dir, gate.open).filter((p) => p.shape === 'box' && p.colour === DARK && Math.abs(p.sy - (RING_GATE.post.alongL - RING_GATE.post.rimL * 2)) < 1e-9)).toHaveLength(2);
      expect(posts).toHaveLength(2);
      const half = RING_GATE.widthL / 2;
      // No post on the way; a post just past each end of it.
      for (let a = -half + STEP; a < half - STEP / 2; a += STEP) expect(posts.some((p) => inPart(p, ...onFace(gate.dir, a)))).toBe(false);
      for (const side of [-1, 1]) {
        expect(posts.some((p) => inPart(p, ...onFace(gate.dir, side * (half + STEP))))).toBe(true);
        expect(posts.some((p) => inPart(p, ...onFace(gate.dir, side * (half + RING_GATE.post.alongL - STEP))))).toBe(true);
        expect(posts.some((p) => inPart(p, ...onFace(gate.dir, side * (half + RING_GATE.post.alongL + STEP * 3))))).toBe(false);
      }
      expect(Math.sin(ringGateHalfAngle(R)) * R * 2).toBeCloseTo(RING_GATE.widthL, 9);
    }
  });

  it('a barred gate is a gap that is shut: the wall covered dark from post to post, pale bars across it and a rail along it', { timeout: SUMS_MS }, () => {
    const parts = laid(gates[0]!.dir, false);
    const sill = parts[0]!;
    expect(sill.shape).toBe('sector');
    expect(sill.colour).toBe(DARK);
    expect(sill.alpha).toBe(1);
    // The sill covers the band whole between the posts.
    for (let a = -RING_GATE.widthL / 2 + STEP; a < RING_GATE.widthL / 2; a += STEP * 5) {
      const angle = gates[0]!.dir + Math.asin(a / R);
      for (const radius of [R, R + BAND / 2, R + BAND]) expect(inPart(sill, RING.x + Math.cos(angle) * radius, RING.y + Math.sin(angle) * radius)).toBe(true);
    }
    const bars = parts.filter((p) => p.shape === 'box' && p.colour === PALE && Math.abs(p.sx - BAND) < 1e-9);
    expect(bars).toHaveLength(RING_GATE.bars.count);
    expect(parts.filter((p) => p.shape === 'sector' && p.colour === PALE)).toHaveLength(1);
  });

  it('the gate that unbarred shows no bar: a pale sill, the way clear, and two leaves swung outward that lie outside the ring alone', { timeout: SUMS_MS }, () => {
    const shut = laid(gates[1]!.dir, false);
    const open = laid(gates[1]!.dir, true);
    expect(open).not.toEqual(shut);
    const sill = open[0]!;
    expect(sill.colour).toBe(RING_GATE.sill.open);
    expect(sill.colour).not.toBe(DARK);
    // On the way, from the wall's inner face to the band's outer edge, only the sill lies.
    const mid = RING_GATE.widthL / 2 * (1 - RING_GATE.leaf.share);
    expect(-mid + STEP, 'the walk over the clear way takes no step').toBeLessThan(mid);
    for (let a = -mid + STEP; a < mid; a += STEP) {
      const angle = gates[1]!.dir + Math.asin(a / R);
      for (const radius of [R, R + BAND / 2, R + BAND]) {
        const on = open.filter((p) => inPart(p, RING.x + Math.cos(angle) * radius, RING.y + Math.sin(angle) * radius));
        expect(on).toEqual([sill]);
      }
    }
    const leaves = open.filter((p) => p.shape === 'box' && p.colour === DARK && Math.abs(p.sy - RING_GATE.leaf.thickL) < 1e-9);
    expect(leaves).toHaveLength(2);
    for (const leaf of leaves) expect(reach(leaf, RING.x, RING.y).least).toBeGreaterThan(R);
    expect(Math.max(...leaves.map((leaf) => reach(leaf, RING.x, RING.y).most))).toBeGreaterThan(R + BAND + RING_GATE.post.overL);
  });

  it('a gate lies flat on the wall: it reaches into the ring by no more than a post does, in the two neutral cue colours and the sill\'s own', { timeout: SUMS_MS }, () => {
    for (const gate of [...runnerGates('top'), ...runnerGates('bottom'), ...runnerGates(null)]) {
      for (const p of laid(gate.dir, gate.open)) {
        expect(reach(p, RING.x, RING.y).least).toBeGreaterThan(R - RING_GATE.post.overL - 1e-9);
        expect([DARK, PALE, RING_GATE.sill.open]).toContain(p.colour);
        expect(['box', 'sector']).toContain(p.shape);
      }
    }
    expect(ringGateNumbers()).toEqual({ bandL: BAND, dark: DARK, pale: PALE });
  });

  it('reads the ring and the gate and nothing else: the same twice, no clock asked, and both gates in the rules\' order', { timeout: SUMS_MS }, () => {
    expect(laid(gates[0]!.dir, false)).toEqual(laid(gates[0]!.dir, false));
    const { sink, parts } = keeper();
    ringGates(sink, RING, gates);
    expect(parts).toEqual([...laid(gates[0]!.dir, gates[0]!.open), ...laid(gates[1]!.dir, gates[1]!.open)]);
    const none = keeper();
    ringGate(none.sink, { x: 0, y: 0, r: 0 }, gates[0]!);
    expect(none.parts).toHaveLength(0);
  });
});
