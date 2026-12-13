// O158, CLAUSE 4, THE BOSS ROLES: A RIDE TAKEN UP FROM THE STORE (game-plan/GAME-PLAN-exact-rules.md l.125, H4;
// work/INTEGRATION.md, "O158, the row for the mapper"; src/sim/contract/modules.ts, Resumable).
//
// The plan, H4: "If a boss or lord fight was in progress ... On resuming live play, replay its full warning
// and start the same boss at full health and the opening phase, not its recorded tell or old helper
// positions. Do not run field clearing or pay warning loot a second time. Preserve the saved Runner
// live-time budget: a running countdown continues at live play, and an already escaping Runner goes to its
// exit after the warning without a new attack. Preserve depleted revive charges and prevent any repeated
// phase from paying a one-time grant again."
// The row, clause 4: "THE BOSS ROLES and 5. THE LORDS: their helpers, marks and calling cards go with the
// fight; none of an old helper's places is kept."
//
// THE DOOR, as the frame's builder and the roles' builder settled it (Dec 12, 2026, 6:53 to 7:32 PM MT): the
// frame's `resumed` asks the role of the fight
//     role.resumed?.(state, ctx, fight, body)        body: the boss's own where it stands, null in the warning
// in the warning and in the fight, BEFORE anything fades. What the role gives back the frame lays under the
// key `kept` of a bag made whole new, so nothing of the role's old bag is left but that; with nothing given
// back there is no key. Then, in a fight under way, the frame clears what the boss made (its parts, its
// helpers, every hazard of the boss, the entry marks), fades the body with no kill and lays the warning
// anew; the role's `begin` runs again when the new body stands. The frame's clearing lowers NO solid of a
// role: "each role's hook lowers its own".
//
// WHAT IS HELD HERE, the roles' side alone (the frame's side is played by this file's `anew`, in the frame's
// own words above; the frame's tests hold the frame):
//   1. every role of the kit has the door;
//   2. a solid a role raised is lowered by the hook, with a body and with none; a solid of another owner
//      stands (the Hart's bramble wall and the Sun-Archer's mirrors ridden as their cards raise them, and a
//      solid of the boss's raised through the field's own door for each of the five roles);
//   3. THE RUNNER'S BUDGET: the escape clock goes on from the tick it stood at, and it is not counted while
//      the new body walks in; the spills its lost health had paid are not paid a second time by the same
//      health lost again, and the gold of the fight's coins still counts against the cap;
//   4. AN ESCAPING RUNNER rides for its gate when the new fight's loop begins, with no attack and no mark;
//   5. THE WARNING: what a take-up kept and no `begin` has read yet is given back as it stands, and `begin`
//      takes the key out as it reads it; a role with nothing kept gives nothing back;
//   6. the same save taken up twice gives the same answer and the same state (the door's rule), and what
//      is kept is plain data.
// No number of the game is typed here: each is read by its name from the data, from the kit or from the bag.
import { describe, expect, it, vi } from 'vitest';
import type { Barrier, BossFight, Ctx, Enemy, Json, JsonObject, State } from '../../../src/sim/contract/index';
import { bombardier } from '../../../src/sim/boss/bombardier';
import { marksman } from '../../../src/sim/boss/marksman';
import { mirrorOwn, sunMirrorFlank } from '../../../src/sim/boss/marksman-la4';
import type { Frame, Role, RoleName } from '../../../src/sim/boss/role';
import { runner, runnerOwn } from '../../../src/sim/boss/runner';
import type { RunnerKit } from '../../../src/sim/boss/runner';
import { brambleCutoff, cutoffOwn } from '../../../src/sim/boss/runner-la2';
import { skylord } from '../../../src/sim/boss/skylord';
import { warlord } from '../../../src/sim/boss/warlord';
import { at, rideTo, roleFixture, tick, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';

/**
 * The time limit of every test of this file, in the machine's milliseconds: a named number of its own (the
 * lead's rule 1 of Dec 4, 2026, 1:22 AM MT: no test stands on vitest's own 5,000). These tests ride the
 * role's fixture, not the real loop, and read no carried file. No number of the game.
 */
const ROLE_FIXTURE_MS = 60_000;
vi.setConfig({ testTimeout: ROLE_FIXTURE_MS });

/** The door as the frame calls it. Read off the role by its word, so that this file is typed with and without it. */
type Door = (state: State, ctx: Ctx, fight: BossFight, body: Enemy | null) => JsonObject | void;
/** The key the frame lays the role's answer under (the boss builder's mail of Dec 12, 2026, 7:24 PM MT). */
const KEPT = 'kept';

const NONE = 0;
const ONE = 1;
const HALF = 1 / 2;
const QUARTER_TURN = Math.PI / 2;
/** A count of ticks of the test's own after the loop has begun: enough to see the clock move. */
const A_FEW = 3;

type F = RoleFixture;
type RunnerF = RoleFixture<RunnerKit>;

const KIT: readonly { name: RoleName; make: (frame: Frame) => Role }[] = [
  { name: 'Skylord', make: (frame) => skylord(frame) },
  { name: 'Warlord', make: (frame) => warlord(frame) },
  { name: 'Runner', make: (frame) => runner(frame) },
  { name: 'Marksman', make: (frame) => marksman(frame) },
  { name: 'Bombardier', make: (frame) => bombardier(frame) },
];

const doorOf = (f: F): Door | undefined => (f.role as unknown as { resumed?: Door }).resumed;

/** The frame asks the role, with the body where it stands or with none. */
function asked(f: F, body: Enemy | null = f.body): JsonObject | undefined {
  const door = doorOf(f);
  expect(door, `the ${f.role.role} has the door resumed`).toBeTypeOf('function');
  return door!.call(f.role, f.state, f.ctx, f.fight, body) ?? undefined;
}

const barriers = (f: F): Barrier[] => f.state.field.barriers ?? [];
const ofBoss = (f: F): Barrier[] => barriers(f).filter((b) => b.owner === 'boss');
const plain = (value: unknown): unknown => JSON.parse(JSON.stringify(value));

/**
 * The frame's side of a take-up from a fight under way, after the role was asked (the frame's words at the
 * head of this file): what the boss made is spent, the bag is whole new with the role's answer under `kept`
 * and nothing else of the role's, the body stands anew just inside the wall at full health, and the role's
 * `begin` runs again.
 */
function anew(f: F, kept: JsonObject | undefined): void {
  for (const h of f.state.hazards) if (h.owner === 'boss') h.phase = 'spent';
  f.fight.own = kept === undefined ? {} : { [KEPT]: kept };
  f.fight.open = false;
  f.fight.openUntil = NONE;
  delete f.fight.escapeLeft;
  const ring = f.fight.ring!;
  f.body.pos = { x: ring.x + (ring.r - f.body.radius), y: ring.y };
  f.body.prev = { ...f.body.pos };
  f.body.vel = { x: NONE, y: NONE };
  f.body.hp = f.body.maxHp;
  f.body.targetable = true;
  f.role.begin(f.state, f.ctx, f.fight, f.body);
}

/** A solid of the test's own, raised through the field's own door as a role raises one: round, the body's width, with no end of its own. */
function raised(f: F, owner: Barrier['owner'], where: number): number {
  const ring = f.fight.ring!;
  const spot = at(ring, where, ring.r * HALF);
  return f.ctx.modules.field.raise!(f.state, f.ctx, {
    shape: { kind: 'circle', x: spot.x, y: spot.y, r: f.body.radius }, until: Number.MAX_SAFE_INTEGER, owner, ownerId: f.body.id, passUntilClear: true,
  });
}

// ---------------------------------------------------------------------------------------------------
// The Runner

const bag = (f: RunnerF) => runnerOwn(f.fight);
const aRunner = (strong = false): RunnerF => roleFixture(runner, 'Runner', strong);
/** The parts of its health the plan's share makes (as runner.ts reads the share; ENEMIES-bosses.md l.545). */
const partsOf = (f: RunnerF): number => Math.round(ONE / f.data.number('runner.spill_every_share'));

/** A hit that leaves the Runner so many whole parts of its health short. */
function lose(f: RunnerF, parts: number): void {
  f.body.hp = f.body.maxHp - (f.body.maxHp * parts) / partsOf(f);
  f.role.hit!(f.state, f.ctx, f.fight, f.body, NONE);
}

/** A Runner whose escape clock has run a while and whose lost health has paid two spills. */
function ridden(strong = false): RunnerF {
  const f = aRunner(strong);
  until(f, () => bag(f).phase !== 'start', 'the loop begun');
  for (let k = NONE; k < A_FEW; k++) tick(f);
  lose(f, ONE + ONE);
  expect(bag(f).lived, 'its clock has run').toBeGreaterThan(NONE);
  expect(bag(f).spills, 'two parts of its health paid').toBe(ONE + ONE);
  expect(bag(f).spilt, 'gold was spilled').toBeGreaterThan(NONE);
  expect(f.calls.placed.length, 'coins lie on the ground').toBeGreaterThan(NONE);
  return f;
}

/** A Runner whose escape time ran out: it is leaving, or already rides for its gate. */
function escaping(): RunnerF {
  const f = aRunner();
  until(f, () => bag(f).leaving, 'the escape time run out');
  expect(bag(f).escaped).toBe(false);
  return f;
}

/** The Hart's flight run to the tick its bramble wall is live: every disc a barrier of the field (tests/sim/boss/runner-wall.test.ts). */
function walled(): RunnerF {
  const land = brambleCutoff().land;
  const f: RunnerF = roleFixture((frame) => runner(frame, [brambleCutoff()]), 'Runner', false, land);
  f.answer = () => true;
  const far = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);
  until(f, () => {
    // The rider rides behind the Hart within its spill's range, off its line toward the ring's middle.
    const head = bag(f).head;
    const behind = at(f.body.pos, head, -f.kit.caltrop.withinL * HALF);
    const off = f.kit.caltrop.radiusL * (ONE + ONE) + f.data.number('rider_body_radius_L');
    const sides = [QUARTER_TURN, -QUARTER_TURN].map((turn) => at(behind, head + turn, off));
    rideTo(f, far(sides[NONE]!, f.fight.ring!) <= far(sides[ONE]!, f.fight.ring!) ? sides[NONE]! : sides[ONE]!);
    return bag(f).solids.length > NONE;
  }, 'a link');
  const from = cutoffOwn(f.fight).from;
  until(f, () => f.state.clock.tick >= from, 'the wall live');
  expect(ofBoss(f).length, 'the wall stands as barriers of the boss').toBe(bag(f).solids.length);
  expect(ofBoss(f).length).toBeGreaterThan(NONE);
  return f;
}

