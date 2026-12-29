// THE RAISED SOLIDS OF LAND 1: a barrier of the field (src/sim/field/barriers.ts), which the scene lists as a
// solid of the look `barrier` (look.ts, RAISED). Land 1 raises two: CASTELLAN VANE'S PIKE ROW, a barrier with a
// spine, and THE BATTLEMENT GARGOYLE'S FALLEN BLOCK, a round one. The lead's rulings of Dec 5, 2026, 9:02 AM MT;
// the item's words agreed with the scene's builder (its mail of that day, stamped 9:14 AM MT).
//
// THE PIKE ROW (look.ts, PIKE_ROW; the pictures are the knights' painter's part, the laying is this file's):
//   - CLUMPS side by side on the row's spine, one row deep: the row's whole length (its spine and a radius past
//     each end) over the part's pitch rounded UP, spread evenly, each clump upright with its foot anchor on the
//     spine, the higher on the screen first. Past the row's ends nothing: the gap between two rows stays bare.
//   - THE RISE by the part's keys from the tick the row came (`since`; none: it stands whole); THE SINKING, the
//     same keys last to first, over the last ticks before its end (`until`) while it still blocks, or, after an
//     early end, from the tick it went (the scene's kept item, `brokenAt`, `state` shattered, or sunk where the
//     rules tell the end a sinking, R181). A row whose time ran out has sunk already: its kept item lays nothing.
//   - THE BAND, a flat piece under each clump, in the scene's slot under every body (the item of the form
//     `foot`): from the clump's first tick to its last, fading in over the part's first ticks and out over its
//     last. After an early end the scene keeps no foot (its T48): the band then lies with the sinking clumps.
//   - THE RIDER'S FOOTPRINT (game-plan/ENEMIES-lords.md, V3's Strike: "that segment stays non-solid to the
//     rider until they leave its footprint once"): while the item says `passing`, a clump whose foot touches
//     the item's `hole` (a square about the knight's drawn place) is not laid, nor its band; once he has left
//     (`stateSince`, the hole kept as it last stood) those clumps rise by the keys from that tick.
//   - Where the pack holds none of the part's frames: a plain flat row by shapes (look.ts), so that a solid
//     that stops a body is never unseen.
// THE FALLEN BLOCK (look.ts, FALLEN_BLOCK; the walls' part): one picture, its ground pivot on the place the rules
// hold: whole, and cracked from the tick a lane first ended at it (`lanedAt`, the contract's word; without it the
// block stays whole). ITS CONTACT SHADOW, the plan's, as wide as every solid's (look.ts, SOLID_SHADOW), is NOT the
// standing item's: a standing block is listed among the bodies, over every danger mark, and a shadow laid there
// dims a mark that crosses it. It is the FOOT's (the scene's item of the form `foot`, listed for every live barrier
// after the ground and before the marks), flat with the ground under every mark and every body (the lead's ruling
// of Dec 7, 2026, 3:00 PM MT, (5): "the grounds painter lays those shadows flat with the ground and the solids
// painters lay none"; his word of 3:02 PM MT: the block alone, by its foot, with no new word of the scene). Gone (the scene's kept item, flat under every mark and body): a heap with its middle on the
// place, by the share of the show that is spent, no shadow. WHILE IT FALLS (the item of the form and state
// `falling`, laid by a painter of its own over every body): the whole block coming down over its place by the
// share of the fall the scene hands, whole from its first tick; never a block that stands. ITS SHADOW is not
// that item's: it lies on the ground under every body (the scene's item of the form `foot` and the state
// `falling`, listed from the tell's first tick to the landing; the lead's ruling of Dec 5, 2026, 4:11 PM MT) and
// grows to the lying block's own by the share of that whole stretch the scene hands.
// It reads the item and the moment of the rules (the sink's `now`) and changes nothing; it keeps nothing
// between two pictures.
import type { WorldItem, WorldPainter, WorldSink } from '../../contracts/world';
import { ANY, frameInfo, lookFor, paint, register, unregister } from '../index';
import { paintBramble } from '../hart-hinge';
import { FLAG } from '../sheets/words';
import { sinkholeEdge } from '../bellside';
import { owlDrop } from '../owl-drop';
import { dropLA3 } from './drop-la3';
import { dropLA4 } from './drop-la4';
import { dropLA5 } from './drop-la5';
import { dropLA6 } from './drop-la6';
import { dropLA7 } from './drop-la7';
import { dropLA8 } from './drop-la8';
import { drumArt } from '../loose-drum';
import { sunMirror } from './sun-mirror';
import { sandRidge } from './sand-ridge';
import { PACK } from './layout';
import { FALLEN_BLOCK, PIKE_ROW, RAISED, SOLID_SHADOW, WALL_LOOK } from './look';
import { plainWall } from './solids';
import { shadowOf } from './things';

