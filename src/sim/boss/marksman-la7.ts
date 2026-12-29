// Follow Her Through: the signature of the Lantern Courtier, the Marksman of the Gloaming Glade (land 7).
// Its card: game-plan/boss-cards/LA7-gloaming-glade.md l.81 to l.86; the land table's row l.77 (Fall Back,
// "through the vine arch").
//
//   Sees    (l.82) "when the rider closes inside 2.5 L, she Falls Back: a vine arch rises round her and a
//                   second arch shows as a thin neutral silver outline of a standing arch 3 L away. She
//                   steps into the near arch and out of the far one. The near arch stays standing, its
//                   flowers lit, for `courtier.arch_open_s` = 1.5 s after she comes out, with a thread of
//                   silver gossamer strung between the two arches. The thorn patch lies round the near
//                   arch."
//   Happens (l.83) "from the moment the arches form, his exit point, 1.0 L behind her, is drawn as a small
//                   silver hoof-mark on the moss that moves with her ..., so he sees where he will come
//                   out before he chooses to enter. If the knight rides into the near arch's mouth (within
//                   0.5 L of its centre) while it stands, he comes out of the far arch 0.25 s later, 1.0 L
//                   behind her. She is caught: she whirls, her mask slips, and she stands open for
//                   `courtier.caught_open_s` = 2.0 s (`open_bonus_boss`). Nothing can hurt the knight for
//                   `courtier.arch_arrival_grace_s` = 0.4 s after he comes out. The arches then wilt. The
//                   loop goes on from where it was."
//   Can do  (l.84) "chase her into the inside of 2.5 L, and when she slips away, follow her through the
//                   arch instead of chasing round. ... the near arch stands in the thorn patch, so
//                   following costs at most one Graze (the shared patch clock)."
//   Never   (l.85) "the far arch never opens under a live mark (if it would, the arches do not form and the
//                   kit's plain leap is used). The check is made again at the moment the knight rides into
//                   the near arch, on his exact exit point 1.0 L behind her and the whole footprint he
//                   arrives in: if any mark is live or showing there, or would go live inside his 0.4 s
//                   grace, the near arch wilts shut in front of him (0.25 s, with `vine_arch_wilt`) and he
//                   simply rides on. The arches never take the knight anywhere he did not ride into".
//
// What it gives the role (marksman.ts, MarksmanSeams): the arches, formed when a Fall Back has locked
// (`leaps`) and kept in this file's own state from then on (`tick`); the catch's open stand (`staggers`).
// It lays no hazard and no ground: the thorn patch is the kit's own Landing rings (card M3), the role's.
//
// IT MOVES NOBODY. The knight is carried by the rider's own door, asked for here and nowhere written
// (the lead's order of Dec 3, 2026, 9:02 PM MT, (3a): "no move of the knight by your own hand"):
// `ctx.modules.rider.carry` of Contract 4 (OWED O885; the contract's agent, agent/integration 18918e44,
// types.ts RiderCarry, modules.ts RiderModule.carryFree and carry). The door reads no mark and no body (the
// lead's ruling of 10:34 PM MT): the marks under his exit, and the bodies, are tested HERE, at the forming
// and again at the entry, over the larger of his body's circle and his hurt circle (`clear`).
//
// WHERE HE COMES OUT (the manager's reading, BUILD-39 4 (b), passed on by the lead Dec 3, 2026, 11:29 PM MT:
// "l.82 draws the hoof-mark so he sees where he will come out before he chooses to enter. So the hoof-mark
// is drawn at the free place he will in truth come out at (the rider's own freeAt), where that differs from
// the point 1.0 L behind her; and the check of l.84 ... reads that same place"): the door answers yes or no
// of a place and puts him exactly where it is asked to, so the place is found here, with the door's own
// probe (`placeOf`), and the hoof-mark, both checks and the ask of the door all read that one place.
//
// The sounds (l.87; game-plan/sound/cues.tsv): B292 `vine_arch_grow` ("warning (tell) of Follow Her
// Through") is asked by a tell under this signature's name, said on the tick the arches form. B294
// `vine_arch_wilt` is said each time the arches wilt (shut in front of him, after the catch, at the 1.5 s,
// or with a Fall Back broken off). B295 `courtier_caught_gasp` and B296 `mask_slip_clink` are said on the
// tick he comes out. B298 `double_string_release` ("Dread form: release (strike) of M4 Bolt Wall") is said
// on the first tick this file sees the Bolt Wall's strike under way. B293 `vine_arch_step` is the strike of
// the kit's own Fall Back (the role's hazards say it); B428 is the kit's caltrop (the role's). AT HER ENTRY
// the arch grows, she steps through and it wilts: B292, B293 and B294 are said once each on the first tick
// of the entry key the plan's map gives them (keys 1, 2 and 3; the seam `entry`, below).
//
// Every number is read by its name from src/data/. No number of the game is typed here.
//
// The card's four numbers with no name of the plan's are the data's since DV31 (main): `courtier.arch_mouth_L`
// ("within 0.5 L of its centre"), `courtier.arch_pass_s` ("0.25 s later"), `courtier.arch_exit_behind_L`
// ("1.0 L behind her") and `courtier.arch_wilt_s` ("wilts shut ... (0.25 s"). They are read as every other
// number is: a data set that names one of them not is refused by the data's own word, and no stand-in is typed.
//
// WAITS:
// - The rider's door (O885): read guarded. Where the rider has no `carry` the knight who rides into the
//   mouth is moved by nobody and the near arch wilts shut in front of him (modules.ts, carryFree's own
//   words: "an asker that gets `undefined` moves nobody (the card's arch wilts)").
// (The role's door B5 stands, agent/boss-2 2d76efd8: `leaps` answering `{ unseen: true }` has her no target
// through that leap, "she vanishes into the near arch and comes out of the far one", l.77.)
import { TAU, cos, hypot, sin } from '../../core/math';
import { bossSignature } from '../../data/index';
import type { BossFight, Ctx, Enemy, Json, State, Tick, Vec } from '../contract/index';
import { CLOCKWISE, isHoled, touchesHoled } from '../contract/index';
import { sayBeat, sayMoment } from './beats';
import { inShape } from './lords/geometry';
import { marksmanKit, marksmanOwn } from './marksman';
import type { Leap, MarksmanSeams } from './marksman';
import { lureLines } from './marksman-la7-lure';
import { entryKeyBegins, laySignOwn, signOwn } from './role';
import type { Signature } from './role';

