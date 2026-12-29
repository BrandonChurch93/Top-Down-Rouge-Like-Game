import { expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { layItem } from '../../../src/scenes/level/table';
import { hold, drop, showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { buildModules, createSim, firstRideStart } from '../../../src/sim';
import { lookFor } from '../../../src/world';
import type { PictureBend } from '../../../src/contracts/world';
import { bendWeight } from '../../../src/scenes/level/bend';
import { recoilChart } from '../../../src/scenes/level/recoil';
import { SceneModel } from '../../../src/scenes/level/model';
import { bodyId } from '../../../src/sim/enemies/index';
import { meleeBendLA2 } from '../../../src/world/bodies/melee-la2';
import { FLAG } from '../../../src/world/sheets/words';
import { cardOf, makeBed, nearOf, toItsSide } from '../../sim/enemies/driver';
import { recorder } from '../marks/raster';

it('winds and sweeps the first Giant Hook along its locked fan on the resident Thrall', ({ onTestFinished }) => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8'));
  const base = 'field-la2/enemy_la2_briar_thrall';
  showSheet(pack, pack.frames[base]!.sheet, true);
  onTestFinished(() => drop(pack));
  const sim = createSim({ ...firstRideStart(), level: 'LA2.2', firstRun: false }, 4, 'computer', buildModules());
  const { state, ctx } = sim, scene = new SceneModel();
  state.clock.wave = ctx.ticks(ctx.data.level('LA2.2').fights[0]!.atS) - 1;
  const seen = new Set<string>();
  for (let i = 0; i < ctx.ticks(15); i++) {
    scene.tick(state, sim.step([{ type: 'steer', x: 0, y: i < 14 ? 1000 : 0 }]).events);
    const rows = scene.list(state, .5);
    const row = rows.find(r => r.kind === 'enemy' && r.look === 'enemy_la2_giant_briar_thrall');
    if (!row?.state || !row.card?.startsWith('Giant Hook') || seen.has(row.state)) continue;
    const now = state.clock.tick + .5;
    if ((now - row.stateSince!) / (row.until! - row.stateSince!) < .5) continue;
    const { sink } = recorder(0, now);
    let bend: PictureBend | undefined;
    sink.picture = (key, ...p) => { if (key === base) bend = p[11]; };
    lookFor(row.kind, row.look, row.form)!(row, sink);
    expect(bend).toBeDefined();
    if (row.state !== 'recovery') {
      const fan = rows.find(r => r.kind === 'hazard' && r.look === 'sector.Hit')!;
      const along = bend!.dx * Math.cos(fan.angle) + bend!.dy * Math.sin(fan.angle);
      expect(Math.sign(along)).toBe(row.state === 'tell' ? -1 : 1);
      const fingers = bend!.pins!.points;
      const high = fingers.find(p => p.u > .85 && p.v > .5)!.dv;
      const low = fingers.find(p => p.u > .65 && p.v > .68)!.dv;
      expect(Math.sign(high - low)).toBe(row.state === 'tell' ? -1 : 1);
      expect(bendWeight(bend!, 0)).toBe(0);
    }
    seen.add(row.state);
    if (row.state === 'recovery') break;
  }
  expect([...seen]).toEqual(['tell', 'strike', 'recovery']);
});

it.each([['Dire Wolf', 'Cut-in'], ['Briar Thrall', 'Hook']] as const)(
  '%s loads and releases on the unmarked act, not the rider’s new position', (name, attack) => {
    const bed = makeBed();
    const { state } = bed;
    const { x, y } = state.rider.pos;
    const at = { x: x + nearOf(cardOf(attack)), y };
    const e = toItsSide(bed, bed.put(bodyId(bed.data, 'LA2', name), 'regular', at));
    e.slowMult = 0;
    for (let i = 0; i < 400 && e.act?.state !== 'tell'; i++) bed.step();
    expect(e.act?.card).toBe(cardOf(attack).heading);
    const { x: ax, y: ay } = e.act!.dir;
    const model = new SceneModel();
    function pose(tough = false, quiet = false) {
      model.tick(state, []);
      const row = model.list(state, 0).find(i => i.kind === 'enemy' && i.id === e.id)!;
      const key = (tough ? 'field-la2-tough/' : 'field-la2/') + row.look +
        (row.state === 'tell' || row.state === 'strike' ? '_' + row.state : '');
      return meleeBendLA2(quiet ? { ...row, flags: row.flags | FLAG.reduceMotion } : row,
        recorder(0, state.clock.tick).sink, key, 0, 0, -1, 1, 0);
    }
    const advance = (share = 1) => bed.step(Math.floor((e.act!.until-state.clock.tick)*share));
    advance(.75);
    const load = pose()!;
    expect(load.dx*ax + load.dy*ay).toBeLessThan(-.06);
    expect(pose(true, true)).toBeUndefined();
    e.stunUntil = state.clock.tick + 3;
    bed.step();
    expect(pose()).toBeUndefined();
    bed.step(3);
    state.rider.pos.x -= 3*ay;
    state.rider.pos.y += 3*ax;
    advance();
    expect(e.act!.state).toBe('strike');
    function jaw() {
      model.tick(state, []);
      const row = model.list(state, 0).find(i => i.kind === 'enemy' && i.id === e.id)!;
      const { sink } = recorder(0, state.clock.tick);
      let bend: PictureBend | undefined;
      sink.picture = (...args) => {
        if (args[0] === 'field-la2/enemy_la2_dire_wolf_strike') bend = args[12];
      };
      const pack = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8'));
      hold(pack);
      try { layItem(row, sink); } finally { drop(pack); }
      expect(bend?.pins).toBeDefined();
      const at = (x: number, y: number) => bend!.pins!.points.find(p => p.u === x/192 && p.v === y/115)!;
      const paw = at(166, 78);
      expect(Math.hypot(paw.du, paw.dv)).toBe(0);
      return at(166, 62);
    }
    const open = attack === 'Cut-in' ? jaw() : undefined;
    const first = pose()!;
    advance(.45);
    const hit = pose(true)!;
    expect(hit.dx*ax + hit.dy*ay).toBeGreaterThan(.085);
    expect(bendWeight(hit, -.14)).toBe(0);
    if (open) {
      const shut = jaw();
      expect(shut.du - open.du).toBeGreaterThan(12/192);
      expect(shut.dv - open.dv).toBeLessThan(-9/115);
    }
    if (attack === 'Hook') {
      const claws = (bend: typeof hit) => {
        const { positions, uvs } = recoilChart(bend, -1, 1, 0, .5, 1);
        const hand = (row: number) => {
          const u = 157/192, v = row/179;
          const i = uvs.findIndex((x, j) => j%2 === 0 && x === Math.fround(u) && uvs[j+1] === Math.fround(v));
          expect(i).toBeGreaterThanOrEqual(0);
          return { x: positions[i]! + u - .5, y: positions[i+1]! + 1 - v };
        };
        return { high: hand(94), low: hand(130) };
      };
      const { high, low } = claws(pose()!);
      for (const hand of [high, low]) expect(hand.x*ax + hand.y*ay).toBeGreaterThan(.085);
      const start = claws(first);
      expect(low.y-high.y).toBeLessThan(start.low.y-start.high.y);
    }
    advance();
    expect(e.act!.state).toBe('recover');
    const skid = pose()!;
    expect(Math.sign(skid.dx*ax + skid.dy*ay)).toBe(attack === 'Hook' ? 1 : -1);
    advance();
    expect(pose()).toBeUndefined();
  });
