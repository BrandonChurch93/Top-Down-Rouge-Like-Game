// The children of the six summoning elites on the real loop (my row, named to the lead on Dec 6, 2026,
// 11:43 AM MT: "what the real loop does with an elite's children after his death", ./sixteen-loop.test.ts
// saying it does not hold them).
//
// WHY THIS FILE. The probe for it found a fault of the rules (mailed to the lead at 11:48 AM MT): on the real
// loop the kill of an elite's summoned child paid an experience gem, as a wave's regular does, and the child
// touched after the arrival's grace and not after its card's. The plan (game-plan/ENEMIES-elites.md l.21):
// "Summoned adds called by an elite follow `ENEMIES-behaviours.md` Raise rules (Fodder, Walk, 0.60 s
// `ChildGrace`, zero experience, zero gold, zero chest; Houndmaster's Kennel Call is the sole deliberate
// exception, spelled out on its card)", and that card keeps both (l.77: "0.60 s `ChildGrace`, zero
// experience, zero gold and zero chest"). The hand's own tests bear the children on a bed whose host is the
// test's; none rode the module's kill. This file was written red, before the cure in ../../../../
// src/sim/enemies/elites/play.ts (the births).
//
// WHAT IS HELD, of each of the six, plain and in his veteran's trim, on each seed of the integration bed:
//  - a level of his own land brings him and his summoning card bears a child there (the module's own
//    spawnChild: a body whose `parent` is his number);
//  - THE GRACE (l.21, `childGrace_s` of his card, read by name): from the tick a child is first seen, for
//    the card's grace, it does not touch (`contact` is false and no hit on the knight comes from it) and it
//    begins no attack of its own; and the grace ends: a child of the ride does touch later;
//  - NO PAY (l.21): the kill of his child by the module's own word leaves the field's gems, coins, pickups
//    and chests as they were on that tick, while the kill of a regular of the same wave lays a gem (the
//    plan's ordinary experience gem, ENEMIES-behaviours.md l.59), so the count is one that moves;
//  - THE CAP (l.21, "never overshooting `LiveAdds`"): on every tick no more of his children live than the
//    card's `liveAdds`;
//  - HIS DEATH (l.77, of the Houndmaster: "Killing Houndmaster during Wind-up cancels all pending births;
//    already risen hounds stay"; held of all six, the cancel being the hand's one rule of a death,
//    ENEMIES-behaviours.md l.517), in its two halves, each on a ride of its own:
//    (a) killed a tick after his card told its FIRST call, no child of his is ever born: none for the call's
//        own length and a second;
//    (b) killed with children of his risen, no further child is born for that same length, every child that
//        had risen stays unless a kill of the knight's is said of it, and such a child still pays nothing.
//    Half (b) reads the children that live at his death: the knight's own weapons may have killed them all
//    by then, so the last case of this file holds that of each of the six one ride at least had a risen
//    child at his death and killed an orphan.
//    (c) THE TWO JOINED, as l.77 says them in one sentence: killed a tick after his card told a FURTHER call,
//        with children of an earlier call alive, no child of his is born from there on for the call's own
//        length and a second, and every child that had risen stays unless a kill of the knight's is said of
//        it. Every ride is asked for it (the lead's yes of Dec 6, 2026, 12:29 PM MT). It was not held at this
//        file's first green: on LA3.2, seed 20261203, the test's rider then stood pressed square into a log
//        of the level from about tick 300 on, the Coven Mire-Witch stood on him, her Drowned Toll found no
//        site clear of him and his weapons killed her before she bore again. No rule was broken (a rider who
//        steers into a log stands); the rider of ./real-loop.ts now goes round what holds him.
// What it does NOT hold: the children's class (the Houndmaster's hounds are born of the roster's class,
// where l.77 says Fodder: asked of the lead, not built), their gait or pursuit (cards.ts lists them as
// waiting), how many are born of a call (./summon-cap.test.ts, on a bed), the boss's warning (l.19).
// The ride is ./real-loop.ts's (the knight on a circle, the regulars about); no number of the game is typed.
import { describe, expect, it } from 'vitest';
import type { Enemy } from '../../../../src/sim/contract/index';
import { cardsOfElite, eliteHas, eliteNumber } from '../../../../src/sim/enemies/elites/index';
import { enemyById } from '../../../../src/sim/index';
import type { SimEvent } from '../../../../src/sim/index';
import { TEST_WEAPON } from '../../boss/helpers';
import { BED_SEEDS } from '../../integration/bed';
import { REAL_LOOP_MS, VETERAN_FROM, all, names, probe, rideTo } from './real-loop';

