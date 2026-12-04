// WHAT THE MAP WALL'S AND THE GATES' PAINTERS LAY, for the measure the lead asked on Dec 4, 2026, 1:09 PM MT:
// "the count of opaque pixels of the wall's or gate's picture that lie INSIDE the ground's bounds, and the
// deepest reach in px and in L", land 1's wall sets, each side and each gate, in the four windows. The scene
// lists the map's walls and gates after the marks and under every body (R99); that stands only if no wall's
// or gate's picture covers ground a body can stand on.
//
//   WR_PACK=/tmp/walls/public/assets/la1/pack.json WR_OUT=out/work/floors/wall-reach \
//     npx vitest run -c tests/world/floors/dev/wall-reach.config.ts
//   python3 tests/world/floors/wall_reach.py out/work/floors/wall-reach <the pack's folder>
//
// This tool runs the game's own painters (src/world/floors/walls.ts: mapWall's wallPainter and gatePainter)
// on the walls and gates of land 1's two walled shapes, as the scene lists them (a wall: its middle past the
// bound by half its depth, half its run, the legal ground on it; a gate: the rules' capsule, its flat face on
// the bound), with a made pack of land 1 held, and writes every picture and box they lay with its place in L;
// the script beside it reads each picture's alpha from the pack's own sheets and counts. No size of the game
// is typed here: the ground is the plan's (courtyard_size_L, bridge_width_L), the gates are the plan's
// (escape_gate_width_L, bridge_escape_gate_spacing_L), the windows are config/showcase.json's by the plan's
// view rule, the wall's depth is the scene's own (kinds.ts, mapWallDepthL).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { it } from 'vitest';
import config from '../../../../config/showcase.json';
import type { WorldItem, WorldSink } from '../../../../src/contracts/world';
import { visibleArea } from '../../../../src/core/window';
import { settingNumber } from '../../../../src/data/settings';
import { MAP_GATE, MAP_WALL, blankItem, mapWallDepthL } from '../../../../src/scenes/level/kinds';
import type { Bounds } from '../../../../src/sim/contract/types';
import { WALLS_PART, gateIsPainted, gatePainter, wallPainter, sideOf, type WallSide } from '../../../../src/world/floors/walls';
import { drop, hold } from '../../../../src/world/sheets/pack';

interface Laid { map: string; of: string; by: string; kind: 'picture' | 'box'; frame: string; x: number; y: number; sx: number; sy: number; ax: number; ay: number; colour: number; alpha: number }

function sinkOf(laid: Laid[], map: string, of: string, by: string): WorldSink {
  return {
    add: (shape: string, x: number, y: number, sx: number, sy: number, _rot: number, colour: number, alpha: number) => { laid.push({ map, of, by, kind: 'box', frame: shape, x, y, sx, sy, ax: 0.5, ay: 0.5, colour, alpha }); },
    picture: (name: string, x: number, y: number, sx: number, sy: number, _rot: number, tint: number, alpha: number, ax = 0.5, ay = 0.5) => { laid.push({ map, of, by, kind: 'picture', frame: name, x, y, sx, sy, ax, ay, colour: tint, alpha }); },
    now: 0,
  } as unknown as WorldSink;
}

/** A wall as the scene lists it (src/scenes/level/model.ts, mapWalls): all of it outside, its inner side on the bound. */
function wall(side: WallSide, b: Bounds, deep: number, from: number, to: number): WorldItem {
  const along = side === 'y0' || side === 'y1';
  const out = side === 'x0' || side === 'y0' ? -1 : 1;
  const face = b[side]!;
  const mid = (from + to) / 2, half = (to - from) / 2;
  return Object.freeze({ ...blankItem(), kind: 'solid', look: MAP_WALL, id: 0, x: along ? mid : face + out * deep / 2, y: along ? face + out * deep / 2 : mid, x2: along ? half : 0, y2: along ? 0 : half, size: deep / 2, bounds: b }) as unknown as WorldItem;
}

/** A gate as the rules hold it (src/sim/field/solids.ts, edgeOf): a capsule past the bound, its flat face on it. */
function gate(side: WallSide, b: Bounds, at: number, r: number, width: number): WorldItem {
  const along = side === 'y0' || side === 'y1';
  const out = side === 'x0' || side === 'y0' ? -1 : 1;
  const off = b[side]! + out * r;
  const half = width / 2;
  return Object.freeze({ ...blankItem(), kind: 'solid', look: MAP_GATE, id: 0, x: along ? at : off, y: along ? off : at, x2: along ? half : 0, y2: along ? 0 : half, size: r }) as unknown as WorldItem;
}

