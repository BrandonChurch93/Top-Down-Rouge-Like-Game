// LOT SG (the keeper's order of Dec 12, 2026, 1:22 AM MT), the sweep of src/sim/weapons/frame.ts, PART 1, the
// hit and the ledgers (l.772 to l.913): the changes of it no test caught that a rule stands on.
import { describe, expect, it } from 'vitest';
import { Stream } from '../../../src/core/rng';
import { settingNumber } from '../../../src/data/index';
import type { Ctx } from '../../../src/sim/contract/index';
import type { DataId } from '../../../src/sim/contract/index';
import { PERCENT, addRot, deal, hit, killsNoted, mutationId, openBooks, send, takeKills } from '../../../src/sim/weapons/frame';
import type { Fire } from '../../../src/sim/weapons/frame';
import { checkRows, forward, rowSetting, still, weaponFixture } from './helper';
import type { WeaponFixture } from './helper';

/** The weapon the hand-made hits are counted under; no row of it is fired. */
const STRIKER = 'greatsword';
const strikerRow = checkRows(STRIKER)[0]!;
/** The whole count of steps in a full health (tests/sim/weapons/part_bar.test.ts reads it so). */
const ALL = Math.round(1 / settingNumber('boss_kill_proc_every_share'));
/** A bar of the test's own: one of health to a step, so a blow of the whole bar goes past every step at once. */
const BAR = ALL;

/** What a body not counted by steps sets off when it dies: one kill effect (frame.ts l.782). */
const ONE_EFFECT = 1;

/** The lowest number a stream gives (src/core/rng.ts l.63, "A number in [0, 1)"). */
const LOWEST_DRAW = 0;
/** No crit chance at all, in percent (the bed's own, helper.ts l.78). */
const NO_CHANCE = 0;

/** A stream whose every draw is the lowest there is. */
class Lowest extends Stream {
  override next(): number {
    return LOWEST_DRAW;
  }
}

/** The run's context with the stream `crit` drawing the lowest each time; every other stream its own. */
function lowestCrit(fx: WeaponFixture): Ctx {
  const lowest = new Lowest(fx.state.meta.seed, 'crit');
  const ctx: Ctx = Object.create(fx.ctx) as Ctx;
  ctx.stream = (name) => (name === 'crit' ? lowest : fx.ctx.stream(name));
  return ctx;
}

function fireOf(fx: WeaponFixture): Fire {
  return { state: fx.state, ctx: fx.ctx, slot: fx.slot, own: {}, id: STRIKER, key: STRIKER, prefix: 'w', now: fx.state.clock.tick, d: fx.state.build.derived, evolved: false };
}

describe('frame.ts l.789: of the steps one blow sends a boss past, the last alone is its death', () => {
  it('a boss killed by one blow of its whole bar: a kill effect for each step, `died` on the last and on no other', () => {
    const fx = weaponFixture(STRIKER, strikerRow.rank, strikerRow.form);
    const far = Math.max(fx.state.view.w, fx.state.view.h);
    const boss = still(fx, -forward(fx).x * far, 0, 'boss');
    boss.maxHp = BAR;
    boss.hp = BAR;
    takeKills();
    const result = send(fireOf(fx), boss, BAR);
    expect(result.killed).toBe(true);
    const noted = killsNoted();
    // The premise: the one blow set off more than one kill effect.
    expect(noted.length).toBe(ALL);
    expect(ALL).toBeGreaterThan(ONE_EFFECT);
    expect(noted.map((k) => k.died)).toEqual(noted.map((_, i) => i === ALL - 1));
    takeKills();
  });
});

