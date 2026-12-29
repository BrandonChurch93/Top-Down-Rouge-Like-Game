import { readFileSync } from 'node:fs';
import { expect, it, onTestFinished } from 'vitest';
import { kitCardNumber, settingNumber } from '../../src/data/index';
import { SceneModel } from '../../src/scenes/level/model';
import { buildModules, ticksOf } from '../../src/sim/index';
import { effects } from '../../src/world/effects/index';
import { hatchetBurst } from '../../src/world/effects/hatchets';
import { FIREBALL_PART_SETTING } from '../../src/world/effects/open';
import { hazard } from '../../src/world/marks/paint';
import { paintNumbers } from '../../src/world/marks/numbers';
import { drop, frameInfo, hold, type PackJson } from '../../src/world/sheets/pack';
import { inPart, recorder } from '../world/marks/raster';
import { makeCore, SEED } from './helpers';

it('keeps the first Crucible fuse tip over a Cinder burst but behind the mounted rider', () => {
  const pack = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')) as PackJson;
  hold(pack);
  onTestFinished(() => drop(pack));
  const scene = new SceneModel();
  const core = makeCore('wide', SEED, () => {
    const m = buildModules();
    return { ...m, weapons: { ...m.weapons, fire() {} } };
  });
  core.rideAt('LA6.7');
  const s = core.state()!;
  s.clock.wave = ticksOf(core.data.level('LA6.7').fights[0]!.atS) - 1;
  core.onStep = (state, events) => scene.tick(state, events);
  const left = Math.floor(2.5 * ticksOf(kitCardNumber('Bo4', 'Tell', 'time_s')));
  for (let i = 0; i < ticksOf(45); i++) {
    s.rider.hp = s.rider.maxHp;
    expect(core.step()).toBe(true);
    if (s.hazards.some(h => h.mark?.kind === 'fuse' && h.liveAt === s.clock.tick + left)) break;
  }
  const rows = scene.list(s, 0).filter(v => v.kind === 'hazard' && v.mark === 'fuse');
  const floor = rows.find(v => !v.line)!;
  const edge = rows.find(v => v.edges)!;
  const { sink, parts } = recorder(.026, s.clock.tick);
  hazard(floor, sink);
  const bright = paintNumbers().palette.bright;
  const bead = parts.filter(p => p.shape === 'disc' && p.colour === bright && p.sx >= .06).at(-1)!;
  const burst = hatchetBurst(frameInfo, effects, settingNumber(FIREBALL_PART_SETTING));
  const art: string[] = [];
  sink.picture = key => art.push(key);
  burst({ ...floor, kind: 'burst', x: bead.x, y: bead.y, t: .2,
    size: settingNumber('w_hatchets_burst_radius_L_evolved') }, sink);
  expect(art).toContain('fx-fireball/blast');
  parts.length = 0;
  sink.coverBox = sink.laidBox = sink.riderBox = () => null;
  hazard(edge, sink);
  expect(parts).toContainEqual(bead);
  parts.length = 0;
  sink.riderBox = () => ({ x0: bead.x - .4, x1: bead.x + .4, y0: bead.y - .6, y1: bead.y + .6 });
  hazard(edge, sink);
  expect(parts.some(p => inPart(p, bead.x, bead.y))).toBe(false);
});
