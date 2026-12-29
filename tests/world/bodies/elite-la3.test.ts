import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { blankItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { stubModules } from '../../../src/sim/contract';
import { buildData, buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { fieldBend } from '../../../src/world/bodies/field-bends';
import { recorder } from '../marks/raster';
import { eliteLA3 } from '../../../src/world/bodies/elite-la3';
import { FLAG } from '../../../src/world/sheets/words';
import { tellOf } from '../../sim/enemies/elites/looks';
import { lookFor } from '../../../src/world';
import { drop, showSheet, type PackJson } from '../../../src/world/sheets/pack';

it.each([
  ['Belly Belch, Bile-Belly Troll', 0xc4d625, 188/320, 147/280],
  ['Drowned Toll, Coven Mire-Witch', 0xe3ffb4, 250/280, 75/320],
] as const)('keeps %s on the bent standing cut from windup through release', (card, colour, u, v) => {
  const { bed } = tellOf(card);
  const scene = new SceneModel(), { state, e } = bed;
  const key = 'field-la3/' + e.body;
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la3/pack.json', 'utf8'));
  showSheet(pack, pack.frames[key]!.sheet, true);
  try {
    bed.step(Math.floor((e.act!.until - state.clock.tick)/2));
    for (const phase of ['tell', 'strike']) {
      scene.tick(state, []);
      const row = scene.list(state, 1).find(r => r.kind === 'enemy' && r.id === e.id)!;
      expect(row.state).toBe(phase);
      const { sink, parts } = recorder(0, state.clock.tick);
      let anchor: number[] = [];
      sink.picture = (id, x, y, w, h, rot, _rgb, _a, ax, ay, _add, _clip, bend) => {
        if (id !== key) return;
        expect(Math.abs(bend?.dy ?? 0)).toBeGreaterThan(0);
        const px = (u-ax!)*w, py = (v-ay!)*h;
        const k = bend ? Math.max(0, Math.min(1, (py-bend.from)/(bend.to-bend.from))) : 0;
        anchor = [x + px*Math.cos(rot) - py*Math.sin(rot) + k*(bend?.dx ?? 0),
          y + px*Math.sin(rot) + py*Math.cos(rot) + k*(bend?.dy ?? 0)];
      };
      lookFor(row.kind, row.look, row.form)!(row, sink);
      const cue = parts.find(p => p.colour === colour);
      expect(cue).toBeDefined();
      expect(cue!.x).toBeCloseTo(anchor[0]!);
      expect(cue!.y).toBeCloseTo(anchor[1]!);
      const quiet = (now: number) => {
        const out = recorder(0, now);
        eliteLA3({ ...row, flags: row.flags | FLAG.reduceMotion }, out.sink, key, 0, 0, -1, 1, 0);
        return out.parts;
      };
      expect(quiet(row.stateSince!).some(p => p.colour === colour)).toBe(true);
      expect(quiet(row.until! - 1)).toEqual(quiet(row.stateSince!));
      if (phase === 'tell') bed.step(row.until! - state.clock.tick);
    }
  } finally { drop(pack); }
});

it.each(['Acid Stampede, Bile-Belly Troll', 'Mire Grasp, Coven Mire-Witch'])(
  'shows the standing windup and live beats of %s', card => {
    const { bed, marks } = tellOf(card), scene = new SceneModel();
    const { state, e } = bed;
    const pack: PackJson = JSON.parse(readFileSync('public/assets/la3/pack.json', 'utf8'));
    const key = 'field-la3/' + e.body;
    const draw = () => {
      scene.tick(state, []);
      const row = scene.list(state, 1).find(r => r.kind === 'enemy' && r.id === e.id)!;
      const { sink } = recorder(0, state.clock.tick);
      let lead = 0, down = 0, kick = false;
      sink.picture = (id, _x, _y, w, h, rot, _rgb, _a, _ax, _ay, _add, _cut, bend) => {
        if (id === 'fx-steel/dust-1') kick = true;
        if (id !== key) return;
        expect(bend, row.state).toBeDefined();
        lead = (bend!.dx*Math.cos(rot) + bend!.dy*Math.sin(rot))/w;
        down = (bend!.dy*Math.cos(rot) - bend!.dx*Math.sin(rot))/h;
      };
      lookFor(row.kind, row.look, row.form)!(row, sink);
      return { lead, down, kick };
    };
    showSheet(pack, pack.frames[key]!.sheet, true);
    try {
      bed.step(e.act!.until - state.clock.tick - 1);
      const loaded = draw();
      bed.step();
      expect(e.act?.state).toBe('strike');
      const launch = draw();
      if (card.startsWith('Acid')) {
        expect(loaded.lead).toBeLessThan(0);
        expect(launch.lead).toBeGreaterThan(0);
        expect(launch.kick).toBe(true);
      } else {
        expect(loaded.down).toBeLessThan(0);
        expect(launch.down).toBeGreaterThan(0);
        const next = Math.max(...marks.map(m => m.liveAt));
        bed.step(next - state.clock.tick - 1);
        expect(draw().down).toBeLessThan(0);
        bed.step();
        expect(draw().down).toBeGreaterThan(0);
      }
    } finally { drop(pack); }
  });

it('shows both Troll recoveries as the rider cuts wide and returns inside the spent Belch beside live pools', () => {
  const data = buildData();
  const sim = createSim({ ...firstRideStart(data), level: 'LA3.5', firstRun: false }, 20261204, 'computer',
    { ...buildModules(), director: stubModules().director });
  const { state, ctx } = sim, scene = new SceneModel();
  state.build.weapons = [];
  const troll = ctx.modules.enemies.spawn(state, ctx, {
    body: 'enemy_la3_bile_belly_troll', form: 'namedElite', slot: 1, pos: { x: 0, y: -3.25 }, hp: null, hpMult: 1,
  });
  const folds: number[][] = [[], []];
  let returned = false;
  for (let i = 0; i < ctx.ticks(6); i++) {
    const a = troll.act, east = state.rider.pos.x;
    const belch = a?.card.startsWith('Belly Belch');
    const x = a?.state === 'tell' && east < (belch ? 3 : 1.48) ? 1000
      : belch && a?.state === 'recover' && east > 1.5 ? -1000 : 0;
    const { events } = sim.step([{ type: 'steer', x, y: 0 }]);
    scene.tick(state, events);
    expect(events.some(e => e.type === 'riderHit')).toBe(false);
    const act = troll.act;
    if (act?.state !== 'recover') {
      if (folds[1]!.length) break;
      continue;
    }
    const now = state.clock.tick, burst = act.card.startsWith('Belly Belch');
    const body = scene.list(state, 1).find(r => r.kind === 'enemy' && r.id === troll.id)!;
    const key = 'field-la3/' + troll.body + (now - act.since < 6 ? '_strike' : '');
    const bend = fieldBend(body, recorder(0, now).sink, key, 0, 0, body.facing, 1, 0, false, false, true);
    folds[burst ? 1 : 0]!.push(bend!.dy);
    if (burst && Math.hypot(state.rider.pos.x - troll.pos.x, state.rider.pos.y - troll.pos.y) < 2) {
      expect(state.hazards.filter(h => h.ownerId === troll.id && h.phase === 'live').map(h => h.attack))
        .toEqual(['Acid Stampede', 'Acid Stampede']);
      returned = true;
    }
  }
  expect(returned).toBe(true);
  for (const pose of folds) {
    const at = (p: number) => pose[Math.floor(p * pose.length)]!;
    expect(at(.25)).toBeGreaterThan(at(0));
    expect(at(.5)).toBeLessThan(at(.25));
    expect(at(.65)).toBeGreaterThan(at(.5));
    expect(at(.99)).toBeLessThan(at(0));
  }
  expect(Math.max(...folds[1]!)).toBeGreaterThan(Math.max(...folds[0]!));
});

it('snaps the Witch claw on each locked Mire Grasp after a mounted turn out of Drowned Toll', () => {
  const data = buildData();
  const sim = createSim({ ...firstRideStart(data), level: 'LA3.5', firstRun: false }, 20261204, 'computer', buildModules());
  const { state, ctx } = sim, scene = new SceneModel();
  state.build.weapons = [];
  const witch = ctx.modules.enemies.spawn(state, ctx, {
    body: 'enemy_la3_coven_mire_witch', form: 'namedElite', pos: { x: 4, y: 0 }, hpMult: 100, hp: null, slot: -1,
  });
  const grasp = 'Mire Grasp, Coven Mire-Witch';
  let x = 0, y = 0, impacts = 0, gap = false;
  for (let i = 0; i < ctx.ticks(5); i++) {
    const { events } = sim.step([{ type: 'steer', x, y }]);
    scene.tick(state, events);
    expect(events.some(e => e.type === 'riderHit')).toBe(false);
    const act = witch.act;
    if (!act) continue;
    if (act.card === 'Drowned Toll, Coven Mire-Witch' && act.state === 'recover' &&
        act.until - state.clock.tick <= 10) x = -1000;
    if (act.card !== grasp) continue;
    if (act.state === 'tell') { x = 0; y = -1000; continue; }
    if (act.state !== 'strike') break;
    const now = state.clock.tick;
    const rings = state.hazards.filter(h => h.ownerId === witch.id && h.card === grasp);
    const body = scene.list(state, 0).find(r => r.kind === 'enemy' && r.id === witch.id)!;
    const bend = fieldBend(body, recorder(0, now).sink, 'field-la3/' + witch.body + '_strike',
      0, 0, body.facing, 1, 0, false, false, true);
    if (rings.some(h => h.phase === 'live' && h.liveAt === now)) {
      expect(bend?.dy).toBeGreaterThan(0);
      impacts++;
    } else if (rings.every(h => h.phase === 'tell')) {
      expect(bend?.dy).toBeLessThan(0);
      gap = true;
    }
  }
  expect([impacts, gap]).toEqual([2, true]);
});

it.each([
  ['bile_belly_troll', 'Belly Belch, Bile-Belly Troll', 'Acid Stampede, Bile-Belly Troll'],
  ['coven_mire_witch', 'Drowned Toll, Coven Mire-Witch', 'Mire Grasp, Coven Mire-Witch'],
])('keeps the %s cue on the correct moving body part, not the sibling attack', (look, special, sibling) => {
  const { bed } = tellOf(special);
  const other = tellOf(sibling).bed.e.act!;
  const rot = .19;
  function draw(act: typeof other, phase: number, face = 1, quiet = false) {
    const item = { ...blankItem(), state: act.state, stateSince: act.since, until: act.until,
      card: act.card, angle: Math.atan2(act.dir.y, act.dir.x), flags: quiet ? FLAG.reduceMotion : 0 };
    const calls: Parameters<WorldSink['add']>[] = [];
    const now = act.since + phase * (act.until - act.since);
    const key = 'field-la3' + (face < 0 ? '-veteran' : '') + '/enemy_la3_' + look + '_' + act.state;
    eliteLA3(item, { now, add: (...args) => calls.push(args), picture: () => {} }, key, 4, 5, face, 1, rot);
    return calls;
  }
  expect(draw(other, .5)).toEqual([]);
  const tell = bed.e.act!;
  expect(draw(tell, 0)).not.toEqual(draw(tell, .5));
  expect(draw(tell, 0, -1, true)).toEqual(draw(tell, .5, -1, true));
  for (let i = 0; i < 2; i++) {
    const act = bed.e.act!;
    expect(act.state).toBe(i ? 'strike' : 'tell');
    for (const face of [1, -1]) {
      const calls = draw(act, .5, face);
      expect(calls.length).toBeGreaterThan(0);
      for (const [, x, y] of calls) {
        const u = .5 + face * ((x - 4) * Math.cos(rot) + (y - 5) * Math.sin(rot));
        const v = 1 + (y - 5) * Math.cos(rot) - (x - 4) * Math.sin(rot);
        expect(u).toBeGreaterThan(.4);
        expect(u).toBeLessThan(1);
        expect(Math.abs(v - (look === 'bile_belly_troll' ? .56 : .25))).toBeLessThan(.15);
      }
    }
    if (!i) for (let tick = act.since; tick < act.until; tick++) bed.step();
  }
});
