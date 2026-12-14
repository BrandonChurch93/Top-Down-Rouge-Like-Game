// LOT SG (the keeper's order of Dec 12, 2026, 1:22 AM MT), the sweep of src/sim/weapons/frame.ts, PART 2, the
// statuses (l.946 to l.1259): the changes of it no test caught that a rule stands on.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { addHazard } from '../../../src/sim/contract/index';
import type { Enemy, SimEvent } from '../../../src/sim/contract/index';
import { addBleed, addBurn, addChill, addRot, addShock, freeze, freezeFrom, frozen, hit, mutationId, openBooks, push, root, rotOn, showStatuses, slow as slowDown } from '../../../src/sim/weapons/frame';
import type { Fire } from '../../../src/sim/weapons/frame';
import { checkRows, forward, rowSetting, still, weaponFixture } from './helper';
import type { WeaponFixture } from './helper';

/** The weapon the hand-made statuses are laid under; no row of it is fired. */
const STRIKER = 'greatsword';
const strikerRow = checkRows(STRIKER)[0]!;

function fireOf(fx: WeaponFixture): Fire {
  return { state: fx.state, ctx: fx.ctx, slot: fx.slot, own: {}, id: STRIKER, key: STRIKER, prefix: 'w', now: fx.state.clock.tick, d: fx.state.build.derived, evolved: false };
}

/** A bed and a common body on it, far from the knight on the side against his way forward. */
function bed(): { fx: WeaponFixture; foe: Enemy; f: Fire } {
  const fx = weaponFixture(STRIKER, strikerRow.rank, strikerRow.form);
  const far = Math.max(fx.state.view.w, fx.state.view.h);
  const foe = still(fx, -forward(fx).x * far, 0);
  return { fx, foe, f: fireOf(fx) };
}

/** The bag's keys read here where no reader of the frame shows the mark (as gate_dots.test.ts reads it). */
interface Bag {
  bleed?: { until: number; born: number }[];
  burn?: unknown;
  shock?: { until: number; share?: number };
  chill?: unknown[];
  chillShare?: number[];
  rootUntil?: number;
}
const bagOf = (e: Enemy): Bag => e.status as unknown as Bag;

/** A status by the hand that lays it and the read that says the body holds it. */
interface Way {
  name: string;
  lay: (f: Fire, e: Enemy) => void;
  held: (f: Fire, e: Enemy) => boolean;
}

/** The strength a Bleed or a Burn of the test is laid with: the striker's own damage of its row. */
const basis = (): number => rowSetting('w_greatsword_damage', strikerRow);

const WAYS: Way[] = [
  { name: 'Bleed', lay: (f, e) => addBleed(f, e, basis(), settingNumber('status_bleed_s')), held: (_f, e) => (bagOf(e).bleed ?? []).length > 0 },
  { name: 'Burn', lay: (f, e) => addBurn(f, e, basis()), held: (_f, e) => bagOf(e).burn !== undefined },
  { name: 'Rot', lay: (f, e) => addRot(f, e, settingNumber('status_rot_s')), held: (f, e) => rotOn(f.state, e) > 0 },
  { name: 'Shock', lay: (f, e) => addShock(f, e), held: (_f, e) => bagOf(e).shock !== undefined },
  { name: 'Chill', lay: (f, e) => addChill(f, e), held: (_f, e) => (bagOf(e).chill ?? []).length > 0 },
  { name: 'Freeze', lay: (f, e) => freeze(f, e), held: (f, e) => frozen(f, e) },
  // The Freeze that is no weapon's (frame.ts l.1160), with the three numbers its one caller hands it (the Stillwater Phial's).
  {
    name: 'a Freeze that is no weapon\'s',
    lay: (f, e) => freezeFrom(f, e, settingNumber('phial_freeze_s'), settingNumber('phial_hard_body_slow'), settingNumber('phial_hard_body_slow_s')),
    held: (f, e) => frozen(f, e),
  },
  { name: 'a root', lay: (f, e) => root(f, e, settingNumber('snare_root_s')), held: (f, e) => (bagOf(e).rootUntil ?? f.now) > f.now },
];

/** No health left (the test's own word for it; Enemy.hp, "its health"). */
const NO_HEALTH = 0;
/** No stack at all (the test's own word for an empty count). */
const NO_STACK = 0;
/** A push of the test's own: the longest one push may be. */
const reach = (): number => settingNumber('control_push_cap_L');

/**
 * The two halves of `alive` (frame.ts l.950), each a describe of its own: what the test's hand does to the
 * body, and the premise that the other half of `alive` still holds of it.
 */
interface Off {
  title: string;
  take: (e: Enemy) => void;
  premise: (e: Enemy) => boolean;
}

