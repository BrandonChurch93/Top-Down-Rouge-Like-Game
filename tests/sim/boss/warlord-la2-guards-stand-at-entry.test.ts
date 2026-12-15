// THE WOLFMOTHER'S GUARDS STAND AT THEIR MARK FOR THE LENGTH OF THEIR ENTRY, ON THE REAL LOOP (the keeper's
// row O3479; the lead's en108 of Dec 12, 2026, 9:38 PM MT, road B: "the told facing holds for the entry, the
// guard stands at its mark for the length of its entry, then turns and comes. Nobody walks backward and the
// rider has his beat to hit them as they enter. ... BOSS BUILDER: the pause for the length of the entry, by
// the tool the boss has (pausedUntil in writeGuards), failing test first").
//
// THE PLAN:
//   game-plan/boss-cards/LA2-blackwood-weald.md l.124, of the Wolfmother Thane's helpers: "Face each away
//     from an occupied path at entry."
//   game-plan/ENEMIES-bosses.md, the card W1 Call to Arms: "up to four guards step in through the ring wall
//     at the marks"; "What the rider does: hit the guards as they enter, before they reach him."
//
// WHAT STOOD when this file was written. The signature tells each guard a facing away from the rider on the
// step it enters and keeps it to the role's next joint (src/sim/boss/warlord-la2.ts, `called` and `beat`;
// tests/sim/boss/warlord-la2-guards-face.test.ts holds the step of entry). Nothing stood the guard still:
// it walked at the rider from its first step, its back to him for as long as the facing was told (the
// enemies' builder's measure on his cure of the kept facing, STATED by him at 9:41 PM MT: on 1785 of 1785
// body-ticks of an entry the guard has a step and it goes against the kept facing).
//
// WRITTEN RED ON PURPOSE: clause (C) fails until the guards told a facing are paused for their entry.
//
// THE ENTRY OF A GUARD, as this file reads it: from the step it enters to the step the signature takes its
// told facing away, by the signature's own bag (`huntOwn(fight).faced`, the facings told that still stand).
// The length is not typed and not asked of the data here: it is what the rules hold.
//
// WHAT IS HELD:
//   (A) THE WEIGHT: the data lays her fight; guards enter in the rides, each is named in the bag on the step
//       it enters, and its entry lasts more than one step.
//   (B) THE ENTRY ENDS: of the guards whose entry ended while they lived, none is named in the bag after,
//       and there is at least one.
//   (C) THE LINE: on no step of its entry after the first does a guard come nearer the rider by a step of
//       its own. PICK (a hit of the rider's may push a body, "A push or a carry of the rider's is not this
//       step and moves it as on any tick", src/sim/enemies/index.ts; and a push of his goes away from him):
//       a step of its own is read as a move with a part toward the rider, the way from the guard to him as
//       both stood before the step. To undo: hold every move, the one line of `came` below.
//   (D) THE TOOL, when (C) holds: on every such step the contract's word says the guard paused
//       (`pausedAt`, src/sim/contract/sent.ts, of the tick the step played). Written beside (C) so that a
//       cure by another road than the lead's is seen.
//
//   (E) NEVER BACKWARD, the joint's step too (the lead's bb113 of Dec 12, 2026, 10:08 PM MT, (7): "the pair
//       owes ONE test on the two joined: her guards never step backward. That test is yours"): on no step
//       before which the bag held a told facing of a guard does that guard move against it. The step the
//       signature takes the facing away on is among them: the enemies move before the boss on a step, so
//       the guard takes that step with the facing still told (the enemies' builder's word, 9:52 PM MT).
//       PICK ("backward" names no measure): a move with a part against the facing the bag told, the two
//       multiplied part by part and summed, under nought. To undo: the one line of `back` below.
//   (F) THEN IT COMES: the word left on a guard on the step its entry ends does not hold its next step
//       (`pausedAt` of the tick after that step): the guard stands not one step longer than its entry.
//
// NOT HELD: what the guard does after its entry (the role's own play: its keep in her tells, a beat's
// sending); the guard's arc; the step of entry itself (the test of O3010).
//
// THE RIDES: every fight of Land 2's Warlord that the data lays, the real loop with every real module, from
// one tick before the fight's mark on the wave clock, the bed's two seeds, the bed's kiter, through LOOPS
// loops of the role. The knight's health is filled on every tick: he is the measure's, not a player. No
// number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { warlordOwn } from '../../../src/sim/boss/warlord';
import { huntOwn } from '../../../src/sim/boss/warlord-la2';
import { pausedAt, ticksOf } from '../../../src/sim/contract/index';
import type { LevelId } from '../../../src/sim/contract/index';
import { buildModules, createSim } from '../../../src/sim/index';
import { BED_SEEDS, EveryTickRider, data, start } from '../integration/bed';

