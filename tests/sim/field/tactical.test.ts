// The tactical items (BALANCE-build.md l.123 to l.125, l.130, l.132): the one categorical roll of a standard
// prop at its spawn (the plan's drop_chances), the mark of tactical_carrier_share of the eligible regulars
// with the item drawn among the three, the field limits reserved and loose together, and what becomes of a
// reservation. Every expected number is read from the data's views and settings; none is typed.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber, tacticalCarrierShares, tacticalItemChances } from '../../../src/data/index';
import { Random } from '../../../src/core/rng';
import type { Stream } from '../../../src/core/rng';
import { ticksOf } from '../../../src/sim/contract/index';
import type { PickupKind } from '../../../src/sim/contract/index';
import { LINE, PICKUP, PROP, field, tacticalCount } from '../../../src/sim/field/index';
import { body } from '../rider/helpers';
import { fieldFixture, tick } from './helpers';
import type { FieldFixture } from './helpers';
import { TEST_LIMIT_MS } from '../rider/ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const BREAK = ticksOf(settingNumber('breakable_every_s'));
const FOOD = ticksOf(settingNumber('food_every_s'));
const ITEMS = tacticalItemChances();
const KINDS = tacticalCarrierShares();
const MARK = settingNumber('tactical_carrier_share');
/** The field's kind word of an item of the plan's drop_chances: its short word. */
const kindOf = (word: string): PickupKind => word.toLowerCase() as PickupKind;
const TACTICS = KINDS.map((k) => kindOf(k.word));
/** A draw that lands on nothing: the last number under one. */
const NOTHING = 1 - Number.EPSILON;
/** The draw at which each outcome of a list of shares starts, in the list's order. */
const starts = (shares: number[]): number[] => {
  const out: number[] = [];
  let upTo = 0;
  for (const s of shares) { out.push(upTo); upTo += s; }
  return out;
};
const ITEM_FROM = starts(ITEMS.map((i) => i.share));
const KIND_FROM = starts(KINDS.map((k) => k.share));
/** A place out of the rider's reach and out of the view, the i-th of a row: past the window itself (view.base), so past whatever the field shows of it. */
const farPlace = (f: FieldFixture, i: number) => ({ x: f.state.view.base.w + i, y: f.state.view.base.h });

interface Scripted { draws: number; left: number[] }
/** Give the stream prop.drop the numbers of a script, then NOTHING; every other stream stays the run's own. */
function script(f: FieldFixture, numbers: number[]): Scripted {
  const s: Scripted = { draws: 0, left: [...numbers] };
  const real = f.ctx.stream.bind(f.ctx);
  const made = { next: () => { s.draws += 1; return s.left.shift() ?? NOTHING; } } as unknown as Stream;
  f.ctx.stream = (name) => (name === 'prop.drop' ? made : real(name));
  return s;
}
interface Own { propItem: Record<string, string>; carriers: Record<string, string>; foodCarriers: number[] }
const ownOf = (f: FieldFixture): Own => f.state.field.own as unknown as Own;
/** Let the next standard prop come: the tick on which the wave clock reaches its time. */
function nextProp(f: FieldFixture, n: number): void {
  f.state.clock.wave = n * BREAK - 1;
  tick(f);
}

describe('the plan\'s drop_chances', () => {
  it('name the three tactical items of the field and no tactical, and are whole', () => {
    expect(ITEMS.filter((i) => i.pickup !== null).map((i) => kindOf(i.word))).toEqual([PICKUP.horn, PICKUP.keg, PICKUP.phial]);
    expect(ITEMS.at(-1)!.pickup).toBeNull();
    expect(ITEMS.reduce((n, i) => n + i.share, 0)).toBeCloseTo(1, 12);
    expect(TACTICS).toEqual([PICKUP.horn, PICKUP.keg, PICKUP.phial]);
    expect(KINDS.reduce((n, k) => n + k.share, 0)).toBeCloseTo(1, 12);
    expect(new Set(KINDS.map((k) => k.share)).size).toBe(1); // "drawing equally among the three tactics"
  });
});

