import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { proseNumber, settingNumber } from '../../../src/data/index';
import { weapons } from '../../../src/sim/weapons/index';
import { solidCircle } from '../../../src/sim/contract/solids';
import { BELL_PART_SETTING } from '../../../src/world/effects/open';
import type { FrameFacts } from '../../../src/world/effects/steel';
import { STONE_FRAMES, STONE_PART_SETTING, stoneBounce } from '../../../src/world/effects/stones';
import { FLAG } from '../../../src/world/sheets/words';
import { bodiesOf, enemies } from '../../sim/enemies/driver';
import { ridden, weaponFixture } from '../../sim/weapons/helper';
import { item } from '../marks/raster';

const frames: Record<string, FrameFacts> = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')).frames;
const paint = stoneBounce(key => frames[key], settingNumber(STONE_PART_SETTING), settingNumber(BELL_PART_SETTING));

it.each([['base', false], ['evolved', false], ['base', true], ['evolved', true]] as const)(
  'shows only confirmed %s returns at the last LA1.8 contact, obstructed=%s', (form, blocked) => {
  const fx = weaponFixture('rune_stones', form === 'base' ? 1 : 5, form,
    { start: { level: 'LA1.8' }, modules: { enemies } });
  const { state, ctx } = fx;
  ridden(fx, 1, 0);
  const body = bodiesOf(fx).find(e => e.form === 'regular')!.body;
  const put = (x: number, y: number) => enemies.spawn(state, ctx, {
    body, form: 'regular', pos: { x: state.rider.pos.x+x, y: state.rider.pos.y+y },
    hpMult: 1, hp: 1000, slot: -1,
  });
  const first = put(1, 0), last = put(2.45, 0);
  const initial = first.hp;
  if (blocked) (state.field.barriers ??= []).push({
    class: 'barrier', id: 99, owner: 'field', until: state.clock.tick+ctx.ticks(2), stopsShots: true,
    shape: solidCircle(first.pos.x+.45, first.pos.y, .25),
  });
  // Keep a crowd in view but outside the last enemy's bounce reach.
  for (let i = 0; i < 12; ++i) put(-1-i%3, Math.floor(i/3)-1.5);
  const gap = ctx.ticks(proseNumber('rune_stone_jump_gap_s'));
  const step = () => {
    state.clock.tick++;
    weapons.fire(state, ctx);
    return ctx.takeEvents().filter(e => e.type === 'weaponFired' && e.beat === 'bounce');
  };
  let turns = 0, returned = 0, hitAt = -1;
  for (let i = 0; i < ctx.ticks(1) && !returned; ++i) {
    const events = step();
    if (last.hp < initial && hitAt < 0) hitAt = state.clock.tick;
    for (const event of events) {
      if (event.type !== 'weaponFired') continue;
      const ring = item('ring', { look: 'stoneBounce', stateSince: event.tick, x: event.pos.x, y: event.pos.y,
        state: event.way === undefined ? 'return' : undefined, angle: event.way ?? 0, size2: event.way === undefined ? 0 : 1 });
      function draw(age: number, flags = 0) {
        const pics: Parameters<WorldSink['picture']>[] = [];
        paint({ ...ring, flags }, { now: ring.stateSince!+age, flashing: 'off',
          picture: (...p) => { pics.push(p); }, add: () => { throw new Error('invented hit shape'); } });
        return pics.filter(p => STONE_FRAMES.includes(p[0]));
      }
      if (event.way !== undefined) {
        expect(draw(0)).toHaveLength(0);
        turns++;
        continue;
      }
      returned++;
      expect(event.tick).toBe(hitAt+gap);
      expect(event.pos).toEqual(last.pos);
      const start = draw(0), middle = draw(gap/2);
      expect(start).toHaveLength(1);
      expect(middle[0]!.slice(1, 3)).toEqual([last.pos.x, last.pos.y]);
      expect(middle[0]![3]).toBeGreaterThan(start[0]![3]);
      expect(draw(gap/2, FLAG.reduceMotion)[0]!.slice(1, 6)).toEqual(start[0]!.slice(1, 6));
      expect(draw(gap)).toHaveLength(0);
    }
  }
  expect(first.hp).toBeLessThan(initial);
  expect(turns).toBe(form === 'base' ? 1 : 3);
  if (blocked) {
    expect(last.hp).toBe(initial);
    expect(returned).toBe(0);
    return;
  }
  expect(returned).toBeGreaterThan(0);
  enemies.remove(state, ctx, last.id, 'faded');
  for (let i = 0; i < gap*2; ++i) expect(step()).toHaveLength(0);
});