const WHITE = 0xffffff;

/** The ticks of the sinking: the rise's keys, each for the part's ticks a key (the scene reads it for its kept item). */
export const PIKE_SINK_TICKS: number = PIKE_ROW.rise.length * PIKE_ROW.keyTicks;

const named = (part: string, frame: string): string => `${part}/${frame}`;
const clamp01 = (v: number): number => (v <= 0 ? 0 : v >= 1 ? 1 : v);

/** One clump of a row: its foot on the spine, its number from the row's first end, and the tick it came (none: it stood from the first). */
interface Clump { readonly x: number; readonly y: number; readonly n: number; readonly born: number | undefined }

/**
 * The clumps of a row as they stand at this picture, the higher on the screen first. A clump whose foot (its
 * stretch of the spine, half a step either way, the row's radius across) touches the rider's square is left out
 * while he passes; once he has left, it is born at the tick he left.
 */
function clumpsOf(item: WorldItem): Clump[] {
  const half = Math.hypot(item.x2, item.y2);
  const ux = item.x2 / half, uy = item.y2 / half;
  const len = 2 * (half + item.size);
  const count = Math.max(1, Math.ceil(len / PIKE_ROW.pitchL - 1e-9));
  // V3's overlapping crossbars are wider than their pitch. Leave room for
  // the widest key at both ends so no part of the row enters the open aisle.
  let inset = len / count / 2;
  if (item.what === 'pikes' && count > 1) {
    for (const key of [...PIKE_ROW.rise, PIKE_ROW.stand, ...PIKE_ROW.band]) {
      const f = frameInfo(named(PIKE_ROW.part, key));
      if (f) inset = Math.max(inset, f.wL * Math.max(f.ax, 1 - f.ax));
    }
  }
  const step = count > 1 ? (len - 2 * inset) / (count - 1) : len;
  // Vane's overlapping keys need the same clearance at the moving
  // rider opening as at the fixed aisle, including the band underfoot.
  const halfFoot = item.what === 'pikes' ? inset : step / 2;
  const hole = item.hole;
  const out: Clump[] = [];
  for (let n = 0; n < count; n++) {
    const along = -len / 2 + inset + n * step;
    const x = item.x + ux * along, y = item.y + uy * along;
    let born = item.since;
    if (hole !== undefined) {
      // The square's own frame: `size2` along its `angle`, `size` across (the contract's hole).
      const c = Math.cos(hole.angle), s = Math.sin(hole.angle);
      const dx = x - (hole.x + hole.x2) / 2, dy = y - (hole.y + hole.y2) / 2;
      const reachAlong = Math.abs(ux * c + uy * s) * halfFoot + Math.abs(-ux * s + uy * c) * item.size;
      const reachAcross = Math.abs(-ux * s + uy * c) * halfFoot + Math.abs(ux * c + uy * s) * item.size;
      const inside = Math.abs(dx * c + dy * s) <= hole.size2 + reachAlong && Math.abs(-dx * s + dy * c) <= hole.size + reachAcross;
      if (inside) {
        if (item.state === RAISED.passing || item.state === RAISED.sunk) continue;
        if (item.stateSince !== undefined) born = item.stateSince;
      }
    }
    out.push({ x, y, n, born });
  }
  return out.sort((a, b) => a.y - b.y || a.x - b.x);
}

/** The ticks left of a row at `now`: to its end while it stands; of the sinking after an early end; none where neither is said. */
function leftOf(item: WorldItem, now: number): number | undefined {
  if (item.brokenAt !== undefined) {
    if (item.state !== RAISED.shattered && item.state !== RAISED.sunk) return 0;
    // A sunk V3 still reports its end after its last low key. Never start
    // a second descent on the first walkable tick.
    return Math.min(item.until ?? Infinity, item.brokenAt + PIKE_SINK_TICKS) - now;
  }
  return item.until === undefined ? undefined : item.until - now;
}