describe('the tactical roll of a standard prop (BALANCE-build.md l.130)', () => {
  it('one categorical roll at its spawn, after its place and its gold: each share of the plan gives its item, the rest none', () => {
    ITEMS.forEach((item, i) => {
      const from = ITEM_FROM[i]!;
      for (const u of [from, from + item.share / 2]) {
        const f = fieldFixture();
        const s = script(f, [0, NOTHING, u]);
        nextProp(f, 1);
        expect(f.state.field.props).toMatchObject([{ kind: PROP.standard }]);
        expect(s.draws).toBe([0, NOTHING, u].length);
        const prop = f.state.field.props[0]!;
        expect(ownOf(f).propItem).toEqual(item.pickup === null ? {} : { [String(prop.id)]: kindOf(item.word) });
        for (const kind of TACTICS) expect(tacticalCount(f.state, kind)).toBe(item.pickup !== null && kind === kindOf(item.word) ? 1 : 0);
        // It breaks: the gold falls, and with it the item rolled at the spawn, where the prop stood.
        expect(field.hitProp!(f.state, f.ctx, prop.id, f.state.meta.start.loadout.starter)).toBe(true);
        expect(f.state.field.coins).toMatchObject([{ pos: prop.pos, gold: settingNumber('coin'), line: LINE.breakable }]);
        expect(f.state.field.pickups).toMatchObject(item.pickup === null ? [] : [{ kind: kindOf(item.word), pos: prop.pos }]);
        expect(ownOf(f).propItem).toEqual({});
        // No number was drawn at the break: the prop carried its roll.
        expect(s.draws).toBe([0, NOTHING, u].length);
      }
    });
  });

  it('on the run\'s own stream the item is the one its third draw gives, whatever the seed', () => {
    const seen = new Set<string>();
    // Seeds are tried until every outcome was seen once; far more than the rarest share needs.
    const most = Math.ceil(ITEMS.length * ITEMS.length / Math.min(...ITEMS.map((i) => i.share)));
    for (let seed = 1; seed <= most && seen.size < ITEMS.length; seed++) {
      const f = fieldFixture({}, {}, seed);
      const twin = new Random(seed).stream('prop.drop');
      const before = f.ctx.stream('prop.drop').draws;
      for (let i = 0; i < before; i++) twin.next();
      nextProp(f, 1);
      twin.next(); // its place
      const pouch = twin.next() < settingNumber('breakable_gold_pouch_chance');
      const u = twin.next();
      const at = ITEM_FROM.filter((from) => from <= u).length - 1;
      const item = ITEMS[at]!;
      seen.add(item.word);
      const prop = f.state.field.props[0]!;
      expect(ownOf(f).propItem).toEqual(item.pickup === null ? {} : { [String(prop.id)]: kindOf(item.word) });
      expect(f.ctx.stream('prop.drop').draws).toBe(twin.draws);
      field.hitProp!(f.state, f.ctx, prop.id, f.state.meta.start.loadout.starter);
      expect(f.state.field.coins[0]!.gold).toBe(settingNumber(pouch ? 'pouch' : 'coin'));
    }
    expect([...seen].sort()).toEqual(ITEMS.map((i) => i.word).sort());
  });

  it('a food prop gives food only and has no roll', () => {
    const f = fieldFixture();
    const s = script(f, [0, 0, 0, 0]);
    f.state.clock.wave = FOOD - 1;
    f.state.field.own = { ...f.state.field.own, propNext: Math.ceil(FOOD / BREAK) + 1 }; // no standard prop is due
    tick(f);
    expect(f.state.field.props).toMatchObject([{ kind: PROP.food }]);
    expect(s.draws).toBe(1); // its place
    expect(ownOf(f).propItem).toEqual({});
  });

  it('the field limit counts reserved and loose together; a roll at the limit loses only the new reservation', () => {
    for (const item of ITEMS.filter((i) => i.pickup !== null)) {
      const kind = kindOf(item.word);
      const cap = settingNumber(`${kind}_field_cap` as 'horn_field_cap');
      const u = ITEM_FROM[ITEMS.indexOf(item)]!;
      const f = fieldFixture();
      const s = script(f, []);
      for (let n = 1; n <= cap + 1; n++) {
        s.left = [0, NOTHING, u];
        nextProp(f, n);
      }
      const standard = f.state.field.props.filter((p) => p.kind === PROP.standard);
      expect(standard.length).toBe(cap + 1);
      expect(tacticalCount(f.state, kind)).toBe(cap);
      // The first props hold theirs; the one rolled at the limit holds none, and was not rolled again.
      expect(Object.keys(ownOf(f).propItem)).toEqual(standard.slice(0, cap).map((p) => String(p.id)));
      // A loose one is turned away while the reservations fill the limit, and nothing on the field is removed.
      field.place(f.state, f.ctx, { kind: 'pickup', pos: farPlace(f, 0), pickup: kind, amount: 0 });
      expect(f.state.field.pickups.filter((p) => p.kind === kind)).toEqual([]);
      // Each reservation goes to its loose pickup at the break: the count stays, and none is lost at the limit.
      for (const p of standard) field.hitProp!(f.state, f.ctx, p.id, f.state.meta.start.loadout.starter);
      expect(f.state.field.pickups.filter((p) => p.kind === kind).map((p) => p.pos)).toEqual(standard.slice(0, cap).map((p) => p.pos));
      expect(tacticalCount(f.state, kind)).toBe(cap);
      expect(ownOf(f).propItem).toEqual({});
    }
  });
});

