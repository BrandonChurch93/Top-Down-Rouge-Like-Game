// A DIFFERENCE, RED ON MAIN: the Spore Duchess turns in the Wind-up of her Cap Lob.
//
// THE PLAN:
//   game-plan/ENEMIES-behaviours.md l.618: "Lock mirror choice during wind-up and strike, then allow it in
//     recovery or movement."
//   game-plan/boss-cards/LA7-gloaming-glade.md l.17: "Mirroring locks during a tell and a strike."; l.103,
//     the Cap Lob's tell poses: "3 per throw: she plucks a cap from her skirt hem; blows across it, gold eyes
//     opening; arm drawn back high (held as that ring starts)".
//   game-plan/ENEMIES-bosses.md l.376 (Card Bo1, Keg Lob): "Wind-up, 0.6 s before the first throw: it reaches
//     back over its shoulder and pulls a keg from the frame; touches the match to its fuse."
//
// THE RULES (STATED, read): the Bombardier says the Wind-up as a phase of its own, `windup`
// (src/sim/boss/bombardier.ts, startLob, with its PICK: "no mark shows before the first throw, so the
// wind-up is no tell and a first loop does not lengthen it"); the fight shows a phase that is no tell, strike
// or recovery as the act `move` (src/sim/boss/index.ts, actState), and the scene locks a body's side in the
// act's tell and strike alone (src/scenes/level/bodies.ts, TURN_LOCKED_STATES). So she may turn, reaching
// back for the cap. MEASURED: she does, in one of the two rides of each of her forms.
//
// WHAT IS ASKED, on her fight plain and stronger, on the bed's two seeds, on ./mirror-ride.ts's ride (the
// knight riding a round about her): on no tick of a Wind-up after its first is the side the scene shows
// another than on the tick before.
// PICK (l.618 says the lock and not the step it falls on): the first tick of a Wind-up is left free, as the
// scene leaves a wind-up's first step (bodies.ts: "On a wind-up's first step the side is taken from the
// aim", by the lead's word of Dec 4, 2026, 11:03 PM MT, point 2, and his ruling of Dec 5, 2026, 3:24 AM MT).
// To undo: `slice(1)` below.
// Which of the three files the cure lies in is the owners' to say; that the Wind-up is a wind-up for the
// LOCK does not make it a tell for the first loop's longer tells (the role's PICK stands beside it).
// MEASURED on a copy of main, for the owner who cures: with `windup` read as the act's tell in actState
// alone this file passes, and she then turns on the first tick of the first throw's tell, which the scene
// takes for a new wind-up (its `since` is new): one lock, two free steps. With the act's `since` also kept
// from the Wind-up through that tell, this file, the lock's test on the real loop (./mirror-lock.test.ts,
// handed apart) and the scene's and the fight's own four files all pass.
//
// The Wind-up is read of the fight's own word (BossFight.pose, the role's phase), and proved to be the
// card's: each Wind-up is as long as the kit's `before_s` and is ended by the first throw's tell.
//
// No number of the game is typed here: each is asked of the data by its name.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { bombardierKit } from '../../../src/sim/boss/bombardier';
import type { BombardierPhase } from '../../../src/sim/boss/bombardier';
import { ticksOf } from '../../../src/sim/contract/index';
import { BED_SEEDS, data } from '../../sim/integration/bed';
import { SAY } from './elite-ride';
import { LA7_LOOP_MS } from './limits';
import { FIGHTS, ride, turns } from './mirror-ride';
import type { Ride, Seen } from './mirror-ride';
import { land } from './ride';

vi.setConfig({ testTimeout: LA7_LOOP_MS, hookTimeout: LA7_LOOP_MS });

const PLAN = join(__dirname, '..', '..', '..', 'game-plan');
const CARD = readFileSync(join(PLAN, 'boss-cards', 'LA7-gloaming-glade.md'), 'utf8');
const BEHAVIOURS = readFileSync(join(PLAN, 'ENEMIES-behaviours.md'), 'utf8');
const BOSSES = readFileSync(join(PLAN, 'ENEMIES-bosses.md'), 'utf8');

/** The role of the card's heading, "## Spore Duchess (Bombardier)". */
const ROLE = 'Bombardier';
/** The role's word of the Wind-up before a Keg Lob's first throw (src/sim/boss/bombardier.ts, BombardierPhase). */
const WINDUP: BombardierPhase = 'windup';
const LOB = bombardierKit(data, land.number).lob;
/** "Wind-up, 0.6 s before the first throw": the kit's number, in ticks. */
const WIND = ticksOf(LOB.windupS);

