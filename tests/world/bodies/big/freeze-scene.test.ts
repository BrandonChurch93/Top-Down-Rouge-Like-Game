// THE WEAPONS' OWN FREEZE ON A NAMED ELITE ON THE REAL LOOP, AS THE SCENE LISTS IT: his item, the ice after him,
// the box his line tells the ice, and the thaw.
//
// WHY: ./held-scene.test.ts holds the scene's own item of a named elite under a hold A TEST WRITES on the body's
// `stunUntil`, as long as the card's own tell, and names NOT HELD "the ice of a Freeze (the scene lists it by
// the rules' word Enemy.shown, which the weapons write)" and "the weapons' own laying of a Freeze". In the game
// the hold of an elite is the weapons' Freeze: an elite takes it in every state of a card
// (src/sim/weapons/frame.ts, `freeze`: "An elite, a giant and a boss take it for boss_freeze_resistance of its
// length. A giant or a boss hard-freezes only with no committed tell or strike"), and
// game-plan/BALANCE-build.md l.94 says what it is: "When a regular or an elite freezes, its body and all its
// clocks stop." and "At the thaw the body, clocks and marks resume from the same point." Here the Freeze is
// the weapons' own, of the weapons' own length.
//
// HOW: the ride of ./held-scene.test.ts (the elites' own real loop, tests/sim/enemies/elites/real-loop.ts,
// /root/boss_builder's, read and not written; the scene's model, src/scenes/level/model.ts, the scene's seat's,
// read and not written, ticked with every step): each of this folder's two named elites on the tree's seed,
// plain from his land's first level and a VETERAN from the level the data names; a free ride until every card of his
// was told and he walks again, then for every state of every card and each of two places in it (its first
// tick and its middle) the same ride with a Freeze laid there by the weapons' own `freeze`, called as
// tests/sim/weapons/lr67_real_fight.test.ts calls it, and the weapons' own `showStatuses` after it. The
// weapons lay a Freeze inside a step and write what every body shows "once a tick at the end of step 7"; here
// both are called right after the step, on that step's state, so the tick the Freeze is laid on shows it
// (with `showStatuses` left out that tick lists the scene's mark of a stun and no ice, and the ice says the
// tick after: a control of this test).
// The game's own line of him (./index.ts, LINES) is registered for his look and his form, and the bodies'
// painter of the ice by code (src/world/bodies/ice.ts, frozenMark, /root/bodies_builder's, read and not
// written) for the ice's item, on a book that answers every frame with one box. On every tick the model's list
// is asked at the tick and half a tick on; his items are painted in the order listed on one sink, and the box
// the ice was laid round is read (ice.ts, icedBox: "for a dev page and a test that holds where the ice lies,
// by the box and never by the shapes of its look").
//
// WHAT IS HELD:
//  (1) the free ride meets a tell, a strike and a recovery of every card of his; nothing holds him and no ice is
//      listed on it;
//  (2) frozen, from the tick the Freeze was laid on to the tick before the body's `stunUntil`, and on no other
//      tick: his item is listed once and the ice right after it; his item says `heldSince`, the tick it was
//      laid on, and `heldUntil`, the body's `stunUntil`, and the ice says the same two ticks;
//  (3) through the Freeze every asking shows ONE thing, what the tick it was laid on shows: one item of him,
//      held, one key laid, the clip's tick, at the tick and between two;
//  (4) through the Freeze the ice is laid round ONE box, the one his line told in that picture: his own (his
//      id), standing on his feet (its lower side at his place, its middle over it), as wide and as high on
//      every asking;
//  (5) thawed, he goes on from where he stood: to the end of the state the Freeze was laid in, the ride with
//      the frozen ticks folded to the one it was laid on shows, state for state and tick for tick, what the
//      free ride shows.
//  (6) the veteran Houndmaster ONCE MORE, the knight's circle half the lash's whole reach wide (by the data's
//      names, as ./veteran-act-scene.test.ts): there the free ride plays the lash as a tell, a strike, a SECOND
//      tell, a second strike and the recovery (game-plan/ENEMIES-elites.md l.92), so a Freeze is laid in each
//      state of the act his card adds too, and (1) to (5) are held of that ride.
// WHAT IT DOES NOT HOLD: the Freeze's length (the weapons': it is read from the body); a Freeze laid by a
// weapon's own hit, its Chill before it, its immunity after it and the events told of it; a Freeze in his
// arrival (./arrival-held-scene.test.ts); the thaw's item and its look; the ice's look, its size on a pack's frames and the telling of a
// long hold's end (the bodies' painter's); how wide and how high his box is against his key's frame (the box
// is read from the ride and held to be one, his and on his feet; with no box told the ice lies round his
// place and not on his feet: a control of this test); his bar and his marks; the ride after the frozen
// state's end.
// No number of the game is typed: every length is read from the ride, the body or the data by name.
import { afterEach, describe, expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../../../src/contracts/world';
import { SceneModel } from '../../../../src/scenes/level/model';
import { cardsOfElite, eliteHas, eliteNumber } from '../../../../src/sim/enemies/elites/index';
import { enemyById } from '../../../../src/sim/index';
import { freeze, showStatuses } from '../../../../src/sim/weapons/frame';
import { FLAG, register, unregister } from '../../../../src/world/index';
import { captainBody } from '../../../../src/world/bodies/big/captain';
import { eliteMomentOf, elitePoseAt } from '../../../../src/world/bodies/big/elite';
import type { EliteBody } from '../../../../src/world/bodies/big/elite';
import { houndmasterBody } from '../../../../src/world/bodies/big/houndmaster';
import { LINES } from '../../../../src/world/bodies/big/index';
import { FROZEN_ITEM, frozenMark, icedBox } from '../../../../src/world/bodies/ice';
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
 * (./veteran-act-scene.test.ts): on the wide circle he does not, and a Freeze in that act was ridden nowhere.
 */
const CASES = [
  ...ELITES.flatMap((e) => RIDES.map((r) => ({ ...e, ...r, near: false }))),
  { ...ELITES.find((e) => e.name === 'Houndmaster')!, what: 'a veteran, the knight near', veteran: true, from: VETERAN_FROM, near: true },
];
/** The kinds of the items of a body and of its marks (src/contracts/world.ts, WorldKind). */
const ENEMY = 'enemy', STATUS = 'status';
/** The frames of his part the line lays beside his key: the edge, the rim, a stored shape of a hit. */
const BESIDE = ['/edge-', '/rim-', '/flash-'] as const;
/** How near two lengths in L are the same to this test: the test's own, far under any length drawn. */
const NEAR_L = 1e-9;
/** The places after the point a side of the ice's box is written with in a message: the test's own. */
const PLACES = 6;

/** A book that answers every frame but a stored shape of a hit with one box, as ./held-scene.test.ts: no size of a pack is tested here. */
const book: FrameBook = (name) => (name === SHADOW_FRAME ? { wL: 2, hL: 0.5, ax: 0.5, ay: 0.5 } : name.includes('/flash-') ? null : { wL: 2, hL: 4, ax: 0.5, ay: 1 });

const registered: [kind: typeof ENEMY | typeof STATUS, look: string, form: string][] = [];
afterEach(() => { for (const [kind, look, form] of registered.splice(0)) unregister(kind, look, form); });

/**
 * One tick of a ride: the rules' tick and the body's `stunUntil`; the card and its state (WALK between cards);
 * what the list says of a hold ('' where his item wears no bit and no ice is listed); what each of the two
 * askings shows; the first asking's key and clip's tick alone; where the ice was laid in each asking ('' where
 * none was) and its box's two sides.
 */
interface Row { readonly now: number; readonly stun: number; readonly st: string; readonly says: string; readonly scene: readonly string[]; readonly pose: string; readonly ice: readonly string[]; readonly sides: string }

describe('the weapons\' own Freeze on a named elite on the real loop, as the scene lists it: his item, the ice after him, the box his line tells it, the thaw', () => {
  for (const { name, body, what, veteran, from, near } of CASES) {
    it(`${name}, ${what}: frozen in every state of every card of his he and his ice say the hold, he stands on one key in one box of ice, and thawed he goes on from there`, { timeout: REAL_LOOP_MS }, () => {
      const { clips, part, id: look } = body();
      const cards = cardsOfElite((s) => probe.ctx.ticks(s), probe.data.stepHz, name, veteran);
      const far = near ? half(eliteNumber(LASH, 'rangeFrom_L') + eliteNumber(LASH, 'range_L')) : Math.max(...cards.filter((c) => eliteHas(c.heading, 'range_L')).map((c) => eliteNumber(c.heading, 'range_L')));
      /**
       * His ride from its first tick, the scene's model ticked with it. `freezeAt`: the tick of the ride (from 0)
       * the weapons' Freeze is laid on, and the ride goes `most` ticks; null for the free ride, which goes until
       * every card of his was told and he walks again, at most the time the level's first slot would have taken to fall due.
       */
      const ridden = (freezeAt: number | null, most: number): { rows: Row[]; level: string } => {
        const { ride, level } = rideTo(name, from, far, SEED);
        const { sim, state } = ride;
        const model = new SceneModel();
        let line: ((item: WorldItem, sink: WorldSink) => void) | undefined;
        const cap = freezeAt === null ? sim.ctx.ticks(sim.data.level(level).eliteTimesS[0]!) : most;
        const rows: Row[] = [], told = new Set<string>();
        let walks = true;
        while (rows.length < cap && !(freezeAt === null && told.size === cards.length && walks)) {
          const events = ride.step();
          const e = enemyById(state, ride.id);
          if (!e || e.gone || e.hp <= 0) break;
          // the game's own line for his look and his form, and the bodies' painter of the ice
          if (!line) {
            line = LINES.find((l) => l.look === look && l.form === e.form)!.painter(book);
            register(ENEMY, look, e.form, line);
            register(STATUS, FROZEN_ITEM.look, FROZEN_ITEM.form, frozenMark);
            registered.push([ENEMY, look, e.form], [STATUS, FROZEN_ITEM.look, FROZEN_ITEM.form]);
          }
          const now = state.clock.tick, act = e.act;
          // the weapons' own Freeze, and what every body shows written anew, as the weapons do both within a step
          if (rows.length === freezeAt) {
            freeze({ now, ctx: sim.ctx, state }, e);
            showStatuses(state, sim.ctx);
          }
          model.tick(state, events);
          const scene: string[] = [], ice: string[] = [];
          let says = '', pose = '', sides = '';
          for (const share of [0, half(1)]) {
            const at = now + share;
            // his own items and his marks, in the order listed
            const his = model.list(state, share).filter((it) => it.id === e.id && (it.kind === ENEMY || it.kind === STATUS)).map((it) => ({ ...it }));
            const bodies = his.filter((it) => it.kind === ENEMY), first = bodies[0];
            const laid: string[] = [];
            let iced = false;
            const sink = { now: at, add: () => undefined, picture: (frame: string) => { if (frame.startsWith(`${part}/`) && !BESIDE.some((b) => frame.includes(b))) laid.push(frame.slice(part.length + 1)); } } as unknown as WorldSink;
            for (const it of his) {
              if (it.kind === ENEMY) line(it as unknown as WorldItem, sink);
              else if (it.look === FROZEN_ITEM.look) { frozenMark(it as unknown as WorldItem, sink); iced = true; }
            }
            const p = first ? elitePoseAt(clips, eliteMomentOf(first as unknown as WorldItem), at) : undefined;
            const bit = first !== undefined && (first.flags & FLAG.stunned) !== 0;
            scene.push(`${bodies.length} of him, ${bit ? 'held' : 'free'}, laid ${laid.join(' and ')}: ${p ? `${p.frame} at ${p.t}` : 'none'}`);
            // the box the ice was laid round in this asking: whose, and where it stands against his drawn place
            const box = iced ? icedBox() : null;
            if (box && first) {
              const onFeet = Math.abs(box.cx - first.x) < NEAR_L && Math.abs(box.cy + half(box.h) - first.y) < NEAR_L;
              ice.push(`round ${box.id === e.id ? 'him' : 'another'}, ${onFeet ? 'on his feet' : 'off his feet'}, ${box.w.toFixed(PLACES)} by ${box.h.toFixed(PLACES)}`);
              if (share === 0) sides = `${box.w.toFixed(PLACES)} by ${box.h.toFixed(PLACES)}`;
            } else ice.push(iced ? 'laid round no box of a body' : '');
            if (share === 0) {
              pose = p ? `${p.frame} at ${p.t}` : 'none';
              const marks = his.filter((it) => it.kind === STATUS && it.look === FROZEN_ITEM.look);
              if (bit || marks.length > 0 || first?.heldSince !== undefined || first?.heldUntil !== undefined) {
                says = `${his.map((it) => (it.kind === ENEMY ? 'he' : it.look)).join(', ')}; he says ${String(first?.heldSince)} to ${String(first?.heldUntil)}${bit ? '' : ', no bit'}; the ice says ${marks.map((m) => `${String(m.stateSince)} to ${String(m.until)}`).join(' and ')}`;
              }
            }
          }
          rows.push({ now, stun: e.stunUntil, st: act ? `${act.card} | ${act.state}` : WALK, says, scene, pose, ice, sides });
          walks = act === undefined;
          if (act) told.add(act.card);
        }
        return { rows, level };
      };
      const { rows: free, level } = ridden(null, 0);
      // the first tick of each state of each card of the free ride, and the ticks it runs
      const runs = free.map((r, i) => ({ st: r.st, from: i })).filter((r, i) => i === 0 || r.st !== free[i - 1]!.st)
        .map((r, k, all) => ({ ...r, ticks: (all[k + 1]?.from ?? free.length) - r.from })).filter((r) => r.st !== WALK);
      expect([[...new Set(runs.map((r) => r.st))].sort(), free.some((r) => r.says !== '' || r.ice.some((i) => i !== ''))], `${level}: the states the free ride meets (${free.length} ticks), and whether a hold or an ice is said on it`)
        .toEqual([cards.flatMap((c) => CARD_STATES.map((s) => `${c.heading} | ${s}`)).sort(), false]);
      if (near) expect(runs.filter((r) => r.st.startsWith(`${LASH} | `)).map((r) => r.st.slice(`${LASH} | `.length)), `${level}: the states of the lash on the free ride, the knight near`).toEqual(LASH_OF_A_VETERAN);
      // the longest a Freeze of the weapons stands on a body that resists none of it: the ride goes that far past the state's end
      const longest = probe.ctx.ticks(probe.data.number('status_freeze_s'));
      for (const run of runs) for (const at of [run.from, run.from + Math.floor(half(run.ticks))]) {
        const end = run.from + run.ticks;
        const { rows } = ridden(at, end + longest);
        // the tick of the rules the Freeze was laid on, and the tick the weapons wrote its end on
        const laidOn = rows[at]!.now, until = rows[at]!.stun, length = until - laidOn;
        const where = `${level}: the weapons' Freeze laid on tick ${at} (${run.st}, from ${run.from}, ${run.ticks} ticks), ${length} ticks long`;
        const frozen = rows.filter((r) => r.says !== '');
        expect(rows.map((r) => r.says), `${where}: what the list says of the hold, tick for tick`)
          .toEqual(rows.map((_, i) => (i >= at && i < at + length ? `he, ${FROZEN_ITEM.look}; he says ${laidOn} to ${until}; the ice says ${laidOn} to ${until}` : '')));
        expect([...new Set(frozen.flatMap((r) => r.scene))], `${where}: what the askings show through the Freeze`).toEqual([rows[at]!.scene[0]]);
        expect([...new Set(rows.flatMap((r) => r.ice))].sort(), `${where}: where the ice is laid, on every asking of the ride`).toEqual(['', `round him, on his feet, ${rows[at]!.sides}`]);
        expect(rows.filter((r, i) => r.says === '' || i === at).slice(0, end).map((r) => `${r.st}: ${r.pose}`), `${where}: to the state's end, the ride with the Freeze folded to one tick`)
          .toEqual(free.slice(0, end).map((r) => `${r.st}: ${r.pose}`));
      }
    });
  }
});
