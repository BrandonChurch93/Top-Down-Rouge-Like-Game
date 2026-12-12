// The map's row O2720 (the lead's line of Dec 10, 2026, 9:53 AM MT, as the map holds it): "at a block a player
// hears the plan's W026 (SOUND.md l.300) and no second sound of the shot over it: a check, failing test first
// if it is not so."
//
// WHOSE FILE. The ride and its two clauses are floor reader 3's, written as tests/sound/block-heard-once.test.ts
// on agent/floor_reader_3-o2720-sound 26f6e219 (Dec 10, 2026; a file the sound's builder lent him by name),
// where the second clause stood as an expected fail of the row: the touch of the body whose blow the shield
// stopped landed one tick after the block and was heard over it. RULED since (the lead's pm191 of Dec 10, 2026,
// 11:02 AM MT): "a hit that the shield turns into 0 is a landed hit of 0 and starts both rider-wide clocks ...
// the cure the rider field builders". The cure is the rider's (src/sim/rider/index.ts, land: startClocks on a
// turned hit) and the row is the rider and field's builder's (the keeper's rev 296, Dec 11, 2026: "no test of
// main rides a block and hears W026 once with no sound over it"), so the test stands here, in the rider's
// folder, as a plain test with no mark and no row of the skips' list. Carried unchanged but for its place, its
// limit of time (a ride may be a level long: LEVEL_LIMIT_MS) and the mark; it reads the sound's own helpers
// (tests/sound/arms.ts, tests/sound/read.ts) and writes none.
// RED FIRST (MEASURED Dec 11, 2026, 8:16 AM MT, on a tree without the cure, main caf5e0f3): 3 of 8 red, the
// second clause on each arm: 2 of 2 blows of the Iron Bulwark, 7 of 8 of the Aegis of the Last Keep, 3 of 5 of
// the Unbroken Charge heard again, M011 over W026, one tick after the block.
//
// The plan (game-plan/SOUND.md l.300): "A charged shield turns the next enemy hit into 0 damage; the wave then
// fires at once"; its sound is "An enemy blow stopped dead on a shield". The cue of a hit taken is the knight's
// own (the pairing's lines of `riderHit`).
//
// HOW IT IS HELD. Each arm the data names at the block's cue (the pairing's lines of `weaponFired` whose beat
// is `block`: a weapon, its evolved form, a fusion) is carried from the start on a ride of the first level on
// the real modules, by the rider of tests/sound/arms.ts who rides at the nearest body, till he falls or the
// level's length is ridden. The sound hears the ride's events as it hears a run's (SoundCounter.eventMoves).
// The weapons' own `block` is asked as the rules ask it, and what it turned is written down beside it: the
// blow's attack and the body it came from (the event of a block names neither).
//
// PICK (game-plan/SOUND.md l.300; the row says "the shot" and "over it" and names neither; floor reader 3's
// reading, kept): the shot is the blow the shield stopped,
// known by its attack's name and its body's id; "over it" is from the block's tick for the length the data
// gives the block's cue. A hit taken from another body, or by another attack of that body, is no part of it.
// To undo: `sameBlow` and `whileItSounds` below.
//
// No number of the game and no cue's number is typed here: the cues are read from the pairing, the length from
// the sound list, the ride's length from the level.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber, soundCues } from '../../../src/data/index';
import { buildModules, createSim, ticksOf } from '../../../src/sim/index';
import type { Modules, RunStart, SimEvent, Slot, WeaponBeat, WeaponsModule } from '../../../src/sim/index';
import { weapons } from '../../../src/sim/weapons/index';
import { CUE_IDS, KEY_JOIN, SoundCounter, pairing } from '../../../src/sound/index';
import { BED_SEEDS } from '../integration/bed';
import { ARMS, AtRider, level, start } from '../../sound/arms';
import type { Arm } from '../../sound/arms';
import { LEVEL_LIMIT_MS } from './ride-limit';
import { nothingRiddenAtTheRead, once, rideBegun } from '../../sound/read';

vi.setConfig({ testTimeout: LEVEL_LIMIT_MS });

// The map's row O1556 (tests/sound/read.ts): no ride of this file is ridden where it is read.
nothingRiddenAtTheRead();

/** The beat of a block, by the contract's name (src/sim/contract/events.ts, WEAPON_BEATS). */
const BLOCK: WeaponBeat = 'block';

/** The pairing's lines of a block: the trigger of a weapon's beat, the key `weapon|block`. */
const blockLines = (cue: string) => pairing[cue]!.filter((pair) => pair.trigger === 'weaponFired' && pair.key.split(KEY_JOIN)[1] === BLOCK);

/** The cues the data fires at a block, and the cues it fires at a hit the knight takes. */
const BLOCK_CUES = CUE_IDS.filter((cue) => blockLines(cue).length > 0);
const HIT_CUES = CUE_IDS.filter((cue) => pairing[cue]!.some((pair) => pair.trigger === 'riderHit'));

/** The words the pairing names the blocking arms by, each once, in the data's order. */
const WORDS = [...new Set(BLOCK_CUES.flatMap((cue) => blockLines(cue).map((pair) => pair.key.split(KEY_JOIN)[0]!)))];

/** The longest a block's cue sounds, in ticks, by the sound list's own length. */
const lengthOf = (cue: string): number => {
  const length = (soundCues as Record<string, Record<string, string | number | null>>)[cue]?.['length_s'];
  if (typeof length !== 'number') throw new Error(`The sound list gives ${cue} no length`);
  return ticksOf(length);
};

