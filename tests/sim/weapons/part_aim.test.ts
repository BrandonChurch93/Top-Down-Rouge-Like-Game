// The lead's ruling of Dec 5, 2026, 3:53 AM MT (O1229): "a part that is a THING is NOT big: the big-first
// weapons and the flash's order read bodies (the plan's bosses, Giants and elites); a thing is aimed at only
// by a weapon's plain rule where it may be hit at all."
// The plan reads so (game-plan/BALANCE-weapons.md l.73, `aim_strongest_rule`, "elites, giants, bosses and
// lords first, then most health left"; l.94, "Strongest picks them first; Nearest and Densest treat them as
// ordinary bodies, except that a boss counts as `boss_crowd_count` 5 foes"; l.782, "Big targets: always
// chosen first"; l.289, the Longbow's "Extra damage on elites, giants, bosses, lords"): a thing is of none
// of the four classes.
// HOW A PART SAYS IT IS A THING (the lead's yes of Dec 4, 2026, 1:22 PM MT; part_thing.test.ts): the
// contract's B10, state.boss.enemyIds: a part that is not among the bodies of the fight's one bar is a thing
// (the planted Chime-Staff, the Warchief's standard, the Ember Wyrm's slab, the Bell Captain's clapper); a
// part of the bar (the Hammer Warden's second body) is its boss.
// One clause, one test; each clause has its keeping test beside it (the part of the bar, an elite).
// No number of the game is typed here: every one is read from the data or computed from settings.
import { describe, expect, it, vi } from 'vitest';
import { catalogue, settingNumber, settings } from '../../../src/data/index';
import type { Enemy } from '../../../src/sim/contract/index';
import { weapons } from '../../../src/sim/weapons/index';
import { mutationId } from '../../../src/sim/weapons/mutation';
import { factsOf } from '../../../src/sim/weapons/recipes';
import { WEAPONS } from '../../../src/sim/weapons/registry';
import { checkRows, liftMarks, rowSetting, run, still, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37: none
// stands on vitest's own). No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

type Kind = 'the enemies\' part (the planted Chime-Staff)' | 'the boss\'s part with a bar of its own (the standard, the slab, the clapper)';
const THINGS: Kind[] = ['the enemies\' part (the planted Chime-Staff)', 'the boss\'s part with a bar of its own (the standard, the slab, the clapper)'];
/** The class word the plan gives the planted Chime-Staff (ENEMIES-elites.md l.541). */
const STAFF_CLASS = 'Light';

/**
 * A fight under way whose boss stands out of the view (no weapon aims at it): `bar` are the parts that share
 * the fight's one bar with it. A part made after this and not named here is a thing.
 */
function fight(fx: WeaponFixture, bar: Enemy[] = []): void {
  const boss = still(fx, 0, fx.state.view.h, 'boss');
  const now = fx.state.clock.tick;
  fx.state.boss = {
    fight: fx.state.fightsDone.length, last: false, card: 'test-card', enemyId: boss.id, stage: 'fight', warningUntil: now, ring: null,
    open: false, openUntil: now, own: {}, enemyIds: [boss.id, ...bar.map((e) => e.id)],
  };
}

/** A part that is a thing of the kind asked, at an offset from the knight. */
function thingAt(fx: WeaponFixture, kind: Kind, dx: number, dy: number): Enemy {
  const thing = still(fx, dx, dy, 'part');
  thing.owner = kind === THINGS[0] ? 'enemies' : 'boss';
  // The planted staff says its own class word (ENEMIES-elites.md l.541); a boss's part says none.
  if (kind === THINGS[0]) thing.hpClass = STAFF_CLASS;
  return thing;
}

/** A part of the fight's one bar (the Hammer Warden's second body), at an offset from the knight. */
function twinAt(fx: WeaponFixture, dx: number, dy: number): Enemy {
  const twin = still(fx, dx, dy, 'part');
  twin.owner = 'boss';
  fight(fx, [twin]);
  return twin;
}

const of = (fx: WeaponFixture, e: Enemy) => fx.hits.filter((h) => h.enemyId === e.id);
const rounds = settingNumber('rank_cap');

describe('the Storm Falcons\' Strongest reads bodies (BALANCE-weapons.md l.73, l.782)', () => {
  const ID = 'storm_falcons';
  const rows = checkRows(ID);
  const r = rows[0]!;
  const period = (row: CheckRow) => rowSetting('w_falcons_dive_s', row);
  const damage = (row: CheckRow) => rowSetting('w_falcons_damage', row);
  const count = (row: CheckRow) => rowSetting('w_falcons_count', row);
  const orbit = settingNumber('w_falcons_orbit_L');
  const reach = settingNumber('aim_reach_strongest_L');
  const most = settingNumber('w_falcons_max_per_target');

  it.each(THINGS)('%s with less health left than an ordinary foe in reach is not chosen before it: the dives go at the foe', (kind) => {
    const fx = weaponFixture(ID, r.rank, r.form);
    fight(fx);
    const ordinary = still(fx, (fx.state.rider.facing * orbit) / 2, 0);
    const thing = thingAt(fx, kind, -fx.state.rider.facing * (reach / 2), 0);
    thing.hp = ordinary.hp / 2;
    run(fx, fx.ctx.ticks(period(r)) * rounds);
    expect(of(fx, ordinary).length).toBe(rounds);
    expect(of(fx, thing).length).toBe(0);
  });

  it('a part of the fight\'s one bar is its boss: chosen before an ordinary foe with more health left', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    const ordinary = still(fx, (fx.state.rider.facing * orbit) / 2, 0);
    const twin = twinAt(fx, -fx.state.rider.facing * (reach / 2), 0);
    twin.hp = ordinary.hp / 2;
    run(fx, fx.ctx.ticks(period(r)) * rounds);
    expect(of(fx, twin).length).toBe(rounds);
    expect(of(fx, ordinary).length).toBe(0);
  });

  const wide = rows.filter((x) => count(x) > most);
  it('the test has a row with more falcons than a foe takes a round', () => {
    expect(wide.length).toBeGreaterThan(0);
  });

  for (const row of wide) {
    it.each(THINGS)(`${row.label}: %s takes at most w_falcons_max_per_target falcons a round when another foe is in reach, as an ordinary foe does (l.769)`, (kind) => {
      const fx = weaponFixture(ID, row.rank, row.form);
      fight(fx);
      const thing = thingAt(fx, kind, (fx.state.rider.facing * orbit) / 2, 0);
      // The other stands as near on the knight's other side, past the strike and the lightning of the first.
      const other = still(fx, (-fx.state.rider.facing * orbit) / 2, 0);
      other.hp = thing.hp / 2;
      run(fx, fx.ctx.ticks(period(row)) * rounds, liftMarks);
      const dives = (e: Enemy) => of(fx, e).filter((h) => h.amount === damage(row)).length;
      expect(dives(thing)).toBe(rounds * most);
      expect(dives(other)).toBe(rounds * (count(row) - most));
    });

    it(`${row.label}: a part of the fight's one bar takes every falcon of a round, as its boss does`, () => {
      const fx = weaponFixture(ID, row.rank, row.form);
      const twin = twinAt(fx, (fx.state.rider.facing * orbit) / 2, 0);
      const other = still(fx, (-fx.state.rider.facing * orbit) / 2, 0);
      run(fx, fx.ctx.ticks(period(row)) * rounds, liftMarks);
      expect(of(fx, twin).filter((h) => h.amount === damage(row)).length).toBe(rounds * count(row));
      expect(of(fx, other).length).toBe(0);
    });
  }
});

