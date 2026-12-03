// The painter of the three solid props of land 1 (game-plan/BALANCE-feel.md l.316 to l.318; work/SAMPLE-MAP.md
// 3.2, P10): a broken pillar, a standing stone or a stump for a Small solid, a round tower's ruin or a mound
// of rubble for a Medium one, a run of ruined wall for a Long one. One solid is one painted picture over the
// plan's contact shadow, with its ground pivot on the place the rules hold. Which of a class's pictures a
// solid wears is read from its id, so it never changes; a wall wears the picture painted nearest the way its
// spine runs, turned by what is left. It reads the item and the moment and changes nothing; it keeps nothing
// between two pictures.
import type { WorldItem, WorldPainter, WorldSink } from '../../contracts/world';
import { ANY, frameInfo, paint, register, unregister } from '../index';
import { CLEARED, SOLID_SHADOW } from './look';
import made from './solids.json';
import { shadowOf } from './things';

/** One row of solids.json (assets-src/floor-la1/solids.py). */
export interface SolidRow {
  readonly frame: string;
  /** The class of the rules: small, medium, long. */
  readonly class: string;
  /** How wide (a wall: how long) its painted body is, in L: the rules' own size. */
  readonly bodyL: number;
  /** A wall: the way it was painted to run, an angle of the screen in degrees (x to the right, y down), 0 to 180. */
  readonly angleDeg?: number;
}

export const SOLIDS: readonly SolidRow[] = made.solids;
export const SOLIDS_PACK: string = made.pack;
export const SOLID_CLASSES_PAINTED: readonly string[] = [...new Set(SOLIDS.map((s) => s.class))];

const WHITE = 0xffffff;
const HALF_TURN = Math.PI;
const DEG = Math.PI / 180;

/** A wall as it can be laid: a painted frame, mirrored or not, and the way it then runs (radians, 0 to a half turn). */
interface Way { readonly row: SolidRow; readonly mirror: boolean; readonly angle: number }

/** Every way a class's walls can be laid: each painted frame as it is, and mirrored left to right. */
function waysOf(rows: readonly SolidRow[]): readonly Way[] {
  const ways: Way[] = [];
  for (const row of rows) {
    const a = (row.angleDeg ?? 0) * DEG;
    ways.push({ row, mirror: false, angle: a });
    ways.push({ row, mirror: true, angle: HALF_TURN - a });
  }
  return ways;
}

/** How far `to` lies from `from` round the half turn, in radians, from minus a quarter turn to a quarter turn. */
export function turnBetween(from: number, to: number): number {
  const d = (to - from) % HALF_TURN;
  const half = HALF_TURN / 2;
  return d > half ? d - HALF_TURN : d < -half ? d + HALF_TURN : d;
}

/** The way to lay a wall whose spine runs at `angle` (radians): the nearest painted way and the turn left over. */
export function wayFor(ways: readonly Way[], angle: number): { way: Way; turn: number } {
  let best = ways[0]!;
  let turn = turnBetween(best.angle, angle);
  for (const w of ways) {
    const t = turnBetween(w.angle, angle);
    if (Math.abs(t) < Math.abs(turn)) { best = w; turn = t; }
  }
  return { way: best, turn };
}

/**
 * Addendum 009 (kit/addenda/009-a-lords-ring.md, rule 3): the tick a lord's lock cleared this solid, where the
 * scene's item carries it (the lead, Dec 3, 2026, 3:10 AM MT: "the show reads `clearedAt` from the item of
 * the list"). Absent: it stands.
 */
function clearedAtOf(item: WorldItem): number | undefined {
  return (item as WorldItem & { readonly clearedAt?: number }).clearedAt;
}

/**
 * How much of a solid is left at a moment: 1 while it stands; from the tick it was cleared it sinks to its
 * foot and fades over CLEARED.ticks; 0 after, and it is not drawn. No flash, no ring, no colour of danger.
 */
export function leftOf(item: WorldItem, now: number): number {
  const at = clearedAtOf(item);
  if (at === undefined) return 1;
  const gone = (now - at) / CLEARED.ticks;
  return gone <= 0 ? 1 : gone >= 1 ? 0 : 1 - gone;
}

function painterOf(rows: readonly SolidRow[]): WorldPainter {
  const ways = waysOf(rows);
  const walls = rows.some((r) => r.angleDeg !== undefined);
  return (item: WorldItem, sink: WorldSink): void => {
    const left = leftOf(item, sink.now ?? 0);
    if (left <= 0) return;
    let row = rows[item.id % rows.length]!;
    let mirror = false;
    let rot = 0;
    let spin = 0;
    if (walls) {
      spin = Math.atan2(item.y2, item.x2);
      const laid = wayFor(ways, spin);
      row = laid.way.row; mirror = laid.way.mirror; rot = laid.turn;
    }
    const f = frameInfo(row.frame);
    if (!f) return;
    shadowOf(sink, item.x, item.y, row.bodyL, SOLID_SHADOW.wide, spin, left);
    // The size in L and the anchor are the pack's; a cleared solid is drawn lower by the share that is left.
    sink.picture(row.frame, item.x, item.y, mirror ? -f.wL : f.wL, f.hL * left, rot, WHITE, left, f.ax, f.ay);
  };
}

function byClass(): ReadonlyMap<string, readonly SolidRow[]> {
  const out = new Map<string, SolidRow[]>();
  for (const s of SOLIDS) out.set(s.class, [...(out.get(s.class) ?? []), s]);
  return out;
}

/** Name the painters of the solids for as long as their pack stands (`paint` of src/world/index.ts). */
export function paintSolids(): void {
  for (const [cls, rows] of byClass()) paint(SOLIDS_PACK, 'solid', cls, ANY, painterOf(rows));
}

/** Name them outright, with no pack (a test). */
export function registerSolids(): void {
  for (const [cls, rows] of byClass()) register('solid', cls, ANY, painterOf(rows));
}

/** Take them back (a test). */
export function unregisterSolids(): void {
  for (const cls of byClass().keys()) unregister('solid', cls, ANY);
}
