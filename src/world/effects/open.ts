// The six weapons a run opens (P11 of work/SAMPLE-MAP.md, sections 1.4 and 3.2): the Fireball's ball and
// blast, the Frost Horn's gust, the Iron Bulwark's wave, the Thunder Bell's bolt, the Censer's circle of smoke,
// the Blight Curse's vine. Each is a painted piece laid on the shape of the rules; the shape comes from the
// item and the picture is sized to it, never the other way (kit/03-METHOD.md l.109). Growth, fades, turning
// and flicker are by code (the same line).
//
// Every painter is a function of its item and of the sink's `now` and of nothing else: no clock of the wall,
// no random number, no memory. What each reads of an item is said at the painter. The scene lists no item for
// a weapon's shape yet (CONTRACT 3's `state.shapes`, granted for SCENE 18): until it does the painters are
// proved on the dev page (src/world/effects/dev/) and named for no row of the seam.
import type { WorldItem, WorldPainter, WorldSink } from '../../contracts/world';
import { settingNumber, settingNumbers } from '../../data/index';
import { ticksOf } from '../../sim/contract/ticks';
import { flareShare, paintUnder } from './flare';
import type { FrameBook, SettingsOf } from './steel';

/** The parts of assets-src/ and of the pack (each part.json). */
export const FIREBALL_PART = 'fx-fireball';
export const HORN_PART = 'fx-horn';
export const BULWARK_PART = 'fx-bulwark';
export const BELL_PART = 'fx-bell';
export const CENSER_PART = 'fx-censer';
export const CURSE_PART = 'fx-curse';
/** The setting each part.json sizes its pieces by: the painter is given that setting's number (index.ts reads it by name). */
export const FIREBALL_PART_SETTING = 'w_fireball_radius_L_evolved';
export const HORN_PART_SETTING = 'w_horn_length_L_evolved';
export const BULWARK_PART_SETTING = 'w_bulwark_radius_L_evolved';
export const BELL_PART_SETTING = 'w_bell_strike_radius_L';
export const CENSER_PART_SETTING = 'w_censer_radius_L_evolved';
export const CURSE_PART_SETTING = 'w_curse_jump_range_L';

const WHITE = 0xffffff;
const TURN = Math.PI * 2;
const HALF_TURN_DEG = 180;

type Frame = { wL: number; hL: number; ax: number; ay: number };

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}
/** Fast at first, slow at the end: a thing thrown. */
function thrown(t: number): number {
  const u = 1 - clamp01(t);
  return 1 - u * u * u;
}
/**
 * A piece laid twice, as the Greatsword's cut is: as paint at `body` of its alpha, then as light, added, at `glow`.
 * Under the player's `flashing` reduced and off the light is NOT LAID and the paint stays at its strength
 * (game-plan/GAME-PLAN-settings.md l.36; the lead's rulings of Dec 6, 2026, 6:44 and 7:09 PM MT; flare.ts).
 * With `on` the light is laid at its share and the paint raised by what the light gave up (flare.ts, FLARE).
 * `stands` (absent: whole): how much of the piece is still there, for a piece that LEAVES by a count of its own (the
 * Thunder Bell's bolt, bellStands). It weighs the paint and the light alike AFTER the paint was raised and held at 1:
 * the raised paint of a strong piece is held at 1, and a leaving weight laid before that hold is cut off at its top,
 * so the piece would stand nearly whole a tick longer and go the faster after (MEASURED Dec 12, 2026, 2:10 AM MT on
 * the two cures joined, tests/world/effects/bell-reads.test.ts: steps of 0.232, 0.384 and 0.384 of the bolt's paint
 * where a third each was built; the sheets' builder's mail of 2:07 AM MT).
 */
export function twice(sink: WorldSink, name: string, f: Frame, x: number, y: number, sx: number, sy: number, rot: number, alpha: number, body: number, glow: number, stands = 1): void {
  if (alpha <= 0 || stands <= 0) return;
  const a = alpha > 1 ? 1 : alpha;
  const left = stands > 1 ? 1 : stands;
  const share = glow > 0 ? flareShare(sink) : 0;
  if (body > 0) sink.picture(name, x, y, sx, sy, rot, WHITE, left * paintUnder(a * body, a * glow, share), f.ax, f.ay, false);
  if (share > 0) sink.picture(name, x, y, sx, sy, rot, WHITE, left * a * glow * share, f.ax, f.ay, true);
}
/** A turn that is the place's own: two blasts side by side do not show one picture the same way up. The numbers are a hash's, not the game's. */
export function turnOf(x: number, y: number): number {
  const v = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return (v - Math.floor(v)) * TURN;
}

