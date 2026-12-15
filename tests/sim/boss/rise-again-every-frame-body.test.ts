// A RISE AGAIN, FOR EVERY BODY OF THE FRAME: lingering ground stays, every other mark of the boss is spent.
// The keeper's row O3182 (his word of Dec 13, 2026, 12:31 AM MT: floor reader 3 "read it built and green for
// the crack of Land 6 alone (breaker-la6.test.ts) and found NO TEST for another body's lingering ground at a
// rise again: the test for the other Breakers' and Giants' hazards, red or a guard as it falls").
//
// THE PLAN:
//   game-plan/ENEMIES-bosses.md l.196: "The knight rises where he fell ... At that moment every enemy attack
//     in flight (bolts, kegs, dives, charges, travelling bands) is removed, and every mark is cleared.
//     Lingering pools, clouds and caltrop patches stay but cannot hurt during the safety window."
//   game-plan/ENEMIES-bosses.md l.158: "Lingering ground (caltrops, pools, clouds): touching any number of
//     patches of the same attack is one Graze at most once a second, on one shared clock."
//   The lead's ruling of Dec 11, 2026, 2:14 PM MT (row O3173): "A floor that burns on the clock of lingering
//     ground is lingering ground; the plan keeps it and takes only its hurt, for the safety window; attacks
//     in flight and marks alone are cleared."
//   game-plan/boss-cards/LA4-scorched-wastes.md l.42, Venom Spray: "All eight Bolt lines fire together for
//     0.25 s (Hit each; shared hit grace prevents double hits)."
//
// WHAT IS HELD:
//   (A) THE GUARD, every Breaker and every Giant of every land, plain and stronger, each in its own ring past
//       its entry, with FOUR MARKS OF THE TEST'S OWN in the boss's name: ground on the clock of lingering
//       ground, a mark in its tell, an attack in flight that lands once, and a strike that stays with no
//       clock. At the frame's rest (what the rider calls at a Rise again) the ground alone stays, live, with
//       the end and the clock it had; the other three are spent. So a body's own word at a rise (its `rose`)
//       takes no lingering ground of the boss and keeps no other mark.
//   (B) THE ONE STRIKE OF THE FRAME'S OWN THAT LANDS AGAIN BY A CLOCK AND IS NO GROUND: the eight Bolt lines
//       of the Venom Spray (Land 4's Breaker). In their fire they are an attack in flight ("bolts", l.196;
//       "fire together for 0.25 s", the card): at a Rise again each is spent, and the Scorpion keeps none.
//       In their fill they are marks, spent as well (held before this file by breaker-la4.test.ts).
//       MEASURED when this file was written (Dec 13, 2026, on 5e90c11924b64a57aaa214db73bde37b8693e602, the
//       bosses' ONE head, not main; RED BY INTENT, nothing built before it): (A) green for all forty bodies;
//       (B) RED, plain and stronger: all eight lines are live after the rise. Measured further by a line of
//       the test's own, laid for one ride and taken out: twenty seconds of the fixture's ticks past their
//       end the eight are live still, for the Scorpion forgets them at the rise and the frame keeps what
//       lands again by a clock (index.ts, `lingers`). The lines at the Scorpion's death: green.
//
// PICKS of this file, each the reading easiest to undo:
//   PICK 1 (which bodies): the first fight of each card of a Breaker or a Giant in each land's levels, plain
//       and stronger apart; the frame's kinds, read by the kit's own `kindOf`. To undo: the list BODIES.
//   PICK 2 (the made ground): a circle on the ring's middle, the class Graze, live from the tick, its end
//       two turns of the clock of lingering ground on, landing again by that clock
//       (`lingering_ground_every_s`): what l.158 says of lingering ground and nothing of a card. To undo: `made`.
//   PICK 3 (B, the lines are no lingering ground): the card gives them a time of fire, not a patch that
//       lies; l.196 names bolts among the attacks in flight. To undo: the test (B) and its cure.
//
// NOT HELD: the roles' bodies (the roles builder's); the lords; that ground left lying cannot hurt in the
// safety window (the rider's; held for the crack by breaker-la6.test.ts).
//
// Every number is asked of the data by its name or read off the kit. This file plays the boss's fixture, not
// the real loop.
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { sprayOwn, venomSpray } from '../../../src/sim/boss/breaker-la4';
import { boss } from '../../../src/sim/boss/index';
import { kindOf } from '../../../src/sim/boss/kit';
import { addHazard } from '../../../src/sim/contract/index';
import type { Hazard, LevelId, Vec } from '../../../src/sim/contract/index';
import { at, bossBody, bossFixture, enter, hit, own, planNumber, rideTo, tick, until, untilPhase } from './helpers';
import type { BossFixture } from './helpers';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own). The tests play the boss's fixture. No number of the game.
 */
