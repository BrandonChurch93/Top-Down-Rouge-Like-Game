/**
 * THE PLAGUE MIRE AND THE DROWNED FEN (game-plan/GAME-PLAN-catalogue.md l.24: "Green-purple pools that stain the
 * ground.", the picture WE5-3; l.195, the Drowned Fen, WE-EV10-3; game-plan/BALANCE-weapons.md l.937 to l.984,
 * Weapon 18; l.141: "A pool bubbles for 0.30 s (weapon colour, never enemy danger colour), then ticks every
 * 0.50 s for its life"; game-plan/SOUND.md l.331 to l.334, W057 to W060: "Bog water welling up through mud: a low
 * thick glug and three heavy bubbles breaking"; "slow thick bubbling"; "Bog water sucked back into the ground";
 * "Marsh water creeping wide over the ground"). THE LEAD'S ORDER of Dec 9, 2026, 3:57 AM MT, the looks of the
 * weapons that have no line; his ruling of 9:11 AM MT on the two takes and on the join.
 *
 * THE ITEM the scene hands (src/contracts/world.ts, kind shape, a circle: x, y its middle, size its radius,
 * state the rules' phase, stateSince and until the rules' ticks, endAt and keptUntil on a shape the rules let
 * go), of the rules' ONE shape a pool (src/sim/weapons/plague_mire.ts, `pool<n>`): listed from the tick the
 * pool is laid, in the phase `tell` while it bubbles and `live` from the tick it opens; its radius the circle
 * that hits, in the evolved form grown evenly with its age. The tick it opens is the tick it was laid and the
 * ticks of the bubbling (the rules' own sum: attack speed does not shorten it, l.968); its first tick falls as
 * it opens and each later one a tick time after.
 *
 * WHAT IS LAID. THE POOL: one picture on the rules' place, as large as the circle that hits and never larger
 * than its file (assets-src/fx-mire: two takes, one a form, cut by script; the part's radius stands for the
 * largest pool the rules can lay). The base form the round pool in its own pitted purple rim; evolved, the
 * Fen's surface, soft at its edge, with no rim and no line. Each pool lies its own way round; the Fen's swirl
 * turns slowly, by the tick.
 * IT WELLS UP over the rules' tell: from the pick's share of its radius to the whole of it on the tick before
 * it opens. PICK: this tell IS drawn, where most weapons' are not (weapons.ts, notTell): the plan's own words
 * for it are a look ("A pool bubbles for 0.30 s (weapon colour ...)") and a sound (W057).
 * THE BUBBLES: a few discs of the take's own pale yellow-green that swell where they stand over the tell and
 * between two ticks of the rules, and are gone on the tick: they break as the pool ticks. New places each
 * time, a pool's own. No ring: a closed ring on the floor is danger's alone (game-plan/LEAD-RULINGS.md l.377).
 * LET GO by the rules (its life over, or closed by a newer pool, l.954), the base pool thins evenly to nothing
 * and draws in toward its middle; the Fen draws in to nothing at its full strength.
 *
 * THE JOIN (BALANCE-weapons.md l.955, `w_mire_join_evolved`: "touching pools draw one outline (rule): joining
 * is a look only; ticks stay per pool"; the lead's ruling of Dec 9, 2026, 9:11 AM MT: "no drawn line; the Fens
 * soft-edged pools in the one capped ground layer run together as one stain ... (a) where two Fen pools touch
 * or lie over one another no rim, no lens and no darker patch is seen inside the stain ... (b) the base pool
 * keeps its own rim, so that two base pools on one spot (l.953) read as two pools"). (a) is why THE FEN IS LAID
 * WHOLE OR NOT AT ALL: in the scene's one layer of the ground looks, shown at the plan's most, a whole surface
 * over a whole surface is as strong as one alone; a surface that thinned would stand as a lens. So nothing of
 * the Fen changes its strength: it wells up and draws in by its size. (b) is in the cut: the base pool's rim is
 * whole and its inside under whole, so two on one spot lie denser than one, each rim seen.
 *
 * THE CAP (l.1211: "ground effects (Censer smoke, Plague Mire pools, snares, Fireball scorch) never draw above
 * this opacity anywhere"): nothing is laid over `most`. A bubble lies over its pool and a pool may lie over a
 * pool: that these together stay under the cap is the scene's one capped layer's work (the look listed among
 * its ground looks: asked of the scene builder, owed; tests/world/effects/mire.test.ts holds the clause).
 * BRIGHTNESS (l.1209): the whole look answers to the player's slider. THE COLOURS of the coded parts are the
 * takes' own, MEASURED by the cut; never the danger colour (l.1212). No added light. This file reads no clock
 * and keeps no memory.
 */