/** The key a clump shows: 0 and up the rise's keys, their count the clump that stands; -1 none (before it came, at and after its end). */
function keyOf(c: Clump, now: number, left: number | undefined): number {
  let key: number = PIKE_ROW.rise.length;
  if (c.born !== undefined) {
    if (now < c.born) return -1;
    key = Math.min(key, Math.floor((now - c.born) / PIKE_ROW.keyTicks));
  }
  if (left !== undefined) {
    if (left <= 0) return -1;
    key = Math.min(key, Math.ceil(left / PIKE_ROW.keyTicks) - 1);
  }
  return key;
}

/** How much of a clump's band is there: in over the first ticks from its coming, out over the last before its end. */
function bandOf(c: Clump, now: number, left: number | undefined): number {
  let share = 1;
  if (c.born !== undefined) share = Math.min(share, clamp01((now - c.born) / PIKE_ROW.bandTicks));
  if (left !== undefined) share = Math.min(share, clamp01(left / PIKE_ROW.bandTicks));
  if (c.born !== undefined && now < c.born) return 0;
  return share;
}

function bands(sink: WorldSink, clumps: readonly Clump[], now: number, left: number | undefined): void {
  for (const c of clumps) {
    const alpha = bandOf(c, now, left);
    if (alpha <= 0) continue;
    const frame = named(PIKE_ROW.part, PIKE_ROW.band[c.n % PIKE_ROW.band.length]!);
    const f = frameInfo(frame);
    if (f) sink.picture(frame, c.x, c.y, f.wL, f.hL, 0, WHITE, alpha, f.ax, f.ay);
  }
}

function pikes(sink: WorldSink, clumps: readonly Clump[], now: number, left: number | undefined): void {
  for (const c of clumps) {
    const key = keyOf(c, now, left);
    if (key < 0) continue;
    const frame = named(PIKE_ROW.part, PIKE_ROW.rise[key] ?? PIKE_ROW.stand);
    const f = frameInfo(frame);
    if (f) sink.picture(frame, c.x, c.y, f.wL, f.hL, 0, WHITE, 1, f.ax, f.ay);
  }
}

/** A row: does the pack hold the part's pictures? (The clump that stands tells it: the part is packed whole or not at all.) */
const pikesHeld = (): boolean => frameInfo(named(PIKE_ROW.part, PIKE_ROW.stand)) !== null;

function row(item: WorldItem, sink: WorldSink): void {
  const now = sink.now ?? 0;
  const gone = item.brokenAt !== undefined;
  if (!pikesHeld()) {
    // The plain row: while it blocks, a flat over the solid; gone, nothing is left of it.
    if (!gone) plainWall(item, sink);
    return;
  }
  const left = leftOf(item, now);
  if (left !== undefined && left <= 0) return;
  const clumps = clumpsOf(item);
  // After an early end the scene keeps no foot: the band lies here, under every clump of the row.
  if (gone) bands(sink, clumps, now, left);
  pikes(sink, clumps, now, left);
}

// Stone on Stone: trace the cleft of walls-la1/block_cracked in frame
// coordinates. The solid stays still; the light ends with the intact face.
const STONE_CLEFT = [[.64, .30], [.58, .41], [.61, .49], [.55, .60], [.59, .64], [.55, .75], [.58, .90]] as const;

