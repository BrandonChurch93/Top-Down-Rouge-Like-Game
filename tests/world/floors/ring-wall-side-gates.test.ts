// THE GATES OF A RING AT ITS LEFT AND RIGHT (the lead's bb59 of Dec 10, 2026, 10:39 PM MT, his working pick on the
// keeper's row O2683, as the bosses' builder sent it at 10:47 PM MT: "where no spot the lock may take has a top
// or a bottom gate to leave by without a pocket more for the knight, the two gates lie left and right. Everywhere
// else LR277 stands"; game-plan/ENEMIES-bosses.md l.540 is LR277, the top and the bottom). The rules would write
// such a ring's gates as `[{ dir: half a turn }, { dir: 0 }]`, left first; nothing new in the contract.
//
// THE FAULT HELD HERE (READ by the scene's builder, 10:47 PM MT, and by me): src/world/floors/ring-wall.ts takes a
// gate by the sign of sin(dir) as the top one or the bottom one and lays it at the quarter turns. Two side gates
// both read as the bottom: a gate's picture is laid at the bottom where the lock is shut, the stakes are left
// out there, and the wall stands whole across both ways out.
//
// WHAT IS HELD, on the wall as it stands whole (the rise and the break are the wall's own tests'):
//   1. no gate's picture lies at the top or the bottom, and the wall there is the closed ring's, stake for stake;
//   2. no stake and no banner is drawn in the clear way of a side gate (the pick's width, src/world/floors/look.ts,
//      RING_GATE.widthL, and the coded gate's two posts), and nothing else of the wall is left out or moved;
//   3. the gate itself: the sheet holds no picture of a gate seen side on (its three frames are a gate seen from
//      the front, and a frame is never turned), so UNTIL A TAKE OF ONE STANDS the side gate is the floors' coded
//      flat gate (src/world/floors/ring-gate.ts, `ringGate`), barred or unbarred as the rules say, laid under the
//      stakes. A WORKING STAND-IN, a pick of the floors, not a look.
//   4. THE TOP AND BOTTOM CASE UNCHANGED, BYTE FOR BYTE (the lead's fb46 of 10:57 PM MT): every call of the sink
//      for a ring by LR277 and for a ring without gates, standing, rising and breaking, is what the painter
//      made before the side gates: one record, held by its sha256 and its count of bytes (AS_IT_WAS).
//   5. WHERE IT IS MET TODAY: a Runner stands on a Bridge in no land this wall is painted for, so at the lock
//      of a Bridge this painter is not asked; the ring there is the marks' band (src/world/marks/paint.ts,
//      `arena`, which cuts the gap of an unbarred gate along the gate's own line, READ, not held here).
// No size of the game is typed here. Not about the view: the sink's px a L is the wall's tests' own.
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { levels } from '../../../src/data/index';
import { settingNumber } from '../../../src/data/settings';
import { blankItem } from '../../../src/scenes/level/kinds';
import { BRIDGE, shapeOfLevel } from '../../../src/sim/field/maps';
import { ANY, FLAG, lookFor } from '../../../src/world/index';
import { LANDS } from '../../../src/world/floors/index';
import { RING_GATE, RING_WALL } from '../../../src/world/floors/look';
import { ringGate } from '../../../src/world/floors/ring-gate';
import { RING_WALL_KIND, paintRingWall, registerRingWall, unregisterRingWall } from '../../../src/world/floors/ring-wall';
import { WALLS_PART } from '../../../src/world/floors/walls';
import { drop, hold } from '../../../src/world/sheets/pack';
import { SUMS_MS } from './limits';
import { partPack } from './walled';

const R_RUNNER = settingNumber('boss_arena_radius_runner_L');
/** The wall's tests' own px a L (tests/world/floors/ring-wall.test.ts: any whole number of px does). */
const PIXEL_L = 1 / 80;
const F = RING_WALL.frames;
const HALF_TURN = Math.PI;
const RING = { x: 3, y: -2, r: R_RUNNER };
const name = (frame: string): string => `${WALLS_PART}/${frame}`;