const HERS = FIGHTS.filter((w) => w.role === ROLE);

/** The Wind-ups of a ride: each run of ticks, one after another, on which the fight shows the Wind-up. */
function windups(seen: Seen[]): Seen[][] {
  const out: Seen[][] = [];
  seen.forEach((s, i) => {
    if (s.pose !== WINDUP) return;
    const before = i > 0 ? seen[i - 1]! : undefined;
    if (before !== undefined && before.pose === WINDUP && before.tick === s.tick - 1) out[out.length - 1]!.push(s);
    else out.push([s]);
  });
  return out;
}

describe('the plan\'s words of the Wind-up', () => {
  it('the lock is said of the wind-up; the Cap Lob\'s tell poses begin at the pluck; the Keg Lob has a Wind-up before the first throw', () => {
    expect(BEHAVIOURS).toContain('Lock mirror choice during wind-up and strike, then allow it in recovery or movement.');
    expect(CARD).toContain('Mirroring locks during a tell and a strike.');
    expect(CARD).toContain('| Cap Lob (Keg Lob) | Bo1 | 3 per throw: she plucks a cap from her skirt hem; blows across it, gold eyes opening; arm drawn back high (held as that ring starts) |');
    expect(CARD).toContain(`## Spore Duchess (${ROLE})`);
    expect(BOSSES).toContain('- Wind-up, 0.6 s before the first throw: it reaches back over its shoulder and pulls a keg from the frame; touches the match to its fuse.');
    expect(WIND).toBeGreaterThan(1);
  });

  it('the land holds her fight plain and stronger', () => {
    expect(HERS.map((w) => w.name).sort()).toEqual([`Spore Duchess (${ROLE})`, `Spore Duchess (${ROLE}), stronger form`]);
  });
});

describe.each(HERS)('the Wind-up of the Cap Lob of $name, on the real loop of $level', (w) => {
  const rides: Ride[] = [];
  beforeAll(() => {
    for (const seed of BED_SEEDS) rides.push(ride(w, seed));
    if (!SAY) return;
    for (const r of rides) {
      const ws = windups(r.seen);
      const inside = new Set(ws.flatMap((run) => run.slice(1).map((s) => s.tick)));
      console.log('SAY', JSON.stringify({
        name: w.name, seed: r.seed, seen: r.seen.length, windups: ws.length, lengths: [...new Set(ws.map((run) => run.length))], states: [...new Set(ws.flat().map((s) => s.state))],
        turnsInside: turns(r.seen).filter((t) => inside.has(t.tick)).map((t) => t.tick), turnsOnFirst: turns(r.seen).filter((t) => t.pose === WINDUP && !inside.has(t.tick)).map((t) => t.tick),
      }));
    }
  });

  it('not idle: the scene saw her on every tick and she turned; she winds up more than once in every ride; each Wind-up is as long as the card says and is ended by the first throw\'s tell', () => {
    expect(rides.length).toBe(BED_SEEDS.length);
    for (const r of rides) {
      const what = `seed ${r.seed}`;
      const last = r.seen[r.seen.length - 1]!.tick;
      const whole = windups(r.seen).filter((run) => run[run.length - 1]!.tick < last);
      expect(whole.length, what).toBeGreaterThan(1);
      expect(r.seen.filter((s) => s.side === 0).map((s) => s.tick), what).toEqual([]);
      expect(turns(r.seen).length, what).toBeGreaterThan(0);
      expect(whole.filter((run) => run.length !== WIND).map((run) => `tick ${run[0]!.tick}: ${run.length} ticks`), what).toEqual([]);
      const tells = new Set(r.beats.filter((b) => b.attack === LOB.name && b.beat === 'tell').map((b) => b.tick));
      expect(whole.filter((run) => !tells.has(run[run.length - 1]!.tick + 1)).map((run) => `tick ${run[0]!.tick}`), what).toEqual([]);
    }
  });

  it('"Lock mirror choice during wind-up": her side changes on no tick of a Wind-up after its first', () => {
    for (const r of rides) {
      const inside = new Set(windups(r.seen).flatMap((run) => run.slice(1).map((s) => s.tick)));
      expect(turns(r.seen).filter((t) => inside.has(t.tick)).map((t) => `tick ${t.tick}: ${t.pose}, the act says ${t.state}`), `seed ${r.seed}`).toEqual([]);
    }
  });
});