function blockOf(item: WorldItem, sink: WorldSink): void {
  const now = sink.now ?? 0;
  if (item.brokenAt !== undefined) {
    // Gone: a heap by the share of the show that is spent, fading at its end.
    if (item.t >= 1) return;
    const steps = item.state === RAISED.shattered ? FALLEN_BLOCK.shattered : FALLEN_BLOCK.spent;
    const at = steps.find((s) => item.t < s.until) ?? steps[steps.length - 1]!;
    const frame = named(FALLEN_BLOCK.part, FALLEN_BLOCK.heaps[at.heap]!);
    const f = frameInfo(frame);
    if (!f) return;
    const alpha = item.t <= FALLEN_BLOCK.fadeFrom ? 1 : (1 - item.t) / (1 - FALLEN_BLOCK.fadeFrom);
    sink.picture(frame, item.x, item.y, f.wL, f.hL, 0, WHITE, alpha, f.ax, f.ay);
    return;
  }
  const frame = lyingFrame(item, now);
  const f = frameInfo(frame);
  if (!f) {
    // No picture of it in the pack: a plain round over the solid, in the plain wall's colours.
    const p = WALL_LOOK.plain;
    sink.add('disc', item.x, item.y, item.size, item.size, 0, p.edge, 1);
    sink.add('disc', item.x, item.y, item.size * (1 - p.edgeShare), item.size * (1 - p.edgeShare), 0, p.colour, 1);
    return;
  }
  // No shadow here: it is the foot's, under every mark (paintRaisedFoot).
  sink.picture(frame, item.x, item.y, f.wL, f.hL, 0, WHITE, 1, f.ax, f.ay);
  if (item.dropLand === 'LA1' && item.lanedAt !== undefined && now >= item.lanedAt) {
    for (let i = 1; i < STONE_CLEFT.length; i++) {
      const [x, y] = STONE_CLEFT[i - 1]!, [u, v] = STONE_CLEFT[i]!;
      const dx = (u - x) * f.wL, dy = (v - y) * f.hL;
      sink.add('box', item.x + ((x + u) / 2 - f.ax) * f.wL, item.y + ((y + v) / 2 - f.ay) * f.hL,
        Math.hypot(dx, dy) + .018, .047, Math.atan2(dy, dx), 0xffedac, 1);
    }
  }
}

/** The picture of a block that lies: whole, and cracked from the tick a lane first ended at it, where the scene hands it (the contract's word `lanedAt`, src/contracts/world.ts). */
function lyingFrame(item: WorldItem, now: number): string {
  const laned = item.lanedAt;
  return named(FALLEN_BLOCK.part, laned !== undefined && now >= laned ? FALLEN_BLOCK.cracked : FALLEN_BLOCK.whole);
}

/** A raised solid that has a spine is a row; one with none is round (the scene's words: `x2`, `y2` its half spine, 0 and 0 round). */
const long = (item: WorldItem): boolean => item.x2 !== 0 || item.y2 !== 0;

/** A block that still falls, by either word the scene hands (look.ts, RAISED.falling): never laid as one that stands. */
const falls = (item: WorldItem): boolean => item.form === RAISED.falling || item.state === RAISED.falling;

const drops: Record<string, typeof dropLA3 | undefined> = {
  LA3: dropLA3, LA4: dropLA4, LA5: dropLA5, LA6: dropLA6, LA7: dropLA7, LA8: dropLA8,
};

/** With no active floor pack the arena inlay still supplies the Seraph's head. */
export function paintsHeadDrop(land: string): boolean {
  return land === 'LA8' && lookFor('solid', RAISED.look, '') === paintRaised;
}

function regionalDrop(item: WorldItem, sink: WorldSink): boolean {
  const draw = item.dropLand && drops[item.dropLand];
  if (!draw) return false;
  const gone = item.brokenAt !== undefined;
  const phase = gone ? (item.state === RAISED.shattered ? 'shattered' : 'spent')
    : falls(item) ? 'fall' : 'rest';
  const t = phase === 'rest' ? .5 : clamp01(item.t);
  if (gone && t >= 1) return true;
  // The Queen, Roc and Wyrm release at claw height, not above their wings.
  const lift = item.dropLand === 'LA6' ? .72 :
    item.dropLand === 'LA3' || item.dropLand === 'LA4' ? 1 : FALLEN_BLOCK.fall.fromL;
  const up = phase === 'fall' ? lift * (1 - t*t) : 0;
  const alpha = gone && t > FALLEN_BLOCK.fadeFrom ? (1 - t) / (1 - FALLEN_BLOCK.fadeFrom)
    : item.state === RAISED.passing ? .35 : 1;
  const cracked = item.lanedAt !== undefined && (sink.now ?? 0) >= item.lanedAt;
  draw(sink, item.x, item.y - up, item.size, phase, t, alpha, cracked);
  return true;
}

/**
 * THE FALLING BLOCK (look.ts, FALLEN_BLOCK.fall): the whole block straight over the place it will lie, by the
 * share of the fall the scene hands (`t`, held to 0 and 1) and by nothing else, whole from the first tick. Its
 * shadow is the foot's (paintRaisedFoot). A long one lays nothing: land 1 has none, and a row of pikes never
 * falls (another land's long block is owed with that land's wall).
 */
