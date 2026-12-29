// Thorn Stakes: the signature of the Briar Huntmistress, the Marksman of the Blackwood Weald (land 2).
// Its card: game-plan/boss-cards/LA2-blackwood-weald.md l.58 to l.64.
//
//   Sees    (l.59) "Two marked M1 end points can grow hooked stakes if both darts miss. At lock a pale sprout
//                   breaks the floor at each end and the rising stakes pull a visible thin vine between them
//                   ... Sound: string creak over M1's full 0.9 s tell, with the usual first-loop extension."
//   Happens (l.60) "`huntmistress.stake_count` = 2 max, `huntmistress.stake_diameter_L` = 0.35 L,
//                   `huntmistress.stake_life_s` = 4.0 s. Stakes are solid; the neutral, passable vine is not.
//                   No damage or slow from either. Keep the reachable gap away from the stakes. Only one
//                   tether can exist."
//   Can do  (l.61) "Circle to the far side of the tether to bait the next M2 shot into cutting it. ... Only
//                   offer the tether if it can last into M2's first shot and a legal aiming and exit route
//                   fits at lock. If that shot intersects the vine, its recoil yanks the upper bow limb down
//                   ... `huntmistress.stake_open_s` = 1.4 s, replacing the M2 recovery after it finishes. A
//                   shot that cut the thread still travels to its normal endpoint."
//   Never   (l.62) "No solid stake without the full endpoint cue. The twisted bow never cuts a warned
//                   sequence short or adds damage. If a clean cross-shot cannot be reserved, use plain M1."
//   The stronger form (l.63): "M4 above follows M2 before the second M1; the two strings release the whole
//                   warned wall together": the kit's own slot and the kit's own wall; nothing is changed.
//
// What it gives the role (marksman.ts, MarksmanSeams): at a Briar Fan's lock the two sprouts and the vine
// between them, neutral marks (`lines`, kept once the lines have locked: `locked`, where the string's creak
// is said); when the two reserved darts have flown and both missed, the two stakes, solids of the field for
// their life, and the tether between them (`flown`); when a shot of the Drawn Thorn Burst has flown across
// the tether, the tether cut (`flown`); at the Burst's end the opening in its recovery's place (`recovers`).
// Its state: the sprouts' places, whether they are offered and reserved, the darts that flew and missed, the
// stakes' solids and their end, whether the tether stands, whether the opening is earned.
// It lays no hazard: a stake blocks and never hurts (the field's barrier), the vine is no mark that hurts.
//
// THE STAKES' PLACE. RULED BUILD-41B 3 (the manager, by the lead's mail of Dec 4, 2026, 1:12 AM MT: the pick
// STANDS, no number is moved). It was THE LEAD'S PICK (mails of Dec 3, 2026, 8:42 and 8:54 PM MT; l.59 "Two marked M1
// end points", with card M1's lines "reaching the ring wall", ENEMIES-bosses.md l.315, puts the end point on
// the wall and says no more; gone to the manager; one rule with the Mire's pool, marksman-la3.ts): a stake
// stands inside the ring with its edge at its line's end, its centre `STAKE_CENTRE_IN` radii of its own in
// from the end along the line. The other reading (the centre on the wall) is that one number's change, to none.
//
// WAITS (the roles' owner's; SIGNS A's list of Dec 3, 2026, A1: a way-out check that counts a solid not yet
// raised. The frame's half is built: `Frame.wayOut` takes the solids a mark will raise, `raised`, role.ts.
// The Marksman's role hands it none and has no seam by which a signature names them, as the Bombardier's
// `raises` is): "a legal aiming and exit route fits at lock" (l.61) and "Keep the reachable gap away from
// the stakes" (l.60): the ring check below rules out an unreachable far side, not other obstacles.
// The stakes are raised so that a body they rise under passes
// until it is clear (kit/addenda/008: no body is pinned), and they stand at the wall.
// The fight's end and a Rise again (the roles' owner's door `ended`, marksman.ts; A7 of the same list): the
// stakes are lowered and the tether is gone on that tick (`ended`).
//
// Every number is read by its name from src/data/. No number of the game is typed here.
import { hypot } from '../../core/math';
import { solidCircle } from '../contract/index';
import type { BossFight, Json, Shape, Tick } from '../contract/index';
import { sayBeat, sayMoment } from './beats';
import { marksmanKit, marksmanOwn } from './marksman';
import type { Bolt, MarksmanSeams } from './marksman';
import { laySignOwn, signOwn, tellSeconds } from './role';
import type { Signature } from './role';

/** The key of fight.own this signature keeps its state under. */
export const THORN_STAKES_KEY = 'marksman.la2';

