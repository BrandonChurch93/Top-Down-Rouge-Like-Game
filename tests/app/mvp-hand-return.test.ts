import '../ui/fit/limit-loop';
import { expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { RESUME_CARD } from '../../src/ui/binders/main_menu';
import { RESUME } from '../../src/ui/binders/resume_panel';
import { MAIN_MENU } from '../../src/ui/binders/title';
import { handLimit, presentHand, SEED, toHand, windowOf } from './helpers';
import { browser, turn } from './save/web';

async function firstHand() {
  const web = browser(), tab = web.tab();
  const store = new Map<string, string>();
  const saves = createSaves({ door: memoryDoor(store), tabs: tab.tabs });
  await saves.open();
  const options = { window: windowOf('wide'), seed: SEED, handMoment: true };
  const core = createCore({ ...options, saves });
  toHand(core);
  const state = core.state()!, hand = state.run.overlay;
  if (hand?.kind !== 'hand') throw new Error('Expected the first Level Up hand');
  for (let i = 0; i < handLimit() && core.ui().handMoment?.name === 'entrance'; ++i) core.step();
  await saves.retry(); // Finish only the checkpoint for the open hand.
  return { web, tab, store, saves, options, core, state, hand };
}

it('keeps the paid Reroll and its new cards when focus loss pauses the same step', async () => {
  const { web, tab, store, core, state, hand } = await firstHand();
  const before = state.charges.reroll;
  const cards = structuredClone(hand.cards);
  expect(core.act('run.card.tool_reroll')).toBe('input');
  core.focusLost();
  core.step();
  expect(state.run.pause).not.toBeNull();
  expect(state.charges.reroll).toBe(before - 1);
  expect(hand.cards).not.toEqual(cards);
  tab.freeze();
  await turn();
  const disk = new Map(store);
  tab.end();
  const fresh = createSaves({ door: memoryDoor(disk), tabs: web.tab().tabs });
  const { run } = await fresh.open();
  if (run.kind !== 'ready') throw new Error('Expected a resumable hand');
  expect(run.state.charges.reroll).toBe(before - 1);
  expect(run.state.run.overlay).toMatchObject({ kind: 'hand', cards: hand.cards, op: hand.op });
  expect(run.state.run.pause).toEqual(state.run.pause);
});

it.each(['complete', 'blur', 'hide', 'mid-choice'] as const)('keeps the first Level Up pick across close and Resume (%s)', async (exit) => {
  const { web, tab, store, saves, options, core, state, hand } = await firstHand();
  const row = presentHand(core).controls.find(c => c.id === 'card:0' && c.enabled && !c.unseen)!;
  const item = hand.cards[0]!.item;
  expect(item).not.toBeNull();
  const rank = 1 + ([...state.build.weapons, ...state.build.relics].find(slot => slot.item === item)?.rank ?? 0);
  expect(core.handRest(row)).toBe(true);
  expect(core.handLift()).toBe('tap');
  expect(core.act(row.id)).toBe('input');
  if (exit === 'complete') {
    for (let i = 0; i < handLimit() && !state.stats.cards; ++i) core.step();
  } else {
    core.step();
    expect(core.ui().handMoment?.name).toBe('choice');
    expect(state.stats.cards).toBe(0);
    if (exit === 'blur') {
      core.focusLost();
      core.step();
    } else if (exit === 'hide') {
      const away = core.away()!;
      void saves.leave(away.state, away.why);
    }
  }
  if (exit !== 'mid-choice') {
    expect(state.stats.cards).toBe(1);
    expect(state.run.overlay).toBeNull();
  }
  tab.freeze();
  await turn();
  const disk = new Map(store);
  tab.end();

  const fresh = createSaves({ door: memoryDoor(disk), tabs: web.tab().tabs });
  await fresh.open();
  expect(fresh.canResume()).toBe(true);
  const page = createCore({ ...options, saves: fresh });
  page.act(MAIN_MENU);
  page.act(RESUME_CARD);
  expect(page.act(RESUME)).toBe('screen');
  const back = page.state()!;
  expect(back.run.overlay?.kind).not.toBe('hand');
  expect(back.stats.cards).toBe(1);
  expect([...back.build.weapons, ...back.build.relics].filter(slot => slot.item === item))
    .toMatchObject([{ item, rank }]);
  expect(back.charges).toEqual(state.charges);
  const tick = back.clock.tick;
  if (back.run.pause) page.act('run.pause.resume');
  for (let i = 0; i < handLimit() && back.clock.tick === tick; ++i) page.step();
  expect(back.clock.tick).toBeGreaterThan(tick);
  expect(back.stats.cards).toBe(1);
});
