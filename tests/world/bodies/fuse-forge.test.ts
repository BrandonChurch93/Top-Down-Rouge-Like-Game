import { readFileSync } from 'node:fs';
import { expect, it, onTestFinished } from 'vitest';
import { bendWeight } from '../../../src/scenes/level/bend';
import { lookFor } from '../../../src/world';
import { drop, showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { SceneModel } from '../../../src/scenes/level/model';
import { bodyId } from '../../../src/sim/enemies/bodies';
import { fuseForge } from '../../../src/world/bodies/fuse-forge';
import { FLAG } from '../../../src/world/sheets/words';
import { makeBed, VIEW_OF_ONE } from '../../sim/enemies/driver';
import { recorder } from '../marks/raster';

it.each([
  [4, 'Cinder Scarab', 192, 174, 101, 96, 0xffaa32],
  [5, 'Shatter Wisp', 162, 192, 96, 112, 0xbaf5ff],
  [6, 'Magma Imp', 178, 192, 106, 141, 0xffbc55],
] as const)('attaches LA%i %s Deep Fuse to the standing W4 landmark', (land, name, width, height, u, v, colour) => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la' + land + '/pack.json', 'utf8'));
  const bed = makeBed(1, VIEW_OF_ONE, `LA${land}.3`);
  const { state, ctx } = bed, scene = new SceneModel();
  const unit = bed.put(bodyId(ctx.data, 'LA' + land, name), 'elite',
    { x: state.rider.pos.x + 1.2, y: state.rider.pos.y });
  const key = 'field-la' + land + '/' + unit.body;
  showSheet(pack, pack.frames[key]!.sheet, true);
  onTestFinished(() => drop(pack));
  for (let i = 0; i < 180 && !unit.act; i++) bed.step(1, () => scene.tick(state, bed.events.splice(0)));
  const act = unit.act!;
  expect(act.card).toBe('Deep Fuse, elite Sapper');
  const w4 = Math.ceil(act.until - (act.until-act.since)/4);
  for (const now of [w4-1, w4, act.until-1]) {
    bed.step(now-state.clock.tick, () => scene.tick(state, bed.events.splice(0)));
    const row = scene.list(state, 1).find(o => o.kind === 'enemy' && o.id === unit.id)!;
    const { sink, parts } = recorder(0, now);
    let anchor: { x: number; y: number; pixel: number } | undefined;
    sink.picture = (id, x, y, w, h, rot, _rgb, alpha, ax, ay, _add, _clip, bend) => {
      if (id !== key || !alpha) return;
      const remaining = 4*(act.until-now)/(act.until-act.since);
      const row = v - remaining*(land === 4 ? 0 : land === 5 ? 13 : 9);
      const a = (u/width-ax!)*w, b = (row/height-ay!)*h;
      const k = bend ? bendWeight(bend, b) : 0;
      anchor = { x: x + a*Math.cos(rot) - b*Math.sin(rot) + k*(bend?.dx ?? 0),
        y: y + a*Math.sin(rot) + b*Math.cos(rot) + k*(bend?.dy ?? 0), pixel: h/height };
    };
    lookFor('enemy', row.look, row.form)!(row, sink);
    expect(anchor).toBeDefined();
    const sign = parts.find(p => p.colour === colour);
    if (now < w4) { expect(sign).toBeUndefined(); continue; }
    expect(sign).toBeDefined();
    // The first crack starts one pixel inside the extended bar.
    const back = land === 4 ? sign!.sx/2 - anchor!.pixel : 0;
    expect(sign!.x-back*Math.cos(sign!.rot)).toBeCloseTo(anchor!.x, 5);
    expect(sign!.y-back*Math.sin(sign!.rot)).toBeCloseTo(anchor!.y, 5);
  }
});

it.each([[4, 'Cinder Scarab'], [5, 'Shatter Wisp'], [6, 'Magma Imp']] as const)(
  'LA%i %s strains only in Deep Fuse W4 and holds fixed in reduced motion', (land, name) => {
    const bed = makeBed(1, VIEW_OF_ONE, `LA${land}.3`);
    const { state, ctx } = bed, scene = new SceneModel();
    const unit = bed.put(bodyId(ctx.data, 'LA' + land, name), 'elite',
      { x: state.rider.pos.x - 1.2, y: state.rider.pos.y });
    for (let i = 0; i < 180 && !unit.act; i++) bed.step(1, () => scene.tick(state, bed.events.splice(0)));
    const body = scene.list(state, 0).find(o => o.kind === 'enemy' && o.id === unit.id)!;
    expect(body.card).toBe('Deep Fuse, elite Sapper');
    const end = body.until!, w4 = Math.ceil(end - (end - body.stateSince!)/4);
    const draw = (tick: number, flags = body.flags, card = body.card) => {
      const { sink, parts } = recorder(0, tick);
      fuseForge({ ...body, flags, card }, sink, 'field-la' + land + '/' + body.look + '_tell', 0, 0, -1, 1, .1);
      return parts;
    };
    expect(draw(w4 - 1)).toHaveLength(0);
    expect(draw(w4).length).toBeGreaterThan(0);
    expect(draw(w4)).not.toEqual(draw(end - 1));
    expect(draw(end)).toHaveLength(0);
    expect(draw(end - 1, 0, 'Lit Fuse, Sapper')).toHaveLength(0);
    const fixed = draw(w4, FLAG.reduceMotion);
    expect(fixed.length).toBeGreaterThan(0);
    expect(fixed).toEqual(draw(end - 1, FLAG.reduceMotion));
  });
