import { expect, it } from 'vitest';
import { levels } from '../../../src/data/index';
import { bossBendLA3 } from '../../../src/world/bodies/boss-la3';
import { FLAG } from '../../../src/world/sheets/words';
import { bossFixture, enter, tick, until } from '../../sim/boss/helpers';
import { item, recorder } from '../marks/raster';

function fight(role: string, dread = false) {
  const land = levels.find(l => l.number === 3)!;
  for (const lv of land.levels) {
    const slot = lv.fights.findIndex(v => v.role === role && !!v.strongerForm === dread);
    if (slot < 0) continue;
    const f = bossFixture({ level: `LA3.${lv.level}` });
    const e = enter(f, slot);
    const draw = (flags = 0) => {
      const a = e.act!, now = f.state.clock.tick;
      const picture = item('enemy', { form: e.form, card: a.card, state: a.state,
        stateSince: a.since, until: a.until, angle: Math.atan2(a.dir.y, a.dir.x), flags });
      const key = (dread ? 'field-la3-dread/' : 'field-la3/') + e.body +
        (a.state === 'tell' ? '_tell' : a.state === 'strike' || now - a.since < 6 ? '_strike' : '');
      return bossBendLA3(picture, recorder(0, now).sink, key, 0, 0, 1, 1, 0);
    };
    const seek = (card: string, state: string) =>
      until(f, () => e.act?.card === card && e.act.state === state, card + state);
    return { f, e, draw, seek };
  }
  throw new Error(role);
}

it('releases the lantern on W1 recovery without starting another sweep', () => {
  const { seek, draw, f } = fight('Warlord');
  seek('W1', 'tell');
  seek('W1', 'recover');
  const lift = draw()!.dy;
  expect(lift).toBeLessThan(0);
  tick(f);
  expect(draw()!.dy).toBeGreaterThan(lift);
});

it('loads the bell overhead without covering an earned opening', () => {
  const { seek, draw, f, e } = fight('Breaker');
  seek('B2', 'tell');
  until(f, () => f.state.clock.tick === e.act!.until - 1, 'loaded');
  expect(draw()!.dy).toBeLessThan(0);
  expect(draw(FLAG.open)).toBeUndefined();
  expect(draw(FLAG.reduceMotion)).toBeUndefined();
  tick(f);
  expect(draw()!.dy).toBeGreaterThan(0);
});

it.each(['M2', 'M4'])('snaps at the actual %s launches, not throughout flight', card => {
  const { seek, draw, f, e } = fight('Marksman', true);
  seek(card, 'strike');
  const launches = new Set<number>();
  const snaps: number[] = [];
  let last = -Infinity;
  while (e.act?.card === card && e.act.state === 'strike') {
    for (const h of f.state.hazards) if (h.ownerId === e.id && h.card === card) launches.add(h.liveAt);
    const forward = draw()!.dx * Math.sign(e.act.dir.x);
    if (forward > last + 0.1) snaps.push(f.state.clock.tick);
    last = forward;
    tick(f);
  }
  expect(launches.size).toBe(card === 'M2' ? 3 : 2);
  expect(snaps).toEqual([...launches].sort((a, b) => a - b));
});
