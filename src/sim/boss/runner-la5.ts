// Cut Loose: the signature of the Draugr Sled-Robber, the Runner of Frostpeak Pass (land 5).
// Its card: game-plan/boss-cards/LA5-frostpeak-pass.md l.158 to l.163.
//
//   Sees    (l.159) "At 50% health (`sled.cut_loose_share` = 0.50), a neutral broken release ring flashes
//                    around the leather traces for 0.9 s as the raider raises his ice-axe over the harness."
//   Happens (l.160) "The raider slashes the traces; the two Snow Stalkers burst free onto the snow as the
//                    Runner's 2 Pack Flanker helpers (with 0.60 s arrival grace, using standard Cut-in
//                    without Shatter Shards, replacing the 15 s helper call if not yet used). The unhitched
//                    sled skids hard into a 1.8 s open stall (`sled.cut_loose_open_s` = 1.8,
//                    `open_bonus_boss`), and for the rest of the fight the raider poles the sled with his
//                    ice-axe at Walk speed with no Sprint bursts."
//   Can do  (l.161) "Push hard early to break 50% health before the 30 s escape bar runs low, earning the
//                    1.8 s open skid and permanently slowing the sled to Walk so it cannot outrun you to the
//                    gate while you finish it past the two Snow Stalkers."
//   Never   (l.162) "Never deals damage with the trace-slash cue; never spawns more than 2 Snow Stalker
//                    helpers in the fight; never skips the 1.8 s open stall when the traces part."
//   The stronger form (l.163): "adds Runner Fishtail (R4) to the loop" (the role's loop of the stronger form).
//
// What it gives the role: a beat, once a fight, when a blow leaves it at `sled.cut_loose_share` of its
// health or less (`hit`, and `beat` at every joint for health lost with no blow): the neutral ring for the
// card's tell, the Runner's own helpers at the tell's end if they were not let loose yet; and on the first
// tick after the slash (`beatTick`) the stall: open `sled.cut_loose_open_s`, and its pace is Walk to the
// fight's end.
// Its state: whether the traces were cut, and whether the stall was given.
//
// Every number is read by its name from src/data/. No number of the game is typed here.
//
// WAITS:
// - The ring's time, "for 0.9 s" (l.159), has no name (asked of the data agent). Until it is named it is
//   handed in (`given.tellS`); with none handed in the signature is off whole.
// - "replacing the 15 s helper call if not yet used", "never spawns more than 2 Snow Stalker helpers in the
//   fight" (l.160, l.162): the role's own call at `runner.helpers_at_s` is the role's (the bag's `helped`, a
//   signature writes its own key only): after an early slash it still lets loose what the cap has room for,
//   so Stalkers felled before then are followed by new ones (asked of J2). A slash after the role's call
//   frees none.
// - "burst free onto the snow" (l.160): a beat's helpers come at the role's own marks, the ring wall on the
//   rider's flanks, not beside the sled (asked of J2). "0.60 s arrival grace" (l.160): the frame's own
//   grace is `arrival_grace_s`; the card's has no name (asked of the data agent) and no seam.
// - "using standard Cut-in without Shatter Shards" (l.160): the helpers' own behaviour and the land rule,
//   the enemies' module; nothing here.
import type { BossFight, Ctx, Enemy, Json } from '../contract/index';
import { laySignOwn, signOwn } from './role';
import type { Beat, Signature } from './role';
import { runnerKit, runnerOwn } from './runner';
import type { RunnerSeams } from './runner';

/** The key of fight.own this signature keeps its state under. */
export const CUT_LOOSE_KEY = 'runner.la5';

/** The name on the land card (l.158). */
export const CUT_LOOSE = 'Cut Loose';

const LAND = 5;

export type CutLooseOwn = {
  /** True once the traces were cut: once a fight. */
  cut: boolean;
  /** True once the stall was given. */
  stalled: boolean;
};