function refused(off: Off): void {
  describe(off.title, () => {
    it.each(WAYS)('$name: laid on a body that stands, not laid on the body taken so', (way) => {
      const standing = bed();
      way.lay(standing.f, standing.foe);
      // The premise: the hand lays the status on a body that stands, and the read sees it.
      expect(way.held(standing.f, standing.foe)).toBe(true);

      const left = bed();
      off.take(left.foe);
      expect(off.premise(left.foe)).toBe(true);
      way.lay(left.f, left.foe);
      expect(way.held(left.f, left.foe)).toBe(false);
    });

    it('a push: a body that stands is pushed, the body taken so is not', () => {
      const standing = bed();
      expect(push(standing.f, standing.foe, standing.fx.state.rider.pos, reach())).toBe(true);
      const left = bed();
      off.take(left.foe);
      expect(off.premise(left.foe)).toBe(true);
      expect(push(left.f, left.foe, left.fx.state.rider.pos, reach())).toBe(false);
    });
  });
}

// src/sim/contract/types.ts l.801, Enemy.gone: "True from the tick it died or was removed; the clean-up of
// step 15 takes it out of the list." A body removed (enemies.remove, the far removal) keeps its health and
// stands in the list to the end of its tick: `alive` is what keeps the statuses' hands off it.
refused({
  title: 'frame.ts l.951, `!e.gone`: a body taken off the field with its health left takes no status',
  take: (e) => {
    e.gone = true;
  },
  premise: (e) => e.hp > NO_HEALTH,
});

// src/sim/contract/types.ts l.664, EnemyForm 'part': "boss.damage hands the damage dealt to the role and
// never removes the body by its health" (l.671 the same of an enemies' part): a body may stand in the list,
// not gone, with no health left.
refused({
  title: 'frame.ts l.951, `e.hp > 0`: a body that stands with no health left takes no status',
  take: (e) => {
    e.hp = NO_HEALTH;
  },
  premise: (e) => !e.gone,
});

/** The second hand of a tick: another weapon of the data; no row of it is fired. */
const LATER = 'longbow';
type Laid = Extract<SimEvent, { type: 'statusLaid' }>;

// frame.ts l.980 to l.984, the PICK over `laid`: "the event is sent once for a body and a status, at the end
// of step 7 of the tick the body starts to show the status ..., under the first that laid it on that tick. A
// Shock spent by a hit and laid again inside one tick is so told once and not for every bolt".
describe('frame.ts l.991: a status laid twice on one tick is told once, under the first that laid it', () => {
  it('a Shock laid by one weapon, spent by a hit and laid anew by another before the tick ends: one statusLaid, the first weapon\'s', () => {
    const { fx, foe, f } = bed();
    // The body outlives the hit that spends the charge.
    foe.maxHp = Number.MAX_SAFE_INTEGER;
    foe.hp = foe.maxHp;
    addShock(f, foe);
    hit(f, foe, basis());
    // The premise: the hit spent the charge, so the second hand lays anew and renews nothing.
    expect(bagOf(foe).shock).toBeUndefined();
    addShock({ ...f, id: LATER, key: LATER }, foe);
    // The premise: the body holds the second charge when the tick is shown.
    expect(bagOf(foe).shock).toBeDefined();
    fx.ctx.takeEvents();
    showStatuses(fx.state, fx.ctx);
    const told = fx.ctx.takeEvents().filter((e): e is Laid => e.type === 'statusLaid' && e.id === foe.id);
    expect(told.map((e) => [e.status, e.weapon])).toEqual([['shock', STRIKER]]);
  });
});