/** The key of fight.own this signature keeps its state under. */
export const FOLLOW_KEY = 'marksman.la7';

/** The signature's name: the sound's line reads `...|Follow Her Through|tell`. */
const NAME = 'Follow Her Through';
/** The land of its card. */
const LAND = 7;
/** The cues of the plan's sound list (game-plan/sound/cues.tsv): ids, no measures. */
const GROW = 'B292';
const STEP = 'B293';
const WILT = 'B294';
const GASP = 'B295';
const CLINK = 'B296';
const DOUBLE = 'B298';

/** The names the data is asked for the card's four numbers by (DV31). */
const MOUTH = 'courtier.arch_mouth_L';
const PASS = 'courtier.arch_pass_s';
const BEHIND = 'courtier.arch_exit_behind_L';
const WILT_S = 'courtier.arch_wilt_s';

/**
 * The search for his place round her (`placeOf`): the turn of one step, and the steps of a quarter turn.
 * Limits of this file's search, no measures of the game (role.ts, FREE_TRIES, is such another).
 */
const HOOF_STEPS = 12;
export const HOOF_STEP = TAU / (HOOF_STEPS + HOOF_STEPS + HOOF_STEPS + HOOF_STEPS);

/**
 * What the arches do, as the state keeps it. '' none; `grows` from the forming until she is out of the far
 * arch; `stands` while the near arch's mouth is open; `passes` while the knight is carried; `wilts` while
 * they wilt.
 */
export type ArchState = '' | 'grows' | 'stands' | 'passes' | 'wilts';

