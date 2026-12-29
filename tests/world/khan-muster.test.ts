import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { layItem } from '../../src/scenes/level/table';
import { warlordOwn } from '../../src/sim/boss/warlord';
import { forkOwn } from '../../src/sim/boss/warlord-la4';
import { ANY, register, unregister } from '../../src/world/index';
import { outriderRibbon, outriderSnap } from '../../src/world/effects/outrider';
import { drop, hold, type PackJson } from '../../src/world/sheets/pack';
import { made, step } from '../sim/weapons/made_loop';
import { recorder } from './marks/raster';

it('ties the fork and its snap to the moving sun-disc through Broken Flank and the return', ({ onTestFinished }) => {
  const packs = ['common', 'la4'].map(p =>
    JSON.parse(readFileSync('public/assets/' + p + '/pack.json', 'utf8')) as PackJson);
  for (const pack of packs) hold(pack);
  register('burst', 'outrider_ribbon', ANY, outriderRibbon());
  register('burst', 'outrider_snap', ANY, outriderSnap());
  onTestFinished(() => {
    unregister('burst', 'outrider_ribbon', ANY);
    unregister('burst', 'outrider_snap', ANY);
    for (const pack of packs) drop(pack);
  });
  const run = made('LA4.4', null);
  const { state, ctx } = run.sim;
  const scene = new SceneModel();
  state.due.bossWarning = ctx.data.level('LA4.4').fights.findIndex(f => f.card.includes('Sand-Khan'));
  run.modules.boss.warning(state, ctx);
  const ride = (x: number) => scene.tick(state, step(run, [{ type: 'steer', x, y: 0 }]));
  for (let i = 0; i < ctx.ticks(10); i++) {
    ride(0);
    if (state.boss?.stage === 'fight' && forkOwn(state.boss).riders.length) break;
  }
  const fight = state.boss!;
  const [fallen] = forkOwn(fight).riders;
  const check = (snap: boolean) => {
    const rows = scene.list(state, .5);
    const khan = rows.find(i => i.kind === 'enemy' && i.id === fight.enemyId)!;
    const { sink, parts } = recorder(.02, state.clock.tick + .5);
    let disc: number[] = [];
    layItem(khan, { ...sink, picture(key, x, y, w, h, rot, _t, _a, _ax, _ay, _add, _cut, bend) {
      if (!key.includes('sand_khan')) return;
      const u = (266 / 305 - .5) * w;
      const v = ((key.endsWith('_open') ? 67 : 39) / 320 - 1) * h;
      const k = bend ? Math.max(0, Math.min(1, (v - bend.from) / (bend.to - bend.from))) : 0;
      disc = [x + u*Math.cos(rot) - v*Math.sin(rot) + k*(bend?.dx ?? 0),
        y + u*Math.sin(rot) + v*Math.cos(rot) + k*(bend?.dy ?? 0)];
    } }, undefined, false, state);
    const ribbon = rows.find(i => i.look === 'outrider_ribbon')!;
    parts.length = 0;
    outriderRibbon()(ribbon, sink);
    const p = parts[0]!;
    expect(p.x - p.sx/2*Math.cos(p.rot)).toBeCloseTo(disc[0]!, 1);
    expect(p.y - p.sx/2*Math.sin(p.rot)).toBeCloseTo(disc[1]!, 1);
    if (snap) expect(rows.find(i => i.look === 'outrider_snap')!.khanDisc).toEqual(ribbon.khanDisc);
  };
  for (let i = 0; i < 12; i++) ride(-1000);
  check(false);
  const before = ctx.events.length;
  const jackal = state.enemies.find(e => e.id === fallen)!;
  run.modules.enemies.damage(state, ctx, { enemyId: jackal.id, amount: jackal.maxHp * 2,
    weapon: state.meta.start.loadout.starter, crit: false });
  scene.tick(state, ctx.events.slice(before));
  ride(1000);
  expect(fight.open).toBe(true);
  check(true);
  const duration = ctx.ticks(ctx.data.number('sandkhan.fork_open_s'));
  for (let i = 0; i < duration - 2; i++) ride(1000);
  expect(fight.open).toBe(true);
  check(false);
  ride(1000);
  if (fight.open) ride(1000);
  expect(fight.open).toBe(false);
  check(false);
});

