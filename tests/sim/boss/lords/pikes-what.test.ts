// A lord's solid prop says WHAT it is (T49: src/sim/contract/types.ts, Barrier.what and BARRIER_WHATS,
// "'pikes', a lord's solid prop (ENEMIES-lords.md l.87)"; modules.ts, BarrierAsk.what: "said by its maker in
// the ask"; the contract builder's words of Dec 5, 2026, 11:13 AM MT: "each maker its what"; the lead's yes of
// 2:39 PM MT). The maker is the lords' frame (frame.ts, standProp): V3's two pike rows are the one solid prop
// a lord stands today.
//
// One clause, one test:
//   1. each row's barrier carries the word 'pikes' from the lock, on the fixture's field;
//   2. and on the real field's raise, with the tick of its raise;
//   3. the word rides the rows when the tips landed on the knight;
//   4. the end of each row is told with the word: at the recovery's end, by the frame's own lower;
//   5. and at a gate;
//   6. no stored ride (replays/, judged/) starts in a level with a lord's fight: the word, which is written
//      into the state, is written in none of them.
//
// Nothing of the game is typed here: the card's numbers are the plan's own lines (plan-lords.ts).
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { BARRIER_WHATS } from '../../../../src/sim/contract/index';
import type { Barrier, ReplayFile } from '../../../../src/sim/contract/index';
import { field } from '../../../../src/sim/field/index';
import { enter, events, lordFixture, own, rideTo, tick, toGate, toPhase, until, untilStep, view } from './helpers';
import type { LordFixture } from './helpers';
import { take } from './plan-lords';

/**
 * The limit of one test of this file on the machine's own clock, named (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT; O1000). Of the test alone: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const V3 = 'V3. Pike Wall, Castellan Vane';
const [gap] = take(V3, 'When', 'leaving a NUM L gap at the center');
const WORD = 'pikes';

const barriers = (f: LordFixture): Barrier[] => f.state.field.barriers ?? [];
const ended = (f: LordFixture) => events(f, 'barrierEnded');

/** Vane at the first tick of V3's tell. `real`: the field's own raise and lower laid over the stub's. */
function told(with_: { real?: boolean; rider?: boolean } = {}): LordFixture {
  const f = lordFixture({ rider: with_.rider === true });
  if (with_.real) {
    const mine = f.ctx.modules.field as { raise?: typeof field.raise; lower?: typeof field.lower };
    mine.raise = field.raise;
    mine.lower = field.lower;
  }
  enter(f);
  toPhase(f, 2);
  expect(own(f)).toMatchObject({ phase: 2, step: 'tell', card: 'V3' });
  expect(barriers(f)).toHaveLength(0);
  return f;
}

/** Run to the first tick the rows stand at, and give that tick. */
function toRows(f: LordFixture): number {
  until(f, () => view(f).props.length > 0, 'the rows stand');
  expect(own(f)).toMatchObject({ step: 'strike', card: 'V3' });
  return f.state.clock.tick;
}

describe('a lord\'s solid prop says what it is: Barrier.what (T49)', () => {
  it('1. each pike row\'s barrier carries the word `pikes` from the lock', () => {
    expect(BARRIER_WHATS).toContain(WORD);
    const f = told();
    toRows(f);
    expect(barriers(f)).toHaveLength(2);
    expect(barriers(f).map((b) => b.what)).toEqual([WORD, WORD]);
    // ... and keeps it on every tick it stands.
    while (barriers(f).length > 0) {
      expect(barriers(f).map((b) => b.what)).toEqual([WORD, WORD]);
      tick(f);
    }
    expect(own(f).step).not.toBe('recovery');
  });

  it('2. on the real field\'s raise each row carries the word, and the tick of its raise', () => {
    const f = told({ real: true });
    const lock = toRows(f);
    expect(barriers(f)).toHaveLength(2);
    for (const b of barriers(f)) expect(b).toMatchObject({ class: 'barrier', owner: 'boss', what: WORD, from: lock });
    // The prop of the lord's view names its barrier: the word is read off the field's barrier of that id.
    for (const p of view(f).props) expect(barriers(f).find((b) => b.id === p.barrier)?.what).toBe(WORD);
  });

  it('3. the word rides both rows when the tips landed on the knight', () => {
    const f = told({ real: true, rider: true });
    const ring = f.state.boss!.ring!;
    rideTo(f, { x: ring.x + gap! / 2 + 1, y: ring.y });
    toRows(f);
    expect(events(f, 'riderHit')).toHaveLength(1);
    expect(barriers(f).map((b) => b.what)).toEqual([WORD, WORD]);
  });

  it('4. at the recovery\'s end each row\'s end is told once with the word, as lowered (the frame\'s own lower)', () => {
    const f = told({ real: true });
    toRows(f);
    const ids = barriers(f).map((b) => b.id).sort();
    untilStep(f, 'recovery', 'V3');
    expect(ended(f)).toHaveLength(0);
    until(f, () => own(f).step !== 'recovery', 'the recovery ends');
    expect(barriers(f)).toHaveLength(0);
    expect(ended(f).map((e) => e.id).sort()).toEqual(ids);
    for (const e of ended(f)) expect(e).toMatchObject({ how: 'lowered', what: WORD });
    untilStep(f, 'tell');
    expect(ended(f)).toHaveLength(2);
  });

  it('5. a gate takes the rows off: each end is told once with the word', () => {
    const f = told({ real: true });
    toRows(f);
    const ids = barriers(f).map((b) => b.id).sort();
    toGate(f);
    expect(own(f).step).toBe('break');
    expect(barriers(f)).toHaveLength(0);
    expect(ended(f).map((e) => e.id).sort()).toEqual(ids);
    for (const e of ended(f)) expect(e).toMatchObject({ how: 'lowered', what: WORD });
  });

  it('6. no stored ride starts in a level with a lord\'s fight: the word is written into none of them', () => {
    const root = path.resolve(__dirname, '../../../..');
    const stored = ['replays', 'judged'].flatMap((folder) => {
      const full = path.join(root, folder);
      if (!fs.existsSync(full)) return [];
      return fs.readdirSync(full).filter((n) => n.endsWith('.json')).sort().map((n) => ({
        name: `${folder}/${n}`,
        file: JSON.parse(fs.readFileSync(path.join(full, n), 'utf8')) as ReplayFile,
      }));
    });
    // There are stored rides to speak of.
    expect(stored.length).toBeGreaterThan(0);
    // The levels of the plan's table whose row holds a lord's fight (helpers.ts, lordLevel reads the same row).
    const f = lordFixture();
    const lordLevels = f.data.tables.levels.flatMap((land) =>
      land.levels.filter((l) => l.fights.some((x) => x.lord === true)).map((l) => `LA${land.number}.${l.level}`));
    expect(lordLevels.length).toBeGreaterThan(0);
    expect(lordLevels).toContain(f.state.meta.start.level);
    const withLord = stored.filter((s) => lordLevels.includes(s.file.start.level));
    expect(withLord.map((s) => s.name)).toEqual([]);
  });
});
