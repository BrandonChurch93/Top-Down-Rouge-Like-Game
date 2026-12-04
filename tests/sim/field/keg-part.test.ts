// The Powder Keg on a part of the enemies' own (contract 3A3, the Chime Caller's planted Chime-Staff), with
// the real field and the real enemies module: the two files the manager's BUILD-33, point 5, asks to agree.
// src/sim/contract/types.ts, EnemyForm 'part': "an enemies' part is aimed at and hit like the elite that
// holds it"; "enemies.damage hands the damage dealt to the holder's hand ... and never removes the part by
// `hp`; the holder's hp is not touched". BALANCE-build.md l.124: an elite takes one hit of
// min(max health x share, cap) by its pair of keg_large_hit_by_class.
// The stubbed twin, with both pairs side by side, is tests/sim/field/ground.test.ts ("a part on screen is
// never killed by a keg"); the boss's part in the real loop is tests/sim/field/keg-standard.test.ts.
// The part is planted as tests/sim/enemies/part.test.ts plants one: by enemies.spawn with its holder in
// `parent`. The holder stands out of the view, so that the keg asks nothing of it. No number typed.
import { describe, expect, it, vi } from 'vitest';
import type { SimEvent } from '../../../src/sim/contract/index';
import { bodyId, enemies } from '../../../src/sim/enemies/index';
import { PICKUP, field } from '../../../src/sim/field/index';
import { fieldFixture, tick } from './helpers';
import { TEST_LIMIT_MS } from '../rider/ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const TWO = 1 + 1;
/** The large bodies in the order of keg_large_hit_by_class's pairs (BALANCE-build.md l.124). */
const LARGE = ['elite', 'giant', 'boss', 'lord'];

describe('a keg on a part of the enemies\' own, the real field and the real enemies module (BUILD-33, point 5)', () => {
  it('one hit of the elite\'s pair on the part\'s own max health; no kill; the part and its holder as they were', () => {
    const f = fieldFixture({}, { enemies });
    const pairs = f.ctx.data.numbers('keg_large_hit_by_class');
    const share = pairs[LARGE.indexOf('elite') * TWO]!;
    const cap = pairs[LARGE.indexOf('elite') * TWO + 1]!;
    const body = bodyId(f.ctx.data, 'LA1', 'Brigand Crossbowman');
    const { x: cx, y: cy, w, h } = f.state.view;
    const edge = w / TWO / TWO;
    const spawn = (form: 'regular' | 'part', pos: { x: number; y: number }, parent?: number) =>
      enemies.spawn(f.state, f.ctx, { body, form, pos, hpMult: 1, hp: null, slot: -1, ...(parent === undefined ? {} : { parent }) });
    // The holder out of the view; its part and an ordinary body, the twin, in it.
    const holder = spawn('regular', { x: cx + w, y: cy + h });
    const part = spawn('part', { x: cx + edge, y: cy }, holder.id);
    const twin = spawn('regular', { x: cx - edge, y: cy });
    expect(part.form).toBe('part');
    expect(part.owner).toBe('enemies');
    expect(part.targetable).toBe(true);
    const before = { hp: part.hp, maxHp: part.maxHp, holderHp: holder.hp };
    expect(before.maxHp).toBeGreaterThan(0);
    f.ctx.takeEvents();
    field.place(f.state, f.ctx, { kind: 'pickup', pos: { x: 0, y: 0 }, pickup: PICKUP.keg, amount: 0 });
    tick(f);
    const events: SimEvent[] = f.ctx.takeEvents();
    const hits = events.filter((e): e is Extract<SimEvent, { type: 'enemyHit' }> => e.type === 'enemyHit');
    const killed = events.filter((e) => e.type === 'enemyKilled').map((e) => e.id);
    // The keg was a keg: the ordinary body on screen is killed, the holder out of the view is not.
    expect(killed).toEqual([twin.id]);
    // One hit on the part, of the elite's pair, on the part's own max health.
    expect(hits.map((e) => ({ id: e.id, weapon: e.weapon, amount: e.amount }))).toEqual([
      { id: part.id, weapon: PICKUP.keg, amount: Math.min(before.maxHp * share, cap) },
    ]);
    // "never removes the part by `hp`; the holder's hp is not touched".
    const after = f.state.enemies.find((e) => e.id === part.id);
    expect(after?.gone).toBe(false);
    expect(after?.hp).toBe(before.hp);
    expect(f.state.enemies.find((e) => e.id === holder.id)?.hp).toBe(before.holderHp);
  });
});