/** The elites one of whose cards summons, by the cards themselves. */
const summoners = names.filter((name) => all.some((c) => c.elite === name && c.summon !== null));

/** Of each summoner: the rides of half (b) that ran, those with a risen child at his death, those that killed an orphan. */
const tally = new Map(summoners.map((name) => [name, { rides: 0, risen: 0, orphans: 0 }]));
const trims = [false, true];

describe('the children of the summoning elites on the real loop: their grace, no pay, the cap, and their caster\'s death', () => {
  it('the data: six elites summon, as the plan\'s table of the hand names them', { timeout: REAL_LOOP_MS }, () => {
    // ./summon-cap.test.ts holds which six; here only that the list this file rides is not empty or whole.
    expect(summoners.length).toBeGreaterThan(0);
    expect(summoners.length).toBeLessThan(names.length);
    for (const name of summoners) expect(all.filter((c) => c.elite === name && c.summon !== null).length, `${name}: one card of his summons`).toBe(1);
  });

  for (const name of summoners) {
    for (const veteran of trims) for (const seed of BED_SEEDS) {
      it(`${name}${veteran ? ', a veteran' : ''}, seed ${seed}: his children keep their card's grace, pay nothing, stay under the cap and outlive him, and none is born after him`, { timeout: REAL_LOOP_MS }, () => {
        const cards = cardsOfElite((s) => probe.ctx.ticks(s), probe.data.stepHz, name, veteran);
        const call = cards.find((c) => c.summon !== null)!;
        const far = Math.max(...cards.filter((c) => eliteHas(c.heading, 'range_L')).map((c) => eliteNumber(c.heading, 'range_L')));
        const { ride, level } = rideTo(name, veteran ? VETERAN_FROM : 1, far, seed);
        const { sim, state } = ride;
        const grace = sim.ctx.ticks(eliteNumber(call.heading, 'childGrace_s'));
        const most = eliteNumber(call.heading, 'liveAdds');
        /** The ride's bound: the time the level's first slot would have taken to fall due. */
        const cap = sim.ctx.ticks(sim.data.level(level).eliteTimesS[0]!);
        /** Every child of his the ride has seen: the tick it was first seen on, and whether it has touched. */
        const seen = new Map<number, { at: number; touched: boolean }>();
        /** The children the knight's own kills were said of. */
        const killed = new Set<number>();
        const living = (): Enemy[] => state.enemies.filter((e) => !e.gone && e.parent === ride.id);
        const field = (): number[] => [state.field.gems.length, state.field.coins.length, state.field.pickups.length, state.field.chests.length];
        let steps = 0;
        /** One tick of the ride, and what holds on every one of them. */
        const step = (): SimEvent[] => {
          const events = ride.step();
          steps += 1;
          const tick = state.clock.tick;
          expect(state.run.end, `${level}: the ride has not ended (tick ${tick})`).toBeNull();
          const kids = living();
          expect(kids.length, `${level}: his living children under the card's cap (tick ${tick})`).toBeLessThanOrEqual(most);
          for (const k of kids) {
            if (!seen.has(k.id)) seen.set(k.id, { at: tick, touched: false });
            const s = seen.get(k.id)!;
            if (tick - s.at < grace) expect(k.contact, `${level}: a child ${tick - s.at} ticks old does not touch (its grace: ${grace} ticks; tick ${tick})`).toBe(false);
            else if (k.contact) s.touched = true;
          }
          for (const e of events) {
            if (e.type === 'enemyKilled' && seen.has(e.id)) killed.add(e.id);
            const young = (id: number): boolean => seen.has(id) && tick - seen.get(id)!.at < grace;
            if (e.type === 'riderHit') expect(young(e.from), `${level}: no hit on the knight from a child in its grace (tick ${tick})`).toBe(false);
            if (e.type === 'attackBeat') expect(young(e.id), `${level}: no attack of a child in its grace: "${e.attack}" (tick ${tick})`).toBe(false);
          }
          return events;
        };

        // To his first child.
        while (steps < cap && seen.size === 0) step();
        expect(seen.size, `${level}: a child of his was born within the slot's own time`).toBeGreaterThan(0);
        // Through its grace and a second beyond, with every later child held the same.
        for (let i = 0; i < grace + sim.ctx.ticks(1) && steps < cap; i++) step();

        // NO PAY: the kill of a child, and beside it the kill of a regular of the wave.
        while (steps < cap && living().length === 0) step();
        const child = living()[0];
        expect(child, `${level}: a child of his lives to be killed`).toBeDefined();
        let before = field();
        sim.modules.enemies.kill(state, sim.ctx, child!.id, TEST_WEAPON);
        expect(field(), `${level}: the kill of his child lays no gem, coin, pickup or chest (gems, coins, pickups, chests)`).toEqual(before);
        const wave = (): Enemy | undefined => state.enemies.find((e) => !e.gone && e.owner === 'enemies' && e.form === 'regular' && e.parent === undefined);
        while (steps < cap && wave() === undefined) step();
        const regular = wave();
        expect(regular, `${level}: a regular of the wave lives beside them`).toBeDefined();
        before = field();
        sim.modules.enemies.kill(state, sim.ctx, regular!.id, TEST_WEAPON);
        expect(state.field.gems.length, `${level}: the kill of a regular of the wave lays its gem`).toBeGreaterThan(before[0]!);

        // HIS DEATH, half (b): killed now, with the children that live.
        const he = enemyById(state, ride.id);
        expect(he !== undefined && !he.gone, `${level}: he lives until the test kills him (tick ${state.clock.tick})`).toBe(true);
        const risen = living().map((e) => e.id);
        const known = new Set(seen.keys());
        sim.modules.enemies.kill(state, sim.ctx, ride.id, TEST_WEAPON);
        // The call's own length (its tell and its strike) and a second.
        const after = sim.ctx.ticks(eliteNumber(call.heading, 'tell_s')) + sim.ctx.ticks(eliteNumber(call.heading, 'strike_s')) + sim.ctx.ticks(1);
        for (let i = 0; i < after; i++) {
          step();
          expect(living().map((e) => e.id).filter((id) => !known.has(id)), `${level}: no child of his is born after his death (${i} ticks on)`).toEqual([]);
          for (const id of risen) {
            const k = enemyById(state, id);
            expect((k !== undefined && !k.gone) || killed.has(id), `${level}: a child that had risen stays, unless the knight killed it (${i} ticks on)`).toBe(true);
          }
        }
        const orphan = living()[0];
        const mine = tally.get(name)!;
        mine.rides += 1;
        if (risen.length > 0) mine.risen += 1;
        if (orphan) {
          mine.orphans += 1;
          before = field();
          sim.modules.enemies.kill(state, sim.ctx, orphan.id, TEST_WEAPON);
          expect(field(), `${level}: the kill of his child after his death lays nothing either`).toEqual(before);
        }
        expect([...seen.values()].some((s) => s.touched), `${level}: the grace ends: a child of the ride touches`).toBe(true);
      });

      it(`${name}${veteran ? ', a veteran' : ''}, seed ${seed}: killed in the tell of his first call, he bears no child`, { timeout: REAL_LOOP_MS }, () => {
        const cards = cardsOfElite((s) => probe.ctx.ticks(s), probe.data.stepHz, name, veteran);
        const call = cards.find((c) => c.summon !== null)!;
        const far = Math.max(...cards.filter((c) => eliteHas(c.heading, 'range_L')).map((c) => eliteNumber(c.heading, 'range_L')));
        const { ride, level } = rideTo(name, veteran ? VETERAN_FROM : 1, far, seed);
        const { sim, state } = ride;
        const cap = sim.ctx.ticks(sim.data.level(level).eliteTimesS[0]!);
        const born = (): number[] => state.enemies.filter((e) => e.parent === ride.id).map((e) => e.id);
        // HIS DEATH, half (a): on to the tell of his first call.
        let told = false;
        for (let steps = 0; steps < cap && !told; steps++) {
          told = ride.step().some((e) => e.type === 'attackBeat' && e.id === ride.id && e.beat === 'tell' && e.attack === call.name);
          expect(state.run.end, `${level}: the ride has not ended (tick ${state.clock.tick})`).toBeNull();
        }
        expect(told, `${level}: his card tells its call within the slot's own time`).toBe(true);
        expect(born(), `${level}: no child of his before his first call has struck`).toEqual([]);
        ride.step();
        const his = enemyById(state, ride.id);
        expect(his !== undefined && !his.gone, `${level}: he lives a tick into his tell`).toBe(true);
        sim.modules.enemies.kill(state, sim.ctx, ride.id, TEST_WEAPON);
        // The call's own length (its tell and its strike) and a second.
        const after = sim.ctx.ticks(eliteNumber(call.heading, 'tell_s')) + sim.ctx.ticks(eliteNumber(call.heading, 'strike_s')) + sim.ctx.ticks(1);
        for (let i = 0; i < after; i++) {
          ride.step();
          expect(born(), `${level}: no child of his is born after his death in the tell (${i} ticks on)`).toEqual([]);
        }
      });

      it(`${name}${veteran ? ', a veteran' : ''}, seed ${seed}: killed in the tell of a further call, his risen children stay and no other is born`, { timeout: REAL_LOOP_MS }, () => {
        const cards = cardsOfElite((s) => probe.ctx.ticks(s), probe.data.stepHz, name, veteran);
        const call = cards.find((c) => c.summon !== null)!;
        const far = Math.max(...cards.filter((c) => eliteHas(c.heading, 'range_L')).map((c) => eliteNumber(c.heading, 'range_L')));
        const { ride, level } = rideTo(name, veteran ? VETERAN_FROM : 1, far, seed);
        const { sim, state } = ride;
        /** The ride's bound: the time the level's first slot would have taken to fall due. */
        const cap = sim.ctx.ticks(sim.data.level(level).eliteTimesS[0]!);
        /** Every child of his the ride has seen, and those a kill of the knight's was said of. */
        const known = new Set<number>();
        const killed = new Set<number>();
        const living = (): Enemy[] => state.enemies.filter((e) => !e.gone && e.parent === ride.id);
        let steps = 0;
        const step = (): SimEvent[] => {
          const events = ride.step();
          steps += 1;
          expect(state.run.end, `${level}: the ride has not ended (tick ${state.clock.tick})`).toBeNull();
          for (const k of living()) known.add(k.id);
          for (const e of events) if (e.type === 'enemyKilled' && known.has(e.id)) killed.add(e.id);
          return events;
        };
        // HIS DEATH, (c): to his first child, then on to a further tell of the call with children of his alive.
        while (steps < cap && known.size === 0) step();
        expect(known.size, `${level}: a child of his was born within the slot's own time`).toBeGreaterThan(0);
        let told = false;
        while (steps < cap && !told) {
          const he = enemyById(state, ride.id);
          expect(he !== undefined && !he.gone, `${level}: he is on the field until he calls again (tick ${state.clock.tick})`).toBe(true);
          const events = step();
          told = living().length > 0 && events.some((e) => e.type === 'attackBeat' && e.id === ride.id && e.beat === 'tell' && e.attack === call.name);
        }
        expect(told, `${level}: he calls again, with children of his alive, within the slot's own time`).toBe(true);
        step();
        const risen = living().map((e) => e.id);
        const before = new Set(known);
        sim.modules.enemies.kill(state, sim.ctx, ride.id, TEST_WEAPON);
        // The call's own length (its tell and its strike) and a second.
        const after = sim.ctx.ticks(eliteNumber(call.heading, 'tell_s')) + sim.ctx.ticks(eliteNumber(call.heading, 'strike_s')) + sim.ctx.ticks(1);
        for (let i = 0; i < after; i++) {
          step();
          expect(living().map((e) => e.id).filter((id) => !before.has(id)), `${level}: no child of his is born after his death in a further call (${i} ticks on)`).toEqual([]);
          for (const id of risen) {
            const k = enemyById(state, id);
            expect((k !== undefined && !k.gone) || killed.has(id), `${level}: a child that had risen stays, unless the knight killed it (${i} ticks on)`).toBe(true);
          }
        }
      });
    }
  }

  it('of each of the six, one ride at least had a risen child at his death and killed an orphan (read after the rides above: run the file whole)', { timeout: REAL_LOOP_MS }, () => {
    for (const name of summoners) {
      const mine = tally.get(name)!;
      expect(mine.rides, `${name}: every ride of his above ran`).toBe(trims.length * BED_SEEDS.length);
      expect(mine.risen, `${name}: rides with a child of his risen at his death`).toBeGreaterThan(0);
      expect(mine.orphans, `${name}: rides that killed an orphan of his`).toBeGreaterThan(0);
    }
  });
});
