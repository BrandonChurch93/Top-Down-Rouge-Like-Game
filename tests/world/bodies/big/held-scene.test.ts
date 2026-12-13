// A NAMED ELITE ON THE REAL LOOP AS THE SCENE LISTS HIM: the scene's own item of him, free and held, painted by
// the game's own line.
//
// WHY: ./held-ride.test.ts, ./held-loop.test.ts and ./rules-word-ride.test.ts hand his painter a word A TEST
// LAYS BY HAND, "as the scene lays it" (state, until and card of the body's act; `held` under the body's
// `stunUntil`), and each names the scene's own laying of the item NOT HELD ("the scene is not built here").
// Here the scene is built: the scene's model (src/scenes/level/model.ts, SceneModel, the scene's seat's, read
// and not written) is ticked with every step of the ride and its list is read.
//
// HOW: the ride of ./held-loop.test.ts (the elites' own real loop, tests/sim/enemies/elites/real-loop.ts,
// /root/boss_builder's, read and not written): each of this folder's two named elites on the tree's seed, plain
// from his land's first level and a VETERAN from the level the data names, the knight on his circle; a free ride
// until both cards were told and he walks again, then for every state of every card and each of two places in
// it (its first tick and its middle) the same ride with a hold laid there, as long as the card's own tell, on
// the body's `stunUntil` (src/sim/weapons/frame.ts: "The body stops (stunUntil)"). The game's own line of him
// (./index.ts, LINES) is registered for his look and his form (src/world/index.ts, register), on a book that
// answers every frame with one box (no size is tested here). On every tick the model is ticked with the step's
// events and its list is asked twice, at the tick and half a tick on; each time every item of his is counted
// and painted by the line on a sink that says the picture's moment, and the keys the line lays are read.
// Beside it stands the word ./held-loop.test.ts lays by hand, and the tick the rules say he came on screen
// (Enemy.onScreenTick, the item's `since`: his arrival's clock).
//
// WHAT IS HELD:
//  (1) the free ride meets a tell, a strike and a recovery of both cards, and the rules hold him on no tick;
//  (2) free, on every asking: the scene lists ONE item of him (a painted body's wind-up is its painter's own
//      keys: no second item of the scene's stand-in over the knight), the item says no hold, and the line lays
//      one key of his, the key and the clip's tick the hand-laid word names;
//  (3) held, the item wears the bit of a stun on the tick the hold was laid on and the hold's own ticks after
//      it, and on those ticks alone it says `heldSince`, the tick the hold was laid on, and `heldUntil`, the
//      body's `stunUntil` (src/scenes/level/kinds.ts, DrawItem.heldSince, heldUntil: "both or neither");
//  (4) through the hold every asking shows ONE thing, what the tick the hold was laid on shows: one item, held,
//      one key laid, the clip's tick, at the tick and between two;
//  (5) on every asking of a ride with a hold, as (2): one item, the hold as the rules say it, the key and the
//      clip's tick the hand-laid word names.
//  (6) the veteran Houndmaster ONCE MORE, the knight's circle half the lash's whole reach wide (by the data's
//      names, as ./veteran-act-scene.test.ts): there the free ride plays the lash as a tell, a strike, a SECOND
//      tell, a second strike and the recovery (game-plan/ENEMIES-elites.md l.92), so a hold is laid in each
//      state of the act his card adds too, and (1) to (5) are held of that ride.
// With (5), what ./held-loop.test.ts holds of the hand-laid word (the pose stands through the hold; thawed he
// goes on from where he stood) is held of the scene's own item.
// WHAT IT DOES NOT HOLD: a hold laid in his arrival (the item's `since` stands while he is held: elite.ts, "he
// stands ready in his idle's key, whatever of his arrival was left"); the ice of a Freeze (the scene lists it
// by the rules' word Enemy.shown, which the weapons write; the hold here is written on `stunUntil` alone) and
// the weapons' own laying of a Freeze; his bar, his marks and his place in the list; a size or a colour of
// what the line lays (the book is one box); the sheets' pack; a look on a built page.
// No number of the game is typed: every length is read from the ride or the card by name.
import { afterEach, describe, expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../../../src/contracts/world';
import { SceneModel } from '../../../../src/scenes/level/model';
import { cardsOfElite, eliteHas, eliteNumber } from '../../../../src/sim/enemies/elites/index';
import { enemyById } from '../../../../src/sim/index';
import { FLAG, register, unregister } from '../../../../src/world/index';
import { captainBody } from '../../../../src/world/bodies/big/captain';
import { eliteMomentOf, elitePoseAt } from '../../../../src/world/bodies/big/elite';
import type { EliteBody, EliteMoment } from '../../../../src/world/bodies/big/elite';
import { houndmasterBody } from '../../../../src/world/bodies/big/houndmaster';
import { LINES } from '../../../../src/world/bodies/big/index';
import { SHADOW_FRAME } from '../../../../src/world/bodies/regular';
import type { FrameBook } from '../../../../src/world/bodies/regular';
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
/** The level of his land the search for his ride begins at (real-loop.ts, rideTo, `from`), as ./held-loop.test.ts: a place in a list, no measure of the game. */
const FROM_LEVEL = 1;
const RIDES = [{ what: 'plain', veteran: false, from: FROM_LEVEL }, { what: 'a veteran', veteran: true, from: VETERAN_FROM }] as const;
/** The Houndmaster's card whose veteran's act asks the knight near (game-plan/ENEMIES-elites.md l.92), and its states as a veteran plays them there. */
const LASH = 'Chain-Collar Lash, Houndmaster';
const LASH_OF_A_VETERAN: readonly string[] = ['tell', 'strike', 'tell', 'strike', 'recover'];
/**
 * The rides: each elite plain and a veteran on the circle as wide as the longest reach of his cards, and the veteran
 * Houndmaster ONCE MORE on a circle half the lash's whole reach wide (`near`), where he plays the act his card adds
 * (./veteran-act-scene.test.ts): on the wide circle he does not, and a hold in that act was ridden nowhere.
 */
const CASES = [
  ...ELITES.flatMap((e) => RIDES.map((r) => ({ ...e, ...r, near: false }))),
  { ...ELITES.find((e) => e.name === 'Houndmaster')!, what: 'a veteran, the knight near', veteran: true, from: VETERAN_FROM, near: true },
];
/** The item's kind of a body of the rules (src/contracts/world.ts, WorldKind). */
const ENEMY = 'enemy';
/** The frames of his part the line lays beside his key: the edge, the rim, a stored shape of a hit. */
const BESIDE = ['/edge-', '/rim-', '/flash-'] as const;

/** A book that answers every frame but a stored shape of a hit with one box, as ./carried-death-scene.test.ts: the painter asks it whether a key is held and how large it is, and no size is tested here. */
const book: FrameBook = (name) => (name === SHADOW_FRAME ? { wL: 2, hL: 0.5, ax: 0.5, ay: 0.5 } : name.includes('/flash-') ? null : { wL: 2, hL: 4, ax: 0.5, ay: 1 });

const registered: [look: string, form: string][] = [];
afterEach(() => { for (const [look, form] of registered.splice(0)) unregister(ENEMY, look, form); });

/**
 * One tick of a ride: the rules' tick; the card and its state (WALK between cards); whether the rules hold him; the two ticks of
 * a hold his item says ('' where it says neither); and what each of the two askings shows, by the scene's item
 * and by the hand-laid word.
 */
interface Row { readonly now: number; readonly st: string; readonly held: boolean; readonly says: string; readonly scene: readonly string[]; readonly hand: readonly string[] }

describe('a named elite on the real loop as the scene lists him: the scene\'s own item, free and held, painted by the game\'s own line', () => {
  for (const { name, body, what, veteran, from, near } of CASES) {
    it(`${name}, ${what}: the scene lists one item of him, it says the hold the rules lay, and the line lays the key the hand-laid word names`, { timeout: REAL_LOOP_MS }, () => {
      const { clips, part, id: look } = body();
      const cards = cardsOfElite((s) => probe.ctx.ticks(s), probe.data.stepHz, name, veteran);
      const far = near ? half(eliteNumber(LASH, 'rangeFrom_L') + eliteNumber(LASH, 'range_L')) : Math.max(...cards.filter((c) => eliteHas(c.heading, 'range_L')).map((c) => eliteNumber(c.heading, 'range_L')));
      /**
       * His ride from its first tick, the scene's model ticked with it. `holdAt`: the tick of the ride (from 0) a
       * hold of `hold` ticks is laid on, and the ride goes `most` ticks; null for the free ride, which goes until
       * both cards were told and he walks again, at most the time the level's first slot would have taken to fall due.
       */
      const ridden = (holdAt: number | null, hold: number, most: number): { rows: Row[]; level: string } => {
        const { ride, level } = rideTo(name, from, far, SEED);
        const { sim, state } = ride;
        const model = new SceneModel();
        let line: ((item: WorldItem, sink: WorldSink) => void) | undefined;
        const cap = holdAt === null ? sim.ctx.ticks(sim.data.level(level).eliteTimesS[0]!) : most;
        const rows: Row[] = [], told = new Set<string>();
        let walks = true;
        while (rows.length < cap && !(holdAt === null && told.size === cards.length && walks)) {
          const events = ride.step();
          const e = enemyById(state, ride.id);
          if (!e || e.gone || e.hp <= 0) break;
          // the game's own line for his look and his form
          if (!line) {
            line = LINES.find((l) => l.look === look && l.form === e.form)!.painter(book);
            register(ENEMY, look, e.form, line);
            registered.push([look, e.form]);
          }
          const now = state.clock.tick, act = e.act;
          // as the weapons lay a hold (src/sim/weapons/frame.ts): the body stands from the next tick for `hold` ticks
          if (rows.length === holdAt) e.stunUntil = Math.max(e.stunUntil, now + 1 + hold);
          const held = now < e.stunUntil;
          model.tick(state, events);
          // the word ./held-loop.test.ts lays by hand, and the tick the rules say he came on screen
          const byHand: EliteMoment = { id: e.id, held, ...(act ? { state: act.state, until: act.until, card: act.card } : {}), ...(e.onScreenTick >= 0 ? { since: e.onScreenTick } : {}) };
          const scene: string[] = [], hand: string[] = [];
          let says = '';
          for (const share of [0, half(1)]) {
            const at = now + share;
            const his = model.list(state, share).filter((it) => it.kind === ENEMY && it.id === e.id).map((it) => ({ ...it }));
            const laid: string[] = [];
            const sink = { now: at, picture: (frame: string) => { if (frame.startsWith(`${part}/`) && !BESIDE.some((b) => frame.includes(b))) laid.push(frame.slice(part.length + 1)); } } as unknown as WorldSink;
            for (const it of his) line(it as unknown as WorldItem, sink);
            const first = his[0];
            const pose = first ? elitePoseAt(clips, eliteMomentOf(first as unknown as WorldItem), at) : undefined;
            const bit = first !== undefined && (first.flags & FLAG.stunned) !== 0;
            scene.push(`${his.length} of him, ${bit ? 'held' : 'free'}, laid ${laid.join(' and ')}: ${pose ? `${pose.frame} at ${pose.t}` : 'none'}`);
            const p = elitePoseAt(clips, byHand, at);
            hand.push(`1 of him, ${held ? 'held' : 'free'}, laid ${p.frame}: ${p.frame} at ${p.t}`);
            if (share === 0 && first && (first.heldSince !== undefined || first.heldUntil !== undefined)) says = `${bit ? '' : 'no bit, '}${String(first.heldSince)} to ${String(first.heldUntil)}`;
          }
          rows.push({ now, st: act ? `${act.card} | ${act.state}` : WALK, held, says, scene, hand });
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
      if (near) expect(runs.filter((r) => r.st.startsWith(`${LASH} | `)).map((r) => r.st.slice(`${LASH} | `.length)), `${level}: the states of the lash on the free ride, the knight near`).toEqual(LASH_OF_A_VETERAN);
      expect(free.map((r) => r.scene), `${level}: the free ride, the scene's item against the hand-laid word`).toEqual(free.map((r) => r.hand));
      for (const run of runs) for (const at of [run.from, run.from + Math.floor(half(run.ticks))]) {
        // the hold: as long as the tell of the card under way (as tests/sim/enemies/elites/act.test.ts)
        const hold = cards.find((c) => run.st.startsWith(`${c.heading} | `))!.acts[0]!.tell;
        const where = `${level}: a hold of ${hold} ticks laid on tick ${at} (${run.st}, from ${run.from}, ${run.ticks} ticks)`;
        const { rows } = ridden(at, hold, run.from + run.ticks + hold);
        // the tick of the rules the hold was laid on
        const laidOn = rows[at]!.now;
        expect(rows.map((r) => r.says), `${where}: the two ticks of a hold his item says, tick for tick`)
          .toEqual(rows.map((_, i) => (i >= at && i <= at + hold ? `${laidOn} to ${laidOn + 1 + hold}` : '')));
        expect([...new Set(rows.filter((r) => r.says !== '').flatMap((r) => r.scene))], `${where}: what the askings show through the hold`).toEqual([rows[at]!.scene[0]]);
        expect(rows.map((r) => r.scene), `${where}: the scene's item against the hand-laid word`).toEqual(rows.map((r) => r.hand));
      }
    });
  }
});
