// The lead's order of Dec 4, 2026, 12:57 PM MT: "on a part of an enemy that is an object and no body of its
// own (the planted Chime-Staff, the Warchief's standard, the Ember Wyrm's slab, the Bell Captain's clapper)
// NO push, NO root and NO Freeze is laid, nor a slow that stands in for one, so no mark of one is ever drawn
// on it: what is shown is true. A part that is a body (the Hammer Warden's second body) takes what its
// owner's class takes. Bleed and Burn stay as ruled at 12:34 PM: no part is made deaf to them."
// HOW A PART SAYS IT IS A THING (the lead's yes of 1:22 PM MT): the contract's B10, state.boss.enemyIds
// (src/sim/contract/types.ts, "every body that shares the fight's one bar"): a part that is not among the
// bodies of the fight's one bar is a thing.
// PICK (asked of me by that order, point (ii); game-plan/BALANCE-build.md l.98 to l.106, the recipient table,
// has no row for a part that is a thing): Chill is a slow by its stacks and the road to a Freeze, so no Chill
// is laid on a thing either; Rot, Shock and Smite are no hold on a body, they raise what a hit takes off a
// bar, and they stand on a thing as on its owner's class. To undo: one line of frame.ts, addChill.
// SMITE (the lead's ruling of Dec 4, 2026, 4:28 PM MT, which changes his ruling of 2:03 PM MT for Smite
// alone): none on a part that is a thing, "FOR EVERY SUCH PART (the staff an elite plants, the Warchief's
// standard, the slab of land 6, the clapper of land 3)"; Rot and Shock as on any body; Chill none
// (part_smite.test.ts).
// No number of the game is typed here: every one is read from the data or computed from settings.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { addHazard } from '../../../src/sim/contract/index';
import type { Enemy } from '../../../src/sim/contract/index';
import { addBleed, addBurn, addChill, addRot, addShock, freeze, hit, push, root } from '../../../src/sim/weapons/frame';
import type { Fire } from '../../../src/sim/weapons/frame';
import { weapons } from '../../../src/sim/weapons/index';
import { checkRows, rowSetting, run, still, weaponFixture } from './helper';
import type { WeaponFixture } from './helper';

const SOURCE = 'greatsword';
const row = checkRows(SOURCE)[0]!;
const basis = rowSetting('w_greatsword_damage', row);
const rootS = settingNumber('snare_root_s');
const toFreeze = settingNumber('status_chill_stacks_to_freeze');

type Kind = 'the enemies\' part (the planted Chime-Staff)' | 'the boss\'s part with a bar of its own (the standard, the slab, the clapper)';
const THINGS: Kind[] = ['the enemies\' part (the planted Chime-Staff)', 'the boss\'s part with a bar of its own (the standard, the slab, the clapper)'];
/** The class word the plan gives the planted Chime-Staff (ENEMIES-elites.md l.541). */
const STAFF_CLASS = 'Light';

interface Scene { fx: WeaponFixture; boss: Enemy; thing: Enemy; twin: Enemy; plain: Enemy }

/**
 * A fight under way: its boss, a part of the fight's one bar (`twin`, a body), a thing of the kind asked and
 * a regular beside it. No weapon fires; the bodies stand a way off the knight, so that a push has a line.
 */
function scene(kind: Kind): Scene {
  const fx = weaponFixture(SOURCE, row.rank, row.form);
  fx.state.build.weapons = [];
  const off = Math.min(fx.state.view.w, fx.state.view.h) / 4;
  const boss = still(fx, off, 0, 'boss');
  const twin = still(fx, off, 0, 'part');
  twin.owner = 'boss';
  const thing = still(fx, off, 0, 'part');
  thing.owner = kind === THINGS[0] ? 'enemies' : 'boss';
  // The planted staff says its own class word (ENEMIES-elites.md l.541, "`Light` health class"); a boss's
  // part says none, as it is made today.
  if (kind === THINGS[0]) thing.hpClass = STAFF_CLASS;
  const plain = still(fx, off, 0);
  const now = fx.state.clock.tick;
  fx.state.boss = {
    fight: fx.state.fightsDone.length, last: false, card: 'test-card', enemyId: boss.id, stage: 'fight', warningUntil: now, ring: null,
    open: false, openUntil: now, own: {}, enemyIds: [boss.id, twin.id],
  };
  return { fx, boss, thing, twin, plain };
}

