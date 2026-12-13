// A NAMED ELITE HELD ON THE REAL LOOP: what his painter shows through a hold the enemies' module itself plays, by
// the item's word and by the dev page's `rules` word.
//
// WHY: ./held-ride.test.ts holds a held elite on the rules' BED (tests/sim/enemies/elites/bed.ts), whose step is
// "a STAND-IN for the enemies' module": the bed plays the module's and the hand's share of a held tick itself.
// In the game the module plays it (src/sim/enemies/index.ts, `thinkHand`: under the body's `stunUntil` it calls
// `standStill` and the hand's `hold` and thinks no further), and ./rules-word-ride.test.ts names a held elite
// NOT HELD on its rides. Here the ride is the real loop's and the hold is the module's own.
//
// HOW: the elites' own real loop (tests/sim/enemies/elites/real-loop.ts, /root/boss_builder's, read and not
// written), as ./rules-word-ride.test.ts rides it: each of this folder's two named elites on the tree's seed,
// plain from his land's first level and a VETERAN from the level the data names, the knight on his circle. A
// free ride goes until every card of his was told and he walks again, and names the ticks each state of each card
// begins at and how long it runs. Then, for every such state and each of two places in it (its first tick and
// its middle), the same ride again with a hold laid there, as long as the card's own tell, on the body's
// `stunUntil`, the word the weapons write a Freeze and a stun in (src/sim/weapons/frame.ts: "The body stops
// (stunUntil)"). On every tick the painter is asked twice, at the tick and half a tick on (the scene draws
// between two ticks), with the word the scene's item says (state, until, card of the body's act:
// src/scenes/level/model.ts; `held` while the rules hold him) and with the page's word
// (src/world/bodies/big/dev/rules-word.ts: the hand's bag).
//
// WHAT IS HELD:
//  (1) the free ride meets what the test means to hold, a tell, a strike and a recovery of every card of his, and
//      nothing holds him on it;
//  (2) the hold holds him for its own length and the tick it was laid on;
//  (3) through the hold he shows ONE pose, the key and the clip's tick of the tick the hold was laid on, at the
//      tick and between two (the lead's ruling of Dec 6, 2026, 7:48 AM MT: "A HELD GIANT HOLDS HIS KEY as a
//      regular does"; an elite the same: src/world/bodies/big/elite.ts, `alive`, the PICK at HELD);
//  (4) the page's word names the pose the item's word names on every asking of the ride, held or free;
//  (5) thawed, he goes on from where he stood: to the end of the state the hold was laid in, the ride with the
//      hold folded to its one tick shows, state for state and tick for tick, what the free ride shows.
// WHAT IT DOES NOT HOLD: the ride after that state's end (the knight rode on through the hold, so what the hand
// chooses next is another ride's); the weapons' own laying of a Freeze (its length and its resistance are the
// weapons'; the hold here is written on the word they write); the scene's own laying of the item and of its bit
// of a stun (the scene is not built here; `held` is said for every tick under the body's `stunUntil`).
// No number of the game is typed: every length is read from the ride or the card by name.
import { describe, expect, it } from 'vitest';
import { cardsOfElite, eliteHas, eliteNumber } from '../../../../src/sim/enemies/elites/index';
import { enemyById } from '../../../../src/sim/index';
import { captainBody } from '../../../../src/world/bodies/big/captain';
import { eliteMomentFromRules, eliteSaidOf } from '../../../../src/world/bodies/big/dev/rules-word';
import { elitePoseAt } from '../../../../src/world/bodies/big/elite';
import type { EliteBody, EliteClips, EliteMoment } from '../../../../src/world/bodies/big/elite';
import { houndmasterBody } from '../../../../src/world/bodies/big/houndmaster';
import { half } from '../../../sim/enemies/elites/bed';
import { REAL_LOOP_MS, VETERAN_FROM, probe, rideTo } from '../../../sim/enemies/elites/real-loop';

/** The tree's seed (the lead's rule: one seed for what is made). */
const SEED = 20261202;
const ELITES: readonly { name: string; body: () => EliteBody }[] = [
  { name: 'Ironclad Captain', body: captainBody },
  { name: 'Houndmaster', body: houndmasterBody },
];
/** The states of a card, as the item carries them (src/sim/contract/types.ts, EnemyAct). */
const CARD_STATES = ['tell', 'strike', 'recover'] as const;
/** The word of a tick on which he plays no card. */
const WALK = 'walk';
/** The level of his land the search for his ride begins at (real-loop.ts, rideTo, `from`), as ./rules-word-ride.test.ts: a place in a list, no measure of the game. */
const FROM_LEVEL = 1;
const RIDES = [{ what: 'plain', veteran: false, from: FROM_LEVEL }, { what: 'a veteran', veteran: true, from: VETERAN_FROM }] as const;

/** One tick of a ride: the card and its state (WALK between cards), whether the rules hold him, and the pose asked at the tick and half a tick on, by the item's word and by the page's. */
interface Row { readonly st: string; readonly held: boolean; readonly game: readonly string[]; readonly page: readonly string[] }

