/**
 * THE CINDER HATCHETS' HATCHET IN FLIGHT (game-plan/GAME-PLAN-catalogue.md l.25: "A fan of iron hatchets with
 * ember edges."; game-plan/BALANCE-weapons.md l.379 and l.392: "hatchet hit radius; Area scales it";
 * game-plan/sound/cues.tsv l.38: "tumbling, chopping spins fanning away, their edges trailing a thin hiss of
 * sparks."). THE LEAD'S RULING of Dec 6, 2026, 4:30 AM MT on the sheet of 4:12 AM MT (assets-src/fx-hatchet/proof,
 * "one more column"): "CINDER HATCHETS: THE OTHER (148 px of the wrapped haft out, the head 1.3 times as large)
 * and the fan born at the saddle ... Built red first, no take."
 *
 * The item the scene hands (src/scenes/level/model.ts, shapes and shapeInto: the rules' capsule `hatchet<n>`
 * with `flight`, src/sim/weapons/cinder_hatchets.ts): x, y = where the hatchet was a tick ago, x2, y2 = where it
 * is; size = the hit radius, Area in it; id = the shape's own; stateSince = the tick it was loosed; endAt,
 * keptUntil = a shape the rules have let go. The evolved form's burst is a circle of one tick and is not this
 * painter's: the Fireball's blast is laid on it by the fit of weapons.ts (hatchetsOf).
 *
 * THE PICTURE is the weapon's own icon cut shorter in the haft by script (assets-src/fx-hatchet/cut_flight.py,
 * the lead's rule of 4:30 AM MT: "a thrown weapon's body in flight may be cut shorter in the haft by script so
 * its head reads at 100 percent in the closer view; the head's pixels are never touched and the card's icon is
 * never touched"). THE SHADOW is the plan's own law of a shot in flight (game-plan/BALANCE-feel.md l.198 to
 * l.200), as the Rune Stones' (stones.ts). THE TONGUE and the sparks are the Fireball's ball, a frame the
 * common pack holds already (assets-src/fx-fireball): no frame more for them.
 */
import type { WorldItem, WorldPainter, WorldSink } from '../../contracts/world';
import { settingNumber } from '../../data/index';
import { edgeAndShadow } from '../bodies/plan';
import RIG from '../rider/rig.json';
import { ringLeft } from './pyre';
import type { FrameBook } from './steel';
import { planShadow } from './stones';
import type { StoneShadow } from './stones';

export const HATCHET_LOOK = 'cinder_hatchets';
export const HATCHET_PART = 'fx-hatchet';
/** The radius the part is cut for (assets-src/fx-hatchet/part.json, size.setting). */
export const HATCHET_PART_SETTING = 'w_hatchets_radius_L';
export const HATCHET_FRAME = `${HATCHET_PART}/flight`;
/** The Fireball's ball (assets-src/fx-fireball, `ball`): its anchor is its bright head. */
export const HATCHET_TONGUE = 'fx-fireball/ball';
/**
 * WILDFIRE VOLLEY'S BURST (game-plan/BALANCE-weapons.md l.379, l.393): the setting of its radius, and the frames
 * laid on its circle, the Fireball's own blast and embers, which the common pack holds for this weapon already
 * (held-by.json, `fx-fireball`): no take and no frame more. The fit is `hatchetsOf` of weapons.ts.
 */
export const HATCHET_BURST_SETTING = 'w_hatchets_burst_radius_L_evolved';
export const HATCHET_BURST_FRAMES: readonly string[] = ['fx-fireball/blast', 'fx-fireball/embers'];
/**
 * THE PICTURE'S OWN FACT, MEASURED on the packer's frames (tests/world/effects/hatchet-burst.test.ts holds it to
 * them): the Fireball's blast and embers, as their painter lays them over their life (open.ts, fireballBlast),
 * paint to this many times the radius of the circle they are laid on, where a player still sees paint (the
 * picture's alpha times the opacity laid, body and glow together, 9 of 255 or more). No length of the game: a
 * share of a radius.
 */
export const HATCHET_BURST_PAINT_REACH = 1.404;
/**
 * PICK (a share): the frames' farthest paint is laid to end at this share of the burst's radius, a twentieth
 * inside the circle the rules hurt in. Reason, MEASURED on the stills of 2b8a077a, where it was laid to end ON
 * the circle: the screen draws the picture smoothed and a few px wider than its frame (4 to 6 px on the
 * computer's window), so the paint read 1.09 times the circle with no Area and 1.04 at the cap of Area; the
 * lead's bound is a tenth (fx90), and 1.09 leaves no room for another ground or window.
 */