/** The name on the land card (l.58). */
export const THORN_STAKES = 'Thorn Stakes';

/** The Blackwood Weald. */
const LAND = 2;

/**
 * How many of its own radii a stake's centre lies in from its line's end, along the line (THE STAKES' PLACE,
 * above): one, the stake inside the ring with its edge at the line's end; none would be the centre on the wall.
 */
export const STAKE_CENTRE_IN = 1;

/** The vine is a line: the card names it thin and names no width (l.59). */
const NO_WIDTH = 0;

/**
 * A stake's place, and the field's solid once it has risen (absent before, and where the field lays none: a
 * barrier's id of the real field is under zero, src/sim/field/barriers.ts, nextId; so no number says none: the
 * lead's ruling of Dec 7, 2026, 1:43 PM MT).
 */
export type Stake = { x: number; y: number; solid?: number };

export type ThornOwn = {
  /** True from a fan's `lines` that offered the sprouts to that fan's lock, or to the next fan's `lines`. */
  offered: boolean;
  /** True from the lock of a fan whose sprouts are shown to the end of its reserved darts' flight. */
  reserved: boolean;
  /** How many reserved darts have flown, and how many of them missed. */
  flew: number;
  missed: number;
  /** The numbers of the reserved lines among the fan's. */
  lines: number[];
  /** The sprouts' places; once the stakes have risen, their solids. */
  stakes: Stake[];
  /** True while the tether stands between the risen stakes: from their rise to its cut or their life's end. */
  tether: boolean;
  /** The tick the stakes' life ends. */
  until: Tick;
  /** True from the cut of the tether to the end of that Burst. */
  earned: boolean;
  /** Fraction along the vine cut by the completed shot, not a later lock. */
  snap?: { tick: Tick; along: number };
};

export function thornOwn(fight: BossFight): ThornOwn {
  return signOwn<ThornOwn>(fight, THORN_STAKES_KEY);
}

/** Where the shot crosses the vine, including either end but not collinear travel. */
export function thornCrossing(a: Bolt, b: Bolt): number | undefined {
  const side = (px: number, py: number, qx: number, qy: number, rx: number, ry: number) => (qx - px) * (ry - py) - (qy - py) * (rx - px);
  const d1 = side(b.x0, b.y0, b.x1, b.y1, a.x0, a.y0);
  const d2 = side(b.x0, b.y0, b.x1, b.y1, a.x1, a.y1);
  const d3 = side(a.x0, a.y0, a.x1, a.y1, b.x0, b.y0);
  const d4 = side(a.x0, a.y0, a.x1, a.y1, b.x1, b.y1);
  if (d1 * d2 > 0 || d3 * d4 > 0 || d3 === d4) return;
  return d3 / (d3 - d4);
}

