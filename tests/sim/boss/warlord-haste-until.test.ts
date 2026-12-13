// Row O3603 (the keeper's), the writer's half of R142 (kit/REQUESTS.md; the lead's pr289 (2) of Dec 13, 2026,
// 4:59 AM MT, and pr291 (3)): the Warlord writes the contract's word `Enemy.hasteUntil` (row O3597,
// src/sim/contract/types.ts, beside `rallyUntil`) on the guards its Rallying Roar hastes.
//
// THE PLAN (game-plan/ENEMIES-bosses.md l.502, card W2, Strike): "Every guard it passes takes a pale gold rim
// glow (an on-body buff cue, to be drawn; never the danger colour) and moves one speed step faster (Walk to
// Run, Run to Sprint) for 5.0 s (`warlord.roar_haste_s` = 5.0). It does not stack: a guard already hasted has
// its 5.0 s started again".
// THE WORD (types.ts, `hasteUntil?: Tick`): "a boss's haste stands on this body until this tick, for the pale
// gold rim of the body's picture. Absent = none. Written by the boss that hastes its helpers, on each of
// them; started again, the one tick is written anew."
//
// WHAT IS ASKED, one clause a test:
// - before a gust has passed it, a guard holds no such word (not a 0, not an undefined: the word is absent);
// - on the tick the gust's front passes a guard, the word stands on it: that tick and the plan's
//   `warlord.roar_haste_s` more;
// - a guard the front has not reached yet holds none, while others hold theirs;
// - a guard already hasted holds its old tick until the front passes it, and from then the one tick anew.
//   A PICK OF THIS TEST, named: the older haste is laid into the bag by the test (as warlord.test.ts lays it)
//   and must stand on the body one tick later. That holds the writer to write from the bag on every tick; a
//   writer that wrote only at the passing would be red there. UNDO: a first Roar played in place of the bag.
//   WHICH GUARD (set right after the first ride on the cure, Dec 13, 2026: the first guard of the list is not
//   in the gust's reach on this bed, so the front never passed it): the guard a Roar's front passes LAST,
//   read from a first fixture ridden through the same Roar; it stands ahead of the front the longest, and the
//   test counts the ticks of the strike on which it is asked there;
// - the word stands through the last tick of the haste (the tick before the one it names);
// - on the tick it names it is absent again;
// - A PICK OF THIS TEST, named: when the Warlord dies the word is taken off every guard. The plan names no
//   haste that outlives its Warlord; two of its lines stand beside the pick: l.111, "When the boss dies its
//   helpers fade with it, as ash", and l.161, "When a boss dies, everything it made is cleared at once". The
//   contract's close of O3597 (src/sim/contract/README.md) takes the word off "where the bag forgets the
//   haste"; a dead Warlord's bag is kept by nobody, so a word left on would stand unkept. In this fixture
//   the guards still stand after the death (the frame fades them, not the role), so the test counts them.
//   UNDO: the test out; the word then stands on a guard until the frame fades it.
//
// WHICH TICK THE FRONT PASSES A GUARD is read from the role's bag (`passed`), as tests/sim/boss/warlord.test.ts
// reads it, where that passing is held to the plan (the gust's length tick for tick, the nearer the sooner).
// The tick EXPECTED on the body is the plan's: the tick of the passing and `warlord.roar_haste_s`, read from
// the data, never the bag's own `until`.
//
// THE LIMIT OF THIS FILE, named: the word on the body alone. NOT HELD HERE: the speed step (the todo of
// warlord.test.ts, "a hasted guard moves one speed step faster"); the rim's picture (the bodies' builder's);
// the world item and the scene that carry the word; "Other buffs (the banner's glow) are separate and both
// apply"; a haste a stagger took (`noHaste`, held on the bag by tests/sim/boss/beat.test.ts).
import { describe, expect, it, vi } from 'vitest';
// THE TIME LIMIT of every test of this file, in milliseconds: a named number of the file's own (the lead's
// rule 1 of Dec 4, 2026: no test file stands on vitest's own 5,000). Its ground: each test rides one role
// fixture through less than two loops, well under a second alone; a whole run on two cores has made a file
// many times slower. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });
import type { Enemy } from '../../../src/sim/contract/index';
import { warlord, warlordOwn } from '../../../src/sim/boss/warlord';
import type { WarlordKit } from '../../../src/sim/boss/warlord';
import { roleFixture, tick, until, untilPhase } from './role-helpers';
import type { RoleFixture } from './role-helpers';

type F = RoleFixture<WarlordKit>;

const fixture = (): F => roleFixture(warlord, 'Warlord', false);
const own = (f: F) => warlordOwn(f.fight);
/** The ticks of the plan's haste (l.502, `warlord.roar_haste_s`), read from the data. */
const hasteTicks = (f: F): number => f.ctx.ticks(f.data.number('warlord.roar_haste_s'));
/** The guards that stand. */
const guards = (f: F): Enemy[] => f.state.enemies.filter((e) => e.form === 'helper' && !e.gone);
const guard = (f: F, id: number): Enemy => f.state.enemies.find((e) => e.id === id)!;
/** The word is absent: no key of that name on the body (an `undefined` laid on it would be a key). */
const bare = (e: Enemy): boolean => !('hasteUntil' in e);

