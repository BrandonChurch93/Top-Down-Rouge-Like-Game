import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { bendWeight } from '../../../src/scenes/level/bend';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart } from '../../../src/sim';
import { lookFor } from '../../../src/world';
import { drop, showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { eliteLA6 } from '../../../src/world/bodies/elite-la6';
import { FLAG } from '../../../src/world/sheets/words';
import { item, recorder } from '../marks/raster';

const champion = 'enemy_la6_dread_champion', warlock = 'enemy_la6_brimstone_warlock';
const cleave = 'X-Cleave Finish, Dread Champion', barrage = 'Tri-Orb Barrage, Brimstone Warlock';

it('locks the standing fan and spends standing orbs in launch order on LA6.5', ({ onTestFinished }) => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la6/pack.json', 'utf8'));
  showSheet(pack, pack.frames['field-la6/' + warlock]!.sheet, true);
  onTestFinished(() => drop(pack));
  for (const [body, form] of [['enemy_la6_cinder_acolyte', 'elite'], [warlock, 'namedElite']] as const) {
    const sim = createSim({ ...firstRideStart(), level: 'LA6.5', firstRun: false }, 1, 'computer', buildModules());
    const { state, ctx } = sim, scene = new SceneModel();
    const enemy = ctx.modules.enemies.spawn(state, ctx, { body, form, pos: { x: 3, y: -1 },
      hp: null, hpMult: 1, slot: -1 });
    const fan = form === 'elite', count = fan ? 1 : 3;
    let seen = 0;
    for (let i = 0; i < 300 && seen < count; i++) {
      scene.tick(state, sim.step([]).events);
      const row = scene.list(state, 1).find(r => r.kind === 'enemy' && r.id === enemy.id);
      if (row?.state !== 'tell' || row.until !== state.clock.tick + 1) continue;
      expect(row.card).toBe(fan ? 'Fan Shot, elite Skirmisher' : barrage);
      const { sink, parts } = recorder(0, state.clock.tick);
      const sockets: number[][] = [];
      sink.picture = (key, x, y, w, h, rot, _rgb, _alpha, _ax, _ay, _add, _clip, bend) => {
        expect(key).toBe('field-la6/' + body);
        for (const [u, v] of fan ? [[155/175, 67/192]] : [[478/506, 144/396], [416/506, 177/396], [429/506, 99/396]]) {
          const dx = (u! - .5)*w, dy = (v! - 1)*h, k = bend ? bendWeight(bend, dy) : 0;
          sockets.push([x + dx*Math.cos(rot) - dy*Math.sin(rot) + k*(bend?.dx ?? 0),
            y + dx*Math.sin(rot) + dy*Math.cos(rot) + k*(bend?.dy ?? 0)]);
        }
      };
      lookFor(row.kind, row.look, row.form)!(row, sink);
      if (fan) {
        const rays = parts.filter(p => p.colour === 0xffedd5);
        expect(rays).toHaveLength(3);
        rays.forEach((p, j) => {
          expect(p.rot).toBeCloseTo(row.angle + (j - 1)*Math.PI/10);
          expect(p.x - p.sx/.88*Math.cos(p.rot)).toBeCloseTo(sockets[0]![0]!, 5);
          expect(p.y - p.sx/.88*Math.sin(p.rot)).toBeCloseTo(sockets[0]![1]!, 5);
        });
      } else {
        const marks = parts.filter(p => p.colour === 0x211724 || p.shape === 'annulus' && p.colour === 0x160f17);
        expect(marks.map(p => p.shape)).toEqual([...Array(seen).fill('disc'), 'annulus']);
        marks.forEach((p, j) => {
          expect(p.x).toBeCloseTo(sockets[j]![0]!, 5);
          expect(p.y).toBeCloseTo(sockets[j]![1]!, 5);
        });
        expect(parts.find(p => p.shape === 'diamond')!.rot).toBeCloseTo(row.angle);
      }
      seen++;
    }
    expect(seen).toBe(count);
  }
});

