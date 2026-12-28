import { expect, it } from 'vitest';
import { harmlessAt } from '../../../../src/sim/contract/index';
import { bodyDef } from '../../../../src/sim/enemies/bodies';
import { enemies } from '../../../../src/sim/enemies/index';
import { enter, lordFixture, own, rideTo, toGate, toPhase, untilStep } from './helpers';

function hunt(land: number) {
  const f = lordFixture({ land });
  enter(f);
  toPhase(f, 2);
  Object.assign(f.ctx.modules.enemies, enemies);
  untilStep(f, 'strike', land === 7 ? 'G4' : 'W4');
  const dogs = f.state.enemies.filter(e => e.form === 'helper');
  expect(dogs).toHaveLength(2);
  const first = dogs[0]!, card = bodyDef(f.data, first.body, 'helper').cards[0]!;
  const ring = f.state.boss!.ring!;
  function advance(near: boolean) {
    const angle = Math.atan2(ring.y - first.pos.y, ring.x - first.pos.x);
    const d = (card.minL + card.rangeL) / 2;
    rideTo(f, near ? { x: first.pos.x + d * Math.cos(angle), y: first.pos.y + d * Math.sin(angle) }
      : { x: ring.x + (ring.r - 1) * Math.cos(angle), y: ring.y + (ring.r - 1) * Math.sin(angle) });
    f.state.clock.tick++;
    enemies.move(f.state, f.ctx);
    f.modules.boss.move(f.state, f.ctx);
    enemies.cleanUp(f.state, f.ctx);
  }
  return { f, dogs, first, card, advance };
}

it('cancels a real G4 Cut-in and both hounds on the phase III gate', () => {
  const { f, dogs, first, advance } = hunt(7);
  for (let i = 0; i < f.ctx.ticks(3) && first.act?.state !== 'strike'; i++) {
    if (!own(f).window) for (const dog of dogs) expect(harmlessAt(dog, f.state.clock.tick)).toBe(true);
    advance(true);
  }
  expect(first.act?.state).toBe('strike');
  expect(own(f).window).toBe(true);
  expect(dogs[1]!.act?.state).not.toBe('tell');
  toGate(f);
  expect(own(f).step).toBe('break');
  expect(own(f).helpers).toHaveLength(0);
  expect(dogs.every(d => d.gone)).toBe(true);
  expect(f.state.hazards.some(h => dogs.some(d => d.id === h.ownerId) && h.phase !== 'spent')).toBe(false);
});

it.each([2, 7])('LA%i: rejects a Cut-in one tick too late to finish before rest ends', land => {
  const { f, first, card, advance } = hunt(land);
  const duration = f.ctx.ticks(card.tellS) + f.ctx.ticks(card.strikeS) + f.ctx.ticks(card.recoveryS);
  let lastStart = false;
  for (let i = 0; i < f.ctx.ticks(5) && own(f).step !== 'tell'; i++) {
    if (own(f).window && own(f).until - f.state.clock.tick === duration + 1) {
      expect(first.holdAttackUntil).toBeLessThanOrEqual(f.state.clock.tick + 1);
      lastStart = true;
    }
    const near = own(f).window && own(f).until - f.state.clock.tick <= duration;
    advance(near);
    expect(first.act?.state).not.toBe('tell');
    if (near) expect(harmlessAt(first, f.state.clock.tick)).toBe(true);
  }
  expect(lastStart).toBe(true);
  expect(own(f).card).toBe(land === 7 ? 'G6' : 'W2');
  expect(first.stunUntil).toBeLessThanOrEqual(f.state.clock.tick);
});
