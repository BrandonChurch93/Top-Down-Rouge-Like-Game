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
import { cadenceStar } from '../marks/cadence';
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
  /**
   * "ragged", and ONE CLOTH (O1683's sheet of the game's own page, Dec 9, 2026, `assets-src/fx-banner/pennant_game_faults.txt`, fault 1: at
   * true size on the computer the pennant read as a small dark tick, near to a letter; MEASURED on the stills, 31 pixels of the cloth's
   * colour a pennant in the mean, the staff and the dark edge carrying the mark). PICK (Rule 24 (1); the lead's RULED 5 asked that "it
   * reads as cloth and not as a letter"): the cloth is a BODY, the cloth's whole height at the staff and `body` of its length, torn at
   * its far end into two tails: the upper, `tailUpper` of the height at its foot, to the cloth's whole length; the lower, from
   * `tailLowerAt` of the height down, to `lowerLong` of the length. The outline is as long and as high as the two tongues it was (upper
   * 0.7, lowerLong 0.62, lowerAt 0.38): no smaller, as ruled. To undo: the two tongues from the staff, those three words.
   */
  body: 0.45, tailUpper: 0.55, tailLowerAt: 0.45, lowerLong: 0.75,
  /**
   * THE TAILS' POINTS (the keeper's row O2505; FX36's sheet, fault 4, "small dark barbs at the tails' points"): how far the outline's point
   * stands past the cloth's point, in the cloth's dark edges, and never farther than the mitre of that point. Each tail's cloth was its
   * outline shrunk toward its foot, so the graphite ran on past the cloth by the whole mitre of a sharp point (3.5 edges on the upper tail,
   * 2.1 on the lower): a dark barb, as long as three of the cloth's own pixels on the computer. PICK: ONE edge, the line round the cloth as
   * thick at its point as along its body; the cloth's foot stays as wide as it was, so along a tail the line thins toward the point.
   * To undo: any word of 4 or more (the mitre itself).
   */
  tip: 1,
  /** The cloth swings by this much of a turn, once in so many of the marks' beats. */
  swing: 0.035, beats: 1,
  /**
   * The staff's colour, this far from the cue's graphite to the plan's bone-white; its width, of the cue's dark edge. RULED 5 asked "a lighter
   * staff" and it stood at 0.5; THE FLAG (above; the lead: "The staff in the cue's graphite read by name: YES, that one, not the bodies' edge
   * colour") sets it to none of the way: the graphite itself, NEUTRAL.outer (game-plan/GAME-PLAN-settings.md l.120), so a knot's staffs add no pale paint.
   * Its width stood at 0.8 of the dark edge and the staff showed more paint than the cloth (O1683's sheet, fault 1): PICK, half the dark
   * edge, a pole and not the stem of a letter. To undo: 0.8.
   */
  staffLight: 0, staffWide: 0.5,
  /**
   * THE CLOTH (the lead's ruling of Dec 6, 2026, 12:21 AM MT, on the sheet of T51, `assets-src/fx-banner/proof/Dusk Knight - Pennant cloth
   * from pale to gold nothing built - 2 windows - main 054cb0ea - 1820x3618.png`, its cell HALF: "HALF, the cloth half way from the plans
   * bone-white to its gold ... the word named for what it does, the pulse as it is"): the cloth's colour, this far from the plan's bone-white
   * to the plan's gold (the two colours of LEAD-RULINGS.md l.259 the outline's warm bone is mixed of: banner.ts, PICK B1). It was `clothPale`
   * 0.6 of RULED 5 ("a paler cloth"), 14 percent of this way, and read as white clutter in a knot. The graphite round it, of the cue's dark
   * edge (the first sheet's cloth carried 0.8 and read as a letter; at 0.5 the edge still showed more paint than the cloth it ran round,
   * O1683's sheet, fault 1: PICK, a quarter of the dark edge, a line round the cloth and not a body of its own. To undo: 0.5).
   */
  clothGold: 1 / 2, clothEdge: 0.25,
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

/** The pennant's words, each a share: the game's are PENNANT; a sheet's cure hands its own (dev/banner.ts). */
export type PennantWords = { readonly [K in keyof typeof PENNANT]: number };

/** The painter of the pennant: the look RALLIED_LOOK of the scene's kind `status`. As the other marks, `vfx_brightness_pct` does not dim it. */
export function rallyPennant(facts: PennantFacts): WorldPainter {
  return pennantWith(PENNANT, facts);
}

