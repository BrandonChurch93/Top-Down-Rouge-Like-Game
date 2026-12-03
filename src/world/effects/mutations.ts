// What the knight's mutations leave on the ground and in the air (kit/03-METHOD.md l.103: "A line that leaves
// something on the ground or in the air (a trail, a breath, a halo) is an effect, made as Weapons and their
// effects says"), each on the shape the rules lay for it (src/sim/weapons/mutation.ts) under the scene's kind
// `shape`, look = the mutation's id of the data:
//   mutation_fire   a capsule a stamp of the trail, from one place of the rear hoof to the next, r half the
//                   trail's width, for the patch's life (l.295): the painted trail, one length a capsule;
//   mutation_frost  a sector at the knight for ONE tick, r the breath's length (l.368): the Frost Horn's gust;
//   mutation_steel  a circle at the knight for ONE tick, r the pulse's radius (l.265): the Iron Bulwark's wave.
// The breath and the pulse get no painted piece of their own: the look sample holds a gust of frost and a
// wave of iron already, and one piece on two shapes is one look (a PICK, said in work/reports).
//
// Every painter is a function of its item and of the sink's `now` and of nothing else: no clock of the wall,
// no random number, no memory.
import type { WorldItem, WorldPainter, WorldSink } from '../../contracts/world';
import type { FrameBook, SettingsOf } from './steel';

/** The part of assets-src/ and of the pack (assets-src/fx-trail/part.json). */
export const TRAIL_PART = 'fx-trail';
/** The mutations' ids of the data, as the rules name their shapes (mutation.ts: `weapon`). */
export const MUTATION_FIRE = 'mutation_fire';
export const MUTATION_FROST = 'mutation_frost';
export const MUTATION_STEEL = 'mutation_steel';

const WHITE = 0xffffff;

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

// PICKS of the trail's look, every one a share: no length or time of the game stands here.
export const TRAIL = {
  /** The band of fire is this share of the frame's height (assets-src/fx-trail/cut.py, FRAME: the flame tips and sparks lie in the rest). */
  band: 0.5,
  /** Of the most the ground may carry, the share laid as paint and the share laid as light: together 1, so the two never pass the cap. */
  body: 0.6,
  glow: 0.4,
  /** A stamp burns whole until this share of its life, then dies down to `endTo` of itself on its last tick: embers. */
  fadeFrom: 0.35,
  endTo: 0.3,
} as const;

/**
 * The fire line's trail. It reads: x, y and x2, y2 = the two places of the rear hoof the stamp runs between;
 * size = half the trail's width; t = the share of the stamp's life; until = its last tick.
 * One length of the painted band is laid from the one place to the other, turned along the way and made as
 * long as the way is, its band of fire as wide as the rules' capsule (the picture is sized to the shape,
 * kit/03-METHOD.md l.109). Every other stamp is laid end for end (`stampTicks`: the ticks between two stamps,
 * by which the stamps are told apart), so that where two meet the same end of the picture meets itself and
 * the fire runs on. A stamp of no length (the first of a run) lays nothing.
 * `mostAlpha`: `weapon_ground_alpha_max`; paint and light together never pass it, at any brightness.
 * It is drawn only while the rules list it: fire that hurts no more is not shown.
 */
export function trailFire(book: FrameBook, settings: SettingsOf, mostAlpha: number, stampTicks: number): WorldPainter {
  return (item: WorldItem, sink: WorldSink): void => {
    if (item.endAt !== undefined || !(item.size > 0)) return;
    const dx = item.x2 - item.x, dy = item.y2 - item.y;
    const way = Math.hypot(dx, dy);
    if (!(way > 0)) return;
    const f = book(`${TRAIL_PART}/trail`);
    if (!f) return;
    const { brightness } = settings(sink);
    const most = clamp01(mostAlpha) * clamp01(brightness);
    const late = clamp01((clamp01(item.t) - TRAIL.fadeFrom) / (1 - TRAIL.fadeFrom));
    const alpha = most * (1 - late * (1 - TRAIL.endTo));
    if (alpha <= 0) return;
    const turned = stampTicks > 0 && Math.floor((item.until ?? 0) / stampTicks) % 2 !== 0;
    const long = turned ? -way : way, high = (2 * item.size) / TRAIL.band;
    const x = (item.x + item.x2) / 2, y = (item.y + item.y2) / 2, rot = Math.atan2(dy, dx);
    sink.picture(`${TRAIL_PART}/trail`, x, y, long, high, rot, WHITE, alpha * TRAIL.body, f.ax, f.ay, false);
    sink.picture(`${TRAIL_PART}/trail`, x, y, long, high, rot, WHITE, alpha * TRAIL.glow, f.ax, f.ay, true);
  };
}