it.for([
  { level: 'LA4.4', which: 0 }, { level: 'LA4.4', which: 1 }, { level: 'LA4.9', which: 0 },
] as const)('breaks the opposite flank when Outrider $which falls on arrival in $level', ({ level, which }, { onTestFinished }) => {
  const scene = new SceneModel();
  register('burst', 'outrider_ribbon', ANY, outriderRibbon());
  register('burst', 'outrider_snap', ANY, outriderSnap());
  onTestFinished(() => {
    unregister('burst', 'outrider_ribbon', ANY);
    unregister('burst', 'outrider_snap', ANY);
  });
  const run = made(level, null);
  const { state, ctx } = run.sim;
  state.due.bossWarning = ctx.data.level(state.meta.start.level).fights.findIndex(f => f.card.includes('Sand-Khan'));
  run.modules.boss.warning(state, ctx);
  for (let i = 0; i < ctx.ticks(10); i++) {
    scene.tick(state, step(run));
    if (state.boss?.stage === 'fight' && warlordOwn(state.boss).guards.length) break;
  }
  const fight = state.boss!;
  const fork = forkOwn(fight);
  expect(fork.from).toBe(state.clock.tick);
  expect(fork.riders).toHaveLength(2);
  const fallen = fork.riders[which]!;
  const arm = fork.flank.find(g => g.id === fallen)!.arm;
  const opposite = fork.flank.filter(g => g.arm !== arm).map(g => g.id);
  expect(opposite).toHaveLength(2);
  const jackal = state.enemies.find(e => e.id === fallen)!;
  const survivor = fork.riders[1 - which]!;
  const before = ctx.events.length;
  expect(run.modules.enemies.damage(state, ctx, {
    enemyId: fallen, amount: jackal.maxHp * 2, weapon: state.meta.start.loadout.starter, crit: false,
  }).killed).toBe(true);
  scene.tick(state, ctx.events.slice(before));
  scene.tick(state, step(run));
  const rows = scene.list(state, .5);
  expect(rows.filter(r => r.look === 'outrider_snap').map(r => r.id)).toEqual([fallen]);
  expect(rows.filter(r => r.look === 'outrider_ribbon').map(r => r.id)).toEqual([survivor]);
  expect(fight.open).toBe(true);
  expect(warlordOwn(fight).noGlow).toEqual(opposite);
  for (const g of fork.flank) {
    if (g.id === fallen) continue;
    const guard = state.enemies.find(e => e.id === g.id)!;
    expect((guard.takenMult ?? 1) < 1).toBe(g.arm === arm);
    expect((guard.pausedUntil ?? 0) > state.clock.tick).toBe(g.arm !== arm);
  }
  expect(warlordOwn(fight).planted).toBe(true);
  const boss = state.enemies.find(e => e.id === fight.enemyId)!;
  const beforeDeath = ctx.events.length;
  expect(run.modules.boss.damage(state, ctx, boss, {
    enemyId: boss.id, amount: boss.maxHp * 2, weapon: state.meta.start.loadout.starter, crit: false,
  }).killed).toBe(true);
  scene.tick(state, ctx.events.slice(beforeDeath));
  expect(scene.list(state, .5).filter(r => r.look === 'outrider_ribbon' || r.look === 'outrider_snap')
    .map(r => [r.look, r.id])).toEqual([]);
});

