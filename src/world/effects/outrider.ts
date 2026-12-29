/**
 * THE OUTRIDER'S PENNANT AND THE GOLD RIBBON TO THE STANDARD (the Sand-Khan's Outrider Fork, Land 4).
 * game-plan/boss-cards/LA4-scorched-wastes.md l.157: "Each arm delivers one named Jackal Outrider (a Jackal Raider
 * carrying a small bronze pennant linked to the Khan's sun-disc standard by a thin, harmless gold tether-ribbon
 * that sags between them)"; l.151 (the call's recovery): "golden tether ribbons settle taut to the Outriders";
 * l.160: "never deals damage from the sand trails or tether-ribbons"; l.161: "1 snap (gold ribbon shatters in a
 * bright chime, Sand-Khan's standard dips violently forward)". game-plan/BALANCE-feel.md l.363, row PR15-2:
 * "tether spans actual standard-to-pennant endpoints (nominal ... at arrival); ... ribbon width; ... pennant art
 * ... Never freeze nominal length after bodies move."
 *
 * WHOSE: this file and its test are the knight's painter's, in the effects' painter's folder by his yes of
 * Dec 11, 2026, 6:54 PM MT (his terms: this file, tests/world/effects/outrider.test.ts, assets-src/fx-outrider/;
 * the door index.ts stays his). The laying is the scene's builder's (his yes of 6:58 PM MT to the words below).
 *
 * WHAT IT READS of the scene's two items, and nothing else (it changes nothing; it keeps no memory):
 *  - THE RIBBON AND ITS PENNANT, look `outrider_ribbon`, one for each living Outrider of the fork that stands
 *    (src/sim/boss/warlord-la4.ts, `riders`): x, y = the Outrider's ground point; size = its radius; x2, y2 = the
 *    standard's foot; t = how taut, 0 where it sags to 1 where it is taut; of `flags` the bit of Reduce Motion.
 *  - THE SNAP, look `outrider_snap`, one where an Outrider of the fork fell: x, y = where it fell; size, x2, y2 as
 *    above; id = the Outrider's; t = the share of the snap's life spent (the life: `outriderSnapS`); the same bit.
 * Nothing moves by the wall clock or by dice: the ribbon moves as the two bodies move and as `t` runs; the
 * snap's pieces turn each its own way by the Outrider's id (steel.ts, shareOf).
 *
 * THE MEASURES are the plan's row PR15-2, read by name from the data (src/data/plan-tables/BALANCE-feel.json):
 * the ribbon's width and the pennant's two sides, out of the row's own words. No number of the game is typed here.
 * THE LOOK (every line of OUTRIDER a PICK of this painter, a working look, each with the plan's line it fills).
 * The cloth uses the Khan's embroidery when present; the bronze silhouette stands in without the pack.
 * `vfx_brightness_pct` does not dim it: it tells of the rules (which body is an Outrider), as the marks do.
 * Under the player's `flashing` reduced or off it lays what it lays: it holds no flash and no added light.
 */
import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { planTable, settingNumber, settingWord } from '../../data/index';
import { edgeAndShadow } from '../bodies/plan';
import { REDUCE_MOTION } from './rings';
import { shareOf } from './steel';

/** The scene's kind of both items (the chain's and the kegs' kind: haulchain.ts, CHAIN_KIND) and their two looks. */
export const OUTRIDER_KIND = 'burst';
export const RIBBON_LOOK = 'outrider_ribbon';
export const SNAP_LOOK = 'outrider_snap';

/** The plan's row of the measures (game-plan/BALANCE-feel.md l.363). */
export const OUTRIDER_ROW = 'PR15-2';
/**
 * PICK O9 (l.161 "1 snap" names no length of the shatter): the snap's pieces are seen for the second the snapped
 * tether holds the opposite flank still (l.158, "pauses that opposite flank's guards"), by the card's own name:
 * no new time. To undo: another name here; the scene reads `outriderSnapS`.
 */
