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
 * painter's: `hatchetBurst` below lays it, by the fit of weapons.ts (hatchetsOf).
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
import { FIREBALL_PAINT_REACH, FIREBALL_RING_REACH, turnOf, twice } from './open';
import { ringLeft } from './pyre';
import type { FrameBook, SettingsOf } from './steel';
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
 * THE PICTURES' OWN FACTS, MEASURED on the packer's frames (tests/world/effects/hatchet-burst.test.ts holds them
 * to the frames): the Fireball's blast, and its ring of embers, each laid whole on a circle, paint to this many
 * times that circle's radius, where a player still sees paint (the picture's alpha times the opacity laid, body
 * and glow together, 9 of 255 or more). No length of the game: shares of a radius. The numbers stand once, with
 * the pictures' own painter (open.ts), which is sized by them too since the lead's fx92.
 */
export const HATCHET_BURST_PAINT_REACH = FIREBALL_PAINT_REACH;
export const HATCHET_BURST_RING_REACH = FIREBALL_RING_REACH;
/**
 * PICK (a share): the frames' farthest paint is laid to end at this share of the burst's radius, a twentieth
 * inside the circle the rules hurt in. Reason, MEASURED on the stills of 2b8a077a, where it was laid to end ON
 * the circle: the screen draws the picture smoothed and wider than its frame (5 to 6 px on the computer's
 * window with no Area, 2 to 4 px at the cap of Area, MEASURED on the stills of 5f668708), so the paint read 1.09
 * times the circle with no Area and 1.04 at the cap; the lead's bound is a tenth (fx90), and 1.09 leaves no
 * room for another ground or window.
 */
export const HATCHET_BURST_ENDS_AT = 0.95;
/**
 * PICKS of the burst's look, every one a share (of its life, of a size): no length or time of the game stands
 * here. The lead's word of Dec 10, 2026, 10:17 PM MT (fx92) on the burst laid by the Fireball's own shares: its
 * end was gone in one step (MEASURED: 0.42 of its strongest paint between its last tick and nothing), and with
 * no Area it read as the spark of a hit.
 */
export const HATCHET_BURST = {
  /** The burning death alone grows from this share to whole at `fullBy` of its life. */
  from: 0.45,
  fullBy: 0.3,
  /** From this share of the life on the flame thins; the ring from `ringFadeFrom`. Both are nothing at the life's end. */
  fadeFrom: 0.25,
  ringFadeFrom: 0.5,
  /** How they thin: what is left of the way to the end, to this power. Over 1, so the most goes first and the least last: the last step to nothing is the smallest. The flame goes sooner than the ring: the body it struck shows again while the ring still rides. */
  flameFall: 2,
  ringFall: 1.7,
  /** THE RING RIDES OUT, which no spark of a hit does: this share of its last size on the first tick, fast first, whole at the life's end, where its farthest paint ends with the flame's. */
  ringFrom: 0.4,
  /** Under the whole flame a body still shows: the paint is see-through (the Fireball's own two). */
  body: 0.6,
  glow: 0.4,
  /** The ring is laid OVER the flame and at its whole strength: thin strands, which under the flame or see-through were not seen to ride (the first stills of this painter, 3753915a). */
  ringBody: 1,
  ringGlow: 0.6,
} as const;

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