// PICKS of the Fireball's look, every one a share (of the blast's life, of its radius): no length or time
// of the game stands here.
export const FIREBALL = {
  /** The blast is this share of its radius on the first tick and whole at `fullBy` of its life. */
  from: 0.45,
  fullBy: 0.3,
  /** From this share of the life on the blast thins to nothing at the end. */
  fadeFrom: 0.4,
  /** The dying ring of flame shows from this share of the life, is strongest at `embersAt` and is at `embersEnd` of that on the last tick; it drifts out by `embersOut` of its size, to its whole size on the last tick. */
  embersFrom: 0.3,
  embersAt: 0.65,
  embersEnd: 0.45,
  embersOut: 0.08,
  /** Under the whole blast a body still shows: the paint is see-through. */
  body: 0.6,
  glow: 0.4,
  /** The ball in flight rises, at the middle of its lob, by this share of the blast's radius above its place on the ground. */
  rise: 0.5,
  ballBody: 0.9,
  ballGlow: 0.4,
} as const;

/**
 * THE TWO PICTURES' OWN FACTS, MEASURED on the packer's frames (tests/world/effects/hatchet-burst.test.ts holds
 * them to the frames): the blast, and its ring of embers, each laid whole on the circle it was cut for, show
 * paint to this many times that circle's radius, where a player still sees paint (the picture's alpha times
 * the opacity laid, body and glow together, 9 of 255 or more). cut.py measures the flame's painted radius by
 * its strong paint; the soft light about it is what reaches past. No length of the game: shares of a radius.
 */
export const FIREBALL_PAINT_REACH = 1.404;
export const FIREBALL_RING_REACH = 1.248;
/**
 * PICK (a share), the lead's word of Dec 10, 2026, 10:17 PM MT (fx92: "THE FIREBALLS OWN BLAST at 1.40 times
 * its circle: the same line holds for it as for the burst, within a tenth"): the farthest paint a player sees,
 * of the flame when it is whole and of the ring on its last tick, is laid to end at this share of the blast's
 * radius, a twentieth inside the circle the rules hurt in. The reason is the burst's own, MEASURED on its
 * stills (hatchets.ts, HATCHET_BURST_ENDS_AT): the screen draws a picture smoothed and a few px wider than its
 * frame, and laid to end ON the circle the paint read 1.09 times it.
 */
export const FIREBALL_ENDS_AT = 0.95;

/**
 * The Fireball's blast. It reads: x, y = the blast's middle; size = its radius; t = the share of its life.
 * `radiusL`: the radius the pieces were painted for (the setting part.json names). The flame's farthest seen
 * paint ends at FIREBALL_ENDS_AT of the circle of the rules when it is whole and thins from there; the dying
 * ring drifts out as before and its farthest seen paint ends at that share on its last tick; on the ticks the
 * scene keeps the circle after that, the ring stands there and thins to nothing. Nothing is cut:
 * both pictures are laid whole, smaller. Until the lead's fx92 the flame was laid by its strong paint on the
 * circle, and its light reached 1.40 times it: fire was seen where nothing was hurt.
 */