import type { WorldItem, WorldPainter, WorldSink } from '../../contracts/world';
import { eased } from './hatchets';
import { ringLeft } from './pyre';
import type { FrameBook, SettingsOf } from './steel';

export const MIRE_LOOK = 'plague_mire';
/** The rules' id of the evolved form (src/sim/contract/types.ts, Slot.form): the Drowned Fen. */
export const FEN_FORM = 'evolved';
export const MIRE_PART = 'fx-mire';
/**
 * The three settings the part's radius is made of (assets-src/fx-mire/cut.py writes `size.setting` and
 * `size.times` from them; index.ts, mirePartRadiusL, reads them by name): the Fen's radius as it opens, what
 * it grows by over its life, and the most Area multiplies a radius by. Together: the largest pool of the rules.
 */
export const MIRE_PART_SETTING = 'w_mire_radius_L_evolved';
export const MIRE_SPREAD_SETTING = 'w_mire_spread_L_evolved';
export const MIRE_AREA_CAP_SETTING = 'area_mult_cap';
export const POOL_FRAME = `${MIRE_PART}/pool`;
export const FEN_FRAME = `${MIRE_PART}/fen`;

/**
 * The colours of the coded parts, MEASURED by the cut on each form's own take (assets-src/fx-mire/pieces/
 * index.json; held to it by tests/world/effects/mire.test.ts): pale, the middle colour of the brightest
 * yellow-green (the bubbles' hearts); murk, the middle colour of the purple (the pool of code where the pack holds no
 * picture); deep, the middle colour of its darkest paint.
 */
export const MIRE_CUT = {
  pool: { pale: 0xaeb103, murk: 0x662377, deep: 0x381540 },
  fen: { pale: 0xcef505, murk: 0x3a254f, deep: 0x271936 },
} as const;

/** THE PICKS of the look, each one line (none is a number of the game: shares and counts). */
export const MIRE = {
  /** PICK: on the tick it is laid the pool is this share of its radius; it wells up to the whole of it over the tell. */
  wellFrom: 0.4,
  /** PICK: the bubbles of the tell and of each time between two ticks (W057: "three heavy bubbles"; W058, the seethe: a few more). */
  bubbles: 5,
  /** PICK: a bubble's radius when it breaks, between these shares of the pool's radius. */
  bubbleFrom: 0.045,
  bubbleTo: 0.1,
  /** PICK: a bubble's middle lies within this share of the pool's radius: inside the base pool's rim, and where the Fen is whole. */
  bubbleWithin: 0.6,
  /** PICK: a bubble begins to swell no later than this share of the way from one tick to the next. */
  bubbleLate: 0.55,
  /**
   * PICK: a bubble's strength, a share of the pool's. REV 1 (the game's own stills of Dec 9, 2026, both floors,
   * computer and upright phone): at 0.75 and as a pale disc alone no bubble was seen on its pool, so a bubble is
   * laid whole, as a dark drop of the take's own deep with a pale heart on it.
   */
  bubbleAlpha: 1,
  /** PICK: the pale heart of a bubble, a share of the bubble's radius. */
  bubbleHeart: 0.6,
  /** PICK: the Fen's swirl turns once in this many of the rules' tick times. */
  turnTickTimes: 24,
  /** PICK: let go, the base pool draws in to this share of its radius as it thins. */
  drawsInTo: 0.6,
} as const;

const WHITE = 0xffffff;
const TURN = Math.PI * 2;
const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);

/** What the painter is handed by whoever names it (index.ts), each read by name from the data. */
export interface MireFacts {
  /** The plan's most opacity of a ground effect (`weapon_ground_alpha_max`). */
  readonly most: number;
  /** The radius the part is cut for: the largest pool of the rules (index.ts, mirePartRadiusL). */
  readonly partRadiusL: number;
  /** The ticks a pool bubbles before it opens (`w_mire_windup_s`). */
  readonly windupTicks: number;
  /** The ticks between two ticks of a pool (`w_mire_tick_s`). */
  readonly tickTicks: number;
}

/** A share from 0 to 1 that is a pool's own, another for each `k`, `n` and `salt`. The numbers are a hash's, not the game's. */
function own(id: number, k: number, n: number, salt: number): number {
  const v = Math.sin((Number(id) || 0) * 12.9898 + k * 78.233 + n * 37.719 + salt * 4.581) * 43758.5453;
  return v - Math.floor(v);
}

/**
 * The painter of the look's one circle. It reads the item and the sink and nothing else. `settings`: the
 * player's Effect brightness, which the whole look answers to (BALANCE-weapons.md l.1209).
 */