const said = (clips: EliteClips, m: EliteMoment, now: number): string => {
  const pose = elitePoseAt(clips, m, now);
  return `${pose.frame} at ${pose.t}`;
};

describe('a named elite held on the real loop: his painter by the item\'s word and by the page\'s', () => {
  for (const { name, body } of ELITES) for (const { what, veteran, from } of RIDES) {
    it(`${name}, ${what}: held in every state of every card of his he stands on one pose, the page says the same, and thawed he goes on from there`, { timeout: REAL_LOOP_MS }, () => {
      const clips = body().clips;
      const cards = cardsOfElite((s) => probe.ctx.ticks(s), probe.data.stepHz, name, veteran);
      const far = Math.max(...cards.filter((c) => eliteHas(c.heading, 'range_L')).map((c) => eliteNumber(c.heading, 'range_L')));
      /**
       * His ride from its first tick. `holdAt`: the tick of the ride (from 0) a hold of `hold` ticks is laid on, and
       * the ride goes `most` ticks; null for the free ride, which goes until every card of his was told and he walks
       * again, at most the time the level's first slot would have taken to fall due.
       */
      const ridden = (holdAt: number | null, hold: number, most: number): { rows: Row[]; level: string } => {
        const { ride, level } = rideTo(name, from, far, SEED);
        const { sim, state } = ride;
        const cap = holdAt === null ? sim.ctx.ticks(sim.data.level(level).eliteTimesS[0]!) : most;
        const rows: Row[] = [], told = new Set<string>();
        let walks = true;
        while (rows.length < cap && !(holdAt === null && told.size === cards.length && walks)) {
          ride.step();
          const e = enemyById(state, ride.id);
          if (!e || e.gone || e.hp <= 0) break;
          const now = state.clock.tick, act = e.act;
          // as the weapons lay a hold (src/sim/weapons/frame.ts): the body stands from the next tick for `hold` ticks
          if (rows.length === holdAt) e.stunUntil = Math.max(e.stunUntil, now + 1 + hold);
          const held = now < e.stunUntil;
          // the item's word, as the scene lays it from the body's act (src/scenes/level/model.ts: state, until, card)
          const item: EliteMoment = act ? { id: e.id, state: act.state, until: act.until, card: act.card, held } : { id: e.id, held };
          // the page's word: the hand's own bag
          const pages = eliteMomentFromRules({ id: e.id, held }, eliteSaidOf(e.ai['elite']));
          const asks = [now, now + half(1)];
          rows.push({ st: act ? `${act.card} | ${act.state}` : WALK, held, game: asks.map((a) => said(clips, item, a)), page: asks.map((a) => said(clips, pages, a)) });
          walks = act === undefined;
          if (act) told.add(act.card);
        }
        return { rows, level };
      };
      const { rows: free, level } = ridden(null, 0, 0);
      // the first tick of each state of each card of the free ride, and the ticks it runs
      const runs = free.map((r, i) => ({ st: r.st, from: i })).filter((r, i) => i === 0 || r.st !== free[i - 1]!.st)
        .map((r, k, all) => ({ ...r, ticks: (all[k + 1]?.from ?? free.length) - r.from })).filter((r) => r.st !== WALK);
      expect([[...new Set(runs.map((r) => r.st))].sort(), free.some((r) => r.held)], `${level}: the states the free ride meets (${free.length} ticks), and whether a thing holds him on it`)
        .toEqual([cards.flatMap((c) => CARD_STATES.map((s) => `${c.heading} | ${s}`)).sort(), false]);
      for (const run of runs) for (const at of [run.from, run.from + Math.floor(half(run.ticks))]) {
        // the hold: as long as the tell of the card under way (as tests/sim/enemies/elites/act.test.ts)
        const hold = cards.find((c) => run.st.startsWith(`${c.heading} | `))!.acts[0]!.tell;
        const where = `${level}: a hold of ${hold} ticks laid on tick ${at} (${run.st}, from ${run.from}, ${run.ticks} ticks)`;
        const end = run.from + run.ticks;
        const { rows } = ridden(at, hold, end + hold);
        const held = rows.filter((r) => r.held);
        // the tick the hold was laid on and the `hold` ticks after it
        expect(rows.flatMap((r, i) => (r.held ? [i] : [])), `${where}: the ticks he is held`).toEqual(Array.from({ length: hold + 1 }, (_, k) => at + k));
        expect([...new Set(held.flatMap((r) => r.game))], `${where}: the poses shown through the hold`).toEqual([rows[at]!.game[0]]);
        expect(rows.map((r) => r.page), `${where}: the page's word against the item's`).toEqual(rows.map((r) => r.game));
        expect(rows.filter((r, i) => !r.held || i === at).map((r) => `${r.st}: ${r.game[0]}`), `${where}: to the state's end, the ride with the hold folded to one tick`)
          .toEqual(free.slice(0, end).map((r) => `${r.st}: ${r.game[0]}`));
      }
    });
  }
});
