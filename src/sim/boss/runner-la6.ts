// Molten Trail and Greed Turn: the signature of the Ashen Tithe-Rider, the Runner of the Ashen Citadel (land 6).
// Its card: game-plan/boss-cards/LA6-ashen-citadel.md l.157 to l.161, its gold l.163.
//
//   Sees    (l.158) "Each Molten Tithe Spill (R1) drops five 0.6 L Landing rings of molten gold (0.9 s tell,
//                    live striped Graze patch for 3.0 s, `tithe_rider.r1_patch_life_s` = 3.0). At 3.0 s, each
//                    molten puddle visibly hardens with a bright chime into a gold coin pickup (ordinary
//                    `coin` value, total gold from spills and cooled trail coins across the fight capped by
//                    `runner.trail_gold_cap` ...; once the cap is reached, puddles cool to dull grey slag
//                    instead of coins)."
//   Happens (l.159) "If the rider sweeps up at least three freshly cooled coins from the same trail within
//                    2.0 s of them hardening, the Tithe-Rider hears the clink, yanks his Hellhound's reins
//                    ... and skids the mount sideways into a 1.5 s open stagger
//                    (`tithe_rider.greed_stagger_s` = 1.5, `open_bonus_boss`, at most once per loop, not
//                    triggered after `runner.escape_s` expires)."
//   Can do  (l.160) "Wait 3.0 s for a molten trail to cool into coins, ride straight down the cooled line to
//                    scoop three coins within 2.0 s, and punish the greedy Tithe-Rider during his 1.5 s open
//                    skid".
//   Never   (l.161) "Never cools a puddle into a coin past `runner.trail_gold_cap`; never damages the rider
//                    once a puddle has cooled to a coin or grey slag; never skips the 0.9 s tell on R1."
//   Gold    (l.163) "Each Molten Tithe Spill (R1) puddle cools into one coin
//                    (`tithe_rider.trail_puddle.coins` = 1, up to five coins per spill) ... any spill or
//                    cooled puddle past the cap drops nothing (puddles cool to dull grey slag)."
//
// What it gives the role (runner.ts, RunnerSeams `begin`, `tick`, `patchLifeS`, `cooled` and `shies`): how
// long a puddle of the Caltrop Spill lies in this land, what a puddle of the Caltrop Spill becomes when its time
// has run (so many coins, or slag), and the word that it shies when the rider has swept up a trail's coins.
// The role lays the puddles with their tell, takes them up, lays the coins through its capped spill, stands
// open and takes the loop up again.
//
// Its state is the cooled puddles that are still fresh: where each lies, the tick it hardened (one trail
// hardens on one tick), the coins it cooled into and how many of them the rider has swept up.
//
// Every number is read by its name from src/data/. No number of the game is typed here.
//
// WAITS:
// - Nothing of the land table's Overrides: the Rider's four rows (l.152 to l.155) write one, the puddles'
//   life (l.152 `tithe_rider.r1_patch_life_s`), and it is handed here through the seam `patchLifeS`.
// - `tithe_rider.greed_coins` and `tithe_rider.greed_window_s` (l.159 "at least three ... within 2.0 s"): two
//   numbers the card writes with no name. They wait no more: the data names them since its DV16 (main
//   4d7e88cd). On a data set that holds none of a name the Rider never turns.
import type { BossFight, Ctx, Json, State, Tick } from '../contract/index';
import { sayMoment } from './beats';
import { dist, laySignOwn, namedOrNull, signOwn } from './role';
import type { Signature } from './role';
import { runnerOwn } from './runner';
import type { RunnerSeams } from './runner';

/** The key of fight.own this signature keeps its state under. */
export const MOLTEN_TRAIL_KEY = 'runner.la6';

/** No measure of the game: two places no farther apart than this are one place (as runner-la1.ts). */
const SAME = 1e-9;

export type Puddle = {
  /** Its middle, and the tick it hardened: the puddles of one trail harden on one tick. */
  x: number;
  y: number;
  at: Tick;
  /** The coins it cooled into, and the ids of those seen lying on the field. */
  laid: number;
  coins: number[];
  /** True once the field was looked at after it hardened. */
  looked: boolean;
  /** How many of its coins the rider has swept up. */
  swept: number;
};

export type MoltenTrailOwn = {
  /** The cooled puddles whose coins are still fresh, oldest first. A puddle that cooled to slag is not kept. */
  puddles: Puddle[];
  /** True from the sweep that earns the turn until the Rider skids: an attack under way is played out first. */
  heard: boolean;
  /** The loop of its last Greed Turn; -1 before the first. */
  turned: number;
  /** The tick the field was last looked at. */
  seen: Tick;
};

export function moltenTrailOwn(fight: BossFight): MoltenTrailOwn {
  return signOwn<MoltenTrailOwn>(fight, MOLTEN_TRAIL_KEY);
}

/**
 * The rider's sweep (l.159). A cooled coin is the field's ordinary coin: the field takes it off the ground
 * when the rider picks it up, and so a coin of a fresh puddle that lies no more was swept up.
 * PICK (l.159 "freshly cooled coins from the same trail" names no trail): a trail is the puddles of one
 * Molten Tithe Spill, which lock, go live and harden on the same ticks.
 * PICK (l.159 "at most once per loop" names no fate of a second sweep in the loop): it earns nothing, and it
 * is not kept for the next loop.
 * PICK (l.158 "hardens ... into a gold coin pickup" on the tick the rider stands in reach of it): a coin
 * that is not on the field at the first look after its puddle hardened was swept up on that tick.
 */
