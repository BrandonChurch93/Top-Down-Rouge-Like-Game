// The painter of a regular painted body, and of its elite: its contact shadow, the elite rim where it is an
// elite, the key of its moment, the outline pair over it, the flash of a hit, the ice block of a Freeze. It reads the item and the moment (`sink.now`) and changes nothing; it keeps no
// memory, so the same run gives the same pictures.
//
// The keys are whole painted pictures (kit/03-METHOD.md l.91, the bodies' fallback: whole painted keys with
// squash and tilt by code); what moves between two keys is the code's squash and tilt (clip.ts).
import type { WorldItem, WorldPainter, WorldSink } from '../../contracts/world';
import { FLAG } from '../index';
import { paintEmptyBanner } from '../empty-banner';
import type { BodyClips, Moment } from './clip';
import { APART_SHARE, clipsOf, frameOf, keyShareOf, poseAt, sweepClipsOf } from './clip';
import { mixRgb } from './colour';
import { chestOver } from './looter';
import { FLASH, flashFrom } from './flash';
import { glassForBody, glassStands, holdEndAt, iceTint, iceVeil, layIce, noteBody } from './ice';
import { ELITE_CLASS, HIT_LOOK, bodyOfPlan, drawnLengthL, edgeAndShadow, eliteClipTable, eliteRim, flierClipTable, heavyClipTable, hitLookOf, reducedHitTint, regularClipTable, stepHz, veteranRing } from './plan';
import { sightOver } from './sight';
import { houndBite } from './hound-bite';

/** What the pack says of a frame: the size it stands for on the ground and its anchor as shares of the frame. */
/**
 * A frame's facts, as the sheets answer them. `baked`: the frame is of a part whose dark edge is baked into its
 * keys (the pack's word `edge: 'baked'` of the part, the lead's ruling of Dec 6, 2026, 12:49 AM MT; the sheets'
 * frameInfo says it of every frame of such a part): the part holds no `edge-` frame, and its key's shape reaches
 * to the dark edge's outer side.
 */
export interface FrameFacts { readonly wL: number; readonly hL: number; readonly ax: number; readonly ay: number; readonly baked?: boolean }
export type FrameBook = (name: string) => FrameFacts | null;

/** The part of the sheets every body shares, and its one frame (assets-src/body-common/). */
export const SHADOW_FRAME = 'body-common/shadow';
const WHITE = 0xffffff;

/** The moment of a body as the scene's item gives it today, and as R7 and step 2 of R1 will (kit/REQUESTS.md). */
export function momentOf(item: WorldItem): Moment {
  // The contract's item carries every one of these since T34's main (src/contracts/world.ts l.150 to l.207); its
  // `state` is a plain word there and one of the four here, so that one is narrowed.
  return { id: item.id, state: item.state as Moment['state'], until: item.until, card: item.card, since: item.since, hitAt: item.hitAt, speed: item.speed, deadAt: item.deadAt };
}

/**
 * WHAT THE PAINTER TELLS A BODY'S OWN `over` OF THE KEY IT HAS JUST LAID: the key's name in its part (`windup-3`), the
 * share of that key's own time that is gone (clip.ts, keyShareOf), the scale the body is drawn at over its keys' own
 * size, and `at`: where a point of the key's own space stands in the picture, L forward along the key's facing and
 * up from its ground point, laid as the key is laid (mirrored by the facing, the up scaled by the pose's squash,
 * turned by the pose's lean about the ground point, lifted with a Flier).
 */
export interface Laid {
  readonly frame: string;
  readonly share: number;
  readonly scale: number;
  readonly at: (forwardL: number, upL: number) => readonly [number, number];
}

export interface RegularBody {
  /** The body's id in the data, the item's `look`. */
  readonly id: string;
  /**
   * The part of the sheets that holds its keys: frames are `<part>/<clip>-<n>`, `<part>/edge-...`, `<part>/flash-...`;
   * of a body with a head of its own layer also `<part>/head-...`, `<part>/nohead-...` (each with its share of
   * the outline pair) and the flash of both (assets-src/<part>/crest.py).
   */
  readonly part: string;
  readonly clips: BodyClips;
  /** The drawn length in L its part is packed at: its class's, or the Elite's for an elite. */
  readonly drawnL: number;
  /** An elite: it wears the elite rim. */
  readonly elite: boolean;
  /**
   * A veteran whatever its item says (LR202): it wears the veteran ring outside the rim on every item. For a
   * page of this folder's own; in the level the item's bit says which body is one (`veteranBit`).
   */
  readonly veteran: boolean;
  /**
   * It is turned to its heading (a sweep's bird, which crosses the screen from any of four edges:
   * src/sim/director/sweep.ts): the picture, painted facing right, is turned by the item's `angle` (the way of
   * its act) and mirrored where that way leads left (`headingOf`). Absent: it faces by the item's `facing`.
   */
  readonly turned?: boolean;
  /**
   * What is laid over the body's key by code, after its pictures and its hit and under its ice: the sight's glint of
   * a body whose part names a sight (sight.ts; the lead's ruling bod166 of Dec 10, 2026, 1:40 AM MT, as the
   * Quarrelmaster's body lays the crank's glint: big/quarrelmaster.ts, `over`). Absent: nothing.
   * PICK (game-plan/ENEMIES-behaviours.md l.246 names the glint on the wind-up alone; GAME-PLAN-systems.md l.175,
   * Freeze: a held body is still): it is not called for a body the ice holds, nor for a dead one. A glint that stood
   * on a body held for a Phial's whole Freeze would be read as a shot about to come.
   */
  readonly over?: (item: WorldItem, sink: WorldSink, laid: Laid) => void;
}