describe('O158 clause 4: every role of the kit has the door of a take-up from the store', () => {
  for (const c of KIT) {
    it(`the ${c.name} has resumed, and with nothing of its own to keep it gives nothing back`, () => {
      const f = roleFixture(c.make, c.name);
      expect(doorOf(f)).toBeTypeOf('function');
      if (c.name !== 'Runner') expect(asked(f)).toBeUndefined();
    });
  }
});

describe('O158 clause 4: a solid a role raised goes with the fight, lowered by the role\'s hook', () => {
  for (const c of KIT) {
    it(`the ${c.name}: a solid of the boss is lowered, with the body and with none; a solid of another owner stands`, () => {
      for (const body of [true, false]) {
        const f = roleFixture(c.make, c.name);
        const mine = [raised(f, 'boss', NONE), raised(f, 'boss', QUARTER_TURN)];
        const other = raised(f, 'enemies', -QUARTER_TURN);
        expect(ofBoss(f).map((b) => b.id)).toEqual(expect.arrayContaining(mine));
        asked(f, body ? f.body : null);
        expect(ofBoss(f), 'no solid of the boss is left').toEqual([]);
        expect(barriers(f).map((b) => b.id), 'the other owner\'s stands').toEqual([other]);
      }
    });
  }

  it('the Hart\'s bramble wall, live, is lowered (LA2-blackwood-weald.md l.168)', () => {
    const f = walled();
    asked(f);
    expect(ofBoss(f)).toEqual([]);
  });

  it('the Sun-Archer\'s two mirrors, which have no end of their own, are lowered (LA4-scorched-wastes.md l.70)', () => {
    const sign = sunMirrorFlank();
    const f = roleFixture((frame) => marksman(frame, [sign]), 'Marksman', false, sign.land);
    expect(mirrorOwn(f.fight).mirrors.length).toBeGreaterThan(NONE);
    expect(ofBoss(f)).toHaveLength(mirrorOwn(f.fight).mirrors.length);
    asked(f);
    expect(ofBoss(f)).toEqual([]);
    // And the fight made anew raises them again: its own, new ones.
    anew(f, undefined);
    expect(ofBoss(f)).toHaveLength(mirrorOwn(f.fight).mirrors.length);
  });
});

