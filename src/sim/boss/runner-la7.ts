// Pin the Shadow: the signature of the Hob Horse-Thief, the Runner of the Gloaming Glade (land 7).
// Its card: game-plan/boss-cards/LA7-gloaming-glade.md l.192 to l.197.
//
//   Sees    (l.193) "once each loop, in the rest after Pin Flick, the Horse-Thief raises one hand and draws
//                    the dusk round itself ... Its own shadow stretches straight out behind the horse along
//                    its path to `horsethief.shadow_length_L` = 3.0 L and stays so for
//                    `horsethief.shadow_s` = 3.0 s ... its head, the last 1.0 L, is the shadow of the Hob's
//                    own head and ears ... (neutral, never the danger colour). The shadow moves with the
//                    horse."
//   Happens (l.194) "if the knight's footprint covers the centre of the shadow's head while the shadow is
//                    stretched, the shadow is pinned. The horse stops dead as if held by its tail ... It is
//                    open (`open_bonus_boss`) for `horsethief.pinned_open_s` = 2.0 s. Then the shadow snaps
//                    back to its normal length and the loop goes on. If no pin happens, the shadow shrinks
//                    back at the end of the 3.0 s and nothing else happens. One stretch a loop."
//   Can do  (l.195) "stay on its tail after Pin Flick. The head of the shadow runs 3.0 L behind the horse at
//                    Run (3.2 L/s), so a knight at full speed (4.0 L/s) closes on it at 0.8 L/s."
//   Never   (l.196) "the shadow never hurts the knight and never moves him. No mark of the Horse-Thief's is
//                    showing or live while the shadow is stretched, and the stretch never starts while it
//                    runs for the gate. Pinning does not depend on coins, on pickup reach or on any weapon.
//                    The Horse-Thief's own shadow is never a Fae Glamour copy, and its hounds' copies cannot
//                    be pinned."
//
// What it gives the role (runner.ts, RunnerSeams `begin`, `tick`, `holds` and `shies`): that the rest after
// the Pin Flick is held while the shadow is owed or stretched, and the word that the shadow is pinned: the
// role stops the horse, stands open with no coin spilled, and takes the loop up again.
//
// Its state is the stretch: the place of the loop whose stretch is owed, the stretch under way (from which
// tick to which), and whether it is pinned. The shadow is neutral ground: no hazard, nothing among the
// fight's marks; the picture reads it from fight.own['runner.la7'] and `shadowOf`.
//
// Every number is read by its name from src/data/. No number of the game is typed here.
//
// WAITS:
// - `horsethief.shadow_head_L` (l.193 "its head, the last 1.0 L"): a number the card writes with no name.
//   It waits no more: the data names it since its DV16 (main 4d7e88cd). On a data set that holds none of the
//   name no shadow stretches and no rest is held.
// - "its hounds' copies cannot be pinned" (l.196): a copy has no shadow here; only this body's is read.
import type { BossFight, Ctx, Enemy, Json, State, Tick, Vec } from '../contract/index';
import { sayBeat, sayMoment } from './beats';
import { dist, entryKeyBegins, laySignOwn, namedOrNull, signOwn, unitOf } from './role';
import type { Signature } from './role';
import { orderOf, runnerOwn } from './runner';
import type { RunnerSeams } from './runner';

/** The key of fight.own this signature keeps its state under. */
export const PIN_THE_SHADOW_KEY = 'runner.la7';

/** The signature's name on its card (l.192), and the name its tell is said under. */
const NAME = 'Pin the Shadow';

/** The seam's own word for "no coin is spilled" (runner.ts, RunnerSeams.shies). No number of the game. */
const NO_COINS = 0;

export type ShadowOwn = {
  /** The place of the loop the Pin Flick was played at, while that loop's stretch is still owed; else null. */
  owed: number | null;
  /** The stretch under way: the tick it began, the tick it ends, and the place of the loop it began at. */
  stretch: { from: Tick; until: Tick; step: number } | null;
  /** True from the pin to the end of its opening: the shadow stays stretched, held under the knight. */
  pinned: boolean;
};

