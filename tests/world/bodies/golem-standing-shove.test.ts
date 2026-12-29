import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { bendWeight } from '../../../src/scenes/level/bend';
import { SceneModel } from '../../../src/scenes/level/model';
import { lookFor } from '../../../src/world';
import { drop, showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { made, put, standOutStart, step } from '../../sim/weapons/made_loop';
import { recorder } from '../marks/raster';

it('holds the standing hoop loaded from the first quiet Shield Shove warning to release', ({ onTestFinished }) => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la4/pack.json', 'utf8'));
  const look = 'enemy_la4_sandstone_golem', key = 'field-la4/' + look;
  showSheet(pack, pack.frames[key]!.sheet, true);
  onTestFinished(() => drop(pack));
  const run = made('LA4.2', null);
  standOutStart(run);
  const { state, ctx } = run.sim, scene = new SceneModel();
  scene.setReduceMotion(true);
  const golem = put(run, look, { x: -.78, y: .46 });
  const paint = lookFor('enemy', look, 'regular')!;
  let ticks = 0;
  for (let n = 0; n < ctx.ticks(6); n++) {
    const events = step(run);
    scene.tick(state, events);
    const row = scene.list(state, .5).find(i => i.kind === 'enemy' && i.id === golem.id)!;
    if (row.state !== 'tell') continue;
    const { sink } = recorder(.01, state.clock.tick + .5);
    sink.picture = (name, _x, _y, w, h, rot, _rgb, alpha, ax, ay, _add, _foot, bend) => {
      if (name !== key || alpha <= 0) return;
      const u = (148/192 - ax!) * w, v = (87/175 - ay!) * h;
      const k = bend ? bendWeight(bend, v) : 0;
      const x = u*Math.cos(rot) - v*Math.sin(rot) + k*(bend?.dx ?? 0) - u;
      const y = u*Math.sin(rot) + v*Math.cos(rot) + k*(bend?.dy ?? 0) + 88/192*Math.abs(w);
      expect(x/Math.abs(w)).toBeCloseTo(-.085*golem.act!.dir.x, 5);
      expect(y/Math.abs(w)).toBeCloseTo(-.085*golem.act!.dir.y, 5);
      expect(bendWeight(bend!, 0)).toBe(0);
      ticks++;
    };
    paint(row, sink);
    if (state.clock.tick + 1 === row.until) {
      expect(ticks).toBe(row.until - row.stateSince!);
      return;
    }
  }
  throw Error('No completed quiet Shield Shove tell');
});

it('braces the regular LA4.2 standing shield and drives its hoop through the locked shove', ({ onTestFinished }) => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la4/pack.json', 'utf8'));
  const look = 'enemy_la4_sandstone_golem', key = 'field-la4/' + look;
  showSheet(pack, pack.frames[key]!.sheet, true);
  onTestFinished(() => drop(pack));
  const run = made('LA4.2', null);
  standOutStart(run);
  const { state, ctx } = run.sim, scene = new SceneModel();
  const golem = put(run, look, { x: -.78, y: .46 });
  const paint = lookFor('enemy', look, 'regular')!;
  let brace: { x: number; y: number } | undefined, lock: number | undefined, hit = false, strikes = 0;
  for (let n = 0; n < ctx.ticks(6); n++) {
    const events = step(run);
    scene.tick(state, events);
    const row = scene.list(state, .5).find(i => i.kind === 'enemy' && i.id === golem.id)!;
    if (row.state !== 'tell' && row.state !== 'strike') continue;
    const now = state.clock.tick;
    const dir = golem.act!.dir;
    lock ??= Math.atan2(dir.y, dir.x);
    const c = Math.cos(lock), s = Math.sin(lock);
    const { sink } = recorder(.01, now + .5);
    let painted = false;
    sink.picture = (name, _x, _y, w, h, rot, _rgb, alpha, ax, ay, _add, _foot, bend) => {
      if (name !== key || alpha <= 0) return;
      painted = true;
      const u = (148/192 - ax!) * w, v = (87/175 - ay!) * h;
      const k = bend ? bendWeight(bend, v) : 0;
      const x = u*Math.cos(rot) - v*Math.sin(rot) + k*(bend?.dx ?? 0) - u;
      const y = u*Math.sin(rot) + v*Math.cos(rot) + k*(bend?.dy ?? 0) + 88/192*Math.abs(w);
      if (row.state === 'tell') {
        if (now + 1 === row.until) expect(x*c + y*s).toBeLessThan(-.05*Math.abs(w));
        brace = { x, y };
      } else {
        const dx = x - brace!.x, dy = y - brace!.y;
        const cone = state.hazards.find(h => h.ownerId === golem.id && h.phase === 'live')?.shape;
        if (cone?.kind !== 'sector') throw Error('Missing live shove cone');
        expect(cone.dir).toBeCloseTo(Math.atan2(s, c), 5);
        expect(dx*c + dy*s).toBeGreaterThan(Math.hypot(dx, dy)*Math.cos(cone.halfAngle));
        expect(x*c + y*s).toBeGreaterThan(.1*Math.abs(w));
        strikes++;
      }
    };
    paint(row, sink);
    expect(painted).toBe(true);
    if (events.some(e => e.type === 'riderHit' && e.from === golem.id && e.class === 'Hit')) hit = true;
    if (strikes && now + 1 === row.until) {
      expect(strikes).toBe(row.until - row.stateSince!);
      expect(hit).toBe(true);
      return;
    }
  }
  throw Error('No completed Shield Shove');
});
