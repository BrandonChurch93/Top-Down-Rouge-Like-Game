// A helper's child stands in a lord's cap of helpers and lives a helper's life.
// game-plan/ENEMIES-lords.md l.41: "Per-phase live caps below include any helper subspawn, but never ordinary
// waves"; "At cap, summon none; if one place remains, use the first named entry"; "Failed summons still show
// their pose and recover"; "Remove at lord_helper_lifetime_s = 9.0 s after emergence".
// game-plan/ENEMIES-behaviours.md l.699: a fight's helpers, "including anything those helpers spawn"; the
// enemies' module bears the child of a helper as a helper (src/sim/enemies/index.ts, form 'helper').
// kit/addenda/017-the-bodies-a-cap-counts.md, rule 3: "A helper cap that is not held as built is a fault".
// The lead's word of Dec 4, 2026, 1:30 AM MT: "Either the count reads the state's bodies as the role bosses'
// does, or one test holds the fact". As the data stands none of a lord's helpers bears a child (Battering
// Rammer, Dire Wolf, Gloam Hound), so the child is put here by hand, as the enemies' module would bear it: a
// body of form 'helper' the lord did not call.
//
// The lords of lands 1 to 4 who call helpers: Castellan Vane (V6) and the Horned Warden (W4), both in their
// second phase. Every number is read from the data by its name.
import { describe, expect, it, vi } from 'vitest';
import type { Enemy, SimEvent } from '../../../../src/sim/contract/index';
import { lordHelpers } from '../../../../src/sim/boss/lords/numbers';
import { enter, events, kit, lordFixture, own, toGate, toPhase, until } from './helpers';
import type { LordFixture } from './helpers';
import { inRange } from './lord-suite';

/**
 * The limit of one test of this file on the machine's own clock, named (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT; O1000). Of the test alone: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

type Beat = Extract<SimEvent, { type: 'enemyBeat' }>;

/** The card that calls, by the land: "V6 calls them" (l.57), "W4 adds up to two" (l.135). */
const CALL: Record<number, string> = { 1: 'V6', 2: 'W4' };

const live = (f: LordFixture): Enemy[] => f.state.enemies.filter((e) => e.form === 'helper' && !e.gone);

/** A child of a helper, as the enemies' module bears it: a helper the lord did not call, inside his ring. */
function child(f: LordFixture, n: number): Enemy {
  const ring = f.state.boss!.ring!;
  const side = n % 2 === 0 ? 1 : -1;
  const e = f.modules.enemies.spawn(f.state, f.ctx, {
    body: lordHelpers(f.data, f.land)!.body, form: 'helper', pos: { x: ring.x + side * ring.r / 2, y: ring.y + ring.r / 2 }, hpMult: 1, hp: null, slot: -1,
  });
  f.calls.spawned.pop();
  return e;
}

/** The fight in its second phase, before the call. */
function second(land: number): LordFixture {
  const f = lordFixture({ land });
  enter(f);
  toPhase(f, 2);
  expect(live(f)).toHaveLength(0);
  return f;
}

