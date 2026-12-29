// The small lights of the field that are no weapon's (work/SAMPLE-MAP.md, section 1.7; the scene's stand-in
// `level.ring`): a gem taken, a pickup taken, a chest dropped, and round the rider a heal, a level earned and
// a revive. The ring of a hit on the rider is the marks' painter's (agreed Dec 3, 2026, 3:06 AM MT).
//
// The rows they answer (src/scenes/level/model.ts, onEvent): kind `ring`, the look one of `gem`, `pickup`,
// `chest`, `heal`, `level`, `revive`; x, y = the place (the rider's, where the ring follows him); size = the
// reach a pickup is taken at for the first three (a chest's larger by the scene's share), the rider's radius
// for the last three; t = the share of the ring's life spent.
//
// Every painter is a function of its item and of nothing else: no clock of the wall, no random number, no
// memory. No approved picture shows these lights: the pieces of assets-src/fx-rings/ are painted in the light
// of approved FX5-3 and FX7-1, and Brandon's eye is their only pass.
import type { WorldItem, WorldPainter, WorldSink } from '../../contracts/world';
import { CENSER_FRAME } from './open';
import type { FrameBook, FrameFacts, SettingsOf } from './steel';
import { LOOK } from './steel';
import { bladeFoot, bladeNumbers, FACING } from '../marks/facing';

const FLASHING_REDUCED = 'reduced', FLASHING_OFF = 'off';

/** The plus sign's centre, shared with the damage-number layout. */
export function mealLabel(item: Pick<WorldItem, 'x' | 'y' | 'size' | 'flags' | 'angle' | 't'>) {
  const still = (item.flags & REDUCE_MOTION) !== 0, t = clamp01(item.t);
  const h = item.size, y = item.y - h * (still ? 1 : .8 + .4 * t);
  let x = item.x + h * 2;
  // Only an up-right facing blade reaches the receipt. Test the full
  // rise so the number won't jump sideways halfway through its life.
  if (item.angle < 0 && item.angle > -Math.PI / 2) {
    const n = bladeNumbers(), mid = bladeFoot(item.angle, n) + n.longL / 2;
    const half = (n.longL + FACING.hairLong * n.hairL) / 2;
    const wide = (n.wideL + FACING.hairWide * n.hairL) / 2;
    const c = Math.cos(item.angle), up = -Math.sin(item.angle);
    const tip = (mid + half) * c;
    const low = (mid - half) * up - wide * c;
    if (low < h * (still ? 1.5 : 1.7) && (mid + half) * up > h * (still ? .5 : .3)) {
      x = Math.max(x, item.x + tip + n.gapL + .35 * h);
    }
  }
  return { x, y };
}

/** The part of assets-src/ and of the pack (part.json). */
export const RINGS_PART = 'fx-rings';
/** The setting part.json sizes the pieces by: the painter is given that setting's number (index.ts reads it by name). */
export const RINGS_PART_SETTING = 'rider_body_radius_L';
/** The looks of the scene's rings these painters answer (src/scenes/level/kinds.ts, RING_LOOKS). */
export const RING_LOOKS = ['gem', 'pickup', 'chest', 'heal', 'level', 'revive', 'reviveFloor'] as const;
/**
 * The look of a revive's floor paint: a second item of the scene at `revived`, with the same place, size and
 * share of life as `revive`'s, listed under the gems, the gold, every body and the knight (the scene's rev 9,
 * kinds.ts RING_REVIVE_FLOOR; the lead's ruling of Dec 3, 2026, 1:52 PM MT). On a tree before it no item
 * carries the look and the line answers nothing.
 */
export const REVIVE_FLOOR = 'reviveFloor';
export type RingLook = (typeof RING_LOOKS)[number];

const WHITE = 0xffffff;
const TURN = Math.PI * 2;
const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);

