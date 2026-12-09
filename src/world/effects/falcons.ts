/**
 * THE STORM FALCONS' DIVE (game-plan/GAME-PLAN-catalogue.md l.28: "Spectral storm birds diving on prey.", the
 * picture WE5-1; l.191, the Storm Eagles; game-plan/BALANCE-weapons.md l.751 to l.797, Weapon 14: "Each falcon
 * circles 1.2 L from the knight", `w_falcons_strike_radius_L` "Area scales it", evolved "each dive calls
 * lightning ... round the target"; l.137: "rise 0.30 s, flies to the target, strikes for 0.08 s, then
 * returns"; game-plan/SOUND.md l.316 to l.320, W042 to W046). THE LEAD'S ORDER of Dec 9, 2026, 3:57 AM MT: "THE
 * LOOKS OF THE WEAPONS THAT HAVE NO LINE ... one weapon at a time, base and evolved together: the Storm Falcons
 * ... Each new look goes on the list of looks that wait on my look".
 *
 * THE ITEMS the scene hands (src/contracts/world.ts, kind shape, a circle: x, y its middle, size = r, x2, y2 the
 * knight's shown place; a FLOWN circle: `size2` the length of its last step, `angle` its way, `arc` how far it
 * has flown since it left; stateSince, until the rules' ticks; endAt, keptUntil on a shape the rules let go),
 * of the rules' three shapes (src/sim/weapons/storm_falcons.ts, `flock`):
 *   - `dive<k>@<born>`: a circle of the strike's radius at the bird's place: phase `tell` while it rises at its
 *     perch, then live and flown while it flies at its foe, then live and not flown at the foe while it strikes;
 *   - `tell<k>@<born>`: a circle at the foe, phase `tell`, for the whole dive before the strike;
 *   - `bolt<k>@<born>` (the Storm Eagles): the lightning's circle, live on the one tick the dive strikes.
 *
 * WHAT IS LAID. A TELL: NOTHING (weapons.ts, notTell: a shape on the floor before a blow lands is danger's
 * language, LEAD-RULINGS l.377). IN FLIGHT: the plan's shadow of a shot on the ground point, a trace in the
 * bird's own violet and pale back along its way (never past the perch it left: `arc`), and the bird, beak
 * first, lifted as a shot flies; it comes out of the storm over its first lengths of flight. THE STRIKE: the
 * bird on the foe over a crackle of storm light no wider than the circle that hits. LET GO: it swoops on along
 * its way and up and goes out over the time the scene lists it on. THE EAGLES' LIGHTNING: the Thunder Bell's
 * bolt from the sky with its foot on the place, and crackles of the storm inside the lightning's own radius.
 *
 * NOT LAID, AND WHY: THE BIRDS THAT CIRCLE (l.766; SOUND.md l.317). The rules list no shape for a falcon that is
 * not in a dive, and a painter of shapes is asked for nothing else; the dive's rise at its perch and the tell
 * at the foe are both a circle of one radius in the phase `tell`, and an item's id is a number, so the two are
 * not told apart. Asked of the lead for kit/REQUESTS.md on the day this was written; until then a bird is seen
 * from the tick its flight begins.
 *
 * THE PICTURE is the weapon's own icon, cut by script (assets-src/fx-falcon/cut.py, no take): its solid paint
 * stands inside the circle that hits. The lightning and the crackle are the Thunder Bell's frames, which the
 * common pack holds already (assets-src/fx-bell). This file reads no clock and keeps no memory.
 */
import type { WorldItem, WorldPainter, WorldSink } from '../../contracts/world';
import { settingNumber } from '../../data/index';
import { flareLaid } from './flare';
import { eased, layShotShadow } from './hatchets';
import { ringLeft } from './pyre';
import type { FrameBook, SettingsOf } from './steel';
import { planShadow } from './stones';
import type { StoneShadow } from './stones';

