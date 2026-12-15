// A POOL KEPT THROUGH A RISE IS SHOWN AS IT WAS (the keeper's row O3498; game-plan/GAME-PLAN-exact-rules.md
// l.95, G2: "existing pools keep their remaining lives and are harmless to the rider during
// `revive_safety_s`. Reinstate a surviving pool's edge marker before it can harm again").
// THE STATE'S HALF is the rider's (tests/sim/rider/rise-pool-ride.test.ts, clause (3): the rise moves nothing
// of a kept pool's mark). THE PICTURE'S HALF is held here, on a made state: a pool that lands once (`once`
// true, the printed word `patch` on a circle: the form of a glob's pool, src/sim/enemies/skirmisher.ts) and
// one that stays (`once` false) lie live at the knight's rise and run out after his safety. On every picture
// from before the rise to the pools' last tick, at three places between two ticks, in every window of
// Phase 1, each pool is
//   SHOWN: the scene lists an item of the kind `hazard` for it and every item of it says the word `patch`;
//   AS WITH NO RISE: its items are, field for field, those of a second scene that saw the same state with no
//     rise and no safety (so nothing of its mark, its rim among it, is taken down, thinned or moved);
//   LAID: what the draw table lays for its items is something, and the same as in that second scene;
// counted INSIDE the safety and AFTER it apart. THE WITNESS that the first scene saw the rise: the ring of
// the knight's safety is listed in it on every picture inside the safety and on none after, and never in the
// second scene.
// THE PICK of this file is marked at the clause AS WITH NO RISE below: the marker is never taken down, so a
// rim that goes at the rise and comes back inside the safety would turn this file red there.
// NOT HELD HERE: a ride of the rules (a Venom Toad's own pool at a fall). Every number is read from the data
// or the made state; the lengths are the test's own, in the knight's radii and in ticks, and are no number
// of the game.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { addHazard, ticksOf } from '../../../src/sim/contract/index';
import type { Hazard, HazardMark, SimEvent, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { MARK_PATCH, RIDER_FORM } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { layItem } from '../../../src/scenes/level/table';
import { PHASE_1_WINDOWS, aspectOf, copy, recorder } from './run';

/** The limit of the test, in milliseconds: it rides no loop of the rules (a named number of its own). */
const TEST_MS = 120_000;
const R = settingNumber('rider_body_radius_L');
/** The made pools, in the knight's radii and in ticks: the test's own. */
const AT = { r: 2, aside: 5, before: 3, after: 12, livedFor: 20 } as const;
/** Places a picture is asked at between two ticks: no number of the game. */
const ALPHAS = [0, 0.5, 1] as const;
/** The printed word as the rules' type holds it. */
const WORD = MARK_PATCH as HazardMark['kind'];

interface Side { state: State; model: SceneModel; pools: Hazard[]; events: SimEvent[] }
/** What the test counts, inside the safety and after it apart. */
interface Count { pictures: number; rings: number; notShown: number; notAsWithNoRise: number; notLaid: number }
const none = (): Count => ({ pictures: 0, rings: 0, notShown: 0, notAsWithNoRise: 0, notLaid: 0 });

/** The demo state whose only hazards are two live pools beside the knight: one that lands once, one that stays; each runs out `after` ticks past a safety begun `before` ticks on. */
function made(name: (typeof PHASE_1_WINDOWS)[number], safety: number): Side {
  const dev = demoScene(aspectOf(name));
  const state = dev.state;
  state.hazards = [];
  const tick = state.clock.tick;
  const { x, y } = state.rider.pos;
  const pools = [true, false].map((once, i) => {
    const shape = { kind: 'circle' as const, x: x + (i === 0 ? 1 : -1) * AT.aside * R, y, r: R * AT.r };
    return addHazard(state, {
      ownerId: -1, owner: 'enemies', attack: once ? 'a pool of the test that lands once' : 'a pool of the test that stays', class: 'Hit', phase: 'live',
      shape, liveAt: tick - AT.livedFor, endAt: tick + AT.before + safety + AT.after, once, own: {}, tellAt: tick - AT.livedFor * 2,
      mark: { kind: WORD, shape: { ...shape }, from: tick - AT.livedFor * 2 },
    });
  });
  return { state, model: new SceneModel(), pools, events: dev.events };
}

const itemsOf = (list: readonly DrawItem[], h: Hazard): DrawItem[] => list.filter((o) => (o.kind === 'hazard' || o.kind === 'warning') && o.id === h.id);
const ringsOf = (list: readonly DrawItem[]): DrawItem[] => list.filter((o) => o.kind === 'rider' && o.form === RIDER_FORM.safetyRing);
/** All the draw table lays for the items, as the recorder keeps it. */
function laid(items: readonly DrawItem[]): { parts: unknown[]; pictures: unknown[] } {
  const rec = recorder();
  for (const item of items) layItem(item, rec.sink);
  return { parts: rec.parts, pictures: rec.pictures };
}

describe('a pool kept through the knight\'s rise is shown as it was, inside his safety and after (G2)', () => {
  it('each pool is listed with the word `patch`, field for field as in a scene that saw no rise, and laid as there, on every picture to its last tick', () => {
    const safety = ticksOf(settingNumber('revive_safety_s'));
    expect(safety).toBeGreaterThan(0);
    const inside = none();
    const after = none();
    let ringsWithNoRise = 0;
    let beforeTheRise = 0;
    for (const name of PHASE_1_WINDOWS) {
      const rose = made(name, safety);
      const plain = made(name, safety);
      expect(rose.pools.map((h) => h.id), name).toEqual(plain.pools.map((h) => h.id));
      const last = rose.pools[0]!.endAt - 1;
      let until = 0;
      for (let first = true; rose.state.clock.tick <= last; first = false) {
        const tick = rose.state.clock.tick;
        const seen: SimEvent[] = first ? [...rose.events] : [];
        if (tick === rose.pools[0]!.endAt - AT.after - safety) {
          // THE RISE: the event, and the rules' safety written on that tick.
          until = tick + safety;
          rose.state.rider.reviveSafetyUntil = until;
          seen.push({ type: 'revived', tick });
        } else if (until !== 0 && tick === until) {
          rose.state.rider.reviveSafetyUntil = 0;     // taken back by the rules at its end
        }
        rose.model.tick(rose.state, seen);
        plain.model.tick(plain.state, first ? [...plain.events] : []);
        const count = until === 0 ? null : tick < until ? inside : after;
        if (count === null) beforeTheRise++;
        for (const alpha of ALPHAS) {
          const a = copy(rose.model.list(rose.state, alpha));
          const b = copy(plain.model.list(plain.state, alpha));
          ringsWithNoRise += ringsOf(b).length;
          if (count === null) continue;
          count.pictures++;
          count.rings += ringsOf(a).length;
          for (let i = 0; i < rose.pools.length; i++) {
            const mine = itemsOf(a, rose.pools[i]!);
            const theirs = itemsOf(b, plain.pools[i]!);
            if (!mine.some((o) => o.kind === 'hazard') || mine.some((o) => o.mark !== MARK_PATCH)) count.notShown++;
            // PICK (game-plan/GAME-PLAN-exact-rules.md l.95, G2, says "Clear ... all active tells or marks" and
            // "Reinstate a surviving pool's edge marker before it can harm again", and names no moment at which
            // a kept pool's marker is down; the rider's clause (3) keeps the mark in the state through the
            // rise): the scene takes nothing of a kept pool's mark down at a rise, so the marker stands through
            // the safety and is there before the pool can harm again; asked INSIDE the safety too. To undo:
            // a rim that goes at the rise and comes back inside the safety is a LOOK (the look sample first);
            // then hold SHOWN and LAID alone inside the safety and this clause from the tick the pool can harm.
            if (JSON.stringify(mine) !== JSON.stringify(theirs)) count.notAsWithNoRise++;
            const here = laid(mine);
            if (here.parts.length + here.pictures.length === 0 || JSON.stringify(here) !== JSON.stringify(laid(theirs))) count.notLaid++;
          }
        }
        rose.state.clock.tick++;
        plain.state.clock.tick++;
      }
    }
    const pictures = PHASE_1_WINDOWS.length * ALPHAS.length;
    // The witnesses: pictures before the rise, inside the safety and after it; the ring inside alone.
    expect(beforeTheRise).toBe(PHASE_1_WINDOWS.length * AT.before);
    expect([inside.pictures, after.pictures]).toEqual([pictures * safety, pictures * AT.after]);
    expect([inside.rings, after.rings, ringsWithNoRise]).toEqual([inside.pictures, 0, 0]);
    // The row: shown, as with no rise, and laid, inside the safety and after.
    expect({ inside: [inside.notShown, inside.notAsWithNoRise, inside.notLaid], after: [after.notShown, after.notAsWithNoRise, after.notLaid] })
      .toEqual({ inside: [0, 0, 0], after: [0, 0, 0] });
  }, TEST_MS);
});
