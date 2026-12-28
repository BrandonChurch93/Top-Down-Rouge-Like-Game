import { expect, it } from 'vitest';
import pack from '../../../public/assets/common/pack.json';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { solidCapsule } from '../../../src/sim/contract/index';
import { ridgeMeasures } from '../../../src/sim/enemies/ridges';
import { HATCHET_BURST_FRAMES, HATCHET_FRAME, HATCHET_LOOK } from '../../../src/world/effects/hatchets';
import { weaponLines } from '../../../src/world/effects/index';
import { checkRows, still, weaponFixture } from '../../sim/weapons/helper';
import { stand, watch } from '../../sim/weapons/wall_bed';
import { item } from '../marks/raster';

it('seats stopped iron on the LA4.3 ridge contact, not the saddle or the last foe’s Wildfire burst', () => {
  const frames = pack.frames;
  const paint = weaponLines(k => frames[k as keyof typeof frames]).find(l => l.look === HATCHET_LOOK)!.painter;
  const pictures = (row: WorldItem, now: number) => {
    const out: { key: string; x: number; y: number; rot: number; alpha: number }[] = [];
    const sink: WorldSink = { now, add() {}, picture(key, x, y, _w, _h, rot, _rgb, alpha) {
      out.push({ key, x, y, rot, alpha });
    } };
    paint(row, sink);
    return out;
  };
  const rows = checkRows(HATCHET_LOOK);
  for (const rank of [rows[0]!, rows.at(-1)!]) {
    const fx = weaponFixture(HATCHET_LOOK, rank.rank, rank.form, { start: { level: 'LA4.3' } });
    const at = fx.state.rider.pos;
    stand(fx, at, { x: -1, y: 0 });
    const m = ridgeMeasures();
    const face = at.x - .96;
    const ridge = solidCapsule(face - m.thick / 2, at.y, m.across, m.thick, Math.PI / 2);
    fx.modules.field.raise!(fx.state, fx.ctx, { shape: ridge, owner: 'enemies', what: 'ridge',
      until: fx.state.clock.tick + fx.ctx.ticks(m.solid), stopsShots: true });
    const foe = still(fx, -.5, 0);
    const thrown = watch(fx, fx.ctx.ticks(.6)).shapes.flat();
    const ended = thrown.filter(s => s.flight && s.shape.kind === 'capsule').at(-1)!;
    const c = ended.shape;
    if (c.kind !== 'capsule') throw new Error('missing flight');
    expect(c.x1 - c.r).toBeCloseTo(face);
    const row = item('shape', { id: ended.id, look: HATCHET_LOOK, form: ended.form, state: 'live',
      stateSince: ended.from, until: ended.until, shape: c.kind, x: c.x0, y: c.y0, x2: c.x1, y2: c.y1, size: c.r,
      endAt: ended.until, keptUntil: ended.until + 5 });
    const blade = (n: number) => pictures(row, ended.until + n).find(p => p.key === HATCHET_FRAME)!;
    const stopped = blade(1);
    expect(stopped.x).toBeCloseTo(c.x1);
    expect(stopped.y).toBeCloseTo(c.y1);
    const arriving = pictures({ ...row, endAt: undefined, keptUntil: undefined }, ended.until + .99999)
      .find(p => p.key === HATCHET_FRAME)!;
    expect(arriving.x).toBeCloseTo(stopped.x, 4);
    expect(arriving.y).toBeCloseTo(stopped.y, 4);
    expect(blade(4).rot).toBeCloseTo(stopped.rot);
    expect(blade(4).alpha).toBeLessThan(stopped.alpha);
    const bursts = thrown.filter(s => s.shape.kind === 'circle');
    if (rank.form === 'base') { expect(bursts).toHaveLength(0); continue; }
    const burst = bursts[0]!, disk = burst.shape;
    if (disk.kind !== 'circle') throw new Error('missing Wildfire');
    const hit = pictures(item('shape', { look: HATCHET_LOOK, form: burst.form, state: 'live', shape: disk.kind,
      x: disk.x, y: disk.y, size: disk.r, stateSince: burst.from, until: burst.until }), burst.from);
    expect(hit.find(p => p.key === HATCHET_BURST_FRAMES[0])).toMatchObject({ x: foe.pos.x, y: foe.pos.y });
  }
});