export type FollowOwn = {
  arch: ArchState;
  /** The near arch's middle (where she stood) and the far one's (where she comes out). */
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  /** From the near arch to the far one, a length of one; and how far behind her his exit lies, in L. */
  ux: number;
  uy: number;
  behindL: number;
  /** The tick the present state ends: `stands`, the mouth shuts; `passes`, he comes out; `wilts`, they are gone. */
  until: Tick;
  /** His exit as the door was asked for it (`passes`). */
  tx: number;
  ty: number;
  /** The catch's open stand is owed to the role's next asking. */
  caught: boolean;
  /** The Bolt Wall's strike the double string was last said of: the tick it began; -1 before the first. */
  wall: Tick;
  /** Of this fight, counted: the arches formed; the leaps played plain; the knight followed; shut in front of him; wilted unused. */
  formed: number;
  plain: number;
  followed: number;
  refused: number;
  unused: number;
  /** Of the knight's follows: those where he came out at another place than the point straight behind her. */
  aside: number;
};

/**
 * The arches for the picture and the sound: what they do (`grows` through her tell, the near arch round her
 * and the far one an outline; `travels` while she is in them, read off the role's own leap), the two
 * middles, his hoof-mark (null while they wilt), and the tick the state ends (0 while it is the role's clock).
 */
export type Arches = { state: Exclude<ArchState, ''> | 'travels'; near: Vec; far: Vec; exit: Vec | null; until: Tick };

/** The answer to the role's `leaps` where the arches formed: she is not seen through that leap (marksman.ts, MarksmanSeams.leaps). */
export type Unseen = { unseen: true };

/**
 * The rider's door as this file asks it (Contract 4, O885; modules.ts RiderModule.carryFree and carry,
 * types.ts RiderCarry): the contract's own words and shape, read guarded while the rider has none.
 */
type Carry = { to: Vec; at: Tick; safeUntil: Tick; by: number; source: string };
type Door = {
  carryFree?(state: State, ctx: Ctx, ask: Carry): boolean;
  carry?(state: State, ctx: Ctx, ask: Carry): boolean;
};

/** The card's numbers, each by its name. */
type Numbers = { openS: number; graceS: number; mouthL: number; passS: number; behindL: number; wiltS: number };

export function followOwn(fight: BossFight): FollowOwn {
  return signOwn<FollowOwn>(fight, FOLLOW_KEY);
}

/**
 * The arches as they stand, `body` the Courtier's; null while there are none.
 * PICK (l.83 "his exit point, 1.0 L behind her ... moves with her", and "so he sees where he will come out
 * before he chooses to enter": while she is still in the near arch a point behind her is no place he comes
 * out at): until she is out of the far arch the hoof-mark lies behind the far arch, where she will stand;
 * from then on behind her, wherever she is.
 * While the mouth stands, show the hoof and lit flowers only if entry would clear the landing.
 * Once accepted, keep showing the fixed destination even if a new warning appears. Writes nothing.
 */
export function archesOf(state: State, ctx: Ctx, fight: BossFight, body: Enemy): Arches | null {
  const own = followOwn(fight);
  if (own.arch === '') return null;
  const near = { x: own.x0, y: own.y0 };
  const far = { x: own.x1, y: own.y1 };
  const n = numbersOf(ctx);
  const exit = own.arch === 'wilts' ? null
    : own.arch === 'passes' ? { x: own.tx, y: own.ty }
      : own.arch === 'stands' ? clearExit(state, ctx, fight, body, own, n)
        : placeOf(state, ctx, body, n, own, far);
  const what = own.arch === 'grows' && marksmanOwn(fight).phase === 'strike' ? 'travels' : own.arch;
  return { state: what, near, far, exit, until: own.until };
}

/**
 * The point straight behind her.
 * PICK (l.83 "1.0 L behind her" names no line; key pose 1, l.86, "she turns from the far arch and sees the
 * knight come out behind her"): she comes out of the far arch facing back the way she came, so behind her
 * is beyond her on the line from the near arch through the far one.
 */
