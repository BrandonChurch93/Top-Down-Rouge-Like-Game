// The Steel effects of a hit and of a death (P12 of work/SAMPLE-MAP.md, section 3.2): painted pieces of
// assets-src/fx-steel/ moved, scaled, turned and faded by code. Every painter is a function of its item and
// of nothing else: the share of life the scene gives (`item.t`, counted in ticks of the rules) says the
// moment, and the item's id says which of the pieces and which way, so two pictures of one tick are one
// picture. No clock of the wall, no random number, no memory.
//
// Made after the approved pictures FX4-2 (Steel death, blood off), FX4-3 (blood on) and FX4-1 (Steel attack):
// a white-hot heart with orange streaks at the hit, steel splinters flying, dust at the feet, and with blood
// on a short dark spray of drops that flies apart and is gone (game-plan/GAME-PLAN-systems.md l.59: "blood is
// a short fading spray, never pools").
import type { WorldItem, WorldPainter, WorldSink } from '../../contracts/world';

/** The part of assets-src/ and of the pack (part.json). */
export const PART = 'fx-steel';

/** What the pack says of a frame (src/world/sheets/pack.ts, frameInfo). */
export interface FrameFacts { readonly wL: number; readonly hL: number; readonly ax: number; readonly ay: number }
export type FrameBook = (name: string) => FrameFacts | null | undefined;

/** The player's two settings an effect answers to, read by whoever names the painters. */
export interface EffectSettings {
  /** `blood_effects`: off lays dark dust and sparks in the place of the spray (game-plan/GAME-PLAN-settings.md l.33). */
  readonly blood: boolean;
  /** `vfx_brightness_pct` as a share from 0 to 1: dims the glow of the player's effects (l.34). */
  readonly brightness: number;
}

const WHITE = 0xffffff;
const TURN = Math.PI * 2;

// PICKS of the look, every one a share (of the piece's painted size, of the effect's life, of a turn): no
// length, speed or time of the game stands here. The sizes come from the pack (part.json: the pieces are
// painted for a body of enemy_fodder_body_radius_L) and from the item's own size; the times from the item's
// share of life. Each rests on the approved pictures named: FX4-2_m1 to _m3 and FX4-3_m1 to _m3.
export const LOOK = {
  /** A hit's spark and a guard's glint, beside the pieces as painted for a death (FX7-1: a hit's flash covers the chest). */
  hitScale: 0.8,
  guardScale: 1.1,
  /** A hit's spark stands this far above the hit's place, in painted body radii: on the chest, not at the feet. */
  hitLift: 1.1,
  /** The second, smaller spray to the other side (FX4-3_m1: two and three arcs a body). */
  secondSpray: 0.7,
  /** The heart of a death's flash is gone by this share of the death (FX4-2_m1 has it, _m2 has none). */
  flashEnds: 0.3,
  /** The spray holds whole until this share, then flies apart (FX4-3_m1 against _m2). */
  sprayParts: 0.3,
  /** From this share on, what is left fades out (FX4-3_m3: a few specks, no pool). */
  fadeFrom: 0.55,
  /** How far a piece grows over its life: from, to. */
  /** A death's flash is held inside the drawn body (agreed with the bodies' painter, Dec 3: the body falls under it and is seen). */
  flashGrow: [0.34, 0.5],
  /** A death's flash is a spark at the wound, not a blaze over the body: in a crowd five of them fall on one tick (FX4-3_m1). */
  flashAlpha: 0.85,
  /** A death's embers are thin: they are laid added, and five deaths' embers lie over one another. */
  emberAlpha: 0.75,
  hitGrow: [0.75, 1.15],
  ringGrow: [0.7, 1.25],
  /** A death's embers: thin streaks that fly far and are seen through (FX4-2_m1 and _m2: they reach a body's height beyond the body). */
  farGrow: [0.6, 1.9],
  /** The spray, the splinters and the dust stay about the body: a body that falls under them is seen, and five
   *  deaths in one place do not make one mass (FX4-3_m1: each spurt is shorter than its body). */
  sprayGrow: [0.45, 0.85],
  shardGrow: [0.25, 0.7],
  dustGrow: [0.45, 0.8],
  guardGrow: [0.7, 1.15],
  /** A death's embers fade from this share on: the light is gone before the body's last key ends; the dust and
   *  the grit may stay to the end (agreed with the bodies' painter, Dec 3). */
  emberFade: 0.35,
  emberGone: 0.8,
  /** The splinters fade from this share on: they are gone before the spray. */
  shardFade: 0.35,
  /** The spray's foot: above the body's place, in body radii (the chest of FX4-3_m1). */
  sprayLift: 1.1,
  /** The dust's place: at the feet, in body radii under the body's place. */
  dustDrop: 0.25,
  /** The spray as painted flies to the upper right; it is turned this share of a turn toward straight up (FX4-3_m1). */
  sprayUp: 0.05,
  /** The spray leans within this share of a turn about that line, to either side. */
  sprayLean: 0.11,
  /** The share of a turn the splinters turn while they fly. */
  shardTurn: 0.08,
  dustAlpha: 0.55,
  /** The splinters are small things beside the body, never as bright as it. */
  shardAlpha: 0.85,
} as const;