describe('O158 clause 4, H4: "Preserve the saved Runner live-time budget: a running countdown continues at live play"', () => {
  for (const strong of [false, true]) {
    const form = strong ? 'the stronger form' : 'the plain form';

    it(`${form}: the escape clock stands at its saved count in the fight made anew, waits through the walk in, and runs on with the loop`, () => {
      const f = ridden(strong);
      const lived = bag(f).lived;
      const kept = asked(f);
      expect(kept, 'the Runner keeps its budget').toBeDefined();
      anew(f, kept);
      expect(bag(f).phase).toBe('start');
      expect(bag(f).lived, 'the saved count').toBe(lived);
      expect(bag(f).leaving).toBe(false);
      until(f, () => bag(f).phase !== 'start', 'the loop begun anew');
      const began = bag(f).lived;
      for (let k = NONE; k < A_FEW; k++) tick(f);
      expect(began, 'not counted while the new body walks in').toBe(lived);
      expect(bag(f).lived, 'it runs on').toBe(began + A_FEW);
      expect(f.fight.escapeLeft, 'the bar says what is left of the same budget').toBe(f.ctx.ticks(f.kit.escapeS) - bag(f).lived);
    });

    it(`${form}: "prevent any repeated phase from paying a one-time grant again": the parts of its health that paid a spill pay none when lost again, the next part pays, and the fight's gold still counts against the cap`, () => {
      const f = ridden(strong);
      const { spills, spilt } = bag(f);
      const kept = asked(f);
      anew(f, kept);
      expect(bag(f).spills, 'the spills paid').toBe(spills);
      expect(bag(f).spilt, 'the gold spilled').toBe(spilt);
      const laid = f.calls.placed.length;
      lose(f, spills);
      expect(f.calls.placed.length, 'the same parts lost again lay nothing').toBe(laid);
      expect(bag(f).spills).toBe(spills);
      lose(f, spills + ONE);
      expect(bag(f).spills, 'the next part is counted').toBe(spills + ONE);
      expect(f.calls.placed.length, 'and pays').toBeGreaterThan(laid);
      expect(bag(f).spilt).toBeGreaterThan(spilt);
    });
  }

  it('the control: a fight made anew with nothing kept begins its clock and its spills from nothing', () => {
    const f = ridden();
    asked(f);
    anew(f, undefined);
    expect(bag(f)).toMatchObject({ lived: NONE, leaving: false, spills: NONE, spilt: NONE });
  });
});

