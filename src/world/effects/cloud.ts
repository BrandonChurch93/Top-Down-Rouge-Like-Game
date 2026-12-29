// THE DEATHSHEAD'S DUST CLOUD (the keeper's row O3531, kin the scene's O338; the plan, game-plan/boss-cards/LA7-gloaming-glade.md l.132: "afterwards a soft
// grey dust cloud hangs where the ring was, drawn as drifting haze with a ragged edge, no ring line, not striped and not the danger colour (signature)"; l.137:
// "a soft grey dust cloud hangs where the ring was for `deathshead.cloud_life_s` = 3.0 s: drifting haze with a ragged edge, no ring line."; "The cloud never
// hurts and is never the danger colour."; l.138: "Then it fans the cloud away with its wings"; l.140: "the cloud never moves, never slows the knight, and never
// hides a mark; any mark inside it is drawn on top of the haze."; l.141: "4, it beats its wings hard and the cloud blows apart"; its size row,
// game-plan/BALANCE-feel.md l.376: "3.20 D ground coverage; fade outside softly, all marks on top"). No picture of it stands among the approved.
// THE LEAD'S RULINGS (sm113, Dec 12, 2026, 11:50 PM MT, on the sample mapper's SAMPLE-O3531.md):
//   R1: "many separate soft puffs drifting in place, the ground seen between them, as thick in the middle as near the rim, ragged at the rim, no layer of one
//     grey under them. ONE CONDITION, measured on the first painted take: on the upright phone ... a player sees at a glance whether the knight is inside; if
//     the puffs read too thin for that, they are laid closer, never run together into a wash."
//   R2: "over the floor and the feet of its props, UNDER every shadow, every mark, every body and the knight" (the scene's order of listing, not this file's).
//   R3: "at the end of its life it thins to nothing where it hangs, the puffs parting, no edge that shrinks inward or travels".
//   R4: "under Reduce Motion still puffs, a soft coming and going, the fan a soft going; the same picture under every setting of Flashing".
//   C5 of the sample, taken: the fan throws the dust AWAY from the Moth, as puffs that fly and thin, in the beats of its sound, done when the sound is done.
// WHAT THE HOUSE RULES FORBID IT (game-plan/LEAD-RULINGS.md l.377, l.415, l.219): no closed outline, no stripe, no glow, no flat fill, no central wash, never a
// line or band that travels, never the danger colour, no seconds its card does not give. So: THINGS (puffs), each soft by its own piece, the floor between them.
// WHAT THE SCENE HANDS (the scene builder's row O338, his heads 278f270d4597eb89312a2a45e76637a8cc64f499 and 0092f6c52d64a1f7f04996285b489dec5e03f877, src/scenes/level/kinds.ts at RING_DUST_CLOUD; not on
// this tree's main: until it is, no item carries the look and the line answers nothing): for each cloud the rules keep one ring of the look `dustCloud`:
//   WHILE IT HANGS: `state` 'hangs'; `id` its own; `x`, `y` its middle and `size` its radius, never moved; `stateSince` the tick it burst; `t` the share gone
//     of `deathshead.cloud_life_s`, 1 at the most; `until` the tick it drifts away at. A cloud whose time ran is dropped; no item tells that end.
//   WHILE THE MOTH IS LOST AT IT (src/sim/boss/skylord-la7.ts l.101): the same item with NO `until`; `t` stands at 1 once its time has run.
//   FANNED AWAY: `state` 'fanned', the same `id`, `x`, `y`, `size`; `stateSince` the tick of the fan; `angle` the way from the Moth's middle to the cloud's
//     middle with `size2` 1 (0 and `angle` 0 where no way is told); `t` the share gone of the fan's own cue (B317), so the picture and the sound end together.
//   `flags`: the bit of Reduce Motion as on every ring. Listed over the floor, under every danger mark, shadow, missile, body and the knight (R2).
//   ASKED OF HIM AND HANDED (his head 0092f6c52d64a1f7f04996285b489dec5e03f877, his word of Dec 13, 2026, 1:47 AM MT): on the item that says no `until`,
//     `value` is the tick the scene was first told of the search at that cloud ("the rules keep no tick of the search, so the tick is the scene's own first
//     sight of it; a scene opened in the middle of a search says that later tick"); 0 on every other cloud and where no search runs.
// WHAT IS SEEN IS WHAT THE RULES COUNT. PICK (the card gives the cloud its 3.0 s, l.137, and names no fade; game-plan/LEAD-RULINGS.md l.219: "neutral cues never
// paint a central wash or get seconds that their card does not give"): the thinning of R3 lies INSIDE the life, in the last share of `t`, never after it, so
// that no dust is seen where the rules count no cloud; the fan's time is the card's own (l.141). Undone by `outFrom` 1 and a tail handed by the scene.
// PICK (src/sim/boss/skylord-la7.ts l.101 holds the cloud the Moth is lost at past its life; no line says how a cloud that was already thinning looks then):
// it stands whole while the Moth is lost at it, since the knight hidden in it must be seen to be in it; it comes back as softly as it came where the item
// tells the tick the search began at (`value`), and at once where it tells none. Undone by taking `back` out of dustCloudPuffs.
// THE CLOUD'S OWN PUFFS (Dec 13, 2026; the lead's pr269, 2:42 AM MT: "YES, ONE take for a grey puff of the clouds own"): where the pack holds the six pieces
// of the take (DUST_CLOUD_PUFFS) the cloud is made of them, each laid as its picture alone; where it does not (a pack made before the take), of the two kept
// pieces of dust as written next, so that nothing is laid by a name the pack does not hold.
// THE FIRST TAKE, NO NEW FRAME: the two pieces are the steel part's kept dust (`fx-steel/dust-1`, `fx-steel/dust-2`: the pack every land shares), as the Ogre's
// shuffle dust (ogre.ts). The pack holds each piece at ONE size; a cloud this wide is many pieces, each laid larger than its own (DUST_CLOUD.large, marked there). THE GREY. PICK (the
// card's "soft grey", l.132, with no value of it in the plan; the kept pieces are a warm tan): each piece's own SHAPE in a soft grey (WorldSink.shapeOf) with
// the piece itself thin over it for its grain; a sink that makes no shape is laid the piece alone, greyed. Undone by `grey`, `tint` and their strengths.
// It is paint, laid by no adding: the same under every word of Flashing (game-plan/GAME-PLAN-settings.md l.36 names pulses of light and bright flashes).
// No number of the game is typed here: the place, the radius, the shares of the life and of the cue are the item's, the life in ticks is handed by whoever
// names the painter (the data's `deathshead.cloud_life_s`). What stands in DUST_CLOUD is the LOOK alone, marked there. Nothing here reads a clock or a random
// number, and nothing reads the state: what moves, moves by the sink's `now` (ticks of the rules); two clouds differ by their own ids alone.
import type { WorldItem, WorldPainter, WorldSink } from '../../contracts/world';
import { PART } from './steel';
import type { FrameBook } from './steel';
import { REDUCE_MOTION } from './rings';

