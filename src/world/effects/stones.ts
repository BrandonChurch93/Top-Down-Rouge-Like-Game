/**
 * THE RUNE STONES' STONE IN FLIGHT (game-plan/GAME-PLAN-catalogue.md l.22: "Chipped stones with bright storm
 * runes."; game-plan/BALANCE-weapons.md l.699 to l.749; l.716: "stone hit radius; Area scales it"; the lead's
 * order of Dec 6, 2026, 12:30 AM MT, and his rulings of 2:48 AM MT on the sheet's words).
 *
 * The item the scene hands (src/scenes/level/model.ts, shapes: the rules' circle `stone<n>` with `flight`):
 * x, y = the stone's ground point, the middle of the hit; size = the hit radius, Area in it; id = the shape's
 * own; stateSince = the tick the scene first listed it; endAt, keptUntil = a shape the rules have let go.
 * It carries no word of the stone's way and none of a bounce (asked of the scene builder and the contract
 * builder for kit/REQUESTS.md, Dec 6, 2026, 2:47 AM MT: the look `stoneBounce`, and `angle` with `size2` on a
 * circle in flight). UNTIL IT DOES this painter lays the stone and its shadow alone: no trace, no flash.
 *
 * THE PICTURE is one take, a working picture (assets-src/fx-stone, RECIPE.md): the same two stones seen from
 * straight above, so that the stone can turn whole as it flies. THE SHADOW is the plan's own law of a shot in
 * flight (game-plan/BALANCE-feel.md l.198 to l.200): on the middle of the hit, as wide as the hit and the
 * plan's share as tall, the contact shadow's colour; "Side to side, the shadow is what can hit." So the stone
 * may be drawn smaller than the hit and the hit is still told, by the shadow.
 */
import type { WorldItem, WorldPainter, WorldSink } from '../../contracts/world';
import { settingNumber } from '../../data/index';
import { edgeAndShadow } from '../bodies/plan';
import { ringLeft } from './pyre';
import type { FrameBook } from './steel';

export const STONE_LOOK = 'rune_stones';
export const STONE_PART = 'fx-stone';
/** The radius the part is cut for (assets-src/fx-stone/part.json, size.setting). */
export const STONE_PART_SETTING = 'w_runestones_radius_L';
/** The two stones of the take, each a frame; neighbouring stones of a throw take one each. */
export const STONE_FRAMES: readonly string[] = [`${STONE_PART}/above-a`, `${STONE_PART}/above-b`];

/**
 * THE PICKS of the look, each the painter's and each one line (none is a number of the game: the hit, the
 * height a shot flies at, the shadow and the tick are read by name).
 */
export const STONES = {
  /**
   * PICK, AWAITING THE LEAD'S RULING on the sheet of Dec 6, 2026, 2:54 AM MT (assets-src/fx-stone/proof, "at the
   * hit circle beside two thirds with the rim"): the share of the hit radius the stone's own round is drawn
   * at. At 1 the stone stands as large as a small foe (the lead, 2:51 AM MT: "reads as a slab as large as a
   * body"); the shadow below keeps the whole hit.
   */
  share: 2 / 3,
  /**
   * PICK: the share of the height a shot flies at (`shot_flight_height_L`, BALANCE-feel.md l.198) the stone is
   * lifted by. A stone that skips off the ground (BALANCE-weapons.md l.703, "bounce") flies lower than a bolt.
   */
  low: 0.5,
  /** PICK: whole turns a second of the rules' ticks. Slower reads as a sliding coin, faster smears the runes at this size (the sheets of 2:47 and 2:54 AM MT). */
  turnsASecond: 1.5,
  /** PICK: the turn between two neighbouring stones at one tick, in turns: the golden share, so that no two of a throw stand alike. */
  apart: 0.381966,
  /** PICK: the stands a stone may be thrown at; a shape's id is folded to one of them (an id may be any whole number: its share of a turn is not reckoned on the id itself). */
  stands: 64,
  /** PICK: the discs the shadow's soft edge is made of (as the bolts', shots.ts). */
  shadowDiscs: 3,
} as const;

const WHITE = 0xffffff;
const TURN = Math.PI * 2;
const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);

/** A shadow's shape and strength: its width and its height as shares of the hit radius, and how dark it stands. */
export interface StoneShadow { wide: number; tall: number; strength: number }
/**
 * THE PLAN'S SHADOW OF A SHOT, by its names (BALANCE-feel.md l.200; the lead, Dec 6, 2026, 3:04 AM MT: "the plan
 * settles it ... the plan's shadow by its names, no number of yours typed").
 */
export function planShadow(): StoneShadow {
  return { wide: settingNumber('shot_shadow_w_share'), tall: settingNumber('shot_shadow_h_share'), strength: settingNumber('shot_shadow_alpha') };
}

/** THE SHADOW of the stone on its ground point: what can hit, side to side (BALANCE-feel.md l.200). `left`: what is left of a stone let go. */
function layShadow(item: WorldItem, sink: WorldSink, left: number, shadow: StoneShadow): void {
  const r = item.size;
  const sw = r * shadow.wide, sh = r * shadow.tall;
  const feather = settingNumber('shot_shadow_feather_L');
  const each = 1 - Math.pow(1 - clamp01(shadow.strength * left), 1 / STONES.shadowDiscs);
  const rgb = edgeAndShadow().shadowRgb;
  for (let i = 0; i < STONES.shadowDiscs; i++) {
    const g = feather * (0.5 - i / (STONES.shadowDiscs - 1));
    sink.add('disc', item.x, item.y, Math.max(0, sw + g), Math.max(0, sh + g), 0, rgb, each);
  }
}

/**
 * The painter of one stone. `partRadiusL`: the radius the part is cut for (STONE_PART_SETTING).
 * `ticksASecond`: the rules' ticks in a second (index.ts hands it; this file reads no clock).
 * `shadow`: the game names none and the plan's stands; a sheet's page may set another beside it (dev/dev.ts).
 */
export function runeStone(book: FrameBook, partRadiusL: number, ticksASecond: number, shadow: () => StoneShadow = planShadow): WorldPainter {
  return (item: WorldItem, sink: WorldSink): void => {
    if (item.shape !== 'circle' || !(item.size > 0) || !(partRadiusL > 0)) return;
    const name = STONE_FRAMES[Math.abs(Math.trunc(item.id)) % STONE_FRAMES.length]!;
    const f = book(name);
    if (!f) return;
    const left = ringLeft(item, sink);
    if (!(left > 0)) return;
    layShadow(item, sink, left, shadow());
    const k = (item.size / partRadiusL) * STONES.share;
    const flown = item.stateSince !== undefined && sink.now !== undefined && ticksASecond > 0 ? (sink.now - item.stateSince) / ticksASecond : 0;
    const stand = (Math.abs(Math.trunc(item.id)) % STONES.stands) * STONES.apart;
    const rot = ((flown * STONES.turnsASecond + stand) % 1) * TURN;
    sink.picture(name, item.x, item.y - settingNumber('shot_flight_height_L') * STONES.low, f.wL * k, f.hL * k, rot, WHITE, left, f.ax, f.ay, false);
  };
}
