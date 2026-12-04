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
import { visibleArea } from '../../../../src/core/window';
import { settingNumber } from '../../../../src/data/settings';
import { MAP_WALL_FOOT, WALLS_PART, gateIsPainted, gatePainter, wallFootPainter, wallPainter, sideOf } from '../../../../src/world/floors/walls';
import { drop, hold } from '../../../../src/world/sheets/pack';
import { gate, land1, sinkOf, wall, type Laid } from '../walled';

it('writes what the wall\'s and the gates\' painters lay on land 1\'s two walled shapes', () => {
  const out = process.env.WR_OUT ?? 'out/work/floors/wall-reach';
  const packFile = process.env.WR_PACK ?? '/tmp/walls/public/assets/la1/pack.json';
  const pack = JSON.parse(readFileSync(packFile, 'utf8'));
  mkdirSync(out, { recursive: true });
  const { deep, width, spacing, maps } = land1();
  const laid: Laid[] = [];
  const said: Record<string, unknown>[] = [];
  hold(pack);
  try {
    const paint = wallPainter(WALLS_PART, { side: sideOf });
    const feet = wallFootPainter(WALLS_PART, { side: sideOf });
    const gates = gatePainter(WALLS_PART);
    for (const m of maps) {
      for (const [side, from, to] of m.walls) paint(wall(side, m.b, deep, from, to), sinkOf(laid, m.name, side, 'the wall\'s painter'));
      // The foot: the same item with the form the scene lists it under the marks with (kit/REQUESTS.md R116).
      for (const [side, from, to] of m.walls) feet(wall(side, m.b, deep, from, to, MAP_WALL_FOOT), sinkOf(laid, m.name, side, 'the foot\'s painter'));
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
