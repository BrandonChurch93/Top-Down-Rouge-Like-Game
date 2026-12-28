import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { FrameBook } from '../../../src/world/effects/steel';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { setFaceTold } from '../../../src/sim/contract/index';
import { weaponLines } from '../../../src/world/effects/index';
import { LANCE_PART } from '../../../src/world/effects/starters';
import { checkRows, rideStraight, rowSetting, run, still, weaponFixture } from '../../sim/weapons/helper';

const look = 'knight_lance';
const frames: Record<string, ReturnType<FrameBook>> = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')).frames;
const paint = weaponLines(name => frames[name] ?? null).find(line => line.look === look)!.painter;
function draw(item: WorldItem, now: number) {
  const pieces = new Map<string, { x: number; y: number; width: number; angle: number }>();
  const sink: WorldSink = {
    now, add() {},
    picture(name, x, y, width, _height, angle, _tint, alpha, _ax, _ay, add) {
      if (!add && alpha > 0) pieces.set(name, { x, y, width, angle });
    },
  };
  paint(item, sink);
  return pieces;
}

const rows = checkRows(look);
for (const row of [rows[0]!, rows.at(-1)!]) for (const couch of [false, true]) {
  it.each(['mouse', 'riding'])(`${row.label} ${couch ? 'couch' : 'jab'} (%s): reach the damaged end cap on the first live tick, then withdraw`, aim => {
    const fx = weaponFixture(look, row.rank, row.form);
    if (aim === 'mouse') setFaceTold(fx.state, -1, -800, 600);
    const period = fx.ctx.ticks(rowSetting('w_lance_cooldown_s', row));
    if (couch) run(fx, period, rideStraight);
    let target: number | undefined;
    for (let step = 0; step < period; step++) {
      const now = fx.state.clock.tick;
      run(fx, 1, couch ? rideStraight : undefined);
      const lane = fx.state.shapes?.find(s => s.shape.kind === 'capsule');
      if (!lane || lane.shape.kind !== 'capsule') continue;
      const { x0, y0, x1, y1, r } = lane.shape;
      const angle = Math.atan2(y1 - y0, x1 - x0);
      const ux = Math.cos(angle), uy = Math.sin(angle);
      const item = {
        kind: 'shape', id: lane.id, look, form: lane.form, shape: lane.shape.kind, state: lane.phase,
        x: x0, y: y0, x2: x1, y2: y1, size: r, size2: 0, angle: 0, arc: 0, facing: 1,
        stateSince: lane.from, until: lane.until, t: 0, value: 0,
      } as WorldItem;
      const pictures = draw(item, now);
      if (lane.phase === 'tell') {
        expect(pictures.size).toBe(0);
        if (lane.until === now) target = still(fx, x1 - x0 + ux * r * 0.95, y1 - y0 + uy * r * 0.95).id;
        continue;
      }
      expect(now).toBe(lane.from);
      expect(fx.hits.some(h => h.tick === now && h.enemyId === target && h.kind === 'direct')).toBe(true);
      if (aim === 'mouse') {
        expect(ux).toBeCloseTo(-0.8, 3);
        expect(uy).toBeCloseTo(0.6, 3);
      }
      if (couch && row.form === 'evolved') expect(fx.state.shapes?.some(s => s.shape.kind === 'circle')).toBe(true);
      const tip = pictures.get(`${LANCE_PART}/thrust-tip`)!;
      const body = pictures.get(`${LANCE_PART}/thrust-body`)!;
      expect(tip.x).toBeCloseTo(x1 + ux * r);
      expect(tip.y).toBeCloseTo(y1 + uy * r);
      expect(tip.angle).toBeCloseTo(angle);
      expect(body.x).toBeCloseTo(tip.x - ux * tip.width);
      expect(body.y).toBeCloseTo(tip.y - uy * tip.width);
      expect(body.x - ux * body.width).toBeCloseTo(x0);
      expect(body.y - uy * body.width).toBeCloseTo(y0);
      const life = lane.until - lane.from + 1;
      const kept = draw({ ...item, t: 1, endAt: lane.until, keptUntil: lane.until + life }, lane.until + 1);
      expect(kept.get(`${LANCE_PART}/thrust-body`)!.width).toBeLessThan(body.width);
      expect(kept.get(`${LANCE_PART}/after`)!.x).toBeCloseTo(tip.x);
      return;
    }
    throw new Error('No live lance');
  });
}
