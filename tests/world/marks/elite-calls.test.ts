import { expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { SceneModel } from '../../../src/scenes/level/model';
import { REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { hazard, warning } from '../../../src/world/marks/paint';
import { tellOf } from '../../sim/enemies/elites/looks';
import { recorder } from './raster';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { STEER_GRID } from '../../../src/sim/contract/index';

it('turns the first Huntsman warning around the safe pocket as the Drake rides inside', () => {
  const start = firstRideStart();
  const sim = createSim({ ...start, level: 'LA7.1', firstRun: false,
    loadout: { ...start.loadout, mount: 'mount_wingless_drake' } }, 20261204, 'computer', buildModules());
  const { state, ctx } = sim;
  state.build.weapons = [];
  // Start the minute's lesson before advancing to the elite slot.
  state.clock.tick = state.clock.wave = ctx.ticks(60) - 1;
  sim.step([]);
  state.clock.tick = state.clock.wave = ctx.ticks(90) - 1;
  sim.step([]);
  const hunter = state.enemies.find(e => e.body === 'enemy_la7_huntsman_of_the_glade')!;
  hunter.pos = { x: state.rider.pos.x - 1.25, y: state.rider.pos.y };
  const scene = new SceneModel();
  let warned = false, turn = false;
  for (let i = 0; i < ctx.ticks(12); i++) {
    const a = Math.atan2(hunter.pos.y - state.rider.pos.y, hunter.pos.x - state.rider.pos.x);
    const d = Math.hypot(hunter.pos.x - state.rider.pos.x, hunter.pos.y - state.rider.pos.y);
    if (warned && d > 2.25) turn = true;
    const dir = !turn ? a + Math.PI : d < 1.3 ? a + Math.PI / 2 : a;
    scene.tick(state, sim.step(warned ? [{ type: 'steer', x: Math.round(STEER_GRID*Math.cos(dir)), y: Math.round(STEER_GRID*Math.sin(dir)) }] : []).events);
    const h = state.hazards.find(q => q.card === 'Chain-Snare Orbit, Huntsman of the Glade');
    if (!h || h.shape.kind !== 'ring') continue;
    const { x, y, rInner, rOuter } = h.shape;
    const row = scene.list(state, 0).find(q => q.kind === 'hazard' && q.id === h.id && !q.line && !q.edges)!;
    const ticks = draw(row, state.clock.tick).filter(p => p.colour === 0xfff2cb && p.shape === 'box');
    if (h.phase === 'live') {
      expect(warned && turn).toBe(true);
      expect(Math.hypot(state.rider.pos.x - x, state.rider.pos.y - y)).toBeLessThan(rInner);
      expect(ticks).toHaveLength(0);
      return;
    }
    warned = true;
    expect(ticks).toHaveLength(2);
    for (const p of ticks) {
      const distance = Math.hypot(p.x - x, p.y - y);
      expect(distance - p.sx / 2).toBeGreaterThan(rInner);
      expect(distance + p.sx / 2).toBeLessThan(rOuter);
    }
    expect(ticks[0]!.rot).toBeCloseTo(2 * Math.PI * row.t);
  }
  throw new Error('No Chain-Snare impact: ' + JSON.stringify([hunter.act,hunter.pos,state.rider.pos,state.clock.tick,warned,turn]));
});

function draw(row: WorldItem, tick: number) {
  const { sink, parts } = recorder(.01, tick);
  (row.kind === 'warning' ? warning : hazard)(row, sink);
  return parts;
}

// The original broken mark must still be drawn, on top of the new interior.
function interior(row: WorldItem, tick: number) {
  const base = draw({ ...row, card: undefined }, tick);
  const painted = draw(row, tick);
  expect(base.length).toBeGreaterThan(0);
  expect(painted.slice(-base.length)).toEqual(base);
  return painted.slice(0, -base.length);
}

const snare = 'Fairy Ring Snare, Armillary Countess';
it.each([
  'Kennel Call, Houndmaster', 'Briar Ring Call, Elder Briar Witch', 'Drowned Toll, Coven Mire-Witch',
  'Drift Summon, Blizzard Caller', 'Cinder Muster, Brimstone Warlock', snare,
])('paints the accepted spots during %s, not a second danger area', (heading) => {
  const { bed, marks, tellAt } = tellOf(heading);
  const spots = marks.filter(h => h.mark?.kind === 'spot');
  expect(spots.length).toBeGreaterThan(0);
  bed.step(Math.floor((spots[0]!.liveAt - tellAt) * .66));
  const rows = new SceneModel().list(bed.state, .5);
  const tick = bed.state.clock.tick + .5;
  for (const h of spots) {
    const row = rows.find(r => r.kind === 'warning' && r.id === h.id)!;
    expect(row).toMatchObject({ look: 'neutral', form: 'tell', card: heading, mark: 'spot' });
    expect(interior(row, tick).length).toBeGreaterThan(0);
    const still = { ...row, flags: row.flags | REDUCE_MOTION_BIT };
    expect(interior(still, tick)).toEqual(interior({ ...row, t: .5 }, tick));
    expect(interior({ ...row, form: 'live' }, h.liveAt)).toEqual([]);
  }
});

it('sounds the Chime Caller only on the live cadence and retains the neutral octagon', () => {
  const { bed, marks, tellAt } = tellOf('Harmonic Cadence, Chime Caller');
  const h = marks.find(m => m.mark?.kind === 'aura.chime')!;
  const row = () => new SceneModel().list(bed.state, .5).find(r => r.kind === 'warning' && r.id === h.id)!;
  expect(interior(row(), tellAt + .5)).toEqual([]);
  bed.step(h.liveAt - tellAt);
  const live = row();
  expect(interior(live, h.liveAt - .01)).toEqual([]);
  expect(interior(live, h.liveAt + .5).length).toBeGreaterThan(0);
  expect(interior(live, h.endAt)).toEqual([]);
  const still = { ...live, flags: live.flags | REDUCE_MOTION_BIT };
  expect(interior(still, h.endAt - .01)).toEqual(interior(live, (h.liveAt + h.endAt) / 2));
});

it.each([snare, 'Heavy Cleave, Ironclad Captain', 'Resonant Chime-Staff, Chime Caller',
  'Glacial Cleave, Frost Giant Jarl', 'Chain-Snare Orbit, Huntsman of the Glade'])(
  'adds contact on the first live floor row of %s', (heading) => {
    const { bed, marks, tellAt } = tellOf(heading);
    const h = marks.find(m => !m.mark)!;
    bed.step(h.liveAt - tellAt);
    const row = new SceneModel().list(bed.state, .5).find(r => r.kind === 'hazard' && r.id === h.id && !r.line && !r.edges)!;
    expect(row).toMatchObject({ form: 'live', card: heading });
    const tick = h.liveAt + .5;
    expect(draw(row, tick).length).toBeGreaterThan(draw({ ...row, card: undefined }, tick).length);
  });