// Until the flight sheet returns, fit common's wrapped grip and the broad
// steel before its point to the 370 × 324 flight cut, including the heel.
const IRON = 'fx-knife/knife';
const ironCut = {
  from: 0, to: 0, dx: 0, dy: 0,
  pins: { columns: 5, points: [
    [0, 0, 0, 275], [.36, 0, 201, 85], [.44, 0, 246, 0], [.58, 0, 308, 30], [.72, 0, 365, 66],
    [0, .5, 18, 296], [.36, .5, 220, 108], [.44, .5, 257, 90], [.58, .5, 300, 140], [.72, .5, 330, 198],
    [0, 1, 39, 317], [.36, 1, 225, 140], [.44, 1, 240, 150], [.58, 1, 247, 213], [.72, 1, 224, 269],
  ].map(([u, v, x, y]) => ({ u, v, du: x / 370 - u, dv: y / 324 - v })) },
};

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
    if (!f && !book(IRON)) return;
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
    // A full-step draw (including hit stop) still shows this capsule's tip,
    // not the beginning of a new step. Its until is the tick it swept.
    const tick = item.endAt ?? item.until ?? Math.floor(now);
    const share = gone ? 1 : clamp01(now - tick);
    const gx = item.x + dx * share, gy = item.y + dy * share;
    // endAt is the tick of the final capsule. Its second end is reached
    // one step later. The kept picture fades there; it is no longer flying.
    const age = Math.max(0, tick - (item.stateSince ?? now) + share);
    const step = Math.max(long, stepL);
    const flying = cos < 0 ? -1 : 1;
    const lift = settingNumber('shot_flight_height_L') * HATCHETS.low;
    const stand = (Math.abs(Math.trunc(item.id)) % HATCHETS.stands) * HATCHETS.apart;
    const rotAt = (turn: number): number => (flying > 0 ? way - HATCHET_CUT.ownRad + turn * TURN : way + HATCHET_CUT.ownRad - turn * TURN);
    let startX = seatX * flying, startY = seatY;
    if (item.hatchetGrip) {
      // The wrapped haft at (55,256), not the centre of the blade at (181,187),
      // leaves the glove. Lead with the edge instead of spinning into the helm.
      const initial = rotAt(0);
      const hx = -126 / 214.39 * r, hy = 69 / 214.39 * r * flying;
      startX = item.hatchetGrip.x - hx * Math.cos(initial) + hy * Math.sin(initial);
      startY = item.hatchetGrip.y - hx * Math.sin(initial) - hy * Math.cos(initial);
    }
    /** Ease the fan from its committed release to its original lane. */
    const drawnAt = (a: number): { x: number; y: number; on: number } => {
      const release = eased(HATCHETS.easeL > 0 ? (a * step) / HATCHETS.easeL : 1);
      // A close piercing hit joins the flight lane at normal flying height.
      // Keep it there on subsequent steps instead of lifting back to the hand.
      const on = item.what === 'pierced' || item.what === 'impact' ? 1 : item.what === 'pierce'
        ? Math.max(release, eased(a - (tick - (item.stateSince ?? tick)))) : release;
      // The last step can be shorter than the preceding ones. Trace old
      // sparks back from its start rather than through the stopping crest.
      const back = step * (age - a) - (step - long) * Math.min(share, age - a);
      const bx = gx - cos * back, by = gy - sin * back;
      return { x: bx + startX * (1 - on), y: by + startY * (1 - on) - lift * on, on };
    };
    const spin = (a: number) => {
      const phase = item.hatchetGrip ? (stand % 1) * eased(a * step / HATCHETS.easeL) : stand;
      return rotAt((a / ticksASecond * HATCHETS.turnsASecond + phase) % 1);
    };
    // the edge leads over the top: with the clock flying right; flying left the picture is mirrored top to bottom and turns against it
    const rot = spin(age);
    const k = r / partRadiusL;
    const heelAt = (turnRot: number): readonly [number, number] => {
      const hx = HATCHET_CUT.heel[0] * r, hy = HATCHET_CUT.heel[1] * r * flying;
      return [hx * Math.cos(turnRot) - hy * Math.sin(turnRot), hx * Math.sin(turnRot) + hy * Math.cos(turnRot)];
    };
    // Even a barrier inside the saddle ease ends the throw at the real
    // contact. Settle over a clipped step, never past the capsule tip.
    const impact = item.what === 'impact' || item.what === 'directImpact';
    const landing = gone ? 1 : impact || long < stepL - 1e-6 ? eased(share) : 0;
    const at = drawnAt(age);
    at.x += (gx - at.x) * landing;
    at.y += (gy - at.y) * landing;
    at.on += (1 - at.on) * landing;
    layShotShadow(sink, gx, gy, r, left * at.on, shadow(), HATCHETS.shadowDiscs);
    const ball = book(HATCHET_TONGUE);
    if (ball && ball.wL > 0) {
      const ts = (HATCHETS.tongue * r) / ball.wL;
      const life = HATCHETS.sparks * HATCHETS.sparkEvery;
      for (let n = HATCHETS.sparks - 1; n >= 0; n--) {
        const born = (Math.floor(age / HATCHETS.sparkEvery) - n) * HATCHETS.sparkEvery;
        const old = age - born;
        if (born < 1 || old >= life || (gone && old === 0)) continue;
        // shed where the heel stood then; it stays there, falls a little and thins
        const then = drawnAt(born);
        const [hx, hy] = heelAt(spin(born));
        const fall = (old / life) * (old / life) * lift;
        sink.picture(HATCHET_TONGUE, then.x + hx, then.y + hy + fall, ball.wL * ts * HATCHETS.sparkShare, ball.hL * ts * HATCHETS.sparkShare, way, WHITE, (1 - old / life) * left, ball.ax, ball.ay, false);
      }
      const [hx, hy] = heelAt(rot);
      sink.picture(HATCHET_TONGUE, at.x + hx, at.y + hy, ball.wL * ts, ball.hL * ts, way, WHITE, left, ball.ax, ball.ay, false);
    }
    if (f) sink.picture(HATCHET_FRAME, at.x, at.y, f.wL * k, f.hL * k * flying, rot, WHITE, left, f.ax, f.ay, false);
    else {
      const px = r / 214.39;
      sink.picture(IRON, at.x, at.y, 370 * px, 324 * px * flying, rot, 0xffcc96, left, 181 / 370, 187 / 324, false, 0, ironCut);
    }
  };
}