describe('the tactical carriers (BALANCE-build.md l.130, l.132)', () => {
  it('an eligible regular is marked at its spawn when its draw is under tactical_carrier_share, the item by the second draw', () => {
    KINDS.forEach((k, i) => {
      for (const u of [KIND_FROM[i]!, KIND_FROM[i]! + k.share / 2]) {
        const f = fieldFixture();
        const s = script(f, [NOTHING, MARK, 0, u]);
        const at = farPlace(f, 0);
        const plain = body(f, at.x, at.y);
        const edge = body(f, at.x, at.y); // its draw is the share itself: not under it
        const marked = body(f, at.x, at.y);
        tick(f);
        expect(s.draws).toBe([plain, edge, marked].length + 1);
        expect(ownOf(f).carriers).toEqual({ [String(marked.id)]: kindOf(k.word) });
        expect(tacticalCount(f.state, kindOf(k.word))).toBe(1);
        // It is looked at once: the next ticks draw nothing more.
        tick(f, 2);
        expect(s.draws).toBe([plain, edge, marked].length + 1);
      }
    });
  });

  it('no helper, elite, giant, boss, Plunderer or body of another owner is drawn for', () => {
    const f = fieldFixture();
    const s = script(f, [0, 0, 0, 0]);
    const at = farPlace(f, 0);
    body(f, at.x, at.y, { form: 'helper' });
    body(f, at.x, at.y, { form: 'elite', hpClass: 'Elite' });
    body(f, at.x, at.y, { form: 'namedElite', hpClass: 'Elite' });
    body(f, at.x, at.y, { form: 'giant' });
    body(f, at.x, at.y, { form: 'boss', hpClass: 'Boss', owner: 'boss' });
    body(f, at.x, at.y, { role: 'Plunderer' });
    body(f, at.x, at.y, { owner: 'boss' });
    tick(f);
    expect(s.draws).toBe(0);
    expect(ownOf(f).carriers).toEqual({});
  });

  it('a marked regular drops its item at its death, with its gem and its own coin; the reservation goes with it', () => {
    for (const kind of TACTICS) {
      const f = fieldFixture();
      script(f, [0, KIND_FROM[TACTICS.indexOf(kind)]!]);
      const at = farPlace(f, 0);
      const carrier = body(f, at.x, at.y, { carriesGold: true });
      tick(f);
      expect(ownOf(f).carriers).toEqual({ [String(carrier.id)]: kind });
      field.drop(f.state, f.ctx, carrier, true);
      expect(f.state.field.pickups).toMatchObject([{ kind, pos: at }]);
      expect(f.state.field.gems).toMatchObject([{ pos: at, xp: settingNumber('xp_fodder') }]);
      expect(f.state.field.coins).toMatchObject([{ pos: at, gold: settingNumber('coin'), line: LINE.coin }]);
      expect(ownOf(f).carriers).toEqual({});
      expect(tacticalCount(f.state, kind)).toBe(1);
    }
  });

  it('a carrier removed by the warning leaves its gem and coin and no item; one that leaves with no drop lifts its reservation', () => {
    const f = fieldFixture();
    script(f, [0, 0, 0, 0]);
    const on = { x: f.state.view.w / 2 - settingNumber('pickup_collect_radius_L'), y: 0 };
    const warned = body(f, on.x, on.y, { carriesGold: true });
    const left = body(f, farPlace(f, 0).x, farPlace(f, 0).y);
    tick(f);
    const kind = TACTICS[0]!;
    expect(ownOf(f).carriers).toEqual({ [String(warned.id)]: kind, [String(left.id)]: kind });
    field.drop(f.state, f.ctx, warned, false);
    expect(f.state.field.pickups).toEqual([]);
    expect(f.state.field.gems.length).toBe(1);
    expect(f.state.field.coins.length).toBe(1);
    expect(ownOf(f).carriers).toEqual({ [String(left.id)]: kind });
    left.gone = true;
    tick(f);
    expect(ownOf(f).carriers).toEqual({});
    expect(tacticalCount(f.state, kind)).toBe(0);
  });

  it('a mark at the field limit loses only the new reservation', () => {
    const kind = TACTICS[0]!;
    const cap = settingNumber(`${kind}_field_cap` as 'horn_field_cap');
    const f = fieldFixture();
    const bodies = Array.from({ length: cap + 1 }, (_, i) => body(f, farPlace(f, i).x, farPlace(f, i).y));
    const s = script(f, bodies.flatMap(() => [0, 0]));
    tick(f);
    expect(s.draws).toBe(bodies.length + bodies.length);
    expect(Object.keys(ownOf(f).carriers)).toEqual(bodies.slice(0, cap).map((b) => String(b.id)));
    field.drop(f.state, f.ctx, bodies[cap]!, true);
    expect(f.state.field.pickups).toEqual([]);
  });

  it('a body that comes while the wave clock is held is not rolled, then or later', () => {
    const f = fieldFixture();
    const s = script(f, [0, 0, 0, 0]);
    f.state.clock.held = 'fight';
    const at = farPlace(f, 0);
    body(f, at.x, at.y);
    tick(f);
    f.state.clock.held = 'none';
    tick(f, 2);
    expect(s.draws).toBe(0);
    expect(ownOf(f).carriers).toEqual({});
    // The next one that comes with the clock running is rolled.
    const next = body(f, at.x, at.y);
    tick(f);
    expect(ownOf(f).carriers).toEqual({ [String(next.id)]: TACTICS[0]! });
  });

  it('a body holds one reservation: the food mark is given at spawn before the tactical draw, so the food carrier is not drawn and the next one is', () => {
    const f = fieldFixture();
    const at = farPlace(f, 0);
    // The second food opportunity: a mark waits for the next eligible regular that comes (l.122).
    f.state.clock.wave = FOOD + FOOD - 1;
    tick(f);
    const fed = body(f, at.x, at.y);
    const tactical = body(f, at.x, at.y);
    const s = script(f, [0, 0]);
    tick(f);
    expect(ownOf(f).foodCarriers).toEqual([fed.id]);
    // Two draws, both the second body's: its mark and its kind. The food carrier took none.
    expect(s.draws).toBe(2);
    expect(ownOf(f).carriers).toEqual({ [String(tactical.id)]: TACTICS[0]! });
  });

  it('the rolls are plain data of the field\'s own part: a save holds them', () => {
    const f = fieldFixture();
    script(f, [0, 0, 0, NOTHING, ITEM_FROM[1]!]);
    body(f, farPlace(f, 0).x, farPlace(f, 0).y);
    nextProp(f, 1);
    const own = f.state.field.own;
    expect(Object.keys(ownOf(f).carriers).length + Object.keys(ownOf(f).propItem).length).toBe([own, own].length);
    expect(JSON.parse(JSON.stringify(own))).toEqual(own);
  });
});