describe('O158 clause 4, H4: "an already escaping Runner goes to its exit after the warning without a new attack"', () => {
  it('its loop begins with the ride for the gate: no attack, no mark, and it is through', () => {
    const f = escaping();
    const kept = asked(f);
    anew(f, kept);
    expect(bag(f).leaving, 'it is still leaving').toBe(true);
    expect(bag(f).gate, 'both gates barred from the lock, as in any fight').toBeNull();
    until(f, () => {
      expect(bag(f).attack, 'no attack').toBe('');
      expect(['start', 'gate', 'gone'], `no phase of an attack (${bag(f).phase})`).toContain(bag(f).phase);
      expect(f.state.hazards.filter((h) => h.owner === 'boss' && h.phase !== 'spent'), 'no mark').toEqual([]);
      return bag(f).escaped;
    }, 'through the gate');
    expect(bag(f).phase).toBe('gone');
  });

  it('the control: the same Runner with nothing kept is not leaving', () => {
    const f = escaping();
    asked(f);
    anew(f, undefined);
    expect(bag(f).leaving).toBe(false);
  });
});

describe('O158 clause 4: the warning, where no bag of the role is laid yet', () => {
  it('what a take-up kept and no begin has read is given back as it stands, with no body, and nothing else is touched', () => {
    const f = ridden();
    const kept = asked(f)!;
    // The frame's warning anew: a new bag with the answer under `kept`, the role's `begin` not yet called.
    f.fight.own = { [KEPT]: structuredClone(kept) };
    const before = plain(f.state);
    expect(asked(f, null), 'the same answer a second time').toEqual(kept);
    expect(plain(f.state), 'the state is as it was').toEqual(before);
  });

  it('a role with nothing kept gives nothing back in the warning', () => {
    for (const c of KIT) {
      const f = roleFixture(c.make, c.name);
      f.fight.own = {};
      expect(asked(f, null), c.name).toBeUndefined();
    }
  });

  it('begin takes the key out as it reads it: after it no `kept` stands in the bag', () => {
    const f = ridden();
    const kept = asked(f);
    anew(f, kept);
    expect(Object.hasOwn(f.fight.own, KEPT)).toBe(false);
  });
});

describe('O158, the door\'s rule: "the same save taken up twice gives the same state"', () => {
  it('two copies of one state, asked alike, give one answer and stand alike; what is kept is plain data', () => {
    const f = walled();
    lose(f, ONE);
    const answers: (Json | undefined)[] = [];
    const states: unknown[] = [];
    for (let k = NONE; k < ONE + ONE; k++) {
      const state = structuredClone(f.state);
      const body = state.enemies.find((e) => e.id === f.body.id)!;
      answers.push(doorOf(f)!.call(f.role, state, f.ctx, state.boss!, body) ?? undefined);
      states.push(plain(state));
    }
    expect(answers[NONE]).toBeDefined();
    expect(answers[ONE]).toEqual(answers[NONE]);
    expect(states[ONE]).toEqual(states[NONE]);
    expect(plain(answers[NONE]), 'no word that a save would lose').toEqual(answers[NONE]);
  });
});