export const DUST_CLOUD_LOOK = 'dustCloud';
/** The two kept pieces of dust: laid where the pack does not hold the cloud's own puffs, all of them. */
export const DUST_CLOUD_FRAMES: readonly string[] = [`${PART}/dust-1`, `${PART}/dust-2`];
/**
 * THE CLOUD'S OWN PUFFS (the lead's pr269 of Dec 13, 2026, 2:42 AM MT: "YES, ONE take for a grey puff of the clouds own"; the take:
 * assets-src/fx-steel/original/t1_puff.png, six pieces cut by assets-src/fx-steel/cut.py, counted in that part's RECIPE.md). In the order of the sheet: the
 * first `DUST_CLOUD.ownWhole` of them are whole puffs, the rest are tattered ones. Each is grey by its own paint, with a lit side.
 */
export const DUST_CLOUD_PUFFS: readonly string[] = [`${PART}/puff-1`, `${PART}/puff-2`, `${PART}/puff-3`, `${PART}/puff-4`, `${PART}/puff-5`, `${PART}/puff-6`];
/** The words of an item's `state` (src/scenes/level/kinds.ts, DUST_CLOUD_HANGS and DUST_CLOUD_FANNED): any word but the fan's, or none, is a cloud that hangs. */
export const DUST_CLOUD_HANGS = 'hangs';
export const DUST_CLOUD_FANNED = 'fanned';

