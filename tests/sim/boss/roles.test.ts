// BOSSES P2: the frame of src/sim/boss/index.ts plays the roles of the bosses' second hand through the seam
// of role.ts (the Skylord, the Warlord, the Runner). What is tested here is the frame's side of the seam,
// through the real boss module: the lock, the body and the ring by the role, the role's begin at the lock
// and its move from the entry's end, a hit on a part and on the body, the death, the Rise again, and the two
// ends of a Runner (ENEMIES-bosses.md l.543, l.544; BALANCE.md l.406, l.407; LR32).
// What a role does in its ring is tested by its own files (skylord, warlord, runner and their signatures).
//
// No number of the game is typed here.
import { describe, expect, it } from 'vitest';
import { FRAME, TELLS_NEW_EVENTS, boss, bossOwn } from '../../../src/sim/boss/index';
import { bossHealth } from '../../../src/sim/boss/kit';
import { isPart, ownOf, ownShape } from '../../../src/sim/boss/role';
import type { LoopOwn, Role, RoleName } from '../../../src/sim/boss/role';
import { rolesOn } from '../../../src/sim/boss/roles';
import { runnerOwn } from '../../../src/sim/boss/runner';
import { warlordOwn } from '../../../src/sim/boss/warlord';
import { levels } from '../../../src/data/index';
import type { AnyShape, Enemy, EnemyHit, LevelId, Shape } from '../../../src/sim/contract/index';
import { NEAR, TEST_WEAPON, body as otherBody, bossFixture, catalogueId, enter, events, hit, showerWorth, tick, until, warn } from './helpers';
import type { BossFixture } from './helpers';
import { awayFrom, fightOf, inside, roleFixture, tick as roleTick } from './role-helpers';

/** The roles the frame plays today. */
const BUILT: RoleName[] = ['Skylord', 'Warlord', 'Runner', 'Marksman', 'Bombardier'];
const FORMS = [false, true];
/** The role as the frame holds it: read here for its key, its ring and its sizes only. */
const roleOf = (name: RoleName): Role => rolesOn(FRAME)[name]!;

/** The fight of a role in the real boss module, before its warning. */
function real(name: RoleName, strong = false): { f: BossFixture; fight: number; role: Role } {
  const where = fightOf(name, strong);
  return { f: bossFixture({ level: where.level }), fight: where.fight, role: roleOf(name) };
}

/** The role's own bag in a fight of the real module. */
const loop = (f: BossFixture, role: Role): LoopOwn => ownOf<LoopOwn>(f.state.boss!, role.key);

/** A weapon's hit on a body of the boss's, as the enemies module passes it on. */
function strike(f: BossFixture, on: Enemy, amount: number): { dealt: number; killed: boolean } {
  const h: EnemyHit = { enemyId: on.id, amount, weapon: TEST_WEAPON, crit: false };
  return boss.damage(f.state, f.ctx, on, h);
}

