import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { recoilBounds } from '../../../src/scenes/level/bend';
import { recoilChart } from '../../../src/scenes/level/recoil';
import { FLAG, lookFor } from '../../../src/world';
import { showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { bossFixture, enter, own, rideTo, tick } from '../../sim/boss/helpers';
import { recorder } from '../marks/raster';
import { makeBed, VIEW_OF_ONE } from '../../sim/enemies/driver';

it('holds a planted Blackthorn brace only during the quiet resident Shove warning', ({ onTestFinished }) => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la7/pack.json', 'utf8'));
  const key = 'field-la7/enemy_la7_blackthorn_knight', sheet = pack.frames[key]!.sheet;
  showSheet(pack, sheet, true);
  onTestFinished(() => { showSheet(pack, sheet, false); });
  const bed = makeBed(1, VIEW_OF_ONE, 'LA7.2'), scene = new SceneModel();
  const { state, ctx } = bed, { x, y } = state.rider.pos;
  const knight = bed.put('enemy_la7_blackthorn_knight', 'regular', { x: x + .12, y: y - .85 });
  for (let i = 0; !knight.act && i < ctx.ticks(6); i++) bed.step();
  expect(knight.act?.card).toBe('Shield Shove, Heavy Shieldbearer');
  const { dir, until } = knight.act!;
  for (;;) {
    scene.tick(state, bed.events.splice(0));
    const row = scene.list(state, 1).find(o => o.kind === 'enemy' && o.id === knight.id)!;
    const { sink } = recorder(0, state.clock.tick);
    let painted = false;
    sink.picture = (name, _px, _py, w, h, rot, _rgb, _alpha, ax, ay, _add, _cut, bend) => {
      if (name !== key) return;
      painted = true;
      if (state.clock.tick === until) {
        expect(row.state).toBe('strike');
        expect(bend).toBeUndefined();
        return;
      }
      const height = Math.abs(w)*175/192;
      for (const [u, v, reach] of [[125, 94, -.09], [76, 175, 0]] as const) {
        const b = recoilBounds(recoilChart(bend!, w, h, rot, ax!, ay!,
          (u-.1)/192, (v-.1)/175, (u+.1)/192, v/175), 0, 0);
        expect(((b.x0+b.x1)/2 - (u/192-.5)*w)/height).toBeCloseTo(reach*dir.x, 2);
        expect((b.y0+b.y1)/2/height - (v/175-1)).toBeCloseTo(reach*dir.y, 2);
      }
    };
    lookFor(row.kind, row.look, row.form)!({ ...row, flags: row.flags | FLAG.reduceMotion }, sink);
    expect(painted).toBe(true);
    if (state.clock.tick >= until) break;
    bed.step();
  }
});

it('braces, punches on lock and drops the regular Blackthorn shield on the first unguarded tick', ({ onTestFinished }) => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la7/pack.json', 'utf8'));
  const key = 'field-la7/enemy_la7_blackthorn_knight', sheet = pack.frames[key]!.sheet;
  showSheet(pack, sheet, true);
  onTestFinished(() => { showSheet(pack, sheet, false); });
  const bed = makeBed(1, VIEW_OF_ONE, 'LA7.2'), scene = new SceneModel();
  const { state, ctx } = bed, { x, y } = state.rider.pos;
  const knight = bed.put('enemy_la7_blackthorn_knight', 'regular', { x: x + .12, y: y - .85 });
  for (let i = 0; !knight.act && i < ctx.ticks(6); i++) bed.step();
  expect(knight.act?.card).toBe('Shield Shove, Heavy Shieldbearer');
  const { dir, until } = knight.act!;
  state.rider.pos.x = knight.pos.x + 2;
  state.rider.pos.y = knight.pos.y - 1;
  const pose = () => {
    scene.tick(state, bed.events.splice(0));
    const row = scene.list(state, 1).find(o => o.kind === 'enemy' && o.id === knight.id)!;
    const { sink } = recorder(0, state.clock.tick);
    const offsets: { reach: number; drop: number; cross: number }[] = [];
    sink.picture = (name, px, py, w, h, rot, _rgb, _alpha, ax, ay, _add, _cut, bend) => {
      if (name !== key) return;
      const at = (u: number, v: number) => {
        const b = recoilBounds(recoilChart(bend ?? { from: 0, to: 0, dx: 0, dy: 0 }, w, h, rot, ax!, ay!,
          (u-.1)/192, (v-.1)/175, (u+.1)/192, v/175), px, py);
        return { x: ((b.x0+b.x1)/2 - px - (u/192-.5)*w)/h, y: ((b.y0+b.y1)/2 - py)/h - (v/175-1) };
      };
      const foot = at(96, 175), slab = at(125, 94);
      expect(Math.hypot(foot.x, foot.y)).toBeLessThan(.005);
      offsets.push({ reach: slab.x*dir.x + slab.y*dir.y, drop: slab.y, cross: slab.y*dir.x - slab.x*dir.y });
    };
    lookFor(row.kind, row.look, row.form)!(row, sink);
    return offsets[0]!;
  };
  bed.step(until - state.clock.tick - 1);
  expect(pose().reach).toBeLessThan(0);
  bed.step();
  expect(knight.act!.state).toBe('strike');
  const punch = pose();
  expect(Math.abs(Math.atan2(punch.cross, punch.reach))).toBeLessThan(35*Math.PI/180);
  bed.step(knight.act!.until - state.clock.tick);
  expect(knight.act!.state).toBe('recover');
  const open = pose();
  expect(open.drop).toBeGreaterThan(punch.drop + .05);
  bed.step(knight.act!.until - state.clock.tick - 1);
  expect(Math.abs(pose().drop)).toBeLessThan(.01);
});

