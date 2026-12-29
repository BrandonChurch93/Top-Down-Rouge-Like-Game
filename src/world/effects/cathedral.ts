/**
 * THE CATHEDRAL OF DAWN (game-plan/BALANCE-weapons.md l.1056 to l.1070, the row; l.1126 to l.1132, the fusion of
 * the Censer and the Saint's Ray: "Keeps from the Censer: the smoke circle, tighter and hotter. From the Ray: beams
 * and Smite."; "Smoke: radius 1.2 L ... Star: six beams 4.5 L long and 0.5 L wide, one on the facing and then
 * every 60 deg, flash every 1.0 s"; "Aim: Fixed pattern, star, turned with the facing."; game-plan/SOUND.md l.352,
 * W078: "Six rays of light flashing out at once: one short bright airy burst ..., cut off quickly";
 * game-plan/GAME-PLAN-catalogue.md l.203, the picture WE-FU4-2, a WORKING PICK, NOT APPROVED). THE LEAD'S ORDER of
 * Dec 9, 2026, 3:57 AM MT: "the five fusions, the Comet Flail first, then the Cathedral of Dawn ... Each new look
 * goes on the list of looks that wait on my look".
 *
 * THE ITEMS the scene hands, of the rules' three shapes (src/sim/weapons/cathedral_of_dawn.ts), all of the one look:
 *   - `smoke`: a circle at the knight, its radius the radius that hits, for as long as the fusion is carried. The
 *     scene lays it with the ground looks, under the bodies and under their one cap (src/scenes/level/kinds.ts,
 *     SHAPES_ON_THE_GROUND; row O2110);
 *   - `beam<b>@<tick>`: a box a beam (src/scenes/level/model.ts, shapeInto: x, y the box's MIDDLE, x2, y2 the
 *     middle of its far short side, so the knight's end is twice the middle less the far end; size its HALF width;
 *     angle its long way), live on the flash's ONE tick, then let go and listed on by the scene (endAt, keptUntil);
 *   - `tell<b>@<due>`: the beam the next flash will be, in the phase `tell`.
 *
 * WHAT IS LAID. THE SMOKE: the Censer's own curls in the gold of the fusion's icon (assets-src/fx-cathedral/cut.py:
 * no take; the alpha the Censer's, pixel for pixel), ONE picture laid ONCE as paint, as large as the circle that
 * hits, so the curls end on the reach at every Area; never over the plan's cap of a ground effect (l.1211); it
 * turns by the tick, once in so many of ITS OWN ticks of damage, which are shorter than the Censer's: "hotter".
 * A TELL: NOTHING (weapons.ts, notTell). A BEAM: inside the rules' box and nowhere else, by code alone, as the
 * Ray's beam is made (ray.ts, RAY: gold layers that narrow to a thin pale core, each rising out of nothing at the
 * knight and falling to nothing at the tip), in the two colours MEASURED on the fusion's icon. It is whole on the
 * flash's one tick; let go, it is cut off quickly: fainter and narrower tick by tick while its near end leaves
 * the knight outward, so the six rays are seen to flash OUT.
 *
 * No added light: all of it is paint (flare.ts: under the player's Flashing reduced and off the paint stays).
 * This file reads no clock and keeps no memory.
 */
import type { WorldItem, WorldPainter, WorldSink } from '../../contracts/world';
import { settingNumber } from '../../data/index';
import { CENSER_FRAME, CENSER_PART_SETTING } from './open';
import { ringLeft } from './pyre';
import { RAY } from './ray';
import type { FrameBook, SettingsOf } from './steel';

export const CATHEDRAL_LOOK = 'cathedral_of_dawn';
export const CATHEDRAL_PART = 'fx-cathedral';
/** The part's one frame: the smoke (assets-src/fx-cathedral/part.json). */
export const CATHEDRAL_SMOKE = `${CATHEDRAL_PART}/smoke`;
/** The settings the part is sized by: the smoke's radius by the cap of Area (part.json, `size.setting` by `size.times`). */
export const CATHEDRAL_PART_SETTING = 'f_cathedral_smoke_radius_L';
export const CATHEDRAL_AREA_CAP_SETTING = 'area_mult_cap';
/** The smoke's own tick of damage: it turns by it (index.ts, cathedralTurnTicks). */
export const CATHEDRAL_TICK_SETTING = 'f_cathedral_tick_s';
/** The plan's most opacity of a ground effect (BALANCE-weapons.md l.1211), by name. */
export const CATHEDRAL_MOST_SETTING = 'weapon_ground_alpha_max';

/**
 * The beams' two colours, MEASURED on the fusion's icon (assets-src/fx-cathedral/pieces/index.json; held to it by
 * tests/world/effects/cathedral.test.ts): `gold` the middle colour of the star's gold points, `pale` of the
 * smoke's own palest paint.
 */
export const CATHEDRAL_CUT = { gold: 0xe79f1f, pale: 0xfdfdec } as const;