export const paintRaisedFalling: WorldPainter = (item: WorldItem, sink: WorldSink): void => {
  if (item.dropLand === 'LA2' && owlDrop(item, sink)) return;
  if (long(item) || regionalDrop(item, sink)) return;
  const fall = FALLEN_BLOCK.fall;
  const t = Math.min(1, Math.max(0, item.t));
  const up = fall.fromL * (1 - t * t);
  const frame = named(FALLEN_BLOCK.part, FALLEN_BLOCK.whole);
  const f = frameInfo(frame);
  if (!f) {
    // No picture of it in the pack: the plain round of a block that lies, over its place.
    const p = WALL_LOOK.plain;
    sink.add('disc', item.x, item.y - up, item.size, item.size, 0, p.edge, 1);
    sink.add('disc', item.x, item.y - up, item.size * (1 - p.edgeShare), item.size * (1 - p.edgeShare), 0, p.colour, 1);
    return;
  }
  sink.picture(frame, item.x, item.y - up, f.wL, f.hL, 0, WHITE, 1, f.ax, f.ay);
};

// Only the two rooted endpoints block movement, never the vine between them.
const thornStake: WorldPainter = (item, sink) => {
  if (item.brokenAt !== undefined || (item.until !== undefined && sink.now !== undefined && sink.now >= item.until)) return;
  const thorn = 'fx-thorn/thorn';
  const fern = 'floor-la2/growth_7';
  const width = 2 * item.size;
  const alpha = item.state === RAISED.passing ? 0.35 : 1;
  shadowOf(sink, item.x, item.y, width, SOLID_SHADOW.wide, 0, alpha);
  // Keep the sprout's round footprint when the darts miss. The upright
  // thorn and raised fern alone leave the near edge of the solid bare.
  sink.add('disc', item.x, item.y, item.size, item.size, 0, 0x23251e, alpha);
  sink.add('disc', item.x, item.y, item.size * .8, item.size * .8, 0, 0xc6ad79, alpha);
  if (frameInfo(thorn)) {
    sink.picture(thorn, item.x, item.y, width * 2.6, width, -Math.PI / 2, WHITE, alpha, 0.16, 0.5);
  }
  sink.picture(fern, item.x, item.y, width, width, 0, WHITE, alpha, 0.5, 0.8);
};

// Bellside Sinkhole is a harmless obstruction. Keep the spiral still and dark,
// unlike the bright moving Mire effect, and keep the passable lip clear.
export const sinkhole: WorldPainter = (item, sink) => {
  if (item.brokenAt !== undefined) return;
  const fen = 'fx-mire/fen';
  const r = item.size;
  const alpha = item.state === RAISED.passing ? 0.45 : 1;
  if (frameInfo(fen)) {
    sink.picture(fen, item.x, item.y, 2 * r, 2 * r, 0, 0x756483, alpha, 0.5, 0.5);
  } else {
    sink.add('disc', item.x, item.y, r, r, 0, 0x202820, alpha);
    // The weapon sheet can lag behind the floor. Turn the Mire's ripples
    // inward around a dark throat, keeping every corner inside the lip.
    const pool = 'floor-la3/pool_0';
    if (frameInfo(pool)) for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      const d = (.49 - .045*i) * r;
      sink.picture(pool, item.x + d*Math.cos(a), item.y + d*Math.sin(a),
        .97*r, .4*r, a + 1.15, 0xb9d6ca, alpha, .5, .5);
    }
  }
  const rush = 'floor-la3/rush_3';
  if (frameInfo(rush)) sink.picture(rush, item.x - 0.45 * r, item.y + 0.63 * r,
    0.65 * r, 0.4 * r, 0, WHITE, alpha, 0.5, 0.5);
  sinkholeEdge(item, sink, alpha);
};