/** A share from 0 to 1 out of an id: the same for the same id, spread for near ids. */
export function shareOf(id: number, salt: number): number {
  let h = (Math.imul(id | 0, 0x9e3779b1) ^ Math.imul(salt + 1, 0x85ebca6b)) >>> 0;
  h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d) >>> 0;
  h ^= h >>> 12; h = Math.imul(h, 0x297a2d39) >>> 0;
  h ^= h >>> 15;
  return (h >>> 0) / 0x100000000;
}

const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);
/** Fast at first, slow at the end: a thing thrown. */
const thrown = (t: number): number => 1 - (1 - t) * (1 - t);
const mix = (pair: readonly [number, number], t: number): number => pair[0] + (pair[1] - pair[0]) * t;
/** 1 until `from`, then down to 0 at `to`. */
const fadeBetween = (t: number, from: number, to: number): number => (t <= from ? 1 : clamp01((to - t) / (to - from)));
/** 1 until `from`, then down to 0 at 1. */
const fadeAfter = (t: number, from: number): number => (t <= from ? 1 : clamp01((1 - t) / (1 - from)));

function put(
  sink: WorldSink, book: FrameBook, piece: string, x: number, y: number, scale: number, mirror: boolean,
  rot: number, alpha: number, glow: boolean,
): void {
  if (alpha <= 0 || scale <= 0) return;
  const name = `${PART}/${piece}`;
  const f = book(name);
  if (!f) return;
  sink.picture(name, x, y, (mirror ? -f.wL : f.wL) * scale, f.hL * scale, rot, WHITE, alpha > 1 ? 1 : alpha, f.ax, f.ay, glow);
}

/**
 * The spark of a weapon's hit: the heart and its streaks, then the embers it leaves. `unitL` is the radius the
 * pieces were painted for (the pack's part). The scene gives a spark the size of a loose thing, the same for
 * every hit, and the body's place on the ground: one hit is as large as another, and stands on the chest of a
 * regular body.
 */
export function hitSpark(book: FrameBook, settings: () => EffectSettings, unitL: number): WorldPainter {
  return (item: WorldItem, sink: WorldSink): void => {
    const t = clamp01(item.t);
    const bright = settings().brightness;
    const k = LOOK.hitScale;
    const y = item.y - unitL * LOOK.hitLift;
    const rot = shareOf(item.id, 1) * TURN;
    const piece = shareOf(item.id, 2) < 0.5 ? 'spark-1' : 'spark-2';
    put(sink, book, piece, item.x, y, k * mix(LOOK.hitGrow, thrown(t)), false, rot, (1 - t * t) * bright, true);
    put(sink, book, 'embers', item.x, y, k * mix(LOOK.ringGrow, thrown(t)), shareOf(item.id, 3) < 0.5, rot, fadeAfter(t, LOOK.fadeFrom) * thrown(t) * bright, true);
  };
}

/** The spark of a hit a guard halved: a cold white glint and its broken ring, no orange (the shield's steel). */
export function guardSpark(book: FrameBook, settings: () => EffectSettings, unitL: number): WorldPainter {
  return (item: WorldItem, sink: WorldSink): void => {
    const t = clamp01(item.t);
    const bright = settings().brightness;
    const k = LOOK.guardScale * mix(LOOK.guardGrow, thrown(t));
    const y = item.y - unitL * LOOK.hitLift;
    const flip = shareOf(item.id, 1) < 0.5;
    const first = 1 - clamp01(t / LOOK.fadeFrom);
    put(sink, book, 'guard-1', item.x, y, k, flip, 0, first * bright, true);
    put(sink, book, 'guard-2', item.x, y, k, flip, 0, (1 - first) * fadeAfter(t, LOOK.fadeFrom) * bright, true);
  };
}

