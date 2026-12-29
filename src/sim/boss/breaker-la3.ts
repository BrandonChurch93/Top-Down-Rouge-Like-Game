// Bellside Sinkhole: the signature of the Bell-Diver Colossus, the Breaker of Blighted Mire (land 3).
// Its card: game-plan/boss-cards/LA3-blighted-mire.md l.31 to l.36.
//
//   Sees    (l.32) "At B2 lock, a neutral dashed outline under the attack ring shows a later solid sinkhole
//                   and picks a clear lip on the bell-arm side. Hear a low suck under the full 1.0 s kit
//                   tell plus first-loop extension."
//   Happens (l.33) "The warned B2 does its regular Heavy hit. When it ends, a harmless solid disk of radius
//                   2 L remains fixed for `colossus.sinkhole.life_s` = 4.0 s; a dark spiral shows no
//                   footing. Settling knees stay outside it. The selected lip is outside the disk and stays
//                   passable."
//   Can do  (l.34) "Dodge toward the bell side, circle the lip and close from outside, as the visor starts
//                   to follow. If the rider reaches the marked `colossus.sinkhole.lip_width_L` = 1.5 L-wide
//                   arc during the B2 open recovery, the Colossus tips the heavy bell after him, catching
//                   its rim. ... `colossus.sinkhole.open_s` = 2.2 s total B2 recovery from impact, instead
//                   of 1.2 s."
//   Never   (l.35) "No suction on the rider, no contact damage after B2 and no sudden hole at the rider's
//                   feet. Skip the special rim if the reachable outside arc cannot fit; use plain B2."
//
// What it gives the frame (breaker.ts, BreakerSeams): at the lock of the Overhead Smash it picks the lip, or
// none; as the strike ends it has the field lay the disk for its time (the contract's field.raise: a solid
// that blocks and never hurts); through the open recovery it watches for the rider on the lip and, once,
// makes the recovery as long as the card says.
//
// The disk is the field's barrier and the lip is neutral ground: nothing of either is a hazard. The picture
// reads the rim and the lip from this signature's state (fight.own['breaker.la3']: shown, x, y, r, lip, half,
// reached) until the contract carries a word for a signature's neutral ground.
//
// Every number is read by its name from src/data/ or off the kit's own mark. No number of the game is typed here.
import { atan2, cos, hypot, sin } from '../../core/math';
import { firstHit, RIDER_PASSING, solidCircle, solidGap, solidsOf } from '../contract/index';
import type { BossFight, SolidShape, Vec } from '../contract/index';
import type { BreakerSignature } from './breaker';
import { laySignOwn, signOwn } from './role';

/** The key of fight.own this signature keeps its state under. */
export const BELLSIDE_SINKHOLE_KEY = 'breaker.la3';

/** The frame's code name of the Overhead Smash, card B2 (breaker.ts, BreakerNow.attack). */
const SMASH = 'smash';

export type SinkholeOwn = {
  /** True from the lock of a Smash whose rim is offered to the end of that Smash's recovery. */
  shown: boolean;
  /** The disk: the Smash's own ring, locked with it. */
  x: number;
  y: number;
  r: number;
  /** The lip: the bearing of its middle from the disk's middle, in radians, and half its width as an angle. */
  lip: number;
  half: number;
  /** True once the rider reached the lip in this Smash's recovery. */
  reached: boolean;
  /**
   * The field's id of the disk while it stands, absent with none (a barrier's id of the real field is
   * under zero, src/sim/field/barriers.ts, nextId; so no number says none: the lead's ruling of Dec 7, 2026,
   * 1:43 PM MT); and the tick it ends.
   */
  solid?: number;
  until: number;
  /**
   * The disks laid before that one that still stood as it was laid, each with the field's id and the tick it
   * ends; absent with none, and so in every fight where each disk has ended before the next is laid.
   */
  earlier?: { solid: number; until: number }[];
};

export function sinkholeOwn(fight: BossFight): SinkholeOwn {
  return signOwn<SinkholeOwn>(fight, BELLSIDE_SINKHOLE_KEY);
}

const TURN = Math.PI * 2;
const QUARTER = Math.PI / 2;

/** An angle brought into (-pi, pi]. */
function wrap(a: number): number {
  let r = a % TURN;
  if (r > Math.PI) r -= TURN;
  if (r <= -Math.PI) r += TURN;
  return r;
}

