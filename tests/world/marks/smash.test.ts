import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { hazard as paint } from '../../../src/world/marks/paint';
import { smashArtists } from '../../../src/world/marks/smash';
import { bossFixture, enter, hazard, untilPhase } from '../../sim/boss/helpers';
import { enter as enterLord, lordFixture, toPhase, untilStep } from '../../sim/boss/lords/helpers';
import { inRange, toTell } from '../../sim/boss/lords/lord-suite';
import { recorder } from './raster';

it('passes the locked Smash disk once per live ground pass and freezes its impact under Reduce Motion', () => {
  const f = bossFixture();
  enter(f, 1);
  untilPhase(f, 'tell', 'smash');
  const h = hazard(f);
  const disk = h.shape;
  if (disk.kind !== 'circle') throw new Error('Missing Smash disk');
  const scene = new SceneModel();
  scene.markEdges = scene.markLine = true;
  const marks = () => scene.list(f.state, 1).filter(i => i.kind === 'hazard' && i.id === h.id);
  scene.tick(f.state, []);
  expect(marks().some(i => i.form === 'tell' && !i.smashLand)).toBe(true);
  untilPhase(f, 'strike', 'smash');
  scene.tick(f.state, []);
  const before = smashArtists.LA1;
  const impacts: number[] = [];
  try {
    smashArtists.LA1 = (_sink, x, y, r, t) => {
      expect([x, y, r]).toEqual([disk.x, disk.y, disk.r]);
      impacts.push(t);
    };
    for (const quiet of [false, true]) {
      scene.setReduceMotion(quiet);
      const items = marks();
      expect(items.find(i => !i.line && !i.edges)).toMatchObject({ card: 'B2', smashLand: 'LA1' });
      expect(items.some(i => i.edges || i.line)).toBe(true);
      impacts.length = 0;
      const duration = h.endAt - h.liveAt;
      for (const now of [h.liveAt - 1, h.liveAt, h.liveAt + duration / 4, h.endAt - 1, h.endAt]) {
        const { sink } = recorder(.01, now);
        for (const item of items) paint(item, sink);
      }
      expect(impacts).toEqual(quiet ? [.5, .5, .5] : [0, .25, (duration - 1) / duration]);
    }
  } finally {
    smashArtists.LA1 = before;
  }
});

it('does not route the Drowned Baron’s live B2 Bog Gates as a Smash', () => {
  const f = lordFixture({ land: 3 });
  enterLord(f);
  toPhase(f, 2);
  toTell(f, 'B2', () => inRange(f));
  untilStep(f, 'strike', 'B2');
  const scene = new SceneModel();
  scene.tick(f.state, []);
  const gates = scene.list(f.state, 1).filter(i => i.kind === 'hazard' && i.card === 'B2' && i.form === 'live');
  expect(gates.some(i => i.lordMark)).toBe(true);
  expect(gates.some(i => i.smashLand)).toBe(false);
});