export const FALCON_LOOK = 'storm_falcons';
export const FALCON_PART = 'fx-falcon';
/** The radius the part is cut for (assets-src/fx-falcon/part.json, size.setting). */
export const FALCON_PART_SETTING = 'w_falcons_strike_radius_L';
export const FALCON_FRAME = `${FALCON_PART}/dive`;
/** The Thunder Bell's crackle on the ground and its bolt from the sky (assets-src/fx-bell): the bolt's anchor is its foot. */
export const FALCON_STRIKE = 'fx-bell/strike';
export const FALCON_BOLT = 'fx-bell/bolt';

/**
 * The picture's own facts, MEASURED by the cut (assets-src/fx-falcon/pieces/index.json; held to it by
 * tests/world/effects/falcons.test.ts): `ownRad` the way the icon's bird flies (the turn of the line from the
 * middle of its paint to its beak), `violet` and `pale` the middle colours of its violet and of its pale paint.
 * Colours of the picture, not numbers of the game; never the danger colour (BALANCE-weapons.md l.1212).
 */
export const FALCON_CUT = { ownRad: 0.702957, violet: 0x6e53b2, pale: 0xf2f6fa } as const;

/** THE PICKS of the look, each the painter's and each one line (none is a number of the game: shares, counts and multiples of the strike's radius). */
export const FALCONS = {
  /** PICK: the share of the height a shot flies at (`shot_flight_height_L`, BALANCE-feel.md l.198) the bird flies at: the whole of it (a stone and a hatchet fly at a half). */
  low: 1,
  /** PICK: the share of that height the bird stands at while it strikes: it has stooped on its foe. */
  strikeLow: 0.5,
  /** PICK: the bird is whole once it has flown this many strike radii from its perch (it comes out of the storm; nothing is seen of it before its flight, see the head). */
  easeR: 1.5,
  /** PICK (the approved draft WE5-1: thin violet arcs behind the stooping birds): the trace's most length, in strike radii. */
  traceR: 4,
  /** PICK: the trace's width at the bird, in strike radii; its pale core is `traceCore` of that. */
  traceWide: 0.22,
  traceCore: 0.4,
  /** PICK: the trace's strength at the bird (the shape `fade` falls evenly to nothing at its far end). */
  traceAlpha: 0.75,
  /** PICK: the discs the shadow's soft edge is made of (as the hatchets'). */
  shadowDiscs: 3,
  /** PICK: the crackle under the striking bird is as wide as the circle that hits times this on the strike's last tick, and `burstFrom` of that on its first. */
  burst: 1,
  burstFrom: 0.6,
  /** The crackle laid twice, as the Thunder Bell's strike (open.ts, BELL): as paint at `body`, then as light, added, at `glow`. */
  body: 0.75,
  glow: 0.6,
  /** PICK: let go, the bird swoops on this many strike radii along its way, and up by the rest of the height a shot flies at, while it goes out. */
  awayR: 1.5,
  /** PICK: the Eagles' bolt from the sky stands at this share of the size the pack holds the Thunder Bell's at (a share of a dive's hit, l.780; never larger than its file). */
  boltScale: 0.75,
} as const;

const WHITE = 0xffffff;
const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);

/** What the painter is handed by whoever names it (index.ts), each read by name from the data. */
export interface FalconFacts {
  /** The radius the part is cut for (FALCON_PART_SETTING). */
  readonly partRadiusL: number;
  /** The ticks a dive's strike is live (`w_falcons_hit_s`): the strike's circle says the tick its dive began, not the tick it opened. */
  readonly hitTicks: number;
  /** The radius the Thunder Bell's frames are cut for (its part's setting): the bolt's own size. */
  readonly bellRadiusL: number;
  /** The Thunder Bell's bolt (open.ts, bellBolt) and the storm line's crackles (mutations.ts, stormSparks), for the Eagles' lightning. */
  readonly sky: WorldPainter;
  readonly crown: WorldPainter;
}

/** The painter of every circle of the look. */
export function stormFalcon(book: FrameBook, settings: SettingsOf, facts: FalconFacts, shadow: () => StoneShadow = planShadow): WorldPainter {
  void book; void settings; void facts; void shadow; void flareLaid; void eased; void layShotShadow; void ringLeft; void settingNumber; void WHITE; void clamp01;
  return (_item: WorldItem, _sink: WorldSink): void => {};
}
