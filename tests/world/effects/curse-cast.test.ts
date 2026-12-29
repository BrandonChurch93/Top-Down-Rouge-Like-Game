import { expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { settingNumber } from '../../../src/data/index';
import { SceneModel } from '../../../src/scenes/level/model';
import { weaponLines } from '../../../src/world/effects/index';
import type { FrameFacts } from '../../../src/world/effects/steel';
import { checkRows, run, still, weaponFixture } from '../../sim/weapons/helper';
import { recorder } from '../../scenes/level/run';

const id = 'blight_curse';
const frames: Record<string, FrameFacts> = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')).frames;
const paint = weaponLines(name => frames[name]).find(line => line.look === id)!.painter;

it('sends one thorn out and back over the moving last victim per confirmed return gap', () => {
  const f = weaponFixture(id, 1, 'base');
  const { state, ctx, modules } = f;
  const foe = still(f, 3, 0);
  foe.body = 'enemy_la1_boar_raider';
  const scene = new SceneModel();
  const gap = ctx.ticks(settingNumber('w_curse_jump_gap_s'));
  run(f, ctx.ticks(settingNumber('w_curse_windup_s')));
  const heights: number[] = [];
  for (let i = 0; i <= gap * 2; i++, state.clock.tick++) {
    foe.prev = { ...foe.pos };
    foe.pos.x -= .04;
    modules.weapons.fire(state, ctx);
    scene.tick(state, ctx.takeEvents());
    const list = scene.list(state, 1);
    const body = list.find(s => s.kind === 'enemy' && s.id === foe.id)!;
    const rec = recorder();
    for (const row of list) if (row.kind === 'shape' && row.look === id)
      paint(row, { ...rec.sink, now: state.clock.tick, flashing: 'off' });
    const thorns = rec.pictures.filter(p => p.frame === 'fx-thorn/thorn' && p.alpha > 0);
    if (i < gap) {
      expect(thorns).toHaveLength(0);
      continue;
    }
    if (i % gap === 0) expect(f.hits.some(h => h.enemyId === foe.id && h.tick === state.clock.tick)).toBe(true);
    expect(thorns).toHaveLength(1);
    expect(thorns[0]!.x).toBeCloseTo(body.x);
    heights.push(body.y - thorns[0]!.y);
  }
  const crest = Math.floor(gap / 2);
  expect(heights[crest]).toBeGreaterThan(foe.hurtRadius);
  expect(heights[gap - 1]).toBeCloseTo(heights[0]!);
  expect(heights[gap - 1]).toBeLessThan(heights[crest]!);
  scene.setReduceMotion(true);
  modules.weapons.fire(state, ctx);
  scene.tick(state, ctx.takeEvents());
  const quiet = recorder();
  for (const row of scene.list(state, 1)) if (row.kind === 'shape' && row.look === id)
    paint(row, { ...quiet.sink, now: state.clock.tick, flashing: 'off' });
  expect(quiet.pictures.some(p => p.frame === 'fx-curse/strike')).toBe(true);
  expect(quiet.pictures.some(p => p.frame === 'fx-thorn/thorn')).toBe(false);
});

it('joins the rider to the first lethal contact while the curse sheet is absent, then uses it when ready', () => {
  const f = weaponFixture(id, 1, 'base');
  const foe = still(f, 1.6, 1.2);
  foe.body = 'enemy_la3_marsh_leech';
  foe.hp = 1;
  const model = new SceneModel();
  run(f, f.ctx.ticks(settingNumber('w_curse_windup_s')));
  const now = f.state.clock.tick;
  f.modules.weapons.fire(f.state, f.ctx);
  model.tick(f.state, []);
  expect(foe.gone).toBe(true);
  const shape = model.list(f.state, 0).find(i => i.kind === 'shape' && i.look === id && i.stateSince === now)!;
  let ready = false;
  const painter = weaponLines(name => !ready && name.startsWith('fx-curse/') ? null : frames[name])
    .find(line => line.look === id)!.painter;
  const draw = () => {
    const pieces: { key: string; x: number; y: number; w: number; angle: number }[] = [];
    painter(shape, { now, add() { throw Error('expected paint'); },
      picture(key, x, y, w, _h, angle, _tint, alpha, _ax, _ay, add) {
        if (!add && alpha > 0) pieces.push({ key, x, y, w, angle });
      } });
    return pieces;
  };
  const pieces = draw();
  const vine = pieces.filter(p => p.key === 'fx-thorn/thorn');
  expect(vine.length).toBeGreaterThan(0);
  let tip = f.state.rider.pos;
  for (const p of vine) {
    const dx = Math.cos(p.angle)*p.w/2, dy = Math.sin(p.angle)*p.w/2;
    expect(p.x - dx).toBeCloseTo(tip.x);
    expect(p.y - dy).toBeCloseTo(tip.y);
    tip = { x: p.x + dx, y: p.y + dy };
  }
  expect(tip.x).toBeCloseTo(foe.pos.x);
  expect(tip.y).toBeCloseTo(foe.pos.y);
  expect(pieces.find(p => p.key === 'fx-rot/splash-burst')).toMatchObject(foe.pos);
  ready = true;
  expect(draw().map(p => p.key)).toEqual(['fx-curse/vine', 'fx-curse/strike']);
});

it.each(['base', 'evolved'])('keeps the %s vine on its moving recipient after the host dies between jumps', form => {
  const row = checkRows(id).find(r => r.form === form)!;
  const f = weaponFixture(id, row.rank, row.form);
  const { state, ctx, modules } = f;
  const host = still(f, 2, 0), other = still(f, 2.6, 0), target = still(f, 2.6, .6);
  for (let i = 0; i < 18; i++) still(f, 3.3 + .5 * (i % 3), .5 * (Math.floor(i / 3) - 2));
  for (const e of state.enemies) e.body = 'enemy_la1_boar_raider';
  const model = new SceneModel();
  const gap = ctx.ticks(settingNumber('w_curse_jump_gap_s'));
  run(f, ctx.ticks(settingNumber('w_curse_windup_s')));
  const jumps: { tick: number; recipient: number }[] = [];
  for (let step = 0; step <= gap + 3; step++, state.clock.tick++) {
    if (step === 1) {
      host.pos.y += .4;
      modules.enemies.damage(state, ctx, { weapon: 'longbow', enemyId: host.id, amount: host.hp, crit: false });
    }
    if (step === 2) state.enemies.splice(state.enemies.indexOf(host), 1);
    if (step === 3) state.departed.length = 0;
    if (step > gap) {
      target.prev = { ...target.pos };
      target.pos.x += .08;
      if (step === gap + 3) other.pos = { x: 2.6, y: .6 }; // Occupy the stale contact point.
    }
    modules.weapons.fire(state, ctx);
    model.tick(state, ctx.takeEvents());
    const now = state.clock.tick;
    if (step >= gap) {
      const hit = f.hits.find(h => h.tick === now && h.weapon === id);
      if (hit) {
        // By the time Pestilence lands the original recipient has moved past the other foe.
        expect(hit.enemyId).toBe(step === gap ? target.id : other.id);
        jumps.push({ tick: now, recipient: hit.enemyId });
      }
      const alpha = hit ? 1 : .5;
      const list = model.list(state, alpha);
      for (const { tick, recipient } of jumps) {
        const body = list.find(i => i.kind === 'enemy' && i.id === recipient)!;
        const vine = list.find(i => i.kind === 'shape' && i.look === id && i.stateSince === tick)!;
        expect([vine.x, vine.y]).toEqual([host.pos.x, host.pos.y]);
        const rec = recorder();
        paint(vine, { ...rec.sink, now: now + alpha });
        const strike = rec.pictures.find(p => p.frame === 'fx-curse/strike' && p.alpha > 0)!;
        expect(strike.x).toBeCloseTo(body.x);
        expect(strike.y).toBeCloseTo(body.y);
      }
    }
  }
  expect(jumps).toHaveLength(form === 'base' ? 1 : 2);
});

it.each(['base', 'evolved'])('shows %s curse contact on the hit tick even when the target dies', form => {
  const row = checkRows(id).find(r => r.form === form)!;
  const f = weaponFixture(id, row.rank, row.form);
  const first = still(f, 2, 0), next = still(f, 3, 0);
  first.body = next.body = 'enemy_la3_marsh_leech';
  first.hp = 1;
  const model = new SceneModel();
  const gap = f.ctx.ticks(settingNumber('w_curse_jump_gap_s'));
  run(f, f.ctx.ticks(settingNumber('w_curse_windup_s')));
  const contacts: number[] = [];
  for (let step = 0; step <= gap + 1; step++) {
    const now = f.state.clock.tick;
    f.modules.weapons.fire(f.state, f.ctx);
    model.tick(f.state, []);
    const rows = model.list(f.state, 0);
    const shapes = rows.filter(i => i.kind === 'shape' && i.look === id && i.stateSince === now);
    const hit = f.hits.find(h => h.tick === now);
    expect(shapes.length).toBe(hit ? 1 : 0);
    if (hit) {
      contacts.push(hit.enemyId);
      const from = step === 0 ? f.state.rider.pos : first.pos;
      // At alpha zero a moving survivor is drawn at its previous position.
      // Only a lethal contact uses the fallen body's final place.
      const to = step === 0 ? first.pos : rows.find(i => i.kind === 'enemy' && i.id === hit.enemyId)!;
      const shown: string[] = [];
      paint(shapes[0]!, { now, add: () => {}, picture(name, x, y, width, _h, _rot, _tint, alpha, _ax, _ay, add) {
        if (add || !alpha) return;
        shown.push(name);
        if (name === 'fx-curse/vine') {
          expect(x - width / 2).toBeCloseTo(from.x);
          expect(x + width / 2).toBeCloseTo(to.x);
        } else expect([x, y]).toEqual([to.x, to.y]);
      } });
      expect(shown).toEqual(['fx-curse/vine', 'fx-curse/strike']);
    }
    if (step === 0) {
      expect(first.gone).toBe(true);
      f.state.enemies.splice(f.state.enemies.indexOf(first), 1);
    }
    if (step === gap) next.pos.x += 0.25;
    f.state.clock.tick++;
  }
  expect(contacts).toEqual(form === 'base' ? [first.id, next.id] : [first.id, next.id, next.id]);
});
