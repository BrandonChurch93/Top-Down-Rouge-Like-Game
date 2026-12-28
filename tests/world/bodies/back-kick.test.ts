import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { layItem } from '../../../src/scenes/level/table';
import { bodyId } from '../../../src/sim/enemies/index';
import { playOf } from '../../../src/sim/enemies/plunderer';
import { backKickBend } from '../../../src/world/bodies/back-kick';
import { hold } from '../../../src/world/sheets/pack';
import { FLAG } from '../../../src/world/sheets/words';
import { makeBed } from '../../sim/enemies/driver';
import { recorder } from '../marks/raster';

it.each([[2, 'Relic Stag', 1], [3, 'Sunken Peddler', -1], [7, 'Gilded Hob', 1]] as const)(
  'LA%i %s holds its exit facing and kicks back after the rider crosses', (land, name, side) => {
    for (const pack of ['common', 'la' + land]) hold(JSON.parse(readFileSync('public/assets/' + pack + '/pack.json', 'utf8')));
    const bed = makeBed(4, undefined, `LA${land}.4`);
    const { state } = bed;
    const { x, y } = state.rider.pos;
    const e = bed.put(bodyId(bed.data, 'LA' + land, name), 'regular', { x: x + side * .55, y: y + .23 });
    playOf(e).restUntil = state.clock.tick + 180;
    const scene = new SceneModel();
    let lock: number | undefined;
    let loaded = false;
    let kicked = false;
    const recovery: { strike: boolean; forward: number; drop: number }[] = [];
    for (let i = 0; i < 170; i++) {
      if (!e.act) state.rider.pos = { x: e.pos.x - side * .5, y: e.pos.y - .23 };
      bed.step();
      scene.tick(state, bed.events.splice(0));
      const q = scene.list(state, .5).find(row => row.kind === 'enemy' && row.id === e.id)!;
      const { sink } = recorder(1 / 64, state.clock.tick);
      if (!e.act) {
        if (recovery.length) break;
        continue;
      }
      lock ??= Math.atan2(e.act.dir.y, e.act.dir.x);
      expect(q.angle).toBeCloseTo(lock);
      layItem(q, { ...sink, picture(key, px, py, w, h, rot, _tint, _alpha, _ax, _ay, _add, _foot, drawn) {
        if (!key.includes(e.body)) return;
        expect(Math.sign(w)).toBe(side);
        const bend = backKickBend(q, sink, key, px, py, w, h, rot);
        if (q.state === 'recover') {
          expect(state.hazards.some(a => a.ownerId === e.id && a.phase === 'live')).toBe(false);
          expect(drawn?.from).toBe(0);
          if (!drawn) throw Error('Missing recovery on ' + key);
          for (const bit of [FLAG.stunned, FLAG.reduceMotion]) {
            expect(backKickBend({ ...q, flags: q.flags | bit }, sink, key, px, py, w, h, rot)).toBeUndefined();
          }
          const dx = drawn.dx - drawn.to * Math.sin(rot);
          const dy = drawn.dy + drawn.to * (Math.cos(rot) - 1);
          recovery.push({ strike: key.endsWith('_strike'), forward: side * dx / h, drop: (dy - dx * Math.tan(q.angle)) / h });
          return;
        }
        if (!bend) return;
        expect(bend.from).toBe(0);
        if (q.state === 'tell') {
          loaded = bend.dx * side < 0 && bend.dy < 0;
          return;
        }
        // S1 is the kick. On S2/S3 the heel comes back under the chest.
        if (state.clock.tick !== q.stateSince) return;
        const cone = state.hazards.find(a => a.ownerId === e.id && a.phase === 'live')?.shape;
        if (cone?.kind !== 'sector') throw Error('Missing live kick sector');
        const dx = bend.dx - bend.to * Math.sin(rot);
        const dy = bend.dy + bend.to * (Math.cos(rot) - 1);
        expect(dx * side).toBeLessThan(0);
        expect(Math.cos(Math.atan2(dy, dx) - cone.dir)).toBeGreaterThan(Math.cos(cone.halfAngle));
        kicked = true;
      } }, undefined, false, state);
      if (e.act?.state === 'tell') state.rider.pos.x = e.pos.x + side * 2;
    }
    expect(loaded).toBe(true);
    expect(kicked).toBe(true);
    expect(recovery[0]?.strike).toBe(true);
    const tip = recovery[Math.floor(recovery.length / 3)]!;
    const caught = recovery[Math.floor(2 * recovery.length / 3)]!;
    const settled = recovery.at(-1)!;
    expect(tip.forward).toBeGreaterThan(caught.forward);
    expect(caught.forward).toBeGreaterThan(0);
    expect(caught.drop).toBeGreaterThan(tip.drop);
    expect(settled.strike).toBe(false);
    expect(Math.abs(settled.forward)).toBeLessThan(caught.forward);
    expect(Math.abs(settled.drop)).toBeLessThan(caught.drop);
  });