/** The time limit of a test of this file, in the machine's milliseconds: it rides the real loop. No number of the game. */
const REAL_RIDE_MS = 240_000;
vi.setConfig({ testTimeout: REAL_RIDE_MS });

/** The loops of her role a fight is ridden through: the test's own count. */
const LOOPS = 3;
/** The land of the line. */
const LAND = 2;

/** One guard of a ride, from the step it entered. */
interface Guard {
  tag: string;
  /** Whether the bag named it on the step it entered. */
  named: boolean;
  /** The steps it stood named in the bag, the step of entry among them. */
  steps: number;
  /** The steps of its entry after the first on which it moved at all. */
  moved: number;
  /** The steps of its entry after the first on which it came nearer the rider by a move (clause C). */
  came: number;
  /** The steps of its entry after the first on which the contract's word did not say it paused (clause D). */
  unpaused: number;
  /** The steps before which the bag held its told facing and on which it moved against it (clause E). */
  back: number;
  /** The steps before which the bag held its told facing, the step that took it away among them. */
  told: number;
  /** True where the word left on it on the step its entry ended still holds its next step (clause F). */
  held: boolean;
  /** True once the bag named it no more while it lived. */
  ended: boolean;
  /** True where the bag named it again after its entry ended. */
  again: boolean;
}

const FIGHTS: { level: LevelId; fight: number }[] = [];
for (const land of levels) {
  if (land.number !== LAND) continue;
  for (const lv of land.levels) lv.fights.forEach((f, at) => {
    if (f.role === 'Warlord') FIGHTS.push({ level: `LA${land.number}.${lv.level}`, fight: at });
  });
}

let ridden: Guard[] | null = null;
/** Every guard that entered in the rides. */
function guards(): Guard[] {
  if (ridden !== null) return ridden;
  const out: Guard[] = [];
  for (const where of FIGHTS) {
    for (const seed of BED_SEEDS) {
      const row = data.level(where.level);
      const sim = createSim({ ...start, level: where.level, firstRun: false }, seed, 'computer', buildModules());
      const state = sim.state;
      state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < where.fight);
      state.clock.wave = ticksOf(row.fights[where.fight]!.atS) - 1;
      const kiter = new EveryTickRider(seed);
      const known = new Map<number, Guard>();
      /** Where each guard and the rider stood after the step before. */
      let before = new Map<number, { x: number; y: number }>();
      let riderBefore = { x: state.rider.pos.x, y: state.rider.pos.y };
      /** The facings the bag held after the step before: each guard's id and the way told. */
      let toldBefore = new Map<number, { x: number; y: number }>();
      // The guard of the ride: as long as the level's waves last, a length of the data.
      const cap = ticksOf(row.lengthS);
      for (let steps = 0; steps < cap && state.run.end === null; steps++) {
        state.rider.hp = state.rider.maxHp;
        sim.step(kiter.inputs(state));
        const tick = state.clock.tick;
        const fight = state.boss;
        const now = new Map<number, { x: number; y: number }>();
        if (fight !== null && fight.fight === where.fight) {
          const bag = fight.stage === 'fight' ? huntOwn(fight).faced : [];
          const faced = bag.map((f) => f.id);
          for (const e of state.enemies) {
            if (e.form !== 'helper' || e.gone) continue;
            now.set(e.id, { x: e.pos.x, y: e.pos.y });
            const named = faced.includes(e.id);
            let g = known.get(e.id);
            if (g === undefined) {
              g = { tag: `${where.level} fight ${where.fight}, seed ${seed}, tick ${tick}, guard ${e.id}`, named, steps: named ? 1 : 0, moved: 0, came: 0, unpaused: 0, back: 0, told: 0, held: false, ended: false, again: false };
              known.set(e.id, g);
              out.push(g);
              continue;
            }
            // Clause (E): a step taken with a facing told, as the bag held it before the step.
            const way = toldBefore.get(e.id);
            const stood = before.get(e.id);
            if (way !== undefined && stood !== undefined) {
              g.told += 1;
              const back = (e.pos.x - stood.x) * way.x + (e.pos.y - stood.y) * way.y < 0;
              if (back) g.back += 1;
            }
            if (!named) {
              if (g.named && !g.ended) {
                g.ended = true;
                // Clause (F): the word left on it now, read as the enemies read it on their next step.
                g.held = pausedAt(e, tick + 1);
              }
              continue;
            }
            if (g.ended) {
              g.again = true;
              continue;
            }
            // A step of its entry after the first: what it did on this step.
            g.steps += 1;
            const was = before.get(e.id);
            if (was === undefined) continue;
            const dx = e.pos.x - was.x;
            const dy = e.pos.y - was.y;
            if (dx !== 0 || dy !== 0) g.moved += 1;
            // PICK of clause (C): a move with a part toward the rider, as both stood before the step.
            const came = dx * (riderBefore.x - was.x) + dy * (riderBefore.y - was.y) > 0;
            if (came) g.came += 1;
            // The enemies read the word on the tick they play, before the boss writes it anew (the loop's order).
            if (!pausedAt(e, tick)) g.unpaused += 1;
          }
        }
        before = now;
        riderBefore = { x: state.rider.pos.x, y: state.rider.pos.y };
        toldBefore = new Map(fight !== null && fight.fight === where.fight && fight.stage === 'fight' ? huntOwn(fight).faced.map((f): [number, { x: number; y: number }] => [f.id, { x: f.x, y: f.y }]) : []);
        if (fight !== null && fight.fight === where.fight && fight.stage === 'fight' && (warlordOwn(fight)?.loop ?? 0) >= LOOPS) break;
      }
    }
  }
  ridden = out;
  return out;
}

