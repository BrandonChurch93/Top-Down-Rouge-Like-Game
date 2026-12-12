// The side the scene shows of each boss, each giant and the lord of Land 7, on the real loop: it does not
// change while the body tells or strikes.
//
// THE PLAN:
//   game-plan/boss-cards/LA7-gloaming-glade.md l.17: "Every boss and giant on this sheet is painted facing
//     right in three-quarter view, the house facing (MEASURED on EN4 and EN5), and mirrored for left.
//     Mirroring locks during a tell and a strike."
//   game-plan/ENEMIES-behaviours.md l.618: "Lock mirror choice during wind-up and strike, then allow it in
//     recovery or movement."
//
// WHO HOLDS WHAT BEFORE THIS FILE: the scene keeps a body's side while its act says `tell` or `strike`
// (src/scenes/level/bodies.ts, TURN_LOCKED_STATES; tests/scenes/level/enemy-mirror.test.ts and
// enemy-aim.test.ts, on bodies posed by hand), and the fight writes that act from the phase of its loop
// (src/sim/boss/index.ts, showFight; tests/sim/boss/pose.test.ts, on fixtures; the lord's in
// src/sim/boss/lords/frame.ts, tests/sim/boss/lords/lord-act.test.ts). No test rode the two together on the
// land's own bodies. WHY, MEASURED on those four files (each change alone on a copy of main, restored): a
// Bombardier's, a Warlord's or a Runner's fight that says no tell and no strike of its body passes all
// four, and is caught here. Two more pass them AND this file, said: a Wall Breaker's slam said as no
// strike, and a Pounce Chain's crouch said as no tell (see NOT HELD; every change tried is in the record,
// work/reports/land-7.md, LAND-7 62).
//
// WHAT IS HELD, on every fight of the land's levels (each body and form once, at the first level that holds
// it: the six bosses plain and stronger, the three giants, the lord), on the bed's two seeds, each tick of
// the fight read after the real step and the scene's own tick over the real state (./mirror-ride.ts):
//   1. THE BODY IS SAID TO TELL WHERE IT TELLS: from the tick of a tell the events send of it (attackBeat,
//      beat `tell`) to the tick before the next strike of the same attack, the body's act (Enemy.act, E15)
//      says a tell or a strike. The events are what the sound and a screen are given, sent by the role or
//      the frame where the attack begins; the act is what the frame shows of the phase.
//   2. THE SIDE STANDS: on no tick on which the act says a tell or a strike is the side the scene shows
//      another than on the tick before, save on the first tick of a tell.
//      PICK (l.17 and l.618 say the lock and not the step it falls on): the first tick of a tell is free, as
//      the scene's own PICK has it by the lead's word of Dec 4, 2026, 11:03 PM MT, point 2, and his ruling of
//      Dec 5, 2026, 3:24 AM MT (bodies.ts: "On a wind-up's first step the side is taken from the aim"). The
//      first tick is read of the ticks themselves (the tick before says no tell), not of the act's own word
//      of its first tick: a tell that follows a tell is one tell here. To undo: `free` below.
//   3. NOT IDLE: the scene saw the body on every tick; in every ride the body told and struck, by the events
//      and by its act, and turned outside a tell and a strike; and in a ride of every fight the knight stood
//      on the body's other side, in a tell or a strike, for longer than the hold between two turns
//      (`enemy_mirror_hold_s`), so a body free to turn had the time.
//
// NOT HELD HERE, said:
//   - A strike's whole length by the events: an attack's strike has no end among them (a Swoop sends no
//     recovery; a Caltrop Spill and a Call to Arms strike on one tick). The strike is held by 2 alone, on the
//     act's word.
//   - The Giant Gloam Hound's Pounce Chain: this knight draws its Cut-in only (MEASURED). Its crouch between
//     two bounds is ./giant-pounce.test.ts's.
//   - The slam that ends a Wall Breaker's strike: the events send no beat of it, and a slam said as no
//     strike passes here (MEASURED).
//   - The Wind-up of the Bombardier's Keg Lob before the first throw (game-plan/ENEMIES-bosses.md l.376),
//     which the role says as a phase of its own and the fight shows as no tell: ./windup-lock.test.ts, a
//     difference handed apart.
//   - Which side a body takes, the dead zone and the hold: the scene's own tests.
//
// No number of the game is typed here: each is asked of the data by its name.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { TURN_LOCKED_STATES } from '../../../src/scenes/level/bodies';
import { BED_SEEDS } from '../../sim/integration/bed';
import { SAY } from './elite-ride';
import { LA7_LOOP_MS } from './limits';
import { FIGHTS, HOLD, LOCKED, TELL, locked, ride, turns } from './mirror-ride';
import type { Beat, Ride, Seen, Turn } from './mirror-ride';

vi.setConfig({ testTimeout: LA7_LOOP_MS, hookTimeout: LA7_LOOP_MS });

const PLAN = join(__dirname, '..', '..', '..', 'game-plan');
const CARD = readFileSync(join(PLAN, 'boss-cards', 'LA7-gloaming-glade.md'), 'utf8');
const BEHAVIOURS = readFileSync(join(PLAN, 'ENEMIES-behaviours.md'), 'utf8');

/**
 * The ticks the events say the body tells in: from each tell to the tick before the next strike of the same
 * attack, read from the last tell of that attack before the strike (a volley's later tells fall inside its
 * first's; a tell no strike follows, a signature's, opens nothing).
 */