describe('frame.ts l.808: a draw is a crit only when it is UNDER the chance', () => {
  it('at no crit chance the lowest draw there is makes no crit; at the whole chance the same draw makes one', () => {
    const fx = weaponFixture(STRIKER, strikerRow.rank, strikerRow.form);
    const far = Math.max(fx.state.view.w, fx.state.view.h);
    const foe = still(fx, -forward(fx).x * far, 0);
    const blow = rowSetting('w_greatsword_damage', strikerRow);
    const f: Fire = { ...fireOf(fx), ctx: lowestCrit(fx) };
    // The premise: the draw is read from the stream laid (at the whole chance it is a crit).
    fx.state.build.derived.critChancePct = PERCENT;
    expect(hit(f, foe, blow).crit).toBe(true);
    fx.state.build.derived.critChancePct = NO_CHANCE;
    const result = hit(f, foe, blow);
    expect(result.crit).toBe(false);
    expect(result.amount).toBe(result.basis);
    expect(fx.hits[fx.hits.length - 1]!.crit).toBe(false);
  });
});

describe('frame.ts l.827: the answer of hit says the crit it rolled', () => {
  it('at the whole crit chance the hit is a crit in its answer as on the hit sent', () => {
    const fx = weaponFixture(STRIKER, strikerRow.rank, strikerRow.form);
    const far = Math.max(fx.state.view.w, fx.state.view.h);
    const foe = still(fx, -forward(fx).x * far, 0);
    fx.state.build.derived.critChancePct = PERCENT;
    const result = hit(fireOf(fx), foe, rowSetting('w_greatsword_damage', strikerRow));
    expect(fx.hits[fx.hits.length - 1]!.crit).toBe(true);
    expect(result.crit).toBe(true);
  });
});

/** The line whose own event is dealt, and the line whose Rot stands on the body: two lines of the game, not one. */
const OWN_LINE = mutationId('storm');
const ROT_LINE = mutationId('blight');

/** What the ledgers were asked in one event: the id and the health held, as each call came. */
interface Asked {
  weapon: DataId;
  held: number | undefined;
}

/** A body under the Rot of ROT_LINE, far from the knight, and a hit of the knight's whole health as its amount. */
function rotted(fx: WeaponFixture) {
  const far = Math.max(fx.state.view.w, fx.state.view.h);
  const foe = still(fx, -forward(fx).x * far, 0);
  addRot({ ...fireOf(fx), id: ROT_LINE }, foe, settingNumber('status_rot_s'));
  return { foe, amount: fx.state.rider.maxHp, bonus: settingNumber('status_rot_damage_taken') };
}

describe('frame.ts l.859: the health held before a mark gains is the underlying hit of a line, and none of a weapon', () => {
  // BALANCE-build.md l.198: "For a direct mutation hit, charge the underlying damage to its own line before a
  // separate line's mark gains."
  const askedOf = (own: DataId): { asked: Asked[]; amount: number } => {
    const fx = weaponFixture(STRIKER, strikerRow.rank, strikerRow.form);
    const { foe, amount } = rotted(fx);
    const asked: Asked[] = [];
    openBooks({
      room: (weapon, held) => {
        asked.push({ weapon, held });
        return Number.POSITIVE_INFINITY;
      },
      paid: () => undefined,
    });
    try {
      deal(fx.state, fx.ctx, foe, { enemyId: foe.id, amount, weapon: own, crit: false });
    } finally {
      openBooks(undefined);
    }
    return { asked, amount };
  };

  it('a line\'s own event on a body under another line\'s Rot: that line is asked its room with the whole event held', () => {
    const { asked, amount } = askedOf(OWN_LINE);
    expect(amount).toBeGreaterThan(0);
    expect(asked.filter((a) => a.weapon === ROT_LINE)).toEqual([{ weapon: ROT_LINE, held: amount }]);
  });

  it('a weapon\'s hit on the same body: the line is asked its room with nothing held', () => {
    const { asked } = askedOf(STRIKER);
    expect(asked.filter((a) => a.weapon === ROT_LINE)).toEqual([{ weapon: ROT_LINE, held: 0 }]);
  });
});