// frame.ts l.1006 to l.1007: "At the full count the stack earliest to expire is replaced, ties the oldest."
describe('frame.ts l.1022, l.1023: at the full count the Bleed earliest to expire goes, wherever it stands among the stacks; of two that end on one tick, the older', () => {
  /** A bed, the shortest and the longest Bleed the data has (the status's own length and the striker's, row by row) and the ticks they end on. */
  function lengths(): { foe: Enemy; f: Fire; short: number; long: number; shortEnd: number; longEnd: number; full: number; ends: () => number[] } {
    const { foe, f } = bed();
    const all = [settingNumber('status_bleed_s'), ...checkRows(STRIKER).map((row) => rowSetting('w_greatsword_bleed_s', row))];
    const short = Math.min(...all);
    const long = Math.max(...all);
    const shortEnd = f.now + f.ctx.ticks(short);
    const longEnd = f.now + f.ctx.ticks(long);
    // The premise: the two lengths end on two ticks.
    expect(shortEnd).toBeLessThan(longEnd);
    return { foe, f, short, long, shortEnd, longEnd, full: settingNumber('status_bleed_max_stacks'), ends: () => (bagOf(foe).bleed ?? []).map((d) => d.until) };
  }

  it('a short Bleed laid second, the count filled with long ones, one long one more: the short one is the one that went', () => {
    const { foe, f, short, long, shortEnd, longEnd, full, ends } = lengths();
    addBleed(f, foe, basis(), long);
    addBleed(f, foe, basis(), short);
    for (let i = 0; i < full && ends().length < full; i++) addBleed(f, foe, basis(), long);
    // The premise: the count is full, a long one stands first and the short one stands behind it.
    expect(ends().length).toBe(full);
    expect(ends().indexOf(longEnd)).toBeLessThan(ends().indexOf(shortEnd));
    addBleed(f, foe, basis(), long);
    expect(ends().length).toBe(full);
    expect(ends()).not.toContain(shortEnd);
  });

  it('the count filled with long ones, a short one laid last, one long one more: the short one is the one that went', () => {
    const { foe, f, short, long, shortEnd, longEnd, full, ends } = lengths();
    addBleed(f, foe, basis(), long, full);
    addBleed(f, foe, basis(), short);
    // The premise: the count is full, the short one stands last and a long one stands before it.
    expect(ends().length).toBe(full);
    expect(ends().pop()).toBe(shortEnd);
    expect(ends()).toContain(longEnd);
    addBleed(f, foe, basis(), long);
    expect(ends().length).toBe(full);
    expect(ends()).not.toContain(shortEnd);
  });

  it('a long Bleed and, as many ticks later as it outlasts a short one, a short one: the two end on one tick; the count filled, one more: the older went', () => {
    const { foe, f, short, long, shortEnd, longEnd, full, ends } = lengths();
    // A Fire of a later tick: later by as many ticks as the long Bleed outlasts the short one.
    const later: Fire = { ...f, now: f.now + (longEnd - shortEnd) };
    const borns = (): number[] => (bagOf(foe).bleed ?? []).map((d) => d.born);
    addBleed(f, foe, basis(), long);
    addBleed(later, foe, basis(), short);
    for (let i = 0; i < full && ends().length < full; i++) addBleed(later, foe, basis(), long);
    // The premise: the count is full, the two first end on one tick, the older stands first, no other ends as early.
    expect(ends().length).toBe(full);
    const [older, younger, ...rest] = bagOf(foe).bleed ?? [];
    expect(younger?.until).toBe(older?.until);
    expect(older?.born).toBe(f.now);
    expect(younger?.born).toBe(later.now);
    for (const d of rest) expect(d.until).toBeGreaterThan(longEnd);
    addBleed(later, foe, basis(), long);
    expect(ends().length).toBe(full);
    expect(borns()).not.toContain(f.now);
  });
});

// frame.ts l.1075: "Rot: one mark a source; all damage taken gains the strongest unexpired bonus."
describe('frame.ts l.1081, l.1082: Rot, a source that lays a stronger mark is not held to its weaker one, and a mark laid again for a shorter time is not cut short', () => {
  it('one source lays Rot at the data\'s bonus and then at that bonus doubled: the body takes the stronger', () => {
    const { fx, foe, f } = bed();
    const weak = settingNumber('status_rot_damage_taken');
    const strong = weak + weak;
    // The premise: the second bonus is the stronger.
    expect(strong).toBeGreaterThan(weak);
    addRot(f, foe, settingNumber('status_rot_s'), weak);
    addRot(f, foe, settingNumber('status_rot_s'), strong);
    expect(rotOn(fx.state, foe)).toBe(strong);
  });

  it('one source lays Rot for the longer of two lengths the data has and then for the shorter: on the tick the shorter would end the body still takes the bonus', () => {
    const { fx, foe, f } = bed();
    const one = settingNumber('status_rot_s');
    const other = settingNumber('w_curse_rot_s_evolved');
    const shortEnd = f.now + f.ctx.ticks(Math.min(one, other));
    const longEnd = f.now + f.ctx.ticks(Math.max(one, other));
    // The premise: the two lengths end on two ticks.
    expect(shortEnd).toBeLessThan(longEnd);
    addRot(f, foe, Math.max(one, other));
    addRot(f, foe, Math.min(one, other));
    fx.state.clock.tick = shortEnd;
    expect(rotOn(fx.state, foe)).toBe(settingNumber('status_rot_damage_taken'));
  });
});

// frame.ts l.1104: "The Rot bonus on a body now: the strongest unexpired mark, 0 when none."
describe('frame.ts l.1107: rotOn reads the strongest mark that has not ended', () => {
  it('a mark whose end is this tick gives nothing', () => {
    const { fx, foe, f } = bed();
    const length = settingNumber('status_rot_s');
    addRot(f, foe, length);
    // The premise: laid, it is read.
    expect(rotOn(fx.state, foe)).toBe(settingNumber('status_rot_damage_taken'));
    fx.state.clock.tick = f.now + f.ctx.ticks(length);
    expect(rotOn(fx.state, foe)).toBe(0);
  });

  it('two sources, the stronger laid first: the body takes the stronger and not the last laid', () => {
    const { fx, foe, f } = bed();
    const weak = settingNumber('status_rot_damage_taken');
    const strong = weak + weak;
    // The premise: the first bonus is the stronger.
    expect(strong).toBeGreaterThan(weak);
    addRot(f, foe, settingNumber('status_rot_s'), strong);
    addRot({ ...f, id: LATER, key: LATER }, foe, settingNumber('status_rot_s'), weak);
    expect(rotOn(fx.state, foe)).toBe(strong);
  });
});

