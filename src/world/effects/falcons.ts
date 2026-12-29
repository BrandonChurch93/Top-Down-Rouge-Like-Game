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
 * bird over a crackle of storm light no wider than the circle that hits. LET GO: it climbs back toward
 * the moving knight over the time the scene lists it on. THE EAGLES' LIGHTNING: the Thunder Bell's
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
 *
 * ROW O2951 (Dec 13, 2026): THE BIRD THAT WAITS HAS A SHAPE COMING, AND IT LAYS NOTHING YET. The weapons builder
 * lays for each falcon not in a dive a circle of the strike's radius at its perch, in the phase `armed`, with
 * the word `perch <n> of <count>` (his mails of 2:26 and 2:31 AM MT; the Wild Hunt's flock the same). The
 * lead's wb127 (3): "no stand-in ring round the knight rides into main ahead of his bird ... the armed shape of
 * this weapon stays undrawn until his picture is in; the owner of the file that draws says which". Read as a
 * dive's circle it was drawn as a strike at the perch on every tick of the wait, and as the Eagles' lightning on
 * the tick its `until` is its `from`: FALCON_WAITS below. The circling bird is a later head of this file.
 *
 * REV 2 (the lead's ruling of Dec 9, 2026, 6:30 AM MT, 4; two takes, assets-src/fx-eagle and fx-eaglebolt): THE
 * EAGLES FLY AS THEIR OWN PICTURE, a larger bird, over their own violet crackle, and call their own violet
 * lightning; EACH BIRD WEARS A PALE EDGE of storm light through its flight, at its strike and as it leaves, so
 * that it is told from a foe's body; the trace has a faint halo under its line. UNTIL THE PACK HOLDS THE TWO
 * PARTS (the packer's alone) every bit of this falls back to what rev 1 laid, frame for frame.
 */
import type { WorldItem, WorldPainter, WorldSink } from '../../contracts/world';
import { settingNumber } from '../../data/index';
import { flareShare, paintUnder } from './flare';
import { eased, layShotShadow } from './hatchets';
import { BELL } from './open';
import { ringLeft } from './pyre';
import type { FrameBook, SettingsOf } from './steel';
import { planShadow } from './stones';
import type { StoneShadow } from './stones';
import { FALCON_HELD_FORM } from './weapons';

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
  /** PICK: the Eagles' bolt from the sky stands at this share of the size the pack holds the Thunder Bell's at (a share of a dive's hit, l.780; never larger than its file). */
  boltScale: 0.75,
  /**
   * REV 2. PICK: the bird's pale edge is laid at this share of the bird's own strength. REV 3 (the lead's pick of
   * Dec 9, 2026, 8:56 AM MT, "THE SOFT LIGHT, on both birds"): the edge's picture is a soft light, whole nowhere
   * (assets-src/fx-eagle/cut.py, PEAK); this share is as it was on the leaf he picked from.
   */
  edge: 0.9,
  /** REV 2. PICK: a wide faint halo under the trace's line: its width in strike radii, and its share of the line's strength. */
  haloWide: 0.6,
  haloAlpha: 0.35,
  /** REV 2. PICK: the Eagles' own strike is this share of the size its part is cut at on its first tick and whole on its last (never larger than its file); its thinning and its flip are the Thunder Bell's (open.ts, BELL). */
  flashFrom: 0.7,
  /**
   * The Eagles' bolt stands whole until this share of its SHOWN life and is gone at `boltGone`: the two shares the Thunder Bell's
   * bolt had until Dec 10, 2026, kept here as the Eagles' own when the Bell's moved (open.ts, BELL; the keeper's row O2743 faults
   * the Bell's bolt alone). The Eagles' lightning is a strike of ONE tick, shown on after it has hit: its bolt is a flash, gone
   * before its strike's light is (tests/world/effects/falcons.test.ts), and no time it can hit is left for it to stand through.
   */
  boltUntil: 0.3,
  boltGone: 0.55,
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
  /** The Thunder Bell's bolt (open.ts, bellBolt) and the storm line's crackles (mutations.ts, stormSparks), for the Eagles' lightning while the pack does not hold the Eagles' own. */
  readonly sky: WorldPainter;
  readonly crown: WorldPainter;
  /** REV 2. The radius the Eagles' lightning is cut for (EAGLE_BOLT_SETTING). */
  readonly boltRadiusL: number;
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
/** The rules' phase of a falcon that waits at its perch (src/sim/contract/types.ts, WeaponShape.phase: "'armed' while it waits"). */
export const FALCON_WAITS = 'armed';

export function stormFalcon(book: FrameBook, settings: SettingsOf, facts: FalconFacts, shadow: () => StoneShadow = planShadow): WorldPainter {
  type Frame = { wL: number; hL: number; ax: number; ay: number };
  /**
   * WHICH BIRD (rev 2): the Eagles (the evolved form) fly as their own picture where the pack holds it, and as
   * the falcon's until it does (rev 1). Each bird's edge is the frame made of its own outline; the eagle's
   * trace and crackle are its own lightning's. `own`: the way the picture's bird flies.
   */
  const wears = (item: WorldItem): { name: string; f: Frame; own: number; rim: string; crackle: string; line: number; pale: number } | null => {
    const eagle = item.form === FALCON_HELD_FORM ? book(EAGLE_FRAME) : null;
    if (eagle) return { name: EAGLE_FRAME, f: eagle, own: EAGLE_CUT.ownRad, rim: EAGLE_RIM, crackle: book(EAGLE_STRIKE) ? EAGLE_STRIKE : FALCON_STRIKE, line: EAGLE_CUT.light, pale: EAGLE_CUT.pale };
    const falcon = book(FALCON_FRAME);
    return falcon ? { name: FALCON_FRAME, f: falcon, own: FALCON_CUT.ownRad, rim: FALCON_RIM, crackle: FALCON_STRIKE, line: FALCON_CUT.violet, pale: FALCON_CUT.pale } : null;
  };
  /**
   * The bird, beak first along `way`, over its pale edge; flying left both are mirrored top to bottom, so it is
   * never on its back. The edge is the bird's own outline in storm light, laid as PAINT just under it: it is no
   * flash and stays under every word of the player's `flashing`; it is told from a foe's body by it.
   */
  const layBird = (sink: WorldSink, w: NonNullable<ReturnType<typeof wears>>, x: number, y: number, k: number, way: number, alpha: number): void => {
    const flying = Math.cos(way) < 0 ? -1 : 1;
    const rot = flying > 0 ? way - w.own : way + w.own;
    const rim = book(w.rim);
    if (rim) sink.picture(w.rim, x, y, rim.wL * k, rim.hL * k * flying, rot, WHITE, alpha * FALCONS.edge, rim.ax, rim.ay, false);
    sink.picture(w.name, x, y, w.f.wL * k, w.f.hL * k * flying, rot, WHITE, alpha, w.f.ax, w.f.ay, false);
  };
  /** A picture as paint at `body`, then, where the player's `flashing` lays a blow's light, as light added at `glow`. */
  const twice = (sink: WorldSink, name: string, f: Frame, x: number, y: number, sx: number, sy: number, rot: number, alpha: number): void => {
    if (!(alpha > 0)) return;
    const share = flareShare(sink);
    sink.picture(name, x, y, sx, sy, rot, WHITE, paintUnder(alpha * FALCONS.body, alpha * FALCONS.glow, share), f.ax, f.ay, false);
    if (share > 0) sink.picture(name, x, y, sx, sy, rot, WHITE, alpha * FALCONS.glow * share, f.ax, f.ay, true);
  };
  return (item: WorldItem, sink: WorldSink): void => {
    if (item.shape !== 'circle' || !(item.size > 0) || !(facts.partRadiusL > 0)) return;
    if (item.state === FALCON_WAITS) {
      // The Hunt's waiting birds leave from these exact perches. Show only
      // the bird and its rim, never a strike, a trail or a spent perch.
      if (item.form !== 'fusion' || item.endAt !== undefined || !item.what?.startsWith('perch ')) return;
      const bird = wears(item);
      if (!bird) return;
      const tangent = Math.atan2(item.y - item.y2, item.x - item.x2) + Math.PI / 2;
      layBird(sink, bird, item.x, item.y - settingNumber('shot_flight_height_L') * FALCONS.low,
        item.size / facts.partRadiusL, tangent, 1);
      return;
    }
    const now = sink.now ?? item.endAt ?? item.until ?? 0;
    const bright = clamp01(settings(sink).brightness);
    // A newly observed flight has no previous sample for velocity. Its distance from
    // release still distinguishes it from a strike, even over an obstacle.
    const flying = item.size2 > 0 || item.arc > 0;
    if (!flying && item.stateSince !== undefined && item.until === item.stateSince) {
      const t = boltShare(item, sink);
      if (t > 1) return;
      const sky = book(EAGLE_BOLT), round = book(EAGLE_STRIKE);
      if (sky && round && facts.boltRadiusL > 0) {
        // REV 2, THE EAGLES' OWN: the violet strike about the place, growing to the size its part is cut at
        // (never larger than its file at the data's radius) and thinning as the Thunder Bell's does; over it
        // the violet bolt, upright, its foot on the place, whole and then gone as the Thunder Bell's, mirrored
        // from the flip on so that one piece flickers as two.
        const k = item.size / facts.boltRadiusL;
        const u = clamp01(t);
        const s = k * (FALCONS.flashFrom + (1 - FALCONS.flashFrom) * u);
        twice(sink, EAGLE_STRIKE, round, item.x, item.y, round.wL * s, round.hL * s, turnOf(item.id), (1 - clamp01((u - BELL.fadeFrom) / (1 - BELL.fadeFrom))) * bright);
        const stands = 1 - clamp01((u - FALCONS.boltUntil) / (FALCONS.boltGone - FALCONS.boltUntil));
        twice(sink, EAGLE_BOLT, sky, item.x, item.y, sky.wL * k * (u < BELL.flip ? 1 : -1), sky.hL * k, 0, stands * bright);
        return;
      }
      // UNTIL THE PACK HOLDS THEM, as rev 1: the Thunder Bell's bolt at the pick's share of its own size, and
      // the storm's crackles inside the lightning's radius; each reads the share of the shown life as its `t`.
      if (!book(FALCON_BOLT) || !book(FALCON_STRIKE)) return;
      facts.crown({ ...item, t }, sink);
      facts.sky({ ...item, t, size: facts.bellRadiusL * FALCONS.boltScale }, sink);
      return;
    }
    const w = wears(item);
    if (!w) return;
    const left = ringLeft(item, sink);
    if (!(left > 0)) return;
    const r = item.size;
    const k = r / facts.partRadiusL;
    const height = settingNumber('shot_flight_height_L');
    if (flying) {
      // IN FLIGHT: at the rules' place of this tick, lifted; whole once it has flown the ease from its perch
      const way = item.size2 > 0 ? item.angle : Math.atan2(item.y - item.y2, item.x - item.x2);
      // THE WORD OF `arc` ON A FLOWN CIRCLE (src/contracts/world.ts at `shape`, T55, restated by kit/REQUESTS.md R228, Dec 10, 2026): 0 is NOUGHT,
      // the tick of a turn or of the release: it has flown nothing, so it stands at the start of its ease and lays no trace; BELOW 0 is NOT TOLD
      // (its shape says no `sinceTurn`), "and the trace is then drawn as before the word": the bird whole and the trace at its whole length (PICK:
      // this painter was written after the word, so "before the word" is the form that reads no corner).
      const told = item.arc >= 0;
      const on = told ? eased(item.arc / (FALCONS.easeR * r)) : 1;
      const bx = item.x, by = item.y - height * FALCONS.low;
      layShotShadow(sink, item.x, item.y, r, left * on, shadow(), FALCONS.shadowDiscs);
      const long = item.size2 <= 0 ? 0 : told ? Math.min(item.arc, FALCONS.traceR * r) : FALCONS.traceR * r;
      const alpha = FALCONS.traceAlpha * left * on * bright;
      if (long > 0 && alpha > 0) {
        // the shape `fade` falls from its near end to nothing at its far end: the near end on the bird, the far
        // end behind it. A wide faint halo, the line, its pale core.
        const mx = bx - (Math.cos(way) * long) / 2, my = by - (Math.sin(way) * long) / 2;
        sink.add('fade', mx, my, long, FALCONS.haloWide * r, way + Math.PI, w.line, alpha * FALCONS.haloAlpha);
        sink.add('fade', mx, my, long, FALCONS.traceWide * r, way + Math.PI, w.line, alpha);
        sink.add('fade', mx, my, long, FALCONS.traceWide * r * FALCONS.traceCore, way + Math.PI, w.pale, alpha);
      }
      if (left * on > 0) layBird(sink, w, bx, by, k, way, left * on);
      return;
    }
    // Strike where the weapon landed, even if the target died. Only the bird
    // returns; kept circles still give the current rider position in x2/y2.
    const dx = item.x2 - item.x, dy = item.y2 - item.y;
    const gone = item.endAt !== undefined;
    const opened = (item.until ?? now) - facts.hitTicks + 1;
    const spent = gone || !(facts.hitTicks > 1) ? 1 : clamp01((now - opened) / (facts.hitTicks - 1));
    const home = item.endAt !== undefined && item.keptUntil !== undefined
      ? eased((now - item.endAt) / Math.max(1, item.keptUntil - item.endAt)) : 0;
    const sx = item.x, sy = item.y - height * FALCONS.strikeLow;
    const crackle = book(w.crackle);
    if (crackle && crackle.wL > 0) {
      const c = ((2 * r * FALCONS.burst) / crackle.wL) * (FALCONS.burstFrom + (1 - FALCONS.burstFrom) * spent);
      twice(sink, w.crackle, crackle, sx, sy, crackle.wL * c, crackle.hL * c, turnOf(item.id), left * bright);
    }
    const way = home > 0 ? Math.atan2(dy, dx) : item.falconApproach ?? Math.atan2(-dy, -dx);
    const lift = height * (FALCONS.low - FALCONS.strikeLow);
    layBird(sink, w, sx + dx * home, sy + (dy - lift) * home, k, way, left);
  };
}
