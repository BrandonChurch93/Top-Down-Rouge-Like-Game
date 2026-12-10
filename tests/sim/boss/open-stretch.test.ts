// ONE STRETCH OF OPEN SENDS ONE `bossOpen` TRUE AT ITS START AND ONE FALSE AT ITS END, AND NONE BETWEEN
// (the lead's en20 of Dec 9, 2026, 7:35 PM MT, passed on by the enemies' builder at 8:21 PM MT).
//
// THE FINDING (the core math builder's, measured by him on LA7.2 and LA7.4, both seeds): "a giant whose added
// attack has an open recovery (Pounce Chain, Bulwark Slam) sends bossOpen true at the first tick of the
// recovery, then bossOpen false AND bossOpen true on ONE tick as the opening begins (for one: true 655, false
// 715, true 715, false 835), while state.boss.open stays true throughout"; each true asks the giant's open
// cue (src/sound/signals.ts), so one stretch of open asks it twice.
// THE RULING: "the cure is at the source, the events: one bossOpen true at the start of a stretch of open and
// one false at its end, none between while state.boss.open stays true"; "the Keeps Giant Gargoyle Hound of
// land 1 has the same card by the plan and is NOT measured: hold it in the same test".
//
// THE CAUSE (src/sim/boss/index.ts, nextPhase): a phase in which the boss stands open closed the boss as it
// ended and handed on to afterAttack, which, after the loop's LAST place, begins the loop's opening on the
// same tick. Three phases end so: the open recovery of an added attack (cards G2, G3 and G4 of the giants:
// the added attack is the loop's last), the Wall Stun (a stronger Breaker's Twin Charge, card B4, is its
// loop's last) and a signature's earned opening that ends at the loop's last place.
//
// HELD HERE, on the boss's fixture:
//  1. EVERY GIANT'S FIGHT OF THE DATA (land 1's Giant Gargoyle Hound with them), the rider held in the range
//     of the added move's When, two loops: no tick carries two `bossOpen`; they alternate, the first true;
//     after every tick the last one sent says what `state.boss.open` is; and where the added card's recovery
//     is open, the recovery runs into the opening in each loop with the boss open on both sides of the tick
//     and no `bossOpen` on it.
//  2. EVERY BREAKER'S FIGHT OF THE DATA IN ITS STRONGER FORM, the rider held at the ring's wall so that a run
//     ends in it, two loops: the same three clauses; and over the fights a Wall Stun ran into the opening.
// The third phase (a signature's earned opening at the loop's last place) is held where its fixture is:
// tests/sim/boss/breaker-la8.test.ts, "marks already striking finish".
//
// No number of the game is typed: the fights are found in the data, the ranges are read from the kit's cards.
import { describe, expect, it, vi } from 'vitest';
import { kitCardNumber, kitNumber, levels } from '../../../src/data/index';
import { giantOf, kitOf } from '../../../src/sim/boss/kit';
import type { GiantOf } from '../../../src/sim/boss/kit';
import type { LevelId } from '../../../src/sim/contract/index';
import { NEAR, at, bossBody, bossFixture, enter, events, own, rideTo, tick } from './helpers';
import type { BossFixture } from './helpers';

/** This file's limit for a test of the fixture, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT). No number of the game. */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

/** The loops a fight is played for: the first, whose tells are longer, and the one after it. */
const LOOPS = 2;

/** The added attack of a giant, by the frame's code name (ENEMIES-bosses.md l.610 to l.613, the table's third column). */
const ADDED: Record<GiantOf, 'warcry' | 'pounce' | 'wallbreaker' | 'bulwark'> = { Swarmer: 'warcry', 'Pack Flanker': 'pounce', Charger: 'wallbreaker', Heavy: 'bulwark' };

interface Where { level: LevelId; fight: number; land: number; card: string }
interface Giant extends Where { of: GiantOf }

/** Every giant's fight of the data, in the data's order. */
const GIANT_FIGHTS: Giant[] = levels.flatMap((land) => land.levels.flatMap((lv) => lv.fights.flatMap((x, fight) => {
  if (x.giantOf === undefined) return [];
  const of = giantOf(x);
  if (of === null) throw new Error(`the data names a giant made of "${x.giantOf.join(', ')}", which is not built`);
  return [{ level: `LA${land.number}.${lv.level}` as LevelId, fight, land: land.number, card: x.cardName ?? x.who, of }];
})));

/** Every fight of a Breaker in its stronger form, in the data's order. */
const STRONG_BREAKERS: Where[] = levels.flatMap((land) => land.levels.flatMap((lv) => lv.fights.flatMap((x, fight) =>
  (x.role === 'Breaker' && x.strongerForm ? [{ level: `LA${land.number}.${lv.level}` as LevelId, fight, land: land.number, card: x.cardName ?? x.who }] : []))));

/** A distance inside the added move's When, middle to middle (cards G2, G3, G4; G1 "any range": half the ring's radius). */
function inRange(of: GiantOf, f: BossFixture): number {
  if (of === 'Pack Flanker') return (kitCardNumber('G2', 'When', 'from_L') + kitCardNumber('G2', 'When', 'to_L')) / 2;
  if (of === 'Charger') return kitNumber('G3', 'When', 'from_L') + NEAR;
  if (of === 'Heavy') return kitCardNumber('G4', 'When', 'within_L') / 2;
  return f.state.boss!.ring!.r / 2;
}