// frame.ts l.1087 to l.1089: "the strongest unexpired mark of a weapon".
describe('frame.ts l.1094, l.1095: a hit takes the strongest weapon Rot that has not ended', () => {
  /** What one hit of the bed's weapon deals to a body that outlives it, on a fresh bed, after `lay`. */
  function dealtAfter(lay: (f: Fire, foe: Enemy, fx: WeaponFixture) => void): number {
    const { fx, foe, f } = bed();
    foe.maxHp = Number.MAX_SAFE_INTEGER;
    foe.hp = foe.maxHp;
    lay(f, foe, fx);
    return hit({ ...f, now: fx.state.clock.tick }, foe, basis()).dealt;
  }
  const length = (): number => settingNumber('status_rot_s');
  const weak = (): number => settingNumber('status_rot_damage_taken');

  it('two marks of one weapon, the stronger laid first: the hit takes the stronger', () => {
    const strong = weak() + weak();
    const bare = dealtAfter(() => undefined);
    const underWeak = dealtAfter((f, foe) => addRot(f, foe, length(), weak()));
    const underStrong = dealtAfter((f, foe) => addRot(f, foe, length(), strong));
    // The premises: each mark is read by the hit, and the stronger gives more.
    expect(underWeak).toBeGreaterThan(bare);
    expect(underStrong).toBeGreaterThan(underWeak);
    const both = dealtAfter((f, foe) => {
      addRot(f, foe, length(), strong);
      addRot(f, foe, length(), weak());
    });
    expect(both).toBe(underStrong);
  });

  // frame.ts l.1096: of the marks of the mount's lines the strongest counts, as of the weapons'.
  it('two marks of two lines of the mount, the stronger laid first: the hit takes the stronger', () => {
    const strong = weak() + weak();
    const [first, second] = [mutationId('holy'), mutationId('fire')];
    const underWeak = dealtAfter((f, foe) => addRot({ ...f, id: second, key: second }, foe, length(), weak()));
    const underStrong = dealtAfter((f, foe) => addRot({ ...f, id: first, key: first }, foe, length(), strong));
    // The premise: a line's mark is read by the hit, and the stronger gives more.
    expect(underStrong).toBeGreaterThan(underWeak);
    const both = dealtAfter((f, foe) => {
      addRot({ ...f, id: first, key: first }, foe, length(), strong);
      addRot({ ...f, id: second, key: second }, foe, length(), weak());
    });
    expect(both).toBe(underStrong);
  });

  it('a mark whose end is the hit\'s tick gives the hit nothing', () => {
    const bare = dealtAfter((f, _foe, fx) => {
      fx.state.clock.tick = f.now + f.ctx.ticks(length());
    });
    const live = dealtAfter((f, foe) => addRot(f, foe, length()));
    // The premise: a mark that has not ended is read by the hit.
    expect(live).toBeGreaterThan(bare);
    const ended = dealtAfter((f, foe, fx) => {
      addRot(f, foe, length());
      fx.state.clock.tick = f.now + f.ctx.ticks(length());
    });
    expect(ended).toBe(bare);
  });
});

// frame.ts l.1112: "one charge, renewed ... a renewal never weakens a live charge." A charge whose end is this
// tick is no live charge: what is laid then is a new one, at its own share.
describe('frame.ts l.1119: a Shock charge whose end is this tick is not live, so a weaker charge laid then is kept at its own share', () => {
  /** A share of the data, weaker than a whole charge: the control below proves it weaker, no number typed. */
  const weaker = (): number => settingNumber('mutation_damage_cap');

  it('the control: laid over a whole charge on the tick that laid it, the weaker share is not kept', () => {
    const { foe, f } = bed();
    addShock(f, foe);
    addShock(f, foe, weaker());
    expect(bagOf(foe).shock).toBeDefined();
    expect(bagOf(foe).shock?.share).toBeUndefined();
  });

  it('laid on the tick the whole charge ends, the weaker share is the charge', () => {
    const { foe, f } = bed();
    addShock(f, foe);
    const end = f.now + f.ctx.ticks(settingNumber('status_shock_s'));
    // The premise: the charge ends where the data's length puts it.
    expect(bagOf(foe).shock?.until).toBe(end);
    addShock({ ...f, now: end }, foe, weaker());
    expect(bagOf(foe).shock?.share).toBe(weaker());
  });

  it('a live weaker charge renewed at its own share stays at that share', () => {
    const { foe, f } = bed();
    addShock(f, foe, weaker());
    // The premise: the share is written, so it is not a whole charge's.
    expect(bagOf(foe).shock?.share).toBe(weaker());
    addShock(f, foe, weaker());
    expect(bagOf(foe).shock?.share).toBe(weaker());
  });

  it('a live weaker charge renewed at a still weaker share keeps its own', () => {
    const { foe, f } = bed();
    // A share weaker again, made of the data's own and typed nowhere: the premise proves it the lesser.
    const weakest = weaker() * weaker();
    expect(weakest).toBeLessThan(weaker());
    addShock(f, foe, weaker());
    addShock(f, foe, weakest);
    expect(bagOf(foe).shock?.share).toBe(weaker());
  });
});

