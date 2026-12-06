// The Skylord's fallen block says WHAT it is (T49: src/sim/contract/types.ts, Barrier.what and BARRIER_WHATS,
// "'block', the Skylord's fallen block (ENEMIES-bosses.md l.444)"; modules.ts, BarrierAsk.what: "what it is,
// a word of BARRIER_WHATS (types.ts); the field copies it onto the barrier"; the lead's ask of Dec 5, 2026,
// 4:11 PM MT, on the capture builder's finding at LA1.4, by the pattern of the lords' LORD 47). The maker is
// the Skylord's role (src/sim/boss/skylord.ts, raiseBlock): every barrier it raises is a fallen block.
//
// One clause, one test:
//   1. the round block's barrier carries the word from the tick it lies;
//   2. a land's long block carries it too;
//   3. a block laid again to a dive's end carries it again, and the end of its first barrier is told once,
//      with the word, as lowered;
//   4. a block whose time is over: its end is told once with the word;
//   5. a dive that ends against the block: its end is told once with the word, as shattered (types.ts,
//      BARRIER_ENDS: "'shattered': its owner had it taken off and says it broke ... LA1-borderland-keep.md
//      l.122, a dive that ends against the block \"crashes into it, the block shatters\"");
//   6. no stored ride (replays/, judged/) starts in a level with a Skylord's fight: the word, which is
//      written into the state, is written in none of them.
//
// What the field does with the word (the copy at the raise, the telling at an end) is the field's and the
// contract's stub's, and their own tests hold it; here the role's ask is held through the stub.
// Every expected number is read from the data by its name.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
// THE TIME LIMIT of every test of this file, in milliseconds: a named number of the file's own (the lead's
// rule 1 of Dec 4, 2026, 1:22 AM MT). Its ground: five tests ride a fixture and one reads the carried rides.
// No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });
import { bossCards } from '../../../src/data/index';
import { BARRIER_WHATS } from '../../../src/sim/contract/index';
import type { Barrier, ReplayFile, SimEvent, Vec } from '../../../src/sim/contract/index';
import { skylord, skylordOwn } from '../../../src/sim/boss/skylord';
import type { Block, SkylordKit } from '../../../src/sim/boss/skylord';
import { stoneOnStone } from '../../../src/sim/boss/skylord-la1';
import { data } from '../integration/bed';
import { events, hazardById, rideTo, roleFixture, tick, until, untilPhase } from './role-helpers';
import type { RoleFixture } from './role-helpers';

type F = RoleFixture<SkylordKit>;
type Ended = Extract<SimEvent, { type: 'barrierEnded' }>;

const WORD = 'block';
const landsWith = (ending: string) => Object.keys(bossCards)
  .filter((code) => (bossCards[code] ?? []).some((c) => c.role === 'Skylord' && c.settings.some((s) => s.endsWith(ending))))
  .map((code) => Number(code.replace('LA', '')));
const LONG = landsWith('.drop.obstacle_length_L');

const own = (f: F) => skylordOwn(f.fight);
const n = (f: F, name: Parameters<F['data']['number']>[0]) => f.data.number(name);
const far = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);
const barriers = (f: F): Barrier[] => f.state.field.barriers ?? [];
const ended = (f: F) => events(f, 'barrierEnded') as Ended[];
const plain = (land?: number): F => {
  const f = roleFixture(skylord, 'Skylord', false, land);
  f.answer = () => true;
  return f;
};
/** The Gargoyle: the Skylord's role with the Keep's signature, whose dive ends against a block. */
const gargoyle = (): F => roleFixture((frame) => skylord(frame, [stoneOnStone()]), 'Skylord', false);

/** The first Block Drop on the ring's middle, to the tick its block lies. */
function dropped(f: F): Block {
  rideTo(f, { x: f.fight.ring!.x, y: f.fight.ring!.y });
  untilPhase(f, 'flight');
  expect(own(f).blocks).toHaveLength(1);
  return own(f).blocks[0]!;
}

/** The place a body's length and a little more behind a block, seen from the Skylord. */
function behind(f: F, block: Block): Vec {
  const d = far(block, f.body.pos);
  const gap = block.r + n(f, 'rider_body_radius_L') + n(f, 'way_out_clear_L');
  return { x: block.x + ((block.x - f.body.pos.x) / d) * gap, y: block.y + ((block.y - f.body.pos.y) / d) * gap };
}

