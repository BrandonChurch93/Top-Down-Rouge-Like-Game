import '../ui/fit/limit-loop';
import { expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { strings } from '../../src/data/text';
import { ruleKey, stayTicks } from '../../src/ui/binders/land_rules';
import { RESUME } from '../../src/ui/binders/title';
import { composed, SEED, windowOf } from './helpers';

it('finishes the first Blackwood rule after an interrupted Resume before spending its flag', async () => {
  const saves = createSaves({ door: memoryDoor() });
  await saves.open();
  await saves.changeAccount(a => {
    a.rides = 10;
    a.clears.LA1 = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  });
  let shown = false;
  const options = { window: windowOf('wide'), seed: SEED, saves, landRuleShown: () => shown };
  const first = createCore(options);
  first.rideAt('LA2.1', true);
  first.steer(1, 0);
  first.step();
  first.steer(0, 0);
  for (let i = 0; i < 60000 && first.screen().id !== 'land_rules'; i++) {
    if (first.state()!.run.overlay) first.act('run.card.tool_skip');
    first.step();
  }
  expect(first.screen().moment).toBe('land_rule_la2');
  const away = first.away()!;
  await saves.leave(away.state, away.why);
  const core = createCore(options);
  core.onLandAsk = () => {};
  core.act(RESUME);
  expect(core.asking()).toBe(true);
  core.away();
  core.landAnswer(true);
  expect(core.screen().id).toBe('pause');
  const key = ruleKey(2);
  expect(saves.account().first_ride).not.toContain(key);
  core.act('run.pause.resume');
  core.step();
  const state = core.state()!;
  const late = state.clock.tick + stayTicks() + 1;
  for (let i = 0; i < stayTicks() * 4 && (state.clock.tick < late || state.run.overlay); i++) {
    if (core.state()!.run.overlay) core.act('run.card.tool_skip');
    core.step();
  }
  expect(state.clock.tick).toBeGreaterThanOrEqual(late);
  expect(core.screen().moment).toBe('land_rule_la2');
  const words = composed(core).items.flatMap(i => i.kind === 'text' && i.alpha > 0 ? [i.text] : []);
  expect(words).toContain(strings['run.hud.land_rule_la2']);
  expect(saves.account().first_ride).not.toContain(key);
  const visibleAt = state.clock.tick;
  shown = true;
  for (let i = 0; i < stayTicks() * 3 && !saves.account().first_ride.includes(key); i++) {
    if (core.state()!.run.overlay) core.act('run.card.tool_skip');
    core.step();
  }
  await saves.retry();
  expect(state.clock.tick - visibleAt).toBe(stayTicks());
  expect(saves.account().first_ride.filter(k => k === key)).toEqual([key]);
}, 240_000);