/**
 * How a picture painted facing right is laid for a heading (radians, atan2 on the ground: 0 to the right, a
 * quarter turn down the screen): mirrored where the heading leads left, so that its back stays up, and turned
 * by what is left, which is never more than a quarter turn. PICK (no line of the plan says how a flock that
 * crosses down or up the screen is drawn, and `mirror the flock as one shape`, game-plan/ENEMIES-behaviours.md
 * l.119, names the mirror alone): straight down and straight up are turned a quarter and not mirrored.
 */
export function headingOf(angle: number): { readonly facing: 1 | -1; readonly rot: number } {
  const x = Math.cos(angle), y = Math.sin(angle);
  return x < 0 ? { facing: -1, rot: Math.atan2(-y, -x) } : { facing: 1, rot: Math.atan2(y, x) };
}

/** A second share that never repeats, beside clip.ts's APART_SHARE: how far of its radius a loose body stands. The code's own, no number of the game. */
const LOOSE_SHARE = Math.SQRT2 - 1;
/** The part of `v` past its whole number, 0 to 1 (of a negative number too). */
const past = (v: number): number => ((v % 1) + 1) % 1;

/**
 * How far off its place in a sweep the body `id` is drawn, in L, for a body of the radius `radius`: THE LEAD'S
 * RULING of Dec 5, 2026, 4:05 PM MT, 3 (`DRAWN LOOSE BY THE ID: YES, a body radius at the most, the shadow with
 * the body; no rule changes ... a bodys drawn place is a function of its id alone and never of the frame`). The
 * rules form a sweep in ranks abreast (src/sim/director/sweep.ts), and drawn on their places the birds stand as
 * a grid. The way is the id's share of a turn (the golden share, so neighbours part), the length the radius
 * times the root of a second share (so the bodies fill their rounds evenly, not crowd the middle). Nothing of
 * the tick, the state or the place is read: a body keeps its offset from its first tick to its last.
 */
export function looseOf(id: number, radius: number): readonly [number, number] {
  const turn = TURN * past(id * APART_SHARE), far = Math.max(radius, 0) * Math.sqrt(past(id * LOOSE_SHARE));
  return [far * Math.cos(turn), far * Math.sin(turn)];
}

/**
 * A body of the data and the part that holds its keys. `elite`: the body's elite, drawn at the Elite's length
 * (its part is made by assets-src/<part>/make.py) with the rim round it.
 * The elite's keys are its own in every clip but the recovery (game-plan/ENEMIES-behaviours.md l.622 to
 * l.629, the column Elite; assets-src/<part>/own.json), at the Elite's counts and rates (plan.ts,
 * eliteClipTable), and its attack is timed by the cards of its role's elite (plan.ts, bodyOfPlan).
 * `veteran`: this body wears the veteran ring on every item (LR202), for a page of this folder's own. In the
 * level an elite's item says so by its bit (`veteranBit`, R46), and the painter reads it there.
 */
export function regularBody(id: string, part: string, elite = false, veteran = false): RegularBody {
  const body = bodyOfPlan(id, elite);
  // PICK (game-plan/ENEMIES-animation.md l.32, an Elite is painted `As its regular, plus head or crest`; the
  // lead's word of Dec 3, 2026, 4:32 AM MT): the elite's head is its own layer, cut from each key by code
  // (assets-src/<part>/crest.py), and travels between keys by the tick (clip.ts, travelOf).
  // A regular of the Heavy row's Size plays the Heavy column of the clip table and is drawn at the Heavy
  // row's length, whatever its health class (game-plan/BALANCE-feel.md l.244, LR200; plan.ts, bodyOfPlan).
  // A Flier plays the Flier column (ENEMIES-behaviours.md l.622); its elite `uses the elite frame counts and the
  // flier poses` (l.620), a table no body is painted for yet: it throws rather than play a walker's.
  if (elite && body.flier) throw new Error(`No elite Flier is built yet (${id}): its clip table is the Elite's counts on the Flier's poses (game-plan/ENEMIES-behaviours.md l.620)`);
  // The body of an event's own card (the Carrion Crow-Swarm of the Crow Sweep) plays that card's keys and is
  // turned to its heading; the card allows no elite of it (l.121, `No elite or giant crow sweep`).
  if (elite && body.sweep !== undefined) throw new Error(`No elite of a sweep's body is built (${id}): game-plan/ENEMIES-behaviours.md l.121`);
  const clips = elite ? clipsOf(body, eliteClipTable(), undefined, true, true)
    : body.sweep !== undefined ? sweepClipsOf(body)
    : clipsOf(body, body.flier ? flierClipTable() : body.heavy ? heavyClipTable() : regularClipTable());
  const over = chestOver(part) ?? sightOver(part);
  return { id, part, clips, drawnL: drawnLengthL(elite ? ELITE_CLASS : body.drawnClass), elite, veteran: elite && veteran, ...(body.sweep !== undefined ? { turned: true } : {}), ...(over !== undefined ? { over } : {}) };
}

