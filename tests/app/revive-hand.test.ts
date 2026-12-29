import { expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save';
import { buildModules, ticksOf, STEER_GRID } from '../../src/sim';
import { bodyId } from '../../src/sim/enemies';
import { MAIN_MENU, RIDE } from '../../src/ui/binders/title';
import { RESUME_CARD } from '../../src/ui/binders/main_menu';
import { RESUME } from '../../src/ui/binders/resume_panel';
import { RISE } from '../../src/ui/binders/revive_prompt';
import { windowOf, SEED, presentHand, handLimit } from './helpers';
import { browser, turn } from './save/web';
import { reviveSingle } from './save/review-codes';

it('reopens a lethal pickup and finishes the hand after one rise', async() => {
  const web = browser(), tab = web.tab(), disk = new Map<string, string>();
  const saves = createSaves({ door: memoryDoor(disk), tabs: tab.tabs });
  await saves.open();
  await saves.changeAccount(a => { a.purchases.push(reviveSingle()) });
  const options = { window: windowOf('wide'), seed: SEED, handMoment: true };
  const core = createCore({ ...options, saves, modules: () => {
    const m = buildModules();
    return { ...m, field: { ...m.field, collect(s, ctx) {
      // Arrange contact and a gem together. The field, hit and reward steps
      // still run in their normal order and write the actual checkpoint.
      if (s.clock.tick === 3) m.enemies.spawn(s, ctx, { body: bodyId(ctx.data, 'LA1', 'Boar Raider'), form: 'regular', pos: { ...s.rider.pos }, hpMult: 1, hp: null, slot: -1 });
      const enemy = s.enemies.find(e => e.contact && !e.gone);
      if (enemy && s.xp.level === 1) {
        s.rider.hp = 1;
        const pos = { ...s.rider.pos };
        enemy.pos = { ...pos };
        m.field.place(s, ctx, { kind: 'gem', pos: { ...pos }, xp: m.cards.xpForNextLevel(s, ctx) });
      }
      m.field.collect(s, ctx);
    } } };
  } });
  core.act(RIDE); core.step(); await saves.retry();
  let lethal: string[] = [];
  core.onStep = (s, events) => { if (s.run.overlay)lethal = events.map(e => e.type) };
  core.steer(-STEER_GRID, 0);
  for (let i = 0; i < 200 && !core.state()!.run.overlay; i++) core.step();
  expect(core.state()!.run.overlay?.kind).toBe('revive');
  expect(lethal).toEqual(expect.arrayContaining(['levelEarned', 'riderHit', 'revivePrompt']));
  const fallen = { ...core.state()!.rider.pos };
  tab.freeze(); await turn(); tab.end();
  const fresh = createSaves({ door: memoryDoor(new Map(disk)), tabs: web.tab().tabs });
  await fresh.open();
  const page = createCore({ ...options, saves: fresh });
  for (const id of [MAIN_MENU, RESUME_CARD, RESUME]) expect(page.act(id)).not.toBe('none');
  const s = page.state()!;
  expect(s.xp.handQueue).toHaveLength(1);
  expect(s.rider.reviveLeft).toBe(1);
  page.steer(STEER_GRID, 0);
  for (let i = 0; i < handLimit() && s.run.overlay && s.run.gateTick < s.run.overlay.inputFrom; i++) page.step();
  expect(presentHand(page).controls.some(c => c.id === RISE && c.enabled)).toBe(true);
  page.act(RISE); page.step();
  expect(s.run.overlay?.kind).toBe('hand');
  if (s.run.overlay?.kind !== 'hand') throw new Error('Missing earned level');
  const pick = s.run.overlay.cards[0]!;
  for (let i = 0; i < handLimit() && page.ui().handMoment?.name !== 'rest'; i++) page.step();
  expect(presentHand(page).controls.some(c => c.id === 'card:0' && c.enabled)).toBe(true);
  expect(page.act('card:0')).toBe('input');
  for (let i = 0; i < handLimit() && s.run.overlay; i++) page.step();
  expect(s.run.overlay).toBeNull();
  expect(s.rider.pos.x).toBeGreaterThan(fallen.x);
  // A fresh release must not look back to the old leftward steer.
  const x = s.rider.pos.x;
  page.steer(0, 0); page.step();
  expect(s.rider.steer.x).toBe(0);
  expect(s.rider.pos.x).toBeGreaterThan(x);
  for (let i = 0; i < ticksOf(page.data.number('rider_stop_s')); i++) page.step();
  expect(s.rider.vel.x).toBe(0);
  await fresh.retry();
  const stored = fresh.run();
  if (stored.kind !== 'ready') throw new Error('Missing saved pick');
  expect(stored.state.stats.rises).toBe(1);
  expect(stored.state.rider.reviveLeft).toBe(0);
  expect(stored.state.xp.handsShown).toBe(1);
  expect(stored.state.run.overlay).toBeNull();
  const { weapons, relics } = stored.state.build;
  expect([...weapons, ...relics]).toContainEqual(expect.objectContaining({ item: pick.item, rank: pick.rank }));
});
