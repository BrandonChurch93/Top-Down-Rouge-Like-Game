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
// another thing and wait for Brandon's pick of their reference (assets-src/fx-status/).
//
// Every painter is a function of its item and of the sink's `now`: no clock of the wall, no random number,
// no memory. It reads the state's facts off the item and changes nothing.
import type { WorldFlags, WorldItem, WorldPainter, WorldSink } from '../../contracts/world';
import type { FrameBook, FrameFacts } from './steel';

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
  slowed: { line: 1.3, tint: 0x99e6ff, body: 0.7, glow: 0.6, beatsATurn: 6 },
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
  const k = (item.size * p.line) / facts.waveRadiusL;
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