export function fireballBlast(book: FrameBook, settings: SettingsOf, radiusL: number): WorldPainter {
  return (item: WorldItem, sink: WorldSink): void => {
    if (!(item.size > 0) || !(radiusL > 0)) return;
    const blast = book(`${FIREBALL_PART}/blast`), embers = book(`${FIREBALL_PART}/embers`);
    if (!blast || !embers) return;
    const t = clamp01(item.t);
    const { brightness } = settings(sink);
    const k = (item.size * FIREBALL_ENDS_AT) / radiusL;
    const rot = turnOf(item.x, item.y);
    // AFTER THE BLAST'S LAST TICK OF THE RULES the scene lists the circle on for a short time of its own (kit/REQUESTS.md R94: `endAt`, `keptUntil`, the share 1):
    // the ring thins to nothing over those ticks, the most first, so that the step from its last kept tick to nothing is the smallest. The kept ticks are counted
    // with one more, so that it is still laid on the last of them; the painter knows no length of the scene's. Until Dec 11, 2026 it stood at `embersEnd` on every
    // kept tick and was gone in one step (MEASURED on a strip of the game's stills; tests/world/effects/fireball-end.test.ts).
    const left = item.endAt !== undefined && item.keptUntil !== undefined && sink.now !== undefined ? 1 - clamp01((sink.now - item.endAt) / (item.keptUntil - item.endAt + 1)) : 1;
    const rise = (t < FIREBALL.embersAt ? clamp01((t - FIREBALL.embersFrom) / (FIREBALL.embersAt - FIREBALL.embersFrom)) : 1 - (1 - FIREBALL.embersEnd) * clamp01((t - FIREBALL.embersAt) / (1 - FIREBALL.embersAt))) * left * left;
    const e = (k / FIREBALL_RING_REACH) * ((1 + FIREBALL.embersOut * t) / (1 + FIREBALL.embersOut));
    twice(sink, `${FIREBALL_PART}/embers`, embers, item.x, item.y, embers.wL * e, embers.hL * e, rot, rise * brightness, FIREBALL.body, FIREBALL.glow);
    // Fireball and every Hellfire child hurt the whole circle at landing.
    // Keep the shared painter's expanding flame for the Comet Flail.
    const scale = item.look === 'fireball' ? 1 : FIREBALL.from + (1 - FIREBALL.from) * thrown(t / FIREBALL.fullBy);
    const s = (k / FIREBALL_PAINT_REACH) * scale;
    const light = (1 - clamp01((t - FIREBALL.fadeFrom) / (1 - FIREBALL.fadeFrom))) * brightness;
    twice(sink, `${FIREBALL_PART}/blast`, blast, item.x, item.y, blast.wL * s, blast.hL * s, rot, light, FIREBALL.body, FIREBALL.glow);
  };
}

/**
 * The Fireball's ball on its lob. It reads: x, y = where the ball is over the ground; x2, y2 = where it was a
 * tick before (it points from there to here; `angle` where the two are one place); size = the radius of the
 * blast it will make; t = the share of the lob. The ball is drawn above its place by the lob's height (a
 * half sine of t): a thing thrown high, seen from above. `radiusL` as the blast's.
 */
export function fireballFlight(book: FrameBook, settings: SettingsOf, radiusL: number): WorldPainter {
  return (item: WorldItem, sink: WorldSink): void => {
    if (!(item.size > 0) || !(radiusL > 0)) return;
    const ball = book(`${FIREBALL_PART}/ball`);
    if (!ball) return;
    const { brightness } = settings(sink);
    const k = item.size / radiusL;
    const dx = item.x - item.x2, dy = item.y - item.y2;
    const rot = dx !== 0 || dy !== 0 ? Math.atan2(dy, dx) : item.angle;
    const up = Math.sin(clamp01(item.t) * Math.PI) * FIREBALL.rise * item.size;
    twice(sink, `${FIREBALL_PART}/ball`, ball, item.x, item.y - up, ball.wL * k, ball.hL * k, rot, brightness, FIREBALL.ballBody, FIREBALL.ballGlow);
  };
}

// PICKS of the Frost Horn's look: shares.
export const HORN = {
  /** From this share of the life on the gust thins and the dying gust shows; what is left of the gust on the last tick. */
  fadeFrom: 0.5,
  fadeTo: 0.15,
  /** The dying gust at its strongest, at the end of the life. */
  after: 0.75,
  /** Under the gust a body still shows: the paint is see-through. */
  body: 0.42,
  glow: 0.28,
} as const;

/**
 * The Frost Horn's gust on its cone. It reads: x, y = the cone's point (the knight); size = its length;
 * angle = its direction; arc = its HALF angle, in radians; t = the share of the gust's life. `angles`: the
 * whole angles of the data in degrees, for each of which cut.py bent a pair of pieces; `lengthL`: the length
 * they were laid for (the setting part.json names). The piece of the nearest angle is laid, made wider or
 * narrower by what is left, so the frost fills the cone of the rules and no more.
 */
