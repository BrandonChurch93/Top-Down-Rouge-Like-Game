// ROW O2883 (the keeper's mail of Dec 10, 2026, 5:07 PM MT, by the lead's ruling ct76): a Powder Keg's hit on
// an elite, a giant, a boss or a lord that carries Rot is owed Rot's raise, held at the cap of its class.
// The plan: game-plan/BALANCE-build.md l.124, the Powder Keg: "Send one pickup hit of
// `min(current_max_HP x share, HP cap)` ... Rot can amplify up to the same listed HP cap; phase gates still
// apply. No crit, opening, Shock or Smite"; l.90, Rot: "`status_rot_damage_taken` = 0.08 extra damage taken
// ... All non-scripted damage gains the strongest unexpired bonus".
// What was wrong: the field sent the plain hit to a body with Rot on it (src/sim/field/index.ts, usePickup).
// The judge on the real loop is the contract builder's tests/sim/integration/keg-ride.test.ts (his 97aea4f8,
// EXPECTED FAIL O2883); here the field alone, with a module of the enemies that only writes down what it
// is sent, so that the size of the hit is read as the field sent it.
// THE SIZE OF THE ROT. The contract's door `WeaponsModule.rot?` (the contract builder's a9025696, asked for
// this row): "the strongest unexpired bonus of Rot on the body now, in the unit of status_rot_damage_taken;
// 0 for no Rot and for a body gone or unknown ... absent = the asker's own stand-in". The field asks the
// door where a weapons' module gives it. Where none does (the PICK in the field's file), the contract tells
// only that Rot stands on a body (Enemy.shown, E14), and the raise is the norm, status_rot_damage_taken.
// One clause, one test. No number of the game is typed: the pairs and the bonus are read from the data.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { SHOWN_STATUSES, stubModules } from '../../../src/sim/contract/index';
import type { Enemy, EnemyHit, Modules, ShownStatus } from '../../../src/sim/contract/index';
import { PICKUP, field } from '../../../src/sim/field/index';
import { body } from '../rider/helpers';
import { fieldFixture, tick } from './helpers';
import type { FieldFixture } from './helpers';
import { TEST_LIMIT_MS } from '../rider/ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const NONE = 0;
const ONE = 1;
const TWO = ONE + ONE;
const ROT: ShownStatus = 'rot';
/** l.90: the norm of the extra damage a body with Rot takes. */
const BONUS = settingNumber('status_rot_damage_taken');
/** The large bodies in the order of keg_large_hit_by_class's pairs (BALANCE-build.md l.124). */
const LARGE = ['elite', 'giant', 'boss', 'lord'] as const;
type Large = (typeof LARGE)[number];
/** What a body of each class is in the state: its form, its health class and its owner. */
const AS: Record<Large, Partial<Enemy>> = {
  elite: { form: 'elite', hpClass: 'Elite' },
  giant: { form: 'giant', hpClass: 'Heavy' },
  boss: { form: 'boss', hpClass: 'Boss', owner: 'boss' },
  lord: { form: 'boss', hpClass: 'Lord', owner: 'boss' },
};

interface Stage { f: FieldFixture; hits: EnemyHit[]; killed: number[]; share: (c: Large) => number; cap: (c: Large) => number }

/**
 * The real field and rider; the enemies' module writes down each hit and each kill it is sent, and does
 * nothing. `rot`: the weapons' door, answering by the body's id; with none the stub's weapons, which give no door.
 */
function stage(rot?: (id: number) => number): Stage {
  const hits: EnemyHit[] = [];
  const killed: number[] = [];
  const weapons: Partial<Modules> = rot === undefined ? {} : { weapons: { ...stubModules().weapons, rot: (_s, _c, id) => rot(id) } };
  const f = fieldFixture({}, {
    ...weapons,
    enemies: {
      init() {}, move() {}, cleanUp() {},
      spawn: () => { throw new Error('not used'); },
      damage(_s, _c, hit) { hits.push({ ...hit }); return { dealt: hit.amount, killed: false }; },
      kill(_s, _c, id) { killed.push(id); },
      remove() {},
    },
  });
  const pairs = f.ctx.data.numbers('keg_large_hit_by_class');
  return { f, hits, killed, share: (c) => pairs[LARGE.indexOf(c) * TWO]!, cap: (c) => pairs[LARGE.indexOf(c) * TWO + ONE]! };
}

/** A body of a class in the view, the i-th of a row across its middle, with the statuses it shows. */
function large(s: Stage, c: Large, i: number, maxHp: number, shown: ShownStatus[] | undefined, over: Partial<Enemy> = {}): Enemy {
  const { x, y, w } = s.f.state.view;
  const step = w / TWO / (LARGE.length + ONE);
  return body(s.f, x + (i - LARGE.length / TWO) * step, y, { ...AS[c], maxHp, hp: maxHp, ...(shown === undefined ? {} : { shown }), ...over });
}

