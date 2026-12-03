// STAND-IN. The floors of the lands as stand-ins by code: one flat field in the land's own ground colour and,
// over it, a faint pattern fixed to the world, laid from the same unit shapes as the rest of the stand-in art.
//
// The ground colour of a land is the plan's own: the median ground of the land's picture, the table with the
// header "Median ground hex (Lum)" (game-plan/GAME-PLAN-settings.md l.212 to l.221), read from src/data
// (planTable). It is the colour the plan's danger marks were measured against (l.203 to l.210); the pattern
// over it is kept faint and is in no measure of the plan. What the pattern shows is the land in the plan's words
// (game-plan/SPINE.md l.62 to l.69). Every share, colour of a mark and count below says how a stand-in looks:
// none is a number of the game, and all end with the stand-in.
//
// The first land keeps the ground of Phase 1 (table.ts, the stand-in `level.ground`): it has no row here.
// The model gives the ground's item its land (`look`, the land's code) and the ground's row of table.ts lays
// the land's floor from here; a painter of src/world/ named for that land's ground takes its place.
import { mix32 } from '../../core/rng';
import { levels, planTable } from '../../data/index';
import type { SceneStandIn } from '../../contracts/level-scene';
import type { DrawItem } from './kinds';
import { GROUND_TILE_L } from './standin-style';
import type { PartSink, StaticShape } from './table';

/** The header of the plan's column that holds a land's median ground colour. */
const GROUND_COLUMN = 'Median ground hex (Lum)';

/** How a mark's place in its cell is taken. */
type Lay =
  /** Anywhere in the cell, turned any way. */
  | 'loose'
  /** Anywhere in the cell, nearly level (a ripple). */
  | 'level'
  /** On the cell's left edge and on its top edge: a joint of the paving. */
  | 'joints'
  /** At the cell's middle, upright. */
  | 'middle'
  /** The whole cell (a tile of tufts), mirrored or not. */
  | 'cell';

/** One mark of a floor's pattern. Lengths are shares of the pattern's cell. */
interface FloorMark {
  shapes: readonly StaticShape[];
  /** The colour it goes toward from the land's ground, and how far (0 the ground, 1 the colour itself). */
  toward: number;
  share: number;
  alpha: number;
  /** One cell in this many wears it. */
  every: number;
  lay: Lay;
  /** Its length from, to; its width as a share of its length. For 'joints': the line's width; for 'cell' unused. */
  from: number;
  to: number;
  wide: number;
  /** How many a cell that wears it holds. */
  count: number;
}

const BLACK = 0x000000;
const WHITE = 0xffffff;
const TUFTS: readonly StaticShape[] = ['tile0', 'tile1', 'tile2'];

const mark = (shapes: readonly StaticShape[], toward: number, share: number, alpha: number, every: number, lay: Lay, from = 1, to = 1, wide = 1, count = 1): FloorMark =>
  ({ shapes, toward, share, alpha, every, lay, from, to, wide, count });

