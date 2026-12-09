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
/** The form whose painter says the word of a look held down inside a danger mark: the Eagles (weapons.ts, where the line is named). */
export { FALCON_HELD_FORM } from './weapons';
export const FALCON_PART = 'fx-falcon';
/** The radius the part is cut for (assets-src/fx-falcon/part.json, size.setting). */
export const FALCON_PART_SETTING = 'w_falcons_strike_radius_L';
export const FALCON_FRAME = `${FALCON_PART}/dive`;
/** The Thunder Bell's crackle on the ground and its bolt from the sky (assets-src/fx-bell): the bolt's anchor is its foot. */
export const FALCON_STRIKE = 'fx-bell/strike';
export const FALCON_BOLT = 'fx-bell/bolt';
/**
 * REV 2 (the lead's ruling of Dec 9, 2026, 6:30 AM MT, 4: "the Eagles own picture and lightning: YES, your two
 * takes (a diving eagle, a violet lightning) ... on the computer the bird keeps through its flight the pale blue
 * edge it wears at the strike on the phone leaf, so that it is told from a hound"). THE EAGLES' PART
 * (assets-src/fx-eagle, cut for the same radius as the falcon's): the eagle in its dive, its edge, and the
 * falcon's edge; THE EAGLES' LIGHTNING (assets-src/fx-eaglebolt, cut for the lightning's own radius): its bolt,
 * whose anchor is its foot, and its strike.
 */
export const EAGLE_PART = 'fx-eagle';
export const EAGLE_FRAME = `${EAGLE_PART}/dive`;
export const EAGLE_RIM = `${EAGLE_PART}/rim`;
export const FALCON_RIM = `${EAGLE_PART}/falcon-rim`;
export const EAGLE_BOLT_PART = 'fx-eaglebolt';
export const EAGLE_BOLT_SETTING = 'w_falcons_bolt_radius_L_evolved';
export const EAGLE_BOLT = `${EAGLE_BOLT_PART}/bolt`;
export const EAGLE_STRIKE = `${EAGLE_BOLT_PART}/strike`;

/**
 * The picture's own facts, MEASURED by the cut (assets-src/fx-falcon/pieces/index.json; held to it by
 * tests/world/effects/falcons.test.ts): `ownRad` the way the icon's bird flies (the turn of the line from the
 * middle of its paint to its beak), `violet` and `pale` the middle colours of its violet and of its pale paint.
 * Colours of the picture, not numbers of the game; never the danger colour (BALANCE-weapons.md l.1212).
 */
export const FALCON_CUT = { ownRad: 0.702957, violet: 0x6e53b2, pale: 0xf2f6fa } as const;
/**
 * The Eagles' pictures' own facts, MEASURED by their cuts (assets-src/fx-eagle/pieces/index.json, `ownRad` and
 * the edge's colour; assets-src/fx-eaglebolt/pieces/index.json, the lightning's own colour; held to both by the
 * tests): the eagle's trace is laid in `light` and `pale`. Colours of the pictures; never the danger colour.
 */
export const EAGLE_CUT = { ownRad: 0.64471, light: 0x7a17ff, pale: 0xd697ff } as const;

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
  /** REV 2. PICK: the bird's pale edge is laid at this share of the bird's own strength. */
  edge: 0.9,
  /** REV 2. PICK: a wide faint halo under the trace's line: its width in strike radii, and its share of the line's strength. */
  haloWide: 0.6,
  haloAlpha: 0.35,
  /** REV 2. PICK: the Eagles' own strike is this share of the size its part is cut at on its first tick and whole on its last (never larger than its file); the rest of its life is the Thunder Bell's (open.ts, BELL). */
  flashFrom: 0.7,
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

/** A turn that is a shape's own: two strikes side by side do not show one crackle the same way up. The numbers are a hash's, not the game's. */
function turnOf(id: number): number {
  const v = Math.sin((Number(id) || 0) * 12.9898 + 78.233) * 43758.5453;
  return (v - Math.floor(v)) * Math.PI * 2;
}

/**
 * The share of the Eagles' lightning's shown life that is spent: its circle is the rules' for one tick and the
 * scene's after it (src/contracts/world.ts: `endAt`, `keptUntil`, "a painter reads a kept shape's life from the
 * item"); 0 on its tick, under 1 on the last tick it is listed, over 1 after. A scene that names no `keptUntil`:
 * what is left by the weapons' common.
 */
function boltShare(item: WorldItem, sink: Pick<WorldSink, 'now'>): number {
  if (item.endAt === undefined) return 0;
  if (item.keptUntil === undefined) return 1 - ringLeft(item, sink);
  const from = item.stateSince ?? item.endAt;
  return ((sink.now ?? item.endAt) - from) / (item.keptUntil - from + 1);
}

/**
 * The painter of every circle of the look that is no tell (weapons.ts, shapeLines). Which circle it is, read
 * off the item and nothing else: a FLOWN circle (`size2` over nought) is the dive in flight; a circle whose
 * first tick is its last (`stateSince` = `until`) is the Eagles' lightning (the rules' `flash`); every other is
 * the dive's strike at its foe. `shadow`: the plan's shadow of a shot, by its names.
 */