const FIXTURE_TEST_MS = 240_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

/** The name the test's own marks carry: no attack of the game. */
const MADE = 'the test\'s own mark';

/** PICK 1: a body of the frame, by its card, with its first fight. */
interface Body {
  land: number;
  code: string;
  level: LevelId;
  fight: number;
  card: string;
  kind: string;
  strong: boolean;
  name: string;
}
const BODIES: Body[] = [];
for (const land of levels) {
  for (const lv of land.levels) {
    lv.fights.forEach((row, fight) => {
      const r = row as { cardName?: string; strongerForm?: boolean; giantOf?: string[]; role?: string };
      const kind = kindOf(r);
      if (kind === null) return;
      const card = String(r.cardName);
      const strong = r.strongerForm === true;
      if (BODIES.some((b) => b.land === land.number && b.card === card && b.strong === strong)) return;
      const level: LevelId = `LA${land.number}.${lv.level}`;
      BODIES.push({ land: land.number, code: String(land.code), level, fight, card, kind, strong, name: `${card} (${String(land.code)})${strong ? ', stronger form' : ''}, a ${kind}` });
    });
  }
}

/** The body in its ring, its entry over. */
function entered(b: Body): BossFixture {
  const f = bossFixture({ level: b.level });
  enter(f, b.fight);
  expect(own(f).kind).toBe(b.kind);
  until(f, () => own(f).phase !== 'entry', 'the entry is over');
  return f;
}

/** PICK 2: the test's own four marks, laid in the boss's name on the ring's middle. */
function made(f: BossFixture): { ground: Hazard; told: Hazard; once: Hazard; stays: Hazard } {
  const ring = f.state.boss!.ring!;
  const now = f.state.clock.tick;
  const every = f.ctx.ticks(f.data.number('lingering_ground_every_s'));
  const like = (): Omit<Hazard, 'id'> => ({
    ownerId: bossBody(f).id, owner: 'boss', attack: MADE, class: 'Graze', phase: 'live',
    shape: { kind: 'circle', x: ring.x, y: ring.y, r: bossBody(f).radius },
    liveAt: now, endAt: now + every + every, once: false, own: {},
  });
  const ground = addHazard(f.state, { ...like(), again: { every } });
  const told = addHazard(f.state, { ...like(), phase: 'tell', liveAt: now + every });
  const once = addHazard(f.state, { ...like(), once: true });
  const stays = addHazard(f.state, like());
  return { ground, told, once, stays };
}

describe('a Rise again, every Breaker and Giant of every land (row O3182)', () => {
  it('there are bodies to ride: a Breaker in every land, plain and stronger, and Giants beside them', () => {
    expect(BODIES.length).toBeGreaterThan(0);
    for (const land of levels) {
      const here = BODIES.filter((b) => b.land === land.number);
      expect(here.filter((b) => b.kind === 'breaker' && !b.strong).length, `${String(land.code)}: its Breaker`).toBe(1);
      expect(here.filter((b) => b.kind === 'breaker' && b.strong).length, `${String(land.code)}: its stronger Breaker`).toBe(1);
      expect(here.filter((b) => b.kind === 'giant').length, `${String(land.code)}: its Giants`).toBeGreaterThan(0);
    }
  });

  it.each(BODIES)('(A) $name: ground on the clock of lingering ground stays as it lay; a mark in its tell, an attack in flight and a strike with no clock are spent', (b) => {
    const f = entered(b);
    const m = made(f);
    const { endAt, again } = m.ground;
    expect(again).toBeDefined();
    expect(m.stays.again).toBeUndefined();
    expect([m.ground.phase, m.told.phase, m.once.phase, m.stays.phase]).toEqual(['live', 'tell', 'live', 'live']);
    boss.rest!(f.state, f.ctx, f.data.number('revive_boss_rest_s'));
    expect([m.told.phase, m.once.phase, m.stays.phase]).toEqual(['spent', 'spent', 'spent']);
    expect(m.ground.phase).toBe('live');
    expect(m.ground.endAt).toBe(endAt);
    expect(m.ground.again).toEqual(again);
    // And the body rests: the rise was taken, not turned away.
    expect(own(f).phase).toBe('rest');
  });
});

