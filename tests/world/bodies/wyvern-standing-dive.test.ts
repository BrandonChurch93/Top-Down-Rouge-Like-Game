import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { SceneModel } from '../../../src/scenes/level/model';
import { recoilChart } from '../../../src/scenes/level/recoil';
import { lookFor } from '../../../src/world';
import { SHADOW_FRAME } from '../../../src/world/bodies/regular';
import { drop, showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { made, put, standOutStart, step } from '../../sim/weapons/made_loop';
import { recorder } from '../marks/raster';

it('lifts the standing Crag Wyvern and plants both claws on the first live Dive shadow', ({ onTestFinished }) => {
  const look = 'enemy_la5_crag_wyvern', key = 'field-la5/' + look;
  for (const [land, name] of [['la5', key], ['common', SHADOW_FRAME]] as const) {
    const pack: PackJson = JSON.parse(readFileSync('public/assets/' + land + '/pack.json', 'utf8'));
    showSheet(pack, pack.frames[name]!.sheet, true);
    onTestFinished(() => drop(pack));
  }
  const run = made('LA5.4', null);
  standOutStart(run);
  const { state, ctx } = run.sim, scene = new SceneModel();
  const bird = put(run, look, { x: 0, y: -2.4 });
  const paint = lookFor('enemy', look, 'regular')!;
  let lift = 0;
  for (let i = 0; i < ctx.ticks(6); i++) {
    const events = step(run);
    scene.tick(state, events);
    if (bird.act?.state !== 'strike') continue;
    const hit = events.some(e => e.type === 'riderHit' && e.attack === 'Dive' && e.from === bird.id);
    for (const quiet of [false, true]) {
      scene.setReduceMotion(quiet);
      const row = scene.list(state, 1).find(q => q.kind === 'enemy' && q.id === bird.id)!;
      const pics: Parameters<WorldSink['picture']>[] = [];
      const { sink } = recorder(.01, state.clock.tick);
      sink.picture = (...args) => pics.push(args);
      paint(row, sink);
      const shadow = pics.find(p => p[0] === SHADOW_FRAME)!;
      expect([shadow[1], shadow[2]]).toEqual([bird.pos.x, bird.pos.y]);
      const [, , y, w, h, rot, , , ax, ay, , , bend] = pics.find(p => p[0] === key)!;
      if (!hit) {
        if (!quiet) lift = Math.max(lift, -(bend?.dy ?? 0)/h);
        continue;
      }
      expect(lift).toBeGreaterThan(.3);
      expect(bend?.pins).toBeDefined();
      const { uvs, positions } = recoilChart(bend!, w, h, rot, ax!, ay!);
      for (const [col, line] of [[62, 83], [79, 75]] as const) {
        const j = uvs.findIndex((u, n) => n%2 === 0 && u === Math.fround(col/192) && uvs[n+1] === Math.fround(line/108));
        expect(j).toBeGreaterThanOrEqual(0);
        expect(y + positions[j+1]!).toBeCloseTo(shadow[2], 5);
      }
    }
    if (hit) return;
  }
  throw Error('No Dive hit');
});