/** The patterns, by the land's place in the plan's list (SPINE.md l.62 to l.69). Each is the land in its own words. */
const PATTERNS: readonly { what: string; marks: readonly FloorMark[] }[] = [
  // The first land: the ground of Phase 1 stays (table.ts).
  { what: '', marks: [] },
  {
    // "Cursed forest".
    what: 'a dark forest floor: leaf litter in two tones and dark roots lying every way',
    marks: [
      mark(TUFTS, BLACK, 0.4, 0.8, 1, 'cell'),
      mark(TUFTS, 0x6f8a52, 0.45, 0.7, 2, 'cell'),
      mark(['box'], BLACK, 0.45, 0.5, 1, 'loose', 0.3, 0.65, 0.05, 1),
    ],
  },
  {
    // "Sunken bog".
    what: 'a bog: dark still pools with a pale rim, and reeds',
    marks: [
      mark(['disc'], 0xb8b48a, 0.3, 0.4, 1, 'level', 0.34, 0.62, 0.62, 1),
      mark(['disc'], 0x16241f, 0.45, 0.6, 1, 'level', 0.3, 0.56, 0.6, 1),
      mark(TUFTS, 0x9aa05a, 0.5, 0.8, 1, 'cell'),
    ],
  },
  {
    // "Sun-bleached dunes and ruins".
    what: 'dunes: long level ripples in a darker and a paler sand, and scattered stones',
    marks: [
      mark(['box'], 0x7a4a24, 0.35, 0.5, 1, 'level', 0.5, 0.95, 0.03, 3),
      mark(['box'], WHITE, 0.3, 0.4, 1, 'level', 0.4, 0.8, 0.035, 2),
      mark(['disc'], 0x6a4426, 0.5, 0.7, 2, 'loose', 0.03, 0.07, 0.8, 2),
    ],
  },
  {
    // "Glacial ridge".
    what: 'snow and ice: pale drifts and thin blue cracks',
    marks: [
      mark(['disc'], WHITE, 0.55, 0.6, 1, 'level', 0.4, 0.8, 0.5, 1),
      mark(['box'], 0x3f5f92, 0.45, 0.55, 1, 'loose', 0.3, 0.7, 0.03, 2),
      mark(['diamond'], WHITE, 0.8, 0.7, 2, 'loose', 0.03, 0.06, 1, 2),
    ],
  },
  {
    // "Basalt, dark iron, embers".
    what: 'basalt slabs: dark joints in a square paving, and embers in them',
    marks: [
      mark(['box'], BLACK, 0.5, 0.6, 1, 'joints', 1, 1, 0.02, 1),
      mark(['box'], BLACK, 0.35, 0.6, 2, 'loose', 0.2, 0.45, 0.04, 1),
      mark(['disc'], 0xff7a1e, 0.9, 0.9, 1, 'loose', 0.02, 0.045, 1, 2),
    ],
  },
  {
    // "teal-green moss floor, silver-barked roots, bluebells, glowing toadstools".
    what: 'moss: paler tufts, silver roots, bluebells and small glowing toadstools',
    marks: [
      mark(TUFTS, 0x8fe0b0, 0.4, 0.8, 1, 'cell'),
      mark(['box'], 0xd4dde0, 0.4, 0.45, 2, 'loose', 0.3, 0.6, 0.05, 1),
      mark(['diamond'], 0x8492ff, 0.9, 0.9, 1, 'loose', 0.035, 0.06, 1, 3),
      mark(['disc'], 0xeeffd2, 0.9, 0.9, 2, 'loose', 0.025, 0.045, 1, 2),
    ],
  },
  {
    // "blue-grey paving with thin gold inlay" (ENEMIES-bosses.md l.807: "of circles and four-pointed stars").
    what: 'marble paving: square joints, and a thin gold inlay of circles and four-pointed stars',
    marks: [
      mark(['box'], 0x4a5670, 0.5, 0.7, 1, 'joints', 1, 1, 0.014, 1),
      mark(['edgeThin'], 0xe2bc55, 0.6, 0.5, 3, 'middle', 0.6, 0.6, 1, 1),
      mark(['diamond'], 0xe2bc55, 0.6, 0.55, 3, 'middle', 0.34, 0.34, 0.3, 2),
    ],
  },
];

/** The floor of one land. */
export interface LandFloor {
  /** The land's code, as src/data levels holds it ("LA2"). */
  land: string;
  /** The stand-in's stable id. */
  standIn: string;
  /** The ground colour: the plan's median for the land. */
  base: number;
  /** The plan's own figure of that colour's luminance, as its cell writes it. */
  planLuminance: number;
  what: string;
  marks: readonly FloorMark[];
}

function codeOf(land: { code?: string; number: number; name: string }): string {
  if (!land.code) throw new Error(`The land ${land.number} (${land.name}) of src/data levels has no code`);
  return land.code;
}