export const HATCHET_BURST_ENDS_AT = 0.95;

/**
 * The picture's own facts, MEASURED by the cut (assets-src/fx-hatchet/pieces/flight.json; held to it by
 * tests/world/effects/hatchets.test.ts): `ownRad` the turn of the line from its butt to its top in the picture,
 * `heel` where the heel of its bit stands from the point it turns about, in hit radii.
 */
export const HATCHET_CUT = { ownRad: -0.730815, heel: [0.200569, 0.382481] as readonly [number, number] } as const;

/** THE PICKS of the look, each the painter's and each one line (none is a number of the game). */
export const HATCHETS = {
  /** PICK (the sheets of Dec 6, 2026, 3:55 and 4:12 AM MT): the share of the height a shot flies at (`shot_flight_height_L`) the hatchet flies at, as the Rune Stones' stone. */
  low: 0.5,
  /** PICK, on the ruled sheet: whole turns a second of the rules' ticks, the edge leading over the top ("tumbling, chopping spins"). */
  turnsASecond: 3,
  /** PICK: the turn between two neighbouring hatchets of a fan at one tick, in turns (the Rune Stones' own share). */
  apart: 0.381966,
  /** PICK: the stands a hatchet may begin its turn at; a shape's id is folded to one of them. */
  stands: 64,
  /** PICK: the discs the shadow's soft edge is made of (as the bolts', shots.ts). */
  shadowDiscs: 3,
  /** PICK, on the ruled sheet ("the fan born at the saddle"): a hatchet born at the saddle is on its lane, its shadow whole, after this many L of flight. */
  easeL: 1,
  /**
   * RULED by the lead on the built sheet (Dec 6, 2026, 5:22 AM MT): the tongue's length as a multiple of the hit
   * radius, two thirds of the 1.5 it was first built at, "so the head's outline reads first" (the plan's draft:
   * "a short deep-orange tongue off its heel"). It is laid before the hatchet, so it lies under it.
   */
  tongue: 1,
  /** PICK, on the ruled sheet: the sparks behind a hatchet at one time. */
  sparks: 3,
  /** PICK, on the ruled sheet: the ticks between two sparks shed from the heel. */
  sparkEvery: 4,
  /** PICK, on the ruled sheet: a spark's length as a share of the tongue's. */
  sparkShare: 0.3,
} as const;

const WHITE = 0xffffff;
const TURN = Math.PI * 2;
const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);
/** An even coming and going, 0 to 1. */
export const eased = (v: number): number => { const e = clamp01(v); return e * e * (3 - 2 * e); };

/**
 * THE SADDLE (MY PICK, said in the report of Dec 6, 2026, 4:35 AM MT): the knight's seat on the first key of his
 * gallop, in L from his ground point as he faces right (src/world/rider/rig.json, the knight's painter's own
 * file, read and not written). A painter of a weapon's shape is not handed the knight's pose: where he halts or
 * rears, the seat of that key stands a little off this one.
 */
export function saddleOfTheRig(): readonly [number, number] {
  const first = RIG.gallop[0] as keyof typeof RIG.states;
  const seat = RIG.states[first].seat;
  return [seat[0]!, seat[1]!];
}

/** THE SHADOW of a shot on its ground point (BALANCE-feel.md l.200), `left` of its strength. Lent to glaive.ts. */
export function layShotShadow(sink: WorldSink, x: number, y: number, r: number, left: number, shadow: StoneShadow, discs: number): void {
  if (!(left > 0)) return;
  const sw = r * shadow.wide, sh = r * shadow.tall;
  const feather = settingNumber('shot_shadow_feather_L');
  const each = 1 - Math.pow(1 - clamp01(shadow.strength * left), 1 / discs);
  const rgb = edgeAndShadow().shadowRgb;
  for (let i = 0; i < discs; i++) {
    const g = discs > 1 ? feather * (0.5 - i / (discs - 1)) : 0;
    sink.add('disc', x, y, Math.max(0, sw + g), Math.max(0, sh + g), 0, rgb, each);
  }
}

/**
 * The painter of one hatchet. `partRadiusL`: the radius the part is cut for (HATCHET_PART_SETTING).
 * `ticksASecond`: the rules' ticks in a second. `stepL`: the L a hatchet flies in a tick by the data
 * (`w_hatchets_speed_L_s` over the ticks; index.ts hands it): the rules cut a hatchet's LAST step to what is left
 * of its range, so the way flown is reckoned on the longer of the capsule and this. This file reads no clock.
 */