// Ice-Spike Box-In: a steady cyan core, not a pulse. Leave the rider visible until clear.
export const iceCluster: WorldPainter = (item, sink) => {
  if (item.brokenAt !== undefined) return;
  const ice = 'body-ice/cluster-' + (1 + Math.abs(item.id) % 3);
  const frame = frameInfo(ice);
  const width = 2 * item.size;
  // Bo1 can land all three shells on one spot. Composite each matching
  // layer to the same transparency as a single passable cluster.
  const alpha = item.state !== RAISED.passing ? 1 : 1 - .65 ** (1 / (item.passingClusters ?? 1));
  const base = 'props-la5/small';
  if (!frame) {
    // Without the common ice sheet, keep the snowy foot low until the
    // rider clears it. Only a blocking cluster gets a closed edge.
    const { x, y, size: r } = item;
    const tint = item.value === 1 ? 0x45ffff : WHITE;
    const shard = 'arena-la5/rim_0';
    if (frameInfo(base)) sink.picture(base, x, y + .28*r, 1.6*r, .88*r, 0, tint, alpha, .5, .5);
    else sink.add('disc', x, y, .86*r, .86*r, 0, item.value === 1 ? tint : 0x89bdd9, alpha);
    if (item.state !== RAISED.passing) {
      if (frameInfo(shard)) sink.picture(shard, x, y + .48*r, .96*r, 1.28*r, 0, tint, 1, .5, 1);
      sink.add('annulus', x, y, r, r, 0, 0x102033, 1, .84);
    }
    return;
  }
  // Tall tips used to cover the rideable gap above a fresh cluster.
  // Seat the rock at the near edge and keep the tips inside the far edge.
  const foot = item.y + item.size;
  const height = Math.min(width * frame.h / frame.w, width * 0.9);
  // The rock overlaps the spikes. Seat it only when the column blocks:
  // two translucent layers otherwise darken the rider's exit.
  if (item.state !== RAISED.passing && frameInfo(base))
    sink.picture(base, item.x, foot, width, width * 0.55, 0, WHITE, alpha, 0.5, 1);
  sink.picture(ice, item.x, foot - width * 0.1, width, height, 0,
    item.value === 1 ? 0x45ffff : WHITE, alpha, 0.5, 1);
};

// The Wyrm's slab stays cracked after the cardinal bolts have fired.
const hotSlab: WorldPainter = (item, sink) => {
  if (regionalDrop(item, sink)) return;
  if (item.brokenAt !== undefined) return;
  const rock = 'props-la6/medium';
  if (!frameInfo(rock)) return plainWall(item, sink);
  const width = 2 * item.size;
  const alpha = item.state === RAISED.passing ? 0.35 : 1;
  shadowOf(sink, item.x, item.y, width, SOLID_SHADOW.wide, 0, alpha);
  sink.picture(rock, item.x, item.y, width, width * 0.93, 0, WHITE, alpha, 0.5, 0.68);
  const seam = 'floor-la6/fissure';
  if (frameInfo(seam)) sink.picture(seam, item.x, item.y, width * 0.8, width * 0.47, 0, WHITE, alpha, 0.5, 0.5);
};

// The Boggart plants his stone upright; the Titan's loose drum lies along the capsule, not its roll axis.
const breakerSolid: WorldPainter = (item, sink) => {
  if (item.brokenAt !== undefined) return;
  const drum = item.what === 'drum';
  const key = drum ? drumArt() : 'props-la7/pillar';
  const frame = frameInfo(key);
  if (!frame) return plainWall(item, sink);
  const across = 2 * item.size;
  const width = drum ? across + 2 * Math.hypot(item.x2, item.y2) : across;
  const height = drum ? across : width * frame.h / frame.w;
  const angle = drum ? Math.atan2(item.y2, item.x2) : 0;
  const alpha = item.state === RAISED.passing ? 0.35 : 1;
  shadowOf(sink, item.x, item.y, width, SOLID_SHADOW.wide, angle, alpha);
  sink.picture(key, item.x, item.y, width, height, angle, WHITE, alpha, frame.ax, drum ? 0.5 : frame.ay);
  if (drum) return;
  // Pick out the two incisions of the planted 108×161 pillar, not the
  // ordinary Glade scenery. No light on the ground or across the lee.
  const pulse = item.flags & FLAG.reduceMotion ? 0 : Math.cos(((sink.now ?? 0) - (item.since ?? 0)) * .095);
  for (const [u, v, sign] of [[65, 60, 1], [58, 115, -1]] as const) {
    const x = item.x + (u / 108 - frame.ax) * width;
    const y = item.y + (v / 161 - frame.ay) * height;
    const shine = (.68 + sign * .32 * pulse) * alpha;
    sink.add('disc', x, y, width * .078, width * .024, -.38, 0xffefb3, shine);
    sink.add('disc', x, y, width * .023, width * .065, -.38, WHITE, shine);
  }
};