// PICKS of the look, every one a share (of the item's size, of the effect's life, of a turn): no length, speed
// or time of the game stands here.
export const RINGS = {
  /** The line of a ring piece (the dash's ring) lies this many of the part's size from its middle as painted (assets-src/fx-rings/cut.py, REACH). */
  reach: 3.5,
  // A GEM AND A PICKUP TAKEN, A CHEST DROPPED, REDRAWN INSIDE LR290 AND LR328 (the lead's ruling of Dec 3, 2026,
  // 12:32 PM MT: "a glint with a halo over the field is glow on the floor" stands as the pick). A thing taken
  // is gone from the floor, so no light lies there: flecks rise from its place, things in motion (LR328 (2)).
  // A chest dropped is a thing on the floor: its starburst belongs to it (LR328 (3)).
  // MENDED BY THE MANAGER'S WORD BUILD-37 13 (the lead, Dec 3, 2026, 10:48 PM MT): "a take is read at game size
  // in a crowd: size and an inked edge do that, not a halo; a gem's stays the smallest"; "a pickup is told from a
  // gem by its FORM, not by colour and count alone"; "the chest's burst is not lost among the sparks of the death
  // that dropped it (after them or over them, your pick)". So the three are PAINT with a dark edge, no light:
  // pieces cut by script from the kept original with their haze left out (assets-src/fx-rings/cut.py, INKED).
  // MENDED AGAIN BY THE LEAD'S EYE (Dec 4, 2026, 12:13 AM MT; the fact corrected by me at 12:44 AM: the scene lays
  // its marks OVER the bodies, src/scenes/level/model.ts l.1477, so paint laid on the knight hides him where light
  // only brightened): (i) the chips and the crown lie "at his feet ... or over the horse's legs only"; (ii) "the
  // crown's middle stays empty of the chips"; (iii) the chest's burst "must not cover the chest's own picture
  // (above it or round it)": ABOVE it is my pick.
  /**
   * A gem taken: the fewest and the smallest: three blue four-pointed chips that rise a little from just above
   * its place and stay low: the upper tip of a chip's paint reaches no higher than the horse's legs stand
   * (not his body, not the knight).
   */
  gem: { piece: 'chip', count: 3, stagger: 0.25, across: 0.9, spread: 0.18, from: 0.15, to: 0.28, rise: 0.15, alpha: 1, tint: 0xffffff, paint: true },
  /**
   * How high the horse's legs stand above the knight's place, in the size of a loose thing's item: no chip's
   * upper tip and no tick's tip is laid higher (PICK, read by eye on a still of the knight STANDING, the dev page's
   * rider halted, tick 2594, wide: the lower line of the horse's belly 27 px above his place as drawn, the item
   * 32 px; at a gallop the belly hangs lower, about 21 px on tick 782 of replays/la1-1-none-seed-0.json, and a
   * tip may touch its rim for the tick or two before he has ridden on: said on the sheet).
   */
  feet: { legs: 0.85 },
  /**
   * A pickup taken: ANOTHER FORM, a crown of `count` gold ticks round an empty middle (the thing is gone), each
   * `long` of the item's size, pointing away from the middle, its foot `from` out at its birth and `to` at its
   * end (things in motion: LR328 (2)); the crown's middle lies `drop` BELOW the place, at the knight's feet,
   * so that its upper ticks reach the horse's legs and no higher; the crown is turned `turn` of a step, so that
   * no tick points straight up: a gem's chips, taken on the same tick at the same place, rise through that gap
   * and never stand in the crown's empty middle; whole until `holds` of the life, then fading.
   */
  pickup: { piece: 'tick', count: 6, long: 0.8, from: 0.3, to: 0.7, drop: 0.6, turn: 0.5, holds: 0.45 },
  /**
   * A chest dropped: the inked gold starburst ABOVE the chest (it must not cover the chest's own picture),
   * `across` from tip to tip in the item's size, its middle `lift` of the item's size up from the chest's
   * place: its lowest tip stands no lower than the shut chest's upper edge, `clear` of the item's size up from
   * the chest's place (PICK, read from the frames the pack makes of assets-src/props-la1/, la1/pack.json after
   * `npm run art`: the tallest shut chest, the boss's, stands 0.42 L above its place by hL x ay, the item is
   * 0.6 L; a chest the rider touched within the ring's life stands open and taller, and its lid may then be
   * crossed by the lowest tip); it turns a little.
   * AFTER THE DEATH'S SPARKS (my pick of the two): paint with an edge, whole until `holds` of the life, when the
   * sparks of the death that dropped it are spent, and fading to the life's end. Gold flecks rise from the chest.
   */
  chest: { piece: 'star', across: 2.4, lift: 1.9, clear: 0.7, holds: 0.8, turn: 0.04 },
  chestFlecks: { piece: 'spark', count: 8, stagger: 0.4, across: 0.5, spread: 0.6, from: 0.3, to: 1, rise: 1.6, alpha: 1, tint: 0xffffff },
  // A HEAL, A LEVEL AND A REVIVE, REDRAWN INSIDE LR290 AND LR328 (game-plan/LEAD-RULINGS.md l.377: danger alone
  // owns the closed loop, the moving front and glow on the floor; l.415 (2): "A harmless effect that spreads is
  // things in motion (puffs, flecks), never a line or band that travels"; (3): "Glow and light sit on a thing or
  // a body, never on the bare floor"; (1): "A harmless ring on the floor is separated segments"). The lead's
  // ruling of Dec 3, 2026, 12:32 PM MT: "as separated segments or rising motes on the knight". Every number is
  // a share of the item's size (the rider's radius), of the effect's life or of a turn, or a count.
  /**
   * Motes that rise on the knight: `count` of them, born one after another over the first `stagger` of the life,
   * each `across` wide (never wider than the piece is painted), spread `spread` each way from his middle, born
   * between `from` and `to` above his place and rising `rise` in its own life, in `tint`. The heights are
   * PICKS read on the knight's picture in the real level at the wide window (assets-src/fx-rings/RECIPE.md,
   * "Redrawn inside LR290"): his place is the ground under the horse; the horse's body, his breast and the tip
   * of his plume stand about 1.7, 2.7 and 4.2 of his radius above it.
   */
  /**
   * A HEAL READS AS A HEAL ON HIM (O2735; tests/world/effects/heal-reads.test.ts). Before, ten yellow-green motes
   * rose to five of his radii, over his plume: a cloud over a head is the sign of a sickness. PICKS, mine, by
   * Rule 24, a working look: (1) nothing of a heal stands over his collar (the rig's own mark, src/world/rider/
   * rig.json `collar` over `seat`, at its lowest over his gallop and his halt): from + (to - from) + rise is under
   * it for the motes and the glints both; it is on his body and his horse, where the hurt was. (2) its green leans
   * to blue and not to yellow (red the least of the tint). (3) beside the motes, `healGlints`: the four-pointed
   * glint of the part (the piece `pickup` of the kept take, which no ring's look laid; the gold status mark lays it in gold, status.ts STATUS_PIECES), fewer and larger, rising as the
   * motes do: a twinkle is a thing made whole, a round dot of green a spore. (4) THE GLINTS ARE PAINT, not light
   * added: green light added over his red caparison came out yellow (seen on the iPad's stills of a11058f5); as
   * paint a glint holds its green over any ground, and by the lead's rule of flashing the paint stays: a rider
   * with flashing off still sees his heal. The motes stay light, small dust on a body.
   */
  /**
   * NO POINT OF IT OVER HIS COLLAR EITHER (O2821; tests/world/effects/heal-points.test.ts). Pick (1) above held
   * the MIDDLE of every piece under his collar. A piece is laid about its middle, so its paint stands over it: the
   * upper points of the highest glint stood about 3.16 of his radius over his place and the highest mote 2.88, his
   * collar 2.62, and they crossed his helm. PICKS, mine, by Rule 24, a working look: the glints are born between
   * 0.6 and 1.45 and rise 0.5 (before: 0.5, 1.9, 0.7); the motes are born up to 1.05 (before: 1.4), their rise
   * kept. So the highest paint of each stands about 2.5 over his place, and the lowest edge of each still stands
   * over his place, on him and not on the floor. Counts, sizes, spread and tint are kept: the cure drops nothing
   * and shrinks nothing, it lowers.
   */
  heal: { piece: 'spark', count: 7, stagger: 0.35, across: 0.6, spread: 1.3, from: 0.3, to: 1.05, rise: 1.2, alpha: 1, tint: 0x38ffb0 },
  /**
   * A GLINT GROWS IN (O3435; tests/world/effects/heal-first-glint.test.ts). The first glint is born on the heal's
   * first tick, and a glint is the largest piece of a heal: it stood at its whole size where nothing stood the
   * tick before, a pop. PICKS, mine, by Rule 24, a working look: a glint is laid at `growFrom` of its size at its
   * birth and is whole at `grow` of its own life, by even steps, about its own anchor, so no point of it stands
   * higher than when it is whole. Even, not quicker at first: a heal is short and a glint lives a few ticks;
   * quicker at first put the most of its growing into the one step after its birth, a pop again, and even steps
   * are the smallest largest step. Its opacity, its place, its count and its whole size are kept.
   * Under Reduce Motion nothing grows: a growing is a motion, and there it stands whole from its birth, as
   * every piece of the rings stands where its motion would end.
   * `growFrom` stands between two bounds, and neither is bent: under half its size at its birth (the new test's
   * meaning of growing in), and at no moment smaller than a mote (heal-reads.test.ts, "a glint is the larger: it
   * is the sign, the motes its dust"; a first cut at a quarter of its size failed that clause).
   */
  healGlints: { piece: 'pickup', count: 3, stagger: 0.45, across: 1.3, spread: 1, from: 0.6, to: 1.45, rise: 0.5, alpha: 1, tint: 0x38ffb0, paint: true, grow: 0.3, growFrom: 0.48 },
  level: { piece: 'spark', count: 14, stagger: 0.5, across: 0.8, spread: 1.6, from: 0.6, to: 3.2, rise: 1.8, alpha: 1, tint: 0xffffff },
  revive: { piece: 'spark', count: 18, stagger: 0.6, across: 0.9, spread: 1.8, from: 0.4, to: 3.2, rise: 2, alpha: 1, tint: 0xffffff },
  /**
   * The starburst at the knight's breast at a level and a revive: its middle `lift` above his place, `across` from tip to tip, gone by `ends` of the life.
   * WHERE IT LIES: a revive's is listed over him; a level's ring is listed on the ground UNDER every body since the lead's ruling of Dec 6, 2026, 1:12 AM MT
   * (src/scenes/level/kinds.ts, RINGS_UNDER_THE_MARKS), so a level's burst and its motes show BEHIND him and his horse, where they are not covered, and they
   * live while the hand of cards opens (the world's tick stands, the scene's own count runs on: model.ts, stoodBefore). SEEN on stills of the dev page
   * (still.mjs --stepson) on Dec 10, 2026: the row O2822 weighed and left as built, work/reports/effects_painter.md.
   */
  levelBurst: { lift: 2.7, across: 3, ends: 0.5 },
  reviveBurst: { lift: 2.7, across: 3.6, ends: 0.6 },
  /**
   * A revive's ring on the floor (the look `reviveFloor`): `slots` places a turn, each with a dash and a gap
   * to the next, so that no line closes. The scene lists it under every body and the knight, so a dash may go
   * round behind him. Its line stands `at` from his place, clear of the horse from nose to tail, and does not
   * move; it is paint, not light, in `tint`, whole until `holds` of the life and then fading.
   */
  reviveRing: { slots: 8, at: 2.8, holds: 0.45, alpha: 0.95, tint: 0xffe9a8 },
} as const;

