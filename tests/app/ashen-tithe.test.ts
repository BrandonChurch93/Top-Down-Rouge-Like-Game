import { expect, it } from 'vitest';
import { makeCore } from './helpers';
import { ticksOf } from '../../src/sim/index';
import { STEER_GRID } from '../../src/sim/contract/index';
import { runnerOwn } from '../../src/sim/boss/runner';
import { MOLTEN_TRAIL_KEY, moltenTrailOwn } from '../../src/sim/boss/runner-la6';
import { GREED_TURN, greedTurn, paintGreedTurn } from '../../src/world/greed-turn';
import { fightOf } from '../sim/boss/role-helpers';
import { SceneModel } from '../../src/scenes/level/model';
import { layItem } from '../../src/scenes/level/table';
import { hold, drop, type PackJson } from '../../src/world/sheets/pack';
import pack from '../../public/assets/la6/pack.json';
import { recorder } from '../world/marks/raster';

it('banks cooled Tithe coins once, then leaves no trap at the Runner exit', ({ onTestFinished }) => {
  const scene = new SceneModel(), land = pack as unknown as PackJson;
  hold(land);
  onTestFinished(() => drop(land));
  const painted = new Set<string>();
  const { level, fight } = fightOf('Runner', false, 6);
  const core = makeCore();
  core.rideAt(level);
  const s = core.state()!;
  const row = core.data.level(level);
  s.clock.wave = ticksOf(row.fights[fight]!.atS) - 1;
  let cool = 0, banked = 0, openings = 0, fallen = 0, escaped = 0, exit = false;
  core.onStep = (state, events) => {
    scene.tick(state, events);
    const pose = state.boss?.pose;
    if (state.boss?.own[MOLTEN_TRAIL_KEY] && pose && ['spilled', 'shied', 'gate'].includes(pose) && !painted.has(pose)) {
      const rows = scene.list(state, 1);
      const rider = rows.find(it => it.kind === 'enemy' && it.id === state.boss?.enemyId);
      if (rider && (pose === 'shied' || rider.speed)) {
        const { sink } = recorder(.02, state.clock.tick);
        let cut = '', bend = false;
        sink.picture = (key, ...args) => {
          if (key.includes('tithe_rider')) { cut = key; bend = !!args[11]; }
        };
        layItem(rider, sink);
        expect(cut).toBe('field-la6/enemy_la6_ashen_tithe_rider' + (pose === 'shied' ? '_open' : ''));
        expect(bend, pose).toBe(true);
        if (pose === 'gate') {
          const gates = rows.find(it => it.kind === 'arena')!.gates!;
          expect(gates).toHaveLength(2);
          expect(gates.filter(g => g.open)).toHaveLength(1);
        }
        painted.add(pose);
      }
    }
    const beforeCollection = banked;
    for (const e of events) {
      if (e.type === 'checkpoint' && e.why === 'runnerExit') exit = true;
      if (e.type === 'ringFell') fallen++;
      if (e.type === 'bossEscaped') escaped++;
      if (!cool || state.clock.tick > cool + ticksOf(2)) continue;
      if (e.type === 'pickupCollected' && e.kind === 'coin') banked++;
      if (e.type === 'bossOpen' && e.open) {
        expect(banked).toBe(3);
        openings++;
      }
    }
    const b = state.boss;
    if (!b?.own[MOLTEN_TRAIL_KEY]) return;
    if (pose === 'shied' && b.open && banked === 3) {
      const body = state.enemies.find(e => e.id === b.enemyId)!;
      const cue = scene.list(state, 1).find(it => it.look === GREED_TURN && it.state === 'shied');
      const dx = body.pos.x - state.rider.pos.x, dy = body.pos.y - state.rider.pos.y;
      expect(cue?.angle).toBeCloseTo(Math.atan2(dy, dx));
      const { sink, parts } = recorder(.02, state.clock.tick);
      paintGreedTurn(cue!, sink);
      const trail = parts.filter(p => p.shape === 'diamond' && p.colour === 0x241b1a);
      expect(trail).toHaveLength(3);
      let last = 0;
      for (const p of trail) {
        const x = p.x - state.rider.pos.x, y = p.y - state.rider.pos.y;
        expect(x * dy - y * dx).toBeCloseTo(0);
        expect(x * dx + y * dy).toBeGreaterThan(last);
        last = x * dx + y * dy;
      }
    }
    cool ||= runnerOwn(b).patches[0]?.until ?? 0;
    const age = state.clock.tick - cool;
    if (!cool || age < 0 || age > ticksOf(2)) return;
    // One pays immediately; its neighbour moves on the same tick but is still flying on the next.
    if (age <= 1) expect(banked).toBe(1);
    if (banked < 3) {
      expect(greedTurn(s).map(c => c.swept)).toEqual([banked]);
      const trail = moltenTrailOwn(b);
      expect(trail.puddles.reduce((n, p) => n + p.swept, 0)).toBe(beforeCollection);
      expect(trail.heard).toBe(false);
    } else expect(greedTurn(s)).toEqual([]);
    expect(state.field.coins.length + banked).toBe(5);
  };
  for (let t = 0; t < ticksOf(90) && !exit; t++) {
    const boss = s.enemies.find(e => e.id === s.boss?.enemyId);
    if (boss && s.boss?.own[MOLTEN_TRAIL_KEY]) {
      // Chase, wait, ride into the second ring as it cools, sweep and circle until escape.
      const h = s.hazards.filter(h => h.card === 'R1')[1];
      const at = h?.shape.kind === 'circle' ? h.shape : null;
      const age = s.clock.tick - cool;
      const target = !at && !cool ? boss.pos : at && cool && age >= -22 ? at : s.field.coins[0]?.pos;
      const angle = cool && age > 95 ? age * .025 : target
        ? Math.atan2(target.y - s.rider.pos.y, target.x - s.rider.pos.x) : null;
      core.press({
        type: 'steer',
        x: angle === null ? 0 : Math.round(STEER_GRID * Math.cos(angle)),
        y: angle === null ? 0 : Math.round(STEER_GRID * Math.sin(angle)),
      });
    }
    if (!core.step()) break;
  }
  expect({ banked, openings }).toEqual({ banked: 5, openings: 1 });
  expect([...painted]).toEqual(['spilled', 'shied', 'gate']);
  expect({ exit, fallen, escaped }).toEqual({ exit: true, fallen: 1, escaped: 1 });
  expect(s.boss).toBeNull();
  expect(s.field.gems).toHaveLength(core.data.number('runner.escape_gem_count'));
  expect(s.field.chests).toHaveLength(0);
  expect(s.hazards.filter(h => h.card === 'R1' && h.phase !== 'spent')).toEqual([]);
  expect(greedTurn(s)).toEqual([]);
  const wave = s.clock.wave;
  for (let i = 0; i < ticksOf(1); i++) core.step();
  expect(s.clock.wave).toBeGreaterThan(wave);
});
