import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { layItem } from '../../src/scenes/level/table';
import { bodyId } from '../../src/sim/enemies/bodies';
import { enemies } from '../../src/sim/enemies';
import { num } from '../../src/sim/enemies/reads';
import { ANY, register, unregister } from '../../src/world/index';
import { installEffects } from '../../src/world/effects/index';
import { installMarks } from '../../src/world/marks/index';
import { NEUTRAL } from '../../src/world/marks/numbers';
import { drop, hold, type PackJson } from '../../src/world/sheets/pack';
import { recorder } from '../scenes/level/run';
import { makeBed } from '../sim/enemies/driver';

it.each([false, true])('LA2.4 Coven Hexer among Thorn Archer shots: interrupted %s', interrupted => {
  const bed = makeBed(0, undefined, 'LA2.4');
  const { state, data } = bed;
  const card = 'Raise, Summoner';
  const range = (num(card, 'rangeFrom_L') + num(card, 'range_L')) / 2;
  const { x, y } = state.rider.pos;
  const caster = bed.put(bodyId(data, 'LA2', 'Coven Hexer'), 'regular', { x: x + range, y });
  const archers = [-1, 1].map(side => bed.put(bodyId(data, 'LA2', 'Thorn Archer'), 'regular',
    { x: x + range, y: y + side * 2 }));
  const children = () => state.enemies.filter(e => e.parent === caster.id);
  const model = new SceneModel();
  let sent = 0;
  function step() {
    bed.step();
    model.tick(state, bed.events.slice(sent));
    sent = bed.events.length;
  }
  const pack = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8')) as PackJson;
  try {
    hold(pack);
    installEffects({ ANY, frameInfo: () => null, paint: (_, kind, look, form, painter) => {
      if (kind === 'ring' && look === 'hexerRelease') register(kind, look, form, painter);
    } });
    installMarks((kind, look, form, painter) => {
      if (kind === 'warning' && look === ANY) register(kind, look, form, painter);
    });
    for (let i = 0; i < bed.ctx.ticks(10) && !caster.act; i++) step();
    const cues = state.hazards.filter(h => h.attack === 'Raise');
    expect(cues).toHaveLength(2);
    const birth = cues[0]!.liveAt;
    expect(birth - state.clock.tick).toBe(bed.ctx.ticks(num(card, 'tell_s')));
    function tell() {
      expect(children()).toHaveLength(0);
      const rows = model.list(state, 0);
      return cues.map(h => {
        const row = rows.find(r => r.kind === 'warning' && r.id === h.id)!;
        expect(row.look).toBe('neutral');
        const rec = recorder();
        expect(layItem(row, rec.sink, undefined, false, state)).toBe(true);
        const roots = rec.pictures.filter(p => p.frame.startsWith('arena-la2/rim_'));
        expect(roots).toHaveLength(2);
        for (const p of roots) {
          expect(Math.hypot(p.x-row.x, p.y-row.y) + Math.hypot(p.sx,p.sy)/2).toBeLessThan(row.size);
        }
        expect(new Set(rec.parts.map(p => p.colour))).toEqual(new Set([NEUTRAL.outer, NEUTRAL.inner]));
        const arc = rec.parts[0]!;
        return { centre: { x: row.x, y: row.y }, radius: Math.hypot(arc.x - row.x, arc.y - row.y), angle: arc.rot };
      });
    }
    const spots = tell();
    if (interrupted) {
      while (state.clock.tick < birth - Math.floor(bed.ctx.ticks(.5))) step();
      tell();
      enemies.kill(state, bed.ctx, caster.id, null);
      model.tick(state, bed.ctx.takeEvents());
      while (state.clock.tick <= birth) {
        step();
        const rows = model.list(state, 0);
        expect(rows.some(r => r.look === 'hexerRelease' || (r.kind === 'warning' && cues.some(h => h.id === r.id)))).toBe(false);
        expect(children()).toHaveLength(0);
      }
      return;
    }
    while (state.clock.tick < birth - 1) step();
    const last = tell();
    expect(model.list(state, 0).some(r => r.look === 'hexerRelease')).toBe(false);
    for (const [i, spot] of spots.entries()) {
      expect(last[i]!.centre).toEqual(spot.centre);
      expect(last[i]!.radius).toBeLessThan(spot.radius);
      expect(last[i]!.angle).not.toBeCloseTo(spot.angle);
    }
    step();
    const rows = model.list(state, 0);
    expect(rows.some(r => r.kind === 'warning' && cues.some(h => h.id === r.id))).toBe(false);
    expect(children()).toHaveLength(2);
    const born = children().map(child => {
      expect(child.contact).toBe(false);
      const row = rows.find(r => r.kind === 'enemy' && r.id === child.id)!;
      const rec = recorder();
      expect(layItem(row, rec.sink, undefined, false, state)).toBe(true);
      expect(rec.pictures.some(p => p.frame.startsWith('field-la2/enemy_la2_briar_thrall') && p.alpha > 0)).toBe(true);
      return { x: row.x, y: row.y };
    });
    expect(born).toEqual(expect.arrayContaining(spots.map(s => s.centre)));
    const releases = rows.filter(r => r.kind === 'ring' && r.look === 'hexerRelease');
    expect(releases.map(r => ({ x: r.x, y: r.y }))).toEqual(born);
    const bolt = state.hazards.find(h => h.phase === 'live' && h.own['hand'] === 'skirmisher.shot' &&
      archers.some(e => e.id === h.ownerId));
    const shot = rows.findIndex(r => r.kind === 'shot' && r.id === bolt?.id);
    for (const r of releases) {
      expect(shot).toBeGreaterThan(rows.indexOf(r));
      const rec = recorder();
      expect(layItem(r, rec.sink, undefined, false, state)).toBe(true);
      expect(rec.pictures.map(p => p.frame)).toEqual(['arena-la2/rim_0', 'arena-la2/rim_3']);
      expect(new Set(rec.parts.map(p => p.colour))).toEqual(new Set([NEUTRAL.outer, NEUTRAL.inner]));
      const arc = rec.parts[0]!;
      expect(Math.hypot(arc.x - r.x, arc.y - r.y)).toBeGreaterThan(last[0]!.radius);
    }
    const strike = caster.act!.until - birth;
    for (let i = 0; i < Math.ceil(strike / 3); i++) step();
    expect(model.list(state, 0).some(r => r.look === 'hexerRelease')).toBe(false);
  } finally {
    unregister('ring', 'hexerRelease', ANY);
    unregister('warning', ANY, ANY);
    drop(pack);
  }
});
