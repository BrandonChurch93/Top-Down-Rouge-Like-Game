// LAND 8, the giants' added moves (the keeper's row O2430), in the form the Land 5 team wrote in
// tests/lands/la5/giants.test.ts: A GIANT TELLS ITS ADDED MOVE AT A RIDER WHO STANDS IN ITS RANGE.
//
// The plan: game-plan/ENEMIES-bosses.md, card G2, Pounce Chain (Giant Pack Flanker), l.637: "When: the rider
// is 2 to 6 L away."; card G3, Wall Breaker (Giant Charger), l.648: "When: the rider is 3 L or more away."
// The manager's addendum 010, rule 4, as the boss's file quotes it (src/sim/boss/index.ts): "On the first tick
// of that place the added attack starts if its card's When holds. If it does not, the giant's inherited move
// is told in that place"; rule 6: "A When's range is measured from the giant's middle to the rider's middle".
//
// The finding of the land's whole rides (work/reports/land-8.md, the three giants): by the kept-alive rider
// the Giant Brazen Eye-Wheel (Level 1) told 12 Giant Cut-ins and no Pounce Chain, the rider 1.73 to 1.90 L
// away at its slot; the Giant Dawn Lancer (Level 2) told 7 Giant Rams and no Wall Breaker, the rider 2.21 to
// 2.29 L away. THIS FILE drives the case itself and leans on no one ride: each fight of a giant of the land
// whose added move has a range, on both bed seeds, ridden by the test's hand (./hand.ts: the fight alone, the
// knight's levels and health the hand's) with the bed's every-tick rider, a kiter, who keeps off a body.
//
// Held of every such ride: the giant's fight is fought; the giant tells its added move; on the step its first
// mark stands the rider is in the range of the card's When, middle to middle. The ride ends there.
//
// NOT HELD HERE: the Giant Marble Acolyte's Warcry Rally (card G1, l.627 "When: any range"), told in the whole
// rides too; its called Acolytes are D6 (helper-files-ride.test.ts).
// No number of the game is typed: the fights are found by their giant in the data, the cards' names and the
// ranges are the kit's.
import { describe, expect, it } from 'vitest';
import { levels } from '../../../src/data/index';
import { kitOf } from '../../../src/sim/boss/kit';
import type { Kit } from '../../../src/sim/boss/kit';
import type { LevelId } from '../../../src/sim/index';
import { BED_SEEDS, HAND_MS, loopOn, rideFight } from './hand';

const LAND = 8;

/** A giant's added move with a range: its card in the kit, and whether a distance holds the card's When. */
interface Added { name: string; holds: (away: number) => boolean; when: string }

/** The added moves that have a range, by the regular the giant is made of (the data's word of a fight). */
function addedOf(giant: Kit['giant']): Record<string, Added> {
  return {
    'Pack Flanker': { name: giant.pounce.name, holds: (away) => away >= giant.pounce.fromL && away <= giant.pounce.toL, when: `${giant.pounce.fromL} to ${giant.pounce.toL} L` },
    Charger: { name: giant.wallbreaker.name, holds: (away) => away >= giant.wallbreaker.fromL, when: `${giant.wallbreaker.fromL} L or more` },
  };
}

const KINDS = ['Pack Flanker', 'Charger'] as const;

/** The fights of the land whose giant is made of one of these regulars: the level, the place in its list, the regular. */
function giantFights(): { level: LevelId; fight: number; kind: string }[] {
  const land = levels.find((l) => l.number === LAND);
  if (!land) throw new Error(`the data holds no land ${LAND}`);
  const out: { level: LevelId; fight: number; kind: string }[] = [];
  for (const lv of land.levels) {
    lv.fights.forEach((x, fight) => {
      const kind = x.giantOf?.[0];
      if (kind !== undefined && (KINDS as readonly string[]).includes(kind)) out.push({ level: `LA${land.number}.${lv.level}` as LevelId, fight, kind });
    });
  }
  return out;
}

const FIGHTS = giantFights();
const cases = FIGHTS.flatMap((f) => BED_SEEDS.map((seed) => ({ ...f, seed })));

interface Told { began: number; tick: number; away: number | null; end: string }
const rides = new Map<string, Told>();

/** One fight of a giant ridden by the hand until the first mark of its added move stands; ridden once, read by each test of it. */
function ridden(c: { level: LevelId; fight: number; kind: string; seed: number }): Told {
  const key = `${c.level}/${c.fight}/${c.seed}`;
  const had = rides.get(key);
  if (had) return had;
  const added = addedOf(kitOf(loopOn(c.level, c.seed).data, LAND).giant)[c.kind]!;
  let away: number | null = null;
  const ride = rideFight(c.level, c.fight, c.seed, (_events, state) => {
    const fight = state.boss;
    if (fight === null || fight.fight !== c.fight) return false;
    const body = state.enemies.find((e) => e.id === fight.enemyId);
    if (!body) return false;
    if (state.hazards.some((h) => h.owner === 'boss' && h.ownerId === fight.enemyId && h.attack === added.name)) {
      away = Math.hypot(body.pos.x - state.rider.pos.x, body.pos.y - state.rider.pos.y);
      return true;
    }
    return false;
  });
  const out: Told = { began: ride.began, tick: ride.state.clock.tick, away, end: ride.over ? 'the fight over' : JSON.stringify(ride.state.run.end) };
  rides.set(key, out);
  return out;
}

describe('Land 8: a giant tells its added move at a rider who stands in its range (ENEMIES-bosses.md l.637, l.648), ridden by the test\'s hand on both bed seeds', () => {
  it('the land holds a giant made of the Pack Flanker and one made of the Charger', () => {
    expect([...new Set(FIGHTS.map((f) => f.kind))].sort()).toEqual([...KINDS].sort());
  });

  it.each(cases)('$level, fight $fight, the giant made of the $kind, seed $seed: the fight is fought', (c) => {
    expect(ridden(c).began, `the ride never came to the fight; it ended ${ridden(c).end} at tick ${ridden(c).tick}`).toBeGreaterThan(0);
  }, HAND_MS);

  it.each(cases)('$level, fight $fight, the giant made of the $kind, seed $seed: its added move is told, the rider in the range of its When', (c) => {
    const added = addedOf(kitOf(loopOn(c.level, c.seed).data, LAND).giant)[c.kind]!;
    const r = ridden(c);
    expect(r.away, `no mark of the card ${added.name} stood in the fight; it ended ${r.end} at tick ${r.tick}`).not.toBeNull();
    expect(added.holds(r.away!), `the rider stood ${r.away} L from the giant; the When of ${added.name} is ${added.when}`).toBe(true);
    console.log(`${c.level}, ${added.name}, seed ${c.seed}: first told at tick ${r.tick}, ${r.tick - r.began} ticks into the fight, the rider ${r.away!.toFixed(2)} L away (When: ${added.when})`);
  }, HAND_MS);
});
