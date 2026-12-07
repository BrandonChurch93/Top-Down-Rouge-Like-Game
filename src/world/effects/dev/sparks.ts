// THE STORM LINE'S SPARKS, TWO OFFERS OF A SHEET: NOTHING OF THEM IN THE GAME (the lead's rulings of Dec 6, 2026,
// 9:28 PM MT: "one more sheet before any wiring: smaller, fewer and uneven, laid where the rule lays them ..., the
// knight and horse never under a white middle", and 9:37 PM MT: "todays rim crackles for the comparison, your
// smaller uneven ones inside the reach held off knight and horse, and the sparks at the foes named as a stand-in
// of the Shock mark"). The game's painter (mutations.ts, stormSparks) is not touched; the dev page names one of
// these for the look `mutation_storm` where a still's job asks for it (dev.ts, sparksAs).
//
// Both read the item as the game's does (x, y = the knight; size = the scan's reach; t = the share of the shown
// life; id = the scan's own) and the sink's settings; no clock of the wall, no random number. The Thunder Bell's
// strike is the piece, as today.
//
//   `small`  three or four crackles by the scan's id, each a part of the size the pack holds, of unlike sizes,
//            unlike turns and unlike places, wholly inside the reach on the arc that runs from his one hand down
//            under him to the other; each begins at its own share of the life and snaps out (not a crown at once:
//            the scene lists a scan's circle for the life of a burst, model.ts keptAfter, which is longer than
//            the time from one scan to the next, so today's crown stands the whole gallop through);
//            none laid where its box would touch the box of his picture or of his bar.
//   `foes`   one crackle on each living foe whose ground point the scan reaches (the places are handed by the
//            page from the state at the scan's tick: the scan's item carries no foe's place today), on its chest,
//            a little under the body's width; none laid where its white middle would touch the box of his picture or of his bar. A
//            STAND-IN of the Shock mark of the plan (status.ts l.13: the painted status marks wait on Brandon's
//            reference).
import type { WorldItem, WorldPainter, WorldSink } from '../../../contracts/world';
import { flareLaid } from '../flare';
import { BELL_PART } from '../open';
import { shareOf } from '../steel';
import type { FrameBook, SettingsOf } from '../steel';

const TURN = Math.PI * 2;
const WHITE = 0xffffff;

/** A foe the scan reached: its id, its ground point and its radius of the rules, in L. */
export interface SparkFoe { readonly id: number; readonly x: number; readonly y: number; readonly r: number }

/**
 * What the still's job hands the page (never typed here). `keep`: the box of the knight's picture about his
 * ground point as it was measured on a drawn still of this main, in L: half its width, how far it stands up,
 * how far down; then the bar under him: half its width and how far down it ends. `paint`: the share of the
 * paint where the added light is not laid (the lead's ruling of 9:28 PM for the sparks: 0.7).
 */
export interface SparkWords { readonly way: 'small' | 'foes'; readonly keep: readonly number[]; readonly paint: number; readonly foes: readonly SparkFoe[] }

// PICKS of the two offers: shares, counts and parts of a turn. None is a number of the game.
export const SPARK_TRIAL = {
  /** `small`: so many crackles, the fewer or the more by the scan's id. */
  count: [3, 4],
  /** `small`: a crackle is between these shares of the size the pack holds it. */
  scale: [0.3, 0.46],
  /** `small`: the arc they stand on, in parts of a turn from his right hand (the picture's y runs down: the arc runs under him). */
  arc: [-0.04, 0.54],
  /** `small`: a crackle keeps to its own slot of the arc by this share of the slot (the rest is its unevenness). */
  slot: 0.7,
  /** `small`: its middle lies between this share of the way to the rim and the whole way (the crackle wholly inside). */
  ringFrom: 0.72,
  /** `foes`: a crackle is this many of the body's radius wide, and at the most this share of the size the pack holds it; its middle this many radii above the ground point. */
  foeWide: 1.8, foeMost: 0.5, foeUp: 1.3,
  /** `foes`: the share of a crackle's box held off him (a PICK for its white middle; the sheet's script measures on the drawn still that no white middle lies on him). */
  core: 0.45,
  /** A crackle begins within this share of the shown life (by its own number) and lasts this share of it. */
  begin: 0.6, lasts: 0.3,
  /** It is this share of its size where it begins and whole at its end; from this share of its own life it goes out. */
  from: 0.8, fadeFrom: 0.35,
  /** Paint and added light under `flashing` on. */
  body: 0.5, glow: 0.8,
} as const;