function exitOf(own: FollowOwn, her: Vec): Vec {
  return { x: her.x + own.ux * own.behindL + 0, y: her.y + own.uy * own.behindL + 0 };
}

/**
 * His exit: the place he would in truth come out at, `her` her place; null where there is none.
 * The point straight behind her where the rider's door takes it (its own free place for his body: no solid,
 * no wall of the map, inside a locked ring; modules.ts, carryFree).
 * PICK (the manager's reading names "the free place he will in truth come out at" and no rule to find it
 * where the point behind her is none; l.83 keeps him "1.0 L behind her", and her landing lies nearer the
 * ring's wall than that, kit card M3): else the nearest place AT THAT SAME LENGTH FROM HER that the door
 * takes, sought by turning round her from straight behind, a step at a time to either hand, as far as a
 * quarter turn: he comes out the card's length from her, as near behind her as the ground lets him, and
 * never before her (between her and the near arch). Of two equally near, the one a clockwise turn from
 * behind her (contract, ground.ts CLOCKWISE). Wrong toward the plain leap and the wilt only where the first
 * free place lies between two steps.
 * A rider with no such door (O885 not landed) is asked nothing: the point behind her stands.
 */
function placeOf(state: State, ctx: Ctx, body: Enemy, n: Numbers, own: FollowOwn, her: Vec): Vec | null {
  const door = ctx.modules.rider as unknown as Door;
  const takes = (to: Vec): boolean => door.carryFree?.(state, ctx, askOf(state, ctx, body, n, to)) !== false;
  const bare = exitOf(own, her);
  if (takes(bare)) return bare;
  for (let k = 1; k <= HOOF_STEPS; k += 1) {
    for (const hand of [CLOCKWISE, -CLOCKWISE]) {
      const turn = hand * k * HOOF_STEP;
      const c = cos(turn);
      const s = sin(turn);
      const to = {
        x: her.x + (own.ux * c - own.uy * s) * own.behindL + 0,
        y: her.y + (own.ux * s + own.uy * c) * own.behindL + 0,
      };
      if (takes(to)) return to;
    }
  }
  return null;
}

/** The card's numbers, each by its name in the data. */
function numbersOf(ctx: Ctx): Numbers {
  return {
    openS: ctx.data.number('courtier.arch_open_s'),
    graceS: ctx.data.number('courtier.arch_arrival_grace_s'),
    mouthL: ctx.data.number(MOUTH),
    passS: ctx.data.number(PASS),
    behindL: ctx.data.number(BEHIND),
    wiltS: ctx.data.number(WILT_S),
  };
}

/** "the whole footprint he arrives in" (l.85): the larger of his body's circle and his hurt circle (the lead's ruling of 10:34 PM MT). */
function footprint(ctx: Ctx): number {
  return Math.max(ctx.data.number('rider_body_radius_L'), ctx.data.number('rider_hurt_radius_L'));
}

/**
 * "if any mark is live or showing there" (l.85; l.84 of the card as it stands on main today, this file's
 * lines of the card reading one above it): a mark that hurts (a hazard with no `effect`: types.ts,
 * HAZARD_EFFECTS never hurt), in its tell or live, that touches his footprint at the place. A mark with a
 * hole is tested by the contract's one rule of it (shapes.ts, touchesHoled; the keeper's row O1979): the
 * floor a mark leaves unfilled is shown clear from the first frame of its tell (the same card, l.56 today,
 * of the Boggart's strip), so no mark is live or showing there, and a footprint wholly inside the hole
 * meets none; one over its edge meets the mark. Until Dec 9, 2026 the hole was filled (wholeOf), which
 * was wrong toward the wilt only.
 */
function marked(state: State, at: Vec, r: number): boolean {
  for (const h of state.hazards) {
    if (h.phase === 'spent' || h.effect !== undefined) continue;
    const shape = h.shape;
    if (isHoled(shape) ? touchesHoled(shape, at.x, at.y, r, (whole) => inShape(whole, at, r)) : inShape(shape, at, r)) return true;
  }
  return false;
}

