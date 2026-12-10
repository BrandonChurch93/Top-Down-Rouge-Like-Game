// The three marks the scene laid over a painted body by its own code (kit/REQUESTS.md R62; the lead's ruling
// of Dec 3, 2026, 9:22 AM MT: "a painter takes the three from WorldItem.flags"): a slowed body's ring, a
// stunned body's mark over its head, a gold carrier's glint. The scene's stand-in line `level.enemy.flash`
// stands for them until all three are named here.
//
// The row they answer (src/scenes/level/model.ts): kind `status`, the look one of `slowed`, `stunned`,
// `gold`, form ''; one item a fact a living body carries, listed right after its body; id the body's; x, y
// the body's drawn place; size the body's radius; facing and flags the body's; t 0 (the scene knows no tick
// a status began).
//
// No new picture (the lead: "No generated picture for it: the marks you hold and code"): the ring is the
// Iron Bulwark's wave made small and tinted (assets-src/fx-bulwark/), the stars and the glint are the small
// lights of assets-src/fx-rings/. The five painted marks of a status (bleed, burn, chill, shock, rot) are
// another thing and the marks painter's (the lead's ruling of Dec 6, 2026, 4:37 AM MT, row O1755; references/kit/KIT-PARTS.md l.282); two
// references of them, never picked, lie in assets-src/fx-status/ for whoever reads them.
//
// Every painter is a function of its item and of the sink's `now`: no clock of the wall, no random number,
// no memory. It reads the state's facts off the item and changes nothing.
import type { WorldFlags, WorldItem, WorldPainter, WorldSink } from '../../contracts/world';
import type { FrameBook, FrameFacts } from './steel';
import { BIG_FORMS } from './steel';
import { settingWord } from '../../data/index';
import { NEUTRAL, paintNumbers } from '../marks/numbers';
import { widths } from '../marks/paint';

/** The scene's kind for the three (src/contracts/world.ts, WorldKind, from SCENE 29 on). */
export const STATUS_KIND = 'status';
/** The looks of the kind (src/scenes/level/kinds.ts, STATUS_LOOKS). */
export const STATUS_LOOKS = ['slowed', 'stunned', 'gold'] as const;
export type StatusLook = (typeof STATUS_LOOKS)[number];

/** The frames the three are laid from: pieces already in the pack `common`. */
export const STATUS_PIECES = { slowed: 'fx-bulwark/wave', stunned: 'fx-rings/gem', gold: 'fx-rings/pickup' } as const;

/** The bit of a body the rider cannot hit now, typed by the contract so that it cannot move alone. */
const UNTARGETABLE: WorldFlags['untargetable'] = 8;
const WHITE = 0xffffff;
const TURN = Math.PI * 2;
/** The golden share of a turn: what parts one body's mark from its neighbour's. A hash's number, not the game's. */
const APART = 0.6180339887;

// PICKS of the look, every one a share (of the body's radius, of the mark's size, of a turn, of an alpha) or
// a colour: no length, speed or time of the game stands here.
export const STATUS = {
  /**
   * The ring of a slowed body: its painted rim lies at `line` of the body's radius (the scene's stand-in
   * lays its ring at 1.15; a painted body stands wider than its circle), frost's pale blue (the Frost dye of approved
   * CO3-3, game-plan/GAME-PLAN-catalogue.md l.65: "Ice-white plate shaded and edged in glacier cyan"),
   * laid once as paint and once as light, and one slow turn in `beatsATurn` of
   * the mark's beat, against the clock: a thing that drags.
   */
  /**
   * `heels` (THE LEAD'S RULING of Dec 5, 2026, 7:43 AM MT, O1445, on the sheet of 7:40 AM: "YES, YOUR OFFER, built
   * for big forms (0.42 of the built size, at the heels, with the light), regular foes as built"): on a giant, a
   * boss or a part of one the same ring with its light at this share of the built size about his ground point:
   * round his full girth it read as a bubble or a second ring of his own. The plan's own mark of Chill is another
   * thing (game-plan/GAME-PLAN-systems.md l.175 "a snowflake with stack pips", l.181 "Icons sit in a short row above
   * the foe and under a boss's bar"; its size game-plan/BALANCE-feel.md l.161, 0.40 L and never under 14 pt): no
   * line of the plan sizes this ring by the body.
   */
  slowed: { line: 1.3, tint: 0x99e6ff, body: 0.7, glow: 0.6, beatsATurn: 6, heels: 0.42 },
  /**
   * The mark of a stunned body: `count` small stars that go round over its head, once a beat. The whole
   * mark is an overhead status mark and has that mark's size (index.ts reads it by name). `orbit`: the
   * stars' way, of half the mark's size, flat as a ring seen from the side (`flat`); `star`: one star from
   * tip to tip, of the mark's size; `above`: the middle of the mark over the body's place, in its radius
   * (a painted body's head stands higher than its circle); the star at the back of the ring is the fainter.
   */
  stunned: { count: 3, orbit: 0.5, flat: 0.3, star: 0.6, above: 1.9, back: 0.55 },
  /**
   * The glint of a body that carries gold (game-plan/BALANCE.md l.224: "carries a coin and shows a glint"):
   * from tip to tip in the body's radius, a little before its middle the way it looks (`ahead`) and over it
   * (`up`); it twinkles once in `beatsATwinkle` beats between `low` and the whole, never out.
   */
  gold: { across: 2, ahead: 0.2, up: 0.1, beatsATwinkle: 2, low: 0.55 },
} as const;