const SIGN = venomSpray();

/** The Breaker of the Venom Spray's land in its ring, plain or stronger. */
function scorpion(strong: boolean): BossFixture {
  const b = BODIES.find((x) => x.land === SIGN.land && x.kind === 'breaker' && x.strong === strong);
  if (!b) throw new Error(`land ${SIGN.land} has no ${strong ? 'stronger' : 'plain'} Breaker`);
  const f = bossFixture({ level: b.level });
  enter(f, b.fight);
  return f;
}

/** The lines on the field: the hazards the signature laid, spent or not. */
const lines = (f: BossFixture): Hazard[] => f.state.hazards.filter((h) => h.attack === SIGN.name);

/**
 * The Venom Spray filled and firing, as tests/sim/boss/breaker-la4.test.ts brings it about (`smashed`,
 * `sprayedAt`): the Smash locked with the Scorpion on the ring's middle and the knight on the stinger's tip,
 * ridden to its recovery with the knight stepped into a wedge for the tick the lines lock (the card's l.43),
 * and on to the first tick the lines fire.
 */
function firing(f: BossFixture): void {
  const ring = f.state.boss!.ring!;
  until(f, () => own(f).phase === 'rest' && own(f).attack === 'charge' && own(f).until - f.state.clock.tick <= 1, 'the last tick of the rest before the Smash');
  const b = bossBody(f);
  b.pos = { x: ring.x, y: ring.y };
  b.prev = { ...b.pos };
  const tip: Vec = { x: ring.x + f.data.number('enemy_boss_hurt_radius_L') + planNumber('breaker.smash.offset_L'), y: ring.y };
  rideTo(f, tip);
  tick(f);
  expect(own(f).attack).toBe('smash');
  untilPhase(f, 'strike', 'smash');
  until(f, () => own(f).until - f.state.clock.tick <= 1, 'the last tick of the Smash\'s strike');
  const body = bossBody(f);
  rideTo(f, at(tip, Math.atan2(body.pos.y - tip.y, body.pos.x - tip.x) + Math.PI / 2, f.data.number('scorpion.spray_clear_from_L')));
  tick(f);
  expect(lines(f).length).toBeGreaterThan(0);
  expect(lines(f).every((h) => h.phase === 'tell')).toBe(true);
  until(f, () => lines(f).some((h) => h.phase === 'live'), 'the lines fire');
}

describe('a Rise again while the Venom Spray fires (row O3182; game-plan/boss-cards/LA4-scorched-wastes.md l.42)', () => {
  it.each([false, true])('(B) stronger form %s: the lines in their fire land again by a clock and are no ground; at a Rise again each is spent and the Scorpion keeps none', (strong) => {
    const f = scorpion(strong);
    firing(f);
    const fired = lines(f);
    // Not idle: every line fires, stays, and lands again by a clock of its own; time of fire is left.
    expect(fired.length).toBeGreaterThan(0);
    for (const h of fired) {
      expect(h.phase).toBe('live');
      expect(h.once).toBe(false);
      expect(typeof h.again).toBe('object');
      expect(h.endAt).toBeGreaterThan(f.state.clock.tick + 1);
    }
    // The clock is the fire's own, not the clock of lingering ground.
    const ground = f.ctx.ticks(f.data.number('lingering_ground_every_s'));
    for (const h of fired) expect((h.again as { every: number }).every).not.toBe(ground);
    boss.rest!(f.state, f.ctx, f.data.number('revive_boss_rest_s'));
    expect(fired.map((h) => h.phase)).toEqual(fired.map(() => 'spent'));
    expect(sprayOwn(f.state.boss!).lines).toEqual([]);
    expect(sprayOwn(f.state.boss!).pinned).toBe(false);
  });

  // The control beside it, green as the file was written: the same lines in the same fire leave with the
  // Scorpion's death (ENEMIES-bosses.md l.161, "When a boss dies, everything it made is cleared at once").
  it.each([false, true])('stronger form %s: the lines in their fire are spent as the Scorpion dies', (strong) => {
    const f = scorpion(strong);
    firing(f);
    const fired = lines(f);
    expect(fired.length).toBeGreaterThan(0);
    expect(fired.map((h) => h.phase)).toEqual(fired.map(() => 'live'));
    expect(hit(f, bossBody(f).hp * 2).killed).toBe(true);
    expect(fired.map((h) => h.phase)).toEqual(fired.map(() => 'spent'));
  });
});