/** "a body over `to` is the asker's to keep clear" (modules.ts, carryFree): a body that stands, touching his body's circle there. */
function crowded(state: State, ctx: Ctx, at: Vec, but: number): boolean {
  const r = ctx.data.number('rider_body_radius_L');
  for (const e of state.enemies) {
    if (e.gone || e.id === but) continue;
    if (hypot(e.pos.x - at.x, e.pos.y - at.y) < e.radius + r) return true;
  }
  return false;
}

/**
 * "or would go live inside his 0.4 s grace" (l.85), the half no mark on the floor answers: a mark not yet
 * showing. Every mark of hers shows for its tell before it is live, so none that is not showing now can be
 * live before her shortest tell has run: the half holds while that tell is longer than his pass and his
 * grace together. Where the data makes it no longer, the arches are never safe.
 * (The first loop's longer tells, role.ts tellSeconds, are not counted: wrong toward the wilt only.)
 */
function unseenInTime(ctx: Ctx, strong: boolean, n: Numbers): boolean {
  const kit = marksmanKit(ctx.data, LAND);
  const tells = [kit.fan.tellS, kit.burst.tellS, kit.fallback.tellS];
  if (strong) tells.push(kit.wall.tellS);
  return ctx.ticks(Math.min(...tells)) <= ctx.ticks(n.passS) + ctx.ticks(n.graceS);
}

/** The check of l.85 at a place: no mark that hurts, no body, and none that could come in time. `but`: a body not asked (-1: every body). */
function clear(state: State, ctx: Ctx, fight: BossFight, n: Numbers, at: Vec, but: number): boolean {
  return !marked(state, at, footprint(ctx)) && !crowded(state, ctx, at, but) && !unseenInTime(ctx, marksmanOwn(fight).strong, n);
}

/** The same candidate and footprint check for the standing arch's invitation and actual entry. */
function clearExit(state: State, ctx: Ctx, fight: BossFight, body: Enemy, own: FollowOwn, n: Numbers): Vec | null {
  const to = placeOf(state, ctx, body, n, own, body.pos);
  return to !== null && clear(state, ctx, fight, n, to, -1) ? to : null;
}

/** What the door is asked: where he comes out, when, until when he is safe, by whom, and the data's word of the move. */
function askOf(state: State, ctx: Ctx, body: Enemy, n: Numbers, to: Vec): Carry {
  const at = state.clock.tick + Math.max(1, ctx.ticks(n.passS));
  return { to: { x: to.x, y: to.y }, at, safeUntil: at + ctx.ticks(n.graceS), by: body.id, source: bossSignature(body.body).name };
}

/** The sound of a wilting arch (B294): named here, at one place, for the fight's wilts and the entry's. */
function sayWilt(ctx: Ctx, body: Enemy): void {
  sayMoment(ctx, body, WILT);
}

/** The arches wilt (B294), over the card's time; then they are gone. */
function wilt(state: State, ctx: Ctx, body: Enemy, own: FollowOwn, n: Numbers): void {
  sayWilt(ctx, body);
  own.arch = 'wilts';
  own.until = state.clock.tick + ctx.ticks(n.wiltS);
}

/**
 * A Fall Back has locked (marksman.ts, startFallback): the arches form, or the kit's plain leap is played.
 * "the far arch never opens under a live mark (if it would, the arches do not form and the kit's plain leap
 * is used)" (l.85).
 * PICK (the line names "a live mark" at the forming, and "live or showing" at the entry; the lead's ruling
 * of 10:34 PM MT has one check, "at the forming and again at the entry"): the forming's check is the
 * entry's own, over his footprint at the far arch's middle and at his exit by it (`placeOf`). Wrong toward the plain
 * leap only. Her own body is not asked of the forming: she stands in the near arch then.
 * PICK (l.83 draws his exit "from the moment the arches form"): where the rider's door takes no place of
 * his round the far arch (`placeOf`), no arches form: no hoof-mark is drawn where no knight can come out.
 * A leap of no length (a solid at her back, marksman.ts leapShare) forms none: the two arches would be one.
 * Arches that still wilt when a Fall Back locks are gone with it: this Fall Back's own stand or none.
 */
