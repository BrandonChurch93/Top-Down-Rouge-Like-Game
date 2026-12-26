// A single real Hook cannot test several placements between the boss's two looks,
// or distinguish a site-only exception from a blanket cut on other tell shapes.
import { expect, it } from 'vitest';
import { levels, SOUND_KEY_JOIN, soundTriggerLines, views } from '../../../src/data/index';
import { sayRuleTells } from '../../../src/sim/boss/beats';
import { addHazard, hashState } from '../../../src/sim/contract/index';
import type { Hazard, LevelId, SimEvent } from '../../../src/sim/contract/index';
import { hostOf } from '../../../src/sim/enemies/index';
import { SNAG_GIANT, SNAG_RULE, snags } from '../../../src/sim/enemies/lands/la2';
import { bossFixture, enter } from './helpers';

type Beat = Extract<SimEvent, { type: 'attackBeat' }>;
const FAR = 40;

function giant() {
  for (const land of levels) for (const lv of land.levels) {
    const fight = lv.fights.findIndex((f) => (f.cardName ?? f.who) === SNAG_GIANT);
    if (fight < 0) continue;
    const f = bossFixture({ level: `LA${land.number}.${lv.level}` as LevelId });
    const body = enter(f, fight);
    const { state, ctx } = f;
    const stood = new Set(state.hazards.map((h) => h.id));
    return { state, ctx, body, say() {
      const start = ctx.events.length;
      const before = hashState(state);
      sayRuleTells(state, ctx, body, stood);
      expect(hashState(state)).toBe(before);
      return ctx.events.slice(start).filter((e): e is Beat => e.type === 'attackBeat').map((e) => e.hazard);
    } };
  }
  throw new Error(`Missing ${SNAG_GIANT}`);
}

it('two real rule placements in one batch each speak once, in order, without their paired rests', () => {
  const { state, ctx, body, say } = giant();
  // The first fight's land with the later cap, as in enemies/briar-snags.test.ts.
  state.meta.level = { ...state.meta.level, level: views.landRuleTargets.levels.from };
  const host = hostOf(state, ctx);
  const first = state.hazards.length;
  for (const x of [-FAR, FAR]) {
    snags.ended!(state, ctx, host, body, { at: { x, y: FAR }, dir: { x: 0, y: 1 }, card: 'Giant Hook', blocked: false });
  }
  const laid = state.hazards.slice(first);
  const patches = laid.filter((h) => h.effect === 'slow');
  expect(patches).toHaveLength(2);
  const ids = patches.map((h) => h.id);
  expect(laid.filter((h) => h.own['rest'] === true).map((h) => h.own['of'])).toEqual(ids);
  expect(say()).toEqual(ids);
});

it('raw zero, no mark, a point, equal times or a different keyed attack do not alone make a site', () => {
  const { state, ctx, body, say } = giant();
  const other = soundTriggerLines('B111')[0]!.key.split(SOUND_KEY_JOIN)[1]!;
  const endAt = state.clock.tick + 2;
  const point = { kind: 'circle' as const, r: 0, x: FAR, y: FAR };
  const neutral: Omit<Hazard, 'id'> = {
    attack: SNAG_RULE, class: 'Graze', owner: 'enemies', ownerId: body.id, phase: 'tell',
    raw: 0, effect: 'none', once: true, shape: point, liveAt: endAt, endAt, own: {},
  };
  const controls = [
    addHazard(state, { ...neutral, shape: { ...point, r: body.radius } }),
    addHazard(state, { ...neutral, liveAt: endAt - 1 }),
    addHazard(state, { ...neutral, effect: 'slow', share: ctx.data.number('BriarSpeedShare') }),
    addHazard(state, { ...neutral, attack: other }),
  ];
  expect(say()).toEqual(controls.map((h) => h.id));
});
