// Ice-Spike Box-In, the Icebound Mortarman's (src/sim/boss/bombardier-la5.ts): a cluster the field raised no
// solid for says no solid. The mapper's row O1987 (the lead's ruling of Dec 8, 2026, 2:20 AM and 3:07 AM MT:
// "bombardier-la5.ts l.176 and l.208 are the boss roles builders; his pick YES (the absent key, as the
// five)"): the cluster's `solid` held minus one where the field has no `raise`, and at his death or a Rise
// again every cluster's `solid` was handed to the field's `lower` unread, that minus one too, as if it were an
// id of the field's. The plan's lines (game-plan/boss-cards/LA5-frostpeak-pass.md): l.80 "a solid cluster
// 1.0 L across ... at its ring centre"; ENEMIES-bosses.md l.161 "When a boss dies, everything it made is
// cleared at once".
// WHY IT IS A FAULT AND NO MATTER OF TASTE: the field's ids of its barriers lie UNDER zero, the first of a
// level minus one (src/sim/contract/types.ts, Barrier, THE SIGN OF THE ID; the lead's ruling of Dec 7, 2026,
// 1:43 PM MT), so the minus one that stood for "none" was the id of the level's first barrier, and the end
// lowered that barrier, whoever made it. No player meets it: the real field always has `raise` (STATED).
// What is held: with a field that raises, a cluster keeps the field's id of its solid, and the end lowers
// each such id once and nothing else (as before); with a field that has no `raise`, the cluster stands in
// the bag with no key `solid` at all, the end asks the field to lower nothing, and a barrier of another
// maker that stood before stands after.
// No number of the game is typed here: the places are the fixture's own.
import { describe, expect, it, vi } from 'vitest';
// THE TIME LIMIT of every test of this file, in milliseconds: a named number of the file's own (the lead's
// rule 1 of Dec 4, 2026, 1:22 AM MT). Its ground: a test rides the role's fixture, not the real loop.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });
import { solidCircle } from '../../../src/sim/contract/index';
import type { Vec } from '../../../src/sim/contract/index';
import { bombardier } from '../../../src/sim/boss/bombardier';
import type { BombardierAttack, BombardierKit, Keg } from '../../../src/sim/boss/bombardier';
import { boxInOwn, iceSpikeBoxIn } from '../../../src/sim/boss/bombardier-la5';
import { at, roleFixture } from './role-helpers';
import type { RoleFixture } from './role-helpers';

type F = RoleFixture<BombardierKit>;

/** Counts and stand-ins of the test: no number of the game. */
const NONE = 0;
const ONE = 1;
/** The attacks whose blast leaves a cluster (l.80 "Bo1, Bo2 or Bo3"). */
const LEAVES: readonly BombardierAttack[] = ['lob', 'roll', 'ring'];

/** The Mortarman with the Pass's signature, and the signature's seams asked by hand. */
function mortarman() {
  const sign = iceSpikeBoxIn();
  const f: F = roleFixture((frame) => bombardier(frame, [sign]), 'Bombardier', false, sign.land);
  const seams = sign.seams;
  const middle: Vec = { x: f.fight.ring!.x, y: f.fight.ring!.y };
  const shell = (where: Vec): Keg => ({ x: where.x, y: where.y, r: f.kit.lob.radiusL });
  return {
    f,
    /** A blast of each attack that leaves a cluster, each at a place of its own about the ring's middle. */
    bursts: () => LEAVES.forEach((attack, k) => seams.burst!(f.state, f.ctx, f.fight, f.body, { ...shell(at(middle, k, ONE)), attack, nth: NONE, hit: false, self: false, fell: [] })),
    ended: (why: 'rose' | 'died') => seams.ended!(f.state, f.ctx, f.fight, f.body, why),
  };
}

describe('Ice-Spike Box-In: a cluster with no solid of the field says none (row O1987)', () => {
  it('hold 1, a field that raises: each cluster keeps the id the field gave its solid, and his death or a Rise again lowers each of those ids once and nothing else', () => {
    for (const why of ['died', 'rose'] as const) {
      const m = mortarman();
      const field = m.f.ctx.modules.field;
      const given: number[] = [];
      const raise = field.raise!.bind(field);
      field.raise = (state, ctx, solid) => {
        const id = raise(state, ctx, solid);
        given.push(id);
        return id;
      };
      const lowered: unknown[] = [];
      const lower = field.lower!.bind(field);
      field.lower = (state, ctx, id, how) => {
        lowered.push(id);
        return lower(state, ctx, id, how);
      };
      m.bursts();
      const spikes = boxInOwn(m.f.fight).spikes;
      expect(spikes, why).toHaveLength(LEAVES.length);
      expect(spikes.map((s) => s.solid), why).toEqual(given);
      expect(given.every((id) => Number.isInteger(id)), why).toBe(true);
      expect(new Set(given).size, why).toBe(LEAVES.length);
      m.ended(why);
      expect(lowered, why).toEqual(given);
      expect(boxInOwn(m.f.fight).spikes, why).toEqual([]);
    }
  });

  it('hold 2, a field with no `raise`: each cluster stands in the bag with no key `solid` (no minus one in the place of an id), a plain value', () => {
    const m = mortarman();
    delete m.f.ctx.modules.field.raise;
    m.bursts();
    const spikes = boxInOwn(m.f.fight).spikes;
    expect(spikes).toHaveLength(LEAVES.length);
    for (const s of spikes) expect(Object.hasOwn(s, 'solid'), JSON.stringify(s)).toBe(false);
    expect(JSON.parse(JSON.stringify(spikes))).toEqual(spikes);
  });

  it('hold 3, a field with no `raise`: his death or a Rise again asks the field to lower nothing, the level\'s first barrier, another maker\'s, stands after as before, and the clusters are forgotten', () => {
    for (const why of ['died', 'rose'] as const) {
      const m = mortarman();
      const f = m.f;
      const field = f.ctx.modules.field;
      // The level's first barrier, of another maker, far from his clusters: a stand-in of the test.
      const ring = f.fight.ring!;
      const other = field.raise!(f.state, f.ctx, { shape: solidCircle(ring.x - ring.r, ring.y - ring.r, f.kit.lob.radiusL), until: f.state.clock.tick + FILE_MS, owner: 'field' });
      const stands = () => (f.state.field.barriers ?? []).some((b) => b.id === other);
      expect(stands(), why).toBe(true);
      delete field.raise;
      const lowered: unknown[] = [];
      const lower = field.lower!.bind(field);
      field.lower = (state, ctx, id, how) => {
        lowered.push(id);
        return lower(state, ctx, id, how);
      };
      m.bursts();
      expect(boxInOwn(m.f.fight).spikes, why).toHaveLength(LEAVES.length);
      m.ended(why);
      expect(lowered, why).toEqual([]);
      expect(stands(), why).toBe(true);
      expect(boxInOwn(m.f.fight).spikes, why).toEqual([]);
    }
  });
});
