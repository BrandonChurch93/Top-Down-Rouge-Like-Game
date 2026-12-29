import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { bendWeight } from '../../src/scenes/level/bend';
import { buildModules, createSim, firstRideStart } from '../../src/sim/index';
import { lookFor } from '../../src/world';
import { drop, hold, type PackJson } from '../../src/world/sheets/pack';
import { recorder } from './marks/raster';

it('braces and drives the resident Sandstone shield along the first locked LA4.4 cone', ({ onTestFinished }) => {
  const pack = JSON.parse(readFileSync('public/assets/la4/pack.json', 'utf8')) as PackJson;
  const base = { ...pack, frames: Object.fromEntries(Object.entries(pack.frames)
    .filter(([, f]) => pack.sheets[f.sheet]!.file === 'field-la4.webp')) };
  hold(base);
  onTestFinished(() => drop(base));
  const sim = createSim({ ...firstRideStart(), level: 'LA4.4', firstRun: false }, 1, 'computer', buildModules());
  const { state, ctx } = sim, scene = new SceneModel();
  state.clock.wave = ctx.ticks(ctx.data.level('LA4.4').fights[0]!.atS) - 1;
  const look = 'enemy_la4_giant_sandstone_golem';
  const paint = lookFor('enemy', look, 'giant')!;
  let locked: number | undefined, onset: number | undefined, hit = false;
  let initial: number | undefined;
  let brace: { x: number; y: number } | undefined;
  for (let n = 0; n < ctx.ticks(8); n++) {
    // Approach diagonally, then turn inside the locked fan.
    const elapsed = n - (onset ?? n);
    const { events } = sim.step(n === 181 ? [{ type: 'steer', x: 850, y: 520 }]
      : elapsed === 1 ? [{ type: 'steer', x: 1000, y: 0 }]
      : elapsed === 10 ? [{ type: 'steer', x: 0, y: 0 }] : []);
    scene.tick(state, events);
    const row = scene.list(state, .8).find(i => i.kind === 'enemy' && i.look === look);
    if (!row) continue;
    if (row.state === 'recovery') {
      expect(hit).toBe(true);
      return;
    }
    if (row.state !== 'tell' && row.state !== 'strike') continue;
    const cone = state.hazards.find(h => h.ownerId === row.id && h.attack === 'Giant Shield Shove')!.shape;
    if (cone.kind !== 'sector') throw Error('Missing shove cone');
    if (locked === undefined) { locked = cone.dir; onset = n; }
    expect(cone.dir).toBe(locked);
    const { sink } = recorder(.01, state.clock.tick + .8);
    let painted = false;
    sink.picture = (key, x, y, w, h, rot, _rgb, alpha, ax, ay, _add, _foot, bend) => {
      if (key !== 'field-la4/enemy_la4_sandstone_golem' || alpha <= 0) return;
      painted = true;
      expect([x, y]).toEqual([cone.x, cone.y]);
      // Track the centre iron hoop on the approved 192 × 175 cut.
      const u = (148 / 192 - ax!) * w, v = (87 / 175 - ay!) * h;
      const k = bend ? bendWeight(bend, v) : 0;
      const px = u * Math.cos(rot) - v * Math.sin(rot) + k * (bend?.dx ?? 0);
      const py = u * Math.sin(rot) + v * Math.cos(rot) + k * (bend?.dy ?? 0);
      const along = (x: number, y: number) => x * Math.cos(cone.dir) + y * Math.sin(cone.dir);
      if (row.state === 'tell') {
        initial ??= along(px, py);
        brace = { x: px, y: py };
      } else {
        expect(along(brace!.x, brace!.y)).toBeLessThan(initial!);
        const dx = px - brace!.x, dy = py - brace!.y;
        expect(along(dx, dy)).toBeGreaterThan(Math.hypot(dx, dy) * Math.cos(cone.halfAngle));
      }
    };
    paint(row, sink);
    expect(painted).toBe(true);
    if (events.some(e => e.type === 'riderHit' && e.from === row.id && e.attack === 'Giant Shield Shove')) hit = true;
  }
  throw Error('No completed shove');
});