/**
 * The death of a body by Steel, over whatever the body's own painter plays: dust at the feet, the spray (or,
 * with blood off, dark dust and embers in its place), the splinters, and the flash of the blow.
 * `unitL`: the radius the pieces were painted for; a larger body's death is larger by the same share.
 */
export function steelDeath(book: FrameBook, settings: () => EffectSettings, unitL: number): WorldPainter {
  return (item: WorldItem, sink: WorldSink): void => {
    const t = clamp01(item.t);
    const { blood, brightness } = settings();
    const k = unitL > 0 && item.size > 0 ? item.size / unitL : 1;
    const r = item.size > 0 ? item.size : unitL;
    const fly = thrown(t);
    const left = shareOf(item.id, 1) < 0.5;
    const lean = (shareOf(item.id, 2) * 2 - 1) * LOOK.sprayLean * TURN;
    const fade = fadeAfter(t, LOOK.fadeFrom);

    // 1. the dust at the feet, under everything: thick at first, then wider and thinner
    const dy = item.y + r * LOOK.dustDrop;
    const thick = 1 - clamp01(t / LOOK.fadeFrom);
    put(sink, book, 'dust-1', item.x, dy, k * mix(LOOK.dustGrow, fly), left, 0, thick * LOOK.dustAlpha, false);
    put(sink, book, 'dust-2', item.x, dy, k * mix(LOOK.dustGrow, fly), left, 0, (1 - thick) * fade * LOOK.dustAlpha, false);

    // 2. the splinters, thrown outward and turning a little
    put(sink, book, 'shards', item.x, item.y - r * LOOK.sprayLift * 0.5, k * mix(LOOK.shardGrow, fly), left,
      (left ? -1 : 1) * LOOK.shardTurn * TURN * fly + lean, fadeAfter(t, LOOK.shardFade) * LOOK.shardAlpha, false);

    // 3. the spray from the chest, up and to one side: whole, then flown apart, then gone. Blood off: dark dust
    //    and embers carry the same signal in the same place (GAME-PLAN-settings.md l.33).
    const sy = item.y - r * LOOK.sprayLift;
    const grow = k * mix(LOOK.sprayGrow, fly);
    // a mirrored piece flies to the upper left, so "toward straight up" turns the other way
    const up = LOOK.sprayUp * TURN;
    const rot = (left ? up : -up) + lean;
    if (blood) {
      const whole = 1 - clamp01((t - LOOK.sprayParts * 0.5) / (LOOK.sprayParts * 0.5));
      const lean2 = (shareOf(item.id, 4) * 2 - 1) * LOOK.sprayLean * TURN;
      const rot2 = (left ? -up : up) + lean2;
      put(sink, book, 'blood-1', item.x, sy, grow * LOOK.secondSpray, !left, rot2, whole, false);
      put(sink, book, 'blood-2', item.x, sy, grow * LOOK.secondSpray, !left, rot2, (1 - whole) * fade, false);
      put(sink, book, 'blood-1', item.x, sy, grow, left, rot, whole, false);
      put(sink, book, 'blood-2', item.x, sy, grow, left, rot, (1 - whole) * fade, false);
    } else {
      put(sink, book, 'grit', item.x, sy, grow, left, rot, fade, false);
      put(sink, book, 'embers', item.x, sy, k * mix(LOOK.farGrow, fly), left, lean, fadeBetween(t, LOOK.emberFade, LOOK.emberGone) * LOOK.emberAlpha * brightness, true);
    }

    // 4. the flash of the blow, on top: the heart for the first part of the death, then its embers flying out
    const flash = 1 - clamp01(t / LOOK.flashEnds);
    put(sink, book, 'spark-1', item.x, sy, k * mix(LOOK.flashGrow, clamp01(t / LOOK.flashEnds)), left, lean, flash * LOOK.flashAlpha * brightness, true);
    put(sink, book, 'spark-3', item.x, sy, k * mix(LOOK.farGrow, fly), left, lean, (1 - flash) * fadeBetween(t, LOOK.emberFade, LOOK.emberGone) * LOOK.emberAlpha * brightness, true);
  };
}

