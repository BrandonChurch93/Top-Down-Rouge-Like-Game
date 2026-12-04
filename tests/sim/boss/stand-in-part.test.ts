// A beat played in the place of a PART of a kit card (index.ts, stoodFor; role.ts, Role.cardOf): the roles'
// agent's ask of Dec 3, 2026, 6:20 PM MT and the mapper's row O834. The Skylord's loop has a joint at the
// Rookery Call's strike end whose word is `recovery` (LA4-scorched-wastes.md l.124 "wingbeat takeoff", l.128):
// a signature's takeoff laid there stands in the place of the Call's recovery. `recovery` is no attack of
// the kit, so the frame found no card for it and said nothing: the Call's recovery, which the data's sound
// triggers key (the Great Roc's "Rookery Call|recovery", cues.tsv B183), was silent. The role's own word,
// `cardOf`, gives the card of such a word.
//
// The signature is the test's own, in the place of the land's (the land's own file moves to this joint only
// after this rev). Its one length is the body's own radius and its one time the kit's recovery: no number of
// the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { SOUND_KEY_JOIN, soundTriggers } from '../../../src/data/index';
import type { Signature } from '../../../src/sim/boss/role';
import { skylordKit, skylordOwn } from '../../../src/sim/boss/skylord';
import type { SkylordSeams } from '../../../src/sim/boss/skylord';
import type { SimEvent } from '../../../src/sim/contract/index';
import { bossBody, bossFixture, enter, tick } from './helpers';
import type { BossFixture } from './helpers';
import { fightOf } from './role-helpers';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own, and none stands on vitest's own). The tests play the boss's fixture,
 * not the real loop. No number of the game.
 */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

type Real = typeof import('../../../src/sim/boss/skylord-la4');
type Beat = Extract<SimEvent, { type: 'attackBeat' }>;

/** The test's switch and what its signature did: the ticks it laid its takeoff on, and the land it plays in. */
const lift = vi.hoisted(() => ({ on: false, laid: [] as number[], land: 0 }));

vi.mock('../../../src/sim/boss/skylord-la4', async (load) => {
  const real = await (load as () => Promise<Real>)();
  const was = real.buckTheDowndraft();
  lift.land = was.land;
  const mine: Signature<SkylordSeams> = {
    land: was.land,
    role: was.role,
    name: 'the takeoff of the test',
    key: 'test.takeoff',
    seams: {
      // The wingbeats: no danger mark, no tell and no strike of its own; its recovery is its whole time, in
      // the place of the Call's recovery.
      beat(state, ctx, _fight, body, joint) {
        if (!lift.on || joint.last !== 'call' || joint.next !== 'recovery') return null;
        lift.laid.push(state.clock.tick);
        return {
          name: 'the takeoff of the test',
          marks: [{ shape: { kind: 'circle', x: body.pos.x, y: body.pos.y, r: body.radius }, class: null }],
          clearOf: null, tellS: 0, strikeS: 0, recoveryS: skylordKit(ctx.data, was.land).call.recoveryS, openS: 0,
          instead: true, by: body.id, face: null, helpers: null,
        };
      },
    },
  };
  return { ...real, buckTheDowndraft: () => mine };
});

/** The land's Skylord through its first loop, the rider standing: every beat said under the Call's name, and the Call's name. */
function firstLoop(on: boolean): { f: BossFixture; call: string; said: (Beat & { at: number })[] } {
  lift.on = on;
  lift.laid.length = 0;
  const where = fightOf('Skylord', false, lift.land);
  const f = bossFixture({ level: where.level });
  enter(f, where.fight);
  const call = skylordKit(f.ctx.data, where.land).call.name;
  const said: (Beat & { at: number })[] = [];
  const limit = f.ctx.ticks(f.data.number('level_length_s'));
  for (let i = 0; i < limit && skylordOwn(f.state.boss!).loop < 1; i++) {
    const from = f.ctx.events.length;
    tick(f);
    for (const e of f.ctx.events.slice(from)) if (e.type === 'attackBeat' && e.attack === call) said.push({ ...e, at: f.state.clock.tick });
  }
  expect(skylordOwn(f.state.boss!).loop, 'the first loop was played').toBe(1);
  return { f, call, said };
}

describe('a beat in the place of a part of a kit card: the Skylord\'s takeoff at the Rookery Call\'s recovery', () => {
  it('the control: with no beat at the joint the Call is told, struck and its recovery said, once each', () => {
    const { said } = firstLoop(false);
    expect(lift.laid).toEqual([]);
    expect(said.map((s) => s.beat)).toEqual(['tell', 'strike', 'recovery']);
  });

  it('with the takeoff laid there the Call\'s recovery is still said, once, in the takeoff, on the body, under the key the data\'s sound triggers ask', () => {
    const plain = firstLoop(false).said;
    const { f, call, said } = firstLoop(true);
    expect(lift.laid).toHaveLength(1);
    const laidAt = lift.laid[0]!;
    // The same beats as with no takeoff, and no tell or strike said twice.
    expect(said.map((s) => s.beat)).toEqual(plain.map((s) => s.beat));
    const rec = said.filter((s) => s.beat === 'recovery');
    expect(rec).toHaveLength(1);
    const body = bossBody(f);
    expect(rec[0]).toMatchObject({ id: body.id, body: body.body, attack: call, hazard: -1 });
    // In the takeoff: from the tick it was laid, within the first loop's longer tell and its recovery.
    const kit = skylordKit(f.ctx.data, lift.land);
    expect(rec[0]!.at).toBeGreaterThanOrEqual(laidAt);
    expect(rec[0]!.at).toBeLessThanOrEqual(laidAt + f.ctx.ticks(f.data.number('boss_first_loop_extra_tell_s') + kit.call.recoveryS));
    // The data asks it of this body (the takeoff's boom).
    const key = [body.body, call, 'recovery'].join(SOUND_KEY_JOIN);
    const asked = Object.values(soundTriggers.cues).flat().filter((l) => l.trigger === 'attackBeat').map((l) => l.key);
    expect(asked).toContain(key);
  });
});