it('shatters only the loose ends when the paused second Outrider falls during Broken Flank', ({ onTestFinished }) => {
  const scene = new SceneModel();
  register('burst', 'outrider_ribbon', ANY, outriderRibbon());
  register('burst', 'outrider_snap', ANY, outriderSnap());
  onTestFinished(() => {
    unregister('burst', 'outrider_ribbon', ANY);
    unregister('burst', 'outrider_snap', ANY);
  });
  const run = made('LA4.4', null);
  const { state, ctx } = run.sim;
  state.due.bossWarning = ctx.data.level('LA4.4').fights.findIndex(f => f.card.includes('Sand-Khan'));
  run.modules.boss.warning(state, ctx);
  for (let i = 0; i < ctx.ticks(10); i++) {
    scene.tick(state, step(run));
    if (state.boss?.stage === 'fight' && forkOwn(state.boss).riders.length) break;
  }
  const fight = state.boss!;
  const [first, second] = forkOwn(fight).riders;
  const kill = (id: number) => {
    const amount = state.enemies.find(e => e.id === id)!.maxHp * 2;
    expect(run.modules.enemies.damage(state, ctx, {
      enemyId: id, amount, weapon: state.meta.start.loadout.starter, crit: false,
    }).killed).toBe(true);
    scene.tick(state, ctx.takeEvents());
  };
  kill(first!);
  scene.tick(state, step(run));
  expect(fight.open).toBe(true);
  // The kill event carries the current position, not the previous interpolated one.
  const loose = scene.list(state, 1).find(i => i.id === second && i.look === 'outrider_ribbon')!;
  expect(loose.state).toBe('paused');
  const live = recorder();
  outriderRibbon()(loose, live.sink);
  // The dark under-strokes precede the gold. Exclude staff, cloth and bar.
  const pieces = (live.parts.length - 4) / 2;
  expect(pieces).toBeGreaterThan(1);
  kill(second!);
  const snap = scene.list(state, 0).find(i => i.id === second && i.look === 'outrider_snap')!;
  const fall = recorder();
  outriderSnap()(snap, fall.sink);
  expect(fall.parts).toHaveLength(2 * pieces);
  for (let i = 0; i < pieces; i++) {
    expect(fall.parts[i]!.x).toBeCloseTo(live.parts[i]!.x);
    expect(fall.parts[i]!.y).toBeCloseTo(live.parts[i]!.y);
  }
  scene.tick(state, step(run));
  expect(forkOwn(fight).snapped).toBe(false);
  expect(scene.list(state, 0).find(i => i.id === second && i.look === 'outrider_snap')?.state).toBe('paused');
});