/** Thorn Stakes, for the Marksman's role: `marksman(frame, [thornStakes()])`. */
export function thornStakes(): Signature<MarksmanSeams> {
  return {
    land: LAND,
    role: 'Marksman',
    name: THORN_STAKES,
    key: THORN_STAKES_KEY,
    seams: {
      begin(_state, _ctx, fight) {
        const own: ThornOwn & Record<string, Json> = { offered: false, reserved: false, flew: 0, missed: 0, lines: [], stakes: [], tether: false, until: 0, earned: false };
        laySignOwn(fight, THORN_STAKES_KEY, own);
      },

      /**
       * Sees (l.59): at a Briar Fan's lock "a pale sprout breaks the floor at each end and the rising stakes
       * pull a visible thin vine between them": three neutral marks, a circle of the stake's size at each of
       * the two end points and the vine between their middles, for the fan's whole tell (the role keeps a
       * neutral mark to the recovery). The fan's lines are the kit's own.
       * PICK (l.59 "Two marked M1 end points" names no lines): the fan's first line and its last, the two at
       * its edges: the widest tether the fan can hold.
       * PICK (l.59 "a visible thin vine" names no width): a line of no width.
       * "Only one tether can exist" (l.60): none is offered while stakes stand.
       * "Only offer the tether if it can last into M2's first shot" (l.61), "If a clean cross-shot cannot be
       * reserved, use plain M1" (l.62).
       * PICK (l.61 names no reckoning of "can last"): offered when the Burst is the loop's next attack (the
       * fan is the loop's first, marksman.ts) and the stakes' life is no shorter than what lies between the
       * darts' arrival and the Burst's first shot by the cards: the fan's recovery, the land's rest and the
       * first line's tell (the first loop's extra with it).
       * PICK (the card names no case for a fan of fewer lines than the stakes' count, or for two end points
       * nearer than a stake is across): the plain fan.
       */
      lines(state, ctx, fight, body, attack, nth, lines) {
        const own = thornOwn(fight);
        // A Burst that begins has cut nothing yet (one broken off after its cut leaves nothing earned).
        if (attack === 'burst' && nth === 0) own.earned = false;
        if (attack !== 'fan') return null;
        own.offered = false;
        own.reserved = false;
        if (state.clock.tick < own.until) return null;
        const loop = marksmanOwn(fight);
        const kit = marksmanKit(ctx.data, LAND);
        const count = ctx.data.number('huntmistress.stake_count');
        if (loop.step !== 0 || lines.length < count) return null;
        const rest = ctx.data.numbers('boss_rest_by_land_s')[LAND - 1] ?? 0;
        if (ctx.data.number('huntmistress.stake_life_s') < kit.fan.recoveryS + rest + tellSeconds(ctx.data, loop, kit.burst.tellS)) return null;
        const radius = ctx.data.number('huntmistress.stake_diameter_L') / 2;
        // The reserved lines: the first, the last, and where the count is more, those between at even steps.
        const nths: number[] = [];
        for (let k = 0; k < count; k++) nths.push(count > 1 ? Math.floor((k * (lines.length - 1)) / (count - 1)) : 0);
        const stakes: Stake[] = [];
        for (const at of nths) {
          const line = lines[at]!;
          const long = hypot(line.x1 - line.x0, line.y1 - line.y0);
          if (long < (STAKE_CENTRE_IN + 1) * radius) return null;
          const back = (STAKE_CENTRE_IN * radius) / long;
          stakes.push({ x: line.x1 - (line.x1 - line.x0) * back, y: line.y1 - (line.y1 - line.y0) * back });
        }
        for (let k = 1; k < stakes.length; k++) {
          const a = stakes[k - 1]!, b = stakes[k]!;
          const span = hypot(b.x - a.x, b.y - a.y);
          if (span < 2 * radius) return null;
          // Project the ring onto the vine normal facing down the fan.
          // A tangent leaves no room for the rider's centre on the far side.
          const ring = fight.ring;
          if (ring) {
            const nx = b.y - a.y, ny = a.x - b.x;
            const forward = Math.sign(nx * (state.rider.pos.x - body.pos.x) + ny * (state.rider.pos.y - body.pos.y));
            const offset = forward * (nx * (a.x - ring.x) + ny * (a.y - ring.y));
            if (offset >= span * (ring.r - ctx.data.number('rider_body_radius_L'))) return null;
          }
        }
        own.offered = true;
        delete own.snap;
        own.lines = nths;
        own.stakes = stakes;
        const also: { shape: Shape; class: null }[] = stakes.map((s) => ({ shape: { kind: 'circle', x: s.x, y: s.y, r: radius }, class: null }));
        for (let k = 1; k < stakes.length; k++) {
          also.push({ shape: { kind: 'capsule', x0: stakes[k - 1]!.x, y0: stakes[k - 1]!.y, x1: stakes[k]!.x, y1: stakes[k]!.y, r: NO_WIDTH }, class: null });
        }
        return { lines, also };
      },

      /**
       * The fan locked (it has a way out): its sprouts are shown and its darts reserved. A fan the role swaps
       * says nothing here. "Sound: string creak over M1's full 0.9 s tell, with the usual first-loop
       * extension" (l.59; game-plan/sound/cues.tsv l.398, B086, "warning (tell) of Thorn Stakes"): the
       * signature lays no hazard, so it says its own tell, to the tick the fan's tell ends.
       */
      locked(state, ctx, fight, body, attack) {
        if (attack !== 'fan') return;
        const own = thornOwn(fight);
        own.reserved = own.offered;
        own.offered = false;
        own.flew = 0;
        own.missed = 0;
        if (!own.reserved) return;
        const tellS = tellSeconds(ctx.data, marksmanOwn(fight), marksmanKit(ctx.data, LAND).fan.tellS);
        sayBeat(ctx, body, THORN_STAKES, 'none', 'tell', body.pos, state.clock.tick + ctx.ticks(tellS));
      },

      /**
       * A reserved dart of the fan has flown. Sees (l.59): the end points "can grow hooked stakes if both
       * darts miss". Happens (l.60): the stakes, `huntmistress.stake_count` of them, each
       * `huntmistress.stake_diameter_L` across, stand `huntmistress.stake_life_s`; "Stakes are solid" (the
       * field's barrier, which blocks and never hurts: "No damage or slow from either"); the tether stands
       * between them. "No solid stake without the full endpoint cue" (l.62): only where the sprouts stood
       * from the lock.
       *
       * A shot of the Burst has flown. Can do (l.61): "If that shot intersects the vine, its recoil yanks
       * the upper bow limb down": the tether is cut and the opening earned; "A shot that cut the thread still
       * travels to its normal endpoint": told when its flight is over, nothing of the shot is changed.
       * "taut vine snap" (game-plan/sound/cues.tsv l.399, B087, "signature or counter moment: Thorn
       * Stakes"): said on that tick.
       * PICK (l.61 "the next M2 shot", "M2's first shot" and "that shot" name the first; no line says a later
       * shot of the same Burst can not cut): any shot of a Burst that has flown while the tether stands, the
       * first whose line crosses the vine.
       * PICK (the card names no case of a crossing shot that lands on the rider): it cuts as well.
       */
      flown(state, ctx, fight, body, bolt) {
        const own = thornOwn(fight);
        const tick = state.clock.tick;
        if (bolt.attack === 'burst') {
          if (!own.tether) return null;
          for (let k = 1; k < own.stakes.length; k++) {
            const a = own.stakes[k - 1]!;
            const b = own.stakes[k]!;
            const along = thornCrossing(bolt, { x0: a.x, y0: a.y, x1: b.x, y1: b.y });
            if (along === undefined) continue;
            own.snap = { tick, along };
            own.tether = false;
            own.earned = true;
            sayMoment(ctx, body, 'B087');
            break;
          }
          return null;
        }
        if (bolt.attack !== 'fan' || !own.reserved || !own.lines.includes(bolt.nth)) return null;
        own.flew += 1;
        if (!bolt.hit) own.missed += 1;
        if (own.flew < own.lines.length) return null;
        own.reserved = false;
        if (own.missed < own.lines.length) return null;
        const radius = ctx.data.number('huntmistress.stake_diameter_L') / 2;
        own.until = tick + ctx.ticks(ctx.data.number('huntmistress.stake_life_s'));
        for (const stake of own.stakes) {
          const laid = ctx.modules.field.raise?.(state, ctx, {
            shape: solidCircle(stake.x, stake.y, radius), until: own.until, owner: 'boss', ownerId: body.id, passUntilClear: true,
            // The contract's T49 (src/sim/contract/types.ts, BARRIER_WHATS: "'stake', 'mirror', the Marksman's lands'
            // (marksman-la2, marksman-la4)"): the stake says what it is, so the scene and the painters know the
            // card's "hooked stakes" (boss-cards/LA2-blackwood-weald.md l.59) from any other raised solid. Written by
            // the team of Land 2 (this file lent by the boss builder, Dec 9, 2026), held by the land's ride
            // (tests/lands/la2/level-1-kiter.test.ts).
            what: 'stake',
          });
          // A field that lays none holds no stake: the id is whatever number the field gave, of either sign.
          if (laid === undefined) delete stake.solid;
          else stake.solid = laid;
        }
        own.tether = true;
        return null;
      },

      /**
       * Her death, or a Rise again (marksman.ts, `ended`). "When a boss dies, everything it made is cleared
       * at once" (ENEMIES-bosses.md l.161): the stakes that stand are lowered (the field's own word) and the
       * tether is gone; what was reserved or earned is forgotten (an offer lives within one tick, `lines` to
       * `locked`), and nothing of the stakes' life holds the next offer back.
       * PICK (ENEMIES-bosses.md l.1263, D17: "a revive clears every shot and mark ... and restarts the
       * boss's loop" names shots and marks, and no solid): at a Rise again the stakes and their tether go
       * as at her death, with the sprouts and the vine the role clears. To undo: act on `why` 'died' alone.
       */
      ended(state, ctx, fight) {
        const own = thornOwn(fight);
        for (const stake of own.stakes) {
          if (stake.solid !== undefined) ctx.modules.field.lower?.(state, ctx, stake.solid);
          delete stake.solid;
        }
        own.reserved = false;
        own.tether = false;
        own.earned = false;
        delete own.snap;
        own.until = state.clock.tick;
      },

      /** The tether falls with its stakes at their life's end. */
      tick(state, _ctx, fight) {
        const own = thornOwn(fight);
        if (own.tether && state.clock.tick >= own.until) own.tether = false;
      },

      /**
       * Can do (l.61): "`huntmistress.stake_open_s` = 1.4 s, replacing the M2 recovery after it finishes":
       * asked when the Burst's recovery would begin, its warned shots all flown ("The twisted bow never cuts
       * a warned sequence short", l.62): the opening, once a cut.
       */
      recovers(_state, ctx, fight, _body, attack) {
        if (attack !== 'burst') return null;
        const own = thornOwn(fight);
        if (!own.earned) return null;
        own.earned = false;
        // The final shot can cut on this very tick. Let its visual tail
        // finish independently of consuming the opening.
        return { openS: ctx.data.number('huntmistress.stake_open_s') };
      },
    },
  };
}
