import { expect, it, vi } from 'vitest';
import { createCore } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save';
import { buildModules, ticksOf, type Modules } from '../../src/sim';
import { MAIN_MENU } from '../../src/ui/binders/title';
import { VIEW_VICTORY } from '../../src/ui/binders/main_menu';
import { RIDE_OUT, tileControl } from '../../src/ui/binders/loadout';
import { CONTINUE as REVEAL } from '../../src/ui/binders/mount_won';
import { CONTINUE } from '../../src/ui/binders/results';
import { addressOf, COMMITTED } from '../../src/ui/kit-register';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, SEED, windowOf } from './helpers';

it('reopens the Baron reward on its held Aurochs portrait and restores the hero before Ride Out', async () => {
  const store = new Map<string, string>();
  const saves = createSaves({ door: memoryDoor(store) });
  await saves.open();
  await saves.changeAccount(a => {
    a.clears.LA1 = a.clears.LA2 = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    a.clears.LA3 = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  });
  // Accelerate the fight, leaving the death, receipt and unlock to the game.
  const modules = (): Modules => {
    const all = buildModules(), boss = all.boss;
    return { ...all, boss: { ...boss, move(s, ctx) {
      boss.move(s, ctx);
      const fight = s.boss;
      if (fight?.stage !== 'fight') return;
      const body = s.enemies.find(e => e.id === fight.enemyId && e.targetable && !e.gone);
      if (body) boss.damage(s, ctx, body, { enemyId: body.id, amount: body.maxHp, weapon: s.meta.start.loadout.starter, crit: false });
    } } };
  };
  const core = createCore({ window: windowOf('wide'), seed: SEED, saves, modules });
  core.rideAt('LA3.10', true);
  const state = core.state()!;
  state.fightsDone = [0, 1];
  state.clock.wave = ticksOf(core.data.level('LA3.10').fights[2]!.atS) - 1;
  for (let i = 0; !state.run.end && i < ticksOf(60); i++) core.step();
  expect(core.act(CONTINUE)).toBe('screen');
  expect(core.screen().id).toBe('mount_won');
  await saves.retry();

  const fresh = createSaves({ door: memoryDoor(new Map(store)) });
  await fresh.open();
  const page = createCore({ window: windowOf('wide'), seed: SEED, saves: fresh, modules: buildModules });
  page.act(MAIN_MENU);
  page.act(VIEW_VICTORY);
  expect(page.screen().id).toBe('mount_won');
  const reveal = composed(page);
  expect(reveal.controls).toContainEqual(expect.objectContaining({ id: REVEAL, enabled: true }));
  const mount = 'mount_aurochs';
  const hero = addressOf(COMMITTED.parts['picture.' + mount]!.file);
  const portrait = addressOf(COMMITTED.parts['portrait.' + mount]!.file);
  const art = { ...reveal, items: reveal.items.filter(i => i.kind === 'rect' && i.art?.address === hero) };
  expect(art.items).toHaveLength(1);
  if (typeof navigator === 'undefined') vi.stubGlobal('navigator', { userAgent: 'node' });
  const { Texture } = await import('pixi.js');
  const { asksOf, kitOf, ScreenPainter } = await import('../../src/ui/paint');
  let online = false;
  const loads: string[] = [];
  const kit = kitOf(COMMITTED, {
    async load(address) {
      loads.push(address);
      if (address === hero && !online) throw Error('interrupted');
      return Texture.WHITE;
    },
    async unload() {},
  }, false, () => 'computer');
  const painter = new ScreenPainter(kit);
  try {
    await kit.ready;
    expect(kit.faults()).toContain(hero);
    expect(kit.texture(portrait)).toBeDefined();
    loads.length = 0;
    painter.show(art, null, null);
    expect(painter.root.getChildByLabel(portrait, true)).toBeTruthy();
    expect(asksOf(kit, art)).toEqual([hero]);
    expect(loads).toEqual([]);
    online = true;
    await kit.retryEnding!(asksOf(kit, art));
    expect(painter.root.getChildByLabel(hero, true)).toBeTruthy();
    expect(painter.root.getChildByLabel(portrait, true)).toBeFalsy();
    // Dressing the restored rider can also request the equipped starter.
    expect(loads.filter(address => address.includes(mount))).toEqual([hero]);
  } finally {
    painter.destroy();
    vi.unstubAllGlobals();
  }
  for (const id of [REVEAL, 'menu.map.enter', 'menu.land.start', tileControl('mount', mount)]) {
    expect(page.act(id), id).not.toBe('none');
  }
  await fresh.retry();
  page.act(RIDE_OUT);
  page.step();
  expect(page.state()?.meta.start).toMatchObject({ level: 'LA4.1', loadout: { mount } });
  expect(fresh.account().pending).toEqual([]);
  expect(fresh.account().unlocks.mounts.filter(m => m === mount)).toHaveLength(1);
  expect(Object.values(fresh.account().receipts)).toMatchObject([{ level: 'LA3.10', mount_awarded_id: mount }]);
}, RIDES_LOOP_MS);
