// Outrider Fork: the signature of the Sand-Khan of the Jackals, the Warlord of the Scorched Wastes (land 4).
// Its card: game-plan/boss-cards/LA4-scorched-wastes.md l.156 to l.162.
//
//   Sees    (l.157) "On W1 (Outrider Summons), two paired neutral tan sand-ripple trails race inward from the
//                    ring wall for `sandkhan.fork_trail_s` = 1.6 s to two entry marks 4.0 L left and right of
//                    the Khan, forming a readable V-fork split around the rider's last flank (both entry
//                    marks at least 2.0 L from the rider). Each arm delivers one named Jackal Outrider (a
//                    Jackal Raider carrying a small bronze pennant linked to the Khan's sun-disc standard by
//                    a thin, harmless gold tether-ribbon ...) plus one regular guard within
//                    `boss_helper_cap` = 6."
//   Happens (l.158) "While either Outrider lives, both flanks keep their banner guard aura. If the rider
//                    kills either linked Jackal Outrider within `sandkhan.fork_window_s` = 4.0 s of arrival
//                    (before W2 fires), the snapped tether collapses the opposite flank's banner guard buff,
//                    pauses that opposite flank's guards for 1.0 s, cancels the upcoming W2 haste if queued
//                    next, and drops the Sand-Khan into a Broken-Flank opening for `sandkhan.fork_open_s` =
//                    2.0 s, open (`open_bonus_boss`)."
//   Can do  (l.159) "Read the V-fork sand ripples before the guards arrive, cut inside the fork toward the
//                    nearer Outrider, and burst that tethered Outrider down before W2 fires to collapse the
//                    flank and open the Khan directly."
//   Never   (l.160) "Never spawns a sand trail or Outrider on top of the rider (always 2.0 L clear); never
//                    deals damage from the sand trails or tether-ribbons; never awards experience, gold or
//                    chests for Outriders or guards (LR1)."
//   The stronger form (l.162): "Added attack: Dune Phalanx (W4) slotted after Sun-Disc Flare" (the role's
//                    loop of the stronger form).
//
// What it gives the role: every tick, which guards of the last call are its Outriders, whether their window
// stands, and whether one fell in it (`tick`); and, once one fell, the Broken-Flank opening (`staggers`).
// Its state: the call the fork belongs to, the Outriders' ids, the tick they arrived, whether the window is
// shut, whether the tether snapped, whether the opening was given.
//
// Every number is read by its name from src/data/. No number of the game is typed here.
//
// WAITS:
// - The V-fork itself (l.157): the two entry marks "4.0 L left and right of the Khan", "at least 2.0 L from
//   the rider" (two numbers with no name, asked of the data agent) and the neutral trails that run to them
//   for `sandkhan.fork_trail_s`: the role lays a call's entry marks itself and asks no signature for them
//   (asked of the roles' owner). Until then the call's own marks stand, and the Outriders are picked among
//   the guards it brings.
// - What the snapped tether does to the guards (l.158): "collapses the opposite flank's banner guard buff",
//   "pauses that opposite flank's guards for 1.0 s" (a number with no name), "cancels the upcoming W2 haste
//   if queued next": the role's guards, their glow and its Roar; no seam reaches them (asked of the roles'
//   owner). The opening is given; the guards keep their own cards.
import type { BossFight, Json, State } from '../contract/index';
import { laySignOwn, signOwn } from './role';
import type { Signature } from './role';
import { warlordOwn } from './warlord';
import type { WarlordSeams } from './warlord';

/** The key of fight.own this signature keeps its state under. */
export const OUTRIDER_FORK_KEY = 'warlord.la4';

/** The name on the land card (l.156). */
export const OUTRIDER_FORK = 'Outrider Fork';

export type ForkOwn = {
  /** Every guard this signature has seen in the role's bag. */
  seen: number[];
  /** The Outriders of the fork that stands: the ids of their bodies. */
  riders: number[];
  /** The tick the fork's Outriders arrived; -1 before the first. */
  from: number;
  /** True once the fork's window is shut: its time ran out, W2 fired, or the tether snapped. */
  shut: boolean;
  /** True from the tick an Outrider fell in the window to the tick the opening is given. */
  snapped: boolean;
};

export function forkOwn(fight: BossFight): ForkOwn {
  return signOwn<ForkOwn>(fight, OUTRIDER_FORK_KEY);
}

/** The fork's two arms (l.157 "two ... trails", "left and right of the Khan"). */
const ARMS = ['left', 'right'] as const;

const lives = (state: State, id: number): boolean => state.enemies.some((e) => e.id === id && !e.gone && e.hp > 0);

/** Outrider Fork, for the Warlord's role: `warlord(frame, [outriderFork()])`. */
export function outriderFork(): Signature<WarlordSeams> {
  return {
    land: 4,
    role: 'Warlord',
    name: OUTRIDER_FORK,
    key: OUTRIDER_FORK_KEY,
    seams: {
      begin(_state, _ctx, fight) {
        const own: ForkOwn & Record<string, Json> = { seen: [], riders: [], from: -1, shut: true, snapped: false };
        laySignOwn(fight, OUTRIDER_FORK_KEY, own);
      },

      /**
       * Sees (l.157), Happens (l.158): the Outriders of the call that just brought its guards, and their
       * window.
       * PICK (l.157 "Each arm delivers one named Jackal Outrider ... plus one regular guard" names no rule
       * for which guard is the Outrider, and the role lays the call's marks): the Outriders are the first
       * guard of each arm, the first as many guards of the call as the fork has arms (a call that brings
       * fewer has fewer). A new call's fork takes the last one's place.
       * PICK (l.158 "within `sandkhan.fork_window_s` ... of arrival"): arrival is the tick the role's bag
       * first holds them.
       * PICK (l.158 "(before W2 fires)" names no moment): W2 fires on the first tick of the Roar's strike;
       * the window is shut from then, whatever is left of it.
       */
      tick(state, ctx, fight) {
        const own = forkOwn(fight);
        const bag = warlordOwn(fight);
        const tick = state.clock.tick;
        const came = bag.guards.map((g) => g.id).filter((id) => !own.seen.includes(id));
        if (came.length > 0) {
          own.seen.push(...came);
          own.riders = came.slice(0, ARMS.length);
          own.from = tick;
          own.shut = false;
          own.snapped = false;
        }
        if (own.shut) return;
        if ((bag.attack === 'roar' && bag.phase === 'strike') || tick > own.from + ctx.ticks(ctx.data.number('sandkhan.fork_window_s'))) {
          own.shut = true;
          return;
        }
        if (own.riders.some((id) => !lives(state, id))) {
          own.shut = true;
          own.snapped = true;
        }
      },

      /**
       * Happens (l.158): the tether snapped: the Khan drops into the Broken-Flank opening,
       * `sandkhan.fork_open_s`, once a fork. Asked by the role on the ticks a stagger can be played; a snap
       * on another tick is given on the next it asks. The standard does not topple.
       */
      staggers(_state, ctx, fight) {
        const own = forkOwn(fight);
        if (!own.snapped) return null;
        own.snapped = false;
        return { openS: ctx.data.number('sandkhan.fork_open_s') };
      },
    },
  };
}