describe('a helper\'s child stands in the lord\'s cap of helpers (ENEMIES-lords.md l.41; addendum 017, rule 3)', () => {
  for (const land of [1, 2]) {
    const cap = lordHelpers(lordFixture({ land }).data, land)!.cap;

    it(`land ${land}: with one child on the field the call brings out the room that is left, and never more helpers stand than the cap`, () => {
      const f = second(land);
      child(f, 0);
      let most = 0;
      until(f, () => { inRange(f); most = Math.max(most, live(f).length); return f.calls.spawned.length > 0; }, 'the call lands a helper');
      expect(f.calls.spawned).toHaveLength(cap - 1);
      expect(live(f)).toHaveLength(cap);
      // To the end of the helpers' life: on no tick more than the cap.
      until(f, () => { inRange(f); most = Math.max(most, live(f).length); return live(f).length === 0; }, 'the helpers are gone');
      expect(most).toBe(cap);
    });

    it(`land ${land}: with the cap full of children the call summons none and still shows its pose and recovers`, () => {
      const f = second(land);
      for (let i = 0; i < cap; i += 1) child(f, i);
      const seen: string[] = [];
      until(f, () => {
        inRange(f);
        const o = own(f);
        if (o.card === CALL[land] && !seen.includes(o.step)) seen.push(o.step);
        expect(live(f).length).toBeLessThanOrEqual(cap);
        return seen.includes('recovery') && o.card !== CALL[land];
      }, 'the call card is through its recovery');
      // The children still lived at the call: it was a call at the cap, not a call into an empty field.
      expect(live(f)).toHaveLength(cap);
      expect(seen).toEqual(expect.arrayContaining(['tell', 'strike', 'recovery']));
      expect(f.calls.spawned).toHaveLength(0);
    });

    it(`land ${land}: a helper that bears a child as it steps out: the call ends at the cap, whatever the lord's own list knows`, () => {
      const f = second(land);
      // The enemies' module of this test bears one child with the first helper the lord calls, inside the
      // lord's own step: his list cannot know it before his next step, the state does.
      const spawn = f.ctx.modules.enemies.spawn;
      let borne: Enemy | null = null;
      f.ctx.modules.enemies.spawn = (state, ctx, request) => {
        const e = spawn(state, ctx, request);
        if (borne === null && request.form === 'helper') {
          borne = spawn(state, ctx, { ...request, pos: { x: request.pos.x, y: request.pos.y + e.radius * 2 } });
          f.calls.spawned.pop();
        }
        return e;
      };
      until(f, () => { inRange(f); return f.calls.spawned.length > 0; }, 'the call lands a helper');
      expect(borne).not.toBeNull();
      expect(f.calls.spawned).toHaveLength(cap - 1);
      expect(live(f)).toHaveLength(cap);
      until(f, () => { inRange(f); expect(live(f).length).toBeLessThanOrEqual(cap); return live(f).length === 0; }, 'the helpers are gone');
    });

    it(`land ${land}: a child lives a helper's life: it is taken off lord_helper_lifetime_s after it emerged, faded and said, no kill`, () => {
      const f = second(land);
      const e = child(f, 0);
      expect(e.spawnTick).toBe(f.state.clock.tick);
      until(f, () => { inRange(f); return f.calls.removed.some((r) => r.id === e.id); }, 'the child is taken off');
      expect(f.state.clock.tick - e.spawnTick).toBe(f.ctx.ticks(kit(f).helperLifeS));
      expect(f.calls.removed.find((r) => r.id === e.id)).toEqual({ id: e.id, how: 'faded' });
      expect(events(f, 'enemyBeat').filter((b: Beat) => b.beat === 'helperRemoved' && b.id === e.id)).toHaveLength(1);
      expect(f.calls.killed).toHaveLength(0);
    });

    it(`land ${land}: a child cannot hit, as a called helper cannot: no contact, and held from the tick the lord first sees it`, () => {
      const f = second(land);
      const e = child(f, 0);
      e.contact = true;
      until(f, () => own(f).helpers.some((h) => h.id === e.id), 'the lord counts the child');
      expect(e.contact).toBe(false);
      expect(e.holdAttackUntil).toBeGreaterThan(f.state.clock.tick);
      expect(e.stunUntil).toBeLessThanOrEqual(f.state.clock.tick);
    });

    it(`land ${land}: at a gate the child goes with the helpers`, () => {
      const f = second(land);
      const e = child(f, 0);
      until(f, () => { inRange(f); return f.calls.spawned.length > 0; }, 'the call lands a helper');
      const ids = live(f).map((h) => h.id).sort((a, b) => a - b);
      expect(ids).toContain(e.id);
      toGate(f);
      expect(f.calls.removed.map((r) => r.id).sort((a, b) => a - b)).toEqual(ids);
      expect(live(f)).toHaveLength(0);
    });
  }
});
