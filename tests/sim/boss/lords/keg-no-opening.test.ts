// The Powder Keg's hit on a lord in his opening (the lead's ruling ld178a of Dec 10, 2026, 4:40 PM MT, on a
// finding of the contract's builder: "the Kegs hit (weapon keg) takes no openings bonus on any class").
// game-plan/BALANCE-build.md l.124, the Powder Keg: "Send one pickup hit of `min(current_max_HP x share, HP
// cap)` ... phase gates still apply. No crit, opening, Shock or Smite."
// game-plan/ENEMIES-lords.md l.40: "Apply the bonus to every weapon's damage resolving inside the window": a
// keg is a pickup of the field and no weapon of the rider.
// Two ways, each for the lord of every land that has one: (1) the real field and the real enemies' module
// with the lords' frame, a keg taken by the rider in an opening; (2) the frame's own door (boss.damage) with
// the hit as the field sends it. A weapon's hit of the same size on the same tick is the control: it takes the
// bonus still. No number of the game typed: the pair is read from keg_large_hit_by_class, the bonus from
// open_bonus_lord, the keg's word from the field.
import { describe, expect, it, vi } from 'vitest';
import { makeFixture } from '../../../../src/sim/contract/index';
import type { EnemyHit, SimEvent } from '../../../../src/sim/contract/index';
import { gateHealth, hasLord, lords } from '../../../../src/sim/boss/lords/index';
import { enemies } from '../../../../src/sim/enemies/index';
import { PICKUP, field } from '../../../../src/sim/field/index';
import { TEST_WEAPON, enter, events, kit, lordBody, lordFixture, lordLevel, own, rideRound, until } from './helpers';
import type { LordFixture } from './helpers';

/**
 * The limit of one test of this file on the machine's own clock, named (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT; O1000). Of the test alone: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

type HitEvent = Extract<SimEvent, { type: 'enemyHit' }>;

/** The lands that have a lord, as the registry answers: asked, not typed. */
const LANDS: number[] = [];
for (let land = 1; hasLord(land); land++) LANDS.push(land);

const TWO = 1 + 1;
/** The large bodies in the order of keg_large_hit_by_class's pairs (BALANCE-build.md l.124). */
const LARGE = ['elite', 'giant', 'boss', 'lord'];

/** The keg's one hit on a lord of this max health: min(max health x share, cap), by the lord's pair. */
function kegHit(f: LordFixture, maxHp: number): number {
  const pairs = f.ctx.data.numbers('keg_large_hit_by_class');
  const at = LARGE.indexOf('lord') * TWO;
  return Math.min(maxHp * pairs[at]!, pairs[at + 1]!);
}

/** The lords' frame with the real field and the real enemies' module; the other modules the fixture's stubs. */
function realFixture(land: number): LordFixture {
  const modules = { boss: lords, enemies, field };
  const probe = makeFixture({ modules });
  const f = makeFixture({ modules, start: { level: lordLevel(probe, land) } });
  const calls = { removed: [], killed: [], spawned: [], withdrawals: 0, xp: [], placed: [], chestsDropped: 0 };
  return { ...f, calls, xpNeed: 0, land, realRider: false };
}

/** The fight run to a tick of an opening, the rider beside the lord and the lord in the view. */
function toOpening(f: LordFixture): void {
  enter(f);
  until(f, () => { rideRound(f, lordBody(f).hurtRadius + 1, Math.PI / TWO); return f.state.boss!.open; }, 'an opening');
  const body = lordBody(f);
  expect(own(f).shielded).toBe(false);
  // The stage of the test: the camera on the lord, so that he is a visible body to the keg.
  f.state.view.x = body.pos.x;
  f.state.view.y = body.pos.y;
}

/** What is left above the gate of the phase the lord is in. */
function aboveGate(f: LordFixture): number {
  const body = lordBody(f);
  return body.hp - gateHealth(body.maxHp, own(f).phase, kit(f).phases);
}

describe("the Powder Keg's hit on a lord in his opening takes no opening's bonus (BALANCE-build.md l.124)", () => {
  for (const land of LANDS) {
    it(`land ${land}, the real field and the real enemies' module: a keg taken in the opening lowers the lord by min(max health x share, cap) and no more`, () => {
      const f = realFixture(land);
      toOpening(f);
      const body = lordBody(f);
      const bonus = f.data.number('open_bonus_lord');
      const owed = kegHit(f, body.maxHp);
      expect(bonus).toBeGreaterThan(0);
      expect(owed).toBeGreaterThan(0);
      // No gate in the way of either reading: the hit with the bonus on it would still stand above the gate.
      expect(aboveGate(f)).toBeGreaterThan(owed * (1 + bonus));
      const before = body.hp;
      f.ctx.takeEvents();
      field.place(f.state, f.ctx, { kind: 'pickup', pos: { ...f.state.rider.pos }, pickup: PICKUP.keg, amount: 0 });
      field.collect(f.state, f.ctx);
      expect(f.state.boss!.open).toBe(true);
      const hits = f.ctx.takeEvents().filter((e): e is HitEvent => e.type === 'enemyHit' && e.id === body.id);
      expect(hits.map((e) => e.weapon)).toEqual([PICKUP.keg]);
      expect(hits[0]!.amount).toBeCloseTo(owed);
      expect(before - body.hp).toBeCloseTo(owed);
    });

    it(`land ${land}, the frame's own door: the hit as the field sends it deals its own amount; a weapon's hit of the same size on the same tick takes the bonus`, () => {
      const f = lordFixture({ land });
      toOpening(f);
      const body = lordBody(f);
      const bonus = f.data.number('open_bonus_lord');
      const owed = kegHit(f, body.maxHp);
      expect(aboveGate(f)).toBeGreaterThan(owed * (1 + bonus) * TWO);
      const sent: EnemyHit = { enemyId: body.id, amount: owed, weapon: PICKUP.keg, crit: false, kind: 'area', from: { ...f.state.rider.pos } };
      const keg = f.modules.boss.damage(f.state, f.ctx, body, sent);
      expect(keg.dealt).toBeCloseTo(owed);
      const said = events(f, 'enemyHit');
      expect(said[said.length - 1]!.amount).toBeCloseTo(owed);
      // The control: the opening stands, and a weapon of the rider takes its bonus (ENEMIES-lords.md l.40).
      const blow = f.modules.boss.damage(f.state, f.ctx, body, { enemyId: body.id, amount: owed, weapon: TEST_WEAPON, crit: false });
      expect(blow.dealt).toBeCloseTo(owed * (1 + bonus));
    });
  }
});