function forming(state: State, ctx: Ctx, fight: BossFight, body: Enemy, leap: Leap): Unseen | null {
  const own = followOwn(fight);
  const n = numbersOf(ctx);
  own.arch = '';
  const length = hypot(leap.to.x - leap.from.x, leap.to.y - leap.from.y);
  if (length <= 0) {
    own.plain += 1;
    return null;
  }
  own.x0 = leap.from.x + 0;
  own.y0 = leap.from.y + 0;
  own.x1 = leap.to.x + 0;
  own.y1 = leap.to.y + 0;
  own.ux = (leap.to.x - leap.from.x) / length + 0;
  own.uy = (leap.to.y - leap.from.y) / length + 0;
  own.behindL = n.behindL;
  const exit = placeOf(state, ctx, body, n, own, leap.to);
  if (exit === null || !clear(state, ctx, fight, n, leap.to, body.id) || !clear(state, ctx, fight, n, exit, body.id)) {
    own.plain += 1;
    return null;
  }
  own.arch = 'grows';
  own.until = 0;
  own.formed += 1;
  sayBeat(ctx, body, NAME, 'none', 'tell', { x: own.x0, y: own.y0 });
  return { unseen: true };
}

/**
 * The knight is in the near arch's mouth: "The check is made again at the moment the knight rides into the
 * near arch, on his exact exit point 1.0 L behind her and the whole footprint he arrives in" (l.85): on the
 * place the hoof-mark shows on this tick (`placeOf`, the manager's reading). Clear, the rider's door is
 * asked, once, to that place; where it takes him, he is on his way. Else "the near arch wilts shut in
 * front of him ... and he simply rides on".
 */
function enter(state: State, ctx: Ctx, fight: BossFight, body: Enemy, own: FollowOwn, n: Numbers): void {
  const to = clearExit(state, ctx, fight, body, own, n);
  const door = ctx.modules.rider as unknown as Door;
  if (to !== null) {
    const ask = askOf(state, ctx, body, n, to);
    if (door.carry?.(state, ctx, ask) === true) {
      const bare = exitOf(own, body.pos);
      if (hypot(to.x - bare.x, to.y - bare.y) > 0) own.aside += 1;
      own.arch = 'passes';
      own.until = ask.at;
      own.tx = to.x;
      own.ty = to.y;
      return;
    }
  }
  own.refused += 1;
  wilt(state, ctx, body, own, n);
}

/**
 * Every tick, before the role's own step (beat.ts, BeatSeams.tick): the arches' clock.
 * PICK (l.83 "while it stands"; l.82 has the near arch stand "for `courtier.arch_open_s` = 1.5 s after she
 * comes out", and through her tell she stands in it herself): its mouth is open from the tick she is out of
 * the far arch, for the card's time, and not before.
 * PICK (l.83 "rides into the near arch's mouth (within 0.5 L of its centre)" names no test): his ground
 * point within the mouth's measure of the arch's middle, on a tick the mouth is open; a knight who stands
 * there when it opens has ridden into it.
 */
