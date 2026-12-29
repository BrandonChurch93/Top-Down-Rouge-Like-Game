// A LANE'S TEETH (Castellan Vane's V3 Pike Wall; numbers.ts, TEETH, PICK 76). ONE CHILD THAT CAN BE LEFT
// OUT: paint.ts asks it of a lane's tell that carries the word, OVER the lane's own fill and front, and
// where it says no (or where it is taken out) the lane wears what every lane without the word wears.
//
// THE PLAN: game-plan/ENEMIES-lords.md l.86 (V3): "Tell: Stampede lane silhouette in two segments, 1.25 s.
// The fill slides from the wide gap outward to the rim, with short iron teeth ticking upward inside it. The
// gap stays clear"; game-plan/GAME-PLAN-settings.md l.137: "Every pale line is `Bright interior motion` at
// full strength, with the dark surround ... All of it lies inside the two edge lines"; l.103 (Reduce
// Motion): "a steady positional step at 0%, 50% and 90% of the authored tell".
//
// A TOOTH is one pale triangle, its tip up the screen whatever the lane's way, laid after a dark triangle
// that holds it with the surround's breadth about it on every side (the pale one grown as a true offset: the
// same triangle about the same inner middle, larger by the surround over its inner radius). Whole, its
// middle stands on the lane's middle line. It comes up from its foot, its proportions kept, while the
// fill's head runs TEETH.riseOf of a step on, from the moment the head's line and its surround are past the
// whole tooth and its surround (no tooth stands on the head's line: the first sheet's close showed one as a
// dark speck on it): so the teeth tick up one after another behind the head, none ahead of it, and all
// stand whole at the tell's end (the head ends beyond the lane's far end, and the last tooth stands half a
// step short of it; where a lane's paint ends too near its far end for both, the teeth come up sooner).
// It reads no clock: the head stands at the tell's share alone, where paint.ts, laneFront lays the fill's.
// A SOFT EDGE (the fault of the teeth's first sheet: the slanting sides a stair of whole px at 300 percent):
// on a sink that names its px each of a tooth's two triangles is laid as the blade's leaves are (facing.ts,
// `leaf`, FACING.tones: the lead's ruling of Dec 6, 2026, 12:32 AM MT for the blade; for the teeth my pick):
// the same triangle about its own inner middle, its sides one after another across one px about the true
// side. A tooth still so low that its innermost leaf would be no shape is one `tri` a colour.
// It never throws.
import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { FACING, leaf, leafFits } from './facing';
import { cutting } from './hole';
import { TEETH, chevronStep } from './numbers';
import { laneFrame, type Card, type Lay } from './shapes';

/** How a lane's tell wears its teeth: `stepped`, Reduce Motion: those stand that are whole at the step the tell has reached. */
export interface TeethAsk { readonly stepped: boolean }

/** Where the teeth are laid with a soft edge: the sink (it names its px), and the two colours as 0xRRGGBB. */
export interface TeethSoft { readonly sink: WorldSink & Pick<PictureSink, 'part'>; readonly dark: number; readonly pale: number }

/** How the word of an item's `mark` asks the teeth, or null where it asks none (a word with a part after it that is not known asks none). */
export function teethAsk(mark: string | undefined, reduce: boolean): TeethAsk | null {
  return mark === TEETH.word ? { stepped: reduce } : null;
}

const UP = -Math.PI / 2;
const PIKE = 'body-la1-castellan-vane-pikes/stand-1';
// How near a whole number a count of steps may fall short and still be that number: the rounding of a quotient.
const COUNT_SLACK = 1e-9;

/** How far a place lies from a lane's middle line, between its two ends. */
function fromLine(x: number, y: number, ux: number, uy: number, len: number): number {
  const along = Math.min(len, Math.max(0, x * ux + y * uy));
  return Math.hypot(x - ux * along, y - uy * along);
}

/**
 * A lane's teeth at the share `p` of its tell (0 to 1), laid through `dark` (the dark rim's colour at full
 * strength) and `pale` (the bright colour at full strength). `under`: how far the lane's fill is grown past
 * the card (paint.ts, laneFront: the head's travel is read with it); `inside`: how far from the lane's
 * middle line the paint inside its two edge lines reaches; `surround`: the dark's breadth about a tooth;
 * `behind`: how far behind the head the rear of its line's surround lies; `soft`: where the two triangles
 * are laid with a soft edge (none: one `tri` each through `dark` and `pale`).
 * False, and nothing laid, where the lane can hold no teeth: no breadth, no whole step, a place that is no
 * number, or a whole tooth with its surround that would not lie inside the two edge lines.
 */