it('plants the resident Blackthorn shield on the locked side through the first Slam and rear opening', ({ onTestFinished }) => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la7/pack.json', 'utf8'));
  const key = 'field-la7/enemy_la7_blackthorn_knight', sheet = pack.frames[key]!.sheet;
  showSheet(pack, sheet, true);
  onTestFinished(() => { showSheet(pack, sheet, false); });
  const f = bossFixture({ level: 'LA7.4', rider: true });
  const knight = enter(f, 0), scene = new SceneModel(), ring = f.state.boss!.ring!;
  let aim: number | undefined, raised = 0, hit = false, held = false, shoved = false;
  for (let n = 0; n < f.ctx.ticks(40); n++) {
    const move = own(f), slam = move.attack === 'bulwark';
    if (!slam && held) break;
    const p = knight.pos;
    if (slam && move.phase === 'tell') aim = move.aim;
    if (aim === undefined) rideTo(f, { x: p.x, y: p.y + (p.y > ring.y ? -2 : 2) });
    else {
      const back = aim + Math.PI + .48*Math.sin(n*.11);
      rideTo(f, { x: p.x + 2*Math.cos(back), y: p.y + 2*Math.sin(back) });
    }
    const state = f.state;
    scene.tick(state, []);
    const row = scene.list(state, 1).find(o => o.kind === 'enemy' && o.id === knight.id)!;
    if (row.card === 'G4' || row.card?.startsWith('Giant Shield Shove')) {
      const { sink } = recorder(.01, state.clock.tick);
      sink.picture = (name, x, y, w, h, rot, _rgb, _alpha, ax, ay, _add, _cut, bend) => {
        if (name !== key) return;
        expect(bend?.pins, row.card + ' ' + row.state).toBeDefined();
        const mesh = recoilChart(bend!, w, h, rot, ax!, ay!);
        const spiral = mesh.uvs.findIndex((u, i) => !(i % 2) && Math.abs(u-125/192) < .001 &&
          Math.abs(mesh.uvs[i+1]!-94/175) < .001);
        expect(spiral).toBeGreaterThanOrEqual(0);
        const dx = x + mesh.positions[spiral]! - row.x;
        const dy = y + mesh.positions[spiral+1]! - row.y + .5*h;
        const lock = slam ? aim! : move.aim;
        const along = dx*Math.cos(lock) + dy*Math.sin(lock);
        if (slam && row.state === 'tell') raised = Math.min(raised, dy);
        if (row.state === 'strike') {
          expect(along).toBeGreaterThan(.1);
          if (slam) { expect(dy - raised).toBeGreaterThan(.15); hit = true; }
          else shoved = true;
        } else if (slam && state.boss!.open) {
          expect(along).toBeGreaterThan(0);
          held = true;
        }
      };
      lookFor(row.kind, row.look, row.form)!(row, sink);
    }
    tick(f);
  }
  expect([shoved, hit, held]).toEqual([true, true, true]);
});