/** PICKS of the look, each a share or a count, none a number of the game. */
export const CATHEDRAL = {
  /** The smoke is laid at this share of the cap and not at the cap itself: the Censer's own room of two steps of an 8-bit channel (open.ts, CENSER.under). */
  under: 0.96,
  /** The smoke turns once in this many of its own ticks of damage: the Censer's own count (open.ts, CENSER.ticksATurn), so the shorter tick turns it faster. */
  ticksATurn: 16,
  /** The middle is clear to this share of the radius (the Censer's own bound, open.ts, CENSER.clear; MEASURED on this part's frame by its cut). */
  clear: 0.55,
  // A beam's layers and its core are the Ray's own (ray.ts, RAY.glow, RAY.core): "From the Ray: beams".
  /** The share of the beam's length, from where its light begins, over which every layer rises out of nothing (the Ray's own). */
  root: RAY.root,
  /** The share of the beam's length, at its far end, over which every layer falls to nothing (the Ray's own). */
  tip: RAY.tip,
  /** Let go, the beam's near end leaves the knight outward: on the last kept tick it would stand this share of the length from him. */
  leaves: 0.5,
  /** Let go, the beam closes down toward this share of its width. */
  closeTo: 0.35,
} as const;

const TURN = Math.PI * 2;
const WHITE = 0xffffff;

/**
 * The painter of the smoke: one circle of the rules, one picture. `partRadiusL`: the radius the part is sized for
 * (index.ts, cathedralPartRadiusL); `turnTicks`: the ticks of the rules in which it turns once; `mostAlpha`: the
 * plan's most opacity of a ground effect.
 */
export function cathedralSmoke(book: FrameBook, settings: SettingsOf, partRadiusL: number, turnTicks: number, mostAlpha: number): WorldPainter {
  const censerRadiusL = settingNumber(CENSER_PART_SETTING);
  return (item: WorldItem, sink: WorldSink): void => {
    if (!(item.size > 0) || !(partRadiusL > 0)) return;
    // The same curls are resident at the Censer's scale. Check each draw for the gold cut.
    const gold = book(CATHEDRAL_SMOKE);
    const smoke = gold ?? book(CENSER_FRAME);
    if (!smoke) return;
    const { brightness } = settings(sink);
    const most = mostAlpha < 0 ? 0 : mostAlpha > 1 ? 1 : mostAlpha;
    const alpha = most * CATHEDRAL.under * (brightness > 1 ? 1 : brightness);
    if (!(alpha > 0)) return;
    const k = item.size / (gold ? partRadiusL : censerRadiusL);
    const turn = turnTicks > 0 ? ((sink.now ?? 0) / turnTicks) * TURN : 0;
    // The smoke always belongs to the rider. Circle x2/y2 carry the displayed
    // mount even on first sight, before shape history can interpolate x/y.
    sink.picture(gold ? CATHEDRAL_SMOKE : CENSER_FRAME, item.x2, item.y2, smoke.wL * k, smoke.hL * k, turn, WHITE, alpha, smoke.ax, smoke.ay, false);
  };
}

/**
 * The painter of a beam of the star: one box of the rules, one beam. `book`: where the pack holds no frame of the
 * smoke nothing of the look is laid, no star alone.
 */
export function cathedralStar(book: FrameBook, settings: SettingsOf): WorldPainter {
  return (item: WorldItem, sink: WorldSink): void => {
    if (item.x2 === undefined || item.y2 === undefined) return;
    if (!book(CATHEDRAL_SMOKE) && !book(CENSER_FRAME)) return;
    const half = item.size ?? 0;
    // the knight's end of the box, and the box's whole length along its way
    const rx = 2 * item.x - item.x2, ry = 2 * item.y - item.y2;
    const length = Math.hypot(item.x2 - rx, item.y2 - ry);
    if (!(half > 0) || !(length > 0)) return;
    // what is left of the flash: whole while the rules list it, then less tick by tick over the time the scene lists it on
    const left = ringLeft(item, sink);
    if (left <= 0) return;
    const strength = settings(sink).brightness * left;
    if (!(strength > 0)) return;
    const way = item.angle ?? Math.atan2(item.y2 - ry, item.x2 - rx);
    const c = Math.cos(way), s = Math.sin(way);
    const open = CATHEDRAL.closeTo + (1 - CATHEDRAL.closeTo) * left;
    // the light's near end: at the knight on the flash, then outward
    const from = length * CATHEDRAL.leaves * (1 - left);
    const rise = length * CATHEDRAL.root, fall = length * CATHEDRAL.tip, body = length - from - rise - fall;
    if (!(body > 0)) return;
    const on = (mid: number): [number, number] => [rx + c * mid, ry + s * mid];
    const [ax, ay] = on(from + rise / 2), [bx, by] = on(from + rise + body / 2), [tx, ty] = on(length - fall / 2);
    const lay = (wide: number, alpha: number, colour: number): void => {
      const w = 2 * half * wide * open, a = alpha * strength;
      if (!(w > 0) || !(a > 0)) return;
      sink.add('fade', ax, ay, -rise, w, way, colour, a);
      sink.add('box', bx, by, body, w, way, colour, a);
      sink.add('fade', tx, ty, fall, w, way, colour, a);
    };
    for (const g of RAY.glow) lay(g.wide, g.alpha, CATHEDRAL_CUT.gold);
    lay(RAY.core.wide, RAY.core.alpha, CATHEDRAL_CUT.pale);
  };
}