/** The pennant under words handed in: the game's painter is this one at the game's words, and a sheet's cure is this one at its own. */
export function pennantWith(words: PennantWords, facts: PennantFacts): WorldPainter {
  const p = words;
  const cloth0 = mix(BONE_WHITE, GOLD, p.clothGold);
  const staff = mix(NEUTRAL.outer, BONE_WHITE, p.staffLight);
  return (item: WorldItem, sink: WorldSink): void => {
    if (!(item.size > 0)) return;
    const sizeL = iconSizeL(sink, facts);
    if (!(sizeL > 0)) return;
    const dark = widths(paintNumbers(sink.highlightAttacks, sink.markPalette), sink.pointL, false, sink.pixelL).dark;
    const pulse = pulseOf(item, sink.now ?? 0, facts.pulseTicks);
    const lit = pulse >= 0 ? 1 - pulse : 0;
    const toll = item.card === 'Drowned Toll, Coven Mire-Witch';
    const cloth = mix(toll ? NEUTRAL.auraToll : cloth0, WHITE, p.white * lit);
    const a = faint(item, facts);
    const back = item.facing < 0 ? 1 : -1;
    // The raised Obsidian Knight's breastplate is already above the
    // radius-based staff foot. Follow the actual cut, behind the helm.
    const bodyBox = item.card === 'Rally, War Banner' ? sink.laidBox?.(item.id) : null;
    const fx = bodyBox ? (back > 0 ? bodyBox.x1 : bodyBox.x0) : item.x + back * item.size * p.behind;
    const fy = Math.min(item.y - item.size * p.above, bodyBox?.y0 ?? Infinity);
    const top = fy - sizeL * p.staff;
    sink.add('box', fx, (fy + top) / 2, dark * p.staffWide, fy - top, 0, staff, a);
    const long = sizeL * p.cloth * (1 + p.swell * lit);
    const high = long * p.high;
    const turn = Math.sin((beats(sink, facts) / p.beats + own(item)) * TURN) * p.swing * TURN;
    const edge = dark * p.clothEdge;
    // THE CLOTH'S OWN AXES: `u` along it, away from the staff; `v` down it, from its top. It hangs on the staff at its middle height and
    // swings about that place as one cloth; the lower tail alone does not swing with it, so the torn end opens and closes.
    const flat = back > 0 ? 0 : Math.PI;
    const rot = flat + turn * back;
    const ux = Math.cos(rot), uy = Math.sin(rot);
    const vx = -uy * back, vy = ux * back;
    const hangY = top + high / 2;
    const at = (u: number, v: number): { x: number; y: number } => ({ x: fx + u * ux + (v - high / 2) * vx, y: hangY + u * uy + (v - high / 2) * vy });
    const body = long * p.body;
    const tails = [
      { from: 0, to: high * p.tailUpper, len: long - body, rot },
      { from: high * p.tailLowerAt, to: high, len: long * p.lowerLong - body, rot: flat },
    ];
    // the graphite of the body and of both tails first, then the cloth of all three, so that the cloth is one cloth with a torn end:
    // the dark edge runs round the whole and not between the body and its tails
    for (const inner of [false, true]) {
      const e = inner ? edge : 0;
      if (body - e > 0 && high - e * 2 > 0) {
        const mid = at((e + body) / 2, high / 2);
        sink.add('box', mid.x, mid.y, body - e, high - e * 2, rot, inner ? cloth : NEUTRAL.outer, a);
      }
      for (const t of tails) {
        const foot = t.to - t.from;
        if (!(t.len > 0) || !(foot > 0)) continue;
        // within: the two free sides come in by the edge, the foot stays on the body's end
        const tall = inner ? foot - (e * 2 * Math.hypot(t.len, foot / 2)) / t.len : foot;
        if (!(tall > 0)) continue;
        // the cloth's point: the outline's less `tip` edges, and never past where its own sides would meet (the mitre)
        const len = inner ? Math.max((t.len * tall) / foot, t.len - e * p.tip) : t.len;
        const from = at(body, (t.from + t.to) / 2);
        sink.add('tri', from.x + (Math.cos(t.rot) * len) / 2, from.y + (Math.sin(t.rot) * len) / 2, len, tall, t.rot, inner ? cloth : NEUTRAL.outer, a);
      }
    }
    // Cap the staff rather than covering the cloth or pointing at the floor.
    if (item.card === 'Harmonic Cadence, Chime Caller')
      cadenceStar(sink, fx, top - sizeL * .19, sizeL * .51, a);
    // A planted standard can release one walker while keeping the others.
    // Its sun goes with the link, not with the Priestess's cast animation.
    if (item.card === 'Solar Standard, Sun-Priestess') {
      const y = top - sizeL * .17;
      for (const angle of [0, Math.PI / 2]) {
        sink.add('diamond', fx, y, sizeL * .56, sizeL * .25, angle, NEUTRAL.outer, a);
        sink.add('diamond', fx, y, sizeL * .43, sizeL * .14, angle, GOLD, a);
      }
      sink.add('disc', fx, y, sizeL * .08, sizeL * .08, 0, BONE_WHITE, a);
    }
    // The Toll's pale barnacle stays on the cloth as the linked body runs.
    if (toll) {
      const shell = at(body * .5, high * .5);
      sink.add('disc', shell.x, shell.y, high * .32, high * .32, 0, NEUTRAL.outer, a);
      sink.add('disc', shell.x, shell.y, high * .22, high * .22, 0, BONE_WHITE, a);
      sink.add('disc', shell.x, shell.y, high * .10, high * .10, 0, NEUTRAL.outer, a);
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
