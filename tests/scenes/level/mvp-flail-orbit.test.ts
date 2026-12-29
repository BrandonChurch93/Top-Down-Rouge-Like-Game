import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim } from '../../../src/sim/index';
import { ticksOf, type Enemy } from '../../../src/sim/contract/index';
import { taughtBodies } from '../../../src/sim/director/index';
import { weaponLines } from '../../../src/world/effects/index';
import { COMET_BALL } from '../../../src/world/effects/comet';
import { FLAIL_PART } from '../../../src/world/effects/starters';
import { BED_SEEDS, data, level, start } from '../../sim/integration/bed';
import { STEER_GRID } from '../../../src/sim/index';
import { FIREBALL_PART } from '../../../src/world/effects/open';

it('joins the old head to the first Comet orbit and releases toward the crowd across a turn', () => {
  const flail = 'spiked_flail', comet = 'comet_flail';
  const sim = createSim({ ...start, firstRun: false, loadout: { ...start.loadout, starter: flail } },
    BED_SEEDS[0], 'computer', buildModules());
  const { state, ctx } = sim;
  for (const id of [flail, 'fireball']) {
    for (let i = Number(id === flail); i < settingNumber('rank_cap'); i++) ctx.modules.cards.grant(state, ctx, id);
  }
  const scene = new SceneModel();
  const step = (inputs: Parameters<typeof sim.step>[0] = []) => {
    const { events } = sim.step(inputs);
    scene.tick(state, events);
    return events;
  };
  const head = (look: string, a: number) => {
    const it = scene.list(state, a).find(i => i.look === look && i.kind === 'shape'
      && i.size < settingNumber('f_comet_blast_radius_L') && i.endAt === undefined)!;
    return { x: it.x, y: it.y };
  };
  for (let i = 0; i < 8; i++) step();
  ctx.modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
  step();
  const before = head(flail, 1);
  for (let i = 0; i < ctx.ticks(5); i++) {
    const chest = state.run.overlay;
    if (chest?.kind !== 'chest') break;
    if (state.run.gateTick < chest.inputFrom) step();
    else if (chest.stage === 'reveal') step([{ type: 'skip' }]);
    else if (chest.stage === 'choice') step([{ type: 'prompt', prompt: 'chestChoice', choice: comet }]);
    else step([{ type: 'prompt', prompt: 'chestCollect' }]);
  }
  if (!state.shapes.some(s => s.weapon === comet)) step();
  expect(head(comet, 0)).toEqual(before);
  const firstStep = state.clock.tick;
  const period = ctx.ticks(settingNumber('f_comet_period_s') / state.build.derived.attackRateMult);
  const spawn = (x: number, y: number) => {
    const foe = ctx.modules.enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
      pos: { x, y }, hpMult: 1, hp: 500, slot: -1 });
    foe.spawnTick = foe.onScreenTick = -100;
    foe.stunUntil = state.clock.tick + ctx.ticks(3);
    return foe;
  };
  const lone = spawn(-3.5, 0);
  const crowd = [spawn(5, 0), spawn(5, -.85), spawn(5, .85)];
  const frames = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')).frames;
  let offline = true;
  const paint = weaponLines(k => offline && k.startsWith('fx-comet/') ? undefined : frames[k]).find(l => l.look === comet)!.painter;
  let aim: { x: number; y: number } | undefined, release = -1;
  for (let i = 0; i < ctx.ticks(3); i++) {
    const events = step([{ type: 'steer', x: 0, y: !aim ? 0 : state.clock.tick < release - 1 ? STEER_GRID : -STEER_GRID }]);
    if (!aim) {
      const tell = state.shapes.find(s => s.weapon === comet && s.phase === 'tell')?.shape;
      if (tell?.kind !== 'circle') continue;
      // The parent angle carries over, not progress toward a free lob.
      expect(Math.abs(state.clock.tick - firstStep + 1 - period)).toBeLessThanOrEqual(1);
      aim = { x: tell.x, y: tell.y };
      for (const foe of crowd) expect(Math.hypot(foe.pos.x - aim.x, foe.pos.y - aim.y)).toBeLessThanOrEqual(tell.r);
      crowd[0]!.stunUntil = state.clock.tick;
      release = state.clock.tick + ctx.ticks(settingNumber('w_fireball_windup_s'));
      const head = scene.list(state, .5).find(i => i.look === comet && i.kind === 'shape'
        && i.size < settingNumber('f_comet_blast_radius_L') && i.endAt === undefined)!;
      const drawHead = () => {
        const layers: string[] = [];
        paint(head, {
          now: state.clock.tick, add() {},
          picture(name, x, y, _w, h, _angle, _tint, alpha, ax, ay, additive) {
            layers.push(name);
            if (name === FIREBALL_PART + '/ball') {
              expect([x, y, h, alpha, ax, ay, additive]).toEqual([head.x, head.y, 2 * head.size, 1, .8, .5, false]);
            }
          },
        });
        return layers;
      };
      const fallback = drawHead();
      expect(fallback).toContain(FLAIL_PART + '/chain');
      expect(fallback.filter(k => k !== FLAIL_PART + '/chain')).toEqual([FIREBALL_PART + '/ball']);
      offline = false;
      const restored = drawHead();
      expect(restored).toContain(COMET_BALL);
      expect(restored).not.toContain(FIREBALL_PART + '/ball');
    }
    const pics = new Map<string, { x: number; y: number }>();
    for (const item of scene.list(state, .5)) {
      if (item.kind === 'shape' && item.look === comet) paint(item, {
        now: state.clock.tick, add() {}, picture(name, x, y) { pics.set(name, { x, y }); },
      });
    }
    if (state.clock.tick === release) {
      expect(pics.get(COMET_BALL)).toBeDefined();
      expect(pics.get(FIREBALL_PART + '/ball')).toEqual(pics.get(COMET_BALL));
    }
    if (!events.some(e => e.type === 'weaponFired' && e.weapon === comet && e.beat === 'land')) continue;
    expect(crowd[0]!.pos.x).toBeLessThan(5);
    expect(pics.get(FIREBALL_PART + '/blast')).toEqual(aim);
    const contacts = events.flatMap(e => e.type === 'enemyHit' && e.weapon === comet && !e.kind ? [e] : []);
    expect(contacts.some(e => e.id === lone.id)).toBe(false);
    const hit = contacts.find(e => e.id === crowd[1]!.id)!;
    const spark = scene.list(state, 1).find(r => r.kind === 'spark' && r.x === hit.pos.x && r.y === hit.pos.y);
    expect(spark?.angle).toBeCloseTo(Math.atan2(hit.pos.y - aim.y, hit.pos.x - aim.x));
    return;
  }
  throw Error('No first Comet landing');
});