function watch(state: State, ctx: Ctx, fight: BossFight): void {
  const own = moltenTrailOwn(fight);
  const tick = state.clock.tick;
  if (own.seen === tick) return;
  own.seen = tick;
  const need = namedOrNull(ctx.data, 'tithe_rider.greed_coins');
  const windowS = namedOrNull(ctx.data, 'tithe_rider.greed_window_s');
  if (need === null || windowS === null) {
    own.puddles = [];
    return;
  }
  const fresh = ctx.ticks(windowS);
  const lying = state.field.coins;
  const taken = new Set<number>();
  for (const p of own.puddles) for (const id of p.coins) taken.add(id);
  for (const p of own.puddles) {
    if (tick - p.at > fresh) continue;
    if (!p.looked) {
      for (const c of lying) {
        if (p.coins.length >= p.laid) break;
        if (!taken.has(c.id) && dist(c.pos, p) <= SAME) {
          p.coins.push(c.id);
          taken.add(c.id);
        }
      }
      // The coins are laid on the tick it hardens: after that tick what is not found was swept up at once.
      if (p.coins.length >= p.laid || tick > p.at) p.looked = true;
    }
    if (p.looked) p.swept = p.laid - p.coins.filter((id) => lying.some((c) => c.id === id)).length;
  }
  // "within 2.0 s of them hardening" (l.159): an older puddle's coins are fresh no more.
  own.puddles = own.puddles.filter((p) => tick - p.at <= fresh);
  const role = runnerOwn(fight);
  const trails = [...new Set(own.puddles.map((p) => p.at))];
  for (const at of trails) {
    const swept = own.puddles.filter((p) => p.at === at).reduce((sum, p) => sum + p.swept, 0);
    if (swept < need) continue;
    // "at most once per loop" (l.159).
    if (own.turned !== role.loop) own.heard = true;
    own.puddles = own.puddles.filter((p) => p.at !== at);
  }
  // "not triggered after `runner.escape_s` expires" (l.159): a clink heard as it leaves for the gate is lost.
  if (role.leaving) own.heard = false;
}

/** Molten Trail and Greed Turn, for the Runner's role: `runner(frame, [moltenTrail()])`. */
export function moltenTrail(): Signature<RunnerSeams> {
  return {
    land: 6,
    role: 'Runner',
    name: 'Molten Trail and Greed Turn',
    key: MOLTEN_TRAIL_KEY,
    seams: {
      begin(_state, _ctx, fight) {
        const own: MoltenTrailOwn & Record<string, Json> = { puddles: [], heard: false, turned: -1, seen: -1 };
        laySignOwn(fight, MOLTEN_TRAIL_KEY, own);
      },

      tick(state, ctx, fight) {
        watch(state, ctx, fight);
      },

      /**
       * Sees (l.158): "live striped Graze patch for 3.0 s, `tithe_rider.r1_patch_life_s` = 3.0", the land's
       * own life of the Caltrop Spill's patches in place of the kit's (card R1).
       */
      patchLifeS(_state, ctx) {
        return ctx.data.number('tithe_rider.r1_patch_life_s');
      },

      /**
       * Sees (l.158) and Never (l.161): a puddle hardens into `tithe_rider.trail_puddle.coins` coins of the
       * ordinary `coin` value, and into slag where they would carry the fight's spilled gold past
       * `runner.trail_gold_cap`. The fight's gold is the role's count (RunnerOwn.spilt, land 1 gold), the
       * same the role's spill holds to the cap: the answer and the role's spill agree.
       */
      cooled(state, ctx, fight, body, at) {
        const coins = ctx.data.number('tithe_rider.trail_puddle.coins');
        const gold = coins * ctx.data.number('coin');
        if (!(coins > 0) || runnerOwn(fight).spilt + gold > ctx.data.number('runner.trail_gold_cap')) return { coins: 0 };
        // "bright coin-cooling chime; signature or counter moment: Molten Trail and Greed Turn" (the cue
        // B267); the card, l.158: "each molten puddle visibly hardens with a bright chime into a gold coin
        // pickup ... puddles cool to dull grey slag instead of coins".
        // PICK (the cue is one chime, and a trail's puddles harden on one tick): one chime a trail, said for
        // its first puddle that hardens into coins; a puddle that cools to slag chimes nothing.
        // To undo: the condition.
        const tick = state.clock.tick;
        if (!moltenTrailOwn(fight).puddles.some((p) => p.at === tick)) sayMoment(ctx, body, 'B267');
        moltenTrailOwn(fight).puddles.push({ x: at.x + 0, y: at.y + 0, at: tick, laid: coins, coins: [], looked: false, swept: 0 });
        return { coins };
      },

      // Collection runs after boss movement. A pulled coin can leave its
      // puddle on this very tick without having paid the rider yet.
      cooledCoin(fight, id) {
        const p = moltenTrailOwn(fight).puddles.at(-1)!;
        p.coins.push(id);
        p.looked = p.coins.length === p.laid;
      },

      /**
       * Happens (l.159): the clink is heard; the Rider skids, open for `tithe_rider.greed_stagger_s`. The
       * skid spills nothing: the card names no coins for it.
       * PICK (l.159 names no moment of the skid when the sweep falls in an attack; ENEMIES-bosses.md l.674
       * "It never takes away a tell"): the attack under way is played out and the Rider skids on the first
       * tick it flees after it.
       */
      shies(state, ctx, fight, body) {
        watch(state, ctx, fight);
        const own = moltenTrailOwn(fight);
        if (!own.heard) return null;
        own.heard = false;
        own.turned = runnerOwn(fight).loop;
        // "angry rein yank and skid; signature or counter moment: Molten Trail and Greed Turn" (the cue
        // B268): the tick the Rider skids.
        sayMoment(ctx, body, 'B268');
        return { openS: ctx.data.number('tithe_rider.greed_stagger_s'), coins: 0 };
      },
    },
  };
}
