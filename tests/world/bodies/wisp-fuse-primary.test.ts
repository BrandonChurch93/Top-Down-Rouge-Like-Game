import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import type { PictureSink } from '../../../src/scenes/level/table';
import { bodyId } from '../../../src/sim/enemies/bodies';
import { RAY } from '../../../src/sim/enemies/shards';
import { FLAG, lookFor } from '../../../src/world';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { recorder } from '../../scenes/level/run';
import { makeBed, VIEW_OF_ONE } from '../../sim/enemies/driver';

it('winds the standing Wisp cage until the real Lit Fuse releases its shards', ({ onTestFinished }) => {
  const bed = makeBed(1, VIEW_OF_ONE, 'LA5.3');
  const { state, ctx } = bed, scene = new SceneModel();
  const look = bodyId(ctx.data, 'LA5', 'Shatter Wisp'), key = 'field-la5/' + look;
  const pack = JSON.parse(readFileSync('public/assets/la5/pack.json', 'utf8')) as PackJson;
  const art = { ...pack, frames: { [key]: pack.frames[key]! } };
  hold(art);
  onTestFinished(() => drop(art));
  const wisp = bed.put(look, 'regular', { x: state.rider.pos.x - 2, y: state.rider.pos.y });
  const step = (n = 1) => bed.step(n, () => scene.tick(state, bed.events.splice(0)));
  for (let i = 0; i < 360 && !wisp.act; i++) step();
  expect(wisp.act).toMatchObject({ state: 'tell', card: 'Lit Fuse, Sapper' });
  const draw = (quiet = false) => {
    const row = scene.list(state, 0).find(q => q.kind === 'enemy' && q.id === wisp.id)!;
    const { sink, parts, pictures } = recorder();
    const cage: Parameters<NonNullable<PictureSink['part']>>[] = [];
    sink.part = (...args) => { if (args[0] === key) cage.push(args); };
    lookFor(row.kind, row.look, row.form)!({ ...row, flags: row.flags | (quiet ? FLAG.reduceMotion : 0) },
      { ...sink, now: state.clock.tick });
    const core = parts.find(p => p.colour === 0x2574a7)!;
    const bead = parts.find(p => p.shape === 'disc' && p.colour === 0xffffff)!;
    const crystal = pictures.find(p => p.frame === key)!;
    return { turn: cage[0]![5] - crystal.rot, gap: Math.hypot(core.x-bead.x, core.y-bead.y) };
  };
  const first = draw(), still = draw(true);
  step(wisp.act!.until - state.clock.tick - 1);
  const last = draw();
  expect(Math.abs(last.turn-first.turn)).toBeGreaterThan(5);
  expect(last.gap).toBeLessThan(first.gap / 10);
  expect(draw(true).turn).toBeCloseTo(still.turn);
  expect(state.hazards.some(h => h.own['hand'] === RAY)).toBe(false);
  step(3);
  expect(state.hazards.filter(h => h.own['hand'] === RAY && h.phase === 'tell')).toHaveLength(3);
});
