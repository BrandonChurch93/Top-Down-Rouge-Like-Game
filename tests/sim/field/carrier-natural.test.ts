// A BODY BORN OF ANOTHER BODY IS NO CARRIER (the lead's order rf11 of Dec 9, 2026, 6:18 AM MT, on the
// contract builder's find: on LA2.4 a summon took a food mark on one ride and a tactical mark on another,
// died paying nothing, and the item was lost). game-plan/BALANCE-build.md l.130: "Eligible carrier means a
// natural, payout-eligible ordinary regular, not a scripted helper, summoned no-loot body, elite, boss or
// Plunderer." l.127: "no helper or no-loot child drops." l.122: "mark the next eligible regular in stable
// order."
// What tells a body born of another: Enemy.parent (src/sim/contract/types.ts, E2: "the id of the body that
// summoned it (SpawnRequest.parent); absent when none did"), which the enemies' birth of a child writes for
// a Summoner's summon, an elite's summon and a Small Child alike (src/sim/enemies/index.ts, Host.spawnChild:
// `parent: of`, the parent's id or else the id the Small Child came of).
// The field's own bag is read (state.field.own: foodCarriers, carriers), and the draws of prop.drop are
// counted by a scripted stream, as tests/sim/field/tactical.test.ts does. No number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber, tacticalCarrierShares } from '../../../src/data/index';
import type { Stream } from '../../../src/core/rng';
import { ticksOf } from '../../../src/sim/contract/index';
import type { Enemy, PickupKind } from '../../../src/sim/contract/index';
import { bodyId, enemies } from '../../../src/sim/enemies/index';
import { tacticalCount } from '../../../src/sim/field/index';
import { body } from '../rider/helpers';
import { fieldFixture, tick } from './helpers';
import type { FieldFixture } from './helpers';
import { TEST_LIMIT_MS } from '../rider/ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const FOOD = ticksOf(settingNumber('food_every_s'));
const KINDS = tacticalCarrierShares();
const TACTICS = KINDS.map((k) => k.word.toLowerCase() as PickupKind);
/** A draw that marks nothing: the greatest a stream gives. */
const NOTHING = 1 - Number.EPSILON;

interface Scripted { draws: number; left: number[] }
/** Give the stream prop.drop the numbers of a script, then NOTHING; every other stream stays the run's own. */
function script(f: FieldFixture, numbers: number[]): Scripted {
  const s: Scripted = { draws: 0, left: [...numbers] };
  const real = f.ctx.stream.bind(f.ctx);
  const made = { next: () => { s.draws += 1; return s.left.shift() ?? NOTHING; } } as unknown as Stream;
  f.ctx.stream = (name) => (name === 'prop.drop' ? made : real(name));
  return s;
}
interface Own { carriers: Record<string, string>; foodCarriers: number[] }
const ownOf = (f: FieldFixture): Own => f.state.field.own as unknown as Own;
/** A place out of the view, so that nothing of the tick but the marks reads the bodies. */
const far = (f: FieldFixture) => ({ x: f.state.view.base.w, y: f.state.view.base.h });
/** The second food opportunity falls due: a food mark waits for the next eligible regular (l.122). */
function foodMarkWaits(f: FieldFixture): void {
  f.state.clock.wave = FOOD + FOOD - 1;
  tick(f);
}

/** The two kinds of body born of another that are of form regular. Each gives the child and nothing else new. */
const BORN: { name: string; child: (f: FieldFixture) => Enemy }[] = [
  {
    name: 'a summon, its summoner alive beside it',
    child: (f) => {
      const summoner = f.state.enemies.find((e) => !e.gone)!;
      return body(f, far(f).x, far(f).y, { parent: summoner.id });
    },
  },
  {
    name: 'a Small Child, the body it came of dead and gone',
    child: (f) => {
      const of = f.state.enemies.find((e) => !e.gone)!;
      of.gone = true;
      return body(f, far(f).x, far(f).y, { parent: of.id });
    },
  },
];

/** A bed with one natural regular already looked at (the one a child is born of), and the stream scripted. */
function bed(numbers: number[]): { f: FieldFixture; s: Scripted } {
  const f = fieldFixture();
  const s = script(f, []);
  body(f, far(f).x, far(f).y);
  tick(f);
  s.draws = 0;
  s.left = [...numbers];
  return { f, s };
}

describe('a body born of another body is no carrier (BALANCE-build.md l.130, l.127, l.122)', () => {
  for (const born of BORN) {
    it(`${born.name}, comes while a food mark waits: it takes no mark, and the mark still waits`, () => {
      const { f } = bed([]);
      foodMarkWaits(f);
      born.child(f);
      tick(f);
      expect(ownOf(f).foodCarriers).toEqual([]);
      // The mark was not spent: the next natural regular that comes takes it.
      const natural = body(f, far(f).x, far(f).y);
      tick(f);
      expect(ownOf(f).foodCarriers).toEqual([natural.id]);
    });

    it(`${born.name}, comes on one tick with a natural regular after it: the natural one is "the next eligible regular in stable order"`, () => {
      const { f } = bed([]);
      foodMarkWaits(f);
      const child = born.child(f);
      const natural = body(f, far(f).x, far(f).y);
      expect(child.id).toBeLessThan(natural.id);
      tick(f);
      expect(ownOf(f).foodCarriers).toEqual([natural.id]);
    });

    it(`${born.name}, at a tactical draw: nothing is drawn for it and it holds no reservation; the natural regular after it is drawn`, () => {
      // Every draw of the script would mark, and give the first tactic.
      const { f, s } = bed([0, 0, 0, 0]);
      const child = born.child(f);
      tick(f);
      expect(s.draws).toBe(0);
      expect(ownOf(f).carriers).toEqual({});
      expect(TACTICS.map((k) => tacticalCount(f.state, k))).toEqual(TACTICS.map(() => 0));
      const natural = body(f, far(f).x, far(f).y);
      tick(f);
      // Two draws, both the natural body's: its mark and its kind.
      expect(s.draws).toBe([natural, natural].length);
      expect(ownOf(f).carriers).toEqual({ [String(natural.id)]: TACTICS[0]! });
      expect(Object.keys(ownOf(f).carriers)).not.toContain(String(child.id));
    });
  }

  it('by the enemies\' own birth: a body spawned with a parent (as Host.spawnChild spawns a child) is no carrier, the same body spawned with none is', () => {
    const f = fieldFixture({}, { enemies });
    const s = script(f, []);
    const id = bodyId(f.ctx.data, 'LA1', 'Brigand Crossbowman');
    const spawn = (parent?: number): Enemy =>
      enemies.spawn(f.state, f.ctx, { body: id, form: 'regular', pos: far(f), hpMult: 1, hp: null, slot: -1, ...(parent === undefined ? {} : { parent }) });
    const first = spawn();
    tick(f);
    foodMarkWaits(f);
    s.draws = 0;
    s.left = [0, 0, 0, 0];
    const child = spawn(first.id);
    expect(child.form).toBe('regular');
    expect(child.parent).toBe(first.id);
    tick(f);
    expect(s.draws).toBe(0);
    expect(ownOf(f).foodCarriers).toEqual([]);
    expect(ownOf(f).carriers).toEqual({});
    // The same body with no parent, twice: the first takes the food mark that waited, the second the draw.
    const fed = spawn();
    const marked = spawn();
    tick(f);
    expect(ownOf(f).foodCarriers).toEqual([fed.id]);
    expect(s.draws).toBe([marked, marked].length);
    expect(ownOf(f).carriers).toEqual({ [String(marked.id)]: TACTICS[0]! });
  });
});
