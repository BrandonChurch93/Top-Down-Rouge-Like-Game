import { readFileSync } from 'node:fs';
import { expect, it, onTestFinished } from 'vitest';
import type { WorldItem, WorldSink } from '../../src/contracts/world';
import { SceneModel } from '../../src/scenes/level/model';
import { bodyId } from '../../src/sim/enemies/index';
import { summonOf } from '../../src/sim/enemies/summoner';
import { fieldPainter } from '../../src/world/bodies/field-motion';
import { drop, hold } from '../../src/world/sheets/pack';
import { FLAG } from '../../src/world/sheets/words';
import { makeBed } from '../sim/enemies/driver';

it.each([[4, 'Mirage Priest'], [6, 'Dread Herald']] as const)(
  '%s: the child of %s walks during Raise without lifting its frozen feet', (land, name) => {
    const pack = JSON.parse(readFileSync(`public/assets/la${land}/pack.json`, 'utf8'));
    hold(pack);
    onTestFinished(() => drop(pack));
    const bed = makeBed(4, undefined, `LA${land}.6`);
    const { state, ctx } = bed, scene = new SceneModel();
    const { x, y } = state.rider.pos;
    const caster = bed.put(bodyId(bed.data, 'LA' + land, name), 'regular', { x: x - 4, y });
    const feet = new Set<string>();
    const draw = (row: WorldItem) => {
      const layers: Parameters<WorldSink['picture']>[] = [];
      fieldPainter(row.look)!(row, { now: state.clock.tick, add() {}, picture(...p) { layers.push(p); } });
      return layers.find(p => p[0].includes(row.look))!;
    };
    let moving = false, held = false;
    for (let i = 0; i < ctx.ticks(6); i++) {
      bed.step();
      scene.tick(state, bed.events.splice(0));
      const child = state.enemies.find(e => summonOf(e)?.by === caster.id);
      if (!child) continue;
      const now = state.clock.tick;
      const row = scene.list(state, 1).find(o => o.kind === 'enemy' && o.id === child.id)!;
      const base = `field-la${land}/${row.look}`;
      const picture = draw(row);
      if (now === child.spawnTick || now < child.stunUntil) {
        expect(picture[0]).toBe(base);
        expect(picture[12]).toBeUndefined();
        if (now === child.spawnTick) expect(row.raiseRise).toBeLessThan(.7);
        else held = true;
      } else if (now < summonOf(child)!.graceUntil) {
        expect(row.speed).toBeGreaterThan(0);
        expect(picture[12]).toBeDefined();
        feet.add(picture[0]);
        if (!moving) {
          const quiet = draw({ ...row, flags: row.flags | FLAG.reduceMotion });
          expect(quiet[0]).toBe(base);
          expect(quiet[12]).toBeUndefined();
          moving = true;
          child.stunUntil = now + 4;
        }
      } else {
        expect(held).toBe(true);
        expect(feet).toEqual(new Set([base, base + '_stride']));
        return;
      }
    }
    throw new Error('Raise did not complete a birth');
  });