/** The rider behind the block through the flight, so that the Swoop's lane locks through it; `during` runs on each tick of the flight. */
function bait(f: F, block: Block, during: () => void = () => {}) {
  until(f, () => {
    if (own(f).phase !== 'flight') return true;
    rideTo(f, behind(f, block));
    during();
    return false;
  }, 'the flight ends');
  expect(own(f).phase).toBe('tell');
  expect(own(f).attack).toBe('swoop');
  return hazardById(f, own(f).hazard);
}

describe('the Skylord\'s fallen block says what it is (T49, Barrier.what)', () => {
  it('1. the round block\'s barrier carries the word block, a word of the contract\'s list, from the tick it lies', () => {
    expect(BARRIER_WHATS).toContain(WORD);
    const f = plain();
    const block = dropped(f);
    expect(barriers(f)).toHaveLength(1);
    expect(barriers(f)[0]!.id).toBe(block.solid);
    expect(barriers(f)[0]!.what).toBe(WORD);
  });

  it('2. a land\'s long block carries the word too', () => {
    expect(LONG.length).toBeGreaterThan(0);
    for (const land of LONG) {
      const f = plain(land);
      const block = dropped(f);
      expect(block.hx).toBeDefined();
      expect(barriers(f).map((b) => b.what), `land ${land}`).toEqual([WORD]);
    }
  });

  it('3. a block laid again to a dive\'s end carries the word again, and the end of its first barrier is told once, with the word, as lowered', () => {
    const f = gargoyle();
    const live = dropped(f);
    const first = live.solid;
    // The block's time is over one tick after the flight: its solid is laid again to the dive's end at the lock.
    const short = own(f).until + 1;
    bait(f, structuredClone(live), () => { live.until = short; });
    expect(own(f).stop).toBe(live.id);
    expect(barriers(f)).toHaveLength(1);
    expect(barriers(f)[0]!.id).not.toBe(first);
    expect(barriers(f)[0]!.what).toBe(WORD);
    expect(ended(f)).toHaveLength(1);
    expect(ended(f)[0]!).toMatchObject({ id: first, how: 'lowered', what: WORD });
  });

  it('4. a block whose time is over: its end is told once, with the word', () => {
    const f = plain();
    const block = dropped(f);
    const solid = block.solid;
    const until_ = block.until;
    expect(ended(f)).toHaveLength(0);
    until(f, () => f.state.clock.tick >= until_, 'the block\'s life');
    tick(f);
    expect(own(f).blocks.some((b) => b.id === block.id)).toBe(false);
    expect(ended(f)).toHaveLength(1);
    expect(ended(f)[0]!).toMatchObject({ id: solid, what: WORD });
    // The role says no word of its own at this end.
    expect(ended(f)[0]!.how).not.toBe('shattered');
  });

  it('5. a dive that ends against the block: its end is told once, with the word, as shattered', () => {
    const f = gargoyle();
    const live = dropped(f);
    bait(f, structuredClone(live));
    expect(own(f).stop).toBe(live.id);
    const solid = live.solid;
    const before = ended(f).length;
    until(f, () => own(f).phase === 'perch', 'the crash');
    expect(own(f).crashed).toBe(true);
    expect(own(f).blocks).toEqual([]);
    expect(barriers(f)).toEqual([]);
    const told = ended(f).slice(before);
    expect(told).toHaveLength(1);
    expect(told[0]!).toMatchObject({ id: solid, how: 'shattered', what: WORD });
  });

  it('6. no stored ride starts in a level with a Skylord\'s fight: the word is written into none of them', () => {
    const root = path.resolve(__dirname, '../../..');
    const stored = ['replays', 'judged'].flatMap((folder) => {
      const full = path.join(root, folder);
      if (!fs.existsSync(full)) return [];
      return fs.readdirSync(full).filter((name) => name.endsWith('.json')).sort().map((name) => ({
        name: `${folder}/${name}`,
        file: JSON.parse(fs.readFileSync(path.join(full, name), 'utf8')) as ReplayFile,
      }));
    });
    // There are stored rides to speak of, and the data holds levels with a Skylord's fight.
    expect(stored.length).toBeGreaterThan(0);
    const f = plain();
    expect(data.level(f.state.meta.start.level).fights.some((x) => x.row.role === 'Skylord')).toBe(true);
    const withSkylord = stored.filter((s) => data.level(s.file.start.level).fights.some((x) => x.row.role === 'Skylord'));
    expect(withSkylord.map((s) => s.name)).toEqual([]);
  });
});