export function cutLooseOwn(fight: BossFight): CutLooseOwn {
  return signOwn<CutLooseOwn>(fight, CUT_LOOSE_KEY);
}

/** What the card writes with no name, handed in until the data names it (see WAITS). */
export type CutLooseGiven = {
  /** How long the release ring shows before the slash, in seconds (l.159). */
  tellS?: number;
};

/** Cut Loose, for the Runner's role: `runner(frame, [cutLoose(given)])`. */
export function cutLoose(given: CutLooseGiven = {}): Signature<RunnerSeams> {
  const tellS = given.tellS ?? null;

  /**
   * Sees (l.159), Happens (l.160): the slash, when its health is at the card's share or under it.
   * PICK (l.159 "a neutral broken release ring ... around the leather traces" names no size): the rim of its
   * own body, where it stands when the ring shows.
   * PICK (l.160 "replacing the 15 s helper call if not yet used"): the helpers are the Runner's own, its
   * behaviour and its cap, called only if the role has not let them loose; else the slash frees none
   * (l.162 "never ... more than 2").
   * PICK (the card names no case for a sled that already rides for the gate; LR32): it is not cut loose
   * then: nothing of a signature holds its escape.
   * PICK (the card names no place the loop is taken up at): what the slash broke off begins again after
   * the stall.
   */
  function slash(ctx: Ctx, fight: BossFight, body: Enemy): Beat | null {
    if (tellS === null) return null;
    const own = cutLooseOwn(fight);
    const bag = runnerOwn(fight);
    if (own.cut || bag.leaving) return null;
    if (body.hp > body.maxHp * ctx.data.number('sled.cut_loose_share')) return null;
    own.cut = true;
    const kit = runnerKit(ctx.data, LAND);
    return {
      name: CUT_LOOSE,
      marks: [{ class: null, shape: { kind: 'circle', x: body.pos.x + 0, y: body.pos.y + 0, r: body.radius } }],
      clearOf: null,
      tellS,
      strikeS: 0,
      // The stall: given on its first tick (`beatTick`), so these seconds never run out as a recovery.
      recoveryS: ctx.data.number('sled.cut_loose_open_s'),
      openS: 0,
      instead: false,
      by: body.id,
      face: null,
      helpers: bag.helped ? null : { behaviour: kit.helper, count: kit.helperCap },
    };
  }

  return {
    land: LAND,
    role: 'Runner',
    name: CUT_LOOSE,
    key: CUT_LOOSE_KEY,
    seams: {
      begin(_state, _ctx, fight) {
        const own: CutLooseOwn & Record<string, Json> = { cut: false, stalled: false };
        laySignOwn(fight, CUT_LOOSE_KEY, own);
      },

      /** A blow left it at the share or under it: the slash, at once, or when the kit's attack under way ends. */
      hit(_state, ctx, fight, body, _dealt, _now) {
        return slash(ctx, fight, body);
      },

      /** Health lost with no blow of the rider's on its body: the slash at the next joint of the loop. */
      beat(_state, ctx, fight, body, _joint) {
        return slash(ctx, fight, body);
      },

      /**
       * Happens (l.160), Never (l.162): the traces part on the tick the ring's time ends: the stall, open
       * `sled.cut_loose_open_s`, and Walk to the fight's end, with no burst (the role's pace, once set, is
       * its stride's in place of its Run and its bursts).
       * Walk is `speed_walk` of the riding speed the kit's Run is `speed_run` of.
       */
      beatTick(_state, ctx, fight, _body, now) {
        if (now.name !== CUT_LOOSE || now.phase === 'tell') return null;
        const own = cutLooseOwn(fight);
        if (own.stalled) return null;
        own.stalled = true;
        const walk = (runnerKit(ctx.data, LAND).runLs / ctx.data.number('speed_run')) * ctx.data.number('speed_walk');
        return { openS: ctx.data.number('sled.cut_loose_open_s'), coins: 0, skip: 0, slowTo: walk };
      },
    },
  };
}