const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);
const mix = (a: number, b: number, t: number): number => a + (b - a) * t;
/** Soft at both ends. */
const ease = (t: number): number => { const v = clamp01(t); return v * v * (3 - 2 * v); };
/** Out fast, then slower: a thing thrown. */
const thrown = (t: number): number => 1 - (1 - t) * (1 - t);
const TURN = Math.PI * 2;
/** The turn between one puff and the next that lays any count of them evenly over a disc, as thick in the middle as near the rim. */
const GOLDEN = Math.PI * (3 - Math.sqrt(5));
/** A share in [0, 1) of a cloud's id, a puff's place in it and a word of what is asked: the same for the same three, on every machine. No random number. */
export function shareOf(id: number, k: number, what: number): number {
  let h = Math.imul(id | 0, 0x9e3779b1) ^ Math.imul(k + 1, 0x85ebca6b) ^ Math.imul(what + 1, 0xc2b2ae35);
  h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; h = Math.imul(h, 0x297a2d39); h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
}

/**
 * THE LOOK. PICK (the plan names no measure of a puff, of its drift, of its coming or of its going: game-plan/boss-cards/LA7-gloaming-glade.md l.132, l.137;
 * the lead's sm113 R1 to R4 give them in words): the shares below, each of the radius, of a piece, of the life, of a turn or of a strength, none a number of
 * the game. Undone by a new value here; tests/world/effects/dust-cloud.test.ts reads each by its name.
 */