describe('frame.ts l.862: an event its own ledger clips lands clipped under a mark too', () => {
  it('a line\'s event with room for half of it, on a body under another line\'s Rot: the half, and the Rot\'s gain on the half', () => {
    // BALANCE-build.md l.198: "For a direct mutation hit, charge the underlying damage to its own line before a
    // separate line's mark gains." and "Discard clipped damage, do not carry it forward."
    const fx = weaponFixture(STRIKER, strikerRow.rank, strikerRow.form);
    const { foe, amount, bonus } = rotted(fx);
    const half = amount / 2;
    const sent = { enemyId: foe.id, amount, weapon: OWN_LINE, crit: false };
    openBooks({ room: (weapon) => (weapon === OWN_LINE ? half : Number.POSITIVE_INFINITY), paid: () => undefined });
    try {
      deal(fx.state, fx.ctx, foe, sent);
    } finally {
      openBooks(undefined);
    }
    expect(bonus).toBeGreaterThan(0);
    expect(sent.amount).toBe(half + half * bonus);
  });
});

describe('frame.ts l.863: a weapon\'s own Shock is a factor of its hit and asks no ledger', () => {
  it('a hit that spends a weapon\'s charge: the ledgers are asked and told of the weapon alone, once each', () => {
    const fx = weaponFixture(STRIKER, strikerRow.rank, strikerRow.form);
    const far = Math.max(fx.state.view.w, fx.state.view.h);
    const foe = still(fx, -forward(fx).x * far, 0);
    // A charge no line laid (frame.ts l.1127 writes a line's name in it, a weapon's none), that never runs out.
    foe.status['shock'] = { until: Number.MAX_SAFE_INTEGER, from: fx.state.clock.tick };
    const asked: unknown[] = [];
    const told: unknown[] = [];
    openBooks({
      room: (weapon) => {
        asked.push(weapon);
        return Number.POSITIVE_INFINITY;
      },
      paid: (weapon, dealt) => {
        told.push([weapon, dealt]);
      },
    });
    let dealt: number;
    try {
      dealt = hit(fireOf(fx), foe, rowSetting('w_greatsword_damage', strikerRow)).dealt;
    } finally {
      openBooks(undefined);
    }
    // The premise: the charge was spent by the hit, and the hit took health.
    expect(foe.status['shock']).toBeUndefined();
    expect(dealt).toBeGreaterThan(0);
    expect(asked).toEqual([STRIKER]);
    expect(told).toEqual([[STRIKER, dealt]]);
  });
});

describe('frame.ts l.866: a line\'s Shock its ledger has room for a part of lands that part and no more', () => {
  // BALANCE-build.md l.198: "If there is not enough room for that bonus, clip just the bonus and still land
  // the underlying hit".
  /** The amount of the Greatsword's hit on a body under a charge of OWN_LINE (or under none), the line's room as given. */
  const amountAt = (charged: boolean, roomOfLine: number): number => {
    const fx = weaponFixture(STRIKER, strikerRow.rank, strikerRow.form);
    const far = Math.max(fx.state.view.w, fx.state.view.h);
    const foe = still(fx, -forward(fx).x * far, 0);
    if (charged) foe.status['shock'] = { until: Number.MAX_SAFE_INTEGER, from: fx.state.clock.tick, weapon: OWN_LINE };
    openBooks({ room: (weapon) => (weapon === OWN_LINE ? roomOfLine : Number.POSITIVE_INFINITY), paid: () => undefined });
    try {
      return hit(fireOf(fx), foe, rowSetting('w_greatsword_damage', strikerRow)).amount;
    } finally {
      openBooks(undefined);
    }
  };

  it('room for half of the gain: the hit lands with half of the gain added', () => {
    const bare = amountAt(false, Number.POSITIVE_INFINITY);
    const gain = amountAt(true, Number.POSITIVE_INFINITY) - bare;
    // The premise: the charge of the line gains the hit when its ledger has the room.
    expect(gain).toBeGreaterThan(0);
    expect(amountAt(true, gain / 2)).toBeCloseTo(bare + gain / 2);
  });
});

/** What the ledgers were told one id dealt in an event. */
interface Told {
  weapon: DataId;
  dealt: number;
}