export const SNAP_LIFE_SETTING = 'sandkhan.fork_pause_s';
/** The snap's life in seconds, for the scene that reckons the item's `t` from the tick the Outrider fell. */
export function outriderSnapS(): number {
  return settingNumber(SNAP_LIFE_SETTING);
}

export const OUTRIDER = {
  /**
   * The fork delivers the Jackal behind a shield guard. Clear the guard's
   * head with the whole bronze cloth, not just the bar. Keep the foot in
   * the Jackal's silhouette and tie the ribbon and its snap to the same tip.
   * PICK O2 (PR15-2 "tether spans actual standard-to-pennant endpoints"; the standard's picture is not drawn and
   * the scene hands its foot): the ribbon ties to the standard as high over its foot as the pennant's tie stands
   * over the Outrider's, so a taut ribbon runs as the ground between the two runs. To undo, on the day the
   * standard's picture names where its disc is: a lift of its own in `outriderTies`.
   */
  staffFoot: 1, staffTop: 5.5,
  /** PICK O3 (l.157 "sags between them" names no depth): how deep the slack ribbon hangs in its middle, of its span. */
  sag: 0.12,
  /** PICK O4 (a bound of the work and the grain of the curve, no look of its own): a piece of the ribbon, in ribbon widths, and the most pieces laid. */
  piece: 5, most: 96,
  /**
   * PICK O5 (l.157 "gold" on the Scorched Wastes' pale sand, where gold alone is lost: the painter's reason): under
   * the gold lies the plan's dark, standing out past it on each side by this share of the plan's dark edge
   * (`edge_dark_L`, by name). The gold itself is as broad as the row's ribbon width.
   */
  edge: 0.5,
  /** PICK O6 (l.157 "bronze", no value in the plan): the cloth, the plan's gold this far toward the plan's dark. */
  bronze: 0.35,
  /**
   * PICK O10 (l.157 "a small bronze pennant": the cloth is the thing seen, not its wood): the staff and the bar
   * the cloth hangs from, this share of the ribbon's width broad. At the ribbon's whole width the bar stood
   * heavier than the cloth and the pennant read as a T (kit/FAULTS.md, one thing reads as another) on the sheet
   * of Dec 11, 2026 (the painter's own sheet, by eye; no test holds a look).
   */
  wood: 0.5,
  /**
   * PICK O7 (l.161 "shatters"): of each piece of the ribbon a share is left as a shard, the rest is the gap
   * between two: from `shardLeast` to `shardMost` of the piece, each shard its own by the Outrider's id.
   * PICK O8 (l.161): a shard turns by `shardTurn` of a turn over the snap's life, to one side or the other, and
   * falls the whole way to the ground under the line, each by a share of its own from `least` up: shards that
   * all turned and fell alike stood as a ruled row of strokes, a hatched mark (kit/FAULTS.md, one thing reads
   * as another), on the sheet of Dec 11, 2026, 7:07 PM MT.
   */
  shardLeast: 0.4, shardMost: 0.8, shardTurn: 0.25, least: 0.4,
} as const;

/** The measures of the row PR15-2, in L. */
export interface OutriderFacts {
  /** "... ribbon width". */
  readonly ribbonL: number;
  /** "... × ... pennant art": the cloth's length and its height at the staff. */
  readonly pennantLongL: number;
  readonly pennantHighL: number;
}

/** The row's measures out of its own words (the plan writes them in one cell of prose). Throws where the row or a word is gone. */
export function outriderFacts(): OutriderFacts {
  const row = planTable('BALANCE-feel').tables.flatMap((t) => t.rows).find((r) => r[0] === OUTRIDER_ROW);
  if (!row) throw new Error(`BALANCE-feel has no row ${OUTRIDER_ROW}`);
  const cell = row.join(' | ');
  const ribbon = /(\d+(?:\.\d+)?)\s*ribbon width/.exec(cell);
  const pennant = /(\d+(?:\.\d+)?)\s*×\s*(\d+(?:\.\d+)?)\s*pennant art/.exec(cell);
  if (!ribbon || !pennant) throw new Error(`The row ${OUTRIDER_ROW} names no ribbon width or no pennant art`);
  return { ribbonL: Number(ribbon[1]), pennantLongL: Number(pennant[1]), pennantHighL: Number(pennant[2]) };
}

