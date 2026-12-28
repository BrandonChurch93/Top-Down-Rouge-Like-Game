import { expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { SceneModel } from '../../../src/scenes/level/model';
import { REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { hazard, warning } from '../../../src/world/marks/paint';
import { tellOf } from '../../sim/enemies/elites/looks';
import { recorder } from './raster';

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