/** The fade of a light over its life: whole at its birth, gone at its end, quicker at first. */
const fade = (t: number): number => { const left = 1 - clamp01(t); return left * left; };
/**
 * Reduce Motion is on (src/contracts/world.ts, WorldFlags.reduceMotion, typed there from SCENE 29 rev 9 on;
 * a plain number here until that line is on main; a bit of the contract, no number of the game). PICK (the
 * lead's order of Dec 3, 2026, 2:40 PM MT: "under Reduce Motion it does not grow or travel"): a light whose
 * item carries the bit does not turn, and its motes and flecks stand where they are born; nothing of these
 * lights grows; all of it fades as it does without the bit. The starbursts of a level and of a
 * revive never grew or travelled and are the same either way. The scene sets the bit on the item of every
 * ring, spark and burst while the option is on (src/scenes/level/model.ts, STILLED; on main from T35 on).
 */
export const REDUCE_MOTION = 4096;

/**
 * One piece laid. A LIGHT (the star glints: a chest's rising flecks, the motes of a heal, a level and a revive,
 * the starbursts of a level and a revive) reads the word of the player's `flashing` on the sink (O234; the
 * lead's ruling of Dec 5, 2026, 4:33 AM MT: "the star glints of rings.ts dropped under off and capped under
 * reduced"; the plan's line, game-plan/GAME-PLAN-settings.md l.36): no word or `on`, as painted; `reduced`, at
 * or under the Steel death's own cap (steel.ts, LOOK.reducedCap); `off`, not laid. Paint is laid under every
 * word: a gem's chips, a pickup's ticks, a chest's star and a revive's dashes keep their sign.
 */