/** Bellside Sinkhole, for the frame of the Breaker. */
export function bellsideSinkhole(): BreakerSignature {
  const none = (): SinkholeOwn => ({ shown: false, x: 0, y: 0, r: 0, lip: 0, half: 0, reached: false, until: 0 });
  return {
    land: 3,
    role: 'Breaker',
    name: 'Bellside Sinkhole',
    key: BELLSIDE_SINKHOLE_KEY,
    seams: {
      begin(_state, _ctx, fight) {
        laySignOwn(fight, BELLSIDE_SINKHOLE_KEY, none());
      },
      locked(state, ctx, fight, boss, now, mark) {
        const own = sinkholeOwn(fight);
        own.shown = false;
        own.reached = false;
        const ring = fight.ring;
        if (now.attack !== SMASH || mark.shape.kind !== 'circle' || !ring) return;
        // The disk is the attack ring itself (l.32 "a neutral dashed outline under the attack ring shows a
        // later solid sinkhole"): its radius, the card's "radius 2 L" (l.33), is card B2's own.
        const { x, y, r } = mark.shape;
        // PICK (l.32 "picks a clear lip on the bell-arm side" names a side of the body and neither which arm
        // carries the bell nor where on the rim the lip lies): the bell arm is the Colossus's right, and the
        // lip's middle is the rim's point straight to that side of the disk's middle, a quarter turn round
        // the rim from where the Colossus stands. On a ground whose y grows down, right of a bearing is a
        // quarter turn on from it. To undo: the sign of the quarter turn.
        const facing = atan2(y - boss.pos.y, x - boss.pos.x);
        const straight = wrap(facing + QUARTER);
        // PICK (l.34 "the marked `colossus.sinkhole.lip_width_L` = 1.5 L-wide arc" does not say how the width
        // is measured): along the rim, so the arc spans the width over the radius as an angle.
        const half = ctx.data.number('colossus.sinkhole.lip_width_L') / 2 / r;
        // PICK (l.35 "Skip the special rim if the reachable outside arc cannot fit; use plain B2" names no
        // measure of the fit): the arc fits when a rider's body can stand against the rim along the whole of
        // it: at its two ends and its middle he is inside the ring wall, and no solid meets his body between
        // them, nor does the Colossus's own body where it stands at the lock. Where no lip fits the Smash is
        // the plain one: no rim, no lip and no disk after it.
        const body = ctx.data.number('rider_body_radius_L');
        const at = (a: number): Vec => ({ x: x + cos(a) * (r + body), y: y + sin(a) * (r + body) });
        const solids = solidsOf(state);
        const fits = (lip: number): boolean => {
          const spots = [at(lip - half), at(lip), at(lip + half)];
          if (spots.some((p) => hypot(p.x - ring.x, p.y - ring.y) > ring.r - body)) return false;
          for (let i = 1; i < spots.length; i++) {
            const a = spots[i - 1]!;
            const b = spots[i]!;
            if (firstHit(solids, a.x, a.y, b.x, b.y, body) !== null) return false;
            // His way between the two spots as a shape of the contract, asked for its gap to the Colossus.
            const way: SolidShape = { kind: 'capsule', x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, hx: (b.x - a.x) / 2, hy: (b.y - a.y) / 2, r: body };
            if (solidGap(way, boss.pos.x, boss.pos.y, boss.radius) < 0) return false;
          }
          return true;
        };
        // PICK, A WORKING ONE (J 120; the keeper's row O2624 of rev 239 and the lead's bb25 of Dec 10, 2026,
        // 3:22 AM MT, "the middle of the lip sought along the bell-arm half of the rim"; l.32 "picks a clear
        // lip on the bell-arm side" says "picks" and names no one place of that side). The fault: the lip was
        // tried at the one place straight to the bell-arm side, so a wall or a prop on that one place left
        // the Smash plain with clear rim beside it. The lip's middle is sought along the bell-arm half of the
        // rim: first straight to that side, as before, so a rim that was offered lies where it lay; then
        // turned off it by even steps no more than one rider_body_radius_L of rim apart, the smallest turn
        // first, as far as the whole arc stays on the bell-arm half. Of the two places of one turn the one
        // whose middle lies nearer the ring's middle is tried first (the more floor about it), and where they
        // lie alike the one turned toward where the Colossus stands. The first that fits is the lip. The
        // Colossus's body is asked for here since a lip turned toward it can lie under its feet; straight to
        // the side it is never in the way. To undo: the list of the one place, `straight` alone.
        const most = QUARTER - half;
        const steps = most > 0 ? Math.ceil((most * r) / body) : 0;
        const inward = (a: number): number => hypot(x + cos(a) * r - ring.x, y + sin(a) * r - ring.y);
        let lip: number | null = fits(straight) ? straight : null;
        for (let i = 1; lip === null && i <= steps; i++) {
          const turn = (most * i) / steps;
          const toward = wrap(straight + turn);
          const onward = wrap(straight - turn);
          const two = inward(onward) < inward(toward) ? [onward, toward] : [toward, onward];
          for (const a of two) {
            if (fits(a)) {
              lip = a;
              break;
            }
          }
        }
        if (lip === null) return;
        own.shown = true;
        own.x = x;
        own.y = y;
        own.r = r;
        own.lip = lip;
        own.half = half;
      },
      struck(state, ctx, fight, boss, now) {
        const own = sinkholeOwn(fight);
        if (now.attack !== SMASH || !own.shown) return;
        // "When it ends, a harmless solid disk ... remains fixed for `colossus.sinkhole.life_s`" (l.33). The
        // field lays it and takes it off (the contract's S1); a knight or a body that stands in it as it is
        // laid passes it until he is once clear (l.35 "no sudden hole at the rider's feet").
        // PICK (ENEMIES-bosses.md l.161, "When a boss dies, everything it made is cleared at once", names every
        // thing and not the last one; the lead's bb119 (2) of Dec 13, 2026, 1:41 AM MT leaves it to this seat):
        // the frame keeps the id of every disk that still stands, not of the last alone, so that a disk laid
        // while an earlier one stands does not hide it from the death. As the data stands the next disk is
        // laid after the one before has ended (tests/sim/boss/sinkhole-two-disks.test.ts), and then nothing is
        // kept here. To undo: take out the four lines under this comment and the loop over `earlier` in `over`.
        const tick = state.clock.tick;
        const stand = (own.earlier ?? []).filter((disk) => tick < disk.until);
        if (own.solid !== undefined && tick < own.until) stand.push({ solid: own.solid, until: own.until });
        if (stand.length > 0) own.earlier = stand;
        else delete own.earlier;
        own.until = state.clock.tick + ctx.ticks(ctx.data.number('colossus.sinkhole.life_s'));
        const laid = ctx.modules.field.raise?.(state, ctx, {
          shape: solidCircle(own.x, own.y, own.r), until: own.until, owner: 'boss', ownerId: boss.id, passUntilClear: true, what: 'disk',
        });
        // A field that lays none holds no disk: the id is whatever number the field gave, of either sign.
        if (laid === undefined) delete own.solid;
        else own.solid = laid;
      },
      recovering(state, ctx, fight, _boss, now) {
        const own = sinkholeOwn(fight);
        if (now.attack !== SMASH || !own.shown || own.reached) return null;
        // A rider caught under the landing passes through the rim on the
        // way out. Only closing from outside can hook the bell (l.34).
        if (state.field.barriers?.some(b => b.id === own.solid && b.passing?.includes(RIDER_PASSING))) return null;
        // PICK (l.34 "If the rider reaches the marked ... arc" names no measure of reaching): he reaches it
        // when his body touches the rim from outside within the arc: his place is no nearer the disk's middle
        // than the rim, no farther than the rim and rider_body_radius_L, and its bearing lies in the arc.
        // THE TOUCH IS MEASURED AS THE FIELD HOLDS HIM (J 112; the fault: the bound was the bare sum of the
        // rim and his body, and the field's solid disk holds a knight who closes on it AT that sum to the
        // last digit, on either side of it; the reach hung on that digit, and at ten of forty-eight places
        // across the arc a knight held against the disk had not reached the lip). His body touches the rim
        // where it is not clear of the disk by more than the rounding of the sums that put a body on an
        // edge: the contract's own measure of that rounding (solids.ts, liesInSolid: the machine's step of a
        // number, on the size of the places summed), its sum set down here by its side, since the contract
        // gives it only as "lies in". No number of the game.
        const rider = state.rider.pos;
        const body = ctx.data.number('rider_body_radius_L');
        const away = hypot(rider.x - own.x, rider.y - own.y);
        const size = Math.abs(rider.x) + Math.abs(rider.y) + own.r + body;
        const rounding = Number.EPSILON * (1 + size) * (1 + size);
        if (away < own.r || solidGap(solidCircle(own.x, own.y, own.r), rider.x, rider.y, body) > rounding) return null;
        if (Math.abs(wrap(atan2(rider.y - own.y, rider.x - own.x) - own.lip)) > own.half) return null;
        own.reached = true;
        // PICK (l.34 "`colossus.sinkhole.open_s` = 2.2 s total B2 recovery from impact, instead of 1.2 s"):
        // the time runs from the recovery's first tick, as the 1.2 s of card B2 that it stands in place of.
        return { totalS: ctx.data.number('colossus.sinkhole.open_s') };
      },
      // The Smash's recovery is over: the lip is no longer marked. The disk stands to its own time.
      after(_state, _ctx, fight, _boss, now) {
        if (now.attack === SMASH) sinkholeOwn(fight).shown = false;
        return null;
      },
      // PICK (LR34 "every tell and strike of its own is spent" names no lasting harmless thing): a Rise again
      // takes the lip's mark off and leaves the disk to its time: it is neither a tell nor a strike, and it
      // hurts nobody.
      rose(_state, _ctx, fight) {
        const own = sinkholeOwn(fight);
        own.shown = false;
        own.reached = false;
      },
      // What the boss made leaves the field with it (ENEMIES-bosses.md l.161, "When a boss dies, everything it
      // made is cleared at once"): the disk too. No word is said at its end: the card's death, l.22, names
      // no end of the disk, and "cleared" is no sinking and no break, so R181's default stands.
      over(state, ctx, fight) {
        const own = sinkholeOwn(fight);
        for (const disk of own.earlier ?? []) {
          if (state.clock.tick < disk.until) ctx.modules.field.lower?.(state, ctx, disk.solid);
        }
        delete own.earlier;
        if (own.solid !== undefined && state.clock.tick < own.until) ctx.modules.field.lower?.(state, ctx, own.solid);
        delete own.solid;
        own.shown = false;
      },
    },
  };
}