// PICKS of the fit of the two shapes of one tick: shares.
export const FLASH = {
  /** The pulse's wave is this share of the rules' radius on the tick it is laid and whole at the end of its shown life. */
  pulseFrom: 0.35,
} as const;

/** The numbers of the data the fit reads, by name in index.ts. */
export interface MutationFacts {
  /**
   * The ticks a shape of ONE tick is shown from the tick it was laid. The rules list the breath and the pulse
   * for one tick and the scene lists them on for a short time of its own with `endAt`: as the Sunder's burst
   * (weapons.ts, `lanceOf`), their picture's life is counted from `stateSince` over the shortest time a hit
   * of the data lasts (index.ts, `sunderLifeTicks`), the one time of the data the scene's keeping covers.
   */
  flashLifeTicks: number;
}

/** The share of a one-tick shape's shown life at this picture, or -1 where it is over or cannot be told. */
function flashT(item: WorldItem, sink: Pick<WorldSink, 'now'>, facts: MutationFacts): number {
  if (!(facts.flashLifeTicks > 0)) return -1;
  const laid = item.stateSince ?? item.endAt;
  if (laid === undefined) return -1;
  const t = ((sink.now ?? laid) - laid) / facts.flashLifeTicks;
  return t < 1 ? (t < 0 ? 0 : t) : -1;
}

/** The frost line's breath: the gust's painter (open.ts, `hornGust`: x, y, size, angle, arc, t) on the rules' sector, its `t` counted as `flashT` says. */
export function breathOf(gust: WorldPainter, facts: MutationFacts): WorldPainter {
  return (item, sink): void => {
    if (item.shape !== 'sector') return;
    const t = flashT(item, sink, facts);
    if (t >= 0) gust({ ...item, t }, sink);
  };
}

/**
 * The steel line's pulse: the wave's painter (open.ts, `bulwarkWave`: x, y, size = the front NOW, t) on the
 * rules' circle. The rules lay the whole radius at once, so the front is run out to it here, fast at first,
 * from `FLASH.pulseFrom` of it; it never passes the rules' radius.
 */
export function pulseOf(wave: WorldPainter, facts: MutationFacts): WorldPainter {
  return (item, sink): void => {
    if (item.shape !== 'circle') return;
    const t = flashT(item, sink, facts);
    if (t < 0) return;
    const u = 1 - t;
    wave({ ...item, size: item.size * (FLASH.pulseFrom + (1 - FLASH.pulseFrom) * (1 - u * u * u)), t }, sink);
  };
}

/** The painters the fit names, as index.ts builds them. */
export interface MutationPainters {
  trail(settings: SettingsOf): WorldPainter;
  gust(settings: SettingsOf): WorldPainter;
  wave(settings: SettingsOf): WorldPainter;
}

/** The lines of the register: the three mutations of the look sample that lay a shape, in every form. */
export function mutationShapeLines(of: MutationPainters, settings: SettingsOf, facts: MutationFacts): { look: string; painter: WorldPainter }[] {
  return [
    { look: MUTATION_FIRE, painter: (item, sink): void => { if (item.shape === 'capsule') of.trail(settings)(item, sink); } },
    { look: MUTATION_FROST, painter: breathOf(of.gust(settings), facts) },
    { look: MUTATION_STEEL, painter: pulseOf(of.wave(settings), facts) },
  ];
}