export function hornGust(book: FrameBook, settings: SettingsOf, angles: readonly number[], lengthL: number): WorldPainter {
  return (item: WorldItem, sink: WorldSink): void => {
    if (!(item.size > 0) || !(item.arc > 0) || !(lengthL > 0) || angles.length === 0) return;
    const whole = (item.arc * 2 * HALF_TURN_DEG) / Math.PI;
    let deg = angles[0] as number;
    for (const a of angles) if (Math.abs(a - whole) < Math.abs(deg - whole)) deg = a;
    let gustName = `${HORN_PART}/gust-${deg}`, afterName = `${HORN_PART}/after-${deg}`;
    let gust = book(gustName), after = book(afterName);
    let reach = lengthL;
    const resident = !gust || !after;
    if (resident) {
      // The resident Winter Crown cut shares the cone origin, but not
      // the Horn's baked reach. Recheck the real sheet on every draw.
      const crown = settingNumbers('mutation_frost_winter_crown');
      reach = crown[1]!;
      deg = crown[2]!;
      gustName = `fx-frost/breath-${deg}`;
      afterName = `fx-frost/tail-${deg}`;
      gust = book(gustName);
      after = book(afterName);
    }
    if (!gust || !after) return;
    const t = clamp01(item.t);
    const { brightness } = settings(sink);
    const k = item.size / reach;
    const wide = Math.tan(item.arc) / Math.tan((deg * Math.PI) / HALF_TURN_DEG / 2);
    const late = clamp01((t - HORN.fadeFrom) / (1 - HORN.fadeFrom));
    twice(sink, afterName, after, item.x, item.y, after.wL * k, after.hL * k * wide, item.angle, late * HORN.after * brightness, HORN.body, HORN.glow);
    // Wind-up is a separate tell. Chill and Freeze both hit the entire moving sector from tick one.
    const light = (1 - late * (1 - HORN.fadeTo)) * brightness;
    twice(sink, gustName, gust, item.x, item.y, gust.wL * k, gust.hL * k * wide, item.angle, light, HORN.body, HORN.glow);
    // Winter Crown's feathered sides are clear at grazing contacts even
    // on the base Horn. Anchor the resident ice inward like the wide gust.
    if ((resident || item.form === 'evolved') && item.state === 'live' && item.endAt === undefined) {
      for (const side of [-1, 1]) {
        const name = resident ? 'body-ice/row' : `${HORN_PART}/front-${side < 0 ? 'a' : 'b'}`;
        const front = book(name);
        if (!front) continue;
        const edge = item.angle + side * item.arc;
        const at = item.size * 0.72;
        twice(sink, name, front, item.x + Math.cos(edge) * at, item.y + Math.sin(edge) * at,
          item.size * 0.54, side * item.size * 0.1, edge, light, HORN.body, HORN.glow);
      }
    }
  };
}

// PICKS of the Iron Bulwark's look: shares.
export const BULWARK = {
  /** From this share of the wave's life on it thins; what is left of it on the last tick. */
  fadeFrom: 0.55,
  fadeTo: 0.2,
  body: 0.7,
  glow: 0.45,
} as const;

/**
 * The Iron Bulwark's wave. It reads: x, y = the wave's middle (the knight); size = the radius of its front
 * NOW (the rules grow it tick by tick, src/sim/weapons/iron_bulwark.ts: the painter does not); t = the share
 * of the wave's life. `radiusL`: the radius the ring was laid for (the setting part.json names). The ring's
 * crisp rim lies on the front; its streaks point inward and its middle is empty: the knight stays clear.
 */
export function bulwarkWave(book: FrameBook, settings: SettingsOf, radiusL: number): WorldPainter {
  return (item: WorldItem, sink: WorldSink): void => {
    if (!(item.size > 0) || !(radiusL > 0)) return;
    const wave = book(`${BULWARK_PART}/wave`);
    if (!wave) return;
    const { brightness } = settings(sink);
    const k = item.size / radiusL;
    const late = clamp01((clamp01(item.t) - BULWARK.fadeFrom) / (1 - BULWARK.fadeFrom));
    twice(sink, `${BULWARK_PART}/wave`, wave, item.x, item.y, wave.wL * k, wave.hL * k, 0, (1 - late * (1 - BULWARK.fadeTo)) * brightness, BULWARK.body, BULWARK.glow);
  };
}

