// `fight.standard`, WRITTEN BY THE HIERARCH'S OWN MODULE (the lead's sb29 of Dec 10, 2026, 4:40 PM MT, row R226
// of kit/REQUESTS.md: "write fight.standard once, in begin of src/sim/boss/warlord-la8.ts, where the place is
// found today ...: the places two numbers, or null"; the keeper's row O698).
// kit/addenda/014-the-hierarchs-standard.md, rule 1: "A fight of the Hierarch has one place for its standard.
// It is found once, when the ring locks, and it holds to the fight's end." Rule 4: "Where no place in the ring
// passes, no square is laid in that fight ... Such a fight is one line to the manager: the level, the seed and
// the field."
// The contract's word (src/sim/contract/types.ts, BossFight.standard): absent = the fight has no such rule, or
// its place is not sought yet; null = sought and none passes; a place = two finite numbers in L. "The boss
// module's to write, on the tick it seeks the place, once." `standardStray` of the contract is its reading of
// "found once ... holds to the fight's end", and is asked here on every tick.
// One clause a test. The fields are stages of the test (solids laid by hand about a ring, a length of the data
// standing in for a prop's size); the last test rides the real loop on the land's own field. No number of the
// game is typed.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { buildData, solidCircle, standardStray, ticksOf } from '../../../src/sim/contract/index';
import type { BossFight, BossRing, Solid, SolidShape, Vec } from '../../../src/sim/contract/index';
import { warlord, warlordOwn } from '../../../src/sim/boss/warlord';
import type { WarlordKit } from '../../../src/sim/boss/warlord';
import { breakTheSquare, squareOwn, standardPlace } from '../../../src/sim/boss/warlord-la8';
import { buildModules, createSim } from '../../../src/sim/index';
import { BED_SEEDS, EveryTickRider, data, start } from '../integration/bed';
import { NEAR, fightOf, rideTo, tick } from './role-helpers';
import type { RoleFixture } from './role-helpers';
import { landFixture, turns, withStandIns } from './signs-b-helpers';

// THE TIME LIMIT of every test of this file, in milliseconds: a named number of the file's own (the lead's
// rule 1: at least 240,000 for a test that rides the real loop). No number of the game.
const REAL_RIDE_MS = 240_000;
vi.setConfig({ testTimeout: REAL_RIDE_MS });

type F = RoleFixture<WarlordKit>;

const LAND = 8;
const real = buildData();
/** The stand-ins of tests/sim/boss/warlord-la8.test.ts (a stage of the test, on a data set that lacks a name). */
const DATA = withStandIns({
  'hierarch.align_s': real.number('hierarch.broken_open_s'),
  'hierarch.reform_s': real.number('hierarch.post_offset_L'),
  'hierarch.post_clear_L': real.number('hierarch.inside_L'),
});
const n = (f: F, name: string) => f.data.number(name as Parameters<F['data']['number']>[0]);
const ringOf = (f: F): BossRing => f.fight.ring!;
const solidsOfTest = (shapes: SolidShape[]): Solid[] => shapes.map((shape, id) => ({ id, class: 'small', shape }));

/** The Hierarch stood in the ring's middle (a stage of the test), its fight begun by the fixture. */
function centred<T extends F>(f: T): T {
  f.body.pos = { x: f.fight.ring!.x, y: f.fight.ring!.y };
  f.body.prev = { ...f.body.pos };
  return f;
}
const hierarch = (strong = false): F => centred(landFixture((frame) => warlord(frame, [breakTheSquare()]), LAND, 'Warlord', strong, DATA));
/** The role with no signature handed in: the kit's Warlord, which has no rule of a standard's place. */
const plain = (strong = false): F => centred(landFixture(warlord, LAND, 'Warlord', strong, DATA));