/** A colour between two (colour.ts): named here too, where its first readers found it. */
export { mixRgb };

/** Where the middle of a frame lies from its anchor, in L of the picture's own space (x toward its facing, y down). */
function middleOf(f: FrameFacts): readonly [number, number] {
  return [(HALF - f.ax) * f.wL, (HALF - f.ay) * f.hL];
}
const HALF = 1 / 2;

/**
 * How far the head of the key `key` stands from its place in the key at this moment of its travel toward the
 * frame `toward`, in L of the picture's own space; null where the head stands in its key or the part has no
 * head of its own for either frame. The way is the straight line between the middles of the two heads, no
 * turn, and no longer than `capL`: a head that would have to go farther goes that far and the key's cut
 * carries the rest.
 */
export function headShift(part: string, key: string, toward: string | undefined, travel: number | undefined, frames: FrameBook, capL: number): readonly [number, number] | null {
  if (toward === undefined || travel === undefined || travel <= 0) return null;
  const here = frames(`${part}/head-${key}`), there = frames(`${part}/head-${toward}`);
  if (!here || !there || !frames(`${part}/nohead-${key}`)) return null;
  const a = middleOf(here), b = middleOf(there);
  const dx = b[0] - a[0], dy = b[1] - a[1], far = Math.hypot(dx, dy);
  if (!(far > 0)) return null;
  const k = far > capL ? (capL / far) * travel : travel;
  return [dx * k, dy * k];
}

/** What a held body's item may say of its hold beyond the contract of today: the hold's first tick and its end (ice.ts, HOLD_END). */
interface HoldSaid { heldSince?: number; heldUntil?: number }

/**
 * Whether the body's own painter lays the ice over it (game-plan/GAME-PLAN-systems.md l.175, Freeze) and holds
 * it still. A dead body is not frozen.
 * PICK (the lead's word of Dec 3, 2026, 12:48 PM MT: the pick stands): the body's item carries `stunned` and
 * no word of why, and the rules stun a body in two places, the weapons' Freeze (src/sim/weapons/frame.ts
 * l.932, l.964) and a lord's hold of its helper (src/sim/boss/lords/frame.ts l.441); so a stunned body of any
 * form but `helper` is frozen, and a helper is not.
 * What the pick cannot tell, a helper the weapons froze, the scene tells (R78 of kit/REQUESTS.md, agreed with
 * the scene's agent on Dec 3, 2026, 12:56 PM MT): it lists one item `status`, `frozen` right after the body
 * whose Enemy.shown holds `frozen` (E14, src/sim/weapons/frame.ts l.1178), and ice.ts (`frozenMark`) lays the
 * block there where this painter has not laid it.
 */
export function frozenOf(item: WorldItem): boolean {
  if (item.deadAt !== undefined) return false;
  return (item.flags & FLAG.stunned) !== 0 && item.form !== HELPER_FORM;
}
/** The form of a lord's helper (src/world/bodies/index.ts, the Boar Raider's third form). */
const HELPER_FORM = 'helper';

/**
 * The bit of an item's `flags` that says a veteran (the contract's `WorldFlags.veteran`, R46: the scene sets it
 * on a named elite of a level from the plan's on, game-plan/ENEMIES-elites.md l.24). Read by its name from the
 * world's `FLAG` where it stands; 0 while that table does not carry it, and no item is a veteran then.
 */
export function veteranBit(): number {
  return (FLAG as { readonly veteran?: number }).veteran ?? 0;
}

/** The turn: the rim's line is the body's own shape laid this many times round it, a step of the turn apart. */
const TURN = 2 * Math.PI;
const RIM_STEPS = 12;
const RIM_ROUND: readonly (readonly [number, number])[] = Array.from({ length: RIM_STEPS }, (_, i) => [Math.cos((TURN * i) / RIM_STEPS), Math.sin((TURN * i) / RIM_STEPS)] as const);

/**
 * One line by code round an elite: its colour, what it goes to as the rim goes dark, and its reach past the
 * outline pair's dark edge, `l` in L and `px` in whole device pixels.
 */
export interface Line { readonly rgb: number; readonly dark: number; readonly l: number; readonly px: number }

/**
 * The lines by code of an elite, each list from the outermost in: `rim`, the elite rim's two (LR175); `ring`,
 * a veteran's four: the ring's two outside the rim's. Both are the plan's own px in every window (the rim:
 * LR175 gives the same two counts on both its proofs; the ring: work/manager/BUILD-46.md, 12 (b), `the rim's
 * own widths, band for band ... in all four windows`).
 * Read by the painter below and by top.ts (how far the lines stand over the body's own top).
 */