function fireOf(fx: WeaponFixture): Fire {
  return { state: fx.state, ctx: fx.ctx, slot: fx.slot, own: {}, id: SOURCE, key: SOURCE, prefix: 'w', now: fx.state.clock.tick, d: fx.state.build.derived, evolved: false };
}

type Lay = (fx: WeaponFixture, e: Enemy) => void;
/** A hazard of the body's own in its tell: the committed tell under which a hard body takes a slow for a Freeze (LR67). */
const commit: Lay = (fx, e) => {
  const now = fx.state.clock.tick;
  addHazard(fx.state, {
    ownerId: e.id, owner: e.owner, attack: 'test-attack', class: 'Hit', phase: 'tell', shape: { kind: 'circle', x: e.pos.x, y: e.pos.y, r: 0 },
    liveAt: now + fx.ctx.ticks(settingNumber('status_freeze_s')), endAt: now + fx.ctx.ticks(settingNumber('status_freeze_s')), once: false, own: {},
  });
};
const LAYS: [string, Lay][] = [
  ['a root (the Snares\')', (fx, e) => root(fireOf(fx), e, rootS)],
  ['a weapon\'s Freeze', (fx, e) => freeze(fireOf(fx), e)],
  ['a weapon\'s Freeze under a tell of its own (the slow that stands in for one)', (fx, e) => { commit(fx, e); freeze(fireOf(fx), e); }],
  ['the Phial\'s Freeze (weapons.freeze)', (fx, e) => weapons.freeze?.(fx.state, fx.ctx, e.id, settingNumber('phial_freeze_s'), settingNumber('phial_hard_body_slow'), settingNumber('phial_hard_body_slow_s'), 'phial')],
  ['a push', (fx, e) => push(fireOf(fx), e, fx.state.rider.pos, settingNumber('control_push_cap_L'))],
  ['a pull (the Snares\')', (fx, e) => push(fireOf(fx), e, fx.state.rider.pos, -settingNumber('control_push_cap_L'))],
  ['a stack of Chill', (fx, e) => addChill(fireOf(fx), e)],
  ['the stacks of Chill that make a Freeze', (fx, e) => addChill(fireOf(fx), e, toFreeze)],
];
/** The marks of a hold: none of them is ever shown on a thing. */
const HELD = ['root', 'frozen', 'slow', 'chill'];

