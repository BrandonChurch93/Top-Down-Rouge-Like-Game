import { expect, it } from 'vitest';
import { eliteNumber } from '../../src/sim/enemies/elites/index';
import { eliteLA4 } from '../../src/world/bodies/elite-la4';
import { FLAG } from '../../src/world/sheets/words';
import { makeEliteBed, start } from '../sim/enemies/elites/bed';
import { item, recorder } from './marks/raster';

it('keeps the two LA4 guard recoveries and the two casting hands distinct on the shared cuts', () => {
  const cue = (heading: string, veteran = false) => {
    const name = heading.split(', ')[1]!;
    const bug = name === 'Obsidian Scarab-Guard';
    const bed = makeEliteBed(name, false, veteran);
    const n = (k: string) => eliteNumber(heading, k);
    if (heading.startsWith('Solar Standard')) {
      bed.rider(n('reach_L'), 0);
      bed.regular(n('reach_L') / 2, 0);
    } else bed.rider(bug ? (n('rangeFrom_L') + n('range_L')) / 2 : n('range_L'), 0);
    start(bed, heading);
    if (bug) for (let i = 0; i < 200 && bed.e.act?.state !== 'recover'; i++) bed.step();
    const act = bed.e.act!;
    expect(act.state).toBe(bug ? 'recover' : 'tell');
    const look = bug ? 'enemy_la4_obsidian_scarab_guard' : 'enemy_la4_sun_priestess';
    const key = (veteran ? 'field-la4-veteran/' : 'field-la4/') + look + (bug ? '' : '_tell');
    const draw = (w: number, now: number) => {
      const { sink, parts } = recorder(0, now);
      eliteLA4(item('enemy', { look, state: act.state, stateSince: act.since, until: act.until,
        card: act.card, angle: Math.atan2(act.dir.y, act.dir.x), flags: FLAG.reduceMotion }),
        sink, key, 0, 0, w, 1, 0);
      return parts;
    };
    const parts = draw(1, act.since);
    expect(parts.length).toBeGreaterThan(0);
    expect(draw(1, act.until - 1)).toEqual(parts);
    expect(draw(-1, act.since).map(p => p.x)).toEqual(parts.map(p => -p.x));
    return parts;
  };
  const lance = cue('Obsidian Lance-Charge, Obsidian Scarab-Guard');
  const toss = cue('Horn-Toss Fissure, Obsidian Scarab-Guard');
  expect(Math.max(...lance.map(p => p.y))).toBeLessThan(Math.min(...toss.map(p => p.y)));
  for (const veteran of [false, true]) {
    expect(cue('Solar Standard, Sun-Priestess', veteran).every(p => p.x < 0)).toBe(true);
    expect(cue('Sunburst Split-Orb, Sun-Priestess', veteran).every(p => p.x > .3)).toBe(true);
  }
});