interface Laid { kind: 'picture' | 'shape'; what: string; x: number; y: number; sx: number; sy: number; rot: number; colour: number; alpha: number; ax: number; ay: number; cut: number; more: readonly unknown[] }

function sinkOf(laid: Laid[]): WorldSink {
  return {
    add: (shape: string, x: number, y: number, sx: number, sy: number, rot: number, colour: number, alpha: number, ...more: unknown[]) => { laid.push({ kind: 'shape', what: shape, x, y, sx, sy, rot, colour, alpha, ax: 0.5, ay: 0.5, cut: 0, more }); },
    picture: (frame: string, x: number, y: number, sx: number, sy: number, rot: number, tint: number, alpha: number, ax = 0.5, ay = 0.5, _add = false, cutFoot = 0) => { laid.push({ kind: 'picture', what: frame, x, y, sx, sy, rot, colour: tint, alpha, ax, ay, cut: cutFoot, more: [] }); },
    get now(): number { throw new Error('the ring\'s wall reads no clock'); },
    pixelL: PIXEL_L,
  } as unknown as WorldSink;
}

type Gate = { dir: number; open: boolean };
/** The gates as the rules would write them for such a ring: left first; `open` the one that unbarred. */
const sideGates = (open: 'left' | 'right' | null): Gate[] => [{ dir: HALF_TURN, open: open === 'left' }, { dir: 0, open: open === 'right' }];

function laidFor(gates?: readonly Gate[], form = 'fight', t = 1, paint: typeof paintRingWall = paintRingWall): Laid[] {
  const item = { ...blankItem(), kind: RING_WALL_KIND, id: 1, x: RING.x, y: RING.y, size: RING.r, form, t, flags: form === 'dead' ? 0 : FLAG.set };
  const laid: Laid[] = [];
  const pack = partPack();
  hold(pack as never);
  try { paint(Object.freeze(gates === undefined ? item : { ...item, gates }) as unknown as WorldItem, sinkOf(laid)); } finally { drop(pack as never); }
  return laid;
}

/** The shares of the rise and of the break the record is taken at (the test's way: which pictures, no number of the game). */
const SHARES = [0, 0.1, 0.25, 0.4, 0.5, 0.65, 0.8, 0.95, 1];
/** A ring by LR277 and a ring without gates, in every state of its gates the rules can write. */
const UP_DOWN: (readonly Gate[] | undefined)[] = [
  undefined,
  [{ dir: -HALF_TURN / 2, open: false }, { dir: HALF_TURN / 2, open: false }],
  [{ dir: -HALF_TURN / 2, open: true }, { dir: HALF_TURN / 2, open: false }],
  [{ dir: -HALF_TURN / 2, open: false }, { dir: HALF_TURN / 2, open: true }],
];
/** Every call the painter makes of the sink for those rings, standing, rising and breaking, in its order, as one line of text. */
function recordOf(paint: typeof paintRingWall = paintRingWall): string {
  const lines: string[] = [];
  for (const gates of UP_DOWN) for (const form of ['fight', 'dead']) for (const t of SHARES) lines.push(JSON.stringify(laidFor(gates, form, t, paint)));
  return lines.join('\n');
}
/**
 * MEASURED on the painter AS IT WAS before the side gates (src/world/floors/ring-wall.ts of
 * b302bcd959963391cb02e309cc30ab1a8caa6a24, laid beside the new one for one run and taken away again,
 * Dec 10, 2026, 11:01 PM MT): the sha256 of `recordOf` of it, and the count of its bytes. In that run the two painters'
 * records were the same text.
 */
const AS_IT_WAS = { sha256: '0a8f837aab6195427adaa84e41ddff180d13e563501b1090509d8ebdc34cafcd', bytes: 8777789 };

/** The box of what is drawn of a laid picture, in L: left, top, right, bottom (the frame less its cut foot). */
function boxOf(l: Laid): [number, number, number, number] {
  const left = l.x - l.ax * l.sx, top = l.y - l.ay * l.sy;
  return [left, top, left + l.sx, top + l.sy * (1 - l.cut)];
}
const pictures = (laid: Laid[], start: string): Laid[] => laid.filter((l) => l.kind === 'picture' && l.what.startsWith(name(start)));
const key = (l: Laid): string => `${l.what} ${l.x.toFixed(9)} ${l.y.toFixed(9)} ${l.cut.toFixed(9)}`;