function clamp01(v: number): number { return v < 0 ? 0 : v > 1 ? 1 : v; }

/** Whether the box about (x, y) of the half width `h` touches the knight's picture or his bar (x, y in L about his ground point). */
function onKnight(x: number, y: number, h: number, keep: readonly number[]): boolean {
  const [half = 0, up = 0, down = 0, barHalf = 0, barDown = 0] = keep;
  const body = Math.abs(x) - h < half && y - h < down && y + h > -up;
  const bar = Math.abs(x) - h < barHalf && y - h < barDown && y + h > down;
  return body || bar;
}

export function sparkTrial(book: FrameBook, settings: SettingsOf, words: () => SparkWords): WorldPainter {
  return (item: WorldItem, sink: WorldSink): void => {
    if (!(item.size > 0)) return;
    const f = book(`${BELL_PART}/strike`);
    if (!f || !(f.wL > 0)) return;
    const w = words();
    const T = SPARK_TRIAL;
    const t = clamp01(item.t);
    const bright = Math.min(1, settings(sink).brightness);
    const id = Number(item.id) || 0;
    const lay = (x: number, y: number, k: number, n: number, first: boolean): void => {
      // its own life inside the scan's: begun at its own share, a snap that goes out
      // the first of a scan snaps on the scan's own tick (its sound is of that tick); the others each at its own share
      const begin = first ? 0 : T.begin * shareOf(id, 50 + n);
      const u = (t - begin) / T.lasts;
      if (u < 0 || u >= 1) return;
      const alpha = (1 - clamp01((u - T.fadeFrom) / (1 - T.fadeFrom))) * bright;
      if (alpha <= 0) return;
      const v = 1 - u;
      const grow = k * (T.from + (1 - T.from) * (1 - v * v * v));
      const rot = shareOf(id, 40 + n) * TURN;
      const sx = f.wL * grow * (shareOf(id, 60 + n) < 0.5 ? 1 : -1), sy = f.hL * grow;
      const light = flareLaid(sink);
      sink.picture(`${BELL_PART}/strike`, x, y, sx, sy, rot, WHITE, alpha * (light ? T.body : w.paint), f.ax, f.ay, false);
      if (light) sink.picture(`${BELL_PART}/strike`, x, y, sx, sy, rot, WHITE, alpha * T.glow, f.ax, f.ay, true);
    };
    if (w.way === 'foes') {
      let some = false;
      for (const foe of w.foes) {
        const k = Math.min(T.foeMost, (T.foeWide * foe.r) / f.wL);
        const half = (Math.max(f.wL, f.hL) * k) / 2;
        const x = foe.x, y = foe.y - T.foeUp * foe.r;
        // its white middle (`core` of its box) never on him or his bar; its thin outer rays may cross his outline
        if (onKnight(x - item.x, y - item.y, half * T.core, w.keep)) continue;
        lay(x, y, k, foe.id, !some);
        some = true;
      }
      return;
    }
    const n = shareOf(id, 0) < 0.5 ? T.count[0] : T.count[1];
    let some = false;
    for (let i = 0; i < n; i++) {
      const k = T.scale[0] + (T.scale[1] - T.scale[0]) * shareOf(id, 20 + i);
      const half = (Math.max(f.wL, f.hL) * k) / 2;
      const a = (T.arc[0] + ((i + (1 - T.slot) / 2 + T.slot * shareOf(id, 10 + i)) / n) * (T.arc[1] - T.arc[0])) * TURN;
      const most = item.size - half;
      if (!(most > 0)) continue;
      let ring = most * (T.ringFrom + (1 - T.ringFrom) * shareOf(id, 30 + i));
      // held off him: out along its own way as far as the rim lets it; where it still touched him it is not laid
      if (onKnight(Math.cos(a) * ring, Math.sin(a) * ring, half, w.keep)) ring = most;
      if (onKnight(Math.cos(a) * ring, Math.sin(a) * ring, half, w.keep)) continue;
      lay(item.x + Math.cos(a) * ring, item.y + Math.sin(a) * ring, k, i, !some);
      some = true;
    }
  };
}