export function stormFalcon(book: FrameBook, settings: SettingsOf, facts: FalconFacts, shadow: () => StoneShadow = planShadow): WorldPainter {
  /** The bird, beak first along `way`; flying left it is mirrored top to bottom, so it is never on its back. */
  const layBird = (sink: WorldSink, f: { wL: number; hL: number; ax: number; ay: number }, x: number, y: number, k: number, way: number, alpha: number): void => {
    const flying = Math.cos(way) < 0 ? -1 : 1;
    sink.picture(FALCON_FRAME, x, y, f.wL * k, f.hL * k * flying, flying > 0 ? way - FALCON_CUT.ownRad : way + FALCON_CUT.ownRad, WHITE, alpha, f.ax, f.ay, false);
  };
  return (item: WorldItem, sink: WorldSink): void => {
    if (item.shape !== 'circle' || !(item.size > 0) || !(facts.partRadiusL > 0)) return;
    const now = sink.now ?? item.endAt ?? item.until ?? 0;
    // THE EAGLES' LIGHTNING: the Thunder Bell's bolt, its foot on the place, at the pick's share of its own size,
    // and the storm's crackles inside the lightning's radius; each reads the share of the shown life as its `t`.
    if (!(item.size2 > 0) && item.stateSince !== undefined && item.until === item.stateSince) {
      const t = boltShare(item, sink);
      if (t > 1 || !book(FALCON_BOLT) || !book(FALCON_STRIKE)) return;
      facts.crown({ ...item, t }, sink);
      facts.sky({ ...item, t, size: facts.bellRadiusL * FALCONS.boltScale }, sink);
      return;
    }
    const f = book(FALCON_FRAME);
    if (!f) return;
    const left = ringLeft(item, sink);
    if (!(left > 0)) return;
    const r = item.size;
    const k = r / facts.partRadiusL;
    const height = settingNumber('shot_flight_height_L');
    const bright = clamp01(settings(sink).brightness);
    if (item.size2 > 0) {
      // IN FLIGHT: at the rules' place of this tick, lifted; whole once it has flown the ease from its perch
      const way = item.angle;
      const on = item.arc > 0 ? eased(item.arc / (FALCONS.easeR * r)) : 1;
      const bx = item.x, by = item.y - height * FALCONS.low;
      layShotShadow(sink, item.x, item.y, r, left * on, shadow(), FALCONS.shadowDiscs);
      const long = Math.min(item.arc, FALCONS.traceR * r);
      const alpha = FALCONS.traceAlpha * left * on * bright;
      if (long > 0 && alpha > 0) {
        // the shape `fade` falls from its near end to nothing at its far end: the near end on the bird, the far end behind it
        const mx = bx - (Math.cos(way) * long) / 2, my = by - (Math.sin(way) * long) / 2;
        sink.add('fade', mx, my, long, FALCONS.traceWide * r, way + Math.PI, FALCON_CUT.violet, alpha);
        sink.add('fade', mx, my, long, FALCONS.traceWide * r * FALCONS.traceCore, way + Math.PI, FALCON_CUT.pale, alpha);
      }
      if (left * on > 0) layBird(sink, f, bx, by, k, way, left * on);
      return;
    }
    // THE STRIKE at the foe, and the bird let go after it. The way the dive came in is not told on a circle of
    // no flight: PICK, the way from the knight's shown place to the strike's (the perch it left stands a
    // short way from him), and the bird swoops on along it.
    const way = Math.atan2(item.y - item.y2, item.x - item.x2);
    const gone = item.endAt !== undefined;
    const opened = (item.until ?? now) - facts.hitTicks + 1;
    const spent = gone || !(facts.hitTicks > 1) ? 1 : clamp01((now - opened) / (facts.hitTicks - 1));
    const away = gone && item.keptUntil !== undefined ? eased(clamp01((now - item.endAt!) / (item.keptUntil - item.endAt! + 1))) : 0;
    const sx = item.x, sy = item.y - height * FALCONS.strikeLow;
    const crackle = book(FALCON_STRIKE);
    if (crackle && crackle.wL > 0) {
      const c = ((2 * r * FALCONS.burst) / crackle.wL) * (FALCONS.burstFrom + (1 - FALCONS.burstFrom) * spent);
      const rot = turnOf(item.id);
      const a = left * bright;
      if (a > 0) {
        sink.picture(FALCON_STRIKE, sx, sy, crackle.wL * c, crackle.hL * c, rot, WHITE, a * FALCONS.body, crackle.ax, crackle.ay, false);
        if (flareLaid(sink)) sink.picture(FALCON_STRIKE, sx, sy, crackle.wL * c, crackle.hL * c, rot, WHITE, a * FALCONS.glow, crackle.ax, crackle.ay, true);
      }
    }
    const go = FALCONS.awayR * r * away;
    layBird(sink, f, sx + Math.cos(way) * go, sy + Math.sin(way) * go - height * (1 - FALCONS.strikeLow) * away, k, way, left);
  };
}
