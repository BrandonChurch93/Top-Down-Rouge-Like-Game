import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { lookFor } from '../../../src/world';
import { drop, showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { made, put, standOutStart, step } from '../../sim/weapons/made_loop';
import { recorder } from '../marks/raster';

it('burns the resident LA4.3 Scarab seam until the Lit Fuse circle hits', ({ onTestFinished }) => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la4/pack.json', 'utf8'));
  const look = 'enemy_la4_cinder_scarab', key = 'field-la4/' + look;
  showSheet(pack, pack.frames[key]!.sheet, true);
  onTestFinished(() => drop(pack));
  const run = made('LA4.3', null);
  standOutStart(run);
  const { state, ctx } = run.sim, scene = new SceneModel();
  const scarab = put(run, look, { x: .62, y: .12 });
  const paint = lookFor('enemy', look, 'regular')!;
  let end = 0, previous = 0, ring = -1;
  for (let i = 0; i < ctx.ticks(6); i++) {
    const events = step(run);
    scene.tick(state, events);
    const now = state.clock.tick;
    const row = scene.list(state, .5).find(q => q.kind === 'enemy' && q.id === scarab.id);
    const { sink, parts } = recorder(.01, now + .5);
    let body: number[] = [];
    sink.picture = (name, x, y, w, h, rot, _tint, alpha) => {
      if (name === key && alpha > 0) body = [x, y, w, h, rot];
    };
    if (row) paint(row, sink);
    const tip = parts.filter(p => p.colour === 0xffffcf);
    if (end && now === end) {
      expect(tip).toHaveLength(0);
      expect(previous).toBeGreaterThan(98);
      expect(events.some(e => e.type === 'attackBeat' && e.id === scarab.id && e.hazard === ring &&
        e.beat === 'strike' && e.attack === 'Lit Fuse')).toBe(true);
      expect(state.hazards.find(h => h.id === ring)).toMatchObject({ phase: 'live', class: 'Heavy' });
      return;
    }
    if (row?.state !== 'tell' || row.card !== 'Lit Fuse, Sapper') continue;
    const circle = state.hazards.find(h => h.ownerId === scarab.id && h.phase === 'tell');
    expect(circle?.shape.kind).toBe('circle');
    ring = circle!.id;
    expect(tip).toHaveLength(1);
    const [x, y, w, h, rot] = body;
    const dx = tip[0]!.x - x!, dy = tip[0]!.y - y!;
    const u = 96 + 192*(dx*Math.cos(rot!) + dy*Math.sin(rot!))/w!;
    const v = 174 + 174*(dy*Math.cos(rot!) - dx*Math.sin(rot!))/h!;
    if (!end) expect(u).toBeCloseTo(55);
    expect(u).toBeGreaterThanOrEqual(previous - .001);
    expect(v).toBeGreaterThanOrEqual(84);
    expect(v).toBeLessThan(97);
    previous = u;
    end = row.until!;
  }
  throw Error('No completed Lit Fuse');
});