// PICKS of the Thunder Bell's look: shares.
export const BELL = {
  /**
   * The bolt stands whole through this share of the strike's life, the first half, and then leaves in EVEN steps, one a tick, the
   * last tick of the life (on which nothing of the Bell is laid) one of them (`bellStands`). At `flip` it is laid mirrored: one
   * piece flickers as two.
   * CHANGED Dec 12, 2026 (the keeper's row O2879: "the Thunder Bell's bolt that goes from a part of its weight to nothing in one
   * tick"; tests/world/effects/bell-reads.test.ts, red first): until then the bolt stood whole until the share 0.6 and was gone at
   * 0.95, which on the six ticks of the data's span was whole, whole, whole, whole, 0.43, nothing: over a half lost on one tick
   * and the rest on the next. Two shares cannot say "even steps" for a span of any ticks; the span's ticks can, so the painter is
   * handed them by name (index.ts: `w_bell_hit_s`) and the two shares `boltUntil` and `boltGone` are gone.
   * BEFORE THAT, Dec 10, 2026 (the keeper's row O2743; the same test file): from 0.3 and 0.55: the strike's life is the span the
   * bolt can hit (`w_bell_hit_s`; game-plan/BALANCE-weapons.md l.1197), and under those its later half showed the strike on the
   * ground alone, which read as a hit spark. That holds on: the bolt is laid on every tick of the span but its last and stands
   * whole through its first half. The Storm Eagles' lightning keeps the two shares of before Dec 10 as its own (falcons.ts, FALCONS).
   */
  wholeThrough: 0.5,
  flip: 0.2,
  /** The strike on the ground is this share of its radius on the first tick and `to` of it on the last; it thins from `fadeFrom` of the life to nothing. */
  from: 0.7,
  to: 1.1,
  fadeFrom: 0.4,
  body: 0.75,
  glow: 0.6,
} as const;

/** A share the scene says on a tick is that tick's number over the last's; read back as a number it may stand a hair under: this much is given. No number of the game. */
const TICK_SLACK = 1e-6;

/**
 * How much of the Thunder Bell's bolt stands at the share `t` of a strike's life of `lifeTicks` ticks (1 whole, 0 nothing).
 * The scene says the share on each tick the rules list the strike, 0 on the first and 1 on the last
 * (src/scenes/level/model.ts: (now - from) / (until - from)); the bolt holds one weight through a tick. Whole on every tick of
 * the first half (`BELL.wholeThrough`); from the last of those to the last tick of the life it loses the same part on every
 * tick, so on the last it is nothing and what went on that tick is no more than went on any tick before it.
 */
export function bellStands(t: number, lifeTicks: number): number {
  const last = Math.max(1, Math.round(lifeTicks) - 1);
  const tick = Math.min(last, Math.floor(clamp01(t) * last + TICK_SLACK));
  const whole = Math.min(last - 1, Math.floor(last * BELL.wholeThrough + TICK_SLACK));
  return tick <= whole ? 1 : 1 - (tick - whole) / (last - whole);
}

/**
 * The Thunder Bell's bolt and its strike. It reads: x, y = where the bolt lands; size = the strike's radius;
 * t = the share of the strike's life. `radiusL`: the radius the strike was laid for (the setting part.json
 * names); `lifeTicks`: the ticks of the rules the strike is listed (index.ts: the span the bolt can hit, by
 * name). The bolt stands upright on the screen with its foot on the place (a bolt from the sky, seen from
 * above, as the approved FX5-1 shows it); the strike is the round of light on the ground, on the circle of
 * the rules.
 */