/** What the scene hands of either item (src/contracts/world.ts, WorldItem). */
interface OutriderItem {
  readonly khanDisc?: Point | undefined;
  readonly ribbonTautAtBreak?: number | undefined;
  readonly id: number; readonly x: number; readonly y: number; readonly x2: number; readonly y2: number;
  readonly size: number; readonly t: number; readonly flags?: number;
  readonly state?: string | undefined;
}
interface Point { readonly x: number; readonly y: number }

/** Use the actual disc when the Khan's cut is present, otherwise the foot-based tie. */
export function outriderTies(item: Pick<OutriderItem, 'x' | 'y' | 'x2' | 'y2' | 'size' | 'state' | 'khanDisc'>): { pennant: Point; standard: Point } {
  const lift = item.size * OUTRIDER.staffTop;
  const standard = item.khanDisc ?? { x: item.x2, y: item.y2 - lift };
  // The ribbon stays slack even after the surviving Jackal starts chasing again.
  // Tip its staff away from the Khan only while the broken flank holds its feet.
  if (item.state === 'paused') {
    const staff = lift - item.size * OUTRIDER.staffFoot;
    const side = item.x < item.x2 ? -1 : 1;
    return { pennant: { x: item.x + side * .8 * staff, y: item.y - lift + .4 * staff }, standard };
  }
  return { pennant: { x: item.x, y: item.y - lift }, standard };
}

function rgb(word: string): number { return parseInt(word.replace('#', ''), 16); }
/** `share` of the way from one colour to another, a channel at a time (as bone.ts mixes). */
function mix(from: number, to: number, share: number): number {
  const ch = (s: number): number => Math.round(((from >> s) & 255) + (((to >> s) & 255) - ((from >> s) & 255)) * share);
  return (ch(16) << 16) | (ch(8) << 8) | ch(0);
}
const clamp01 = (n: number): number => (n > 0 ? (n < 1 ? n : 1) : 0);
const HALF_TURN = Math.PI;
/** How many shares of its own a shard draws of the Outrider's id: a count of this file, no number of the game. */
const SALTS = 4;

/** The colours every part is laid by, the plan's gold and dark by name, and how far the dark stands out past the gold (PICK O5). */
function paints(): { gold: number; dark: number; bronze: number; out: number } {
  const e = edgeAndShadow();
  /** The plan's gold (game-plan/LEAD-RULINGS.md l.259, in the data as `elite_rim_gold_rgb`; status.ts reads the same). */
  const gold = rgb(settingWord('elite_rim_gold_rgb'));
  return { gold, dark: e.darkRgb, bronze: mix(gold, e.darkRgb, OUTRIDER.bronze), out: (e.darkInsideL + e.darkOutsideL) * OUTRIDER.edge };
}

/** How many pieces a ribbon of this span is laid in (PICK O4). */
function piecesOf(long: number, facts: OutriderFacts): number {
  const n = Math.ceil(long / (facts.ribbonL * OUTRIDER.piece));
  return n < 1 ? 1 : n > OUTRIDER.most ? OUTRIDER.most : n;
}

// A second kill sheds only the two loose ends, never a new full link.
function brokenFlank(item: OutriderItem): boolean {
  return item.state === 'paused' || item.state === 'brokenFlank';
}

function missingMiddle(i: number, n: number): boolean {
  return Math.abs((i + .5) / n - .5) < .24;
}

function ribbonDepth(long: number, tension: number, still: boolean): number {
  const taut = still ? (tension >= 1 ? 1 : 0) : clamp01(tension);
  return long * OUTRIDER.sag * (1 - taut);
}

