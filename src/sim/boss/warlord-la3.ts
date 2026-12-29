// Empty-Bank Clapper: the signature of the Drowned Bell-Captain, the Warlord of the Blighted Mire (land 3).
// Its card: game-plan/boss-cards/LA3-blighted-mire.md l.139 to l.145.
//
//   Sees    (l.140) "Two neutral bell stands sit 1.5 L inside opposite sides of the ring
//                    (`bellcaptain.bank.inset_L`). After W2, a visible bell swings toward alternating banks,
//                    active bank first. ... A low toll and broken neutral lines point only to the chosen bank
//                    for `bellcaptain.bank.tell_s` = 1.2 s plus first-loop extension. The far bank clapper
//                    hangs pale and open when the guards leave it."
//   Happens (l.141) "Already risen guards walk to the indicated bank, harmless while moving; their normal
//                    attacks ... resume only when the signature ends. Stands are not solid. The clapper on
//                    the empty bank has a neutral broken approach circle ... radius
//                    `bellcaptain.clapper.range_L` = 1.2 L, targetable for `bellcaptain.clapper.window_s` =
//                    2.0 s from start of the first transfer. On expiry the other bank gets a new full neutral
//                    tell and one opposite transfer, then the loop continues. No damage, summons or reward
//                    from either transfer or bell."
//   Can do  (l.142) "Take the empty-bank path and hit its clapper from inside its circle with any weapon.
//                    ... the next signature toll is cancelled before it can show. The captain ... holds
//                    breathing for `bellcaptain.clapper.open_s` = 2.0 s. If both banks would be empty, or if
//                    the clapper cannot be reached during the window from a clear route, skip rotation
//                    entirely."
//   Never   (l.143) "No second set of guards and no player damage from crossings or from either bell. Do not
//                    cancel W2's already-resolved haste or shorten any warned attack. A hit cannot count
//                    remotely or without the neutral open sign."
//   The stronger form (l.144): "W4 above after W2 and any completed or cancelled rotation and opening."
//   Loop    (l.145) "After W2, insert at most one Empty-Bank Clapper sequence; normal W3/W4 ordering resumes
//                    once it ends. Guard attacks ... and boss tells do not overlap the transfer."
//
// What it gives the role: after W2, the first toll's beat (the neutral line to the chosen bank, the neutral
// approach circle of the empty bank's clapper; its tell, then the window of the first transfer; the guards
// sent to the chosen bank, `guardsTo`); when the window runs out, the second toll's beat; the clapper as a
// target and the word that it was struck from inside its circle (`clapper`, `rung`); and, on the tick after
// it was struck, the beat's end with the Captain open (`beatTick`).
// Its state: the loop of this sequence, how many tolls were told, the tick the clapper's window ends,
// whether the clapper was struck.
//
// Every number is read by its name from src/data/. No number of the game is typed here.
//
// The clapper's size as a target (the card gives none, l.140 to l.142): the manager's addendum 012, rule 2
// (kit/addenda/012-sizes-and-lengths.md): "Its target circle is `bellcaptain.clapper.radius_L` about the
// clapper's place on its stand. A weapon's hit on that circle counts only on a tick on which the rider's
// place is inside the approach circle of line 141 and the open sign shows." Built as his ruling, read by
// its name (`clapper`, `rung`).
//
// The guards' walk to the indicated bank, harmless, their attacks held until the signature ends (l.141,
// l.145): the beat names the bank (`guardsTo`) and the role keeps it and the hold's clock in its bag. Since
// OWED O297 the role writes it on each living guard (warlord.ts, its head): the bank as `Enemy.goTo`, the
// touch that deals nothing as `Enemy.harmlessUntil`, the attacks held as `Enemy.holdAttackUntil`. The walk
// is the enemies' own on that word (`sentTo`, src/sim/enemies/index.ts, pursue) and the touch is passed
// over by the rider's hits (`harmlessAt`, src/sim/rider/index.ts). Nothing of it waits here.
//
// WAITS:
// - "if the clapper cannot be reached during the window from a clear route" (l.142): the contract measures
//   no route. Held here by the straight line only (see `beat`); a route round live marks waits for a rule.
import { hypot } from '../../core/math';
import type { BossFight, Ctx, Json, Shape, State, Vec } from '../contract/index';
import { sayBeat, sayMoment } from './beats';
import { angleTo, laySignOwn, signOwn, tellSeconds } from './role';
import type { BeatEnd, Signature } from './role';
import { warlordOwn } from './warlord';
import type { WarlordSeams } from './warlord';

/** The key of fight.own this signature keeps its state under. */
export const EMPTY_BANK_CLAPPER_KEY = 'warlord.la3';

