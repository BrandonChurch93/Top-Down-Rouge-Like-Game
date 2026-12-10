// BossFight.entryMarks (the lead's yes of Dec 5, 2026, 11:11 AM MT, on the scene's line of 8:30 AM MT: it
// reads own.warlord.marks and own.skylord.marks and a giant's own bag, "a need of a contract word"; the
// name told to the boss's builders at 11:13 AM MT): the entry marks of a call on the ring's wall, with the
// ticks of the call as a hazard has them (from, liveAt, endAt), written by the boss module while the call
// is told and shown and taken off after it. Absent: no call is told. The form alone is held here; the
// writing is the boss's builders'. No number of the game is typed.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { entryMarksOf, entryMarksStray, hashState, makeFixture } from '../../../src/sim/contract/index';
import type { BossFight, EntryMarks, Fixture } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');
const BODY = settingNumber('rider_body_radius_L');
const A_WHILE_S = settingNumber('victory_settle_s');

/** A fight as the stub boss makes one at a level's first fight. */
function fightOf(f: Fixture): BossFight {
  const fight: BossFight = {
    fight: 0, last: true, card: '', enemyId: -1, stage: 'warning', warningUntil: f.state.clock.tick, ring: null, open: false, openUntil: f.state.clock.tick, own: {},
  };
  f.state.boss = fight;
  return fight;
}

/** A call's marks: two points, the tell from this tick, the strike after it. */
function call(f: Fixture): EntryMarks {
  const at = f.state.rider.pos;
  const from = f.state.clock.tick;
  const liveAt = from + f.ctx.ticks(A_WHILE_S);
  return { marks: [{ x: at.x + BODY, y: at.y }, { x: at.x - BODY, y: at.y }], from, liveAt, endAt: liveAt + f.ctx.ticks(A_WHILE_S) };
}

describe('BossFight.entryMarks: the entry marks of a call on the ring\'s wall', () => {
  it('a fight that tells no call carries no key: the reader gives null and nothing strays', () => {
    const f = makeFixture({});
    const fight = fightOf(f);
    expect('entryMarks' in fight).toBe(false);
    expect(entryMarksOf(fight)).toBeNull();
    expect(entryMarksStray(fight)).toBe(false);
    expect(entryMarksOf(null)).toBeNull();
  });

  it('the reader gives the marks as the boss wrote them, the same array and the same ticks', () => {
    const f = makeFixture({});
    const fight = fightOf(f);
    const told = call(f);
    fight.entryMarks = told;
    expect(entryMarksOf(fight)).toBe(told);
    expect(entryMarksOf(fight)!.marks).toHaveLength(told.marks.length);
    expect(entryMarksStray(fight)).toBe(false);
  });

  it('the ticks are read as a hazard\'s: the tell\'s start, then its end, then the marks\' end; a call of no strike is no stray, another order is', () => {
    const f = makeFixture({});
    const fight = fightOf(f);
    const told = call(f);
    // A role's call: the helpers step in as the tell ends, the marks go with it.
    fight.entryMarks = { ...told, endAt: told.liveAt };
    expect(entryMarksStray(fight)).toBe(false);
    fight.entryMarks = { ...told, liveAt: told.from, endAt: told.from };
    expect(entryMarksStray(fight)).toBe(false);
    fight.entryMarks = { ...told, liveAt: told.endAt, endAt: told.liveAt };
    expect(entryMarksStray(fight)).toBe(told.liveAt !== told.endAt);
    fight.entryMarks = { ...told, from: told.liveAt + 1 };
    expect(entryMarksStray(fight)).toBe(true);
  });

  it('the key is taken off on the tick endAt: with the world\'s tick given, marks whose end that tick has reached stray; before their end they do not', () => {
    const f = makeFixture({});
    const fight = fightOf(f);
    const told = call(f);
    fight.entryMarks = told;
    // A state between two steps holds the tick last stepped (the loop moves the clock first, step 2): the
    // state of the tick endAt is the first with no key, as it is the first with no hazard of the call.
    const last = told.endAt - 1;
    expect(told.liveAt).toBeLessThanOrEqual(last);
    for (const tick of [told.from, told.liveAt, last]) expect([tick, entryMarksStray(fight, tick)]).toEqual([tick, false]);
    expect(entryMarksStray(fight, told.endAt)).toBe(true);
    expect(entryMarksStray(fight, told.endAt + 1)).toBe(true);
    // Asked with no tick, the form alone is judged, as before.
    expect(entryMarksStray(fight)).toBe(false);
    // A role's call: the key goes on the tick its helpers step in, and stands on every tick of the tell.
    fight.entryMarks = { ...told, endAt: told.liveAt };
    expect(entryMarksStray(fight, told.liveAt - 1)).toBe(false);
    expect(entryMarksStray(fight, told.liveAt)).toBe(true);
    // A fight that tells no call strays at no tick.
    delete fight.entryMarks;
    expect(entryMarksStray(fight, told.endAt)).toBe(false);
    expect(entryMarksStray(null, told.endAt)).toBe(false);
  });

  it('the sentence beside the key says on which tick it is taken off, by a hazard\'s own form, and when a call is given up', () => {
    const text = fs.readFileSync(path.join(ROOT, 'src/sim/contract/types.ts'), 'utf8');
    const at = text.indexOf('  entryMarks?: EntryMarks;');
    expect(at, 'the line of entryMarks in src/sim/contract/types.ts').toBeGreaterThan(-1);
    const said = text.slice(text.lastIndexOf('/**', at), at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/\s+/g, ' ').trim();
    for (const bound of [
      'taken off (the key deleted) in the boss module\'s own step of the tick `endAt`',
      'as a hazard is spent on its `endAt` and taken out in that tick\'s clean-up',
      'no state after that step holds the key',
      'a state holds it only while `endAt` is ahead of the world\'s tick',
      'a state between two steps holds the tick last stepped',
      'A role\'s call (`endAt` equal to `liveAt`) loses it on the tick its helpers step in',
      'A call given up before its end (a Rise again, the death, the fight\'s end) loses it at once, on that tick',
      'never empty, never null',
    ]) expect(said, bound).toContain(bound);
  });

  it('the key is state: the hash moves with it, with a mark and with a tick, and a fight without it hashes as before', () => {
    const plain = makeFixture({});
    fightOf(plain);
    const again = makeFixture({});
    fightOf(again);
    expect(hashState(again.state)).toBe(hashState(plain.state));
    const said = makeFixture({});
    const fight = fightOf(said);
    fight.entryMarks = call(said);
    const first = hashState(said.state);
    expect(first).not.toBe(hashState(plain.state));
    fight.entryMarks.marks[0] = { x: fight.entryMarks.marks[0]!.x + BODY, y: fight.entryMarks.marks[0]!.y };
    const second = hashState(said.state);
    expect(second).not.toBe(first);
    fight.entryMarks.endAt += 1;
    expect(hashState(said.state)).not.toBe(second);
  });
});