/** The ring locks on a field (a stage of the test): its solids laid, the fight's bag and its key emptied, and the fight begun on them. */
function lockedOn<T extends F>(f: T, shapes: SolidShape[]): T {
  f.state.field.solids = solidsOfTest(shapes);
  f.fight.own = {};
  delete f.fight.standard;
  f.role.begin(f.state, f.ctx, f.fight, f.body);
  return f;
}

/** A round prop on the ring's middle, as wide as the knight (a stand-in): the middle fails rule 2. */
const onMiddle = (f: F): SolidShape[] => [solidCircle(ringOf(f).x, ringOf(f).y, n(f, 'rider_body_radius_L'))];

/** A field with a round prop in every square of ground (tests/sim/boss/warlord-la8.test.ts, rule 4): no place passes. */
function crowded(f: F): SolidShape[] {
  const o = ringOf(f);
  const side = n(f, 'hierarch.square_L');
  const most = Math.ceil(o.r / side);
  const shapes: SolidShape[] = [];
  for (let a = -most; a < most; a++) for (let b = -most; b < most; b++) shapes.push(solidCircle(o.x + (a + 1 / 2) * side, o.y + (b + 1 / 2) * side, NEAR));
  return shapes;
}

/** The fight as it stood, for the contract's `standardStray`: a copy, so that a later write shows. */
const kept = (fight: BossFight): BossFight => structuredClone(fight);