function lay(sink: WorldSink, name: string, f: FrameFacts, x: number, y: number, k: number, rot: number, alpha: number, tint: number = WHITE, light = true): void {
  if (alpha <= 0 || !(k > 0)) return;
  if (light && sink.flashing === FLASHING_OFF) return;
  const shown = light && sink.flashing === FLASHING_REDUCED ? Math.min(alpha, LOOK.reducedCap) : alpha;
  sink.picture(name, x, y, f.wL * k, f.hL * k, rot, tint, shown, f.ax, f.ay, light);
}

/** A glint or the starburst laid `across` of the item's size from tip to tip (the piece's own width as packed). */
function across(sink: WorldSink, book: FrameBook, piece: string, item: WorldItem, share: number, rot: number, alpha: number, light = true): void {
  const name = `${RINGS_PART}/${piece}`;
  const f = book(name);
  if (!f || !(f.wL > 0)) return;
  lay(sink, name, f, item.x, item.y, (item.size * share) / f.wL, rot, alpha, WHITE, light);
}

/** Whole until `holds` of the life, then fading to its end. */
const held = (t: number, holds: number): number => (t <= holds ? 1 : fade((t - holds) / (1 - holds)));

/**
 * A pickup taken: a crown of inked ticks round an empty middle, paint. Each tick's foot moves out from `from`
 * to `to` of the item's size, quicker at first; under Reduce Motion it stands at `to` and only fades.
 */