/** The plan's median ground of a land: the colour and the luminance its cell gives. Throws by name. */
export function planGround(code: string): { colour: number; luminance: number } {
  const table = planTable('GAME-PLAN-settings').tables.find((t) => t.header.includes(GROUND_COLUMN));
  if (!table) throw new Error(`The plan's settings file has no table with the column "${GROUND_COLUMN}" (game-plan/GAME-PLAN-settings.md l.212)`);
  const column = table.header.indexOf(GROUND_COLUMN);
  const row = table.rows.find((r) => r[0]!.startsWith(`${code} `));
  if (!row) throw new Error(`The plan's table of median grounds has no row for the land "${code}"`);
  const cell = row[column]!;
  const hex = /#([0-9a-fA-F]{6})/.exec(cell);
  const lum = /\(([0-9.]+)\)/.exec(cell);
  if (!hex || !lum) throw new Error(`The median ground of "${code}" reads "${cell}": a colour as #RRGGBB and a luminance in brackets were expected`);
  return { colour: parseInt(hex[1]!, 16), luminance: Number(lum[1]) };
}

/** The code of the land that keeps the ground of Phase 1: the first of the plan's list. */
export const FIRST_LAND = /* @__PURE__ */ (() => codeOf(levels[0]!))();

/** The floors of this file: every land of the data after the first, in the plan's order. */
export const LAND_FLOORS: readonly LandFloor[] = /* @__PURE__ */ (() => levels.slice(1).map((land, i) => {
  const code = codeOf(land);
  const pattern = PATTERNS[i + 1];
  if (!pattern) throw new Error(`The stand-in floors hold no pattern for the land "${code}" (${land.name}), land ${land.number} of the data`);
  const ground = planGround(code);
  return { land: code, standIn: `level.ground.${code}`, base: ground.colour, planLuminance: ground.luminance, what: pattern.what, marks: pattern.marks };
}))();

/** True when this file draws the land's floor (every land but the first). */
export function hasLandFloor(code: string): boolean {
  return LAND_FLOORS.some((f) => f.land === code);
}

/** The floor of a land. Throws by name on a land with none. */
export function landFloor(code: string): LandFloor {
  const floor = LAND_FLOORS.find((f) => f.land === code);
  if (!floor) throw new Error(`There is no stand-in floor for the land "${code}": the floors are ${LAND_FLOORS.map((f) => f.land).join(', ')}; ${FIRST_LAND} keeps the ground of table.ts`);
  return floor;
}

/** The code of the land a state's level lies in ("LA2" for the land 2). Throws by name on a land the data lacks. */
export function landCodeOf(land: number): string {
  const row = levels.find((l) => l.number === land);
  if (!row) throw new Error(`src/data levels holds no land ${land}`);
  return codeOf(row);
}

/** The stand-ins of the floors, for the scene's list and STAND-INS.md once they are wired. */
export const LAND_STAND_INS: readonly SceneStandIn[] = /* @__PURE__ */ (() => LAND_FLOORS.map((f) => {
  const name = levels.find((l) => l.code === f.land)!.name;
  return {
    id: f.standIn,
    what: `the ground of ${name} (${f.land}): a flat field in the plan's median ground colour of the land, with ${f.what}, fixed to the world, endless, with no edge`,
    endsWhen: `the painted floor of ${f.land}; the painted part of src/world/ (the quality team) swaps in at the ground's row of src/scenes/level/table.ts`,
  };
}))();

const CHANNEL = 0xff;
/** A colour a share of the way from one to another, channel by channel. */
export function toward(from: number, to: number, share: number): number {
  let out = 0;
  for (const shift of [16, 8, 0]) {
    const a = (from >> shift) & CHANNEL;
    const b = (to >> shift) & CHANNEL;
    out |= Math.round(a + (b - a) * share) << shift;
  }
  return out;
}

const UNIT = 0x10000;
/** A share from 0 to 1 (never 1) out of a whole number: its low 16 bits. */
const unit = (n: number): number => (n & (UNIT - 1)) / UNIT;
const TAU = Math.PI * 2;
/** How far a 'level' mark may lean, in turns either way. A look of the stand-in. */
const LEAN = 0.03;