/** A Roar's strike played to its end: for each guard the front passed, the tick it did. */
function roar(f: F, each?: (passedAt: Map<number, number>) => void): Map<number, number> {
  untilPhase(f, 'strike', 'roar');
  const passedAt = new Map<number, number>();
  while (own(f).phase === 'strike') {
    for (const id of own(f).passed) if (!passedAt.has(id)) passedAt.set(id, f.state.clock.tick);
    each?.(passedAt);
    tick(f);
  }
  expect(passedAt.size, 'guards the front passed').toBeGreaterThan(0);
  return passedAt;
}

describe('row O3603, R142: the Warlord writes the tick its haste stands until on the guards its Roar hastes (l.502)', () => {
  it('before a gust has passed it, a guard holds no such word', () => {
    const f = fixture();
    untilPhase(f, 'tell', 'roar');
    expect(guards(f).length).toBeGreaterThan(0);
    expect(guards(f).filter((e) => !bare(e)).map((e) => e.id)).toEqual([]);
    // Through the whole tell: nothing is hasted before the release.
    while (own(f).phase === 'tell') {
      tick(f);
      if (own(f).phase === 'tell') expect(guards(f).filter((e) => !bare(e)).map((e) => e.id)).toEqual([]);
    }
  });

  it('on the tick the front passes a guard the word stands on it: that tick and warlord.roar_haste_s more', () => {
    const f = fixture();
    const haste = hasteTicks(f);
    const read: { id: number; until: number | undefined }[] = [];
    const want: { id: number; until: number }[] = [];
    roar(f, (passedAt) => {
      for (const [id, at] of passedAt) {
        if (at !== f.state.clock.tick) continue;
        read.push({ id, until: guard(f, id).hasteUntil });
        want.push({ id, until: at + haste });
      }
    });
    expect(read).toEqual(want);
  });

  it('a guard the front has not reached yet holds none, while a guard it has passed holds its own', () => {
    const f = fixture();
    let both = 0;
    const wrong: number[] = [];
    roar(f, (passedAt) => {
      const ahead = guards(f).filter((e) => !passedAt.has(e.id));
      if (ahead.length === 0 || passedAt.size === 0) return;
      both += 1;
      for (const e of ahead) if (!bare(e)) wrong.push(e.id);
    });
    expect(both, 'ticks of the strike with a guard passed and a guard still ahead of the front').toBeGreaterThan(0);
    expect(wrong).toEqual([]);
    expect(guards(f).filter((e) => !bare(e)).length, 'guards that hold the word at the strike\'s end').toBeGreaterThan(0);
  });

  it('a guard already hasted holds its old tick until the front passes it, and from then the one tick anew (it does not stack)', () => {
    // WHICH guard: the one a Roar's front passes last, read from a first fixture ridden through the same
    // Roar (the head of this file).
    const old = [...roar(fixture())].sort((a, b) => a[1] - b[1]).pop()![0];
    const f = fixture();
    untilPhase(f, 'tell', 'roar');
    const haste = hasteTicks(f);
    expect(guards(f).map((e) => e.id), 'the guard stands on this fixture too').toContain(old);
    // It is hasted already, by an older roar (laid in the bag as warlord.test.ts lays it): its time runs out
    // only after this Roar's strike, so the front finds it hasted.
    const before = f.state.clock.tick + haste;
    own(f).hasted.push({ id: old, until: before });
    tick(f);
    expect(guard(f, old).hasteUntil, 'the old haste on the body').toBe(before);
    let ahead = 0;
    const passedAt = roar(f, (at) => {
      if (at.has(old)) return;
      ahead += 1;
      expect(guard(f, old).hasteUntil, 'the old haste, before the front').toBe(before);
    });
    expect(ahead, 'ticks of the strike on which the guard hasted before stood ahead of the front').toBeGreaterThan(0);
    expect(passedAt.has(old), 'the front passed the guard hasted before').toBe(true);
    expect(passedAt.get(old)! + haste).toBeGreaterThan(before);
    expect(guard(f, old).hasteUntil, 'the one tick, anew').toBe(passedAt.get(old)! + haste);
  });

  it('the word stands through the last tick of the haste, the tick before the one it names', () => {
    const f = fixture();
    const haste = hasteTicks(f);
    const [id, at] = [...roar(f)][0]!;
    until(f, () => f.state.clock.tick === at + haste - 1, 'the last tick of the haste');
    expect(guard(f, id).gone, 'the guard stands').toBe(false);
    expect(guard(f, id).hasteUntil).toBe(at + haste);
  });

  it('on the tick it names the word is absent again: no 0 and no undefined is left on the body', () => {
    const f = fixture();
    const haste = hasteTicks(f);
    const [id, at] = [...roar(f)][0]!;
    until(f, () => f.state.clock.tick === at + haste - 1, 'the last tick of the haste');
    expect(bare(guard(f, id)), 'the word is absent before its tick: on the last tick of the haste').toBe(false);
    tick(f);
    expect(f.state.clock.tick).toBe(at + haste);
    expect(bare(guard(f, id)), 'the word is absent on the tick it named').toBe(true);
  });

  it('A PICK, named above: the Warlord dies, and the word is taken off every guard', () => {
    const f = fixture();
    roar(f);
    expect(guards(f).filter((e) => !bare(e)).length, 'guards that hold the word when the Warlord dies').toBeGreaterThan(0);
    f.role.died!(f.state, f.ctx, f.fight, f.body);
    expect(guards(f).filter((e) => !bare(e)).map((e) => e.id)).toEqual([]);
  });
});
