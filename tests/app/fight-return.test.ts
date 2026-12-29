import { expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save';
import { buildModules, STEER_GRID, ticksOf } from '../../src/sim';
import { bodyId } from '../../src/sim/enemies';
import { MAIN_MENU, RIDE } from '../../src/ui/binders/title';
import { RESUME_CARD } from '../../src/ui/binders/main_menu';
import { RESUME } from '../../src/ui/binders/resume_panel';
import { RISE } from '../../src/ui/binders/revive_prompt';
import { SEED, windowOf, presentHand } from './helpers';
import { browser, turn } from './save/web';
import { reviveSingle } from './save/review-codes';

it('J19: returns the saved hand before restarting the boss with unopened chest and no revive', async () => {
  const web = browser(), tab = web.tab(), store = new Map<string, string>();
  const saves = createSaves({ door: memoryDoor(store), tabs: tab.tabs });
  await saves.open();
  await saves.changeAccount(a => { a.purchases.push(reviveSingle()); });
  const options = { window: windowOf('wide'), seed: SEED, handMoment: true };
  let arranged = false;
  const c = createCore({ ...options, saves, modules: () => {
    const m = buildModules();
    return { ...m, field: { ...m.field, collect(s, ctx) {
      // Spend the purchased revive on real contact before entering the ring.
      if (s.clock.tick === 2) m.enemies.spawn(s, ctx, {
        body: bodyId(ctx.data, 'LA1', 'Boar Raider'), form: 'regular', pos: { x: 4, y: 2 }, hpMult: 1, hp: 200, slot: -1,
      });
      const foe = s.enemies.find(e => e.contact && !e.gone);
      if (foe && !s.stats.rises) { s.rider.hp = 1; foe.pos = { ...s.rider.pos }; }
      const b = s.boss;
      if (b?.stage === 'fight' && !arranged) {
        const body = s.enemies.find(e => e.id === b.enemyId && e.targetable);
        if (body && !s.build.weapons.some(w => w.item === 'fireball')) m.cards.grant(s, ctx, 'fireball');
        if (body && body.hp >= body.maxHp / 2) m.enemies.damage(s, ctx, {
          enemyId: body.id, amount: Math.floor(body.maxHp * .6), weapon: s.meta.start.loadout.starter, crit: false,
        });
        // Interrupt a real lob. Only the gem should be in pickup range.
        const balls = s.build.weapons.find(w => w.item === 'fireball')?.own['blasts'] as { from: number }[] | undefined;
        if (body && body.hp < body.maxHp / 2 && body.hp > 0 && balls?.some(ball => ball.from > s.clock.tick)) {
          arranged = true;
          const pos = s.rider.pos;
          m.chests.drop(s, ctx, { x: pos.x + 3, y: pos.y }, 'elite');
          m.field.place(s, ctx, { kind: 'gem', pos: { ...pos }, xp: m.cards.xpForNextLevel(s, ctx) });
        }
      }
      m.field.collect(s, ctx);
    } } };
  } });
  c.act(RIDE); c.step(); await saves.retry();
  const s = c.state()!;
  c.steer(-STEER_GRID, 0);
  for (let i = 0; i < 300 && (!s.run.overlay || s.run.gateTick < s.run.overlay.inputFrom); i++) c.step();
  expect(c.act(RISE)).toBe('input'); c.step();
  c.steer(0, 0);
  expect(s.rider.reviveLeft).toBe(0);
  const row = c.data.level(s.meta.start.level);
  s.clock.wave = ticksOf(row.fights[0]!.atS) - 1;
  for (let i = 0; i < 600 && !s.run.overlay; i++) c.step();
  const hand = structuredClone(s.run.overlay);
  expect(hand?.kind).toBe('hand');
  const old = s.boss!;
  const body = s.enemies.find(e => e.id === old.enemyId)!;
  expect(body.hp).toBeLessThan(body.maxHp / 2);
  const ground = structuredClone(s.field.chests);
  const away = c.away()!;
  await saves.leave(away.state, away.why);
  tab.freeze(); await turn(); tab.end();
  const fresh = createSaves({ door: memoryDoor(new Map(store)), tabs: web.tab().tabs });
  await fresh.open();
  const page = createCore({ ...options, saves: fresh });
  for (const id of [MAIN_MENU, RESUME_CARD, RESUME]) expect(page.act(id)).not.toBe('none');
  const back = page.state()!;
  if (back.run.pause) { page.act('run.pause.resume'); page.step(); }
  for (let i = 0; i < 300 && (page.ui().handMoment?.name !== 'rest' || back.run.gateTick < back.run.overlay!.inputFrom); i++) page.step();
  expect(back.run.overlay).toMatchObject({ ...hand, inputFrom: expect.any(Number) });
  expect(back.clock.tick).toBe(s.clock.tick);
  expect(back.hazards).toEqual([]);
  expect(back.build.weapons.find(w => w.item === 'fireball')!.own['blasts']).toBeUndefined();
  expect(back.boss?.stage).toBe('warning');
  const until = back.boss!.warningUntil;
  expect(until - back.clock.tick).toBe(ticksOf(page.data.number('boss_warning_s')));
  expect(presentHand(page).controls.some(k => k.enabled && k.id === 'card:0')).toBe(true);
  expect(page.act('card:0')).toBe('input');
  for (let i = 0; i < 600 && back.clock.tick < until; i++) page.step();
  expect(back.clock.tick).toBe(until);
  expect(back.boss).toMatchObject({ stage: 'fight', card: old.card });
  const boss = back.enemies.find(e => e.id === back.boss!.enemyId)!;
  expect(boss.hp).toBe(boss.maxHp);
  expect(back.rider.hp).toBe(s.rider.hp);
  expect(back.rider.reviveLeft).toBe(0);
  expect(back.stats.rises).toBe(1);
  expect(back.field.chests).toEqual(ground);
  expect(back.gold).toEqual(s.gold);
  expect(back.run.overlay).toBeNull();
  expect(back.stats.chests).toBe(0);
  page.steer(STEER_GRID, 0);
  for (let i = 0; i < 100 && !back.stats.chests; i++) page.step();
  expect(back.run.overlay?.kind).toBe('chest');
  for (let i = 0; i < 500 && (back.run.overlay?.kind !== 'chest' || back.run.overlay.stage !== 'summary' ||
    page.ui().chestShow || page.fading() || back.run.gateTick < back.run.overlay.inputFrom); i++) page.step();
  expect(page.act('run.chest.collect')).toBe('input');
  page.step();
  expect(back.gold.collected).toBe(ground[0]!.baseGold);
  expect(back.stats.chests).toBe(1);
  expect(back.run.overlay).toBeNull();
  await fresh.retry();
  const check = fresh.run();
  expect(check).toMatchObject({ kind: 'ready', state: {
    stats: { rises: 1, chests: 1 }, rider: { reviveLeft: 0 }, gold: { collected: ground[0]!.baseGold },
  } });
});
