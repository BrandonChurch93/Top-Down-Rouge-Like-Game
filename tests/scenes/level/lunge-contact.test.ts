import { expect, it } from 'vitest';
import { enemyCardNumber, kitCardNumber } from '../../../src/data/index';
import { lungeContact, lungeFront } from '../../../src/scenes/level/lunge-contact';
import { at, bossBody, bossFixture, enter, own, rideTo, until } from '../../sim/boss/helpers';

it('follows only the live leading cap through Giant Hellhound Cut-in and G2, clearing between lanes', () => {
  const f = bossFixture({ level: 'LA6.1' });
  enter(f, 0);
  const fight = f.state.boss!;
  const ring = fight.ring!;
  const range = (kitCardNumber('G2', 'When', 'from_L') +
    enemyCardNumber('Giant Cut-in, inherited giant Pack Flanker move', 'When', 'to_L')) / 2;
  const seen = new Set<string>();
  until(f, () => {
    const o = own(f);
    if (o.phase !== 'strike' && o.phase !== 'tell' && o.phase !== 'crouch') {
      const p = bossBody(f).pos;
      rideTo(f, at(p, Math.atan2(ring.y - p.y, ring.x - p.x), range));
    }
    for (const h of f.state.hazards) {
      const contact = lungeContact(fight, h);
      if (o.phase !== 'strike' || h.id !== o.hazard || h.phase !== 'live') {
        expect(contact).toBeUndefined();
        expect(lungeFront(fight, h)).toBeUndefined();
        continue;
      }
      const s = h.shape, box = h.mark?.shape;
      if (s.kind !== 'capsule' || box?.kind !== 'box') continue;
      expect(lungeFront(fight, h)).toBe(s);
      expect(contact).toMatchObject({ x: s.x1, y: s.y1, r: s.r });
      expect(contact!.angle).toBeCloseTo(Math.atan2(box.hy, box.hx));
      seen.add(o.attack + (s.x0 === s.x1 && s.y0 === s.y1 ? ':start' : ':moving'));
      expect(lungeContact(fight, { ...h, seen: 'spent' })).toBeUndefined();
      expect(lungeContact(fight, { ...h, mark: { ...h.mark!, preview: true } })).toBeUndefined();
      expect(lungeContact(fight, { ...h, ownerId: -1 })).toBeUndefined();
      expect(lungeContact(fight, { ...h, attack: 'Giant Ram' })).toBeUndefined();
      expect(lungeContact(fight, { ...h, attack: 'Wall Breaker', card: 'G3' })).toBeUndefined();
    }
    return o.phase === 'crouch' && o.attack === 'pounce';
  }, 'G2 crouch');
  expect(seen).toEqual(new Set(['cutin:start', 'cutin:moving', 'pounce:start', 'pounce:moving']));
});

it('tracks the Juggernaut Ram and G3 rush but not the separate live landing ring', () => {
  const f = bossFixture({ level: 'LA6.4' });
  enter(f, 0);
  const fight = f.state.boss!;
  const ring = fight.ring!;
  const seen = new Set<string>();
  until(f, () => {
    const o = own(f);
    if (o.phase !== 'strike' && o.phase !== 'tell' && o.phase !== 'slam') {
      const p = bossBody(f).pos;
      rideTo(f, at(p, Math.atan2(ring.y - p.y, ring.x - p.x), 3.75));
    }
    for (const h of f.state.hazards) {
      expect(lungeContact(fight, h)).toBeUndefined();
      const front = lungeFront(fight, h);
      if (o.phase !== 'strike' || h.id !== o.hazard || h.phase !== 'live') {
        expect(front).toBeUndefined();
        if (o.phase === 'slam' && h.phase === 'live' && h.shape.kind === 'circle') seen.add('slam');
        continue;
      }
      seen.add(o.attack);
      expect(front).toBe(h.shape);
      expect(lungeFront(fight, { ...h, seen: 'spent' })).toBeUndefined();
      expect(lungeFront(fight, { ...h, mark: { ...h.mark!, preview: true } })).toBeUndefined();
      const short = { kind: 'box' as const, x: 0, y: 0, hx: .1, hy: 0, w: .5 };
      expect(lungeFront(fight, { ...h, shape: short })).toBe(short);
    }
    return o.phase === 'slam';
  }, 'G3 impact');
  expect(seen).toEqual(new Set(['ram', 'wallbreaker', 'slam']));
});