/** A blow the shield turned: the tick, and the blow as the rider handed it to the weapons. */
interface Stopped {
  tick: number;
  attack: string;
  from: number;
}

/** One event of the ride with the cues it fired. */
interface Heard {
  event: SimEvent;
  fire: string[];
}

interface BlockRide {
  stopped: Stopped[];
  heard: Heard[];
  ticks: number;
}

/**
 * The real weapons with the arm in the build from the start (a starter keeps the rank the run gives it; an
 * evolved form and a fusion are laid as tests/sound/arms.ts lays them), and their `block` asked as it is,
 * each blow it turns written down.
 */
function carrying(arm: Arm, stopped: Stopped[]): WeaponsModule {
  return {
    ...weapons,
    init(state, ctx) {
      weapons.init(state, ctx);
      const held = state.build.weapons.find((s) => s.item === arm.item);
      if (held) held.form = arm.form;
      else {
        const slot: Slot = { item: arm.item, rank: settingNumber('rank_cap'), form: arm.form, since: state.clock.tick, own: {} };
        state.build.weapons.push(slot);
      }
      weapons.rebuild(state, ctx);
    },
    block(state, ctx, hit) {
      const turned = weapons.block?.(state, ctx, hit) ?? false;
      if (turned) stopped.push({ tick: state.clock.tick, attack: hit.attack, from: hit.from });
      return turned;
    },
  };
}

/** The ride of an arm: at the nearest body, till he falls or the level's length is ridden. */
function blockRide(arm: Arm): BlockRide {
  rideBegun();
  const out: BlockRide = { stopped: [], heard: [], ticks: 0 };
  const modules: Modules = { ...buildModules(), weapons: carrying(arm, out.stopped) };
  const seed = BED_SEEDS[0];
  const begun: RunStart = arm.form === 'fusion' ? start : { ...start, loadout: { ...start.loadout, starter: arm.item } };
  const sim = createSim(begun, seed, 'computer', modules);
  const rider = new AtRider(seed);
  const counter = new SoundCounter(begun);
  counter.begin();
  const hear = (event: SimEvent) => out.heard.push({ event, fire: counter.eventMoves(event).fire });
  // As tests/sound/arms.ts: the build is laid in the module's init, where the rules say no `evolved`.
  if (arm.form === 'evolved') hear({ type: 'evolved', item: arm.item, into: arm.word, tick: sim.state.clock.tick });
  const cap = ticksOf(level.lengthS);
  for (; out.ticks < cap && sim.state.run.end === null; out.ticks++) for (const event of sim.step(rider.inputs(sim.state)).events) hear(event);
  return out;
}

const sameBlow = (blow: Stopped, event: SimEvent): boolean => event.type === 'riderHit' && event.attack === blow.attack && event.from === blow.from;
const whileItSounds = (blow: Stopped, cue: string, event: SimEvent): boolean => event.tick >= blow.tick && event.tick < blow.tick + lengthOf(cue);

describe('a block is heard as a block, and the blow it stopped is not heard again as a hit taken (O2720)', () => {
  it('the data names one cue for a block, the cues of a hit taken are others, and each blocking arm is an arm of the data', () => {
    expect(BLOCK_CUES.length).toBe(1);
    expect(HIT_CUES.length).toBeGreaterThan(0);
    expect(HIT_CUES.filter((cue) => BLOCK_CUES.includes(cue))).toEqual([]);
    expect(WORDS.length).toBeGreaterThan(0);
    expect(WORDS.filter((word) => !ARMS.some((arm) => arm.word === word))).toEqual([]);
  });

  describe.each(WORDS)('%s', (word) => {
    const ridden = once(() => blockRide(ARMS.find((arm) => arm.word === word)!));

    it('the ride meets a block, and every block sounds the block\'s cue once, on its own tick', () => {
      const { stopped, heard } = ridden();
      const cue = BLOCK_CUES[0]!;
      expect(stopped.length, 'the ride met no block: nothing is held').toBeGreaterThan(0);
      const fired = heard.filter((h) => h.fire.includes(cue)).map((h) => h.event.tick);
      expect(fired).toEqual(stopped.map((blow) => blow.tick));
    });

    // The row's own clause. Before the cure it was red on every arm (the head of this file); the day it is red
    // again a blow the shield stopped is heard as a hit taken, and the cure is the rider's.
    it('while the block\'s cue sounds, the blow the shield stopped is not heard as a hit taken', () => {
      const { stopped, heard } = ridden();
      const cue = BLOCK_CUES[0]!;
      expect(stopped.length, 'the ride met no block: nothing is held').toBeGreaterThan(0);
      const again: string[] = [];
      for (const blow of stopped) {
        for (const h of heard) {
          if (h.event.type !== 'riderHit' || !sameBlow(blow, h.event) || !whileItSounds(blow, cue, h.event)) continue;
          const over = h.fire.filter((c) => HIT_CUES.includes(c));
          if (over.length === 0) continue;
          again.push(`${blow.attack} of body ${blow.from}, stopped at tick ${blow.tick}: taken ${h.event.tick - blow.tick} tick(s) after (${h.event.taken} of health), ${over.join(' ')} over ${cue}`);
        }
      }
      expect(again, `${again.length} of ${stopped.length} blows the shield stopped were heard again as a hit taken`).toEqual([]);
    });
  });
});