/** The name on the land card (l.139). */
export const EMPTY_BANK_CLAPPER = 'Empty-Bank Clapper';

export type ClapperOwn = {
  /** The loop this sequence belongs to; -1 before the first. */
  loop: number;
  /** How many tolls of this sequence were told. */
  tolls: number;
  /** The tick the clapper's window ends; -1 while none is open. */
  window: number;
  /** True once the clapper was struck from inside its circle in its window. */
  rung: boolean;
};

export function clapperOwn(fight: BossFight): ClapperOwn {
  return signOwn<ClapperOwn>(fight, EMPTY_BANK_CLAPPER_KEY);
}

function hasGuard(state: State, fight: BossFight): boolean {
  return warlordOwn(fight).guards.some(g => state.enemies.some(e => e.id === g.id && !e.gone && e.hp > 0));
}

/**
 * The two stands' places, each `bellcaptain.bank.inset_L` inside the ring wall (l.140).
 * PICK (l.140 "opposite sides of the ring" names no sides): the two ends of the ring's level line, the first
 * to the right of its middle, the second to the left.
 */
export function bankPlaces(ctx: Ctx, fight: BossFight): [Vec, Vec] {
  const ring = fight.ring!;
  const out = ring.r - ctx.data.number('bellcaptain.bank.inset_L');
  return [
    { x: ring.x + out, y: ring.y },
    { x: ring.x - out, y: ring.y },
  ];
}