function sagAt(depth: number, u: number): number {
  return depth * 4 * u * (1 - u);
}

type RibbonSink = WorldSink & Pick<PictureSink, 'part'>;

// The gold sun stitched into the Khan's hanging sash, not the sword below.
// Step the cut in towards the point without squeezing the stitch at each row.
function cloth(sink: RibbonSink, tip: Point, facts: OutriderFacts): boolean {
  const key = 'field-la4/enemy_la4_sand_khan_of_the_jackals';
  const art = sink.part && frameInfo(key);
  if (!sink.part || !art || art.w !== 305 || art.h !== 320) return false;
  const w = facts.pennantLongL, h = facts.pennantHighL;
  for (let i = 0; i < 5; i++) {
    const half = w * .5 * (1 - (i + .5) / 5);
    sink.part(key, tip.x, tip.y, art.w*w/25, art.h*h/32, 0, 0xffffff, 1,
      155.5/art.w, 200/art.h, false, tip.x-half, tip.y+h*i/5, tip.x+half, tip.y+h*(i+1)/5);
  }
  return true;
}

/** The painter of the look `outrider_ribbon`: the ribbon from the standard to the pennant, then the pennant over it. */
export function outriderRibbon(facts: OutriderFacts = outriderFacts()): (item: OutriderItem, sink: RibbonSink) => void {
  const p = paints();
  return (item, sink): void => {
    // an item that is not whole lays nothing: no pennant without the place of its standard
    if (!Number.isFinite(item.x) || !Number.isFinite(item.y) || !Number.isFinite(item.size)) return;
    if (!Number.isFinite(item.x2) || !Number.isFinite(item.y2)) return;
    const ties = outriderTies(item);
    const S = ties.standard, P = ties.pennant;
    const dx = P.x - S.x, dy = P.y - S.y;
    const long = Math.hypot(dx, dy);
    if (long > 0 && Number.isFinite(long)) {
      // Under Reduce Motion the settle is a still change: it sags until it is taut.
      const still = ((item.flags ?? 0) & REDUCE_MOTION) !== 0;
      const depth = ribbonDepth(long, item.t, still);
      const broken = brokenFlank(item);
      const n = Math.max(broken ? 4 : 1, piecesOf(long, facts));
      /** The ribbon at a share of its way from the standard: the straight line, hung down the screen as a cloth hangs. */
      const at = (i: number): Point => {
        if (i <= 0) return S;
        if (i >= n) return P;
        const u = i / n;
        return { x: S.x + dx * u, y: S.y + dy * u + sagAt(depth, u) };
      };
      const pieces: { x: number; y: number; len: number; rot: number }[] = [];
      // The Jackal moves again before protection returns. Leave the two
      // loose ends visible until the Khan's Broken-Flank stand ends.
      for (let i = 0; i < n; i++) {
        if (broken && missingMiddle(i, n)) continue;
        const a = at(i), b = at(i + 1);
        pieces.push({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, len: Math.hypot(b.x - a.x, b.y - a.y), rot: Math.atan2(b.y - a.y, b.x - a.x) });
      }
      // the dark first, whole, then the gold over it: no dark lies over a piece of gold at a bend
      for (const q of pieces) sink.add('box', q.x, q.y, q.len, facts.ribbonL + 2 * p.out, q.rot, p.dark, 1);
      for (const q of pieces) sink.add('box', q.x, q.y, q.len, facts.ribbonL, q.rot, p.gold, 1);
    }
    // The pennant: its staff, a bar across the staff's top, and the cloth hung from the bar, its point down.
    // It stands where the ribbon has no length too (the Outrider on the standard's foot).
    // A first form, a cloth flying level from the staff's top away from the standard, stood in the ribbon's own
    // line at its end and the two read as one arrow from the Khan (kit/FAULTS.md, one thing reads as another)
    // on the painter's first sheet of Dec 11, 2026, and was dropped for this one. A `tri` is as long as its first
    // scale from its foot to its point and as broad as its second at its foot (src/scenes/level/shapes.ts).
    const staff = item.size * (OUTRIDER.staffTop - OUTRIDER.staffFoot);
    const foot = item.y - item.size * OUTRIDER.staffFoot;
    if (staff > 0) sink.add('box', (item.x + P.x) / 2, (foot + P.y) / 2, staff, facts.ribbonL * OUTRIDER.wood, Math.atan2(P.y - foot, P.x - item.x), p.dark, 1);
    const cy = P.y + facts.pennantHighL / 2;
    sink.add('tri', P.x, cy, facts.pennantHighL + 2 * p.out, facts.pennantLongL + 2 * p.out, HALF_TURN / 2, p.dark, 1);
    if (!cloth(sink, P, facts)) sink.add('tri', P.x, cy, facts.pennantHighL, facts.pennantLongL, HALF_TURN / 2, p.bronze, 1);
    sink.add('box', P.x, P.y, facts.pennantLongL + 2 * p.out, facts.ribbonL * OUTRIDER.wood, 0, p.dark, 1);
  };
}

