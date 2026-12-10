// THE EVENT OF A HIT ON A LORD SAYS A TICK OF A STATUS (T51; the contract builder's row of Dec 6, 2026,
// 1:57 AM MT, on the lead's yes of Dec 5, 10:05 PM MT to the sound builder and his order to build of Dec 6,
// 1:48 AM MT).
//
// game-plan/SOUND.md l.166: "a status sound only when the status takes hold; no sound for a tick of damage".
// The contract (src/sim/contract/events.ts, enemyHit; hits.ts, hitKindTold): `kind` is the request's own word
// (EnemyHit.kind), on the event ONLY where it says 'status', absent on every blow, copied by whoever lands
// the hit by the one reading hitKindTold. The lords' frame lands the hits on a lord (frame.ts, emitHit): it
// is one of the three senders, and the sound's tests/sound/ticks.test.ts is green only with all three.
//
// One clause, one test:
//   1. BY THE DOOR, each of the eight lords (boss.damage): a request that says kind 'status' sends an event
//      with `kind: 'status'`; a request that says 'direct', 'area' or no kind sends an event with no key
//      `kind` at all; the rest of the event is what it was; the contract's guard (hitKindStrays) finds no stray;
//   2. ON THE REAL LOOP, Vane of LA1.10 with a Bleed and a Burn laid by the weapons' own words and the knight
//      holding no weapon: he is hit, and every hit on him is a tick and says so.
//
// No number of the game is typed here: every one is read from the data by its name.
import { describe, expect, it, vi } from 'vitest';
import { hitKindStrays } from '../../../../src/sim/contract/index';
import type { DataId, EnemyHit, EnemyHitResult, HitKind, SimEvent } from '../../../../src/sim/contract/index';
import { hasLord } from '../../../../src/sim/boss/lords/index';
import { VANE_LAND } from '../../../../src/sim/boss/lords/vane';
import { addBleed, addBurn } from '../../../../src/sim/weapons/frame';
import type { Fire } from '../../../../src/sim/weapons/frame';
import { TEST_WEAPON, enter, events, lordBody, lordFixture, own, until } from './helpers';
import type { LordFixture } from './helpers';
import { data, lordRide } from './union-ride';
import type { LordRide } from './union-ride';

/**
 * The limit of one test of this file on the machine's own clock, named (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT; O1000). Of the test alone: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

type HitEvent = Extract<SimEvent, { type: 'enemyHit' }>;

/** The lands that have a lord, as the registry answers: asked, not typed. */
const LANDS: number[] = [];
for (let land = 1; hasLord(land); land++) LANDS.push(land);

/** Every word of a hit's kind, by the type itself: tsc refuses this table when a word comes or goes. */
const WORDS: Record<HitKind, true> = { direct: true, area: true, status: true };
const KINDS = Object.keys(WORDS) as HitKind[];
/** The requests: each word, and a request that says none. */
const REQUESTS: { name: string; kind: Pick<EnemyHit, 'kind'> }[] = [{ name: 'no kind', kind: {} }, ...KINDS.map((kind) => ({ name: `kind '${kind}'`, kind: { kind } }))];

/** The keys an event of a hit always has (src/sim/contract/events.ts, enemyHit), with the tick the context stamps. */
const PLAIN = ['amount', 'crit', 'id', 'pos', 'tick', 'type', 'weapon'];
const keys = (e: HitEvent): string[] => Object.keys(e).sort();

function strike(f: LordFixture, kind: Pick<EnemyHit, 'kind'>): EnemyHitResult {
  const body = lordBody(f);
  return f.modules.boss.damage(f.state, f.ctx, body, { enemyId: body.id, amount: 1, weapon: TEST_WEAPON, crit: false, ...kind });
}

const BLEEDER = 'greatsword' as DataId;
const BURNER = 'fireball' as DataId;
const bleedS = data.number('status_bleed_s');
const burnS = data.number('status_burn_s');
const bleedMax = data.number('status_bleed_max_stacks');
const tickS = data.number('status_dot_tick_s');

function fireOf(r: LordRide, weapon: DataId): Fire {
  return { state: r.state, ctx: r.ctx, slot: r.slot, own: {}, id: weapon, key: weapon, prefix: 'w', now: r.state.clock.tick, d: r.state.build.derived, evolved: false };
}

describe("a hit on a lord's body: the event says a tick of a status, and nothing on a blow (SOUND.md l.166)", () => {
  it('the registry holds the eight lords', () => {
    expect(LANDS).toHaveLength(lordFixture().data.tables.levels.length);
  });

  for (const land of LANDS) {
    it(`1. land ${land}, by the door: kind 'status' is on the event where the request says it, and no key kind on a blow or on a request that says none`, () => {
      const f = lordFixture({ land });
      const body = enter(f);
      until(f, () => own(f).step === 'tell' && !own(f).shielded, 'a tell with no shield');
      for (const r of REQUESTS) {
        const before = events(f, 'enemyHit').length;
        const result = strike(f, r.kind);
        expect(result.dealt, r.name).toBeGreaterThan(0);
        const all = events(f, 'enemyHit');
        expect(all, r.name).toHaveLength(before + 1);
        const e = all[all.length - 1]!;
        const tick = r.kind.kind === 'status';
        expect(keys(e), r.name).toEqual([...PLAIN, ...(tick ? ['kind'] : [])].sort());
        expect('kind' in e ? e.kind : 'no key', r.name).toBe(tick ? 'status' : 'no key');
        expect(hitKindStrays(e), r.name).toBe(false);
        expect([e.id, e.weapon, e.crit, e.amount], r.name).toEqual([body.id, TEST_WEAPON, false, result.dealt]);
      }
    });
  }

  it('2. on the real loop, Vane with a Bleed and a Burn laid by the weapons\' own words and no weapon in the knight\'s hand: every hit on him is a tick and says so', () => {
    const r = lordRide(VANE_LAND, 1);
    const b = r.body();
    const before = r.events.filter((e) => e.type === 'enemyHit' && e.id === b.id).length;
    // A basis that the two statuses' whole lives do not carry to his gate: a share of what stands above it.
    const life = Math.max(r.ctx.ticks(bleedS), r.ctx.ticks(burnS)) + r.ctx.ticks(tickS);
    const basis = b.hp / life / bleedMax / life;
    addBleed(fireOf(r, BLEEDER), b, basis, bleedS, bleedMax);
    addBurn(fireOf(r, BURNER), b, basis);
    expect({ bleed: b.status['bleed'] !== undefined, burn: b.status['burn'] !== undefined }).toEqual({ bleed: true, burn: true });
    for (let i = 0; i < life; i++) r.step();
    const hits = r.events.filter((e): e is HitEvent => e.type === 'enemyHit' && e.id === b.id).slice(before);
    const by = (weapon: DataId) => hits.filter((e) => e.weapon === weapon);
    console.log(`LORD HIT KIND, Vane on the real loop, ${life} ticks: hits on him ${hits.length} (of ${BLEEDER} ${by(BLEEDER).length}, of ${BURNER} ${by(BURNER).length}); with kind 'status' ${hits.filter((e) => 'kind' in e && e.kind === 'status').length}; strays ${hits.filter(hitKindStrays).length}; phase ${r.own().phase}`);
    expect(by(BLEEDER).length).toBeGreaterThan(0);
    expect(by(BURNER).length).toBeGreaterThan(0);
    expect(hits.filter((e) => !('kind' in e) || e.kind !== 'status')).toEqual([]);
    expect(r.state.build.weapons).toEqual([]);
  });
});