describe('the frame locks a role\'s fight by the role (role.ts, Role)', () => {
  for (const name of BUILT) for (const strong of FORMS) {
    it(`the ${name}${strong ? ', stronger form' : ''}: its ring, its body and its health are the role's and the level's; its bag is laid at the lock`, () => {
      const { f, fight, role } = real(name, strong);
      const row = f.data.level(f.state.meta.start.level).fights[fight]!;
      const land = f.state.meta.level.land;
      expect(row.row.role).toBe(name);
      warn(f, fight);
      // The ring of the warning is the role's already (the Runner's is its own, boss_arena_radius_runner_L).
      expect(f.state.boss!.ring!.r).toBe(role.ringR(f.data));
      expect(bossOwn(f.state.boss!).kind).toBe('role');
      expect(f.state.boss!.own[role.key]).toBeUndefined();
      const b = enter(f, fight);
      const size = role.bodySize(f.data, land);
      expect(b.form).toBe('boss');
      expect(b.owner).toBe('boss');
      expect(b.role).toBe(name);
      expect(b.body).toBe(catalogueId(land, row.card));
      expect(b.radius).toBe(size.bodyR);
      expect(b.hurtRadius).toBe(size.hurtR);
      expect(b.maxHp).toBe(bossHealth(f.data, f.state.meta.start.level, fight));
      expect(b.hp).toBe(b.maxHp);
      expect(f.state.boss!.ring!.locked).toBe(true);
      expect(f.state.boss!.ring!.r).toBe(role.ringR(f.data));
      // The role began on the tick of the lock: its bag stands, in its first phase.
      expect(loop(f, role).phase).toBe('start');
      expect(f.state.stats.bossStartTicks).toEqual([f.state.clock.tick]);
    });

    it(`the ${name}${strong ? ', stronger form' : ''}: the body stands for the entry's seconds, then the role moves it on every tick, and plays as it plays alone`, () => {
      const { f, fight, role } = real(name, strong);
      const b = enter(f, fight);
      const entry = f.ctx.ticks(role.kitOf(f.data, f.state.meta.level.land).entryS);
      expect(entry).toBeGreaterThan(0);
      const at = { ...b.pos };
      const lockedAt = f.state.clock.tick;
      // Through the entry the frame holds it: where it stood, and the role's bag untouched.
      const bagAtLock = JSON.stringify(f.state.boss!.own[role.key]);
      while (f.state.clock.tick < lockedAt + entry - 1) {
        tick(f);
        expect(bossOwn(f.state.boss!).phase).toBe('entry');
        expect(b.pos).toEqual(at);
        expect(JSON.stringify(f.state.boss!.own[role.key])).toBe(bagAtLock);
      }
      tick(f);
      expect(bossOwn(f.state.boss!).phase).toBe('role');

      // The same role alone on the test's own frame (role-helpers.ts), its body where the frame laid this
      // one: from the first tick the role moves, the two play the same phases for the same ticks.
      const alone = roleFixture((frame) => rolesOn(frame)[name]!, name, strong);
      expect(alone.body.pos.x - alone.fight.ring!.x).toBeCloseTo(at.x - f.state.boss!.ring!.x);
      expect(alone.body.pos.y - alone.fight.ring!.y).toBeCloseTo(at.y - f.state.boss!.ring!.y);
      roleTick(alone);
      const seen: string[] = [];
      const want: string[] = [];
      // So many ticks as the walk in, the first tell and what follows it take in every role: the Runner's
      // whole fight to its gate. A length of the test, no number of the game.
      const span = f.ctx.ticks(f.data.number('runner.escape_s')) + f.ctx.ticks(f.data.number('boss_warning_s'));
      for (let i = 0; i < span && f.state.boss !== null; i++) {
        const mine = loop(f, role);
        const its = ownOf<LoopOwn>(alone.fight, role.key);
        const a = `${mine.phase} ${mine.attack} ${mine.step} ${mine.loop}`;
        const w = `${its.phase} ${its.attack} ${its.step} ${its.loop}`;
        if (seen[seen.length - 1] !== a) seen.push(a);
        if (want[want.length - 1] !== w) want.push(w);
        expect(`${i}: ${a}`).toBe(`${i}: ${w}`);
        tick(f);
        roleTick(alone);
      }
      expect(seen).toEqual(want);
      // More than one phase was played.
      expect(new Set(seen).size).toBeGreaterThan([seen[0]].length);
    });
  }

  it('every role a level\'s row names is held by the frame, or is the Breaker\'s, which the frame plays itself', () => {
    const held = rolesOn(FRAME) as Record<string, Role | undefined>;
    const named = new Set<string>();
    for (const land of levels) for (const lv of land.levels) for (const row of lv.fights) {
      if (row.role !== undefined) named.add(row.role);
    }
    expect([...named].filter((name) => name !== 'Breaker' && held[name] === undefined)).toEqual([]);
    expect([...named].sort()).toEqual([...BUILT, 'Breaker'].sort());
  });
});