/** Whom a ledger of the test's own, with room for all, is told it paid, for one hit of the bed's weapon after `lay`. */
function paidAfter(lay: (f: Fire, foe: Enemy) => void): string[] {
  const { fx, foe, f } = bed();
  foe.maxHp = Number.MAX_SAFE_INTEGER;
  foe.hp = foe.maxHp;
  lay(f, foe);
  const paid: string[] = [];
  openBooks({ room: () => Number.POSITIVE_INFINITY, paid: (weapon) => void paid.push(weapon) });
  try {
    hit({ ...f, now: fx.state.clock.tick }, foe, basis());
  } finally {
    openBooks(undefined);
  }
  return paid;
}

// frame.ts l.1075: "Rot: one mark a source." A mark is renewed by the source that laid it and by no other: a
// weapon's Rot stands beside a line's of the same bonus, and the line is paid only for what it adds above it
// (l.1087, BALANCE-build.md l.171).
describe('frame.ts l.1081: a source lays its own mark and renews no other source\'s', () => {
  const length = (): number => settingNumber('status_rot_s');
  const line = mutationId('holy');

  it('the control: a line\'s mark alone: the hit pays the line', () => {
    expect(paidAfter((f, foe) => addRot({ ...f, id: line, key: line }, foe, length()))).toContain(line);
  });

  it('a line lays its mark and a weapon one of the same bonus after it: the hit pays the line nothing', () => {
    const paid = paidAfter((f, foe) => {
      addRot({ ...f, id: line, key: line }, foe, length());
      addRot(f, foe, length());
    });
    // The premise: the ledger heard the hit.
    expect(paid).toContain(STRIKER);
    expect(paid).not.toContain(line);
  });
});

// frame.ts l.851: "A weapon's own charge is a factor of the hit itself." A charge a weapon laid carries no
// name (l.1122: "a weapon's as soon as a weapon lays it"), so the hit that spends it is paid whole to the weapon
// that hits; only a line's charge is paid apart, to the line.
describe('frame.ts l.1124: a weapon\'s Shock charge carries no name of its own', () => {
  it('the control: a line\'s charge spent by the hit is paid to the line', () => {
    const line = mutationId('holy');
    expect(paidAfter((f, foe) => addShock({ ...f, id: line, key: line }, foe))).toContain(line);
  });

  it('another weapon lays the charge and the bed\'s weapon spends it: the ledger pays the bed\'s weapon alone', () => {
    expect(paidAfter((f, foe) => addShock({ ...f, id: LATER, key: LATER }, foe))).toEqual([STRIKER]);
  });

  it('a weapon lays the charge and a line renews it at no greater share: the charge stays the weapon\'s, the line is paid nothing', () => {
    const line = mutationId('holy');
    const paid = paidAfter((f, foe) => {
      addShock({ ...f, id: LATER, key: LATER }, foe);
      addShock({ ...f, id: line, key: line }, foe);
    });
    expect(paid).toEqual([STRIKER]);
  });
});

// frame.ts l.1130: "Consume the body's Shock charge if one stood before this hit: null when none." A charge
// whose end is the tick of the hit stands no more (the control is the live charge of the describe above, paid
// to its line).
describe('frame.ts l.1133: a Shock charge whose end is the tick of the hit is not spent by it', () => {
  it('a line\'s charge ends on the tick of the hit: the ledger pays the line nothing', () => {
    const line = mutationId('holy');
    const paid = paidAfter((f, foe) => {
      addShock({ ...f, id: line, key: line }, foe);
      f.state.clock.tick = f.now + f.ctx.ticks(settingNumber('status_shock_s'));
    });
    expect(paid).toEqual([STRIKER]);
  });
});

// frame.ts l.1169: "A Freeze that stands longer is not cut short."
describe('frame.ts l.1170: a Freeze that is no weapon\'s does not cut a longer one short', () => {
  it('frozen for the phial\'s length, then for a shorter one on the same tick: frozen still on the tick the shorter would end', () => {
    const { foe, f } = bed();
    const slow = settingNumber('phial_hard_body_slow');
    const slowS = settingNumber('phial_hard_body_slow_s');
    const long = settingNumber('phial_freeze_s');
    // A shorter length made of the data's own numbers and typed nowhere: the premise proves it shorter by a tick.
    const short = long * slow;
    expect(f.ctx.ticks(short)).toBeLessThan(f.ctx.ticks(long));
    freezeFrom(f, foe, long, slow, slowS);
    const then = { ...f, now: f.now + f.ctx.ticks(short) };
    // The premise: the longer Freeze holds the body on that tick.
    expect(frozen(then, foe)).toBe(true);
    freezeFrom(f, foe, short, slow, slowS);
    expect(frozen(then, foe)).toBe(true);
  });
});

// frame.ts l.1172: a Freeze takes the body's Chill with it; the src's own word for Chill is "the road to a
// Freeze" (frame.ts, the head of addChill).
describe('frame.ts l.1172: a Freeze that is no weapon\'s clears the body\'s Chill', () => {
  it('a chilled body frozen so holds no stack after', () => {
    const { foe, f } = bed();
    addChill(f, foe);
    // The premise: a stack stands, and the body is not frozen by it.
    expect((bagOf(foe).chill ?? []).length).toBeGreaterThan(NO_STACK);
    expect(frozen(f, foe)).toBe(false);
    freezeFrom(f, foe, settingNumber('phial_freeze_s'), settingNumber('phial_hard_body_slow'), settingNumber('phial_hard_body_slow_s'));
    // The premise: the Freeze took.
    expect(frozen(f, foe)).toBe(true);
    expect(bagOf(foe).chill ?? []).toEqual([]);
  });
});