export function cinderHatchet(book: FrameBook, partRadiusL: number, ticksASecond: number, stepL: number, shadow: () => StoneShadow = planShadow): WorldPainter {
  const [seatX, seatY] = saddleOfTheRig();
  return (item: WorldItem, sink: WorldSink): void => {
    if (item.shape !== 'capsule' || !(item.size > 0) || !(partRadiusL > 0) || !(ticksASecond > 0)) return;
    const f = book(HATCHET_FRAME);
    if (!f) return;
    const left = ringLeft(item, sink);
    if (!(left > 0)) return;
    const r = item.size;
    const dx = item.x2 - item.x, dy = item.y2 - item.y;
    const long = Math.hypot(dx, dy);
    const way = long > 0 ? Math.atan2(dy, dx) : 0;
    const cos = Math.cos(way), sin = Math.sin(way);
    const now = sink.now ?? item.stateSince ?? 0;
    // a hatchet the rules have let go stands where it ended; a live one goes from the capsule's first end to its
    // second by the share between two ticks, so it is never outside the capsule the rules hit with
    const gone = item.endAt !== undefined;
    const share = gone ? 1 : now - Math.floor(now);
    const gx = item.x + dx * share, gy = item.y + dy * share;
    const age = Math.max(0, (gone ? item.endAt! : now) - (item.stateSince ?? now));
    const step = Math.max(long, stepL);
    const flying = cos < 0 ? -1 : 1;
    const lift = settingNumber('shot_flight_height_L') * HATCHETS.low;
    /** Where the hatchet is drawn `back` ticks before now, from its ground point then: born at the saddle, eased to its lane. */
    const drawnAt = (a: number): { x: number; y: number; on: number } => {
      const on = eased(HATCHETS.easeL > 0 ? (a * step) / HATCHETS.easeL : 1);
      const bx = gx - cos * step * (age - a), by = gy - sin * step * (age - a);
      return { x: bx + seatX * flying * (1 - on), y: by + seatY * (1 - on) - lift * on, on };
    };
    const stand = (Math.abs(Math.trunc(item.id)) % HATCHETS.stands) * HATCHETS.apart;
    const turns = Math.max(0, now - (item.stateSince ?? now)) / ticksASecond * HATCHETS.turnsASecond;
    // the edge leads over the top: with the clock flying right; flying left the picture is mirrored top to bottom and turns against it
    const rotAt = (turn: number): number => (flying > 0 ? way - HATCHET_CUT.ownRad + turn * TURN : way + HATCHET_CUT.ownRad - turn * TURN);
    const rot = rotAt((turns + stand) % 1);
    const k = r / partRadiusL;
    const heelAt = (turnRot: number): readonly [number, number] => {
      const hx = HATCHET_CUT.heel[0] * r, hy = HATCHET_CUT.heel[1] * r * flying;
      return [hx * Math.cos(turnRot) - hy * Math.sin(turnRot), hx * Math.sin(turnRot) + hy * Math.cos(turnRot)];
    };
    const at = drawnAt(age);
    layShotShadow(sink, gx, gy, r, left * at.on, shadow(), HATCHETS.shadowDiscs);
    const ball = book(HATCHET_TONGUE);
    if (ball && ball.wL > 0) {
      const ts = (HATCHETS.tongue * r) / ball.wL;
      const life = HATCHETS.sparks * HATCHETS.sparkEvery;
      for (let n = HATCHETS.sparks - 1; n >= 0; n--) {
        const born = (Math.floor(age / HATCHETS.sparkEvery) - n) * HATCHETS.sparkEvery;
        const old = age - born;
        if (born < 1 || old >= life) continue;
        // shed where the heel stood then; it stays there, falls a little and thins
        const then = drawnAt(born);
        const bornTurns = turns - old / ticksASecond * HATCHETS.turnsASecond;
        const [hx, hy] = heelAt(rotAt((((bornTurns + stand) % 1) + 1) % 1));
        const fall = (old / life) * (old / life) * lift;
        sink.picture(HATCHET_TONGUE, then.x + hx, then.y + hy + fall, ball.wL * ts * HATCHETS.sparkShare, ball.hL * ts * HATCHETS.sparkShare, way, WHITE, (1 - old / life) * left, ball.ax, ball.ay, false);
      }
      const [hx, hy] = heelAt(rot);
      sink.picture(HATCHET_TONGUE, at.x + hx, at.y + hy, ball.wL * ts, ball.hL * ts, way, WHITE, left, ball.ax, ball.ay, false);
    }
    sink.picture(HATCHET_FRAME, at.x, at.y, f.wL * k, f.hL * k * flying, rot, WHITE, left, f.ax, f.ay, false);
  };
}