describe('the Holy line\'s flash orders bodies (BALANCE-build.md l.160; aim_strongest_rule)', () => {
  const cap = settingNumber('rank_cap');
  const tuple = (name: string) => (settings as Record<string, { value: unknown }>)[name]!.value as number[];
  const pool = catalogue['Armoury and build IDs']!.order.filter((id) => WEAPONS[id] !== undefined);
  const holy = pool.find((id) => factsOf(id)!.element.toLowerCase() === 'holy')!;
  const last = tuple('mutation_stage_share').length;
  const [period, most] = tuple('mutation_holy_radiant_glory');

  /** A run that carries the Holy line's weapon evolved at its last rank: the line at its last stage, alone. */
  function line(): WeaponFixture {
    const fx = weaponFixture(holy, cap, 'evolved');
    // The fixture takes the lines off; made again, the build shows the line of the weapon it carries, alone.
    weapons.rebuild(fx.state, fx.ctx);
    fx.state.build.derived.critChancePct = 0;
    expect(Object.entries(fx.state.build.mutation).map(([k, v]) => [k.toLowerCase(), v])).toEqual([['holy', last]]);
    return fx;
  }
  const flash = (fx: WeaponFixture) => fx.hits.filter((h) => h.weapon === mutationId('holy'));

  it.each(THINGS)('%s with less health left than the bodies a flash strikes is not struck: the flash falls on the bodies, the most health left first', (kind) => {
    const fx = line();
    fight(fx);
    const far = fx.state.view.h / 2 - settingNumber('aim_view_margin_L');
    const thing = thingAt(fx, kind, 0, far);
    const others: Enemy[] = [];
    for (let i = 0; i < most!; i++) others.push(still(fx, 0, -far));
    thing.hp -= 1;
    run(fx, fx.ctx.ticks(period!) + 1);
    expect(flash(fx).map((h) => h.enemyId)).toEqual(others.map((e) => e.id));
  });

  it('a part of the fight\'s one bar is its boss: struck first, with Smite, before bodies with more health left', () => {
    const fx = line();
    const far = fx.state.view.h / 2 - settingNumber('aim_view_margin_L');
    const twin = twinAt(fx, 0, far);
    const others: Enemy[] = [];
    for (let i = 0; i < most!; i++) others.push(still(fx, 0, -far));
    twin.hp -= 1;
    run(fx, fx.ctx.ticks(period!) + 1);
    const struck = flash(fx);
    expect(struck.map((h) => h.enemyId)).toEqual([twin.id, ...others.slice(0, most! - 1).map((e) => e.id)]);
    expect(struck[0]!.smite).toBe(true);
  });
});