/** A keg under the knight, and the step that takes it. */
function keg(s: Stage): void {
  field.place(s.f.state, s.f.ctx, { kind: 'pickup', pos: { x: 0, y: 0 }, pickup: PICKUP.keg, amount: 0 });
  tick(s.f);
}

const sent = (s: Stage, e: Enemy): number[] => s.hits.filter((h) => h.enemyId === e.id).map((h) => h.amount);

describe('row O2883: Rot\'s raise on a Powder Keg\'s hit, held at the cap of the class (BALANCE-build.md l.124, l.90); no door of the weapons: the norm where Rot is shown', () => {
  it('the stage: the stub\'s weapons give no door `rot`, so these clauses stand on the field\'s stand-in', () => {
    expect(stage().f.ctx.modules.weapons.rot).toBeUndefined();
  });

  it('l.124, "Rot can amplify": a body of each of the four classes that shows Rot, its share of health under its cap with the raise too, takes one hit of max health x share x (1 + the Rot\'s bonus), more than the plain hit', () => {
    const s = stage();
    // The cap's own number as the greatest health: the share of it, raised, stays under the cap.
    const bodies = LARGE.map((c, i) => large(s, c, i, s.cap(c), [ROT]));
    keg(s);
    for (const [i, c] of LARGE.entries()) {
      const e = bodies[i]!;
      const plain = Math.min(e.maxHp * s.share(c), s.cap(c));
      const raised = e.maxHp * s.share(c) * (ONE + BONUS);
      expect(raised, `${c}: the stage leaves room under the cap`).toBeLessThan(s.cap(c));
      expect(sent(s, e), `${c}: one hit, raised`).toEqual([raised]);
      expect(sent(s, e)[0], `${c}: more than the plain hit`).toBeGreaterThan(plain);
    }
    expect(s.killed).toEqual([]);
  });

  it('l.124, "up to the same listed HP cap": a body whose plain hit is under the cap and whose raised hit would pass it takes the cap, no more', () => {
    const s = stage();
    // Half of the bonus under the cap: the plain share is under it, the raised share over it.
    const bodies = LARGE.map((c, i) => large(s, c, i, s.cap(c) / s.share(c) / (ONE + BONUS / TWO), [ROT]));
    keg(s);
    for (const [i, c] of LARGE.entries()) {
      const e = bodies[i]!;
      expect(e.maxHp * s.share(c), `${c}: the plain hit is under the cap`).toBeLessThan(s.cap(c));
      expect(e.maxHp * s.share(c) * (ONE + BONUS), `${c}: the raised hit would pass the cap`).toBeGreaterThan(s.cap(c));
      expect(sent(s, e), `${c}: the cap`).toEqual([s.cap(c)]);
    }
  });

  it('l.124, the cap: a body whose plain hit is the cap already takes the cap with Rot on it, as without', () => {
    const s = stage();
    const bodies = LARGE.map((c, i) => large(s, c, i, (s.cap(c) / s.share(c)) * TWO, [ROT]));
    keg(s);
    for (const [i, c] of LARGE.entries()) expect(sent(s, bodies[i]!), c).toEqual([s.cap(c)]);
  });

  it('l.90, the bonus is Rot\'s: a body that shows no status, or every status but Rot, takes the plain hit', () => {
    const s = stage();
    const others = SHOWN_STATUSES.filter((x) => x !== ROT);
    expect(others.length).toBe(SHOWN_STATUSES.length - ONE);
    const none = large(s, 'elite', 0, s.cap('elite'), undefined);
    const empty = large(s, 'giant', ONE, s.cap('giant'), []);
    const other = large(s, 'boss', TWO, s.cap('boss'), [...others]);
    keg(s);
    expect(sent(s, none)).toEqual([Math.min(none.maxHp * s.share('elite'), s.cap('elite'))]);
    expect(sent(s, empty)).toEqual([Math.min(empty.maxHp * s.share('giant'), s.cap('giant'))]);
    expect(sent(s, other)).toEqual([Math.min(other.maxHp * s.share('boss'), s.cap('boss'))]);
  });

  it('l.124, "Kills visible ordinary enemies including helpers": an ordinary body and a helper that show Rot are killed as before, and are sent no hit', () => {
    const s = stage();
    const regular = large(s, 'elite', 0, ONE, [ROT], { form: 'regular', hpClass: 'Fodder' });
    const helper = large(s, 'elite', ONE, ONE, [ROT], { form: 'helper', hpClass: 'Fodder' });
    keg(s);
    expect(s.killed).toEqual([regular.id, helper.id]);
    expect(s.hits).toEqual([]);
  });

  it('a part that shows Rot takes the raise on the pair of the body that holds it: the boss\'s for a boss\'s part, the lord\'s for a lord\'s, the elite\'s for a part of the enemies\' own (src/sim/contract/types.ts, EnemyForm \'part\')', () => {
    const s = stage();
    const holder = body(s.f, s.f.state.view.base.w, s.f.state.view.base.h, { form: 'elite', hpClass: 'Elite' });
    const parts: [Large, Enemy][] = [
      ['boss', large(s, 'boss', 0, s.cap('boss'), [ROT], { form: 'part', contact: false })],
      ['lord', large(s, 'lord', ONE, s.cap('lord'), [ROT], { form: 'part', contact: false })],
      ['elite', large(s, 'elite', TWO, s.cap('elite'), [ROT], { form: 'part', contact: false, owner: 'enemies', parent: holder.id })],
    ];
    keg(s);
    for (const [c, e] of parts) {
      const raised = e.maxHp * s.share(c) * (ONE + BONUS);
      expect(raised, `${c}'s part: room under the cap`).toBeLessThan(s.cap(c));
      expect(sent(s, e), `${c}'s part`).toEqual([raised]);
    }
    expect(s.killed).toEqual([]);
  });

  it('l.124, "No crit" and the keg\'s blast as before: the raised hit is the keg\'s own, no crit, an area hit from where the keg lay', () => {
    const s = stage();
    const e = large(s, 'elite', 0, s.cap('elite'), [ROT]);
    field.place(s.f.state, s.f.ctx, { kind: 'pickup', pos: { x: 0, y: 0 }, pickup: PICKUP.keg, amount: 0 });
    const lay = { ...s.f.state.field.pickups.find((p) => p.kind === PICKUP.keg)!.pos };
    tick(s.f);
    expect(s.hits).toEqual([{ enemyId: e.id, amount: e.maxHp * s.share('elite') * (ONE + BONUS), weapon: PICKUP.keg, crit: false, kind: 'area', from: lay }]);
  });
});