function crown(sink: WorldSink, book: FrameBook, item: WorldItem, c: typeof RINGS.pickup, t: number, brightness: number, still: boolean): void {
  // Only a consumed haunch reaches this point. Flank a simultaneous
  // coin crown with the rider's restore glints, never another gold burst.
  if (item.form === 'food') {
    const name = `${RINGS_PART}/${RINGS.healGlints.piece}`;
    const glint = book(name);
    if (!glint || !(glint.wL > 0)) return;
    const rise = still ? .5 : t;
    for (const side of [-1, 1]) {
      lay(sink, name, glint, item.x + side * item.size * 1.65,
        item.y + item.size * (1 - rise), item.size * .92 / glint.wL,
        0, held(t, c.holds) * brightness, RINGS.healGlints.tint, false);
    }
    return;
  }
  // One burst at the keg, not a projectile or a travelling damage ring.
  if (item.form === 'keg') {
    // The base pack has these curls even without Cathedral of Dawn. Keep
    // the dark smoke under Flashing Off and never fall through to coins.
    const out = still ? 1 : t * (2 - t);
    const smoke = book(CENSER_FRAME);
    if (smoke && smoke.wL > 0) {
      lay(sink, CENSER_FRAME, smoke, item.x, item.y, item.size * (3 + 2 * out) / smoke.wL,
        0, held(t, c.holds) * brightness, 0x563f37, false);
    }
    const blast = book('fx-fireball/blast');
    if (blast && blast.wL > 0) {
      lay(sink, 'fx-fireball/blast', blast, item.x, item.y, item.size * (4 + out) / blast.wL,
        0, Math.max(0, 1 - 2 * t) * brightness);
    }
    return;
  }
  // Break the Phial at the take, not on the moving rider. These are the
  // same ice chips that fall at thaw, not a travelling damage front.
  if (item.form === 'phial') {
    const chip = book('body-ice/chunk');
    if (chip && chip.wL > 0) {
      const out = still ? 1 : t * (2 - t);
      for (let i = 0; i < c.count; i++) {
        const angle = (i + c.turn) * TURN / c.count;
        const r = item.size * (1.1 + out * (i % 2 ? 1.3 : .9));
        lay(sink, 'body-ice/chunk', chip, item.x + Math.sin(angle) * r,
          item.y + c.drop * item.size - Math.cos(angle) * r,
          item.size * (i % 2 ? .66 : .84) / chip.wL, angle, held(t, c.holds) * brightness, WHITE, false);
      }
      return;
    }
  }
  // Rallying Horn draws XP in, not gold out. Use the arrival chips,
  // never a full floor gem that could be mistaken for another drop.
  const pull = item.form === 'horn';
  const name = `${RINGS_PART}/${pull ? RINGS.gem.piece : c.piece}`;
  const f = book(name);
  if (!f || !(f.hL > 0) || t >= 1) return;
  const k = (item.size * (pull ? .48 : c.long)) / f.hL;
  const alpha = held(t, c.holds) * brightness;
  const out = still ? c.to : c.from + (c.to - c.from) * (1 - (1 - t) * (1 - t));
  const at = (pull ? (still ? 1.2 : 1.75 - 1.25 * t) : out + c.long / 2) * item.size;
  const cy = item.y + c.drop * item.size;
  // the piece points up the screen as cut: the first tick stands `turn` of a step from straight up, the others follow round
  for (let i = 0; i < c.count; i++) {
    const turn = ((i + c.turn) / c.count) * TURN;
    lay(sink, name, f, item.x + Math.sin(turn) * at, cy - Math.cos(turn) * at, k, turn, alpha, WHITE, false);
  }
}