// frame.ts l.1176: the Freeze holds the body still to its own end and shortens no stun that stands longer.
describe('frame.ts l.1176: a Freeze that is no weapon\'s does not cut a longer stun short', () => {
  it('a body stunned past the Freeze\'s end keeps its stun\'s end', () => {
    const { foe, f } = bed();
    const length = f.ctx.ticks(settingNumber('phial_freeze_s'));
    // A stun of the test's own, to twice the Freeze's length: the premise proves it the later end.
    const far = f.now + length + length;
    expect(far).toBeGreaterThan(f.now + length);
    foe.stunUntil = far;
    freezeFrom(f, foe, settingNumber('phial_freeze_s'), settingNumber('phial_hard_body_slow'), settingNumber('phial_hard_body_slow_s'));
    // The premise: the Freeze took.
    expect(frozen(f, foe)).toBe(true);
    expect(foe.stunUntil).toBe(far);
  });

  it('the weapon\'s Freeze likewise (l.1209): a body stunned past its end keeps its stun\'s end', () => {
    const { foe, f } = bed();
    const length = f.ctx.ticks(settingNumber('status_freeze_s'));
    const far = f.now + length + length;
    expect(far).toBeGreaterThan(f.now + length);
    foe.stunUntil = far;
    freeze(f, foe);
    // The premise: the Freeze took.
    expect(frozen(f, foe)).toBe(true);
    expect(foe.stunUntil).toBe(far);
  });
});

/** A hazard in its tell under the body's id, of `owner`, standing for a Freeze's whole length (the form of status_row.test.ts, commit). */
function tell(fx: WeaponFixture, e: Enemy, owner: Enemy['owner']): void {
  const end = fx.state.clock.tick + fx.ctx.ticks(settingNumber('status_freeze_s'));
  addHazard(fx.state, {
    ownerId: e.id, owner, attack: 'test-attack', class: 'Hit', phase: 'tell', shape: { kind: 'circle', x: e.pos.x, y: e.pos.y, r: 0 },
    liveAt: end, endAt: end, once: false, own: {},
  });
}

// frame.ts l.1180: a hard body is committed by "a hazard of its own that is in its tell or live". Its own: the
// hazard carries the body's id AND the body's owner (an id alone is not a name: the two owners count apart).
describe('frame.ts l.1184: a hard body is committed only by a hazard of its own id and owner', () => {
  it('the control: a giant with a tell of its own takes no hard Freeze', () => {
    const { fx, foe, f } = bed();
    foe.form = 'giant';
    tell(fx, foe, foe.owner);
    freeze(f, foe);
    expect(frozen(f, foe)).toBe(false);
  });

  it('the bed\'s body, no giant and no boss, with a tell of its own is frozen hard: the tell spares a hard body only (l.1203)', () => {
    const { fx, foe, f } = bed();
    // The premise: the body is of neither hard form.
    expect(['giant', 'boss']).not.toContain(foe.form);
    tell(fx, foe, foe.owner);
    freeze(f, foe);
    expect(frozen(f, foe)).toBe(true);
  });

  it('a giant with a tell of its id under the other owner is frozen hard', () => {
    const { fx, foe, f } = bed();
    foe.form = 'giant';
    const other: Enemy['owner'] = foe.owner === 'boss' ? 'enemies' : 'boss';
    tell(fx, foe, other);
    freeze(f, foe);
    expect(frozen(f, foe)).toBe(true);
  });
});

// frame.ts l.1198: a control's Freeze lasts its share of status_freeze_s and no longer than the control's cap
// (Control.freezeMaxS). Under the data the cap of the lines is never the shorter (mutation_clauses.test.ts asks
// so), so the cap is held here by a control of the test's own.
describe('frame.ts l.1198: a Freeze under a control ends at the control\'s cap where the cap is the shorter', () => {
  it('a cap shorter than the control\'s share of the length: thawed on the tick the cap ends', () => {
    const { foe, f } = bed();
    // A share and a cap of the test's own, made of the data's numbers and typed nowhere: the cap is the share's
    // length times the share once more. The premises prove the cap the shorter by a tick, and no tick short.
    const share = settingNumber('mutation_damage_cap');
    const length = settingNumber('status_freeze_s') * share;
    const cap = length * share;
    expect(f.ctx.ticks(cap)).toBeLessThan(f.ctx.ticks(length));
    freeze(f, foe, { share, freezeMaxS: cap });
    // The premise: the Freeze took.
    expect(frozen(f, foe)).toBe(true);
    expect(frozen({ ...f, now: f.now + f.ctx.ticks(cap) }, foe)).toBe(false);
  });
});