export const DUST_CLOUD = {
  /** HOW CLOSE THE PUFFS LIE (R1's one condition turns on it): the boxes of the pieces laid, added up, over the disc's own area. More: closer. */
  cover: 2.5,
  /** No puff's middle nearer the rim than this share of a piece's breadth, so that the dust ends about where the ring ended. */
  rimIn: 0.2,
  /** RAGGED AT THE RIM: from this share of the radius out, a puff is pushed in or out by up to `ragged` of a piece's breadth and thinned down to `rimThin` of its strength. */
  rimFrom: 0.7, ragged: 0.25, rimThin: 0.7,
  /** Off its even place by up to this share of the way between two puffs, so that no spiral is read. */
  jitter: 0.35,
  /**
   * A puff between `small` and `large` of its piece's own size, turned by up to `turn` (radians) either way. PICK (the pack holds each piece at ONE size and the
   * plan names no size of a puff; the two pieces are soft by their own painting, no inked edge: assets-src/fx-steel/pieces/dust-1.png, dust-2.png): a puff is
   * laid LARGER than the pack holds its piece, a soft thing made softer. MEASURED on the first stills of Dec 13, 2026 with every puff at its piece's size or
   * under it: 0.40 of the ring's ground was dust on the computer and 0.20 of its rim, and the knight inside it was not seen to be inside (the lead's ONE
   * CONDITION of R1). Undone by `large` 1 and `small` under it.
   */
  small: 1.1, large: 1.7, turn: 0.6,
  /** DRIFTING IN PLACE: each puff sways by up to this share of its own breadth, a whole sway in `swayLife` of the cloud's life, each at its own pace within `swayPace` either way; a way across the ground is `flat` as tall as it is wide. */
  sway: 0.12, swayLife: 0.9, swayPace: 0.3, flat: 0.8,
  /** THE COMING: the puffs come in one after another over `inOver` of the life, each soft over `inLen` of it. */
  inOver: 0.06, inLen: 0.08,
  /** THE GOING BY ITS LIFE (R3): from `outFrom` of the life the puffs go one after another in no order of place, each over `outLen` of the life, parting by `part` of its breadth on a way of its own. */
  outFrom: 0.7, outLen: 0.14, part: 0.5,
  /** THE FAN. PICK (the card, l.138: "It drops to land at the cloud's edge nearest it"; l.141 names no order of the blowing): the Moth's side goes first. So many beats (game-plan/SOUND.md l.900: "Large moth wings beat hard three times"); a puff flies for `fly` of the cue, `throwR` radii away from the Moth (`throwLeast` of that at the least), up to `spread` (radians) off that way; `near` of its beat is told by how near the Moth it lies, the rest by its own share. */
  beats: 3, fly: 0.42, throwR: 1.1, throwLeast: 0.6, spread: 0.45, near: 0.6,
  /** THE GREY (the card's "soft grey"): the shape's colour and strength; the piece over it, greyed by `tint`, this strong. */
  grey: 0xbcbdbb, greyAlpha: 0.8, tint: 0xc9c9c6, pieceAlpha: 0.08,
  /** A sink that makes no shape: the piece alone, this strong. */
  aloneAlpha: 0.7,
  /**
   * THE CLOUD'S OWN PUFFS. PICK (the card's "soft grey", game-plan/boss-cards/LA7-gloaming-glade.md l.132, with no value of it and no measure of a puff in the
   * plan; the lead's sm113 R1: "ragged at the rim"): a puff of the cloud's own is laid as its picture alone, in its own grey (`ownTint` changes no colour), by no
   * shape under it, `ownAlpha` strong, between `ownSmall` and `ownLarge` of its piece's own size; the first `ownWhole` pieces (the whole puffs) lie anywhere,
   * the tattered ones only from `rimFrom` of the radius out, so that the rim is ragged by the pieces' own shape. Undone by taking the names out of
   * DUST_CLOUD_PUFFS: the two kept pieces of dust are laid again as before.
   */
  ownSmall: 1.1, ownLarge: 1.7, ownAlpha: 1, ownTint: 0xffffff, ownWhole: 4,
} as const;

/** One puff as it is laid: the piece, its place, its breadth (below 0: mirrored) and height in L, its turn, and its strength in 0..1 (0: not laid); `own`: a puff of the cloud's own, laid as its picture alone. */
export interface Puff { name: string; x: number; y: number; sx: number; h: number; rot: number; ax: number; ay: number; strength: number; own: boolean }

/**
 * The puffs of one cloud at one moment, in the order they are laid (the upper first; an order that never changes while the cloud hangs).
 * `now`: the picture's moment in ticks of the rules; `lifeTicks`: the cloud's life in ticks, for the pace of the sway and of a held cloud's coming back.
 */