function watch(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
  const own = followOwn(fight);
  const hers = marksmanOwn(fight);
  const tick = state.clock.tick;
  // B298: the first tick the Bolt Wall's strike is seen under way (this seam runs before the role's step:
  // the tick after it began; a strike is never held, role.ts `held`, so its `from` names it).
  if (hers.phase === 'strike' && hers.attack === 'wall' && own.wall !== hers.from) {
    own.wall = hers.from;
    sayMoment(ctx, body, DOUBLE);
  }
  if (own.arch === '') return;
  const n = numbersOf(ctx);
  if (own.arch === 'grows') {
    const falls = hers.attack === 'fallback' && (hers.phase === 'tell' || hers.phase === 'strike');
    // A Fall Back broken off (a Rise again, marksman.ts `rest`): nobody comes out of the far arch.
    if (!falls) return wilt(state, ctx, body, own, n);
    // The role's strike of a Fall Back ends on the tick she is out (marksman.ts, `until`); no tell and no
    // strike is ever held (role.ts, `held`).
    if (hers.phase === 'tell' || tick < hers.until) return;
    own.arch = 'stands';
    own.until = tick + ctx.ticks(n.openS);
  }
  switch (own.arch) {
    case 'stands':
      if (tick >= own.until) {
        own.unused += 1;
        return wilt(state, ctx, body, own, n);
      }
      if (hypot(state.rider.pos.x - own.x0, state.rider.pos.y - own.y0) <= n.mouthL) enter(state, ctx, fight, body, own, n);
      return;
    case 'passes':
      if (tick < own.until) return;
      // He comes out (the rider's door has put him there in its own step, before the boss's): she is caught.
      own.caught = true;
      own.followed += 1;
      sayMoment(ctx, body, GASP, CLINK);
      return wilt(state, ctx, body, own, n);
    default:
      if (tick >= own.until) own.arch = '';
  }
}

/** The signature, for the role's table (roles.ts, the roles' agent's). */
export function followHerThrough(): Signature<MarksmanSeams> {
  return {
    land: LAND,
    role: 'Marksman',
    name: NAME,
    key: FOLLOW_KEY,
    seams: {
      begin(_state, _ctx, fight) {
        const own: FollowOwn & Record<string, Json> = {
          arch: '', x0: 0, y0: 0, x1: 0, y1: 0, ux: 0, uy: 0, behindL: 0, until: 0, tx: 0, ty: 0, caught: false, wall: -1,
          formed: 0, plain: 0, followed: 0, refused: 0, unused: 0, aside: 0,
        };
        laySignOwn(fight, FOLLOW_KEY, own);
      },

      /**
       * The arch of her entry (the map of the shared entry sound, game-plan/sound/coverage.tsv: "Lantern
       * Courtier (LA7) [its own] with vine_arch_grow at entry key 1 (line 67) and vine_arch_step at entry
       * key 2 (line 67) and vine_arch_wilt at entry key 3 (line 67)"; cues.tsv, vine_arch_wilt: "and at
       * Entry key 3 (line 67)"; game-plan/SOUND.md l.150: "A prop that a card's Entry line draws sounds at
       * entry, with its key pose, whether or not the same sound is a tell later"): each said once, on the
       * first tick of its key, both forms'. The sounds alone: no arch stands in this file's state through
       * the entry, nothing is laid and nobody is carried.
       */
      entry(state, ctx, fight, body) {
        const tick = state.clock.tick;
        const from = marksmanOwn(fight).from;
        if (entryKeyBegins(ctx, GROW, tick, from)) sayMoment(ctx, body, GROW);
        if (entryKeyBegins(ctx, STEP, tick, from)) sayMoment(ctx, body, STEP);
        if (entryKeyBegins(ctx, WILT, tick, from)) sayWilt(ctx, body);
      },


      tick: watch,

      leaps: forming,

      /**
       * The land table's row of her Tracking Burst, the Lure Bolts (l.76: "Three curved Bolt lines ...
       * `marksman.burst.line_shape` = arc"): the role's table hands one signature a land, so the answer to
       * the role's `lines` is handed on here. The maker is the roles' builder's (marksman-la7-lure.ts): it
       * answers for a burst of a body whose card names the arc and null for all else, and it keeps no state.
       * Follow Her Through itself lays no line.
       */
      lines: lureLines,

      /**
       * "She is caught: she whirls, her mask slips, and she stands open for `courtier.caught_open_s`"
       * (l.83): owed from the tick he comes out, answered once, to the role's first asking (it asks on
       * every tick but those of an opening, a beat and a leap: marksman.ts, MarksmanSeams.staggers).
       * "The loop goes on from where it was": the role's own rule of a stagger (what follows the attack
       * broken off follows the stand).
       */
      staggers(_state, ctx, fight) {
        const own = followOwn(fight);
        if (!own.caught) return null;
        own.caught = false;
        return { openS: ctx.data.number('courtier.caught_open_s') };
      },
    },
  };
}