/** The item with its place `lift` of its size up the screen: the knight's body stands up from his place. */
const lifted = (item: WorldItem, lift: number): WorldItem => ({ ...item, y: item.y - lift * item.size });

/** The share of a turn by which each mote's place steps from the one before: the golden section, so that no two share a place. */
const STEP = (Math.sqrt(5) - 1) / 2;
const frac = (v: number): number => v - Math.floor(v);

type Motes = { readonly piece: string; readonly count: number; readonly stagger: number; readonly across: number; readonly spread: number; readonly from: number; readonly to: number; readonly rise: number; readonly alpha: number; readonly tint: number; readonly paint?: boolean; readonly grow?: number; readonly growFrom?: number };

/**
 * Motes rising on the knight: things in motion on a body, light (LR328 (2), (3)). The place and the birth of
 * each come from its number alone; nothing is drawn of one that is not born yet or is spent.
 */
function motes(sink: WorldSink, book: FrameBook, item: WorldItem, m: Motes, t: number, brightness: number, still = false): void {
  const name = `${RINGS_PART}/${m.piece}`;
  const f = book(name);
  if (!f || !(f.wL > 0) || t >= 1) return;
  const k = (item.size * m.across) / f.wL;
  for (let i = 0; i < m.count; i++) {
    const born = (i / m.count) * m.stagger;
    const own = (t - born) / (1 - m.stagger);
    if (own < 0 || own >= 1) continue;
    const x = item.x + (frac((i + 0.5) * STEP) * 2 - 1) * m.spread * item.size;
    const y = item.y - (m.from + frac((i + 0.5) * STEP * STEP) * (m.to - m.from) + (still ? 0 : m.rise * (1 - (1 - own) * (1 - own)))) * item.size;
    // a piece that grows in (`grow`) is small at its birth and whole at that share of its own life; standing still, it is whole
    const grown = still || !m.grow || own >= m.grow ? 1 : (m.growFrom ?? 0) + (1 - (m.growFrom ?? 0)) * (own / m.grow);
    // whole at its birth and gone at its end, and the later a mote is born the fainter: the whole light fades with its life
    lay(sink, name, f, x, y, k * grown, 0, (1 - own * own) * (1 - t * t) * m.alpha * brightness, m.tint, m.paint !== true);
  }
}