export function bellBolt(book: FrameBook, settings: SettingsOf, radiusL: number, lifeTicks: number): WorldPainter {
  return (item: WorldItem, sink: WorldSink): void => {
    if (!(item.size > 0) || !(radiusL > 0)) return;
    const bolt = book(`${BELL_PART}/bolt`), strike = book(`${BELL_PART}/strike`);
    if (!bolt || !strike) return;
    const t = clamp01(item.t);
    const { brightness } = settings(sink);
    const k = item.size / radiusL;
    const s = k * (BELL.from + (BELL.to - BELL.from) * t);
    twice(sink, `${BELL_PART}/strike`, strike, item.x, item.y, strike.wL * s, strike.hL * s, turnOf(item.x, item.y), (1 - clamp01((t - BELL.fadeFrom) / (1 - BELL.fadeFrom))) * brightness, BELL.body, BELL.glow);
    twice(sink, `${BELL_PART}/bolt`, bolt, item.x, item.y, bolt.wL * k * (t < BELL.flip ? 1 : -1), bolt.hL * k, 0, brightness, BELL.body, BELL.glow, bellStands(t, lifeTicks));
  };
}

// PICKS of the Censer's look: shares and a count.
export const CENSER = {
  /**
   * The smoke between two ticks of its damage, as a share of what it is just after one. One: it stands at the
   * plan's most for a ground effect always and does not breathe (`weapon_ground_alpha_max`,
   * game-plan/BALANCE-weapons.md l.1211: "ground effects (Censer smoke, ...) never draw above this opacity
   * anywhere, so a ground danger mark under them reads"), given by index.ts. It was 0.55 until FX 13: in the
   * real level the circle's item stands at the end of the gap for as long as the weapon is carried, and at
   * that share the smoke was nearly not seen on the painted grass.
   */
  rest: 1,
  /**
   * The smoke is laid at this share of the cap, not at the cap itself. MEASURED (the dev page's measure, bare
   * floor, wide): a pixel of whole alpha laid at the cap read 0.349 to 0.353, one step of an 8-bit channel
   * over it at some places, since the cap times the channel's whole is no whole number and the screen rounds
   * more than once. A PICK: two steps of room.
   */
  under: 0.96,
  /** The smoke turns once in this many of the Censer's ticks of damage (index.ts gives the painter the ticks of the rules that is). */
  ticksATurn: 16,
  // WHAT THE PICTURE HOLDS, each a share, MEASURED on the piece's own pixels by tests/world/effects/censer-curls.test.ts
  // (kit/03-METHOD.md l.110 to l.111: the picture is sized to the hit shape, the two agree at every level):
  /** Every curl's far end lies from this share of the hit radius out, and none past the radius (the lead's bound, Dec 3, 2026, 11:13 PM MT). */
  endsFrom: 0.95,
  /** The middle is clear to this share of the hit radius: no paint nearer the knight. A PICK under what the cut measures (index.json, curls.innerPx). */
  clear: 0.55,
  /** No circle about the knight is painted further round than this share: no ring closes (LEAD-RULINGS l.377). A PICK over what the cut measures (curls.mostOfARoundPainted). */
  mostOfARound: 0.9,
} as const;

/**
 * The Censer's frame: separate inked curls of smoke round one circle, every curl ending on the circle the
 * part is sized by (assets-src/fx-censer/cut.py, the curls; the manager's word BUILD-37 4, the lead, Dec 3,
 * 2026, 10:48 PM MT: "the smoke itself draws the reach. Curls laid round the knight at the radius the hit
 * shape has at that level ..., the ring broken into separated curls (LEAD-RULINGS l.377), the middle clear,
 * inked shapes and no fog"). Until then: the wisps, pale puffs with soft edges that drew no reach.
 * Since Dec 8, 2026 the frame's line is paled to a third by script (the lead's ruling of 11:17 AM MT:
 * "33 keeps the shape and the turn", read by him as inside the manager's word, "a shape with an edge";
 * assets-src/fx-censer/RECIPE.md); the inked cut stays in the part as `curls-inked` for the blight line's puff.
 */
export const CENSER_FRAME = `${CENSER_PART}/curls`;

