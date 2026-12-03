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
import type { FrameBook, FrameFacts, SettingsOf } from './steel';

/** The part of assets-src/ and of the pack (part.json). */
export const RINGS_PART = 'fx-rings';
/** The setting part.json sizes the pieces by: the painter is given that setting's number (index.ts reads it by name). */
export const RINGS_PART_SETTING = 'rider_body_radius_L';
/** The looks of the scene's rings these painters answer (src/scenes/level/kinds.ts, RING_LOOKS, less `riderHit`). */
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
  /** A glint from tip to tip, in the item's size (the reach a pickup is taken at): a gem's is the smaller, there are many. */
  gem: { across: 2, from: 0.6, alpha: 0.8 },
  pickup: { across: 3, from: 0.6, alpha: 1 },
  /** A chest's starburst from tip to tip, in the item's size; it turns a little as it opens. */
  chest: { across: 3.6, from: 0.5, alpha: 1, turn: 0.04 },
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
  heal: { piece: 'spark', count: 10, stagger: 0.35, across: 0.9, spread: 1.6, from: 0.8, to: 3.6, rise: 1.4, alpha: 1, tint: 0x7dff6a },
  level: { piece: 'spark', count: 14, stagger: 0.5, across: 0.8, spread: 1.6, from: 0.6, to: 3.2, rise: 1.8, alpha: 1, tint: 0xffffff },
  revive: { piece: 'spark', count: 18, stagger: 0.6, across: 0.9, spread: 1.8, from: 0.4, to: 3.2, rise: 2, alpha: 1, tint: 0xffffff },
  /** The starburst on the knight's breast at a level and a revive: its middle `lift` above his place, `across` from tip to tip, gone by `ends` of the life. */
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
/** A light that opens: from `from` of its size to the whole, slower at the end. */
/**
 * Reduce Motion is on (src/contracts/world.ts, WorldFlags.reduceMotion, typed there from SCENE 29 rev 9 on;
 * a plain number here until that line is on main; a bit of the contract, no number of the game). PICK (the
 * lead's order of Dec 3, 2026, 2:40 PM MT: "under Reduce Motion it does not grow or travel"): a light whose
 * item carries the bit is laid at its whole size from its first tick, does not turn, and its motes stand
 * where they are born; all of it fades as it does without the bit. The starbursts of a level and of a
 * revive never grew or travelled and are the same either way. Rev 9 sets the bit on the rider's item alone:
 * until a ring's item carries it too the bit is never seen here (asked of the scene's builder).
 */
export const REDUCE_MOTION = 4096;
const open = (t: number, from: number): number => { const left = 1 - clamp01(t); return from + (1 - from) * (1 - left * left); };

function lay(sink: WorldSink, name: string, f: FrameFacts, x: number, y: number, k: number, rot: number, alpha: number, tint: number = WHITE): void {
  if (alpha <= 0 || !(k > 0)) return;
  sink.picture(name, x, y, f.wL * k, f.hL * k, rot, tint, alpha, f.ax, f.ay, true);
}

/** A glint or the starburst laid `across` of the item's size from tip to tip (the piece's own width as packed). */
function across(sink: WorldSink, book: FrameBook, piece: string, item: WorldItem, share: number, rot: number, alpha: number): void {
  const name = `${RINGS_PART}/${piece}`;
  const f = book(name);
  if (!f || !(f.wL > 0)) return;
  lay(sink, name, f, item.x, item.y, (item.size * share) / f.wL, rot, alpha);
}

/** The item with its place `lift` of its size up the screen: the knight's body stands up from his place. */
const lifted = (item: WorldItem, lift: number): WorldItem => ({ ...item, y: item.y - lift * item.size });

/** The share of a turn by which each mote's place steps from the one before: the golden section, so that no two share a place. */
const STEP = (Math.sqrt(5) - 1) / 2;
const frac = (v: number): number => v - Math.floor(v);

type Motes = { readonly piece: string; readonly count: number; readonly stagger: number; readonly across: number; readonly spread: number; readonly from: number; readonly to: number; readonly rise: number; readonly alpha: number; readonly tint: number };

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
    // whole at its birth and gone at its end, and the later a mote is born the fainter: the whole light fades with its life
    lay(sink, name, f, x, y, k, 0, (1 - own * own) * (1 - t * t) * m.alpha * brightness, m.tint);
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
    const gone = fade(t) * brightness;
    const still = (item.flags & REDUCE_MOTION) !== 0;
    switch (look) {
      case 'gem':
        across(sink, book, 'gem', item, RINGS.gem.across * (still ? 1 : open(t, RINGS.gem.from)), 0, gone * RINGS.gem.alpha);
        return;
      case 'pickup':
        across(sink, book, 'pickup', item, RINGS.pickup.across * (still ? 1 : open(t, RINGS.pickup.from)), 0, gone * RINGS.pickup.alpha);
        return;
      case 'chest':
        across(sink, book, 'burst', item, RINGS.chest.across * (still ? 1 : open(t, RINGS.chest.from)), still ? 0 : t * RINGS.chest.turn * TURN, gone * RINGS.chest.alpha);
        return;
      case 'heal':
        motes(sink, book, item, RINGS.heal, t, brightness, still);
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