export function eliteLines(): { readonly rim: readonly Line[]; readonly ring: readonly Line[] } {
  const rim = eliteRim(), ring = veteranRing();
  const rimL = rim.goldL + rim.darkL, rimPx = rim.goldPx + rim.darkPx;
  const rimLines: readonly Line[] = [{ rgb: rim.darkRgb, dark: rim.darkRgb, l: rimL, px: rimPx }, { rgb: rim.goldRgb, dark: rim.darkRgb, l: rim.goldL, px: rim.goldPx }];
  return {
    rim: rimLines,
    ring: [
      { rgb: ring.darkRgb, dark: ring.darkRgb, l: rimL + ring.lightL + ring.darkL, px: rimPx + ring.lightPx + ring.darkPx },
      { rgb: ring.lightRgb, dark: ring.darkRgb, l: rimL + ring.lightL, px: rimPx + ring.lightPx },
      ...rimLines,
    ],
  };
}

/**
 * The painter. `frames` answers a frame's size and anchor (the sheets' `frameInfo`); `radiusL`, where given,
 * is the radius the keys were painted for, so that a body the rules made larger is drawn larger by the same share.
 * `veteran`: the bit of an item's flags that says a veteran (`veteranBit`); an elite's item that carries it
 * wears the veteran ring outside its rim.
 */