export function plagueMire(book: FrameBook, settings: SettingsOf, facts: MireFacts): WorldPainter {
  return (item: WorldItem, sink: WorldSink): void => {
    if (item.shape !== 'circle' || !(item.size > 0)) return;
    const left = ringLeft(item, sink);
    const strength = clamp01(facts.most) * clamp01(settings(sink).brightness);
    if (!(left > 0) || !(strength > 0)) return;
    const fen = item.form === FEN_FORM;
    const gone = item.endAt !== undefined;
    const now = sink.now ?? item.endAt ?? item.until ?? 0;
    const born = item.stateSince ?? now;
    const openAt = born + facts.windupTicks;
    // the tick the pool's own state is read on: once the rules let it go, the tick they did
    const at = gone ? Math.min(now, item.endAt!) : now;

    // HOW LARGE: welling up over the tell; whole while it lives; drawing in once let go.
    const welled = at >= openAt ? 1 : MIRE.wellFrom + (1 - MIRE.wellFrom) * eased(facts.windupTicks > 1 ? (at - born) / (facts.windupTicks - 1) : 1);
    const drawn = !gone ? 1 : fen ? left : MIRE.drawsInTo + (1 - MIRE.drawsInTo) * left;
    const r = item.size * welled * drawn;
    // HOW STRONG: the Fen whole or not at all (the join, (a)); the base pool thins once let go.
    const alpha = strength * (fen ? 1 : left);
    if (!(r > 0) || !(alpha > 0)) return;
    // WHICH WAY ROUND: its own; the Fen's swirl turns by the tick, one pool one way and the next the other.
    const side = (Number(item.id) || 0) % 2 === 0 ? 1 : -1;
    const swirl = fen && facts.tickTicks > 0 ? (side * TURN * (now - born)) / (facts.tickTicks * MIRE.turnTickTimes) : 0;
    const rot = own(item.id, 0, 0, 0) * TURN + swirl;

    const paint = fen ? MIRE_CUT.fen : MIRE_CUT.pool;
    const name = fen ? FEN_FRAME : POOL_FRAME;
    const frame = book(name);
    if (frame && facts.partRadiusL > 0) {
      const k = r / facts.partRadiusL;
      sink.picture(name, item.x, item.y, frame.wL * k, frame.hL * k, rot, WHITE, alpha, frame.ax, frame.ay, false);
    } else if (book('fx-rot/stain')) {
      // Common sheet only. Give each base pool its own purple lip, but
      // keep the Fen solid right to the join, even as it draws back.
      sink.add('disc', item.x, item.y, r, r, 0, fen ? paint.murk : paint.deep, alpha);
      if (!fen) {
        sink.add('disc', item.x, item.y, .96*r, .96*r, 0, 0xa551b4, alpha);
        sink.add('disc', item.x, item.y, .89*r, .89*r, 0, paint.murk, alpha);
      }
      const width = (fen ? 1.96 : 1.76) * r;
      sink.picture('fx-rot/stain', item.x, item.y, width, width, rot, WHITE, alpha, .5, .5, false);
      // Sulphur flecks follow the eddy even on the beat when bubbles pop.
      for (let i = 0; i < 3; i++) {
        const a = rot + i * TURN / 3;
        for (let j = 0; j < 3; j++) {
          const t = a + .27*j, d = (.32 + .15*j)*r, s = (.047 - .012*j)*r;
          sink.add('disc', item.x + d*Math.cos(t), item.y + d*Math.sin(t), s, s, 0, paint.pale, alpha);
        }
      }
    } else {
      sink.add('disc', item.x, item.y, r, r, 0, paint.murk, alpha);
    }

    // THE BUBBLES: over the tell and between two ticks; gone on the tick; none on a pool let go.
    if (gone) return;
    const live = at >= openAt;
    const span = live ? facts.tickTicks : facts.windupTicks;
    if (!(span > 1)) return;
    const time = live ? Math.floor((at - openAt) / span) : -1;
    const u = (at - (live ? openAt + time * span : born)) / (span - 1);
    for (let n = 0; n < MIRE.bubbles; n++) {
      const from = own(item.id, time, n, 1) * MIRE.bubbleLate;
      if (u <= from) continue;
      const size = r * (MIRE.bubbleFrom + (MIRE.bubbleTo - MIRE.bubbleFrom) * own(item.id, time, n, 2)) * eased((u - from) / (1 - from));
      if (!(size > 0)) continue;
      const a = own(item.id, time, n, 3) * TURN, d = r * MIRE.bubbleWithin * Math.sqrt(own(item.id, time, n, 4));
      const bx = item.x + Math.cos(a) * d, by = item.y + Math.sin(a) * d, heart = size * MIRE.bubbleHeart;
      sink.add('disc', bx, by, size, size, 0, paint.deep, strength * MIRE.bubbleAlpha);
      sink.add('disc', bx, by, heart, heart, 0, paint.pale, strength * MIRE.bubbleAlpha);
    }
  };
}