// frame.ts l.1201: a Freeze consumes the body's Chill, the stacks and their strengths together. A hard body
// with a committed tell is not frozen by it (l.1203), so Chill can be laid on it again at once: a strength
// left behind would be read for the next stack.
describe('frame.ts l.1201: a Freeze leaves no strength of a consumed Chill stack behind', () => {
  it('a giant with a tell of its own, chilled by a weakened stack, then given a Freeze: no stack and no strength stand', () => {
    const { fx, foe, f } = bed();
    foe.form = 'giant';
    tell(fx, foe, foe.owner);
    addChill(f, foe, undefined, { share: settingNumber('mutation_damage_cap') });
    // The premise: a stack stands, and its strength is kept beside it.
    expect((bagOf(foe).chill ?? []).length).toBeGreaterThan(NO_STACK);
    expect(bagOf(foe).chillShare).toBeDefined();
    freeze(f, foe);
    // The premise: the tell kept the body from the hard Freeze.
    expect(frozen(f, foe)).toBe(false);
    expect(bagOf(foe).chill ?? []).toEqual([]);
    expect(bagOf(foe).chillShare).toBeUndefined();
  });
});

// frame.ts l.1227: no Chill is laid on a body that is frozen (its Chill was consumed by the Freeze, l.1220).
describe('frame.ts l.1227: a frozen body takes no Chill', () => {
  it('a body frozen on this tick and then chilled holds no stack', () => {
    const { foe, f } = bed();
    freeze(f, foe);
    // The premise: the Freeze took.
    expect(frozen(f, foe)).toBe(true);
    addChill(f, foe);
    expect(bagOf(foe).chill ?? []).toEqual([]);
  });
});

// frame.ts l.1231: the strengths are kept only from the first weakened stack on; the stacks that stood before
// it were whole (the comment at l.1230) and stay whole in the sum the slow is read from (l.1495).
describe('frame.ts l.1231: a weakened Chill stack takes nothing from the whole stacks that stood before it', () => {
  it('a whole stack, then a weakened one: the strengths kept sum to the whole stacks and the share of the new one', () => {
    const { foe, f } = bed();
    addChill(f, foe);
    const whole = (bagOf(foe).chill ?? []).length;
    // The premise: a whole stack stands, and no strength is kept yet.
    expect(whole).toBeGreaterThan(NO_STACK);
    expect(bagOf(foe).chillShare).toBeUndefined();
    const share = settingNumber('mutation_damage_cap');
    addChill(f, foe, undefined, { share });
    const stacks = (bagOf(foe).chill ?? []).length;
    const kept = bagOf(foe).chillShare ?? [];
    // The premise: the weakened stack stands beside the whole one (no Freeze consumed them).
    expect(stacks).toBeGreaterThan(whole);
    expect(kept.length).toBe(stacks);
    expect(kept.reduce((sum, x) => sum + x, NO_STACK)).toBeCloseTo(whole + share);
  });
});

// frame.ts l.1233: a stack laid under a control slows by the control's share of a whole stack, and by no more
// than the control's cap (`slowMax`); the strength kept is that slow over a whole stack's.
describe('frame.ts l.1233: a Chill stack under a control slows by no more than the control\'s cap', () => {
  it('a control whose cap lies under its share of a stack: the strength kept is the cap\'s, not the share\'s', () => {
    const { foe, f } = bed();
    const per = settingNumber('status_chill_slow_per_stack');
    const share = settingNumber('mutation_damage_cap');
    const slowMax = per * share * share;
    // The premise: the cap is the lesser of the two.
    expect(slowMax).toBeLessThan(per * share);
    addChill(f, foe, undefined, { share, slowMax });
    const kept = bagOf(foe).chillShare ?? [];
    // The premise: a stack stands with its strength beside it.
    expect(kept.length).toBeGreaterThan(NO_STACK);
    expect(kept.length).toBe((bagOf(foe).chill ?? []).length);
    for (const x of kept) expect(Math.abs(x - slowMax / per)).toBeLessThan(Math.abs(x - share));
  });
});

// frame.ts l.1241 to l.1246: during the immunity a Freeze leaves, the stacks stay one short of a Freeze, "the
// newest replacing the earliest to expire" (the comment at l.1241).
describe('frame.ts l.1243: during immunity the newest Chill stack replaces the one earliest to expire', () => {
  it('a body thawed and immune, chilled to its fill, then chilled again later: the later stack stands', () => {
    const { fx, foe, f } = bed();
    freeze(f, foe);
    const thaw = f.now + f.ctx.ticks(settingNumber('status_freeze_s'));
    fx.state.clock.tick = thaw;
    const first: Fire = { ...f, now: thaw };
    // The premise: the Freeze has ended.
    expect(frozen(first, foe)).toBe(false);
    const ends = (): number[] => (bagOf(foe).chill ?? []) as number[];
    const toFreeze = settingNumber('status_chill_stacks_to_freeze');
    addChill(first, foe, toFreeze);
    const old = [...ends()];
    // The premise: the body is immune, so the stacks a Freeze needs were laid and it holds fewer, and is not frozen.
    expect(old.length).toBeGreaterThan(NO_STACK);
    expect(old.length).toBeLessThan(toFreeze);
    expect(frozen(first, foe)).toBe(false);

    const later = thaw + f.ctx.ticks(settingNumber('status_freeze_immunity_s') * settingNumber('mutation_damage_cap'));
    // The premise: the second lay is on a later tick.
    expect(later).toBeGreaterThan(thaw);
    fx.state.clock.tick = later;
    addChill({ ...f, now: later }, foe);
    // Still immune (a body not immune would have frozen and lost its stacks): as many stacks as before.
    expect(ends().length).toBe(old.length);
    expect(Math.max(...ends())).toBeGreaterThan(Math.max(...old));
  });
});