/** The painter of the look `outrider_snap`: the ribbon's shards, falling from the line to the ground and going out. */
export function outriderSnap(facts: OutriderFacts = outriderFacts()): (item: OutriderItem, sink: WorldSink) => void {
  const p = paints();
  return (item, sink): void => {
    const t = item.t;
    if (!(t >= 0) || !(t < 1)) return;
    if (!Number.isFinite(item.x) || !Number.isFinite(item.y) || !Number.isFinite(item.size)) return;
    const ties = outriderTies(item);
    const S = ties.standard, P = ties.pennant;
    const dx = P.x - S.x, dy = P.y - S.y;
    const long = Math.hypot(dx, dy);
    if (!(long > 0) || !Number.isFinite(long)) return;
    const still = ((item.flags ?? 0) & REDUCE_MOTION) !== 0;
    const broken = brokenFlank(item);
    const n = Math.max(broken ? 4 : 1, piecesOf(long, facts));
    const depth = ribbonDepth(long, item.ribbonTautAtBreak ?? 1, still);
    // the line stood this high over the ground: a shard falls that far at the most, faster as it falls
    const lift = item.size * OUTRIDER.staffTop;
    const alpha = 1 - t;
    /** A share of a shard's own between `least` and one, by the Outrider's id and the shard's place: no dice. */
    const own = (i: number, salt: number): number => OUTRIDER.least + (1 - OUTRIDER.least) * shareOf(item.id, i * SALTS + salt);
    const shards: { x: number; y: number; len: number; rot: number }[] = [];
    for (let i = 0; i < n; i++) {
      if (broken && missingMiddle(i, n)) continue;
      const u = (i + 1 / 2) / n;
      const a = sagAt(depth, i / n), b = sagAt(depth, (i + 1) / n);
      const sag = (a + b) / 2;
      const sy = dy / n + (b - a);
      const piece = Math.hypot(dx / n, sy);
      const way = Math.atan2(sy, dx / n);
      const side = shareOf(item.id, i * SALTS) < 1 / 2 ? -1 : 1;
      const len = piece * (OUTRIDER.shardLeast + (OUTRIDER.shardMost - OUTRIDER.shardLeast) * shareOf(item.id, i * SALTS + 1));
      const fall = still ? 0 : Math.max(0, lift - sag) * t * t * own(i, 2);
      const turn = still ? 0 : side * OUTRIDER.shardTurn * 2 * HALF_TURN * t * own(i, 3);
      shards.push({ x: S.x + dx * u, y: S.y + dy * u + sag + fall, len, rot: way + turn });
    }
    for (const q of shards) sink.add('box', q.x, q.y, q.len, facts.ribbonL + 2 * p.out, q.rot, p.dark, alpha);
    for (const q of shards) sink.add('box', q.x, q.y, q.len, facts.ribbonL, q.rot, p.gold, alpha);
  };
}