describe.each(THINGS)('no hold is laid on a part that is a thing: %s', (kind) => {
  it.each(LAYS)('%s: nothing is kept in its bag, it is not stunned, slowed or pushed, nothing is told laid and no mark of a hold is shown; the regular beside it takes the same word', (_name, lay) => {
    const { fx, boss, thing, plain } = scene(kind);
    const stun = thing.stunUntil;
    fx.ctx.takeEvents();
    lay(fx, plain);
    // The test's own teeth: the word is one a body takes.
    expect(Object.keys(plain.status).length).toBeGreaterThan(0);
    lay(fx, thing);
    expect(thing.status).toEqual({});
    expect(thing.stunUntil).toBe(stun);
    const life = fx.ctx.ticks(Math.max(rootS, settingNumber('status_freeze_s'), settingNumber('phial_hard_body_slow_s'), settingNumber('status_chill_s')));
    for (let t = 0; t < life; t++) {
      run(fx, 1);
      expect((thing.shown ?? []).filter((m) => HELD.includes(m))).toEqual([]);
      // The boss of the scene has nothing laid on it: the speed of a body under no hold.
      expect(thing.slowMult).toBe(boss.slowMult);
      expect(thing.status).toEqual({});
    }
    const told = fx.ctx.takeEvents().filter((ev) => ev.type === 'statusLaid');
    expect(told.filter((ev) => ev.type === 'statusLaid' && ev.id === thing.id)).toEqual([]);
  });

  it('its speed is never touched: slowMult as on a body nothing was laid on, under every hold in turn', () => {
    const { fx, thing, boss } = scene(kind);
    for (const [, lay] of LAYS) lay(fx, thing);
    run(fx, 1);
    // The boss of the scene had nothing laid on it: the speed of a body under no hold.
    expect(thing.slowMult).toBe(boss.slowMult);
  });

  it('Bleed and Burn are laid on it and tick as on any body (the lead\'s ruling of 12:34 PM MT: no part is made deaf to them)', () => {
    const { fx, thing } = scene(kind);
    addBleed(fireOf(fx), thing, basis, settingNumber('status_bleed_s'));
    addBurn(fireOf(fx), thing, basis);
    run(fx, 1);
    expect(thing.shown).toEqual(['bleed', 'burn']);
    run(fx, fx.ctx.ticks(settingNumber('status_dot_tick_s')));
    const ticks = fx.hits.filter((h) => h.enemyId === thing.id && h.kind === 'status');
    expect(ticks.length).toBeGreaterThan(0);
  });

  it('Rot and Shock stand on it as on any body; Smite does not act on it: a hit flagged Smite lands plain (the lead\'s ruling of Dec 4, 2026, 4:28 PM MT; BALANCE-build.md l.89)', () => {
    const { fx, thing, plain } = scene(kind);
    addRot(fireOf(fx), thing, settingNumber('status_rot_s'));
    addShock(fireOf(fx), thing);
    expect(Object.keys(thing.status).sort()).toEqual(['rot', 'shock']);
    // Smite: a part that is a thing takes none (frame.ts, smites; part_smite.test.ts): the hit on it is the
    // regular's, with no flag; on an elite it is the regular's times the bonus (the test's own teeth).
    const smote = scene(kind);
    const on = hit(fireOf(smote.fx), smote.thing, basis, { smite: true });
    const off = hit(fireOf(fx), plain, basis, { smite: true });
    expect(on.amount).toBeCloseTo(off.amount, 9);
    expect(smote.fx.hits.filter((h) => h.enemyId === smote.thing.id).map((h) => h.smite)).toEqual([undefined]);
    const big = scene(kind);
    const elite = still(big.fx, 0, Math.min(big.fx.state.view.w, big.fx.state.view.h) / 4, 'elite');
    expect(hit(fireOf(big.fx), elite, basis, { smite: true }).amount).toBeCloseTo(off.amount * (1 + settingNumber('status_smite_bonus')), 9);
  });
});

describe('a part that is a body (of the fight\'s one bar: the Hammer Warden\'s second body) takes what its owner\'s class takes', () => {
  it.each(LAYS)('%s: its bag, its stun and its speed are the boss\'s own under the same word', (_name, lay) => {
    const { fx, boss, twin } = scene(THINGS[1]!);
    lay(fx, boss);
    lay(fx, twin);
    expect(twin.status).toEqual(boss.status);
    expect(twin.stunUntil).toBe(boss.stunUntil);
    run(fx, 1);
    expect(twin.slowMult).toBe(boss.slowMult);
    expect(twin.shown).toEqual(boss.shown);
  });

  it('a root is the hard body\'s slow on it, a Freeze stops it: it is not a thing', () => {
    const { fx, twin } = scene(THINGS[1]!);
    root(fireOf(fx), twin, rootS);
    expect(Object.keys(twin.status)).toEqual(['slow']);
    const stun = twin.stunUntil;
    freeze(fireOf(fx), twin);
    expect(twin.stunUntil).toBeGreaterThan(stun);
  });

  it('a part of the bar of a fight that is over, or of no fight, is a thing', () => {
    const { fx, twin } = scene(THINGS[1]!);
    fx.state.boss = null;
    for (const [, lay] of LAYS) lay(fx, twin);
    expect(twin.status).toEqual({});
  });
});