export function dustCloudPuffs(item: WorldItem, book: FrameBook, lifeTicks: number, now: number): Puff[] {
  const D = DUST_CLOUD;
  const R = item.size;
  // the cloud's own puffs where the pack holds all of them; else the two kept pieces of dust, never the two mixed
  const puffs = DUST_CLOUD_PUFFS.map((name) => ({ name, f: book(name) }));
  const own = puffs.every((p) => p.f);
  const frames = own ? puffs : DUST_CLOUD_FRAMES.map((name) => ({ name, f: book(name) })).filter((p) => p.f);
  if (!(R > 0) || frames.length === 0) return [];
  const small = own ? D.ownSmall : D.small, large = own ? D.ownLarge : D.large;
  const still = (item.flags & REDUCE_MOTION) !== 0;
  const fanned = item.state === DUST_CLOUD_FANNED;
  // the Moth is lost at it: the scene says no `until` (kinds.ts, PICK (d))
  const held = !fanned && item.until === undefined;
  // the fan's way is told (the contract's word of `size2`: 1 where `angle` is told)
  const told = item.size2 !== 0;
  const t = clamp01(item.t);
  let boxW = 0, boxArea = 0;
  for (const p of frames) { boxW += p.f!.wL / frames.length; boxArea += (p.f!.wL * p.f!.hL) / frames.length; }
  // a puff of the middle size
  const mid = (small + large) / 2;
  boxW *= mid; boxArea *= mid * mid;
  const n = Math.max(1, Math.round((D.cover * Math.PI * R * R) / boxArea));
  const reach = Math.max(0, R - boxW * D.rimIn);
  const between = reach / Math.sqrt(n);
  const life = lifeTicks > 0 ? lifeTicks : 1;
  // a held cloud that was thinning comes back whole: as softly as it came where the search's first tick is told, at once where it is not
  const back = !held ? 0 : item.value > 0 ? ease((now - item.value) / (life * D.inLen)) : 1;
  const whole = shareOf(item.id, -1, 1) * TURN;
  const out: (Puff & { order: number })[] = [];
  for (let k = 0; k < n; k++) {
    const s = (w: number): number => shareOf(item.id, k, w);
    const rho = Math.sqrt((k + 0.5) / n), th = k * GOLDEN + whole; // the even place, the whole lay turned by the cloud's own share
    const rim = clamp01((rho - D.rimFrom) / (1 - D.rimFrom));
    // of the cloud's own puffs the tattered ones lie at the rim alone
    const among = own && !(rim > 0) ? Math.min(D.ownWhole, frames.length) : frames.length;
    const piece = frames[Math.floor(s(0) * among) % among]!, f = piece.f!;
    const size = mix(small, large, s(2));
    const w = f.wL * size, h = f.hL * size;
    const ja = s(3) * TURN, jr = s(4) * D.jitter * between;
    const push = (s(5) * 2 - 1) * D.ragged * boxW * rim;
    let bx = item.x + Math.cos(th) * (rho * reach + push) + Math.cos(ja) * jr;
    let by = item.y + Math.sin(th) * (rho * reach + push) + Math.sin(ja) * jr;
    // no puff's middle hangs outside the ring, its sway counted: one pushed or strayed past it is drawn in along its own ray
    const off = Math.hypot(bx - item.x, by - item.y), most = Math.max(0, R - w * D.sway * Math.hypot(1, D.flat));
    if (off > most) { bx = item.x + ((bx - item.x) * most) / off; by = item.y + ((by - item.y) * most) / off; }
    let x = bx, y = by, strength = mix(1, D.rimThin, rim);
    if (!still) {
      const pace = (TURN / (life * D.swayLife)) * (1 + (s(6) * 2 - 1) * D.swayPace);
      x += Math.sin(now * pace + s(7) * TURN) * w * D.sway;
      y += Math.cos(now * pace * (1 + s(8) * D.swayPace) + s(9) * TURN) * w * D.sway * D.flat;
    }
    if (fanned) {
      if (still) strength *= 1 - t;   // R4: the fan a soft going
      else {
        // how near the Moth it lies: 0 on the Moth's side, 1 on the far side
        const far = clamp01((((bx - item.x) * Math.cos(item.angle) + (by - item.y) * Math.sin(item.angle)) / R + 1) / 2);
        // where no way is told the puffs go by their own shares alone, each on a way of its own
        const beat = Math.min(D.beats - 1, Math.floor((told ? far * D.near + s(10) * (1 - D.near) : s(10)) * D.beats));
        const from = beat / D.beats, u = clamp01((t - from) / Math.min(D.fly, 1 - from));
        const way = told ? item.angle + (s(11) * 2 - 1) * D.spread : s(11) * TURN, far2 = thrown(u) * D.throwR * R * mix(D.throwLeast, 1, s(12));
        x += Math.cos(way) * far2;
        y += Math.sin(way) * far2 * D.flat;
        strength *= 1 - u;
      }
    } else {
      // the coming, and the going by its life; a held cloud goes no further and comes back
      const cameAt = still ? 0 : s(13) * D.inOver;
      const came = ease((t - cameAt) / (still ? D.inOver + D.inLen : D.inLen));
      const goAt = still ? D.outFrom : mix(D.outFrom, 1 - D.outLen, s(14));
      const gone = clamp01((t - goAt) / (still ? 1 - D.outFrom : D.outLen)) * (1 - back);
      if (!still && gone > 0) {
        const pa = s(15) * TURN;
        x += Math.cos(pa) * w * D.part * thrown(gone);
        y += Math.sin(pa) * w * D.part * thrown(gone) * D.flat;
        // The last wisps part in place. Only their soft fringes can
        // cross the shelter edge; the fan above can carry them away.
        const distance = Math.hypot(x - item.x, y - item.y);
        if (distance > R) {
          x = item.x + (x - item.x) * R / distance;
          y = item.y + (y - item.y) * R / distance;
        }
      }
      strength *= Math.max(came, back) * (1 - gone);
    }
    if (!(strength > 0)) continue;
    out.push({ name: piece.name, x, y, sx: s(16) < 0.5 ? -w : w, h, rot: (s(17) * 2 - 1) * D.turn, ax: f.ax, ay: f.ay, strength, own, order: by });
  }
  out.sort((a, b) => a.order - b.order);
  return out;
}