// frame.ts l.1245: the strengths are kept a stack a strength (l.1230, l.1239), so a stack dropped during
// immunity takes its strength with it, and the sum the slow is read from (l.1495) counts no stack that is gone.
describe('frame.ts l.1245: a Chill stack dropped during immunity takes its strength with it', () => {
  it('a body thawed and immune, chilled under a control by the stacks a Freeze needs: a strength a stack, no more', () => {
    const { fx, foe, f } = bed();
    freeze(f, foe);
    const thaw = f.now + f.ctx.ticks(settingNumber('status_freeze_s'));
    fx.state.clock.tick = thaw;
    const first: Fire = { ...f, now: thaw };
    // The premise: the Freeze has ended.
    expect(frozen(first, foe)).toBe(false);
    const toFreeze = settingNumber('status_chill_stacks_to_freeze');
    addChill(first, foe, toFreeze, { share: settingNumber('mutation_damage_cap') });
    const stacks = (bagOf(foe).chill ?? []).length;
    // The premise: the body is immune, so of the stacks a Freeze needs it holds fewer, and is not frozen.
    expect(stacks).toBeGreaterThan(NO_STACK);
    expect(stacks).toBeLessThan(toFreeze);
    expect(frozen(first, foe)).toBe(false);
    expect((bagOf(foe).chillShare ?? []).length).toBe(stacks);
  });
});

// frame.ts l.1248, l.1249: "A threshold Freeze takes the control of the stack that crossed the threshold"
// (the comment at l.1248, on BLD l.172): its length is the control's share of a Freeze's.
describe('frame.ts l.1249: the Freeze of a Chill threshold crossed under a control is the control\'s', () => {
  it('the stacks a Freeze needs laid under a control: frozen, and thawed on the tick the control\'s length ends', () => {
    const { foe, f } = bed();
    const share = settingNumber('mutation_damage_cap');
    const length = settingNumber('status_freeze_s') * share;
    // The premise: the control's length is the shorter by a tick.
    expect(f.ctx.ticks(length)).toBeLessThan(f.ctx.ticks(settingNumber('status_freeze_s')));
    addChill(f, foe, settingNumber('status_chill_stacks_to_freeze'), { share });
    // The premise: the threshold was crossed and the Freeze took.
    expect(frozen(f, foe)).toBe(true);
    expect(frozen({ ...f, now: f.now + f.ctx.ticks(length) }, foe)).toBe(false);
  });
});

// frame.ts l.1255 to l.1259: "A slow by a share of speed until a tick: the greatest single source stands"
// (the comment at l.1255): a weaker slow laid while a stronger one lasts is not written.
describe('frame.ts l.1258: a weaker slow does not take the place of a stronger one that still lasts', () => {
  it('a slow, then a weaker one for longer: the body keeps the stronger, to its own end', () => {
    const { foe, f } = bed();
    const strong = settingNumber('hard_body_control_slow');
    const weak = strong * settingNumber('mutation_damage_cap');
    // The premise: the second is the weaker.
    expect(weak).toBeLessThan(strong);
    const length = f.ctx.ticks(settingNumber('status_freeze_s'));
    const end = f.now + length;
    // The premise: the first lasts past this tick.
    expect(end).toBeGreaterThan(f.now);
    slowDown(f, foe, strong, end);
    slowDown(f, foe, weak, end + length);
    const kept = (foe.status as unknown as { slow?: { until: number; loss: number } }).slow;
    expect(kept).toEqual({ until: end, loss: strong });
  });
});

// frame.ts l.1258: only a slow that still lasts stands in a weaker one's way; one whose end is this tick lasts
// no more (as every mark of this file ends: `until > now`).
describe('frame.ts l.1258: a slow that has ended holds off no slow', () => {
  it('a slow whose end is this tick, then a weaker one: the weaker is written', () => {
    const { foe, f } = bed();
    const strong = settingNumber('hard_body_control_slow');
    const weak = strong * settingNumber('mutation_damage_cap');
    // The premise: the second is the weaker.
    expect(weak).toBeLessThan(strong);
    const end = f.now + f.ctx.ticks(settingNumber('status_freeze_s'));
    // The premise: the second lasts past this tick.
    expect(end).toBeGreaterThan(f.now);
    slowDown(f, foe, strong, f.now);
    slowDown(f, foe, weak, end);
    const kept = (foe.status as unknown as { slow?: { until: number; loss: number } }).slow;
    expect(kept).toEqual({ until: end, loss: weak });
  });
});