/** The numbers of the data the marks need, read by name in index.ts. */
export interface StatusFacts {
  /** The size of an overhead status mark in L (`proseNumber('status_icon_L')`, game-plan/BALANCE-feel.md l.161). */
  readonly iconL: number;
  /** Its floor in points of the screen (`status_icon_min_pt`, the same line). */
  readonly iconMinPt: number;
  /** The ticks of the marks' one beat (index.ts: the time a frozen body stands still, `status_freeze_s`). */
  readonly beatTicks: number;
  /** The radius the wave's rim was laid for (the setting assets-src/fx-bulwark/part.json names, open.ts BULWARK_PART_SETTING). */
  readonly waveRadiusL: number;
  /** The share a body the rider cannot hit now is drawn at (`edge_contour_alpha_pct` as a share: the bodies' painter fades the body by it, src/world/bodies/regular.ts l.140). */
  readonly untargetableShare: number;
  /** The least radius of a big body in L (index.ts: the lesser of `enemy_giant_body_radius_L` and `enemy_boss_body_radius_L`). */
  readonly bigRadiusL: number;
}

/**
 * Whether a slowed body is a big form (the ring at its heels). By the item's form word where the scene says one
 * (asked for kit/REQUESTS.md, Dec 5, 2026: "the status item says the body's form word, as the spark does since
 * T47"); until then the item's form is '' and the radius alone decides (the lead, 7:43 AM MT: "until it stands you
 * decide by the radius alone").
 */
export function slowedBig(item: WorldItem, facts: StatusFacts): boolean {
  return item.form !== '' ? BIG_FORMS.has(item.form) : facts.bigRadiusL > 0 && item.size >= facts.bigRadiusL;
}

/** A body's own share of a turn, from its id: two bodies side by side do not move as one. */
function own(item: WorldItem): number {
  const v = item.id * APART;
  return v - Math.floor(v);
}

/** The beats that have passed at this picture, by the rules' ticks. */
function beats(sink: WorldSink, facts: StatusFacts): number {
  return facts.beatTicks > 0 ? (sink.now ?? 0) / facts.beatTicks : 0;
}

/** A body the rider cannot hit now is drawn fainter by its painter; its marks go with it, by the same share of the data. */
function faint(item: WorldItem, facts: StatusFacts): number {
  return (item.flags & UNTARGETABLE) !== 0 ? facts.untargetableShare : 1;
}

/** The size of the overhead mark in this picture: the plan's size, and never under its floor on the screen. */
export function iconSizeL(sink: Pick<WorldSink, 'pointL'>, facts: StatusFacts): number {
  const floor = facts.iconMinPt * (sink.pointL ?? 0);
  return floor > facts.iconL ? floor : facts.iconL;
}

function slowed(item: WorldItem, sink: WorldSink, f: FrameFacts, facts: StatusFacts): void {
  const p = STATUS.slowed;
  if (!(facts.waveRadiusL > 0)) return;
  const k = ((item.size * p.line) / facts.waveRadiusL) * (slowedBig(item, facts) ? p.heels : 1);
  const rot = -(beats(sink, facts) / p.beatsATurn + own(item)) * TURN;
  const a = faint(item, facts);
  sink.picture(STATUS_PIECES.slowed, item.x, item.y, f.wL * k, f.hL * k, rot, p.tint, a * p.body, f.ax, f.ay, false);
  sink.picture(STATUS_PIECES.slowed, item.x, item.y, f.wL * k, f.hL * k, rot, p.tint, a * p.glow, f.ax, f.ay, true);
}