function draw(look: string, card: string, now: number, angle = 0, flags = 0, state = 'tell') {
  const { sink, parts } = recorder(0, now);
  const actor = item('enemy', { look, flags, state, card, angle, stateSince: 10, until: 60, form: 'namedElite' });
  const tier = flags & FLAG.veteran ? '-veteran' : '';
  eliteLA6(actor, sink, 'field-la6' + tier + '/' + look + '_tell', 0, 0, -506, 396, 0);
  return parts;
}

it('gathers the standing X-Cleave lock on both real edges before the open strike', ({ onTestFinished }) => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la6/pack.json', 'utf8'));
  const key = 'field-la6/' + champion;
  showSheet(pack, pack.frames[key]!.sheet, true);
  onTestFinished(() => drop(pack));
  const sim = createSim({ ...firstRideStart(), level: 'LA6.5', firstRun: false }, 1, 'computer', buildModules());
  const { state, ctx } = sim, scene = new SceneModel();
  const enemy = ctx.modules.enemies.spawn(state, ctx, { body: champion, form: 'namedElite',
    pos: { x: 1.5, y: -.5 }, hp: null, hpMult: 1, slot: -1 });
  const frames: number[][] = [];
  for (let i = 0; i < 150; i++) {
    scene.tick(state, sim.step([]).events);
    const row = scene.list(state, 1).find(r => r.kind === 'enemy' && r.id === enemy.id);
    if (row?.card !== cleave) continue;
    const now = state.clock.tick, start = row.stateSince!, end = row.until!;
    if (row.state !== 'strike' && ![start, Math.ceil(start + .8*(end-start)), end-1].includes(now)) continue;
    const { sink, parts } = recorder(0, now);
    let local = (_x: number, _y: number) => [NaN, NaN];
    sink.picture = (id, x, y, w, h, rot) => {
      expect(id).toBe(key);
      const c = Math.cos(rot), s = Math.sin(rot);
      local = (px, py) => [507*(.5 + ((px-x)*c + (py-y)*s)/w), 314*(1 + ((py-y)*c - (px-x)*s)/h)];
    };
    lookFor(row.kind, row.look, row.form)!(row, sink);
    const edges = parts.filter(p => p.colour === 0xfff9cb);
    expect(edges).toHaveLength(2);
    frames.push(edges.flatMap(p => local(p.x, p.y).map(v => Math.round(v*2)/2)));
    if (row.state === 'strike') break;
  }
  const full = [156, 196.5, 421.5, 186.5];
  expect(frames).toEqual([[128, 176.5, 377, 176], full, full, full]);
});

it('heats both crossed edges only during Cleave and holds the lock from 80% until impact', () => {
  const start = draw(champion, cleave, 10), hot = draw(champion, cleave, 50);
  const edges = hot.filter(p => p.colour === 0xfff9cb);
  expect(edges.some(p => p.rot < 0)).toBe(true);
  expect(edges.some(p => p.rot > 0)).toBe(true);
  expect(start).not.toEqual(hot);
  expect(draw(champion, cleave, 59)).toEqual(hot);
  expect(draw(champion, cleave, 60)).toEqual([]);
  expect(draw(champion, 'Twin-Blade Rush, Dread Champion', 50)).toEqual([]);
});

it('re-aims the mirrored veteran orb in world space without tracking or moving in reduced motion', () => {
  const flags = FLAG.veteran | FLAG.reduceMotion;
  const east = draw(warlock, barrage, 10, 0, flags);
  const south = draw(warlock, barrage, 10, Math.PI/2, flags);
  const focus = east.find(p => p.shape === 'annulus')!;
  expect(focus.x).toBeCloseTo(-214);
  expect(east.at(-1)!.x).toBeGreaterThan(focus.x);
  expect(south.at(-1)!.x).toBeCloseTo(focus.x);
  expect(south.at(-1)!.y).toBeGreaterThan(focus.y);
  expect(draw(warlock, barrage, 59, 0, flags)).toEqual(east);
  expect(draw(warlock, barrage, 30, 0, FLAG.stunned)).toEqual([]);
  expect(draw(warlock, barrage, 30, 0, flags, 'recover')).toEqual([]);
  expect(draw(warlock, 'Cinder Muster, Brimstone Warlock', 30)).toEqual([]);
});