/**
 * The Censer's circle of holy smoke (game-plan/BALANCE-weapons.md l.803: "A circle of holy smoke"). It reads:
 * x2, y2 = the displayed knight on a live circle; size = its radius; t = the share of the gap between two ticks of
 * its damage that is spent (0 on the tick). `radiusL`: the radius the circle was laid for (the setting
 * part.json names); `turnTicks`: the ticks of the rules in which the smoke turns once; `mostAlpha`: the
 * most it is laid at where no danger mark lies under it: since kit/addenda/049 the Censer's own setting
 * (`censer_smoke_alpha_max_outside_mark`, handed by index.ts by name); until then the plan's most opacity of a
 * ground effect.
 *
 * SMOKE, AND NOTHING ELSE (the lead's order of Dec 3, 2026, 2:35 PM MT; game-plan/LEAD-RULINGS.md l.377,
 * LR290 (1): a closed loop and glow on the floor are danger's alone): ONE picture, laid ONCE, as paint and
 * never added, so no place of the floor takes more of it than `mostAlpha`; the picture is separate inked
 * curls, so no line closes about the knight. THE SMOKE DRAWS THE REACH (BUILD-37 4): the item's size is the
 * radius that hits on that tick (src/sim/weapons/censer.ts l.41 to l.43; Area included), the picture is laid
 * at that size over the radius the part is sized by, and every curl's far end lies on the part's circle: so
 * the curls end on the hit shape at every rank, at the evolved row and widened, and never past it. The middle
 * is empty: the knight and what is at his side stay clear.
 * It turns by `sink.now`, the tick of the rules.
 */
export function censerSmoke(book: FrameBook, settings: SettingsOf, radiusL: number, turnTicks: number, mostAlpha: number): WorldPainter {
  return (item: WorldItem, sink: WorldSink): void => {
    if (!(item.size > 0) || !(radiusL > 0)) return;
    const smoke = book(CENSER_FRAME);
    if (!smoke) return;
    const { brightness } = settings(sink);
    const k = item.size / radiusL;
    const fresh = 1 - clamp01(item.t);
    const most = mostAlpha < 0 ? 0 : mostAlpha > 1 ? 1 : mostAlpha;
    const alpha = most * CENSER.under * (CENSER.rest + (1 - CENSER.rest) * fresh * fresh) * (brightness > 1 ? 1 : brightness);
    const turn = turnTicks > 0 ? ((sink.now ?? 0) / turnTicks) * TURN : 0;
    if (alpha <= 0) return;
    // On the first listed tick the shape has no previous centre to interpolate
    // from, but the rider does. Keep the curls on him even on that first step.
    const follow = item.look === 'censer' && item.shape === 'circle' && item.state === 'live';
    sink.picture(CENSER_FRAME, follow ? item.x2 : item.x, follow ? item.y2 : item.y,
      smoke.wL * k, smoke.hL * k, turn, WHITE, alpha, smoke.ax, smoke.ay, false);
  };
}

// PICKS of the Blight Curse's look: shares.
export const CURSE = {
  /** The vine has reached the body it jumps to at this share of the jump's life. */
  outBy: 0.35,
  /** From this share of the life on the vine and its strike thin to `fadeTo` on the last tick. */
  fadeFrom: 0.55,
  fadeTo: 0.1,
  /** The strike is this share of its painted size when the vine arrives and whole at the end. */
  strikeFrom: 0.6,
  body: 1,
  glow: 0.3,
  /**
   * A return: both ends on the one body (game-plan/BALANCE-weapons.md l.102: "Each return is drawn leaving
   * and coming back"). PICK (no place is named to leave to): the strike alone, on the body, swelling from
   * this share of its painted size to the whole at the middle of its life and back, so that it leaves the
   * body and comes back to it.
   */
  returnFrom: 0.45,
} as const;

/**
 * The Blight Curse's vine from one body to the next. It reads: x, y = the body the curse jumps from (the
 * knight's cast: the knight); x2, y2 = the body it strikes; t = the share of the jump's life. It reads no
 * size: the vine is as thick as it was painted for the range of the data, whatever the two bodies' distance. `rangeL`: the length the vine piece was laid for (the setting
 * part.json names). Whole lengths of the vine are laid end to end, each a little longer or shorter than
 * painted so that they end on the struck body, every other one upside down; they show one after the other as
 * the vine grows; the strike is laid on the struck body when the vine arrives. Where the two places are one
 * the strike stays on the body. A confirmed return also sends a thorn out and back within one jump gap.
 */
