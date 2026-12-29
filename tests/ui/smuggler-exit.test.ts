import { expect, it } from 'vitest';
import { buildModules, createSim } from '../../src/sim';
import { runnerOwn } from '../../src/sim/boss/runner';
import { ticksOf, viewOf } from '../../src/sim/contract';
import { dangerOnBorder } from '../../src/ui/border-danger';
import { bossMarkerForm, markerSource } from '../../src/ui/edge-marker';
import { GATE_MARKER } from '../../src/ui/gate-marks';
import { layoutFile, makeCore } from '../app/helpers';
import { data, start } from '../sim/integration/bed';

it('points to the Smuggler’s actual unbarred side until he leaves the obstructed bridge', () => {
  const lay = makeCore('phoneUpright').layout();
  const level = 'LA3.5';
  const sim = createSim({ ...start, level, firstRun: false, view: viewOf(lay.widthPx / lay.heightPx, data) },
    20261202, 'computer', buildModules());
  const s = sim.state;
  const row = data.level(level);
  const who = row.fights.findIndex(f => f.row.lord !== true && f.row.role === 'Runner');
  expect(who).toBeGreaterThanOrEqual(0);
  s.fightsDone = row.fights.map((_, i) => i).slice(0, who);
  s.clock.wave = ticksOf(row.fights[who]!.atS) - 1;
  s.rider.pos = { x: 36, y: 10 };
  s.rider.prev = { ...s.rider.pos };
  for (let i = 0; i < 600 && s.boss?.stage !== 'fight'; i++) sim.step([]);
  const fight = s.boss!, ring = fight.ring!, own = runnerOwn(fight);
  const source = markerSource(s)!;
  const form = bossMarkerForm(layoutFile(source.id, source.moment, lay.family))!;
  const pins = () => dangerOnBorder(form, s, lay, true, 0).filter(p => p.name.startsWith(GATE_MARKER));
  const chosen = () => pins().filter(p => p.children?.some(c => c.part === 'icon.coin')).map(p => p.name);
  expect(pins()).toHaveLength(2);
  expect(chosen()).toEqual([]);
  own.lived = ticksOf(data.number('runner.escape_s')) - 1;
  for (let i = 0; i < 300 && !own.gate; i++) sim.step([]);
  expect(own.gate!.x).toBeCloseTo(ring.x - ring.r);
  for (let i = 0; i < 480; i++) {
    expect(chosen()).toEqual([GATE_MARKER + ', left']);
    const escaped = sim.step([]).events.find(e => e.type === 'bossEscaped');
    if (escaped) {
      expect(escaped.pos.x).toBeLessThan(ring.x - ring.r / 2);
      expect(pins()).toHaveLength(0);
      return;
    }
  }
  throw Error('Smuggler did not reach the marked exit');
});