function stunned(item: WorldItem, sink: WorldSink, f: FrameFacts, facts: StatusFacts): void {
  const p = STATUS.stunned;
  const icon = iconSizeL(sink, facts);
  if (!(icon > 0)) return;
  const k = (icon * p.star) / f.wL;
  const cy = item.y - item.size * p.above;
  const at = (beats(sink, facts) + own(item)) * TURN;
  const a = faint(item, facts);
  for (let i = 0; i < p.count; i++) {
    const angle = at + (i / p.count) * TURN;
    const depth = Math.sin(angle);
    // The star at the back of the ring (the far side, up the screen) is the fainter and the smaller.
    const near = p.back + (1 - p.back) * (depth + 1) / 2;
    sink.picture(STATUS_PIECES.stunned, item.x + Math.cos(angle) * (icon / 2) * p.orbit, cy + depth * (icon / 2) * p.orbit * p.flat, f.wL * k * near, f.hL * k * near, 0, WHITE, a * near, f.ax, f.ay, true);
  }
}

function gold(item: WorldItem, sink: WorldSink, f: FrameFacts, facts: StatusFacts): void {
  const p = STATUS.gold;
  const wave = (1 + Math.cos((beats(sink, facts) / p.beatsATwinkle + own(item)) * TURN)) / 2;
  const lit = p.low + (1 - p.low) * wave;
  const k = ((item.size * p.across) / f.wL) * lit;
  sink.picture(STATUS_PIECES.gold, item.x + item.facing * item.size * p.ahead, item.y - item.size * p.up, f.wL * k, f.hL * k, 0, WHITE, faint(item, facts) * lit, f.ax, f.ay, true);
}

/**
 * The painter of one look of the scene's kind `status`. The marks are what the player reads of a body, not a
 * layer of the player's weapons: `vfx_brightness_pct` does not dim them (PICK; game-plan/GAME-PLAN-settings.md
 * l.34: it "Dims player weapon, explosion and mutation layers without dimming enemy danger marks, enemy shots
 * in flight, pickups or the knight"; a mark on a body is none of the three layers named).
 */
export function statusMark(look: StatusLook, book: FrameBook, facts: StatusFacts): WorldPainter {
  return (item: WorldItem, sink: WorldSink): void => {
    if (!(item.size > 0)) return;
    const f = book(STATUS_PIECES[look]);
    if (!f || !(f.wL > 0)) return;
    switch (look) {
      case 'slowed': slowed(item, sink, f, facts); return;
      case 'stunned': stunned(item, sink, f, facts); return;
      case 'gold': gold(item, sink, f, facts); return;
    }
  };
}

// ---------------------------------------------------------------------------------------------------
// THE PENNANT OF A BODY THE WAR BANNER'S RALLY STANDS ON (game-plan/ENEMIES-behaviours.md l.417: "Show the
// attacker rising a little taller with a small ragged pennant above it"; l.428: "At 1.50 s after release, one
// harmless bone pulse ... on each live link"; l.430: "a single neutral refresh pulse").
// RULED by the lead on the sheet of the mapper's row O36 (Dec 4, 2026, 9:58 PM MT):
//   5 "THE PENNANT: ... a new look of the kind status for a body whose rallyUntil is past now, painted in
//     src/world/effects/status.ts beside the other overhead marks, one order for all of them; a lighter staff
//     and a paler cloth so it reads as cloth and not as a letter."
//   6 "THE PULSE: over the cloth with larger lozenges, no pulse on the floor ... It is the elites alone
//     (l.428, l.430), once, 1.50 s after the release, on each live link that had used its boost."
//   7 "NO aura follows the bearer through the linked seconds ... The pennants tell the links."
// Shapes of the scene alone (a box, triangles, lozenges): no picture of a pack, no frame.
//
// THE SEAM (the scene's to build; until it is no item of the look is listed and the line answers nothing):
// one item of the kind `status` for a living body whose Enemy.rallyUntil (src/sim/contract/types.ts, E5) is
// past now, right after its body with its other marks: the body's id, drawn place, radius, facing and flags.
// PICK (asked of the lead for kit/REQUESTS.md, Dec 4, 2026): the look RALLIED_LOOK; `until` the body's
// rallyUntil; `stateSince` the tick of the refresh's pulse on this body, absent where none was (the tick the
// contract's builder names under R130). To undo: the word below and the two fields `pulseOf` reads.
//
// THE ORDER OF THE OVERHEAD MARKS (RULED 5, "one order for all of them"). PICK: the stun's stars (and the
// painted marks of a status when they are built) hold the middle over the head, in the mark's own size; the
// pennant stands LAST, on its staff BEHIND the head the way the body looks, its cloth flying backward, so no
// part of it lies in the middle the others hold. To undo: PENNANT.behind.

