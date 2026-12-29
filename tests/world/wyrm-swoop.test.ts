import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { layItem } from '../../src/scenes/level/table';
import { skylordOwn } from '../../src/sim/boss/skylord';
import { buildModules, createSim, firstRideStart } from '../../src/sim';
import { drop, hold } from '../../src/world/sheets/pack';
import { FLAG } from '../../src/world/sheets/words';
import { recorder } from './marks/raster';

it('banks the Ember Wyrm down the committed lane before each live skim', ({ onTestFinished }) => {
  for (const name of ['common', 'la6']) {
    const pack = JSON.parse(readFileSync('public/assets/' + name + '/pack.json', 'utf8'));
    hold(pack);
    onTestFinished(() => drop(pack));
  }
  for (const level of ['LA6.4', 'LA6.8']) {
    const sim = createSim({ ...firstRideStart(), level, firstRun: false }, 2376686181, 'computer', buildModules());
    const { state, ctx } = sim;
    state.build.weapons = [];
    const fights = ctx.data.level(level).fights;
    const index = fights.findIndex(f => f.row.role === 'Skylord');
    state.fightsDone = fights.slice(0, index).map((_, i) => i);
    state.clock.wave = ctx.ticks(fights[index]!.atS) - 1;
    const scene = new SceneModel();
    const base = (level === 'LA6.4' ? 'field-la6/' : 'field-la6-dread/') + 'enemy_la6_ember_wyrm';
    let launch: { x: number; y: number; w: number } | undefined;
    let passes = 0;
    for (let i = 0; i < 2500; i++) {
      state.rider.hp = state.rider.maxHp;
      scene.tick(state, sim.step([]).events);
      const fight = state.boss;
      if (fight?.stage !== 'fight') continue;
      const role = skylordOwn(fight), now = state.clock.tick;
      if (role.attack !== (level === 'LA6.4' ? 'swoop' : 'cross')) continue;
      if (role.phase !== 'tell' && role.phase !== 'strike') continue;
      const mid = Math.floor((role.from + role.until) / 2);
      const bank = role.from + Math.floor(.84 * (role.until - role.from));
      if (role.phase === 'strike' ? now !== role.from : ![role.from, mid, bank, role.until - 1].includes(now)) continue;
      const item = scene.list(state, 1).find(q => q.kind === 'enemy' && q.id === fight.enemyId)!;
      const { lane } = role;
      const paint = (flags: number) => {
        const { sink } = recorder(1/48, now);
        const cuts: { key: string; x: number; y: number; w: number; rot: number }[] = [];
        sink.picture = (key, x, y, w, _h, rot, _ink, alpha) => {
          if (key.includes('ember_wyrm') && alpha > 0) cuts.push({ key, x, y, w, rot });
        };
        layItem({ ...item, flags }, sink, undefined, false, state);
        return cuts;
      };
      const cuts = paint(item.flags);
      if (role.phase === 'strike') {
        expect(launch).toBeDefined();
        expect(cuts).toMatchObject([{ key: base + '_strike', x: launch!.x, y: launch!.y }]);
        expect(cuts[0]!.w).toBeCloseTo(launch!.w);
        launch = undefined;
        if (++passes === (level === 'LA6.4' ? 1 : 2)) break;
        continue;
      }
      if (now === mid) {
        expect(cuts).toHaveLength(0);
        continue;
      }
      expect(cuts).toMatchObject([{ key: base + '_tell', x: item.x }]);
      const { x, y, w, rot } = cuts[0]!;
      expect(paint(item.flags | FLAG.reduceMotion)).toMatchObject([{ key: base + '_tell', x, y: item.y, rot: 0 }]);
      if (now === bank) {
        expect(y).toBeLessThan(item.y);
        expect(item.angle).toBeCloseTo(Math.atan2(lane.y1 - lane.y0, lane.x1 - lane.x0));
        expect(Math.sign(rot * w)).toBe(Math.sign(lane.y1 - lane.y0));
      }
      if (now === role.until - 1) {
        expect(y).toBe(item.y);
        expect(Math.sign(w)).toBe(Math.sign(lane.x1 - lane.x0));
        launch = { x, y, w };
      }
    }
    expect(passes).toBe(level === 'LA6.4' ? 1 : 2);
  }
});
