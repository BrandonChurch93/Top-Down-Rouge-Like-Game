import { expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { bossBodyCues } from '../../src/scenes/level/boss-cues';
import type { PictureSink } from '../../src/scenes/level/table';
import { blankItem, FLAG } from '../../src/scenes/level/kinds';
import { fieldPainter } from '../../src/world/bodies/field-motion';
import { hold, drop, type PackJson } from '../../src/world/sheets/pack';
import { settingNumber } from '../../src/data/index';
import { buildModules, createSim, firstRideStart } from '../../src/sim/index';
import { bombardier } from '../../src/sim/boss/bombardier';
import { falseMoorings, mooringsOwn } from '../../src/sim/boss/bombardier-la3';
import { marshCounter, marshVent } from '../../src/world/marsh-counter';
import { NEUTRAL } from '../../src/world/marks/numbers';
import { roleFixture } from '../sim/boss/role-helpers';
import { recorder } from './marks/raster';

it('keeps the spent vent harmless, then vents the rack at the linked blast and leaves the third pocket visible', () => {
  const sim = createSim({ ...firstRideStart(), level: 'LA3.1', firstRun: false }, 20261204, 'computer', buildModules());
  const { state, ctx } = sim;
  const fights = ctx.data.level('LA3.1').fights;
  state.fightsDone = fights.slice(0, -1).map((_, index) => index);
  state.clock.wave = ctx.ticks(fights.at(-1)!.atS) - 1;
  for (let i = 0; i < 400 && !state.boss?.ring?.locked; i++) sim.step([]);
  const own = mooringsOwn(state.boss!);
  const pocket = own.pockets[own.link[0]!]!;
  const partner = own.pockets[own.link[1]!]!;
  const boil = (now: number, reduceMotion = false) => {
    const { sink, parts } = recorder(1 / 96, now);
    marshCounter({ boss: state.boss, hazards: state.hazards, clock: state.clock, options: { reduceMotion } }, sink);
    return parts.filter(p => p.colour === 0xc2ef62);
  };
  const hits: number[] = [];
  const ride = (x: number, y: number) => {
    const pos = state.rider.pos;
    const a = Math.atan2(y - pos.y, x - pos.x);
    for (const event of sim.step([{ type: 'steer', x: Math.round(1000 * Math.cos(a)), y: Math.round(1000 * Math.sin(a)) }]).events) {
      if (event.type === 'riderHit' && event.attack === 'False Moorings') hits.push(event.taken);
    }
  };
  // Draw the three jars to the rim, then double back onto the linked pocket.
  for (let i = 0; i < 200 && state.hazards.filter(h => h.card === 'Bo1').length < 3; i++) ride(-2.12, 5.07);
  for (let i = 0; i < 160 && pocket.state === 'fresh'; i++) ride(pocket.x, pocket.y);
  expect(boil(state.clock.tick)).toHaveLength(3);
  for (let i = 0; i < 160 && !hits.length; i++) ride(pocket.x, pocket.y);
  expect(hits).toHaveLength(1);
  expect(partner.by).toBe('trench');
  expect(state.hazards.some(h => h.id === pocket.id)).toBe(false);
  const paint = () => {
    const { sink, parts } = recorder(1 / 96, state.clock.tick);
    marshCounter(state, sink);
    return parts.filter(p => p.colour === 0xb3de4c);
  };
  expect(paint().some(p => p.x === pocket.x && p.y < pocket.y)).toBe(true);
  const key = 'fx-censer/curls-inked';
  const common = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')) as PackJson;
  const frame = common.frames[key]!;
  const gas = { ...common, frames: { [key]: frame } };
  const curls = (now: number, floor: boolean, quiet = false) => {
    const { sink, parts } = recorder(1 / 96, now);
    const lid = floor ? pocket : partner;
    const jets: number[][] = [];
    const part: NonNullable<PictureSink['part']> = (name, x, y, sx, sy, rot, tint, alpha, ax, ay, add, x0, y0, x1, y1) => {
      expect([name, add]).toEqual([key, false]);
      expect([x0, x1].map(u => Math.round(frame.w * (ax! + (u - x) / sx)))).toEqual([122, 212]);
      expect(frame.h * (ay! + (y0 - y) / sy)).toBeCloseTo(0);
      expect(frame.h * (ay! + (y1 - y) / sy)).toBeCloseTo(69);
      expect(Math.hypot(x - lid.x, y - lid.y) + Math.hypot(x1 - x0, y1 - y0) / 2)
        .toBeLessThan(settingNumber('ferryman.pocket_radius_L'));
      jets.push([x, y, rot, tint, alpha]);
    };
    const view = { ...sink, part };
    const scene = { boss: state.boss, hazards: state.hazards, clock: state.clock, options: { reduceMotion: quiet } };
    if (floor) marshCounter(scene, view);
    else marshVent(scene, partner.id, view);
    return { jets, parts };
  };
  hold(gas);
  try {
    expect(curls(state.clock.tick, true).jets).toHaveLength(3);
    expect(curls(state.clock.tick, false).jets).toEqual([]);
    expect(curls(pocket.endAt, true).jets).toEqual([]);
  } finally { drop(gas); }
  for (let t = state.clock.tick; t < pocket.endAt; t++) ride(pocket.x, pocket.y);
  const start = state.clock.tick, last = partner.liveAt - 1;
  const distances = (now: number) => boil(now).map(p => Math.hypot(p.x - partner.x, p.y - partner.y));
  const early = distances(start), late = distances(last);
  expect(early).toHaveLength(3);
  expect(late).toHaveLength(3);
  early.forEach((d, i) => {
    expect(d).toBeLessThan(settingNumber('ferryman.pocket_radius_L'));
    expect(late[i]).toBeLessThan(d);
  });
  expect(boil(start, true)).toEqual(boil(last, true));
  expect(boil(partner.liveAt)).toEqual([]);
  expect(paint()).toEqual([]);
  for (let t = state.clock.tick; t < partner.liveAt; t++) ride(pocket.x, pocket.y);
  expect(state.hazards.some(h => h.id === partner.id && h.phase === 'live')).toBe(true);
  expect(paint()).toEqual([]);
  const { sink, parts } = recorder(1 / 96, state.clock.tick);
  marshVent(state, partner.id, sink);
  expect(parts.some(p => p.x === partner.x && p.colour === 0xb3de4c)).toBe(true);
  hold(gas);
  try {
    const start = partner.liveAt, last = partner.endAt - 1;
    expect(curls(start, true).jets).toEqual([]);
    const plume = curls(start, false);
    expect(plume.parts).toEqual([]);
    expect(plume.jets).toHaveLength(3);
    expect(curls(last, false).jets[2]![4]).toBeLessThan(plume.jets[2]![4]!);
    expect(curls(start, false, true)).toEqual(curls(last, false, true));
    expect(curls(partner.endAt, false).jets).toEqual([]);
  } finally { drop(gas); }
  expect(hits).toHaveLength(1);
  const fight = state.boss!;
  const body = state.enemies.find(e => e.id === fight.enemyId)!;
  function rack() {
    const row = Object.assign(blankItem(), { kind: 'enemy' as const, form: 'boss', look: body.body,
      state: fight.pose || body.act!.state, stateSince: body.act!.since, until: body.act!.until,
      size: body.radius, flags: fight.open ? FLAG.open : 0 });
    bossBodyCues(row, state, fight, body, 0);
    const view = recorder(1 / 96, state.clock.tick);
    fieldPainter(row.look)!(row, { ...view.sink, picture() {} });
    return view.parts.filter(p => p.colour === 0xb3de4c);
  }
  const pack = JSON.parse(readFileSync('public/assets/la3/pack.json', 'utf8')) as PackJson;
  hold(pack);
  try {
    const end = partner.endAt;
    expect(rack()).toEqual([]);
    for (let t = state.clock.tick; t < end; t++) ride(pocket.x, pocket.y);
    expect(fight.openUntil - end).toBe(ctx.ticks(1.8));
    const jets = rack();
    expect(jets.length).toBeGreaterThan(0);
    expect(jets.every(p => p.y < 0)).toBe(true);
    const fresh = own.pockets.filter(p => p.state === 'fresh');
    expect(fresh).toHaveLength(1);
    const floor = recorder(1 / 96, state.clock.tick);
    marshCounter(state, floor.sink);
    const rims = floor.parts.filter(p => p.shape === 'sector');
    expect(rims.length).toBeGreaterThan(0);
    expect(rims.every(p => p.x === fresh[0]!.x && p.y === fresh[0]!.y)).toBe(true);
    for (let i = 0; i < ctx.ticks(.9); i++) ride(pocket.x, pocket.y);
    expect(fight.open).toBe(true);
    expect(rack()).toEqual([]);
  } finally { drop(pack); }
});

function ferryman() {
  const f = roleFixture(frame => bombardier(frame, [falseMoorings()]), 'Bombardier', false, 3);
  const draw = (now: number, reduceMotion?: boolean) => {
    const { sink, parts } = recorder(1 / 96, now);
    marshCounter({ boss: f.fight, clock: f.state.clock, hazards: f.state.hazards, options: reduceMotion === undefined ? {} : { reduceMotion } }, sink);
    return parts;
  };
  return { draw, fight: f.fight, own: mooringsOwn(f.fight) };
}

it('shows the real pocket sites and only their assigned pair, with no danger fill or changes to the fight', () => {
  const { draw, own, fight } = ferryman();
  const before = structuredClone(own);
  const parts = draw(0);
  expect(own).toEqual(before);
  const radius = settingNumber('ferryman.pocket_radius_L');
  for (const p of own.pockets) {
    const rim = parts.filter(q => q.shape === 'sector' && q.x === p.x && q.y === p.y && q.sx === radius);
    expect(rim.length).toBeGreaterThan(1);
    expect(rim.every(q => q.p1 > 0 && q.colour === NEUTRAL.outer)).toBe(true);
    expect(rim.reduce((sum, q) => sum + 2 * q.p0, 0)).toBeLessThan(2 * Math.PI);
  }
  const lines = parts.filter(p => p.shape === 'box' && p.colour === NEUTRAL.inner);
  expect(lines).toHaveLength(1);
  const trench = lines[0]!;
  for (const index of own.link) {
    const p = own.pockets[index]!;
    expect(Math.hypot(p.x - trench.x, p.y - trench.y)).toBeCloseTo(radius + trench.sx / 2);
    expect((p.x - trench.x) * Math.sin(trench.rot) - (p.y - trench.y) * Math.cos(trench.rot)).toBeCloseTo(0);
  }
  fight.stage = 'dying';
  expect(draw(1)).toEqual([]);
});

it('hands warned pockets to the hazard painter and runs a puff only for an actual trench trigger', () => {
  const { draw, own } = ferryman();
  const from = own.pockets[own.link[1]!]!;
  const to = own.pockets[own.link[0]!]!;
  Object.assign(from, { state: 'vented', by: 'blast', liveAt: 100, endAt: 110 });
  Object.assign(to, { state: 'told', by: 'trench' });
  const start = draw(101);
  const end = draw(109);
  expect(start.filter(p => p.shape === 'sector').every(p => p.x !== from.x && p.x !== to.x)).toBe(true);
  const distance = (parts: typeof start) => Math.hypot(parts.at(-1)!.x - to.x, parts.at(-1)!.y - to.y);
  expect(distance(end)).toBeLessThan(distance(start));
  expect(draw(101, true)).toEqual(draw(109, true));
  const arrived = draw(110);
  expect(arrived.some(p => p.shape === 'box' || p.colour === 0xb3de4c)).toBe(false);
  expect(arrived.filter(p => p.shape === 'sector')).toEqual(start.filter(p => p.shape === 'sector'));
  to.by = 'blast';
  expect(draw(101).some(p => p.shape === 'box')).toBe(false);
  for (const p of own.pockets) p.state = 'vented';
  expect(draw(110)).toEqual([]);
});