/**
 * A revive's ring: separated dashes that stand still on the floor about the knight, laid as paint
 * and never added (LR290 (2): no closed outline, no glow; LR328 (1), (7): no line that travels).
 */
function dashes(sink: WorldSink, book: FrameBook, item: WorldItem, t: number, unitL: number, brightness: number): void {
  const name = `${RINGS_PART}/dash`;
  const f = book(name);
  const r = RINGS.reviveRing;
  if (!f || t >= 1) return;
  const alpha = (t <= r.holds ? 1 : fade((t - r.holds) / (1 - r.holds))) * r.alpha * brightness;
  if (alpha <= 0) return;
  const k = (item.size * r.at) / (RINGS.reach * unitL);
  // the piece is cut at the foot of its ring (a quarter turn from the right hand): slot 0 lies at the right hand
  for (let i = 0; i < r.slots; i++) sink.picture(name, item.x, item.y, f.wL * k, f.hL * k, (i / r.slots - 0.25) * TURN, r.tint, alpha, f.ax, f.ay, false);
}

/**
 * The painter of one look of the scene's rings. `unitL`: the number of the setting part.json names. All of it
 * dims with `vfx_brightness_pct`; all of it is light laid over the picture (the sink's adding blend) but the
 * dashes of a revive, which lie on the floor and are paint.
 */
export function ringLight(look: RingLook, book: FrameBook, settings: SettingsOf, unitL: number): WorldPainter {
  return (item: WorldItem, sink: WorldSink): void => {
    if (!(item.size > 0) || !(unitL > 0)) return;
    const t = clamp01(item.t);
    const { brightness } = settings(sink);
    const still = (item.flags & REDUCE_MOTION) !== 0;
    switch (look) {
      case 'gem':
        motes(sink, book, item, RINGS.gem, t, brightness, still);
        return;
      case 'pickup':
        crown(sink, book, item, RINGS.pickup, t, brightness, still);
        return;
      case 'chest':
        across(sink, book, RINGS.chest.piece, lifted(item, RINGS.chest.lift), RINGS.chest.across, still ? 0 : t * RINGS.chest.turn * TURN, held(t, RINGS.chest.holds) * brightness, false);
        motes(sink, book, item, RINGS.chestFlecks, t, brightness, still);
        return;
      case 'heal':
        motes(sink, book, item, RINGS.heal, t, brightness, still);
        motes(sink, book, item, RINGS.healGlints, t, brightness, still);
        if (item.value > 0) {
          // Keep the meal receipt beside the mount, clear of the rider and bar.
          const digits = String(item.value), ink = 0x141516, green = RINGS.healGlints.tint;
          const h = item.size, { x, y } = mealLabel(item);
          const alpha = held(t, .65) * brightness;
          const names = Array.from(digits, d => `ui-kit/digit_${d}`);
          const frames = names.map(name => book(name));
          if (frames.some(f => !f || !f.hL)) return;
          for (const border of [.12, 0]) {
            const tint = border ? ink : green;
            sink.add('box', x, y, h * (.58 + border), h * (.16 + border), 0, tint, alpha);
            sink.add('box', x, y, h * (.16 + border), h * (.58 + border), 0, tint, alpha);
          }
          frames.forEach((f, i) => lay(sink, names[i]!, f!, x + (i + 1) * h * .7, y, h / f!.hL, 0, alpha, green, false));
        }
        return;
      case 'level':
        across(sink, book, 'burst', lifted(item, RINGS.levelBurst.lift), RINGS.levelBurst.across, 0, fade(t / RINGS.levelBurst.ends) * brightness);
        motes(sink, book, item, RINGS.level, t, brightness, still);
        return;
      case 'reviveFloor':
        dashes(sink, book, item, t, unitL, brightness);
        return;
      case 'revive':
        across(sink, book, 'burst', lifted(item, RINGS.reviveBurst.lift), RINGS.reviveBurst.across, 0, fade(t / RINGS.reviveBurst.ends) * brightness);
        motes(sink, book, item, RINGS.revive, t, brightness, still);
        return;
    }
  };
}