const sum = (list: Guard[], of: (g: Guard) => number): number => list.reduce((n, g) => n + of(g), 0);

describe('the Wolfmother Thane\'s guards stand at their mark for the length of their entry (O3479; LA2-blackwood-weald.md l.124; ENEMIES-bosses.md, W1 "hit the guards as they enter, before they reach him")', () => {
  it('(A) THE WEIGHT of the rides: the data lays her fight, guards enter in it, each is named in the signature\'s bag on the step it enters, and its entry lasts more than one step', () => {
    expect(FIGHTS.length).toBeGreaterThan(0);
    const all = guards();
    // The steps of an entry after its first: each named step but the step of entry.
    const after = sum(all, (g) => g.steps) - all.filter((g) => g.named).length;
    console.log(`THE WOLFMOTHER'S GUARDS AT THEIR MARK, the real loop: ${FIGHTS.length} fights, ${FIGHTS.length * BED_SEEDS.length} rides, ${all.length} guards entered, ${all.filter((g) => g.named).length} named on the step of entry; steps of an entry after its first: ${after}; of them with a move: ${sum(all, (g) => g.moved)}; with a move nearer the rider: ${sum(all, (g) => g.came)}; not paused by the contract's word: ${sum(all, (g) => g.unpaused)}; entries ended on a living guard: ${all.filter((g) => g.ended).length}; the longest entry in steps: ${Math.max(0, ...all.map((g) => g.steps))}`);
    expect(all.length).toBeGreaterThan(0);
    expect(all.filter((g) => !g.named).map((g) => g.tag)).toEqual([]);
    expect(after).toBeGreaterThan(0);
    // A guard may die in its entry; one that outlived it stood named more than the one step.
    expect(all.filter((g) => g.ended && g.steps <= 1).map((g) => g.tag)).toEqual([]);
  });

  it('(B) THE ENTRY ENDS: entries end on living guards, and none is named in the bag again after', () => {
    const all = guards();
    expect(all.filter((g) => g.ended).length).toBeGreaterThan(0);
    expect(all.filter((g) => g.again).map((g) => g.tag)).toEqual([]);
  });

  it('(C) THE LINE: on no step of its entry after the first does a guard come nearer the rider by a step of its own', () => {
    expect(guards().filter((g) => g.came > 0).map((g) => `${g.tag}: ${g.came} of ${g.steps - 1} steps`)).toEqual([]);
  });

  it('(D) THE TOOL: on every step of its entry after the first the contract\'s word says the guard paused', () => {
    expect(guards().filter((g) => g.unpaused > 0).map((g) => `${g.tag}: ${g.unpaused} of ${g.steps - 1} steps`)).toEqual([]);
  });

  it('(E) NEVER BACKWARD: on no step taken with a facing told, the step that takes it away among them, does a guard move against it', () => {
    const all = guards();
    console.log(`THE WOLFMOTHER'S GUARDS NEVER STEP BACKWARD, the real loop: ${sum(all, (g) => g.told)} steps taken with a facing told; of them against it: ${sum(all, (g) => g.back)}; guards whose pause still held the step after their entry: ${all.filter((g) => g.held).length} of ${all.filter((g) => g.ended).length} ended`);
    // Not idle: each ended entry holds one told step more than its steps after the first, the step that took the facing away.
    expect(sum(all, (g) => g.told)).toBeGreaterThan(sum(all, (g) => g.steps) - all.filter((g) => g.named).length);
    expect(all.filter((g) => g.back > 0).map((g) => `${g.tag}: ${g.back} of ${g.told} steps`)).toEqual([]);
  });

  it('(F) THEN IT COMES: the word left on a guard on the step its entry ends does not hold its next step', () => {
    const all = guards();
    expect(all.filter((g) => g.ended).length).toBeGreaterThan(0);
    expect(all.filter((g) => g.held).map((g) => g.tag)).toEqual([]);
  });
});
