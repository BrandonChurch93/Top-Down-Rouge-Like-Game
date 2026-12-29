import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { layItem } from '../../src/scenes/level/table';
import { enemies } from '../../src/sim/enemies/index';
import { ANY, register, unregister } from '../../src/world/index';
import { installEffects } from '../../src/world/effects/index';
import { installMarks } from '../../src/world/marks/index';
import { drop, hold, type PackJson } from '../../src/world/sheets/pack';
import { recorder } from '../scenes/level/run';
import { makeBed } from '../sim/enemies/driver';

it('peaks a neutral gate seal only under each arriving Marble Acolyte, never after interruption', () => {
  const pack = JSON.parse(readFileSync('public/assets/la8/pack.json', 'utf8')) as PackJson;
  hold(pack);
  try {
    installEffects({ ANY, frameInfo: () => null, paint: (_, kind, look, form, painter) => {
      if (look === 'prelateRelease') register(kind, look, form, painter);
    } });
    installMarks((kind, look, form, painter) => {
      if (kind === 'warning' && look === ANY) register(kind, look, form, painter);
    });
    for (const interrupted of [true, false]) {
      const bed = makeBed(0, undefined, 'LA8.10');
      const { state, ctx } = bed, model = new SceneModel();
      const caster = bed.put('enemy_la8_gate_prelate', 'regular', { x: 4, y: 0 });
      let sent = 0;
      function step() {
        bed.step();
        model.tick(state, bed.events.slice(sent));
        sent = bed.events.length;
      }
      for (let i = 0; i < ctx.ticks(3) && !caster.act; i++) step();
      while (state.clock.tick < caster.act!.until-1) step();
      const tells = model.list(state, 0).filter(r => r.state === 'gateRaise');
      expect(tells).toHaveLength(3);
      const spots = tells.map(r => {
        expect(r.look).toBe('neutral');
        const draw = recorder();
        layItem(r, draw.sink);
        expect(draw.parts.filter(p => p.colour === 0xffda79 && p.shape === 'box')).toHaveLength(4);
        return [r.x, r.y];
      });
      if (interrupted) enemies.kill(state, ctx, caster.id, null);
      step();
      const rows = model.list(state, 0);
      expect(rows.some(r => r.state === 'gateRaise')).toBe(false);
      const seals = rows.filter(r => r.look === 'prelateRelease');
      const arrivals = state.enemies.filter(e => e.parent === caster.id);
      expect(arrivals).toHaveLength(interrupted ? 0 : 3);
      expect(seals).toHaveLength(arrivals.length);
      expect(seals.map(r => [r.x, r.y])).toEqual(expect.arrayContaining(interrupted ? [] : spots));
      for (const child of arrivals) {
        expect(child.contact).toBe(false);
        const body = rows.find(r => r.kind === 'enemy' && r.id === child.id)!;
        const seal = seals.find(r => r.x === body.x && r.y === body.y)!;
        expect(rows.indexOf(seal)).toBeLessThan(rows.indexOf(body));
        const draw = recorder();
        layItem(seal, draw.sink);
        expect(draw.parts.filter(p => p.colour === 0xffda79 && p.shape === 'box')).toHaveLength(4);
        layItem(body, draw.sink);
        expect(draw.pictures.some(p => p.frame.includes('enemy_la8_marble_acolyte') && p.alpha > 0)).toBe(true);
      }
      if (!interrupted) {
        while (state.clock.tick < caster.act!.until-1) step();
        expect(model.list(state, 0).some(r => r.look === 'prelateRelease')).toBe(false);
      }
    }
  } finally {
    unregister('ring', 'prelateRelease', ANY);
    unregister('warning', ANY, ANY);
    drop(pack);
  }
});