export function curseVine(book: FrameBook, settings: SettingsOf, rangeL: number): WorldPainter {
  const gap = ticksOf(settingNumber('w_curse_jump_gap_s'));
  return (item: WorldItem, sink: WorldSink): void => {
    const dx = item.x2 - item.x, dy = item.y2 - item.y;
    const reach = Math.hypot(dx, dy);
    if (!(rangeL > 0)) return;
    const vine = book(`${CURSE_PART}/vine`), strike = book(`${CURSE_PART}/strike`);
    // Both Rot and the thorn live on the common sheet. Resolve per picture
    // so a delayed curse sheet can take over even during the retained hit.
    const stem = vine ?? book('fx-thorn/thorn');
    const sap = !vine && book('fx-rot/splash-sink');
    const burst = strike ?? book('fx-rot/splash-burst');
    const hit = (scale: number, alpha: number) => {
      if (!burst) return;
      const angle = turnOf(item.x2, item.y2);
      if (strike) {
        twice(sink, `${CURSE_PART}/strike`, strike, item.x2, item.y2, strike.wL * scale, strike.hL * scale, angle, alpha, CURSE.body, CURSE.glow);
      } else {
        // Opposed petals meet at the splash's bright core on the recipient.
        const width = rangeL * .5 * scale;
        for (const rot of [angle, angle + Math.PI])
          twice(sink, 'fx-rot/splash-burst', burst, item.x2, item.y2, width, width * .64, rot, alpha, CURSE.body, CURSE.glow);
      }
    };
    const t = clamp01(item.t);
    const { brightness } = settings(sink);
    if (!(reach > 0)) {
      // a return: from the body to the body
      if (dx !== 0 || dy !== 0) return;
      const s = CURSE.returnFrom + (1 - CURSE.returnFrom) * Math.sin(Math.PI * t);
      hit(s, (1 - t * (1 - CURSE.fadeTo)) * brightness);
      // Keep the hit under the moving victim. Only the thorn travels, never a new damage lane.
      if (item.what === 'return' && item.stateSince !== undefined && sink.now !== undefined) {
        const age = sink.now - item.stateSince;
        const thorn = book('fx-thorn/thorn');
        if (thorn && age >= 0 && age < gap) {
          const phase = Math.min(1, (age + .5) / gap);
          const lift = thorn.wL * Math.sin(Math.PI * phase);
          sink.picture('fx-thorn/thorn', item.x, item.y - lift, thorn.wL, thorn.hL,
            phase < .5 ? -Math.PI / 2 : Math.PI / 2, WHITE, brightness, thorn.ax, thorn.ay, false);
        }
      }
      return;
    }
    const rot = Math.atan2(dy, dx);
    const ux = dx / reach, uy = dy / reach;
    const late = clamp01((t - CURSE.fadeFrom) / (1 - CURSE.fadeFrom));
    const light = (1 - late * (1 - CURSE.fadeTo)) * brightness;
    const n = Math.max(1, Math.round(reach / (stem?.wL ?? rangeL)));
    const each = reach / n;
    // A one-tick thread records a hit, not a flight. Both ends must be visible before
    // the struck body can disappear; the retained frames only swell and fade the hit.
    const contact = item.stateSince !== undefined && item.stateSince === item.until;
    const arrival = contact ? 0 : CURSE.outBy;
    const out = contact ? n : thrown(t / CURSE.outBy) * n;
    for (let i = 0; stem && i < n; i++) {
      const shown = clamp01(out - i);
      if (shown <= 0) break;
      const at = each * (i + 0.5);
      const x = item.x + ux * at, y = item.y + uy * at, sign = i % 2 === 0 ? 1 : -1;
      if (sap) twice(sink, 'fx-rot/splash-sink', sap, x, y, each, sign * stem.hL * 2.6, rot, shown * light, CURSE.body, CURSE.glow);
      twice(sink, vine ? `${CURSE_PART}/vine` : 'fx-thorn/thorn', stem, x, y, each, stem.hL * sign, rot, shown * light, CURSE.body, CURSE.glow);
    }
    if (t >= arrival) {
      const s = CURSE.strikeFrom + (1 - CURSE.strikeFrom) * thrown((t - arrival) / (1 - arrival));
      hit(s, light);
    }
  };
}