/**
 * The Greatsword's hit on a body under a charge of OWN_LINE where `shock`, under the Rot of ROT_LINE where
 * `rot`, every ledger with all the room there is: the amount sent, the health taken, and what the ledgers were
 * asked and told. `health`, where given, is the health the body is left before the hit.
 */
function struck(shock: boolean, rot: boolean, health?: number): { amount: number; dealt: number; asked: Asked[]; told: Told[] } {
  const fx = weaponFixture(STRIKER, strikerRow.rank, strikerRow.form);
  const far = Math.max(fx.state.view.w, fx.state.view.h);
  const foe = still(fx, -forward(fx).x * far, 0);
  if (rot) addRot({ ...fireOf(fx), id: ROT_LINE }, foe, settingNumber('status_rot_s'));
  if (shock) foe.status['shock'] = { until: Number.MAX_SAFE_INTEGER, from: fx.state.clock.tick, weapon: OWN_LINE };
  if (health !== undefined) foe.hp = health;
  const asked: Asked[] = [];
  const told: Told[] = [];
  openBooks({
    room: (weapon, held) => {
      asked.push({ weapon, held });
      return Number.POSITIVE_INFINITY;
    },
    paid: (weapon, dealt) => {
      told.push({ weapon, dealt });
    },
  });
  try {
    const got = hit(fireOf(fx), foe, rowSetting('w_greatsword_damage', strikerRow));
    return { amount: got.amount, dealt: got.dealt, asked, told };
  } finally {
    openBooks(undefined);
  }
}

describe('frame.ts l.867: what a line\'s Shock gains is held when the line of the Rot is asked its room', () => {
  // frame.ts l.1406 (Books): "`held` is the health of the same event that is spoken for already in the build's
  // ledger and not yet written"; BALANCE-build.md l.198: "Apply a mutation-owned Shock bonus first."
  it('a weapon\'s hit under one line\'s Shock and another\'s Rot: the Rot\'s line is asked with the Shock\'s gain held', () => {
    const gain = struck(true, false).amount - struck(false, false).amount;
    // The premise: the Shock gained the hit.
    expect(gain).toBeGreaterThan(0);
    const ofRot = struck(true, true).asked.filter((a) => a.weapon === ROT_LINE);
    expect(ofRot.map((a) => a.weapon)).toEqual([ROT_LINE]);
    expect(ofRot[0]!.held).toBeCloseTo(gain);
  });
});

describe('frame.ts l.870: a line\'s Rot gains on the hit as a line\'s Shock has raised it', () => {
  // BALANCE-build.md l.198: "Apply a mutation-owned Shock bonus first. Then add only the further HP gained by
  // [...] adding mutation Rot if none was live. Charge each increase to its contributing line."
  it('a weapon\'s hit under one line\'s Shock and another\'s Rot: the Rot\'s line is told its bonus of the shocked hit', () => {
    const bonus = settingNumber('status_rot_damage_taken');
    const bare = struck(false, false).amount;
    const shocked = struck(true, false).amount;
    // The premise: the Shock gained the hit.
    expect(shocked).toBeGreaterThan(bare);
    const { told } = struck(true, true);
    const of = (id: DataId): number[] => told.filter((t) => t.weapon === id).map((t) => t.dealt);
    expect(of(STRIKER).length).toBe(of(ROT_LINE).length);
    expect(of(ROT_LINE).length).toBeGreaterThan(0);
    // By the share of the weapon's own part, so that a body that took less than was sent reads the same.
    expect(of(ROT_LINE)[0]! / of(STRIKER)[0]!).toBeCloseTo((shocked / bare) * bonus);
  });
});

