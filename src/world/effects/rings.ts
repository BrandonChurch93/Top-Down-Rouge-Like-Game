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
export const RING_LOOKS = ['gem', 'pickup', 'chest', 'heal', 'level', 'revive'] as const;
export type RingLook = (typeof RING_LOOKS)[number];

const WHITE = 0xffffff;
const TURN = Math.PI * 2;
const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);

// PICKS of the look, every one a share (of the item's size, of the effect's life, of a turn): no length, speed
// or time of the game stands here.
export const RINGS = {
  /** A ring's line lies this many of the part's size from its middle as painted (assets-src/fx-rings/cut.py, REACH). */
  reach: 3.5,
  /** A glint from tip to tip, in the item's size (the reach a pickup is taken at): a gem's is the smaller, there are many. */
  gem: { across: 2, from: 0.6, alpha: 0.8 },
  pickup: { across: 3, from: 0.6, alpha: 1 },
  /** A chest's starburst from tip to tip, in the item's size; it turns a little as it opens. */
  chest: { across: 3.6, from: 0.5, alpha: 1, turn: 0.04 },
  /** A ring's line, in the item's size (the rider's radius), from the first share of its life to the last. */
  /** They begin at the rider's edge and open away from him: nothing is laid on his body (game-plan/ENEMIES-behaviours.md l.629: "keep the space near the rider clear"). */
  heal: { from: 1, to: 2, alpha: 0.9 },
  level: { from: 1, to: 2.6, alpha: 1 },
  /** A revive: the level's ring to the largest the pieces are painted for, and the starburst at its heart for the first share of its life. */
  revive: { from: 1, to: 3.5, alpha: 1, burstAcross: 6, burstEnds: 0.6 },
} as const;

/** The fade of a light over its life: whole at its birth, gone at its end, quicker at first. */
const fade = (t: number): number => { const left = 1 - clamp01(t); return left * left; };
/** A light that opens: from `from` of its size to the whole, slower at the end. */
const open = (t: number, from: number): number => { const left = 1 - clamp01(t); return from + (1 - from) * (1 - left * left); };

function lay(sink: WorldSink, name: string, f: FrameFacts, x: number, y: number, k: number, rot: number, alpha: number): void {
  if (alpha <= 0 || !(k > 0)) return;
  sink.picture(name, x, y, f.wL * k, f.hL * k, rot, WHITE, alpha, f.ax, f.ay, true);
}

/** A glint or the starburst laid `across` of the item's size from tip to tip (the piece's own width as packed). */
function across(sink: WorldSink, book: FrameBook, piece: string, item: WorldItem, share: number, rot: number, alpha: number): void {
  const name = `${RINGS_PART}/${piece}`;
  const f = book(name);
  if (!f || !(f.wL > 0)) return;
  lay(sink, name, f, item.x, item.y, (item.size * share) / f.wL, rot, alpha);
}

/** A ring laid with its line `share` of the item's size from the middle. `unitL`: the setting the part is sized by. */
function line(sink: WorldSink, book: FrameBook, piece: string, item: WorldItem, share: number, unitL: number, alpha: number): void {
  const name = `${RINGS_PART}/${piece}`;
  const f = book(name);
  if (!f) return;
  lay(sink, name, f, item.x, item.y, (item.size * share) / (RINGS.reach * unitL), 0, alpha);
}

/**
 * The painter of one look of the scene's rings. `unitL`: the number of the setting part.json names. All of it
 * is light laid over the picture (the sink's adding blend) and dims with `vfx_brightness_pct`.
 */
export function ringLight(look: RingLook, book: FrameBook, settings: SettingsOf, unitL: number): WorldPainter {
  return (item: WorldItem, sink: WorldSink): void => {
    if (!(item.size > 0) || !(unitL > 0)) return;
    const t = clamp01(item.t);
    const { brightness } = settings(sink);
    const gone = fade(t) * brightness;
    switch (look) {
      case 'gem':
        across(sink, book, 'gem', item, RINGS.gem.across * open(t, RINGS.gem.from), 0, gone * RINGS.gem.alpha);
        return;
      case 'pickup':
        across(sink, book, 'pickup', item, RINGS.pickup.across * open(t, RINGS.pickup.from), 0, gone * RINGS.pickup.alpha);
        return;
      case 'chest':
        across(sink, book, 'burst', item, RINGS.chest.across * open(t, RINGS.chest.from), t * RINGS.chest.turn * TURN, gone * RINGS.chest.alpha);
        return;
      case 'heal':
        line(sink, book, 'heal', item, RINGS.heal.from + (RINGS.heal.to - RINGS.heal.from) * t, unitL, gone * RINGS.heal.alpha);
        return;
      case 'level':
        line(sink, book, 'level', item, RINGS.level.from + (RINGS.level.to - RINGS.level.from) * t, unitL, gone * RINGS.level.alpha);
        return;
      case 'revive':
        line(sink, book, 'level', item, RINGS.revive.from + (RINGS.revive.to - RINGS.revive.from) * t, unitL, gone * RINGS.revive.alpha);
        across(sink, book, 'burst', item, RINGS.revive.burstAcross, 0, fade(t / RINGS.revive.burstEnds) * brightness);
        return;
    }
  };
}