describe('the Longbow\'s extra damage on elites, giants, bosses and lords (BALANCE-weapons.md l.289, w_longbow_big_bonus_evolved)', () => {
  const ID = 'longbow';
  const r = checkRows(ID).at(-1)!;
  const reach = settingNumber('aim_reach_nearest_L');
  const bonus = 1 + settingNumber('w_longbow_big_bonus_evolved');

  /** The first arrow's hit on one body alone in reach, made by `make`. */
  function first(make: (fx: WeaponFixture, dx: number) => Enemy): number {
    const fx = weaponFixture(ID, r.rank, r.form);
    const e = make(fx, (fx.state.rider.facing * reach) / 2);
    run(fx, fx.ctx.ticks(rowSetting('w_longbow_cooldown_s', r)));
    return of(fx, e)[0]!.amount;
  }
  const plain = first((fx, dx) => still(fx, dx, 0));

  it('the row is the evolved one, and an elite takes the bonus (the test\'s own teeth)', () => {
    expect(r.form).toBe('evolved');
    expect(bonus).toBeGreaterThan(1);
    expect(first((fx, dx) => still(fx, dx, 0, 'elite'))).toBeCloseTo(plain * bonus);
  });

  it.each(THINGS)('%s takes none: an arrow lands on it as on an ordinary foe', (kind) => {
    expect(first((fx, dx) => { fight(fx); return thingAt(fx, kind, dx, 0); })).toBe(plain);
  });

  it('a part of the fight\'s one bar is its boss: it takes the bonus', () => {
    expect(first((fx, dx) => twinAt(fx, dx, 0))).toBeCloseTo(plain * bonus);
  });
});

describe('the densest-group search counts a boss as boss_crowd_count foes, and a thing as one (BALANCE-weapons.md l.94)', () => {
  const ID = 'fireball';
  const r = checkRows(ID)[0]!;
  const reach = settingNumber('aim_reach_densest_L');
  const count = settingNumber('boss_crowd_count');
  const cooldown = rowSetting('w_fireball_cooldown_s', r);

  it('the test has a group of more than one that is one fewer than a boss counts', () => {
    expect(count - 1).toBeGreaterThan(1);
  });

  it.each(THINGS)('%s counts as one foe: the blast goes to a nearer group of one fewer than a boss counts, not to it', (kind) => {
    const fx = weaponFixture(ID, r.rank, r.form);
    fight(fx);
    const thing = thingAt(fx, kind, -reach / 2, 0);
    const near = Array.from({ length: count - 1 }, () => still(fx, reach / 4, 0));
    run(fx, fx.ctx.ticks(cooldown));
    expect(new Set(fx.hits.map((h) => h.enemyId))).toEqual(new Set(near.map((e) => e.id)));
    expect(of(fx, thing).length).toBe(0);
  });

  it('a part of the fight\'s one bar is its boss: it counts as boss_crowd_count foes, the blast goes to it past the nearer group of one fewer', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    const twin = twinAt(fx, -reach / 2, 0);
    Array.from({ length: count - 1 }, () => still(fx, reach / 4, 0));
    run(fx, fx.ctx.ticks(cooldown));
    expect(new Set(fx.hits.map((h) => h.enemyId))).toEqual(new Set([twin.id]));
  });
});
