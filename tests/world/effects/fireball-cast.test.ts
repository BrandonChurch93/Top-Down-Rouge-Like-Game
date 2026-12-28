import { expect, it } from 'vitest';
import pack from '../../../public/assets/common/pack.json';
import { settingNumber } from '../../../src/data/index';
import { weaponLines } from '../../../src/world/effects/index';
import { FIREBALL_PAINT_REACH, FIREBALL_PART_SETTING } from '../../../src/world/effects/open';
import { checkRows, still } from '../../sim/weapons/helper';
import { fixtureOn, inside, stand, walls, watch } from '../../sim/weapons/wall_bed';
import { item } from '../marks/raster';

it('shows the full Fireball and Hellfire circles on the first damaging tick, including against a wall', () => {
  const rows = checkRows('fireball');
  const frames = pack.frames;
  const paint = weaponLines(k => frames[k as keyof typeof frames]).find(l => l.look === 'fireball')!.painter;
  const flame = frames['fx-fireball/blast'];
  const radius = settingNumber(FIREBALL_PART_SETTING);
  for (const rank of [rows[0]!, rows.at(-1)!]) for (const wall of [false, true]) {
    const fx = fixtureOn('fireball', rank, 'LA4.3');
    const side = walls(fx.bounds)[0]!;
    stand(fx, wall ? inside(fx.bounds, side, 3.1) : fx.start, side.way);
    still(fx, side.way.x * 3, side.way.y * 3);
    const start = fx.state.clock.tick;
    const { shapes } = watch(fx, fx.ctx.ticks(1));
    const now = fx.hits[0]!.tick;
    const blasts = shapes[now - start]!.filter(s => s.weapon === 'fireball' && s.phase === 'live');
    expect(blasts).toHaveLength(rank.form === 'base' ? 1 : 5);
    for (const sh of blasts) {
      const c = sh.shape;
      if (c.kind !== 'circle') throw new Error('expected a Fireball circle');
      const row = item('shape', { look: sh.weapon, form: sh.form, state: sh.phase,
        stateSince: sh.from, until: sh.until, shape: c.kind, x: c.x, y: c.y, size: c.r });
      const reach: number[] = [];
      paint(row, { now, add() {}, picture(key, x, y, w, h, _rot, _rgb, alpha) {
        if (key !== 'fx-fireball/blast' || !alpha) return;
        expect([x, y]).toEqual([c.x, c.y]);
        reach.push(Math.min(w / flame.wL, h / flame.hL) * radius * FIREBALL_PAINT_REACH / c.r);
      } });
      expect(reach.length).toBeGreaterThan(0);
      expect(Math.min(...reach)).toBeGreaterThanOrEqual(.9);
      expect(Math.max(...reach)).toBeLessThanOrEqual(1);
    }
  }
});
