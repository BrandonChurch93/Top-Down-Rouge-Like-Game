// THE WOLFMOTHER'S GUARDS AT THEIR ENTRY, ON THE REAL LOOP (the lead's br189 of Dec 11, 2026, 12:27 AM MT;
// the keeper's row O3010).
//
// THE LINE: game-plan/boss-cards/LA2-blackwood-weald.md l.124, of the Wolfmother Thane's helpers: "Face each
// away from an occupied path at entry."
//
// WHO WRITES IT. The scene turns no helper at its entry: a body's side is the contract's `Enemy.facing` where
// its owner writes it, else the way it moves (the scene builder's answer of 12:16 AM MT, STATED to me by the
// lead). So the facing is the rules' to write: `Enemy.facing` on the guard on the step it enters ("the way
// the body faces, a unit vector on the state's ground; its owner writes it", the contract's E4).
//
// WHAT STANDS TODAY. No file of src/sim writes a guard's facing at its entry: a guard is born with its way
// straight at the rider and with no `facing` told. The role's fixture cannot show it (its enemies are stubs;
// the real spawn is what turns a body), so this file rides the real loop.
//
// PICK (LA2 l.124 "an occupied path" names no path, and the plan defines none: its one line on the word is of
// exits and gaps, ENEMIES-behaviours.md l.736): the path is the rider's, the one body whose path this card
// speaks of (l.7 "reserve a path", l.35 "one clear out-and-back path"), and it is occupied by him. A guard
// faced away from it has, on the step it enters, a facing told, of length one, with no part of it toward the
// rider: its part along the way from the guard to the rider is below nought. To undo: the one line of
// `awayFromRider` below.
//
// EXPECTED FAIL D8 (R47; the row is in tests/tools/skips.list.ts): the cure is the owner's of
// src/sim/boss/warlord-la2.ts, the one file under src/sim that names her. The Warlord's role asks its
// signature's `called` on the tick the guards of a Call to Arms step in, after they are born, and its bag
// names them (`warlordOwn(fight).guards`): no new seam is owed for it. The role takes no land's `if`.
//
// THE RIDES: every fight of Land 2's Warlord that the data lays, the real loop with every real module, from
// one tick before the fight's mark on the wave clock, two seeds of the bed, the bed's kiter, through LOOPS
// loops of the role. The knight's health is filled on every tick: he is the measure's, not a player. No
// number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { warlordOwn } from '../../../src/sim/boss/warlord';
import { ticksOf } from '../../../src/sim/contract/index';
import type { LevelId } from '../../../src/sim/contract/index';
import { buildModules, createSim } from '../../../src/sim/index';
import { BED_SEEDS, EveryTickRider, data, start } from '../integration/bed';

/**
 * The time limit of a test of this file, in the machine's milliseconds: it rides the real loop with every
 * real module (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT: at least 240,000 for such a test). A named
 * number of the file's own, no number of the game.
 */
const REAL_RIDE_MS = 240_000;
vi.setConfig({ testTimeout: REAL_RIDE_MS });

/** The loops of her role a fight is ridden through: the test's own count. */
const LOOPS = 3;
/** The land of the line. */
const LAND = 2;
/** How near to one a told facing's length must be: the test's own measure of a unit vector. */
const UNIT = 1e-9;

/** A guard as it stood at the end of the step it came in. */
interface Entered {
  tag: string;
  /** Its facing as told; null where none was. */
  facing: { x: number; y: number } | null;
  /** The way from it to the rider. */
  toRider: { x: number; y: number };
}

/** PICK, as the header says: a facing told, of length one, its part toward the rider below nought. */
function awayFromRider(g: Entered): boolean {
  if (g.facing === null) return false;
  if (Math.abs(Math.hypot(g.facing.x, g.facing.y) - 1) > UNIT) return false;
  return g.facing.x * g.toRider.x + g.facing.y * g.toRider.y < 0;
}

const FIGHTS: { level: LevelId; fight: number }[] = [];
for (const land of levels) {
  if (land.number !== LAND) continue;
  for (const lv of land.levels) lv.fights.forEach((f, at) => {
    if (f.role === 'Warlord') FIGHTS.push({ level: `LA${land.number}.${lv.level}`, fight: at });
  });
}

let ridden: Entered[] | null = null;
/** Every guard that entered in the rides. */
function entered(): Entered[] {
  if (ridden !== null) return ridden;
  const out: Entered[] = [];
  for (const where of FIGHTS) {
    for (const seed of BED_SEEDS) {
      const row = data.level(where.level);
      const sim = createSim({ ...start, level: where.level, firstRun: false }, seed, 'computer', buildModules());
      const state = sim.state;
      state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < where.fight);
      state.clock.wave = ticksOf(row.fights[where.fight]!.atS) - 1;
      const kiter = new EveryTickRider(seed);
      const known = new Set<number>();
      // The guard of the ride: as long as the level's waves last, a length of the data.
      const guard = ticksOf(row.lengthS);
      for (let steps = 0; steps < guard && state.run.end === null; steps++) {
        state.rider.hp = state.rider.maxHp;
        sim.step(kiter.inputs(state));
        const fight = state.boss;
        if (fight === null || fight.fight !== where.fight) continue;
        for (const e of state.enemies) {
          if (e.form !== 'helper' || e.gone || known.has(e.id)) continue;
          known.add(e.id);
          out.push({
            tag: `${where.level} fight ${where.fight}, seed ${seed}, tick ${state.clock.tick}, guard ${e.id}`,
            facing: e.facing === undefined ? null : { x: e.facing.x, y: e.facing.y },
            toRider: { x: state.rider.pos.x - e.pos.x, y: state.rider.pos.y - e.pos.y },
          });
        }
        if (fight.stage === 'fight' && (warlordOwn(fight)?.loop ?? 0) >= LOOPS) break;
      }
    }
  }
  ridden = out;
  return out;
}

describe('the Wolfmother Thane\'s guards at their entry (LA2-blackwood-weald.md l.124 "Face each away from an occupied path at entry")', () => {
  it('THE WEIGHT of the rides: the data lays her fight, and guards enter in it', () => {
    expect(FIGHTS.length).toBeGreaterThan(0);
    const all = entered();
    const told = all.filter((g) => g.facing !== null).length;
    console.log(`THE WOLFMOTHER'S GUARDS, the real loop: ${FIGHTS.length} fights, ${FIGHTS.length * BED_SEEDS.length} rides, ${all.length} guards entered; a facing told on the step of entry: ${told}; faced away from the rider: ${all.filter(awayFromRider).length}`);
    expect(all.length).toBeGreaterThan(0);
  });

  it.fails('EXPECTED FAIL D8 (LA2-blackwood-weald.md l.124 "Face each away from an occupied path at entry"; the cure is that of the owner of src/sim/boss/warlord-la2.ts): each guard, on the step it enters, has a facing told, of length one, away from the rider', () => {
    // One check alone stands under the mark; that the rides ran and guards entered is THE WEIGHT's.
    expect(entered().filter((g) => !awayFromRider(g)).map((g) => g.tag)).toEqual([]);
  });
});
