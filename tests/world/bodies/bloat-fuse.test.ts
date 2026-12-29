import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { lookFor } from '../../../src/world';
import { drop, showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { makeBed } from '../../sim/enemies/driver';
import { recorder } from '../marks/raster';

it('burns the standing Bloat Corpse fuse into the late tell cut without restarting before the blast', ({ onTestFinished }) => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la3/pack.json', 'utf8'));
  const key = 'field-la3/enemy_la3_bloat_corpse';
  showSheet(pack, pack.frames[key]!.sheet, true);
  onTestFinished(() => drop(pack));
  const bed = makeBed(undefined, undefined, 'LA3.6'), scene = new SceneModel();
  const { state } = bed;
  const body = bed.put('enemy_la3_bloat_corpse', 'regular', { x: state.rider.pos.x + 1.2, y: state.rider.pos.y });
  for (let i = 0; i < 400 && body.act?.state !== 'tell'; i++) bed.step();
  expect(body.act?.card).toBe('Lit Fuse, Sapper');
  const blast = body.act!.until;
  const draw = () => {
    scene.tick(state, []);
    const row = scene.list(state, 1).find(r => r.kind === 'enemy' && r.id === body.id);
    const { sink, parts } = recorder(0, state.clock.tick);
    let cut = '', belly: number[] = [];
    sink.picture = (id, x, y, w, h, rot, _rgb, _a, ax, ay, _add, _clip, bend) => {
      if (!id.startsWith(key)) return;
      cut = id;
      if (id !== key || !bend) return;
      const u = w*(129/182 - ax!), v = h*(81/192 - ay!);
      const k = (v - bend.from)/(bend.to - bend.from);
      belly = [x + u*Math.cos(rot) - v*Math.sin(rot) + k*bend.dx,
        y + u*Math.sin(rot) + v*Math.cos(rot) + k*bend.dy];
    };
    if (row) lookFor(row.kind, row.look, row.form)!(row, sink);
    const pressure = parts.find(p => p.colour === 0xfff7cd);
    if (cut === key && state.clock.tick < blast) {
      expect(pressure).toBeDefined();
      expect(pressure!.x).toBeCloseTo(belly[0]!);
      expect(pressure!.y).toBeCloseTo(belly[1]!);
    }
    return { cut, size: pressure?.sx, fuse: parts.find(p => p.colour === 0xad7440)?.sx };
  };
  const first = draw();
  bed.step(blast - state.clock.tick - 1);
  const last = draw();
  expect(last.cut).toBe(key);
  expect(last.size).toBeGreaterThan(first.size!);
  expect(last.fuse).toBeLessThan(first.fuse!);
  showSheet(pack, pack.frames[key + '_tell']!.sheet, true);
  expect(draw()).toMatchObject({ cut: key + '_tell', fuse: last.fuse });
  bed.step();
  expect(state.hazards.some(h => h.ownerId === body.id && h.phase === 'live' && (h.raw ?? 0) > 0)).toBe(true);
  expect(draw()).toMatchObject({ fuse: undefined, size: undefined });
});