/** The look of a body the Rally stands on (the seam's PICK above). */
export const RALLIED_LOOK = 'rallied';

// PICKS of the pennant, every one a share (of the overhead mark's size, of the body's radius, of a turn, of
// a colour's way to another): no length, speed or time of the game stands here.
export const PENNANT = {
  /**
   * l.417 "a small ragged pennant above it"; the size is an overhead status mark's (BALANCE-feel.md l.161): the cloth's length, of that size; its height at the staff, of its length; the staff, of that size.
   * THE FLAG (the mapper's row O1416, pennants in a knot reading as white clutter; the lead's ruling of Dec 5, 2026, 4:33 AM MT on the sheet
   * `assets-src/fx-banner/proof/Dusk Knight - Pennants in a knot the game and one cure flag nothing built - 2 windows - main 739c642a - 2240x2010.png`:
   * "YES, TAKE IT ... no smaller than this in any window"): the cloth, the staff and the lozenges at three quarters of what they were
   * (0.8, 0.9 and 0.42 before), and the staff in the cue's graphite. To undo: those three and staffLight 0.5.
   */
  cloth: 0.6, high: 0.6, staff: 0.675,
  /** The staff's foot over the body's place, in its radius (a painted body's head stands higher than its circle: STATUS.stunned.above), and behind its middle the way it looks. */
  above: 1.5, behind: 0.35,
  /** "ragged": the cloth is two tongues, the upper the whole length and `upper` of the height, the lower `lowerLong` of the length, hung `lowerAt` of the height down. */
  upper: 0.7, lowerLong: 0.62, lowerAt: 0.38,
  /** The cloth swings by this much of a turn, once in so many of the marks' beats. */
  swing: 0.035, beats: 1,
  /**
   * The staff's colour, this far from the cue's graphite to the plan's bone-white; its width, of the cue's dark edge. RULED 5 asked "a lighter
   * staff" and it stood at 0.5; THE FLAG (above; the lead: "The staff in the cue's graphite read by name: YES, that one, not the bodies' edge
   * colour") sets it to none of the way: the graphite itself, NEUTRAL.outer (game-plan/GAME-PLAN-settings.md l.120), so a knot's staffs add no pale paint.
   */
  staffLight: 0, staffWide: 0.8,
  /**
   * THE CLOTH (the lead's ruling of Dec 6, 2026, 12:21 AM MT, on the sheet of T51, `assets-src/fx-banner/proof/Dusk Knight - Pennant cloth
   * from pale to gold nothing built - 2 windows - main 054cb0ea - 1820x3618.png`, its cell HALF: "HALF, the cloth half way from the plans
   * bone-white to its gold ... the word named for what it does, the pulse as it is"): the cloth's colour, this far from the plan's bone-white
   * to the plan's gold (the two colours of LEAD-RULINGS.md l.259 the outline's warm bone is mixed of: banner.ts, PICK B1). It was `clothPale`
   * 0.6 of RULED 5 ("a paler cloth"), 14 percent of this way, and read as white clutter in a knot. The graphite round it, of the cue's dark
   * edge (the first sheet's cloth carried 0.8 and read as a letter).
   */
  clothGold: 1 / 2, clothEdge: 0.5,
  /** RULED 6 (l.428 "one harmless bone pulse"): in the pulse the cloth stands this much longer at its start and its colour goes this far toward white. */
  swell: 0.45, white: 0.7,
  /** RULED 6 "over the cloth with larger lozenges": `motes` bone lozenges rise from the staff's top, each `mote` of the mark's size (the sheet's carried 0.28), parted by `apart` of it, climbing `rise` of it over the pulse and going out at its end; the outer ones climb `lag` less. THE FLAG: three quarters of the 0.42 it was. */
  motes: 3, mote: 0.315, apart: 0.5, rise: 0.9, lag: 0.25,
} as const;

/** The numbers of the data the pennant needs beside the marks', read by name in index.ts. */
export interface PennantFacts extends StatusFacts {
  /** The ticks the refresh's pulse is shown for (index.ts names the card's time it reads). */
  readonly pulseTicks: number;
}