/** The way from the boss to the ring's middle; along x where it stands on it. */
function inward(f: BossFixture): number {
  const ring = f.state.boss!.ring!;
  const b = bossBody(f).pos;
  return Math.hypot(ring.x - b.x, ring.y - b.y) > NEAR ? Math.atan2(ring.y - b.y, ring.x - b.x) : 0;
}

/** What a tick of the fight left: the loop's phase and attack, and whether the boss stood open. */
interface Left { tick: number; phase: string; attack: string; open: boolean }

/** The fight played for its loops, the rider put by `put` before every tick. */
function play(f: BossFixture, put: (f: BossFixture) => void): Left[] {
  const out: Left[] = [];
  const limit = f.ctx.ticks(f.data.number('level_length_s'));
  for (let i = 0; i < limit && own(f).loop < LOOPS; i++) {
    put(f);
    tick(f);
    out.push({ tick: f.state.clock.tick, phase: own(f).phase, attack: own(f).attack, open: f.state.boss!.open });
  }
  expect(own(f).loop).toBe(LOOPS);
  return out;
}

/** The three clauses of a stretch of open, over everything the fixture heard. Gives the `bossOpen` sent, by tick. */
function oneAStretch(f: BossFixture, fight: number, left: Left[]): Map<number, boolean> {
  const sent = events(f, 'bossOpen').flatMap((e) => (e.type === 'bossOpen' && e.fight === fight ? [{ tick: e.tick, open: e.open }] : []));
  expect(sent.length).toBeGreaterThan(0);
  const by = new Map<number, boolean>();
  let was = false;
  for (const e of sent) {
    // No tick carries two.
    expect(by.has(e.tick), `tick ${e.tick} carries two bossOpen (all sent: ${sent.map((s) => `${s.open} ${s.tick}`).join(', ')})`).toBe(false);
    // They alternate, the first true.
    expect(e.open, `bossOpen ${e.open} at tick ${e.tick} follows one that said the same`).toBe(!was);
    was = e.open;
    by.set(e.tick, e.open);
  }
  // After every tick the last one sent says what the fight's `open` is.
  let said = false;
  let n = 0;
  for (const l of left) {
    while (n < sent.length && sent[n]!.tick <= l.tick) said = sent[n++]!.open;
    expect(l.open, `after tick ${l.tick} (${l.phase} ${l.attack}) the fight's open is ${l.open} and the last bossOpen said ${said}`).toBe(said);
  }
  return by;
}

/** The ticks on which a phase handed on to the loop's opening, the boss open before and after. */
function runsIn(left: Left[], phase: string): Left[] {
  return left.filter((l, i) => i > 0 && l.phase === 'opening' && left[i - 1]!.phase === phase && left[i - 1]!.open && l.open);
}

describe('one stretch of open, one bossOpen true and one false: every giant of the data (cards G1 to G4; index.ts, nextPhase)', () => {
  it('the data holds giants, land 1\'s with them', () => {
    expect(GIANT_FIGHTS.length).toBeGreaterThan(0);
    expect(GIANT_FIGHTS.some((x) => x.land === 1)).toBe(true);
    expect(GIANT_FIGHTS.some((x) => kitOf(bossFixture({ level: x.level }).data, x.land).giant[ADDED[x.of]].openRecovery)).toBe(true);
  });

  it.each(GIANT_FIGHTS)('$level, fight $fight, the $card (of the $of): two loops with the rider in the range of its added move', (where) => {
    const f = bossFixture({ level: where.level });
    enter(f, where.fight);
    expect(own(f).giant).toBe(where.of);
    const added = ADDED[where.of];
    const left = play(f, (x) => rideTo(x, at(bossBody(x).pos, inward(x), inRange(where.of, x))));
    const by = oneAStretch(f, where.fight, left);
    if (!kitOf(f.data, where.land).giant[added].openRecovery) return;
    // The added card's open recovery runs into the loop's opening, once a loop: one stretch, nothing sent on that tick.
    const joins = runsIn(left, 'recovery');
    expect(joins.map((l) => l.attack)).toEqual(Array.from({ length: LOOPS }, () => added));
    for (const l of joins) expect(by.has(l.tick), `bossOpen was sent at tick ${l.tick}, where the open recovery of ${added} runs into the opening`).toBe(false);
  });
});

describe('one stretch of open, one bossOpen true and one false: a Wall Stun that runs into the opening (card B4, the stronger Breaker)', () => {
  /** The fights in which a Wall Stun ran into the opening. */
  let ran = 0;

  it.each(STRONG_BREAKERS)('$level, fight $fight, the $card in its stronger form: two loops with the rider at the ring\'s wall', (where) => {
    const f = bossFixture({ level: where.level });
    enter(f, where.fight);
    expect(own(f).kind).toBe('breaker');
    // The rider at the wall, on the far side of the ring's middle from the boss: a run at him ends in the wall.
    const left = play(f, (x) => {
      const ring = x.state.boss!.ring!;
      rideTo(x, at({ x: ring.x, y: ring.y }, inward(x), ring.r - x.data.number('rider_body_radius_L')));
    });
    const by = oneAStretch(f, where.fight, left);
    const joins = runsIn(left, 'wallStun');
    for (const l of joins) expect(by.has(l.tick), `bossOpen was sent at tick ${l.tick}, where the Wall Stun runs into the opening`).toBe(false);
    if (joins.length > 0) ran += 1;
  });

  it('in a fight of them at least a Wall Stun ran into the opening', () => {
    expect(STRONG_BREAKERS.length).toBeGreaterThan(0);
    expect(ran).toBeGreaterThan(0);
  });
});