describe('a hit on a role\'s boss (role.ts, "A boss\'s part"; ENEMIES-bosses.md l.142)', () => {
  /** A fight of the plain Warlord in the first land that has one: the level's last fight, or one that is not. */
  function warlordFight(last: boolean): { level: LevelId; fight: number } {
    const land = fightOf('Warlord', false).land;
    for (const lv of levels.find((l) => l.number === land)!.levels) {
      const level: LevelId = `LA${land}.${lv.level}`;
      const at = lv.fights.findIndex((x, i) => x.role === 'Warlord' && !x.strongerForm && (i === lv.fights.length - 1) === last);
      if (at >= 0) return { level, fight: at };
    }
    throw new Error(`the data holds no Warlord fight that is ${last ? '' : 'not '}the last of its level`);
  }

  /** The Warlord with its standard planted and a target (land 1's signature, Strike the Standard). */
  function planted(last = true): { f: BossFixture; role: Role; b: Enemy; part: Enemy } {
    const where = warlordFight(last);
    const f = bossFixture({ level: where.level });
    const role = roleOf('Warlord');
    const b = enter(f, where.fight);
    expect(f.state.boss!.last).toBe(last);
    until(f, () => f.state.enemies.some((e) => isPart(f.state.boss!, e) && e.targetable && !e.gone), 'the standard is planted');
    const part = f.state.enemies.find((e) => isPart(f.state.boss!, e) && e.targetable)!;
    expect(part.id).toBe(warlordOwn(f.state.boss!).standard);
    return { f, role, b, part };
  }

  it('a part takes the hit on its own bar, never more than it has, with no opening bonus; it is never killed or removed, and its role is told on that tick', () => {
    const { f, b, part } = planted();
    const fight = f.state.boss!;
    const bossHp = b.hp;
    const some = part.hp / FORMS.length;
    // An open boss takes the bonus on its own body; its part takes the hit plain.
    fight.open = true;
    const before = events(f, 'enemyHit').length;
    expect(strike(f, part, some)).toEqual({ dealt: some, killed: false });
    expect(part.hp).toBe(part.maxHp - some);
    expect(b.hp).toBe(bossHp);
    const told = events(f, 'enemyHit').slice(before);
    expect(told).toHaveLength(1);
    expect(told[0]).toMatchObject({ type: 'enemyHit', id: part.id, amount: some, weapon: TEST_WEAPON });
    expect(warlordOwn(fight).toppled).toBe(false);
    // More than it has left: what it had is dealt, and it stands with an empty bar.
    const left = part.hp;
    expect(strike(f, part, part.maxHp + left)).toEqual({ dealt: left, killed: false });
    expect(part.hp).toBe(0);
    expect(part.gone).toBe(false);
    expect(f.calls.killed).toEqual([]);
    expect(f.calls.removed.some((r) => r.id === part.id)).toBe(false);
    expect(f.state.departed.some((d) => d.enemyId === part.id)).toBe(false);
    // The role read the hit on the tick it fell (role.hit): the standard has toppled, with no tick between.
    expect(warlordOwn(fight).toppled).toBe(true);
    // An empty bar takes nothing more.
    expect(strike(f, part, some)).toEqual({ dealt: 0, killed: false });
    expect(f.state.boss).toBe(fight);
    expect(b.hp).toBe(bossHp);
  });

  it('the body of an open boss takes the role kit\'s opening bonus, and no bonus when it is not open', () => {
    const { f, fight, role } = real('Skylord');
    const b = enter(f, fight);
    const bonus = role.kitOf(f.data, f.state.meta.level.land).openBonus;
    expect(bonus).toBeGreaterThan(0);
    const some = b.maxHp / f.ctx.ticks(1);
    f.state.boss!.open = false;
    expect(hit(f, some)).toEqual({ dealt: some, killed: false });
    f.state.boss!.open = true;
    const open = hit(f, some);
    expect(open.dealt).toBeCloseTo(some * (1 + bonus));
    expect(open.killed).toBe(false);
  });

  it('at the death of a middle boss its part goes with it, with no kill and no reward; the fight pays as a middle boss\'s', () => {
    const { f, b, part } = planted(false);
    const fight = f.state.boss!;
    expect(fight.last).toBe(false);
    const helper = otherBody(f, { x: fight.ring!.x, y: fight.ring!.y }, 'helper');
    const at = { ...b.pos };
    expect(hit(f, b.hp).killed).toBe(true);
    expect(part.gone).toBe(true);
    expect(f.calls.removed).toContainEqual({ id: part.id, how: 'faded' });
    expect(f.calls.removed).toContainEqual({ id: helper.id, how: 'faded' });
    expect(f.calls.killed).toEqual([{ id: b.id, weapon: TEST_WEAPON }]);
    expect(f.state.departed.find((d) => d.enemyId === part.id)).toMatchObject({ credit: false });
    expect(f.state.departed.find((d) => d.enemyId === b.id)).toMatchObject({ credit: true });
    expect(f.state.boss).toBeNull();
    // Row O2979: a middle boss's payment is laid as gems that fly, nothing is credited on the tick of the kill.
    expect(f.calls.xp).toEqual([]);
    expect(showerWorth(f)).toBeCloseTo(f.data.number('boss_payout_levels') * f.xpNeed);
    expect(f.calls.chests).toEqual([{ pos: at, source: 'boss' }]);
    expect(f.state.hazards.every((h) => h.owner !== 'boss' || h.phase === 'spent')).toBe(true);
    expect(events(f, 'bossKilled')).toHaveLength(1);
  });

  it('at the death of a level\'s last boss its part goes with it too, and the level is cleared', () => {
    const { f, b, part } = planted(true);
    expect(f.state.boss!.last).toBe(true);
    expect(hit(f, b.hp).killed).toBe(true);
    expect(part.gone).toBe(true);
    expect(f.calls.removed).toContainEqual({ id: part.id, how: 'faded' });
    expect(f.state.departed.find((d) => d.enemyId === part.id)).toMatchObject({ credit: false });
    expect(f.calls.xp).toEqual([{ amount: f.data.number('last_boss_payout_levels') * f.xpNeed, source: 'boss' }]);
    expect(f.calls.chests).toEqual([]);
    expect(f.state.clock.held).toBe('cleared');
  });

  it('at a Rise again the role keeps its own rest: the frame hands it the seconds, and the loop tells plain after', () => {
    const { f, fight, role } = real('Runner');
    enter(f, fight);
    until(f, () => loop(f, role).phase !== 'start' && bossOwn(f.state.boss!).phase === 'role', 'the Runner plays');
    expect(loop(f, role).rose).toBe(false);
    boss.rest!(f.state, f.ctx, f.data.number('revive_boss_rest_s'));
    expect(loop(f, role).rose).toBe(true);
    expect(bossOwn(f.state.boss!).rose).toBe(true);
    expect(f.state.hazards.every((h) => h.owner !== 'boss' || h.phase === 'spent')).toBe(true);
    expect(f.state.boss!.open).toBe(false);
  });
});