describe('the wall of a boss\'s ring, land 1: gates at the ring\'s left and right (the lead\'s bb59)', () => {
  it('lays no gate\'s picture at the top or the bottom, leaves the wall there as a closed ring\'s, and keeps every stake and banner out of the clear way of each side gate; nothing else of the wall is left out or moved', { timeout: SUMS_MS }, () => {
    const closed = laidFor();
    const standing = [...pictures(closed, F.stake), ...pictures(closed, F.blue)];
    const half = RING_GATE.widthL / 2 + RING_GATE.post.alongL;
    /** In the way of the gate on the side `s` (1 the right, -1 the left): what is drawn of it lies on that side and reaches into the gap's rows. */
    const inWay = (l: Laid, s: number): boolean => {
      const [x0, y0, x1, y1] = boxOf(l);
      return s * ((x0 + x1) / 2 - RING.x) > 0 && y1 > RING.y - half && y0 < RING.y + half;
    };
    // the bed is a bed: a closed ring has stakes in both ways, and stakes at the top and the bottom
    for (const s of [-1, 1]) expect(standing.filter((l) => inWay(l, s)).length, `a closed ring's stakes in the way at ${s}`).toBeGreaterThan(0);
    const midway = (l: Laid): boolean => Math.abs(l.x - RING.x) < RING_GATE.widthL / 2;
    expect(standing.filter(midway).length).toBeGreaterThan(0);
    for (const open of [null, 'left', 'right'] as const) {
      const laid = laidFor(sideGates(open));
      expect(pictures(laid, 'ring_gate').map((l) => l.what), `${open}: a gate's picture of the front view`).toEqual([]);
      const now = [...pictures(laid, F.stake), ...pictures(laid, F.blue)];
      // the top and the bottom are whole
      expect(now.filter(midway).map(key).sort(), `${open}: the wall at the top and the bottom`).toEqual(standing.filter(midway).map(key).sort());
      // the two ways are clear
      for (const s of [-1, 1]) expect(now.filter((l) => inWay(l, s)).map(key), `${open}: in the way at ${s}`).toEqual([]);
      // and nothing else changed: what stands is the closed ring's less what stood in a way
      expect(now.map(key).sort(), `${open}: the rest of the wall`).toEqual(standing.filter((l) => !inWay(l, -1) && !inWay(l, 1)).map(key).sort());
    }
  });

  it('THE TOP AND BOTTOM CASE IS UNCHANGED, BYTE FOR BYTE (the lead\'s fb46): a ring by LR277 in every state of its gates, and a ring without gates, standing, rising and breaking, makes the calls of the sink the painter made before the side gates, each number as it was', { timeout: SUMS_MS }, () => {
    const record = recordOf();
    expect({ sha256: createHash('sha256').update(record).digest('hex'), bytes: Buffer.byteLength(record) }).toEqual(AS_IT_WAS);
  });

  it('THE RISE AND THE BREAK of a ring with side gates: at every share the way of each side gate is clear of every picture of the wall, whole, rising or broken; the coded gate is laid first, each call as it lays itself but for its strength, which comes with the wall at its place (from nothing to whole) and goes with what lies once the boss is dead', { timeout: SUMS_MS }, () => {
    const half = RING_GATE.widthL / 2 + RING_GATE.post.alongL;
    const inWay = (l: Laid): boolean => {
      const [, y0, , y1] = boxOf(l);
      return y1 > RING.y - half && y0 < RING.y + half;
    };
    const gates = sideGates('left');
    const coded: Laid[] = [];
    for (const g of gates) ringGate(sinkOf(coded), RING, g);
    for (const form of ['fight', 'dead']) {
      const shares: number[] = [];
      for (const t of SHARES) {
        const laid = laidFor(gates, form, t);
        expect(laid.filter((l) => l.kind === 'picture' && inWay(l)).map(key), `${form} at ${t}: a picture in a side gate's rows`).toEqual([]);
        const flat = laid.filter((l) => l.kind === 'shape' && l.what !== 'disc');
        if (flat.length === 0) { shares.push(0); continue; }
        // the coded gate, first, call for call, one share of its own strength for all of it
        expect(laid.slice(0, coded.length).map((l) => l.kind === 'shape' && l.what !== 'disc'), `${form} at ${t}: the gate first`).toEqual(coded.map(() => true));
        expect(flat.length, `${form} at ${t}`).toBe(coded.length);
        const lit = coded.findIndex((c) => c.alpha > 0);
        const share = flat[lit]!.alpha / coded[lit]!.alpha;
        expect(share).toBeGreaterThan(0);
        expect(share).toBeLessThanOrEqual(1);
        flat.forEach((l, i) => {
          expect({ ...l, alpha: 0 }, `${form} at ${t}, call ${i}`).toEqual({ ...coded[i]!, alpha: 0 });
          expect(l.alpha, `${form} at ${t}, call ${i}`).toBeCloseTo(coded[i]!.alpha * share, 9);
        });
        shares.push(share);
      }
      const sorted = [...shares].sort((p, q) => (form === 'fight' ? p - q : q - p));
      expect(shares, `${form}: the strength goes one way`).toEqual(sorted);
      if (form === 'fight') { expect(shares[0]).toBe(0); expect(shares[shares.length - 1]).toBe(1); }
      else { expect(shares[0]).toBe(1); expect(shares[shares.length - 1]).toBe(0); }
    }
  });

  it('WHERE IT IS MET TODAY, said so that no one waits on this painter for a thing it does not draw: every level that holds a Runner on a Bridge lies in a land this wall answers for no ring of (src/world/floors/index.ts, LANDS), so at a Bridge\'s lock the ring is the marks\' band and the scene\'s own, and this painter is not asked', { timeout: SUMS_MS }, () => {
    const bridges: string[] = [];
    for (const land of levels) for (const lv of land.levels) if (lv.fights.some((x) => x.role === 'Runner') && shapeOfLevel(lv.level) === BRIDGE) bridges.push(land.code ?? `land ${land.number}`);
    expect(bridges.length).toBeGreaterThan(0);
    expect(bridges.filter((code) => LANDS.includes(code)), 'the lands of a Runner\'s Bridge whose wall is painted').toEqual([]);
    registerRingWall();
    try {
      for (const code of LANDS) expect(lookFor(RING_WALL_KIND, code, ANY), `the wall of ${code || 'a ground with no level'}`).toBe(paintRingWall);
      for (const code of new Set(bridges)) expect(lookFor(RING_WALL_KIND, code, ANY), `the wall of ${code}`).toBeNull();
    } finally { unregisterRingWall(); }
  });

  it('UNTIL A PICTURE OF A GATE SEEN SIDE ON STANDS, lays the floors\' coded flat gate at each side gate, barred or unbarred as the rules say, under every stake (a working stand-in)', { timeout: SUMS_MS }, () => {
    for (const open of [null, 'left', 'right'] as const) {
      const gates = sideGates(open);
      const coded: Laid[] = [];
      for (const g of gates) ringGate(sinkOf(coded), RING, g);
      expect(coded.length).toBeGreaterThan(0);
      const laid = laidFor(gates);
      // first of all that is laid, in the rules' order, exactly as the coded gate lays itself
      expect(laid.slice(0, coded.length), `${open}`).toEqual(coded);
      // and after it the wall alone
      expect(laid.slice(coded.length).filter((l) => l.kind === 'shape' && l.what !== 'disc'), `${open}`).toEqual([]);
    }
    // a Runner's ring by LR277 (the top and the bottom) lays none of it: its gates are the sheet's pictures
    const upDown = laidFor([{ dir: -HALF_TURN / 2, open: false }, { dir: HALF_TURN / 2, open: true }]);
    expect(upDown.filter((l) => l.kind === 'shape' && l.what !== 'disc')).toEqual([]);
    expect(pictures(upDown, 'ring_gate').length).toBe(3);
  });
});