it.each(['Khan', 'last Outrider'])('shows guard and Sun-Disc Flare until the %s falls', target => {
  const packs = ['common', 'la4'].map(p =>
    JSON.parse(readFileSync('public/assets/' + p + '/pack.json', 'utf8')) as PackJson);
  const run = made('LA4.4', null);
  const { state, ctx } = run.sim;
  const scene = new SceneModel();
  state.due.bossWarning = ctx.data.level(state.meta.start.level).fights.findIndex(f => f.card.includes('Sand-Khan'));
  expect(state.due.bossWarning).toBeGreaterThanOrEqual(0);
  run.modules.boss.warning(state, ctx);
  const seen = new Set<string>();
  try {
    for (const pack of packs) hold(pack);
    register('burst', 'outrider_ribbon', ANY, outriderRibbon());
    register('burst', 'outrider_snap', ANY, outriderSnap());
    for (let i = 0; i < ctx.ticks(20); i++) {
      scene.tick(state, step(run));
      const fight = state.boss;
      if (fight?.stage !== 'fight') continue;
      const role = warlordOwn(fight);
      if (!role.guards.length) continue;
      const ids = forkOwn(fight).riders;
      expect(ids).toHaveLength(2);
      const rows = scene.list(state, .5);
      expect(rows.filter(r => r.look === 'outrider_ribbon').map(r => r.id)).toEqual(ids);
      for (const id of ids) {
        const e = state.enemies.find(g => g.id === id)!;
        const row = rows.find(r => r.kind === 'enemy' && r.id === id)!;
        const guarded = (e.takenMult ?? 1) < 1;
        expect(guarded).toBe(true);
        const haste = role.hasted.some(g => g.id === id && g.until > state.clock.tick);
        const phase = haste ? 'haste' : 'guard';
        if (seen.has(phase)) continue;
        const { sink } = recorder(1/64, state.clock.tick);
        const contours = new Set<string>();
        let body = '';
        layItem(row, { ...sink,
          picture(key) { if (key.includes(e.body)) body = key; },
          shapeOf(key, _x, _y, _w, _h, _rot, tint) {
            if (key.includes(e.body)) contours.add(key + ':' + tint);
          },
        }, undefined, false, state);
        expect(body).toContain(e.body);
        expect([...contours], phase).toEqual([body + ':' + (haste ? 0xffefb2 : 0xe8a941)]);
        seen.add(phase);
      }
      if (ids.every(id => role.hasted.some(g => g.id === id))) break;
    }
    expect(seen).toEqual(new Set(['guard', 'haste']));
    // After Flare the broken link is local: the other Outrider still has haste.
    const [first, second] = forkOwn(state.boss!).riders;
    const jackal = state.enemies.find(e => e.id === first)!;
    const before = ctx.events.length;
    expect(run.modules.enemies.damage(state, ctx, {
      enemyId: jackal.id, amount: jackal.maxHp * 2, weapon: state.meta.start.loadout.starter, crit: false,
    }).killed).toBe(true);
    scene.tick(state, ctx.events.slice(before));
    const cut = scene.list(state, .5);
    expect(cut.filter(r => r.look === 'outrider_snap').map(r => r.id)).toEqual([first]);
    expect(cut.filter(r => r.look === 'outrider_ribbon').map(r => r.id)).toEqual([second]);
    expect(cut.find(r => r.kind === 'enemy' && r.id === second)?.emptyBanner).toMatchObject({ guarded: true, haste: true });
    expect(cut.some(r => r.id === first && r.emptyBanner)).toBe(false);
    scene.tick(state, step(run));
    expect(state.boss!.open).toBe(false);
    const last = state.enemies.find(e => e.id === second)!;
    expect(last.takenMult).toBeLessThan(1);
    if (target === 'Khan') {
      const boss = state.enemies.find(e => e.id === state.boss!.enemyId)!;
      const hit = { enemyId: boss.id, amount: boss.maxHp * 2, weapon: state.meta.start.loadout.starter, crit: false };
      const beforeDeath = ctx.events.length;
      expect(run.modules.boss.damage(state, ctx, boss, hit).killed).toBe(true);
      scene.tick(state, ctx.events.slice(beforeDeath));
      expect(scene.list(state, .5).filter(r => r.look === 'outrider_ribbon' || r.look === 'outrider_snap')
        .map(r => [r.look, r.id])).toEqual([]);
      scene.tick(state, step(run));
      expect(scene.list(state, 0).filter(r => r.look === 'outrider_ribbon' || r.emptyBanner).map(r => r.look)).toEqual([]);
      return;
    }
    const beforeLast = ctx.events.length;
    expect(run.modules.enemies.damage(state, ctx, {
      enemyId: last.id, amount: last.maxHp * 2, weapon: state.meta.start.loadout.starter, crit: false,
    }).killed).toBe(true);
    scene.tick(state, ctx.events.slice(beforeLast));
    const parted = scene.list(state, .5);
    expect(parted.some(r => r.look === 'outrider_ribbon')).toBe(false);
    expect(parted.some(r => r.look === 'outrider_snap' && r.id === second)).toBe(true);
    scene.tick(state, step(run));
    expect(state.boss!.open).toBe(false);
    const role = warlordOwn(state.boss!);
    expect(role.planted).toBe(false);
    expect(role.guards.length).toBeGreaterThan(0);
    for (const guard of role.guards) {
      expect(state.enemies.find(e => e.id === guard.id)!.takenMult ?? 1).toBe(1);
    }
  } finally {
    unregister('burst', 'outrider_ribbon', ANY);
    unregister('burst', 'outrider_snap', ANY);
    for (const pack of packs) drop(pack);
  }
});