describe('frame.ts l.877: a line\'s own event that comes to nothing is not sent', () => {
  // frame.ts l.876: "A line's own event and a status's tick that come to nothing are not sent; a weapon's hit
  // always is." (BALANCE-build.md l.198: "Discard clipped damage, do not carry it forward.")
  /** A line's own event of the knight's whole health on a still body, the line's ledger with the room given. */
  const eventAt = (roomOfLine: number): { sent: number; dealt: number; killed: boolean } => {
    const fx = weaponFixture(STRIKER, strikerRow.rank, strikerRow.form);
    const far = Math.max(fx.state.view.w, fx.state.view.h);
    const foe = still(fx, -forward(fx).x * far, 0);
    const before = fx.hits.length;
    openBooks({ room: (weapon) => (weapon === OWN_LINE ? roomOfLine : Number.POSITIVE_INFINITY), paid: () => undefined });
    try {
      const got = deal(fx.state, fx.ctx, foe, { enemyId: foe.id, amount: fx.state.rider.maxHp, weapon: OWN_LINE, crit: false });
      return { sent: fx.hits.length - before, dealt: got.dealt, killed: got.killed };
    } finally {
      openBooks(undefined);
    }
  };

  it('no room in the line\'s ledger: no hit reaches the enemies; with the room, the one event does', () => {
    // The test's own counts: a ledger with no room left; no event sent and no health taken; the one event.
    const NO_ROOM = 0;
    const NOTHING = 0;
    const ONE_EVENT = 1;
    expect(eventAt(NO_ROOM)).toEqual({ sent: NOTHING, dealt: NOTHING, killed: false });
    // The premise: the same event is sent where its ledger has the room.
    expect(eventAt(Number.POSITIVE_INFINITY).sent).toBe(ONE_EVENT);
  });

  it('a weapon\'s tick of a status that comes to nothing is not sent; its hit of nothing is', () => {
    const NOTHING = 0;
    const ONE_EVENT = 1;
    const fx = weaponFixture(STRIKER, strikerRow.rank, strikerRow.form);
    const far = Math.max(fx.state.view.w, fx.state.view.h);
    const foe = still(fx, -forward(fx).x * far, 0);
    const before = fx.hits.length;
    deal(fx.state, fx.ctx, foe, { enemyId: foe.id, amount: NOTHING, weapon: STRIKER, crit: false, kind: 'status' });
    expect(fx.hits.length - before).toBe(NOTHING);
    deal(fx.state, fx.ctx, foe, { enemyId: foe.id, amount: NOTHING, weapon: STRIKER, crit: false });
    expect(fx.hits.length - before).toBe(ONE_EVENT);
  });
});

describe('frame.ts l.886: the ledgers are told the health the body took, each part by its share of what was sent', () => {
  // BALANCE-build.md l.198: "Do not add overkill, warded damage or phase-gated overflow to the ledgers"; the
  // PICK of frame.ts l.843: each part is written by the share of the sent amount the body took.
  it('a weapon\'s hit under a line\'s Rot on a body with half the health of the hit: the parts told sum to the health taken', () => {
    const fx = weaponFixture(STRIKER, strikerRow.rank, strikerRow.form);
    const { foe, amount, bonus } = rotted(fx);
    foe.hp = amount / 2;
    const sent = { enemyId: foe.id, amount, weapon: STRIKER, crit: false };
    const told: Told[] = [];
    openBooks({
      room: () => Number.POSITIVE_INFINITY,
      paid: (weapon, dealt) => {
        told.push({ weapon, dealt });
      },
    });
    let dealt: number;
    try {
      dealt = deal(fx.state, fx.ctx, foe, sent).dealt;
    } finally {
      openBooks(undefined);
    }
    // The premise: the body took less than was sent, and the Rot gained the hit.
    expect(dealt).toBe(amount / 2);
    expect(sent.amount).toBeGreaterThan(amount);
    const of = (id: DataId): number => told.filter((t) => t.weapon === id).reduce((sum, t) => sum + t.dealt, 0);
    expect(of(STRIKER) + of(ROT_LINE)).toBeCloseTo(dealt);
    expect(of(ROT_LINE)).toBeCloseTo((dealt * bonus) / (1 + bonus));
  });

  it('a weapon\'s hit under a line\'s Shock on a body with half the health of the hit: the Shock\'s line is told its share of the health taken', () => {
    const bare = struck(false, false).amount;
    const whole = struck(true, false).amount;
    const half = struck(true, false, whole / 2);
    // The premise: the Shock gained the hit, and the body took less than was sent.
    expect(whole).toBeGreaterThan(bare);
    expect(half.amount).toBe(whole);
    expect(half.dealt).toBe(whole / 2);
    const of = (id: DataId): number => half.told.filter((t) => t.weapon === id).reduce((sum, t) => sum + t.dealt, 0);
    expect(of(STRIKER) + of(OWN_LINE)).toBeCloseTo(half.dealt);
    expect(of(OWN_LINE)).toBeCloseTo((half.dealt * (whole - bare)) / whole);
  });
});