describe('fight.standard: the Hierarch\'s module writes the place of its standard on the fight, once, at the ring\'s lock (addendum 014, rules 1 and 4; R226)', () => {
  it.each([{ strong: false, form: 'the plain form' }, { strong: true, form: 'the stronger form' }])('$form, a bare ring: the fight says the ring\'s middle, two finite numbers', ({ strong }) => {
    const f = hierarch(strong);
    const o = ringOf(f);
    expect(f.fight.standard).toEqual({ x: o.x, y: o.y });
    expect(Object.keys(f.fight.standard ?? {}).sort()).toEqual(['x', 'y']);
    expect(standardStray(f.fight)).toBe(false);
  });

  it('where the middle fails, the fight says the nearer place the module found, and not the middle', () => {
    const f = hierarch();
    const o = ringOf(f);
    lockedOn(f, onMiddle(f));
    const found = standardPlace(f.ctx, o, solidsOfTest(onMiddle(f)), null);
    expect(found).not.toBeNull();
    expect(found).not.toEqual({ x: o.x, y: o.y });
    expect(f.fight.standard).toEqual(found);
  });

  it('where no place in the ring passes (rule 4), the fight says null: the key is there, and it is not absent', () => {
    const f = lockedOn(hierarch(), crowded(hierarch()));
    expect(squareOwn(f.fight).place).toBeNull();
    expect('standard' in f.fight).toBe(true);
    expect(f.fight.standard).toBeNull();
    expect(standardStray(f.fight)).toBe(false);
  });

  it('it is the place the module keeps in its own bag and gives the role at its seam `place`: the three say one place, with a place and with none', () => {
    const seam = breakTheSquare().seams.place!;
    for (const field of [(_: F): SolidShape[] => [], onMiddle, crowded]) {
      const f = hierarch();
      lockedOn(f, field(f));
      expect(f.fight.standard).toEqual(squareOwn(f.fight).place);
      expect(f.fight.standard).toEqual(seam(f.state, f.ctx, f.fight, f.body));
    }
  });

  it('the fight\'s two numbers are its own: a hand that moves the bag\'s place moves the fight\'s nowhere', () => {
    const f = hierarch();
    const was = structuredClone(f.fight.standard);
    expect(was).toEqual({ x: ringOf(f).x, y: ringOf(f).y });
    const bag = squareOwn(f.fight).place!;
    expect(f.fight.standard).not.toBe(bag);
    bag.x += n(f, 'hierarch.square_L');
    expect(f.fight.standard).toEqual(was);
  });

  it('the kit\'s Warlord with no signature has no such rule: its fight holds no such key, in either form', () => {
    for (const strong of [false, true]) {
      const f = plain(strong);
      expect('standard' in f.fight).toBe(false);
      expect(standardStray(f.fight)).toBe(false);
    }
  });

  it.each([
    { name: 'a place', field: (_: F): SolidShape[] => [] },
    { name: 'no place (null)', field: crowded },
  ])('written once and held to the fight\'s end, $name: a field that changes after the lock, two loops of the role, and no tick strays from what the lock gave', ({ field }) => {
    const f = hierarch();
    lockedOn(f, field(f));
    const first = kept(f.fight);
    expect('standard' in first).toBe(true);
    // The field changes under the fight: where a place was found a prop now lies on it, where none was the ground is now bare.
    f.state.field.solids = first.standard === null ? [] : solidsOfTest(onMiddle(f));
    const out = { x: ringOf(f).x - n(f, 'hierarch.square_L'), y: ringOf(f).y };
    let ridden = 0;
    for (const go = turns(f); go() && warlordOwn(f.fight).loop < 2; ) {
      rideTo(f, out);
      const was = kept(f.fight);
      tick(f);
      ridden += 1;
      expect(standardStray(f.fight, was)).toBe(false);
      expect(standardStray(f.fight, first)).toBe(false);
    }
    expect(ridden).toBeGreaterThan(0);
    expect(f.fight.standard).toEqual(first.standard);
  });

  it('the module\'s code writes the key in one place alone (comments aside): one line gives it, and no later line can move it', () => {
    const text = fs.readFileSync(path.resolve(__dirname, '../../../src/sim/boss/warlord-la8.ts'), 'utf8');
    const code = text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
    expect(code.split('fight.standard = ').length - 1).toBe(1);
    expect(code.split('.standard').length - 1).toBe(1);
  });

  it('on the real loop, the land\'s own Warlord in its own fight on its own field: no key before the ring locks; from the first tick of the fight the key, equal to the module\'s place; and no tick strays', () => {
    const where = fightOf('Warlord', false, LAND);
    const row = data.level(where.level);
    const who = where.fight;
    const sim = createSim({ ...start, level: where.level, firstRun: false }, BED_SEEDS[0], 'computer', buildModules());
    const state = sim.state;
    state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < who);
    state.clock.wave = ticksOf(row.fights[who]!.atS) - 1;
    const rider = new EveryTickRider(BED_SEEDS[0]);
    // The guard of the ride: half as long as the level's waves last, a length of the data. The fight is
    // ridden for two of the astrolabe's stretches, a time of the data, the knight kept alive.
    const cap = ticksOf(row.lengthS) / 2;
    const long = 2 * ticksOf(data.number('hierarch.align_every_s'));
    let before = 0;
    let fought = 0;
    let first: Vec | null | undefined;
    let was: BossFight | null = null;
    for (let steps = 0, ridden = 0; state.run.end === null && ridden < cap && steps < 4 * cap && fought < long; steps++) {
      state.rider.hp = state.rider.maxHp;
      const at = state.clock.tick;
      sim.step(rider.inputs(state));
      if (state.clock.tick === at) continue;
      ridden += 1;
      const fight = state.boss;
      if (fight === null || fight.fight !== who) continue;
      if (fight.stage !== 'fight') {
        if (fought === 0) {
          before += 1;
          expect('standard' in fight).toBe(false);
        }
        continue;
      }
      if (fought === 0) first = structuredClone(fight.standard);
      fought += 1;
      expect('standard' in fight).toBe(true);
      expect(fight.standard).toEqual(squareOwn(fight).place);
      expect(fight.standard).toEqual(first);
      expect(standardStray(fight, was)).toBe(false);
      was = structuredClone(fight);
    }
    console.log(`THE HIERARCH'S STANDARD ON THE FIGHT, ${where.level}: ${before} ticks of the fight before the lock with no key; ${fought} ticks fought, the key ${JSON.stringify(first)}`);
    expect(before).toBeGreaterThan(0);
    expect(fought).toBe(long);
    expect(first).not.toBeUndefined();
  });
});