/** A raised solid where it stands among the bodies, and where it lies once it is gone. The foot's item is not its own. */
export const paintRaised: WorldPainter = (item: WorldItem, sink: WorldSink): void => {
  if (item.dropLand === 'LA2' && owlDrop(item, sink)) return;
  if (item.form === RAISED.foot || falls(item)) return;
  if (regionalDrop(item, sink)) return;
  if (item.brokenAt !== undefined && item.what && item.what !== 'block' && item.what !== 'pikes') return;
  if (long(item)) row(item, sink); else blockOf(item, sink);
};

/**
 * A raised solid's foot, under every body: a row's band; and THE FALLING BLOCK'S SHADOW (the item of the form
 * `foot` and the state `falling`, round): the lying block's own contact shadow at its place, in width and in
 * darkness from the look's share at the tell's first tick evenly to the whole at the landing, by the share of
 * that stretch the scene hands (`t`, held to 0 and 1) and by nothing else, so that nothing jumps at the tick
 * the block lands. And THE LYING BLOCK'S SHADOW (the round foot of a live barrier that does not fall): the same
 * contact shadow, whole, for as long as the block lies, where the pack holds the block's picture (with none the
 * plain round is laid with no shadow, as it was). A block that is gone has no foot (its heaps are its kept item).
 */
export const paintRaisedFoot: WorldPainter = (item: WorldItem, sink: WorldSink): void => {
  if (item.dropLand === 'LA2' && owlDrop(item, sink)) return;
  if (item.brokenAt !== undefined || (item.what && item.what !== 'block' && item.what !== 'pikes')) return;
  if (!long(item)) {
    if (item.form !== RAISED.foot) return;
    if (item.state !== RAISED.falling) {
      if (item.dropLand && drops[item.dropLand]) {
        if (item.dropLand !== 'LA7') shadowOf(sink, item.x, item.y, 2 * item.size, SOLID_SHADOW.wide, 0, item.state === RAISED.passing ? .35 : 1);
      } else if (frameInfo(lyingFrame(item, sink.now ?? 0))) shadowOf(sink, item.x, item.y, item.size + item.size, SOLID_SHADOW.wide);
      return;
    }
    const from = FALLEN_BLOCK.fall.shadowFrom;
    const grown = from + (1 - from) * Math.min(1, Math.max(0, item.t));
    shadowOf(sink, item.x, item.y, (item.size + item.size) * grown, SOLID_SHADOW.wide, 0, grown);
    return;
  }
  if (falls(item) || !pikesHeld()) return;
  const now = sink.now ?? 0;
  const left = leftOf(item, now);
  if (left !== undefined && left <= 0) return;
  bands(sink, clumpsOf(item), now, left);
};

/** Only the current land is loaded. Its specific barrier forms beat the block fallback. */
export function paintRaisedSolids(): void {
  paint('la2', 'solid', RAISED.look, 'stake', thornStake);
  paint('la2', 'solid', RAISED.look, 'bramble', paintBramble);
  paint('la3', 'solid', RAISED.look, 'disk', sinkhole);
  paint('la4', 'solid', RAISED.look, 'ridge', sandRidge);
  paint('la4', 'solid', RAISED.look, 'mirror', sunMirror);
  paint('la5', 'solid', RAISED.look, 'cluster', iceCluster);
  paint('la6', 'solid', RAISED.look, 'hot-slab', hotSlab);
  paint('la7', 'solid', RAISED.look, 'stone', breakerSolid);
  paint('la8', 'solid', RAISED.look, 'drum', breakerSolid);
  for (const pack of [PACK, 'la2', 'la3', 'la4', 'la5', 'la6', 'la7', 'la8']) {
    paint(pack, 'solid', RAISED.look, ANY, paintRaised);
    paint(pack, 'solid', RAISED.look, RAISED.foot, paintRaisedFoot);
    paint(pack, 'solid', RAISED.look, RAISED.falling, paintRaisedFalling);
  }
}

/** Name them outright, with no pack (a test, a dev page). */
export function registerRaised(): void {
  register('solid', RAISED.look, ANY, paintRaised);
  register('solid', RAISED.look, RAISED.foot, paintRaisedFoot);
  register('solid', RAISED.look, RAISED.falling, paintRaisedFalling);
}

/** Take them back (a test, a dev page). */
export function unregisterRaised(): void {
  unregister('solid', RAISED.look, ANY);
  unregister('solid', RAISED.look, RAISED.foot);
  unregister('solid', RAISED.look, RAISED.falling);
}