export function regularPainter(body: RegularBody, frames: FrameBook, radiusL = 0, veteran = veteranBit()): WorldPainter {
  const look = edgeAndShadow();
  const plain = body.elite && body.part.startsWith('body-la1-') && body.part.endsWith('-elite')
    ? body.part.slice(0, -'-elite'.length) : undefined;
  const plainScale = plain ? body.drawnL / drawnLengthL(bodyOfPlan(body.id).drawnClass) : 1;
  // Which plain frame a flash frame of this body is the shape of, where the draw can make it (flash.ts,
  // flashFrom; null: a layer whose flash stays stored): asked once a frame's name, kept for the painter.
  const made = new Map<string, string | null>();
  const madeOf = (flash: string): string | null => {
    let from = made.get(flash);
    if (from === undefined) made.set(flash, (from = flashFrom(flash)));
    return from;
  };
  // PICK (game-plan/BALANCE-feel.md l.222 gives one shadow, 0.75 L wide, for every enemy; l.235 gives the
  // Fodder a drawn length under it): the shadow is no wider than the body's drawn length, and keeps the plan's shape.
  const shadowShare = Math.min(1, body.drawnL / look.shadowWL);
  // The elite rim by code (LR175): the body's white shape (the flash frame) in the line's colour, laid round
  // the body under it: the dark line's ring first and farthest out, the gold inside it, then the body and its
  // outline pair over both, so the gold begins where the pair's dark edge ends.
  // The veteran ring (LR202) the same way, outside the rim: its dark line farthest out, the light inside it,
  // so the edge reads light, dark, light, dark from the body out. `dark`: what a line goes to as the rim
  // goes dark in an elite's death (clip.ts): the dark line's colour of its own pair.
  // Each line's reach past the outline pair's dark edge: `l` in L, where the sink gives no length of a device
  // pixel; `px` in whole device pixels, where it does (`sink.pixelL`, R11): a line is then its stated count of
  // device pixels in every window.
  const lines = body.elite ? eliteLines() : null;
  const rimLines: readonly Line[] = lines ? lines.rim : [];
  // PICK (game-plan/ENEMIES-animation.md l.71, of the small motion: `The amplitude stays under the squash limit
  // enemy_squash_height_share`; the plan gives a layer's travel no length of its own): the head travels no
  // farther from its place in a key than the squash limit's share of the body's drawn length, so that it never
  // leaves its neck (the body under it is closed by code, not painted).
  const headCapL = body.drawnL * body.clips.motion.squashShare;
  const tint = reducedHitTint();
  return (item: WorldItem, sink: WorldSink): void => {
    const frozen = frozenOf(item);
    // The Ram's remaining tell stays fixed in whole ticks. Don't replay
    // the next fraction of the shoulder drop on every frame in the ice.
    // Keep W4: form on a planted walk key. The first stride belongs to
    // the live band, not the drum beats while the aisle is opening.
    const tick = sink.now ?? 0;
    const now = item.pale !== undefined && item.liveAt !== undefined ? Math.max(0, tick - item.liveAt) : tick;
    const heldRam = frozen && item.card === 'Ram, Telegraphed Charger' && item.state === 'tell';
    const heldHound = frozen && item.look === 'enemy_la1_gargoyle_hound' &&
      item.card === 'Crossing Pair, elite Pack Flanker' && item.state === 'tell';
    let pose = poseAt(body.clips, frozen ? { ...momentOf(item), held: true } : momentOf(item),
      heldRam || heldHound ? Math.floor(now) : now);
    // V6 and Kennel Call release bodies before wave arrival ends. The
    // summoned hounds can already run while rising from the ground.
    const kennel = item.raiseRise !== undefined && body.part === 'body-la1-gargoyle-hound';
    if (pose.clip === 'arrival' && (item.speed ?? 0) > 0 &&
        (kennel || (item.form === HELPER_FORM && item.look === 'enemy_la1_battering_rammer')))
      pose = poseAt(body.clips, { ...momentOf(item), since: undefined }, now);
    // Rally lifts the linked Keep fighters about their planted feet, not
    // their shadows. Keep the attack and recoil on the same raised pose.
    if (item.rallyRise !== undefined && body.part.startsWith('body-la1-') && item.deadAt === undefined)
      pose = { ...pose, squash: (1 + pose.squash) * item.rallyRise - 1 };
    // A sword already crossing the spawn circle can hit on the birth tick.
    // Keep Kennel Call's landing keys under the recoil and hit flash.
    if (pose.clip === 'hit' && kennel) {
      const landing = poseAt(body.clips, { ...momentOf(item), hitAt: undefined }, now);
      if (landing.clip === 'arrival') pose = { ...landing, tilt: pose.tilt, squash: pose.squash };
    }
    // A DEAD BODY WHOSE OWN DEATH IS SPENT LAYS NOTHING (src/contracts/world.ts, WorldItem.deadAt: "A painter draws
    // nothing of it once its own death is spent"; the lead's word of Dec 7, 2026, 9:35 PM MT). The scene lists every
    // dead regular for the longest death of the plan's table (src/scenes/level/bodies.ts, deadBodyListedTicks); a
    // part's own death is mostly shorter, and by its end its last key has gone to nothing (clip.ts, keyPose), so
    // each later draw laid a shadow, a key and an edge nobody saw. Told by the clip's own end, not by an opacity.
    if (item.deadAt !== undefined && pose.clip === 'death' && pose.t >= body.clips.death.ticks) return;
    let part = body.part, key = frameOf(pose);
    let f = frames(`${part}/${key}`);
    if (!f && plain) {
      // Keep the elite clock and rim. A shorter regular clip holds its
      // last matching pose rather than dropping the body on release.
      part = plain;
      for (let i = pose.key; i >= 0 && !f; i--) {
        key = frameOf({ ...pose, key: i });
        f = frames(`${part}/${key}`);
      }
    }
    if (!f) return;
    const groundScale = radiusL > 0 && item.size > 0 ? item.size / radiusL : 1;
    const scale = part === plain ? groundScale * plainScale : groundScale;
    // THE BAKED EDGE (FrameFacts.baked): the key holds its dark edge, so the body is ONE picture, and no `edge-`
    // frame is laid even where a book should hold one.
    const baked = f.baked === true;
    const gone = (item.flags & FLAG.untargetable) !== 0 ? look.contourAlpha : 1;
    const alpha = pose.alpha * gone;
    // A sweep's bird is drawn loose off its place by its id, its shadow with it (looseOf): every picture below is
    // laid from (gx, gy), the item's own place for any other body.
    const loose = body.turned === true ? looseOf(item.id, item.size) : null;
    const gx = loose ? item.x + loose[0] : item.x, gy = loose ? item.y + loose[1] : item.y;
    const shadow = frames(SHADOW_FRAME);
    if (shadow) {
      // A body ALOFT wears the plan's shot shadow's strength in place of the contact shadow's (the lead's ruling of
      // Dec 5, 2026, 1:52 PM MT, D; plan.ts, aloftShadowAlpha). PICK (the plan gives a landing no strength): from
      // the ground to its own drawn length the strength goes evenly from the one to the other by the pose's lift,
      // so the shadow does not jump the tick a Flier lands, leaves or falls dead.
      // (a body whose flight is not its own length high says its share of it: Pose.high, a sweep's bird)
      const high = pose.high !== undefined ? Math.min(1, Math.max(0, pose.high)) : pose.lift === undefined ? 0 : Math.min(1, Math.max(0, pose.lift));
      const strength = look.shadowAlpha + (look.aloftShadowAlpha - look.shadowAlpha) * high;
      sink.picture(SHADOW_FRAME, gx, gy, shadow.wL * shadowShare * groundScale, shadow.hL * shadowShare * groundScale, 0, look.shadowRgb, strength * alpha, shadow.ax, shadow.ay);
    }
    if (item.rushFront !== undefined && item.deadAt === undefined) {
      const dash = frames('fx-rings/dash');
      if (dash) {
        // The cut's pivot is the original ring centre. Put the middle of
        // its painted stroke on the contact radius, not the shadow's rim.
        const h = item.size / (.5 - dash.ay);
        for (let i = -2; i <= 2; i++)
          sink.picture('fx-rings/dash', gx, gy, h * dash.wL / dash.hL, h,
            item.rushFront - Math.PI / 2 + i * .63, 0xff633d, alpha, dash.ax, dash.ay);
      }
    }
    // A Flier is drawn over its ground point by its pose's lift of its own drawn length (clip.ts, flightOf); the
    // shadow above stays on the ground. A body of the ground says no lift: `iy` is its ground point.
    const iy = pose.lift === undefined ? gy : gy - pose.lift * body.drawnL * scale;
    // EN2-3: the first hit can spend the ring while the horse covers the
    // talons. Kick dust out from S2 once, fading through S3 on the same clock.
    if (body.id === 'enemy_la1_rookery_gargoyle' && item.card === 'Dive, Flier' &&
        pose.clip === 'strike' && pose.key >= 1 && !frozen && frames('fx-steel/dust-1')) {
      const strike = body.clips.attacks.get(item.card)!.strike;
      const touch = strike.starts[1]!;
      const t = (pose.t - touch) / (strike.ticks - touch);
      const spread = item.flags & FLAG.reduceMotion ? .5 : t;
      for (const side of [-1, 1]) {
        sink.picture('fx-steel/dust-1', gx + side * (.57 + .14 * spread), gy,
          side * .64, .24 - .09 * spread, 0, 0xe3cfaa, alpha * (1 - t * t), .5, .54);
      }
    }
    // the height alone takes the squash, about the feet; the lean turns the picture about the feet
    // a body turned to its heading faces and turns by the way of its act; any other by the item's facing
    const heading = body.turned === true ? headingOf(item.angle) : null;
    const facing = heading ? heading.facing : item.facing;
    // EN1-2: the stone hound loads nose-down, not back like a raised axe.
    const cut = body.part === 'body-la1-gargoyle-hound' && item.form === 'regular' &&
      item.card === 'Cut-in, Pack Flanker';
    // The veteran's low crouch is painted into W3. Use its lean for the locked
    // intercept, not the rider's current side of the lane after a feint.
    const lean = cut && item.picture === 2 && (pose.clip === 'windup' || pose.clip === 'strike')
      ? Math.abs(pose.tilt) * Math.sin(item.angle)
      : cut && pose.clip === 'windup' ? -pose.tilt : pose.tilt;
    const rot = lean * facing + (heading ? heading.rot : 0);
    if (cut && !frozen && !(item.flags & (FLAG.stunned | FLAG.reduceMotion)) &&
        (pose.clip === 'strike' || key === 'recovery-1') && frames('fx-pulse/streak')) {
      if (pose.clip === 'strike') {
        // A short wake behind the feet, never a preview of the lane.
        const length = Math.min(.52, (item.speed ?? 0) * pose.t / stepHz());
        if (length > 0) sink.picture('fx-pulse/streak', gx, gy, length, .12, item.angle, 0xeadabe, .8, 1, .5);
      } else {
        // Both foreclaws scuff on R1 only. The stop can be short of the
        // intended intercept, so use the paw positions on the landing key.
        const t = keyShareOf(body.clips, item.card, pose);
        for (const side of [-1, 1]) {
          const angle = item.angle + side * 1.18;
          const paw = side < 0 ? .26 : .08;
          const spread = .2 + .32 * t;
          sink.picture('fx-pulse/streak', gx + facing * paw + spread * Math.cos(angle),
            gy + spread * Math.sin(angle), .23, .085, angle, 0xffda8b, 1 - t, 1, .5);
        }
      }
    }
    // A body that fades is drawn whole: a head laid over its closed neck would show the neck through it.
    const shift = alpha >= 1 && part !== plain ? headShift(part, key, pose.toward, pose.travel, frames, headCapL) : null;
    // One picture of the key, moved by (sx, sy) L of the picture's own space: it moves by its anchor, so the
    // facing's mirror, the squash and the lean take a moved head with the body.
    // THE FLASH MADE AT THE DRAW (flash.ts; the contract's WorldSink.shapeOf): a flash frame is its plain frame's
    // shape in one colour. Where the draw can make it (madeOf: not a layer of FLASH.stored) NO PACK HOLDS IT (the
    // lead's ruling of Dec 4, 2026, 11:12 PM MT; tests/world/bodies/flash-out.test.ts): the plain frame's shape is
    // asked of the sink by the plain frame's own numbers (flash.ts: a made flash's box, size and anchor are its
    // plain frame's), in the flash's place of the order. A SINK WITHOUT THE WORD LAYS NO SUCH FLASH: there is no
    // stored frame to lay in its stead. The layers of FLASH.stored are laid by `picture`, as before.
    const one = (name: string, x: number, y: number, rgb: number, a: number, sx = 0, sy = 0, add = false): void => {
      const frame = `${part}/${name}`;
      const from = name.startsWith(FLASH.prefix) ? madeOf(frame) : null;
      const p = frames(from ?? frame);
      if (!p) return;
      const w = p.wL * scale * facing, h = p.hL * scale * (1 + pose.squash), ax = p.ax - sx / p.wL, ay = p.ay - sy / p.hL;
      if (from === null && add) sink.picture(frame, x, y, w, h, rot, rgb, a, ax, ay, true);
      else if (from === null && cut && item.picture !== 2 && pose.clip === 'strike' && !frozen && name === key)
        sink.picture(frame, x, y, w, h, rot, rgb, a, ax, ay, false, undefined,
          houndBite(pose.key, keyShareOf(body.clips, item.card, pose)));
      else if (from === null) sink.picture(frame, x, y, w, h, rot, rgb, a, ax, ay);
      else if (sink.shapeOf !== undefined) sink.shapeOf(from, x, y, w, h, rot, rgb, a, ax, ay);
    };
    // One layer of the key (`kind` empty, `edge-` or `flash-`): the whole key's, or, while the head travels,
    // what stays and the head moved by its shift.
    const lay = (kind: string, x: number, y: number, rgb: number, a: number): void => {
      if (!shift) { one(`${kind}${key}`, x, y, rgb, a); return; }
      one(`${kind}nohead-${key}`, x, y, rgb, a);
      one(`${kind}head-${key}`, x, y, rgb, a, shift[0], shift[1]);
    };
    // A frozen body that wears a rim stands IN its crystal (ice.ts, the lead's second hold): the crystal's
    // see-through half under the rim and the body, the veil and its other half over them, below.
    const [mx, my] = middleOf(f);
    const bx = gx + mx * scale * facing, by = iy + my * scale, bw = f.wL * scale, bh = f.hL * scale;
    // Under the painted ice (ice.ts, GLASS: the pieces in this painter's book) every held body stands in it:
    // the cluster behind it, the wash over its own shape, the panes and the row before it.
    const glass = frozen ? glassForBody(sink, frames, bx, by, bw, bh, item.id) : null;
    const within = frozen && (lines !== null || glass !== null);
    // the side its back is on: the first pane stands there, away from the face
    const back = facing < 0 ? 1 : -1;
    // A LONG HOLD TELLS ITS END (ice.ts, HOLD_END): where the item says the hold's first tick and its end, the ice
    // trembles for its last ordinary Freeze's length and the body stands. Read by a type of this file's own until
    // the contract names the two (asked of the lead for kit/REQUESTS.md on Dec 9, 2026, 8:08 PM MT).
    const said = item as HoldSaid;
    const end = frozen ? holdEndAt(said.heldSince, said.heldUntil, sink.now ?? 0, (item.flags & FLAG.reduceMotion) !== 0) : null;
    if (within) layIce(sink, bx, by, bw, bh, item.id, alpha, 'under', glass, back, end);
    if (item.emptyBanner && alpha >= 1) {
      paintEmptyBanner(item, sink, `${body.part}/${key}`, gx, iy, f.wL * scale * facing,
        f.hL * scale * (1 + pose.squash), rot, f.ax, f.ay);
    }
    // PICK (game-plan/ENEMIES-elites.md l.20, `a thin steady gold line round the body`): the rim stands while
    // the body is whole; a body that fades (the end of its death, an elite that cannot be struck) wears none,
    // since a line laid under a body shows through it once the body is clear.
    if (alpha >= 1) {
      const worn = lines !== null && (body.veteran || (veteran !== 0 && (item.flags & veteran) !== 0));
      // The ring's lines are the plan's own px in every window (BUILD-46, 12 (b)): nothing of the window's
      // width, height or cap row is read for them.
      const rings = worn ? lines.ring : rimLines;
      if (rings.length) {
        const dark = pose.rimDark ?? 0;
        const pixelL = sink.pixelL ?? 0;
        for (const line of rings) {
          const rgb = dark > 0 ? mixRgb(line.rgb, line.dark, dark) : line.rgb;
          // PICK (game-plan/ENEMIES-behaviours.md l.629, `slow rim goes dark`): as it darkens the rim draws in
          // to the body's own dark edge, so that it is gone when the body starts to fade: a rim that stayed
          // its whole width would stand as a black band wider than any line of the picture and then drop
          // at one tick (seen on the strips of Dec 3, 4:20 AM MT).
          // A line's reach is counted from the dark edge's outer side. The shape laid is the key's: of a key with
          // its edge baked in it reaches there already; of a plain key it ends the edge's outer strip short of it.
          // (The two layers of a head that travels are stored shapes of their own, as they were: crest.py.)
          const outside = baked && !shift ? 0 : look.darkOutsideL * scale;
          const r = outside + (pixelL > 0 ? line.px * pixelL : line.l * scale) * (1 - dark);
          for (const [dx, dy] of RIM_ROUND) lay('flash-', gx + dx * r, iy + dy * r, rgb, 1);
        }
      }
    }
    // THE VEIL OF A BAKED BODY (the lead's ruling of Dec 6, 2026, 6:58 AM MT: "the veil laid so that the edge stays
    // dark"): a wash laid over a key that holds its dark edge pales the edge with the body, and a held body without an
    // edge over a danger mark is the fault the ice's allowance forbids. Such a body held in its ice is DRAWN IN THE
    // ICE'S COLOUR (ice.ts, iceTint: the colour times the key, so a dark pixel stays dark) and no wash is laid on it
    // below; over a danger mark it is laid once more there, added (the fifth way). The trial and its measures: assets-src/body-common/proof/edge-dark.json.
    const tinted = baked && !shift && within;
    if (!shift) {
      lay('', gx, iy, tinted ? iceTint() : WHITE, alpha);
      if (!baked) lay('edge-', gx, iy, WHITE, alpha);
    } else {
      // what stays, then the head over it: each holds its own share of the outline pair (crest.py)
      one(`nohead-${key}`, gx, iy, WHITE, alpha);
      one(`head-${key}`, gx, iy, WHITE, alpha, shift[0], shift[1]);
    }
    // The hit: the body's shape in the pulse's colour (plan.ts, hitPulseRgb, the setting HitFlash_rgb), at the strength of on (HIT_LOOK.onAlpha of the whole form, the lead's fx192); under the player's `flashing` (sink.flashing, the scene's) `reduced` the
    // same shape as a capped pulse in its place (on's colour at a capped opacity, laid over, not added), and
    // `off` nothing (plan.ts, hitLookOf, reducedHitTint).
    if ((item.flags & FLAG.flash) !== 0) {
      const hit = hitLookOf(sink.flashing);
      if (hit === 'white') lay('flash-', gx, iy, tint.rgb, HIT_LOOK.onAlpha * alpha);
      else if (hit === 'tint') {
        // the tint's own time from the hit, where the item gives the hit's tick; else the flag's length
        const since = item.hitAt;
        if (since === undefined || (sink.now ?? 0) - since < tint.ticks) lay('flash-', gx, iy, tint.rgb, tint.alpha * alpha);
      }
    }
    // EN1-5 Lit Fuse: burn from the painted ember (56,35) to the bung
    // (55,44) in the 75x78 W3 cut. S1 has its own painted hot core.
    if (body.part === 'body-la1-siege-sapper' && item.card === 'Lit Fuse, Sapper' &&
        key === 'windup-3' && !frozen && !(item.flags & (FLAG.stunned | FLAG.reduceMotion)) &&
        sink.flashing !== 'off' && frames('fx-steel/spark-1')) {
      const t = keyShareOf(body.clips, item.card, pose);
      const dx = ((56 - t) / 75 - f.ax) * f.wL * scale * facing;
      const dy = ((35 + 9 * t) / 78 - f.ay) * f.hL * scale * (1 + pose.squash);
      const c = Math.cos(rot), s = Math.sin(rot), size = (.17 - .09 * t) * scale;
      const reduced = sink.flashing === 'reduced';
      sink.picture('fx-steel/spark-1', gx + dx*c - dy*s, iy + dx*s + dy*c,
        size, size * .85, rot, 0xffbc53, alpha * (reduced ? .35 : .88), .5, .52, !reduced);
    }
    // THE BODY'S OWN SHAPES OVER ITS KEY (RegularBody.over: the sight's glint, sight.ts), over the body and its hit.
    if (body.over !== undefined && !frozen && item.deadAt === undefined) {
      const cos = Math.cos(rot), sin = Math.sin(rot), tall = 1 + pose.squash;
      const at = (forwardL: number, upL: number): readonly [number, number] => {
        const lx = facing * forwardL * scale, ly = -upL * tall * scale;
        return [gx + lx * cos - ly * sin, iy + lx * sin + ly * cos];
      };
      body.over(item, sink, { frame: key, share: keyShareOf(body.clips, item.card, pose), scale, at });
    }
    // The ice block over a frozen body, over all of it (ice.ts): round the box of the key it stands in.
    // Every body tells its box, so that the scene's item after it (`frozen`; `thawed`, whose ice falls round
    // the box the body stood in: ice.ts, thawMarkOf) finds the body it is of.
    const stunned = (item.flags & FLAG.stunned) !== 0;
    // and whether it stands a held body IN its ice (the half under it laid above): the thaw's plain fade reads it
    noteBody(sink, item.id, bx, by, bw, bh, alpha, stunned, frozen ? within : lines !== null || glassStands(frames), (item.flags & FLAG.reduceMotion) === 0);
    if (stunned) {
      if (within) {
        // the wash: at half in the painted ice (ice.ts, GLASS.wash, the lay BOTH), the code ice's veil round a rimmed body in the code ice
        // over a danger mark, where the cluster gives way, at the whole strength (GLASS.washOnMark): the one answer a body a tick
        const overMark = glass?.overMark ?? false;
        const veil = iceVeil(glass, overMark);
        if (!tinted) lay('flash-', gx, iy, veil.rgb, veil.alpha * alpha);
        // THE FIFTH WAY of the trial (the lead's order of Dec 6, 2026, 7:53 AM MT: "the tint AND the key added at the
        // wash's opacity"): a baked body wears its veil as its own colour, above, and no wash; the colour alone reads
        // as shaded, not iced. So it is laid ONCE MORE, ADDED, in the same colour at the opacity its wash had: frost
        // on its lit parts, and a dark pixel added to itself stays dark. It ends a batch before and after it: two draw
        // calls a held baked body. OVER A DANGER MARK ALONE (his order of 8:18 AM MT: "if it costs more than a tenth of
        // the frame, the added lay only over a mark"; MEASURED in the real level at a Phial's Freeze, laid on every
        // held body it cost more: assets-src/body-ice/proof/phial-measures.json, tests/world/bodies/ice-phial.test.ts):
        // there, where its cluster gives way, at the wash's whole strength (ice.ts, iceVeil); clear of a mark a held
        // baked body is its one picture in the ice's colour and adds no draw.
        else if (overMark) one(key, gx, iy, iceTint(), veil.alpha * alpha, 0, 0, true);
        layIce(sink, bx, by, bw, bh, item.id, alpha, 'over', glass, back, end);
      } else if (frozen) layIce(sink, bx, by, bw, bh, item.id, alpha, 'whole', null, -1, end);
    }
  };
}