export function laneTeeth(card: Extract<Card, { kind: 'lane' }>, p: number, dark: Lay, pale: Lay, under: number, inside: number, surround: number, behind: number, ask: TeethAsk, soft: TeethSoft | null = null): boolean {
  const { x, y, x2, y2, r } = card;
  if (!(r > 0) || !Number.isFinite(r) || !Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(x2) || !Number.isFinite(y2)) return false;
  if (!(surround >= 0) || !(behind >= 0) || !Number.isFinite(under) || !Number.isFinite(inside)) return false;
  const { len, turn, reach } = laneFrame(card);
  const breadth = r * 2;
  const step = TEETH.stepOf * breadth;
  const whole = TEETH.highOf * breadth;
  const base = TEETH.baseOf;
  const rise = TEETH.riseOf * step;
  if (!(step > 0) || !(whole > 0) || !(base > 0) || !(rise > 0) || !Number.isFinite(len) || !Number.isFinite(turn)) return false;
  const count = Math.floor(len / step + COUNT_SLACK);
  if (!(count > 0) || !Number.isFinite(count)) return false;
  const ux = Math.cos(turn);
  const uy = Math.sin(turn);
  // The dark triangle about a pale one of the height `h`: the pale one's inner radius is h * inner, and the
  // dark one is the same triangle larger by (inner radius + surround) over the inner radius, its base the
  // surround below the pale one's.
  const leg = Math.hypot(1, base / 2);
  const inner = base / (base + leg * 2);
  const grown = (h: number): number => (h * inner + surround) / (h * inner);
  // A whole tooth with its surround lies inside the two edge lines, at the first place and at the last: else none.
  const k = grown(whole);
  const tipY = whole / 2 + surround - whole * k;
  const footY = whole / 2 + surround;
  const halfBase = (whole * base * k) / 2;
  const corners = [[0, tipY], [-halfBase, footY], [halfBase, footY]] as const;
  for (const at of [step / 2, step * (count - 0.5)]) {
    const cx = ux * at;
    const cy = uy * at;
    for (const [dx, dy] of corners) {
      if (!(fromLine(cx + dx, cy + dy, ux, uy, len) <= inside)) return false;
    }
  }
  // How far down the lane's way a whole tooth with its surround reaches from its place (a tooth coming up
  // lies inside the whole one's surround: the same foot, the same shape, smaller).
  let ahead = 0;
  for (const [dx, dy] of corners) ahead = Math.max(ahead, dx * ux + dy * uy);
  // The head of the fill, along the lane from its first end (paint.ts, laneFront): from the painted back end
  // to the painted far end. Reduce Motion: where it stands at the step the tell has reached.
  const share = p > 0 ? (p < 1 ? p : 1) : 0;
  const out = reach + under;
  const head = -out + (ask.stepped ? chevronStep(share) : share) * (len + out * 2);
  // A tooth begins once the head's line with its surround is past the whole tooth with its own; sooner
  // where the head's travel past the last tooth is too short for that and the rise: all stand whole at the end.
  const lag = Math.max(0, Math.min(behind + ahead, len + out - step * (count - 0.5) - rise));
  const sink = soft?.sink;
  const iron = sink?.part && frameInfo(PIKE);
  for (let i = 0; i < count; i++) {
    const at = step * (i + 0.5);
    const up = (head - lag - at) / rise;
    // Reduce Motion: a tooth stands whole or not at all (no stub standing still through a step).
    if (!(up > 0) || (ask.stepped && up < 1)) break;
    const high = whole * (up < 1 ? up : 1);
    const scale = grown(high);
    if (!Number.isFinite(scale)) continue;
    const mx = x + ux * at;
    const foot = y + uy * at + whole / 2;
    const tall = high * scale;
    const px = soft ? soft.sink.pixelL : undefined;
    // The pale one is the smaller: where its innermost leaf is a shape, the dark one's is.
    if (soft && leafFits(high, high * base, FACING.tones, px)) {
      leaf(soft.sink, mx, foot + surround - tall / 2, UP, tall, high * base * scale, soft.dark, 1, FACING.tones, px);
      leaf(soft.sink, mx, foot - high / 2, UP, high, high * base, soft.pale, 1, FACING.tones, px);
    } else {
      dark('tri', mx, foot + surround - tall / 2, tall, high * base * scale, UP);
      pale('tri', mx, foot - high / 2, high, high * base, UP);
    }
    // Only the centre iron of Vane's five-pike row. Step the crop at the
    // shoulder: the pale tooth is 5.5 units wide at depth 11, 9.5 at 19.
    if (sink?.part && iron?.w === 51 && iron.h === 123) {
      const u = high / 30;
      const cy = foot - 11*u;
      if (u >= .7*(px ?? 0) && !cutting(sink, mx, cy, 9*u)) {
        sink.part(PIKE, mx, cy, iron.w*u, iron.h*u, 0, 0xffffff, 1, 25/iron.w, 10/iron.h,
          false, mx-2*u, cy-8*u, mx+2*u, cy);
        sink.part(PIKE, mx, cy, iron.w*u, iron.h*u, 0, 0xffffff, 1, 25/iron.w, 10/iron.h,
          false, mx-4*u, cy, mx+4*u, cy+8*u);
      }
    }
  }
  return true;
}
