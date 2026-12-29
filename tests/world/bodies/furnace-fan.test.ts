import { readFileSync } from 'node:fs';
import { expect, it, onTestFinished } from 'vitest';
import { kitCard } from '../../../src/data/index';
import { facingDeadShare } from '../../../src/scenes/level/bodies';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildData, buildModules, createSim, firstRideStart, STEER_GRID } from '../../../src/sim/index';
import { fieldPainter } from '../../../src/world/bodies/field-motion';
import { CINDER, PAINTED, shotPainter } from '../../../src/world/effects/shots';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { FLAG } from '../../../src/world/sheets/words';

it.each([
  ['LA6.8', 'la6', 600, CINDER],
  ['LA7.8', 'la7', 420, PAINTED],
] as const)('%s Bolt Wall keeps rim-clipped missiles on their locked bearings and clears the opening', (level, land, at, missile) => {
  const pack = JSON.parse(readFileSync('public/assets/' + land + '/pack.json', 'utf8')) as PackJson;
  hold(pack);
  onTestFinished(() => drop(pack));
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const paint = shotPainter(key => frames[key] ?? null);
  const data = buildData();
  const sim = createSim({ ...firstRideStart(data), level, firstRun: false }, 20261204, 'computer', buildModules());
  const { state, ctx } = sim, scene = new SceneModel();
  state.build.weapons = [];
  const fights = data.level(level).fights, slot = fights.findIndex(f => f.atS === at);
  state.fightsDone = fights.slice(0, slot).map((_, i) => i);
  state.clock.wave = ctx.ticks(fights[slot]!.atS) - 1;
  const lanes = new Map<number, number>();
  let released = false, clipped = 0, lockedSide = 0;
  for (let i = 0; i < ctx.ticks(25); i++) {
    state.rider.hp = state.rider.maxHp;
    // Ride east so the outer fan meets the near rim.
    const { events } = sim.step(i >= ctx.ticks(9) ? [{ type: 'steer', x: STEER_GRID, y: 0 }] : []);
    scene.tick(state, events);
    const e = state.enemies.find(v => v.id === state.boss?.enemyId);
    const act = e?.act;
    if (!act || act.card !== 'M4') continue;
    const now = state.clock.tick, items = scene.list(state, 1);
    const body = items.find(v => v.kind === 'enemy' && v.id === e.id)!;
    if (act.state === 'tell' && !lanes.size) {
      for (const h of state.hazards) {
        if (h.ownerId !== e.id || h.attack !== kitCard('M4').name) continue;
        const s = h.mark?.shape;
        if (s?.kind !== 'capsule') throw Error('missing fan line');
        lanes.set(h.id, Math.atan2(s.y1 - s.y0, s.x1 - s.x0));
      }
      expect(lanes.size).toBe(10);
    }
    const shots = items.filter(v => v.kind === 'shot' && lanes.has(v.id));
    if (act.state === 'tell') expect(shots).toHaveLength(0);
    if (act.state === 'strike' && now === act.since) {
      expect(shots).toHaveLength(lanes.size);
      released = true;
    }
    for (const mark of items) {
      if (mark.kind !== 'hazard' || !lanes.has(mark.id)) continue;
      expect(state.hazards.some(h => h.id === mark.id && h.phase !== 'spent' && now < h.endAt)).toBe(true);
    }
    if (now === act.since) {
      const cuts: string[] = [];
      fieldPainter(body.look)!(body, { now, add() {}, picture(key, _x, _y, w) {
        cuts.push(key);
        if (act.state === 'tell') lockedSide = Math.sign(w);
        if (act.state === 'strike') expect(Math.sign(w)).toBe(lockedSide);
        if (Math.abs(act.dir.x) > facingDeadShare()) expect(Math.sign(w)).toBe(Math.sign(act.dir.x));
      } });
      expect(cuts).toContain('field-' + land + '-dread/' + e.body + '_' + (state.boss!.open ? 'open' : act.state));
    }
    for (const shot of shots) {
      const h = state.hazards.find(v => v.id === shot.id)!;
      expect(h.liveAt).toBe(act.since);
      if (now === h.liveAt && h.shape.kind === 'capsule' && h.mark?.shape.kind === 'capsule' && h.shape.r < h.mark.shape.r) clipped++;
      const keys: string[] = [];
      paint(shot, { add() {}, picture(key, _x, _y, _w, _h, angle) {
        keys.push(key);
        expect(Math.cos(angle - lanes.get(shot.id)!)).toBeCloseTo(1);
      } });
      expect(keys).toEqual([missile]);
    }
    if (state.boss!.open) {
      expect(body.flags & FLAG.open).toBeTruthy();
      expect(released).toBe(true);
      expect(clipped).toBeGreaterThan(0);
      if (level === 'LA7.8') expect(clipped).toBe(3);
      expect(items.some(v => (v.kind === 'hazard' || v.kind === 'shot') && lanes.has(v.id))).toBe(false);
      return;
    }
  }
  throw Error('missing Bolt Wall opening');
});