describe('row O2883 with the weapons\' door `rot` (the contract\'s WeaponsModule.rot): the raise is the door\'s number', () => {
  /** A bonus that is not the norm's: the half of it more, as a stronger row of a weapon would give. */
  const STRONG = BONUS + BONUS / TWO;

  it('l.90, "the strongest unexpired bonus": the door\'s number is the raise, whatever the norm is: max health x share x (1 + the door\'s bonus)', () => {
    expect(STRONG).not.toBe(BONUS);
    const s = stage(() => STRONG);
    const bodies = LARGE.map((c, i) => large(s, c, i, s.cap(c), [ROT]));
    keg(s);
    for (const [i, c] of LARGE.entries()) {
      const raised = bodies[i]!.maxHp * s.share(c) * (ONE + STRONG);
      expect(raised, `${c}: room under the cap`).toBeLessThan(s.cap(c));
      expect(sent(s, bodies[i]!), c).toEqual([raised]);
    }
  });

  it('the door is asked of each large body by its own id, once a keg, and of no ordinary body', () => {
    const asked: number[] = [];
    const s = stage((id) => { asked.push(id); return BONUS; });
    const regular = large(s, 'elite', 0, ONE, [ROT], { form: 'regular', hpClass: 'Fodder' });
    const elite = large(s, 'elite', ONE, s.cap('elite'), [ROT]);
    const boss = large(s, 'boss', TWO, s.cap('boss'), undefined);
    keg(s);
    expect(asked).toEqual([elite.id, boss.id]);
    expect(s.killed).toEqual([regular.id]);
  });

  it('the door\'s word stands over the picture\'s: a body that shows Rot and whose door says 0 takes the plain hit, and one that shows none and whose door gives a bonus takes the raise', () => {
    const s = stage((id) => (id === quiet.id ? BONUS : NONE));
    const shown = large(s, 'elite', 0, s.cap('elite'), [ROT]);
    const quiet = large(s, 'giant', ONE, s.cap('giant'), undefined);
    keg(s);
    expect(sent(s, shown)).toEqual([Math.min(shown.maxHp * s.share('elite'), s.cap('elite'))]);
    expect(sent(s, quiet)).toEqual([quiet.maxHp * s.share('giant') * (ONE + BONUS)]);
  });

  it('l.124, "up to the same listed HP cap", with the door: a raise that would pass the cap is the cap', () => {
    const s = stage(() => STRONG);
    const bodies = LARGE.map((c, i) => large(s, c, i, s.cap(c) / s.share(c) / (ONE + BONUS / TWO), [ROT]));
    keg(s);
    for (const [i, c] of LARGE.entries()) expect(sent(s, bodies[i]!), c).toEqual([s.cap(c)]);
  });
});