it('writes what the wall\'s and the gates\' painters lay on land 1\'s two walled shapes', () => {
  const out = process.env.WR_OUT ?? 'out/work/floors/wall-reach';
  const packFile = process.env.WR_PACK ?? '/tmp/walls/public/assets/la1/pack.json';
  const pack = JSON.parse(readFileSync(packFile, 'utf8'));
  mkdirSync(out, { recursive: true });
  const deep = mapWallDepthL();
  const width = settingNumber('escape_gate_width_L');
  const spacing = settingNumber('bridge_escape_gate_spacing_L');
  const court = settingNumber('courtyard_size_L') / 2;
  const bridge = settingNumber('bridge_width_L') / 2;
  const maps: { name: string; b: Bounds; walls: [WallSide, number, number][]; gates: [string, WallSide, number][]; stretch: [number, number] | null }[] = [
    { name: 'Walled Courtyard', b: { x0: -court, x1: court, y0: -court, y1: court },
      // The walls along y from corner to corner; those along x past each corner by the walls' depth (the scene's own).
      walls: [['y1', -court - deep, court + deep], ['y0', -court - deep, court + deep], ['x0', -court, court], ['x1', -court, court]],
      gates: [['the lower wall\'s gate', 'y1', 0], ['the upper wall\'s gate', 'y0', 0], ['the left wall\'s gate', 'x0', 0], ['the right wall\'s gate', 'x1', 0]], stretch: null },
    { name: 'Bridge', b: { x0: null, x1: null, y0: -bridge, y1: bridge },
      // One spacing of the gates about the start, and a spacing more to each side, so that the stretch counted is whole.
      walls: [['y1', -spacing * 1.5, spacing * 1.5], ['y0', -spacing * 1.5, spacing * 1.5]],
      gates: [['the lower rail\'s gate', 'y1', spacing / 2], ['the upper rail\'s gate', 'y0', 0]], stretch: [-spacing / 2, spacing / 2] },
  ];
  const laid: Laid[] = [];
  const said: Record<string, unknown>[] = [];
  hold(pack);
  try {
    const paint = wallPainter(WALLS_PART, { side: sideOf });
    const gates = gatePainter(WALLS_PART);
    for (const m of maps) {
      for (const [side, from, to] of m.walls) paint(wall(side, m.b, deep, from, to), sinkOf(laid, m.name, side, 'the wall\'s painter'));
      for (const [name, side, at] of m.gates) {
        const item = gate(side, m.b, at, deep / 2, width);
        const before = laid.length;
        gates(item, sinkOf(laid, m.name, name, 'the gate\'s painter'));
        said.push({ map: m.name, gate: name, side, at, painted_by_the_run: gateIsPainted(WALLS_PART, item), laid_by_the_gates_painter: laid.length - before });
      }
    }
  } finally {
    drop(pack);
  }
  // The same gates where no run paints them (a pack that holds no run of the wall): the coded opening.
  const coded = gatePainter('no-such-part');
  for (const m of maps) {
    for (const [name, side, at] of m.gates) coded(gate(side, m.b, at, deep / 2, width), sinkOf(laid, m.name, `${name}, coded`, 'the gate\'s painter, no run in the pack'));
  }
  const rule = { areaL2: settingNumber('view_area_L2'), minAspect: settingNumber('view_min_aspect'), maxAspect: settingNumber('view_max_aspect') };
  const windows: Record<string, unknown> = {};
  for (const [name, w] of Object.entries(config.windows)) {
    if (typeof w !== 'object') continue;
    const v = visibleArea(w.width, w.height, rule);
    windows[name] = { width: w.width, height: w.height, pxPerL: v.pxPerL, widthL: v.widthL, heightL: v.heightL };
  }
  writeFileSync(`${out}/laid.json`, JSON.stringify({
    made: 'npx vitest run -c tests/world/floors/dev/wall-reach.config.ts', pack: packFile, packPxPerL: pack.pxPerL, part: WALLS_PART, wallDepthL: deep, gateWidthL: width, spacingL: spacing,
    maps: maps.map((m) => ({ name: m.name, bounds: m.b, stretch: m.stretch, gates: m.gates.map(([name, side, at]) => ({ name, side, at })) })), gates: said, windows, laid,
  }));
}, 120000);