export function shadowOwn(fight: BossFight): ShadowOwn {
  return signOwn<ShadowOwn>(fight, PIN_THE_SHADOW_KEY);
}

/**
 * The stretched shadow on this tick: its far end and the middle of its head; null while it is not stretched.
 * "stretches straight out behind the horse along its path to `horsethief.shadow_length_L`" (l.193).
 * PICK (l.193 names no point of the horse the 3.0 L is measured from; l.195 "The head of the shadow runs
 * 3.0 L behind the horse"): from the body's middle, straight against the way it heads.
 * PICK (l.194 "the centre of the shadow's head", the head "the last 1.0 L"): the point half the head's
 * length short of the shadow's far end, on its middle line.
 */
export function shadowOf(ctx: Ctx, fight: BossFight, body: Enemy): { end: Vec; head: Vec } | null {
  const own = shadowOwn(fight);
  const headL = namedOrNull(ctx.data, 'horsethief.shadow_head_L');
  if (!own.stretch || headL === null) return null;
  const back = unitOf(runnerOwn(fight).head + Math.PI);
  const long = ctx.data.number('horsethief.shadow_length_L');
  const mid = long - headL / 2;
  return {
    end: { x: body.pos.x + back.x * long, y: body.pos.y + back.y * long },
    head: { x: body.pos.x + back.x * mid, y: body.pos.y + back.y * mid },
  };
}

/** True while a mark of the Horse-Thief's own is showing or live (l.196): its patches lie on after their attack. */
function marked(state: State, body: Enemy): boolean {
  return state.hazards.some((h) => h.owner === 'boss' && h.ownerId === body.id && h.phase !== 'spent');
}

/** The family's spilled coins (game-plan/sound/cues.tsv, coin_spill), as the Horse-Thief's entry says them: the cue's id, no measure. */
const ENTRY_COINS = 'B430';

