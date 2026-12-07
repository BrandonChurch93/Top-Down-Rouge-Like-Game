// The two hands by which a signature says a ground among its fight's grounds and takes it out
// (src/sim/boss/grounds.ts; the contract's BossFight.grounds, kit/REQUESTS.md R26): the list's form as the
// contract's guard holds it (groundStrays): the key absent where no ground is shown, an id said once.
// The numbers of the grounds below are the test's own (places and ticks of no game).
import { describe, expect, it } from 'vitest';
import { groundAt, hideGround, showGround } from '../../../src/sim/boss/grounds';
import { groundStrays } from '../../../src/sim/contract/index';
import type { BossFight, FightGround } from '../../../src/sim/contract/index';

/** A fight that carries nothing but what the hands touch. */
function fight(): BossFight {
  return {} as BossFight;
}

function line(id: number, kind: string): FightGround {
  return { id, kind, shape: { kind: 'capsule', x0: id, y0: 0, x1: id, y1: 1, r: 0 }, since: 1, until: 9 };
}

describe('a signature\'s grounds, written (grounds.ts)', () => {
  it('a ground shown joins the list\'s end; one shown again under its id stands in its own place', () => {
    const f = fight();
    expect('grounds' in f).toBe(false);
    showGround(f, line(0, 'a'));
    showGround(f, line(1, 'b'));
    expect(f.grounds!.map((g) => [g.id, g.kind])).toEqual([[0, 'a'], [1, 'b']]);
    showGround(f, line(0, 'c'));
    expect(f.grounds!.map((g) => [g.id, g.kind])).toEqual([[0, 'c'], [1, 'b']]);
    expect(groundStrays(f, 1)).toEqual([]);
  });

  it('the ground of an id is found to change its state by, and none where none of that id stands', () => {
    const f = fight();
    expect(groundAt(f, 0)).toBeUndefined();
    showGround(f, line(0, 'a'));
    const g = groundAt(f, 0)!;
    g.state = 'turned';
    g.stateSince = 2;
    expect(f.grounds![0]).toEqual({ ...line(0, 'a'), state: 'turned', stateSince: 2 });
    expect(groundAt(f, 1)).toBeUndefined();
    expect(groundStrays(f, 2)).toEqual([]);
  });

  it('a ground taken out leaves the others in their order; the key goes with the last, and no empty list is ever left', () => {
    const f = fight();
    showGround(f, line(0, 'a'));
    showGround(f, line(1, 'b'));
    showGround(f, line(2, 'c'));
    hideGround(f, 1);
    expect(f.grounds!.map((g) => g.id)).toEqual([0, 2]);
    hideGround(f, 0);
    expect(f.grounds!.map((g) => g.id)).toEqual([2]);
    expect(groundStrays(f, 1)).toEqual([]);
    hideGround(f, 2);
    expect('grounds' in f).toBe(false);
  });

  it('taking out an id that does not stand changes nothing and makes no key', () => {
    const f = fight();
    hideGround(f, 0);
    expect('grounds' in f).toBe(false);
    showGround(f, line(0, 'a'));
    const list = f.grounds;
    hideGround(f, 5);
    expect(f.grounds).toBe(list);
    expect(f.grounds!.length).toBe(1);
  });
});