/** Empty-Bank Clapper, for the Warlord's role: `warlord(frame, [emptyBankClapper()])`. */
export function emptyBankClapper(): Signature<WarlordSeams> {
  return {
    land: 3,
    role: 'Warlord',
    name: EMPTY_BANK_CLAPPER,
    key: EMPTY_BANK_CLAPPER_KEY,
    seams: {
      begin(_state, _ctx, fight) {
        const own: ClapperOwn & Record<string, Json> = { loop: -1, tolls: 0, window: -1, rung: false };
        laySignOwn(fight, EMPTY_BANK_CLAPPER_KEY, own);
      },

      /**
       * Sees (l.140), Happens (l.141), Loop (l.145): after W2 the first toll; when its window has run out, the
       * second, to the other bank; then the loop goes on.
       * PICK (l.140 "alternating banks, active bank first" names no first bank; l.135 "cage tips in a fixed
       * direction"): every sequence's first toll points to the first stand, its second to the other.
       * PICK (l.140 "broken neutral lines point only to the chosen bank" names no shape): one line of no
       * width from the Captain's middle to the chosen stand, neutral; he faces that stand.
       * PICK (l.141 "targetable for `bellcaptain.clapper.window_s` = 2.0 s from start of the first transfer"):
       * the first transfer starts when the first toll's tell ends, and the window is the beat's recovery. The
       * approach circle is shown from the toll's first tick.
       * PICK (l.141 "one opposite transfer" names no time; l.145 "boss tells do not overlap the transfer"):
       * the opposite transfer is held as long as the first, `bellcaptain.clapper.window_s`.
       * "Already risen guards walk to the indicated bank" (l.141): each toll sends them to its chosen stand.
       * "If both banks would be empty" (l.142): with no living guard there is no toll.
       * PICK (l.142 "if the clapper cannot be reached during the window from a clear route" names no
       * measure): no first toll when the rider at his riding speed, on the straight line, could not come to
       * the approach circle before the window ends.
       */
      beat(state, ctx, fight, body, joint) {
        if (joint.next !== 'rest') return null;
        const own = clapperOwn(fight);
        const bag = warlordOwn(fight);
        if (joint.last === 'roar') {
          own.loop = bag.loop;
          own.tolls = 0;
          own.window = -1;
          own.rung = false;
        } else if (joint.last !== EMPTY_BANK_CLAPPER || own.loop !== bag.loop) return null;
        const banks = bankPlaces(ctx, fight);
        if (own.rung || own.tolls >= banks.length) return null;
        if (!hasGuard(state, fight)) return null;
        const tellS = ctx.data.number('bellcaptain.bank.tell_s');
        const windowS = ctx.data.number('bellcaptain.clapper.window_s');
        const range = ctx.data.number('bellcaptain.clapper.range_L');
        const chosen = banks[own.tolls]!;
        const marks: { shape: Shape; class: null }[] = [
          { shape: { kind: 'capsule', x0: body.pos.x + 0, y0: body.pos.y + 0, x1: chosen.x, y1: chosen.y, r: 0 }, class: null },
        ];
        if (own.tolls === 0) {
          const empty = banks[banks.length - 1]!;
          const away = hypot(state.rider.pos.x - empty.x, state.rider.pos.y - empty.y) - range;
          if (away > state.build.derived.mountSpeed * (tellSeconds(ctx.data, bag, tellS) + windowS)) return null;
          marks.push({ shape: { kind: 'circle', x: empty.x, y: empty.y, r: range }, class: null });
        }
        own.tolls += 1;
        // The toll's tell (l.140): the beat lays no hazard (its marks hurt nothing), so the looking of
        // beats.ts sees none and this file says it (the seam of beats.ts, rule 2). A beat of no danger mark
        // always fits (beat.ts, fits), so it is laid on this tick, and goes live as beat.ts lays it.
        sayBeat(ctx, body, EMPTY_BANK_CLAPPER, 'none', 'tell', body.pos, state.clock.tick + ctx.ticks(tellSeconds(ctx.data, bag, tellS)));
        return {
          name: EMPTY_BANK_CLAPPER,
          marks,
          clearOf: null,
          tellS,
          strikeS: 0,
          recoveryS: windowS,
          openS: 0,
          instead: false,
          by: body.id,
          face: angleTo(body.pos, chosen, 0),
          helpers: null,
          guardsTo: { x: chosen.x, y: chosen.y },
        };
      },

      /**
       * The clapper's window (l.141): the first toll's recovery. Can do (l.142): once the clapper is struck
       * the toll ends and the Captain stands open for `bellcaptain.clapper.open_s`; no coin, no skip.
       */
      beatTick(state, ctx, fight, _body, now) {
        const own = clapperOwn(fight);
        if (now.name !== EMPTY_BANK_CLAPPER) return null;
        // Only the first crossing owes the rider a clapper window. On the
        // return, both bells fall idle with the last guard; no march remains.
        if (own.tolls === 2 && !hasGuard(state, fight)) {
          return { openS: 0, coins: 0, skip: 0, slowTo: null };
        }
        if (own.rung) {
          own.window = -1;
          const end: BeatEnd = { openS: ctx.data.number('bellcaptain.clapper.open_s'), coins: 0, skip: 0, slowTo: null };
          return end;
        }
        own.window = own.tolls === 1 && now.phase === 'recovery' ? now.until : -1;
        return null;
      },

      /**
       * The clapper as a target (l.141 "targetable for ..."): at the empty bank, while its window is open.
       * Its size is addendum 012's, rule 2: `bellcaptain.clapper.radius_L` about the clapper's place on its
       * stand.
       */
      clapper(state, ctx, fight) {
        const own = clapperOwn(fight);
        const banks = bankPlaces(ctx, fight);
        const radiusL = ctx.data.number('bellcaptain.clapper.radius_L');
        return { at: banks[banks.length - 1]!, radiusL, takes: !own.rung && state.clock.tick < own.window };
      },

      /**
       * Can do (l.142) "hit its clapper from inside its circle with any weapon"; Never (l.143) "A hit cannot
       * count remotely or without the neutral open sign": it counts once, in the window, with the rider
       * inside the approach circle. Addendum 012, rule 2: "only on a tick on which the rider's place is inside
       * the approach circle of line 141 and the open sign shows": his place is his middle, and the open sign
       * shows while the window is open.
       * PICK (rule 2 "inside the approach circle" does not say whose the circle's own line is): the line is inside.
       * BUILD-57 point 4 (a), "A TICK IS DAMAGE AND NEVER A HIT" (F2, F3): a tick of a status the weapon laid
       * is no hit of l.142. The role does not ask this seam for one (role.ts, `isTick`; warlord.ts, `hit`),
       * so nothing is read of the hit's kind here: what is asked is a weapon's own hit, and only where he stands.
       */
      rung(state, ctx, fight, body) {
        const own = clapperOwn(fight);
        if (own.rung || state.clock.tick >= own.window) return false;
        const banks = bankPlaces(ctx, fight);
        const empty = banks[banks.length - 1]!;
        const away = hypot(state.rider.pos.x - empty.x, state.rider.pos.y - empty.y);
        if (away > ctx.data.number('bellcaptain.clapper.range_L')) return false;
        own.rung = true;
        // Weapons hit after the Captain moves. A final-tick hit needs one
        // more beat update: expiry otherwise runs before beatTick can open
        // him. Only keep the pending handoff, never extend the hit window.
        const bag = warlordOwn(fight);
        if (bag.inter?.name === EMPTY_BANK_CLAPPER && bag.inter.part === 'recovery' &&
            bag.until === state.clock.tick + 1) bag.until++;
        // "the rider hits the clapper of the empty bank inside its 2.0 s window" (game-plan/sound/cues.tsv,
        // B146): the tick the hit counts.
        sayMoment(ctx, body, 'B146');
        return true;
      },
    },
  };
}