/** Pin the Shadow, for the Runner's role: `runner(frame, [pinTheShadow()])`. */
export function pinTheShadow(): Signature<RunnerSeams> {
  return {
    land: 7,
    role: 'Runner',
    name: NAME,
    key: PIN_THE_SHADOW_KEY,
    seams: {
      begin(_state, _ctx, fight) {
        const own: ShadowOwn & Record<string, Json> = { owed: null, stretch: null, pinned: false };
        laySignOwn(fight, PIN_THE_SHADOW_KEY, own);
      },

      /**
       * The coins of its entry (the map of the shared entry sound, game-plan/sound/coverage.tsv: "Hob
       * Horse-Thief (LA7) with coin_spill at entry key 1 (line 179)"): the family's cue, said once under
       * the cue's own id for this body, on the first tick of its key, which is the tick the ring locks;
       * both forms'. No coin is spilled by it: the coins of a fifth of its health are the role's, as before.
       */
      entry(state, ctx, fight, body) {
        if (entryKeyBegins(ctx, ENTRY_COINS, state.clock.tick, runnerOwn(fight).from)) sayMoment(ctx, body, ENTRY_COINS);
      },

      /**
       * "once each loop, in the rest after Pin Flick" (l.193): a Pin Flick under way owes its loop a
       * stretch. "the shadow shrinks back at the end of the 3.0 s" and, pinned, "Then the shadow snaps back"
       * (l.194): the stretch ends with its time, or with the pin's opening (which a Freeze makes longer).
       * PICK (l.194 and l.196 name no fate of a stretch when the loop is broken off: a Rise again, or the
       * escape time running out): the shadow snaps back at once (the role is then in no rest of the Pin
       * Flick's place, and in no opening of a pin). No pin is earned on the way to the gate.
       * "One stretch a loop" (l.194): the stretch is owed by the Pin Flick of its OWN place in the loop
       * alone. The plain Pin Flick the role plays in the place of an attack with no way out
       * (ENEMIES-bosses.md l.144) is under way by the same word and owes none: its place in the loop's
       * order (runner.ts, `orderOf`) is another attack's.
       */
      tick(state, ctx, fight) {
        const own = shadowOwn(fight);
        const role = runnerOwn(fight);
        const tick = state.clock.tick;
        if (namedOrNull(ctx.data, 'horsethief.shadow_head_L') === null) return;
        if (role.attack === 'flick' && orderOf(role)[role.step] === role.attack) own.owed = role.step;
        const s = own.stretch;
        if (!s) return;
        if (own.pinned && role.phase === 'opening') s.until = role.until;
        const broken = own.pinned ? role.phase !== 'opening' : role.phase !== 'rest' || role.step !== s.step;
        if (broken || tick >= s.until) {
          own.stretch = null;
          own.pinned = false;
        }
      },

      /**
       * The rest after the Pin Flick is held while that loop's stretch is owed or under way.
       * PICK (l.193 "in the rest after Pin Flick ... stays so for `horsethief.shadow_s` = 3.0 s" and l.196
       * "No mark of the Horse-Thief's is showing or live while the shadow is stretched", where the land's
       * rest, `boss_rest_by_land_s`, is shorter than the stretch): the rest lasts until the shadow has
       * shrunk back; the next attack's tell starts after it.
       */
      holds(_state, _ctx, fight) {
        const own = shadowOwn(fight);
        const role = runnerOwn(fight);
        return own.stretch !== null || (own.owed !== null && own.owed === role.step);
      },

      /**
       * Asked on every tick it flees with no attack under way and does not leave for the gate (so "the
       * stretch never starts while it runs for the gate", l.196), and never in an opening (so a pinned
       * shadow is not pinned again). In the rest after the Pin Flick the owed stretch begins; while stretched, the knight's footprint over the middle of the shadow's head pins it
       * (l.194): open for `horsethief.pinned_open_s`, no coin ("Pinning does not depend on coins", l.196).
       * PICK (l.196 "No mark of the Horse-Thief's is showing or live while the shadow is stretched", where
       * the Burr Spill's patches may still lie in the rest after the Pin Flick): the stretch begins on the
       * first tick of that rest on which no mark of its own stands; the rest is held until then.
       * PICK (l.194 "the knight's footprint" names no size): his body's circle, `rider_body_radius_L`, as
       * the Runner of land 1 reads his touch (runner-la1.ts).
       */
      shies(state, ctx, fight, body) {
        const own = shadowOwn(fight);
        const role = runnerOwn(fight);
        const tick = state.clock.tick;
        if (!own.stretch && own.owed !== null && role.phase === 'rest' && role.step === own.owed && !marked(state, body)) {
          own.stretch = { from: tick, until: tick + ctx.ticks(ctx.data.number('horsethief.shadow_s')), step: role.step };
          own.owed = null;
          // "hob_shadow_stretch; warning (tell) of Pin the Shadow" (the cue B333): the tick the shadow
          // stretches out. The shadow is no hazard, so the tell is said here, with no hazard and no class
          // (it hurts nothing), at the horse.
          sayBeat(ctx, body, NAME, 'none', 'tell', body.pos);
        }
        const shadow = shadowOf(ctx, fight, body);
        if (!shadow || dist(state.rider.pos, shadow.head) > ctx.data.number('rider_body_radius_L')) return null;
        // Pinned, the shadow stays stretched to the end of the opening (`tick` reads it off the role).
        own.pinned = true;
        // "hob_shadow_pinned; signature or counter moment: Pin the Shadow" (the cue B334): the tick of the pin.
        sayMoment(ctx, body, 'B334');
        return { openS: ctx.data.number('horsethief.pinned_open_s'), coins: NO_COINS };
      },
    },
  };
}