describe('the two ends of a Runner (ENEMIES-bosses.md l.543, l.544; BALANCE.md l.406, l.407; LR32)', () => {
  for (const strong of FORMS) {
    it(`${strong ? 'the stronger Runner' : 'the Runner'} that got away: the body leaves with no kill, its helpers fade, the ring leaves gems worth runner.escape_payout_levels on the ground, no chest and no pile, and the level goes on`, () => {
      const { f, fight, role } = real('Runner', strong);
      const b = enter(f, fight);
      const ring = { ...f.state.boss!.ring! };
      const startedAt = f.state.clock.tick;
      const helper = otherBody(f, { x: ring.x, y: ring.y }, 'helper');
      until(f, () => f.state.boss === null || runnerOwn(f.state.boss).escaped === true, 'the Runner stands in its gate');
      // The frame takes it out on the very tick its role says it got away.
      expect(f.state.boss).toBeNull();
      void role;
      expect(f.state.clock.tick - startedAt).toBeGreaterThanOrEqual(f.ctx.ticks(f.data.number('runner.escape_s')));
      expect(f.state.clock.held).toBe('none');
      expect(f.calls.resumes).toBe(1);
      expect(f.state.fightsDone).toEqual([fight]);
      // No kill: the body is taken off, with no credit, and no boss is told killed.
      expect(f.calls.killed).toEqual([]);
      expect(f.calls.removed).toContainEqual({ id: b.id, how: 'faded' });
      expect(f.calls.removed).toContainEqual({ id: helper.id, how: 'faded' });
      expect(f.state.departed.find((d) => d.enemyId === b.id)).toMatchObject({ credit: false, weapon: null });
      expect(f.state.departed.find((d) => d.enemyId === helper.id)).toMatchObject({ credit: false });
      expect(events(f, 'bossKilled')).toEqual([]);
      expect(f.state.stats.kills).toBe(0);
      // The fight ends by its own two events (the contract's B5 and V9): the boss left, where it stood; the ring is over.
      const row = f.data.level(f.state.meta.start.level).fights[fight]!;
      // Told when the frame's switch of the two new events is on; with it off neither is sent.
      expect(events(f, 'bossEscaped')).toEqual(TELLS_NEW_EVENTS ? [{ type: 'bossEscaped', fight, card: row.card, pos: { x: b.pos.x, y: b.pos.y }, tick: f.state.clock.tick }] : []);
      expect(events(f, 'ringFell')).toEqual(TELLS_NEW_EVENTS ? [{ type: 'ringFell', fight, tick: f.state.clock.tick }] : []);
      // What it pays: gems on the ground worth the setting's share of a level, where the ring stood; nothing
      // flies to the knight, no chest and no pile.
      expect(f.calls.xp).toEqual([]);
      expect(f.calls.chests).toEqual([]);
      const gems = f.calls.placed.filter((t) => t.kind === 'gem');
      expect(gems.reduce((sum, g) => sum + (g.kind === 'gem' ? g.xp : 0), 0)).toBeCloseTo(f.data.number('runner.escape_payout_levels') * f.xpNeed);
      // On the circle where the ring's wall stood or inside it (addendum 012, rule 10; escape-gems.test.ts holds the places).
      for (const g of gems) expect(Math.hypot(g.pos.x - ring.x, g.pos.y - ring.y)).toBeLessThan(ring.r + NEAR);
      expect(f.calls.placed.some((t) => t.kind === 'coin' && t.line === 'boss_gold_pile')).toBe(false);
      // Half a middle boss's payment, as the plan words it.
      expect(f.data.number('runner.escape_payout_levels') * FORMS.length).toBe(f.data.number('boss_payout_levels'));
      expect(f.state.hazards.every((h) => h.owner !== 'boss' || h.phase === 'spent')).toBe(true);
      expect(f.ctx.asks).toEqual(['bossWarning', 'runnerExit']);
      // The two lists of the stats stay in step: no tick of a death stands for it.
      expect(f.state.stats.bossKillTicks).toHaveLength(f.state.stats.bossStartTicks.length);
      expect(f.state.stats.bossKillTicks[0]).toBeLessThan(0);
      // The level goes on: the next tick is a tick of no fight.
      tick(f);
      expect(f.state.boss).toBeNull();
    });
  }

  it('a Runner is never the last fight of its level (l.536): the end that got away never ends a level', () => {
    for (const strong of FORMS) {
      const where = fightOf('Runner', strong);
      const f = bossFixture({ level: where.level });
      expect(f.data.level(where.level).fights[where.fight]!.last).toBe(false);
    }
  });

  it('the Runner that is caught drops its war chest where it fell, with the middle boss\'s payment and pile', () => {
    const { f, fight } = real('Runner');
    const b = enter(f, fight);
    const at = { ...b.pos };
    expect(hit(f, b.hp).killed).toBe(true);
    expect(f.calls.chests).toEqual([{ pos: at, source: 'war' }]);
    expect(f.calls.killed).toEqual([{ id: b.id, weapon: TEST_WEAPON }]);
    // Row O2979: a middle boss's payment is laid as gems that fly, nothing is credited on the tick of the kill.
    expect(f.calls.xp).toEqual([]);
    expect(showerWorth(f)).toBeCloseTo(f.data.number('boss_payout_levels') * f.xpNeed);
    const pile = f.calls.placed.filter((t) => t.kind === 'coin' && t.line === 'boss_gold_pile');
    expect(pile).toHaveLength(1);
    expect(pile[0]).toMatchObject({ gold: f.data.number('boss_gold_pile'), pos: at });
    expect(events(f, 'bossKilled')).toHaveLength(1);
    expect(f.state.stats.bossKillTicks).toEqual([f.state.clock.tick]);
    expect(f.ctx.asks).toEqual(['bossWarning', 'bossDeath']);
    expect(f.state.boss).toBeNull();
    expect(f.state.clock.held).toBe('none');
  });
});

