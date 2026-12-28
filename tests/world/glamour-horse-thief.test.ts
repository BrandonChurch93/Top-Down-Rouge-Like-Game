import { readFileSync } from 'node:fs';
import { expect, it, onTestFinished } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { buildData, buildModules, createSim, firstRideStart } from '../../src/sim/index';
import { copyOf, glamourMeasures } from '../../src/sim/enemies/glamour';
import { fieldPainter } from '../../src/world/bodies/field-motion';
import { SHADOW_FRAME } from '../../src/world/bodies/regular';
import { drop, hold, type PackJson } from '../../src/world/sheets/pack';

it('threads the Horse-Thief’s actual helper up to the first frame of its Cut-in', () => {
  for (const name of ['common', 'la7']) {
    const pack: PackJson = JSON.parse(readFileSync('public/assets/' + name + '/pack.json', 'utf8'));
    hold(pack);
    onTestFinished(() => drop(pack));
  }
  const data = buildData(), level = 'LA7.3';
  const sim = createSim({ ...firstRideStart(data), level, firstRun: false }, 1, 'computer', buildModules());
  const { state, ctx } = sim;
  const fights = data.level(level).fights;
  const index = fights.findIndex(f => f.row.role === 'Runner');
  state.fightsDone = fights.map((_, i) => i).slice(0, index);
  state.clock.wave = ctx.ticks(fights[index]!.atS) - 1;
  const scene = new SceneModel();
  let id: number | undefined, crossing = 0;
  for (let i = 0; i < ctx.ticks(30); ++i) {
    state.rider.hp = state.rider.maxHp;
    const { events } = sim.step();
    scene.tick(state, events);
    const e = state.enemies.find(b => b.form === 'helper' && b.body === 'enemy_la7_gloam_hound' &&
      (id === undefined ? !!copyOf(state, b) : b.id === id));
    if (!e) continue;
    id = e.id;
    const row = scene.list(state, 1).find(q => q.kind === 'enemy' && q.id === id)!;
    const keys: string[] = [];
    let ribbons = 0, outline = 0;
    fieldPainter(e.body)!(row, {
      now: state.clock.tick,
      add(_kind, _x, _y, _w, _h, _rot, colour) {
        if (colour === 0x7be3da) ribbons++;
        if (colour === 0x86eee3 || colour === 0xe3fffa) outline++;
      },
      picture(key) { keys.push(key); },
    });
    expect(keys.filter(k => k === SHADOW_FRAME)).toHaveLength(1);
    const h = copyOf(state, e);
    if (h) {
      expect(row.glamour?.hazard).toBe(h.id);
      expect(outline).toBeGreaterThan(0);
      if (ribbons === 2) crossing++;
      continue;
    }
    expect(crossing).toBe(ctx.ticks(glamourMeasures().step));
    expect(outline + ribbons).toBe(0);
    expect(row.state).toBe('tell');
    expect(keys).toContain('field-la7/' + e.body + '_tell');
    return;
  }
  throw Error('No Horse-Thief helper completed its Glamour approach');
}, 240_000);
