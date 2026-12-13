// A NAMED ELITE HELD IN HIS ARRIVAL, ON THE REAL LOOP, AS THE SCENE LISTS HIM: held, his rim stands as it is at the
// thaw, so it never falls and never jumps there.
//
// WHY: ./held-scene.test.ts and ./freeze-scene.test.ts lay a hold and the weapons' own Freeze in every state of
// his cards and each names a hold laid in his ARRIVAL not held. An elite is "immediately targetable" while he
// plays his arrival (game-plan/ENEMIES-elites.md l.18), so a weapon can freeze him there. MEASURED on a probe of
// Dec 13, 2026 (the Ironclad Captain and a veteran Houndmaster on this loop): a hold shorter than what is left
// of the arrival, laid on its first tick, showed him with his rim WHOLE while held (src/world/bodies/big/elite.ts,
// elitePoseAt, until this row's cure: "a held elite's rim is whole"), then, thawed, with NO rim, then with the rim
// rising again: whole, gone, rising. The weapons' whole Freeze did not show it (thawed he is in the arrival's
// last key or walks); a mutation's Freeze is that length times the mutation's own share
// (src/sim/weapons/mutation.ts, controlOf), so a weapon can lay the short one.
//
// HOW: the ride of ./held-scene.test.ts (the elites' own real loop, tests/sim/enemies/elites/real-loop.ts,
// /root/boss_builder's, read and not written; the scene's model, src/scenes/level/model.ts, the scene's seat's,
// read and not written, ticked with every step and its list read; the game's own line of him, ./index.ts, LINES,
// on a book that answers every frame with one box): each of this folder's two named elites on the tree's seed,
// plain and a veteran. A free ride from its first tick until the arrival's clock is over (the clip's ticks from
// the tick the rules say he came on screen, Enemy.onScreenTick, the item's `since`) and the ticks of its first
// key more. Then, for the first tick of EVERY key of the arrival and each of two ways, the same ride with a hold
// laid there, until he is free again and the arrival's clock is over: a SHORT hold, as long as the arrival's
// first key, on the body's `stunUntil` (src/sim/weapons/frame.ts: "The body stops (stunUntil)"), and THE
// WEAPONS' OWN FREEZE (src/sim/weapons/frame.ts, freeze, and showStatuses after it, as ./freeze-scene.test.ts).
// On every tick the list is asked twice, at the tick and half a tick on; each time his item is painted by the
// line on a sink that reads the keys laid and the alpha the rim's picture is laid with (none laid: none).
//
// WHAT IS HELD:
//  (1) free, the line lays the arrival's keys from the tick he came on screen, each from the tick the clip
//      names, at the tick and between two;
//  (2) free, the rim is none at the arrival's first asking, whole from the first tick of the arrival's last
//      key, and from asking to asking never less (elite.ts, rimIn, the pick of the column Elite, Arrival, of
//      game-plan/ENEMIES-behaviours.md: "boot or claws, upper silhouette, rim comes in, ready");
//  (3) on every tick the rules hold him (the tick is before his `stunUntil`) the line lays ONE key, the first
//      of his idle, at the tick and between two (elite.ts, alive: "where he does not attack he stands in his
//      idle's first key");
//  (4) THE CURE (LR80, game-plan/BALANCE-build.md l.94: "its body and all its clocks stop ... At the thaw the
//      body, clocks and marks resume from the same point"): on every asking of a hold the rim is ONE thing, what
//      the first asking after the thaw lays: it stands while he is held, and at the thaw it neither falls nor
//      jumps.
// WHAT IT DOES NOT HOLD: that the arrival goes on FROM THE SAME POINT at the thaw (LR80,
// game-plan/BALANCE-build.md l.94: "its body and all its clocks stop ... At the thaw the body, clocks and marks
// resume from the same point"): the item's `since` stands through a hold, so the clip's clock runs on while he
// is held and what it ran is lost to the eye (the scene's and the contract's; asked of the lead, not built
// here): so the rim STEPS, as the ice closes, from what it was to what it is at the thaw, and that step is not
// held here; the key he lays thawed; what his item says of the hold and the ice (./held-scene.test.ts,
// ./freeze-scene.test.ts, in his cards); the veteran's ring (elite.ts, eliteRingOf: the rim's share while he
// lives; READ, its shapes are not read here); a hold laid by a weapon's own hit; a size or a colour; the look
// on a built page.
// No number of the game is typed: every length is read from the ride, the clip or the card by name.
import { afterEach, describe, expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../../../src/contracts/world';
import { SceneModel } from '../../../../src/scenes/level/model';
import { cardsOfElite, eliteHas, eliteNumber } from '../../../../src/sim/enemies/elites/index';
import { enemyById } from '../../../../src/sim/index';
import { freeze, showStatuses } from '../../../../src/sim/weapons/frame';
import { register, unregister } from '../../../../src/world/index';
import { captainBody } from '../../../../src/world/bodies/big/captain';
import type { EliteBody } from '../../../../src/world/bodies/big/elite';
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
/** The level of his land the search for his ride begins at (real-loop.ts, rideTo, `from`), as ./held-scene.test.ts: a place in a list, no measure of the game. */
const FROM_LEVEL = 1;
const RIDES = [{ what: 'plain', veteran: false, from: FROM_LEVEL }, { what: 'a veteran', veteran: true, from: VETERAN_FROM }] as const;
/** The two ways a hold is laid: on the body's `stunUntil`, short; the weapons' own Freeze. */
const WAYS = ['a short hold', 'the weapons\' own Freeze'] as const;
type Way = (typeof WAYS)[number];
/** The item's kind of a body of the rules (src/contracts/world.ts, WorldKind). */
const ENEMY = 'enemy';
/** The frames of his part the line lays beside his key: the edge, the rim, a stored shape of a hit. */
const BESIDE = ['/edge-', '/rim-', '/flash-'] as const;
/** The rim's picture of a key, in a frame's name (elite.ts, elitePainter). */
const RIM = '/rim-';
/** A picture's alpha: none and whole (the ends of every alpha, no measure of the game). */
const NONE = 0, WHOLE = 1;
/** The first key of a clip, as a frame's name numbers it. */
const FIRST = 1;

/** A book that answers every frame but a stored shape of a hit with one box, as ./held-scene.test.ts: no size is tested here. */
const book: FrameBook = (name) => (name === SHADOW_FRAME ? { wL: 2, hL: 0.5, ax: 0.5, ay: 0.5 } : name.includes('/flash-') ? null : { wL: 2, hL: 4, ax: 0.5, ay: 1 });

const registered: [look: string, form: string][] = [];
afterEach(() => { for (const [look, form] of registered.splice(0)) unregister(ENEMY, look, form); });

/**
 * One tick of a ride: the rules' tick; the tick the rules say he came on screen (below nought: not yet);
 * whether the rules hold him; and of each of the two askings the keys the line lays and the rim's alpha.
 */
interface Row { readonly now: number; readonly since: number; readonly held: boolean; readonly laid: readonly string[]; readonly rim: readonly number[] }

describe('a named elite held in his arrival on the real loop, as the scene lists him: held, his rim stands as it is at the thaw', () => {
  for (const { name, body } of ELITES) for (const { what, veteran, from } of RIDES) {
    it(`${name}, ${what}: free the rim comes in with the arrival's keys; held on the first tick of each key he stands in his idle's first key and his rim stands as it is at the thaw`, { timeout: REAL_LOOP_MS }, () => {
      const { clips, part, id: look } = body();
      const cards = cardsOfElite((s) => probe.ctx.ticks(s), probe.data.stepHz, name, veteran);
      const far = Math.max(...cards.filter((c) => eliteHas(c.heading, 'range_L')).map((c) => eliteNumber(c.heading, 'range_L')));
      const arrival = clips.arrival, starts = arrival.starts, key = starts[1]! - starts[0]!;
      /**
       * His ride from its first tick, the scene's model ticked with it, until the arrival's clock is over, the ticks
       * of its first key more are ridden and the rules hold him no more; at most the time the level's first slot
       * would have taken to fall due. `holdAt`: the tick of the ride (from 0) a hold is laid on by `way`; null: free.
       */
      const ridden = (holdAt: number | null, way: Way): { rows: Row[]; level: string } => {
        const { ride, level } = rideTo(name, from, far, SEED);
        const { sim, state } = ride;
        const model = new SceneModel();
        let line: ((item: WorldItem, sink: WorldSink) => void) | undefined;
        const cap = sim.ctx.ticks(sim.data.level(level).eliteTimesS[0]!);
        const rows: Row[] = [];
        let over = false;
        while (rows.length < cap && !over) {
          const events = ride.step();
          const e = enemyById(state, ride.id);
          if (!e || e.gone || e.hp <= 0) break;
          // the game's own line for his look and his form
          if (!line) {
            line = LINES.find((l) => l.look === look && l.form === e.form)!.painter(book);
            register(ENEMY, look, e.form, line);
            registered.push([look, e.form]);
          }
          const now = state.clock.tick;
          if (rows.length === holdAt) {
            // as the weapons lay a hold (src/sim/weapons/frame.ts): the body stands from the next tick for `key` ticks
            if (way === WAYS[0]) e.stunUntil = Math.max(e.stunUntil, now + 1 + key);
            // the weapons' own Freeze, and what every body shows written anew, as the weapons do both within a step
            else { freeze({ now, ctx: sim.ctx, state }, e); showStatuses(state, sim.ctx); }
          }
          const held = now < e.stunUntil;
          model.tick(state, events);
          const laid: string[] = [], rim: number[] = [];
          for (const share of [0, half(1)]) {
            const his = model.list(state, share).filter((it) => it.kind === ENEMY && it.id === e.id).map((it) => ({ ...it }));
            const keys: string[] = [];
            let alpha = 0;
            const sink = {
              now: now + share,
              picture: (frame: string, _x: number, _y: number, _sx: number, _sy: number, _rot: number, _tint: number, a: number) => {
                if (!frame.startsWith(`${part}/`)) return;
                if (frame.includes(RIM)) alpha = a;
                else if (!BESIDE.some((b) => frame.includes(b))) keys.push(frame.slice(part.length + 1));
              },
            } as unknown as WorldSink;
            for (const it of his) line(it as unknown as WorldItem, sink);
            laid.push(keys.join(' and '));
            rim.push(alpha);
          }
          rows.push({ now, since: e.onScreenTick, held, laid, rim });
          over = e.onScreenTick >= 0 && now >= e.onScreenTick + arrival.ticks + key && !held && (holdAt === null || rows.length > holdAt);
        }
        return { rows, level };
      };
      const { rows: free, level } = ridden(null, WAYS[0]);
      // the tick of the ride he came on screen at, and the rows of the arrival's clock
      const came = free.findIndex((r) => r.since >= 0);
      const clock = free.filter((r) => r.since >= 0 && r.now - r.since < arrival.ticks);
      const keyOn = (t: number): string => `arrival-${starts.filter((s) => s <= t).length - 1 + FIRST}`;
      expect([came >= 0, free.some((r) => r.held), clock.map((r) => r.laid)], `${level}: the free ride (${free.length} ticks): he came on screen, the rules hold him on no tick, and the keys the line lays through the arrival's clock, at the tick and between two`)
        .toEqual([true, false, clock.map((r) => [keyOn(r.now - r.since), keyOn(r.now - r.since)])]);
      const shown = free.slice(came).flatMap((r) => r.rim), whole = free.slice(came).filter((r) => r.now - r.since >= starts[starts.length - 1]!).flatMap((r) => r.rim);
      expect([shown[0], [...new Set(whole)], shown.filter((a, i) => i > 0 && a < shown[i - 1]!)], `${level}: the free ride's rim: at the arrival's first asking, from the first tick of its last key, and the askings it is less than the one before`)
        .toEqual([NONE, [WHOLE], []]);
      for (const start of starts) for (const way of WAYS) {
        const at = came + start;
        const where = `${level}: ${way} laid on tick ${at} of the ride, the first tick of the arrival's key ${starts.indexOf(start) + FIRST}`;
        const { rows } = ridden(at, way);
        const held = rows.filter((r) => r.held);
        expect([held.length > 0, [...new Set(held.flatMap((r) => r.laid))]], `${where}: the rules hold him (${held.length} ticks), and the keys the line lays on those ticks`).toEqual([true, [`idle-${FIRST}`]]);
        // the first asking after the hold, and every asking of the hold
        const thawed = rows.slice(at).find((r) => !r.held);
        expect([...new Set(held.flatMap((r) => r.rim))], `${where}: the rim on every asking of the hold (${held.length} ticks), against the first asking after the thaw`).toEqual([thawed?.rim[0]]);
      }
    });
  }
});
