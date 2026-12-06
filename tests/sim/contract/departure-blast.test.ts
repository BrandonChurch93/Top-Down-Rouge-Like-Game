// Departure.blast (the lead's ruling of Dec 5, 2026, 8:29 AM MT, on the one answer of the enemies' builder
// and the scene's; the words agreed with the enemies' builder, 8:55 AM MT): one optional key on the record
// of a body that perished at its own LIVE blast (the Sapper), the ticks of the card's strike and recovery,
// so that the scene keeps an item at the place. Absent on every other leaving. No number is typed: the
// ticks are the state's clock and the Sapper's own card's seconds, read from the data.
import { describe, expect, it } from 'vitest';
import { attackCard, settingNumber } from '../../../src/data/index';
import { blastStrays, hashState, makeFixture, noteDeparture } from '../../../src/sim/contract/index';
import type { Departure, Enemy, Fixture } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

/** The Sapper's card (the enemies' builder's word: the blast's strike_s and recovery_s). */
const CARD = attackCard('behaviours', 'Lit Fuse, Sapper');
const STRIKE_S = CARD.strike_s!;
const RECOVERY_S = CARD.recovery_s!;

function body(f: Fixture): Enemy {
  return f.modules.enemies.spawn(f.state, f.ctx, { body: 'none', form: 'regular', pos: f.state.rider.pos, hpMult: settingNumber('revive_health'), hp: null, slot: -1 });
}

/** A leaving of this tick with the blast's two ticks as the Sapper's owner writes them from its card. */
function leave(f: Fixture, strikeS: number = STRIKE_S, recoveryS: number = RECOVERY_S): Departure {
  const record = noteDeparture(f.state, body(f), false, null);
  const strikeUntil = f.state.clock.tick + f.ctx.ticks(strikeS);
  record.blast = { strikeUntil, recoverUntil: strikeUntil + f.ctx.ticks(recoveryS) };
  return record;
}

describe('Departure.blast: the strike and the recovery of a body that perished at its own live blast', () => {
  it('a leaving that is no blast carries no key: the record is what it was', () => {
    const f = makeFixture({});
    const record = noteDeparture(f.state, body(f), true, null);
    expect('blast' in record).toBe(false);
    expect(blastStrays(record)).toBe(false);
  });

  it('the owner writes the two ticks on the record it was given back; it stands in state.departed as written', () => {
    const f = makeFixture({});
    const record = leave(f);
    expect(f.state.departed.at(-1)).toBe(record);
    expect(record.blast!.strikeUntil).toBe(f.state.clock.tick + f.ctx.ticks(STRIKE_S));
    expect(record.blast!.recoverUntil).toBe(record.blast!.strikeUntil + f.ctx.ticks(RECOVERY_S));
    expect(blastStrays(record)).toBe(false);
  });

  it('the ticks are read as every Until: the leaving\'s tick, then the strike\'s end, then the recovery\'s; another order strays', () => {
    const f = makeFixture({});
    const record = leave(f);
    const { strikeUntil, recoverUntil } = record.blast!;
    // A strike and a recovery of no length are no stray: the three ticks may be one.
    record.blast = { strikeUntil: record.tick, recoverUntil: record.tick };
    expect(blastStrays(record)).toBe(false);
    // The recovery ends before the strike: a stray.
    record.blast = { strikeUntil: recoverUntil, recoverUntil: strikeUntil };
    expect(blastStrays(record)).toBe(strikeUntil !== recoverUntil);
    // The strike ends before the body left: a stray.
    record.tick = strikeUntil + 1;
    record.blast = { strikeUntil, recoverUntil: record.tick };
    expect(blastStrays(record)).toBe(true);
  });

  it('the key is state: the hash moves with it and with each of its ticks, and a leaving without it hashes as before', () => {
    const plain = makeFixture({});
    noteDeparture(plain.state, body(plain), false, null);
    const again = makeFixture({});
    noteDeparture(again.state, body(again), false, null);
    expect(hashState(again.state)).toBe(hashState(plain.state));
    const withBlast = makeFixture({});
    const record = leave(withBlast);
    const first = hashState(withBlast.state);
    expect(first).not.toBe(hashState(plain.state));
    record.blast = { strikeUntil: record.blast!.strikeUntil, recoverUntil: record.blast!.recoverUntil + 1 };
    const second = hashState(withBlast.state);
    expect(second).not.toBe(first);
    record.blast = { strikeUntil: record.blast.strikeUntil + 1, recoverUntil: record.blast.recoverUntil };
    expect(hashState(withBlast.state)).not.toBe(second);
  });
});