/** The broken ball, not another warning. Keep the grey pieces inside the live rim. */
function fragments(book: FrameBook, item: WorldItem, sink: WorldSink, spread: number, alpha: number): void {
  const t = item.flags & REDUCE_MOTION ? .5 : spread;
  for (let i = 0; i < DUST_CLOUD_PUFFS.length; i++) {
    const name = DUST_CLOUD_PUFFS[i]!, f = book(name);
    if (!f) continue;
    const a = i * GOLDEN;
    const d = item.size * (.08 + t * (.26 + .06 * i));
    const w = item.size * (.48 - .14 * t);
    sink.picture(name, item.x + d * Math.cos(a), item.y + d * Math.sin(a),
      w, w * f.hL / f.wL, 0, DUST_CLOUD.ownTint, alpha, f.ax, f.ay);
  }
}

const settled = .48;
export function dustBall(book: FrameBook): WorldPainter {
  return (item, sink) => fragments(book, item, sink, thrown(item.t), mix(.9, settled, item.t));
}

/** The painter of one dust cloud: the ring of the look `dustCloud`. `lifeTicks`: the cloud's life in ticks (the data's `deathshead.cloud_life_s`). */
export function dustCloud(book: FrameBook, lifeTicks: number): WorldPainter {
  const D = DUST_CLOUD;
  return (item: WorldItem, sink: WorldSink): void => {
    // At the first safe tick the drifting puffs have not risen yet.
    // Keep the last grey fragments in place as the shelter fills in.
    if (item.state === DUST_CLOUD_HANGS && item.t < D.inLen) {
      fragments(book, item, sink, 1, settled * (1 - ease(item.t / D.inLen)));
    }
    for (const p of dustCloudPuffs(item, book, lifeTicks, sink.now ?? 0)) {
      if (p.own) sink.picture(p.name, p.x, p.y, p.sx, p.h, p.rot, D.ownTint, D.ownAlpha * p.strength, p.ax, p.ay);
      else if (sink.shapeOf) {
        sink.shapeOf(p.name, p.x, p.y, p.sx, p.h, p.rot, D.grey, D.greyAlpha * p.strength, p.ax, p.ay);
        sink.picture(p.name, p.x, p.y, p.sx, p.h, p.rot, D.tint, D.pieceAlpha * p.strength, p.ax, p.ay);
      } else sink.picture(p.name, p.x, p.y, p.sx, p.h, p.rot, D.tint, D.aloneAlpha * p.strength, p.ax, p.ay);
    }
  };
}