function told(beats: Beat[]): Set<number> {
  const out = new Set<number>();
  const last = new Map<string, number>();
  for (const b of beats) {
    if (b.beat === 'tell') last.set(b.attack, b.tick);
    if (b.beat !== 'strike') continue;
    const from = last.get(b.attack);
    if (from !== undefined) for (let t = from; t < b.tick; t += 1) out.add(t);
  }
  return out;
}

/** The first tick of a tell: the one step of a lock on which the side may be taken (PICK above). */
const free = (t: Turn): boolean => t.state === TELL && t.before.state !== TELL;

/** The longest run of ticks, one after another, in a tell or a strike with the knight on the body's other side. */
function across(seen: Seen[]): number {
  let best = 0;
  let run = 0;
  seen.forEach((s, i) => {
    const on = locked(s) && s.knight !== 0 && s.knight !== s.side;
    run = on ? (i > 0 && seen[i - 1]!.tick === s.tick - 1 ? run + 1 : 1) : 0;
    best = Math.max(best, run);
  });
  return best;
}

describe('the plan\'s words of the lock', () => {
  it('the card says it of every boss and giant on its sheet, and the behaviours file of every enemy', () => {
    expect(CARD).toContain('Every boss and giant on this sheet is painted facing right in three-quarter view, the house facing (MEASURED on EN4 and EN5), and mirrored for left. Mirroring locks during a tell and a strike.');
    expect(BEHAVIOURS).toContain('Lock mirror choice during wind-up and strike, then allow it in recovery or movement.');
  });

  it('the scene locks the plan\'s two, the act\'s tell and its strike; the hold between two turns is a time', () => {
    expect([...TURN_LOCKED_STATES].sort()).toEqual([...LOCKED].sort());
    expect(HOLD).toBeGreaterThan(0);
  });

  it('the land\'s fights are read: more than one, each of its own name', () => {
    expect(FIGHTS.length).toBeGreaterThan(1);
    expect(new Set(FIGHTS.map((w) => w.name)).size).toBe(FIGHTS.length);
  });
});

describe.each(FIGHTS)('the side the scene shows of $name, on the real loop of $level', (w) => {
  const rides: Ride[] = [];
  beforeAll(() => {
    for (const seed of BED_SEEDS) rides.push(ride(w, seed));
    if (!SAY) return;
    for (const r of rides) {
      const t = turns(r.seen);
      console.log('SAY', JSON.stringify({
        name: w.name, seed: r.seed, fought: r.fought, ended: r.ended, seen: r.seen.length, beats: r.beats.length, told: told(r.beats).size,
        tell: r.seen.filter((s) => s.state === TELL).length, strike: r.seen.filter((s) => s.state === 'strike').length,
        turns: t.length, onFirst: t.filter((s) => locked(s) && free(s)).length, since: t.filter((s) => s.state === TELL && s.since === s.tick).length,
        inLock: t.filter((s) => locked(s) && !free(s)).map((s) => `${s.tick} ${s.before.pose}|${s.before.state} ${s.pose}|${s.state}`), across: across(r.seen),
      }));
    }
  });

  it('not idle: the fight was met and the scene saw its body on every tick; it told and struck, by the events and by its act', () => {
    expect(rides.length).toBe(BED_SEEDS.length);
    for (const r of rides) {
      const what = `seed ${r.seed}`;
      expect(r.fought, what).toBeGreaterThan(0);
      expect(r.seen.length, what).toBeGreaterThan(HOLD);
      expect(r.seen.filter((s) => s.side === 0).map((s) => s.tick), what).toEqual([]);
      expect(r.beats.filter((b) => b.beat === 'tell').length, what).toBeGreaterThan(0);
      expect(r.beats.filter((b) => b.beat === 'strike').length, what).toBeGreaterThan(0);
      expect(told(r.beats).size, what).toBeGreaterThan(0);
      expect(r.seen.filter((s) => s.state === TELL).length, what).toBeGreaterThan(0);
      expect(r.seen.filter((s) => s.state === 'strike').length, what).toBeGreaterThan(0);
    }
  });

  it('from a tell the events send of it to the tick before its strike, its act says a tell or a strike', () => {
    for (const r of rides) {
      const ev = told(r.beats);
      expect(r.seen.filter((s) => ev.has(s.tick) && !locked(s)).map((s) => `tick ${s.tick}: ${s.pose}, ${s.state}`), `seed ${r.seed}`).toEqual([]);
    }
  });

  it('"Mirroring locks during a tell and a strike": its side changes on no tick of a tell or a strike, save a tell\'s first', () => {
    for (const r of rides) {
      expect(turns(r.seen).filter((s) => locked(s) && !free(s)).map((s) => `tick ${s.tick}: ${s.pose}, ${s.state} after ${s.before.state}`), `seed ${r.seed}`).toEqual([]);
    }
  });

  it('not idle: it turned outside a tell and a strike in every ride; in one the knight stood on its other side, in a tell or a strike, for longer than the hold', () => {
    for (const r of rides) expect(turns(r.seen).filter((s) => !locked(s)).length, `seed ${r.seed}`).toBeGreaterThan(0);
    expect(Math.max(...rides.map((r) => across(r.seen)))).toBeGreaterThan(HOLD);
  });
});