// PICKS of a big body's death spray, shares and counts as in LOOK. The Giant Boar Raider's last death key is
// "it crumbles into a short dark-red spray and dust that fades" (game-plan/boss-cards/LA1-borderland-keep.md
// l.27; the giants' painter plays the keys and calls this after the last one): several spurts of the regular
// size over the lying body, one after another, a puff of dust under each, and no piece drawn larger than the
// pack holds pixels for (the spray of FX4-3 is the same size on every body).
export const BIG = {
  /** This many spurts for each painted body radius of the big body's radius, between these two. */
  each: 1.35,
  fewest: 2,
  most: 5,
  /** The spurts rise within this share of the body's radius to either side of the place given: a lying body is wider than its circle. */
  spread: 1.1,
  /** The last spurt begins at this share of the spray's life; each lasts to the end. */
  stagger: 0.45,
  /** A spurt's foot above the place, in body radii, from and to: the body lies. */
  lift: [0.1, 0.45],
  /** A spurt beside the regular death's spray. */
  spurt: 0.9,
  /** A puff of dust under each spurt, beside the largest the piece is packed for; its foot this share of the body's radius under the place. */
  puff: 1,
  puffDrop: 0.15,
} as const;

/**
 * The spray at the end of a big body's death. The caller (the big bodies' painter) gives the body's own item
 * with x, y = where the spray rises, size = the body's radius, t = the share of the spray's life, facing = the
 * side the body faces; `facing` -1 is the same picture mirrored about the place. `unitL`: the radius the
 * pieces were painted for; `upToL`: the largest radius the pack keeps their pixels for (part.json `upTo`), so
 * no piece is drawn larger than that. Blood off (or a body that does not bleed, once the caller says so by the settings
 * it hands in): dark grit in the spray's place.
 */
export function bigDeathSpray(book: FrameBook, settings: () => EffectSettings, unitL: number, upToL: number): WorldPainter {
  return (item: WorldItem, sink: WorldSink): void => {
    if (!(item.size > 0) || !(unitL > 0) || !(upToL > 0)) return;
    const t = clamp01(item.t);
    const { blood } = settings();
    const side = item.facing === -1 ? -1 : 1;
    const k = item.size / unitL;
    const n = Math.min(BIG.most, Math.max(BIG.fewest, Math.round(k * BIG.each)));
    const puff = BIG.puff * Math.min(k, upToL / unitL);
    // the dust of the crumbling body first, under every spurt: a puff where each rises, none stretched past
    // what the pack holds, thinning to nothing
    for (let i = 0; i < n; i++) {
      const start = (i / (n - 1)) * BIG.stagger;
      if (t < start) continue;
      const own = (t - start) / (1 - start);
      const dx = (shareOf(item.id, 20 + i) * 2 - 1) * item.size * BIG.spread;
      put(sink, book, 'dust-2', item.x + side * dx, item.y + item.size * BIG.puffDrop, puff * mix(LOOK.dustGrow, thrown(own)), (i % 2 === 1) !== (side === -1), 0, fadeAfter(own, LOOK.fadeFrom) * LOOK.dustAlpha, false);
    }
    for (let i = 0; i < n; i++) {
      const start = (i / (n - 1)) * BIG.stagger;
      if (t < start) continue;
      const own = (t - start) / (1 - start);
      const fly = thrown(own);
      const dx = (shareOf(item.id, 20 + i) * 2 - 1) * item.size * BIG.spread;
      const y = item.y - item.size * mix(BIG.lift, shareOf(item.id, 30 + i));
      // the spurts lean to either side by turns, as painted (upper right) and mirrored
      const left = i % 2 === 1;
      const up = LOOK.sprayUp * TURN;
      const lean = (shareOf(item.id, 40 + i) * 2 - 1) * LOOK.sprayLean * TURN;
      const rot = ((left ? up : -up) + lean) * side;
      const mirror = left !== (side === -1);
      const grow = BIG.spurt * mix(LOOK.sprayGrow, fly);
      const fade = fadeAfter(own, LOOK.fadeFrom);
      if (blood) {
        const whole = 1 - clamp01((own - LOOK.sprayParts * 0.5) / (LOOK.sprayParts * 0.5));
        put(sink, book, 'blood-1', item.x + side * dx, y, grow, mirror, rot, whole, false);
        put(sink, book, 'blood-2', item.x + side * dx, y, grow, mirror, rot, (1 - whole) * fade, false);
      } else {
        put(sink, book, 'grit', item.x + side * dx, y, grow, mirror, rot, fade, false);
      }
    }
  };
}