/** A whole number from a cell of the floor and a mark of it: the same cell gives the same number, with no random draw. */
function cellHash(ix: number, iy: number, salt: number): number {
  return mix32(mix32(mix32(ix) ^ Math.imul(mix32(iy), 31)) ^ Math.imul(salt + 1, 0x9e3779b1));
}

/** The marks of one cell of a land's floor. Every mark lies whole inside its cell, so none shows in part at the picture's edge before its cell is in it. */
function cell(floor: LandFloor, ix: number, iy: number, s: PartSink): void {
  const p = GROUND_TILE_L;
  const x0 = ix * p;
  const y0 = iy * p;
  floor.marks.forEach((m, k) => {
    const n = cellHash(ix, iy, k);
    if (n % m.every !== 0) return;
    const colour = toward(floor.base, m.toward, m.share);
    if (m.lay === 'cell') {
      const flip = (n >>> 8) & 1 ? -1 : 1;
      s.add(m.shapes[(n >>> 4) % m.shapes.length]!, x0 + p / 2, y0 + p / 2, p * flip, p, 0, colour, m.alpha);
      return;
    }
    if (m.lay === 'joints') {
      const w = m.wide * p;
      // Inside the cell: the line's own half width from the edge it marks.
      s.add(m.shapes[0]!, x0 + w / 2, y0 + p / 2, w, p, 0, colour, m.alpha);
      s.add(m.shapes[0]!, x0 + p / 2, y0 + w / 2, p, w, 0, colour, m.alpha);
      return;
    }
    for (let i = 0; i < m.count; i++) {
      const h = cellHash(ix, iy, k * 16 + i + 64);
      const g = mix32(h);
      const length = (m.from + (m.to - m.from) * unit(h)) * p;
      const width = length * m.wide;
      const shape = m.shapes[(h >>> 20) % m.shapes.length]!;
      if (m.lay === 'middle') {
        // The inlay: a ring to its radius, or a star of two long points crossed.
        const size = shape === 'edgeThin' ? length / 2 : length;
        s.add(shape, x0 + p / 2, y0 + p / 2, shape === 'edgeThin' ? size : width, size, i * (Math.PI / 2), colour, m.alpha);
        continue;
      }
      const rot = m.lay === 'level' ? (unit(g) - 0.5) * 2 * LEAN * TAU : unit(g) * TAU;
      // The mark's reach from its middle, whichever way it is turned: it is kept that far inside the cell.
      const reach = Math.hypot(length, width) / 2;
      const room = p - 2 * reach;
      const x = x0 + reach + room * unit(g >>> 16);
      const y = y0 + reach + room * unit(mix32(g));
      // A disc is laid to its radius, a box and a diamond to their whole length.
      const half = shape === 'disc' ? 0.5 : 1;
      s.add(shape, x, y, length * half, width * half, rot, colour, m.alpha);
    }
  });
}

/**
 * The parts of a land's floor for the ground's item (`it.look` the land's code; `it.x2`, `it.y2` the view's
 * width and height, `it.x`, `it.y` its middle, as the model gives the ground): the flat field, a cell's width
 * past every edge, then the pattern of every cell the view touches.
 */
export function landFloorParts(it: DrawItem, s: PartSink): void {
  const floor = landFloor(it.look);
  const w = it.x2;
  const h = it.y2;
  const p = GROUND_TILE_L;
  s.add('box', it.x, it.y, w + 2 * p, h + 2 * p, 0, floor.base, 1);
  const x0 = Math.floor((it.x - w / 2) / p);
  const x1 = Math.floor((it.x + w / 2) / p);
  const y0 = Math.floor((it.y - h / 2) / p);
  const y1 = Math.floor((it.y + h / 2) / p);
  for (let iy = y0; iy <= y1; iy++) for (let ix = x0; ix <= x1; ix++) cell(floor, ix, iy, s);
}

/** The most parts one cell of a floor can hold: for the count of a picture's parts. */
export function mostPartsACell(floor: LandFloor): number {
  let n = 0;
  for (const m of floor.marks) n += m.lay === 'cell' ? 1 : m.lay === 'joints' ? 2 : m.count;
  return n;
}
