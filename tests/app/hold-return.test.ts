import { expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { poolOf } from '../../src/sim/cards/hand';
import { widths } from '../../src/ui/own-words';
import { nameOf, words } from '../../src/ui/words';
import { cap, fullBuild, handOf } from '../sim/cards/helpers';
import { composed, SEED, stepTo, windowOf } from './helpers';

it('a chest that caps the reserved weapon explains the refund on the next playable hand only', async () => {
  await widths();
  const core = createCore({ window: windowOf('wide'), seed: SEED });
  core.rideAt('LA2.8', true);
  const s = core.state()!;
  const pool = poolOf(s);
  s.build.weapons = [];
  s.build.relics = [];
  fullBuild(s, pool);
  const weapon = s.build.weapons[0]!;
  weapon.rank = cap() - 1;
  const charges = s.charges.hold;
  const queue = () => s.xp.handQueue.push({ level: ++s.xp.level, cost: 100 });
  queue();
  stepTo(core, 'level_up');
  const first = handOf(s);
  const position = first.cards.findIndex(c => c.item === weapon.item);
  for (let i = 0; i < 180 && !s.xp.held; i++) {
    core.press({ type: 'hold', position });
    core.step();
  }
  expect(s.xp.held).toBe(weapon.item);
  for (let i = 0; i < 180 && s.run.overlay === first; i++) {
    core.press({ type: 'skip' });
    core.step();
  }
  expect(s.run.overlay).toBeNull();
  const id = s.field.chests.length;
  s.field.chests.push({ id, pos: { ...s.rider.pos }, source: 'boss', baseGold: 0, opened: true, touched: false });
  s.run.overlay = { kind: 'chest', chestId: id, stage: 'summary', count: 1, choices: [], redraws: 0,
    places: [{ kind: 'rank', item: weapon.item, rank: cap(), gold: 0 }], inputFrom: s.run.gateTick };
  queue();
  queue();
  core.press({ type: 'prompt', prompt: 'chestCollect' });
  core.step();
  stepTo(core, 'level_up');
  const next = handOf(s);
  expect(s.charges.hold).toBe(charges);
  expect(s.xp.held).toBeNull();
  const message = words('run.card.hold_released', { item: nameOf(weapon.item) });
  const notices = () => composed(core).items.filter(i => i.kind === 'text' && i.text === message);
  for (let i = 0; i < 90; i++) core.step();
  expect(notices()).toHaveLength(1);
  const card = composed(core).controls.find(c => c.id === 'card:0')!;
  expect(card.enabled).toBe(true);
  expect(notices()[0]!.rect.y).toBeGreaterThan(card.drawn.y + card.drawn.height);
  core.act(card.id);
  for (let i = 0; i < 180 && s.xp.handsShown === next.handNo; i++) core.step();
  expect(handOf(s).handNo).toBe(next.handNo + 1);
  expect(notices()).toHaveLength(0);
});