function rgb(word: string): number { return parseInt(word.replace('#', ''), 16); }
/** `share` of the way from one colour to another, a channel at a time. */
function mix(from: number, to: number, share: number): number {
  const ch = (s: number): number => Math.round(((from >> s) & 255) + (((to >> s) & 255) - ((from >> s) & 255)) * share);
  return (ch(16) << 16) | (ch(8) << 8) | ch(0);
}
/** The plan's bone-white (game-plan/LEAD-RULINGS.md l.259, LR202, in the data as `veteran_ring_light_rgb`). */
const BONE_WHITE = rgb(settingWord('veteran_ring_light_rgb'));
/** The plan's gold (the same line of the rulings, in the data as `elite_rim_gold_rgb`). */
const GOLD = rgb(settingWord('elite_rim_gold_rgb'));
/** The pennant's two colours at rest (the cloth as ruled on T51's sheet, the staff by THE FLAG). */
export const PENNANT_CLOTH = mix(BONE_WHITE, GOLD, PENNANT.clothGold);
export const PENNANT_STAFF = mix(NEUTRAL.outer, BONE_WHITE, PENNANT.staffLight);

/** The share of the refresh's pulse that is gone at this picture, or -1 where none runs (the seam's `stateSince`). */
export function pulseOf(item: Pick<WorldItem, 'stateSince'>, now: number, pulseTicks: number): number {
  const since = item.stateSince;
  if (since === undefined || !(pulseTicks > 0)) return -1;
  const share = (now - since) / pulseTicks;
  return share >= 0 && share < 1 ? share : -1;
}

/** The painter of the pennant: the look RALLIED_LOOK of the scene's kind `status`. As the other marks, `vfx_brightness_pct` does not dim it. */
export function rallyPennant(facts: PennantFacts): WorldPainter {
  return (item: WorldItem, sink: WorldSink): void => {
    if (!(item.size > 0)) return;
    const sizeL = iconSizeL(sink, facts);
    if (!(sizeL > 0)) return;
    const dark = widths(paintNumbers(sink.highlightAttacks, sink.markPalette), sink.pointL, false, sink.pixelL).dark;
    const p = PENNANT;
    const pulse = pulseOf(item, sink.now ?? 0, facts.pulseTicks);
    const lit = pulse >= 0 ? 1 - pulse : 0;
    const cloth = mix(PENNANT_CLOTH, WHITE, p.white * lit);
    const a = faint(item, facts);
    const back = item.facing < 0 ? 1 : -1;
    const fx = item.x + back * item.size * p.behind, fy = item.y - item.size * p.above;
    const top = fy - sizeL * p.staff;
    sink.add('box', fx, (fy + top) / 2, dark * p.staffWide, fy - top, 0, PENNANT_STAFF, a);
    const long = sizeL * p.cloth * (1 + p.swell * lit);
    const high = long * p.high;
    const turn = Math.sin((beats(sink, facts) / p.beats + own(item)) * TURN) * p.swing * TURN;
    // the two tongues: the graphite of both first, then the cloth of both, so that the cloth is one cloth with a torn end
    const tongues = [
      { len: long, tall: high * p.upper, y: top + (high * p.upper) / 2, rot: turn },
      { len: long * p.lowerLong, tall: high * (1 - p.lowerAt), y: top + high * p.lowerAt + (high * (1 - p.lowerAt)) / 2, rot: -turn },
    ];
    const edge = dark * p.clothEdge;
    for (const inner of [false, true]) {
      for (const t of tongues) {
        const rot = (back > 0 ? 0 : Math.PI) + t.rot * back;
        const len = inner ? t.len - edge * 3 : t.len, tall = inner ? t.tall - edge * 2 : t.tall, start = inner ? edge : 0;
        if (len > 0 && tall > 0) sink.add('tri', fx + Math.cos(rot) * (start + len / 2), t.y + Math.sin(rot) * (start + len / 2), len, tall, rot, inner ? cloth : NEUTRAL.outer, a);
      }
    }
    if (pulse < 0) return;
    // the pulse: bone lozenges over the staff's top, climbing and going out; nothing on the floor (RULED 6)
    const m = sizeL * p.mote;
    const mid = (p.motes - 1) / 2;
    for (let i = 0; i < p.motes; i++) {
      const x = fx + (i - mid) * sizeL * p.apart;
      const y = top - m / 2 - edge - sizeL * p.rise * pulse * (1 - p.lag * Math.abs(i - mid));
      sink.add('diamond', x, y, m + edge * 2, m + edge * 2, 0, NEUTRAL.outer, lit * a);
      sink.add('diamond', x, y, m, m, 0, cloth, lit * a);
    }
  };
}