/** Fast first, then slowing to its end. */
const flung = (t: number): number => { const u = 1 - clamp01(t); return 1 - u * u * u; };
/** What is left of a thing that thins from `from` of the life to nothing at its end. */
const left = (t: number, from: number, power: number): number => Math.pow(1 - clamp01((t - from) / (1 - from)), power);

/**
 * WILDFIRE VOLLEY'S BURST. It reads: x, y = the burst's middle; size = the radius the rules hurt in, Area in it;
 * t = the share of its life (the fit counts it over the ticks the scene lists the circle). `radiusL`: the radius
 * the Fireball's pieces were painted for (assets-src/fx-fireball/part.json).
 * What it lays, of the Fireball's two pictures and no other: THE FLAME at full reach on the single damage
 * tick, then thinning; over it THE RING, riding out from the middle to the circle through
 * the whole life and thinning in its second half. Both are laid so much smaller than the Fireball lays them that their
 * farthest paint ends at HATCHET_BURST_ENDS_AT of the circle (the lead's fx90: within a tenth of the circle that
 * hurts); nothing is cut. Under the player's `flashing` reduced and off the light is not laid and the paint
 * stays (open.ts, twice).
 */
export function hatchetBurst(book: FrameBook, settings: SettingsOf, radiusL: number, deathShare?: number): WorldPainter {
  return (item: WorldItem, sink: WorldSink): void => {
    if (!(item.size > 0) || !(radiusL > 0)) return;
    const [flameName, ringName] = HATCHET_BURST_FRAMES as readonly [string, string];
    // A burning death uses the flame alone. Only a damaging burst needs the ring.
    const flame = book(flameName);
    const ring = deathShare === undefined ? book(ringName) : null;
    if (!flame || (deathShare === undefined && !ring)) return;
    const t = clamp01(item.t / (deathShare ?? 1));
    const { brightness } = settings(sink);
    const ends = (item.size * HATCHET_BURST_ENDS_AT) / radiusL;
    const rot = turnOf(item.x, item.y);
    const scale = deathShare === undefined ? 1
      : HATCHET_BURST.from + (1 - HATCHET_BURST.from) * flung(t / HATCHET_BURST.fullBy);
    const s = (ends / HATCHET_BURST_PAINT_REACH) * scale;
    twice(sink, flameName, flame, item.x, item.y, flame.wL * s, flame.hL * s, rot, left(t, HATCHET_BURST.fadeFrom, HATCHET_BURST.flameFall) * brightness, HATCHET_BURST.body, HATCHET_BURST.glow);
    if (!ring) return;
    const e = (ends / HATCHET_BURST_RING_REACH) * (HATCHET_BURST.ringFrom + (1 - HATCHET_BURST.ringFrom) * flung(t));
    twice(sink, ringName, ring, item.x, item.y, ring.wL * e, ring.hL * e, rot, left(t, HATCHET_BURST.ringFadeFrom, HATCHET_BURST.ringFall) * brightness, HATCHET_BURST.ringBody, HATCHET_BURST.ringGlow);
  };
}