describe('a box is a mark a role reads back as it is (contract 3, H1 and 3B: AnyShape; BUILD-36, the box readers; role.ts, ownShape)', () => {
  // Every length here is the test's own choice, no number of the game.
  const box: AnyShape = { kind: 'box', x: 3, y: -2, hx: 0, hy: 4, w: 1 };

  it('a role reads back its own shapes as they are, a box among them', () => {
    const own: Shape[] = [
      { kind: 'circle', x: 1, y: 2, r: 3 },
      { kind: 'ring', x: 1, y: 2, rInner: 3, rOuter: 4 },
      { kind: 'sector', x: 1, y: 2, dir: 0, halfAngle: 1, rInner: 0, rOuter: 4 },
      { kind: 'capsule', x0: 0, y0: 0, x1: 4, y1: 0, r: 1 },
    ];
    for (const shape of own) expect(ownShape(shape)).toBe(shape);
    expect(ownShape(box)).toBe(box);
  });

  it('the tests\' own reading of a shape takes a box: its middle, its half length along and its half width across', () => {
    expect(inside(box, { x: 3, y: -2 })).toBe(true);
    expect(awayFrom(box, { x: 3, y: -2 })).toBe(-1);
    // Along its length (here y): inside to its end, outside past it.
    expect(inside(box, { x: 3, y: 2 })).toBe(true);
    expect(inside(box, { x: 3, y: 2.5 })).toBe(false);
    expect(awayFrom(box, { x: 3, y: 5 })).toBe(3);
    // Across (here x): inside to its half width, outside past it.
    expect(inside(box, { x: 4, y: 0 })).toBe(true);
    expect(inside(box, { x: 4.5, y: 0 })).toBe(false);
    expect(awayFrom(box, { x: 6, y: 0 })).toBe(2);
    // Off a corner: the straight way to it.
    expect(awayFrom(box, { x: 7, y: 6 })).toBe(5);
  });
});