describe('frame.ts l.906: the kill of a made amount is noted as under Rot only where Rot stood on the body', () => {
  // BALANCE-build.md l.163: "On death of a truly Rotted enemy in range, apply one Rot to nearest living foes
  // around its corpse." The note of the kill says whether a Rot stood on the body when the amount was sent.
  /** The notes of the kill of a still body by a made amount of its whole health, under the Rot of ROT_LINE where `rot`. */
  const killedBySend = (rot: boolean): boolean[] => {
    const fx = weaponFixture(STRIKER, strikerRow.rank, strikerRow.form);
    const far = Math.max(fx.state.view.w, fx.state.view.h);
    const foe = still(fx, -forward(fx).x * far, 0);
    if (rot) addRot({ ...fireOf(fx), id: ROT_LINE }, foe, settingNumber('status_rot_s'));
    takeKills();
    try {
      expect(send(fireOf(fx), foe, foe.hp).killed).toBe(true);
      return killsNoted().map((k) => k.rotted);
    } finally {
      takeKills();
    }
  };

  it('no Rot on the body: its kill is noted as not under Rot; under a Rot: as under it', () => {
    expect(killedBySend(false)).toEqual([false]);
    expect(killedBySend(true)).toEqual([true]);
  });
});

describe('frame.ts l.910: a made amount is counted by weapon as the health the body took of it', () => {
  // frame.ts l.884 counts a hit so (deal: `credit(state, own, result.dealt)`); a return of LR78 "is counted by
  // weapon" (frame.ts l.901) the same way: no health the body had not is counted.
  it('a made amount of twice the body\'s health: the weapon is counted the body\'s health', () => {
    const fx = weaponFixture(STRIKER, strikerRow.rank, strikerRow.form);
    const far = Math.max(fx.state.view.w, fx.state.view.h);
    const foe = still(fx, -forward(fx).x * far, 0);
    const health = foe.hp;
    const counted = (): number => fx.state.stats.damageByWeapon[STRIKER] ?? 0;
    const before = counted();
    takeKills();
    try {
      const got = send(fireOf(fx), foe, health + health);
      // The premise: the body took its health and no more.
      expect(health).toBeGreaterThan(0);
      expect(got.dealt).toBe(health);
      expect(counted() - before).toBe(health);
    } finally {
      takeKills();
    }
  });
});

describe('frame.ts l.912: the answer of a made amount says what was sent and what the body took of it', () => {
  // frame.ts l.899 to l.901: a made amount is "sent as it stands", "it rolls nothing, takes no bonus".
  it('a made amount of twice the body\'s health: the health taken, the kill, the amount as its own basis, no crit', () => {
    const fx = weaponFixture(STRIKER, strikerRow.rank, strikerRow.form);
    const far = Math.max(fx.state.view.w, fx.state.view.h);
    const foe = still(fx, -forward(fx).x * far, 0);
    const health = foe.hp;
    const made = health + health;
    takeKills();
    try {
      expect(health).toBeGreaterThan(0);
      expect(send(fireOf(fx), foe, made)).toEqual({ dealt: health, killed: true, basis: made, amount: made, crit: false });
    } finally {
      takeKills();
    }
  });
});