it('keeps the equipped head turning through Comet fusion without hitting twice on the same pass', () => {
  const flail = 'spiked_flail', comet = 'comet_flail';
  const frames = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')).frames;
  const lines = weaponLines(name => frames[name]);
  const model = new SceneModel();
  const base = buildModules();
  const reach = settingNumber('f_comet_chain_L');
  const turn = 2 * Math.PI / ticksOf(settingNumber('f_comet_period_s'));
  const targets: Enemy[] = [];
  let place = false, fuse = false;
  const sim = createSim({ ...start, loadout: { ...start.loadout, starter: flail } }, BED_SEEDS[0], 'computer', {
    ...base,
    weapons: { ...base.weapons, init(s, c) {
      base.weapons.init(s, c);
      s.build.weapons[0]!.rank = settingNumber('rank_cap');
      s.build.weapons.push({ item: 'fireball', rank: settingNumber('rank_cap'), own: {}, since: 0, form: 'base' });
      base.weapons.rebuild(s, c);
    }, fire(s, c) {
      if (fuse) {
        base.weapons.applyRecipe(s, c, base.weapons.readyRecipes(s, c).find(r => r.into === comet)!);
        fuse = false;
      }
      if (place) {
        const head = s.shapes!.find(sh => sh.weapon === s.build.weapons[0]!.item)!.shape;
        if (head.kind !== 'circle') throw Error('expected an orbiting head');
        targets.push(base.enemies.spawn(s, c, {
          body: taughtBodies(data, level)[0]!.id, form: 'regular', pos: { x: head.x, y: head.y },
          hpMult: 1, hp: 500, slot: -1,
        }));
        place = false;
      }
      base.weapons.fire(s, c);
    } },
  });
  const state = sim.state;
  const step = () => {
    const { events } = sim.step([]);
    model.tick(state, events);
    return events.flatMap(e => e.type === 'enemyHit' && (e.weapon === comet || e.weapon === flail) ? [e.id] : []);
  };
  const orbit = (weapon: string) => {
    const heads: { name: string; x: number; y: number }[] = [];
    const links: { x: number; y: number; w: number; angle: number }[] = [];
    for (const item of model.list(state, 1)) {
      if (item.kind !== 'shape' || (item.look !== flail && item.look !== comet)) continue;
      if (item.endAt === undefined) expect(item.flailRider?.starterId).toBe(flail);
      lines.find(l => l.look === item.look)!.painter(item, {
        now: state.clock.tick, add() {},
        picture(name, x, y, w, _h, angle, _t, alpha) {
          if (alpha === 1 && (name === COMET_BALL || name === FLAIL_PART + '/ball')) heads.push({ name, x, y });
          if (name === FLAIL_PART + '/chain') links.push({ x, y, w, angle });
        },
      });
    }
    const ball = state.shapes!.find(sh => sh.weapon === weapon)!.shape;
    if (ball.kind !== 'circle') throw Error('expected a live flail');
    expect(heads).toEqual([{ name: weapon === comet ? COMET_BALL : FLAIL_PART + '/ball', x: ball.x, y: ball.y }]);
    const last = links.at(-1)!;
    expect(Math.hypot(last.x + last.w / 2 * Math.cos(last.angle) - ball.x,
      last.y + last.w / 2 * Math.sin(last.angle) - ball.y)).toBeLessThanOrEqual(ball.r + 1e-8);
    const dx = ball.x - state.rider.pos.x, dy = ball.y - state.rider.pos.y;
    if (weapon === comet) expect(Math.hypot(dx, dy)).toBeCloseTo(reach);
    return Math.atan2(dy, dx);
  };
  // Make contact off the facing, but close enough that restarting at the facing can strike twice.
  step(); step(); step();
  place = true;
  const hits = step();
  expect(hits).toEqual([targets[0]!.id]);
  const before = orbit(flail);
  fuse = true;
  const after = step();
  expect(after).toEqual([]);
  expect(state.build.weapons[0]!.own['turned']).toBeCloseTo(turn);
  expect(orbit(comet)).toBeCloseTo(before + turn);
  for (let n = 0; n < 5; n++) expect(step()).toEqual([]);
  place = true;
  expect(step()).toEqual([targets[1]!.id]);
  expect(orbit(comet)).toBeCloseTo(before + 7 * turn);
});
