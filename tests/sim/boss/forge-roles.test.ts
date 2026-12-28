import { expect, it } from 'vitest';
import { forgePose } from '../../../src/scenes/level/forge-roles';
import { blankItem, FLAG } from '../../../src/scenes/level/kinds';
import { bombardierOwn } from '../../../src/sim/boss/bombardier';
import { crossfireOwn, hammerOf } from '../../../src/sim/boss/bombardier-la6';
import type { BossFight, Enemy } from '../../../src/sim/contract/index';
import { bossFixture, enter, until } from './helpers';
import { fightOf } from './role-helpers';

function pair(strong = false) {
  const where = fightOf('Bombardier', strong, 6);
  const f = bossFixture({ level: where.level });
  const cannon = enter(f, where.fight);
  const fight = f.state.boss!;
  until(f, () => !!hammerOf(f.state, fight), 'Hammer arrives');
  return { f, cannon, hammer: hammerOf(f.state, fight)!, fight, loop: bombardierOwn(fight) };
}

function pose(fight: BossFight, e: Enemy) {
  const item = blankItem();
  item.state = fight.pose;
  item.stateSince = e.act?.since;
  item.until = e.act?.until;
  if (fight.enemyId === e.id ? fight.open : fight.openIds?.includes(e.id)) item.flags |= FLAG.open;
  forgePose(item, fight, e);
  return [item.state, item.stateSince, item.until];
}

it('gives only the attacking Warden the live tell, strike and recovery clock', () => {
  const { f, cannon, hammer, fight, loop } = pair();
  const ring = fight.ring!;
  f.state.rider.pos = { x: ring.x - ring.r * 2 / 3, y: ring.y };
  for (const [attack, actor, idle] of [['lob', cannon, hammer], ['roll', hammer, cannon]] as const) {
    for (const phase of ['tell', 'strike', 'recovery']) {
      until(f, () => loop.attack === attack && loop.phase === phase, attack + ' ' + phase);
      expect(pose(fight, actor)).toEqual([phase, loop.from, loop.until]);
      expect(pose(fight, idle)).toEqual(['rest', undefined, undefined]);
    }
  }
});

it('gives Hammer the Slam, both Dread Wardens the Crucible, and each its actual opening', () => {
  const { f, cannon, hammer, fight, loop } = pair(true);
  const ring = fight.ring!;
  f.state.rider.pos = { x: ring.x - ring.r * 2 / 3, y: ring.y };
  for (const attack of ['ring', 'barrel']) {
    for (const phase of ['tell', 'strike']) {
      until(f, () => loop.attack === attack && loop.phase === phase, attack + ' ' + phase);
      expect(pose(fight, hammer)).toEqual([phase, loop.from, loop.until]);
      expect(pose(fight, cannon)).toEqual(attack === 'ring' ? ['rest', undefined, undefined] : [phase, loop.from, loop.until]);
    }
  }
  until(f, () => loop.phase === 'opening' && fight.open && !!fight.openIds?.includes(hammer.id), 'both open');
  for (const body of [cannon, hammer]) expect(pose(fight, body)).toEqual(['opening', loop.from, loop.until]);
});

it('uses the struck Hammer’s Crossfire clock, not Cannon’s ongoing attack', () => {
  const { f, fight, hammer, loop } = pair();
  const ring = fight.ring!;
  f.state.rider.pos = { x: ring.x, y: ring.y };
  const cross = crossfireOwn(fight);
  until(f, () => !!fight.openIds?.includes(hammer.id) && cross.struck === hammer.id, 'Crossfire on Hammer');
  expect(pose(fight, hammer)).toEqual(['opening', cross.at, loop.twin!.openUntil]);
});
