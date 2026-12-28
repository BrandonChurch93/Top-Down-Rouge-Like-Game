import { expect, it } from 'vitest';
import { bodyId } from '../../../src/sim/enemies/index';
import { rangedBend, rangedLA3 } from '../../../src/world/bodies/ranged-la3';
import { FLAG } from '../../../src/world/sheets/words';
import { makeBed } from '../../sim/enemies/driver';
import { item, recorder } from '../marks/raster';

it.each(['Venom Toad', 'Bloat Corpse'])('primes the actual %s tell on both signed field cuts and ends it on time', name => {
  const toad = name === 'Venom Toad';
  for (const tough of [false, true]) {
    const bed = makeBed(undefined, undefined, tough ? 'LA3.6' : 'LA3.3');
    const rider = bed.state.rider.pos;
    const e = bed.put(bodyId(bed.data, 'LA3', name), 'regular', { x: rider.x + (toad ? 3.5 : .9), y: rider.y });
    for (let i = 0; !e.act && i < bed.ctx.ticks(4); i++) bed.step();
    const act = e.act!;
    expect(act.state).toBe('tell');
    const key = 'field-la3' + (tough ? '-tough/' : '/') + e.body;
    function draw(now: number, face = 1, flags = 0, a = act) {
      const { parts, sink } = recorder(0, now);
      const picture = item('enemy', { form: 'regular', look: e.body, state: a.state, stateSince: a.since,
        until: a.until, card: a.card, angle: Math.atan2(a.dir.y, a.dir.x), flags });
      rangedLA3(picture, sink, key + '_' + a.state, 0, 0, face, 1, 0);
      const bend = rangedBend(picture, sink, key + '_' + a.state, 0, 0, face, 1, 0);
      if (flags || !parts.length) expect(bend).toBeUndefined();
      else {
        expect(bend!.from).toBeLessThan(0);
        if (now === act.since) expect(bend!.dy).toBeGreaterThan(0);
        if (now === act.until - 1) expect(bend!.dy).toBeLessThan(0);
      }
      return parts;
    }
    const early = draw(act.since), full = draw(act.until - 1);
    expect(early.length).toBeGreaterThan(0);
    expect(full[0]!.sx).toBeGreaterThan(early[0]!.sx);
    expect(full.every(p => p.y < 0)).toBe(true);
    expect(draw(act.until - 1, -1).map(p => p.x)).toEqual(full.map(p => -p.x));
    expect(draw(act.since, 1, FLAG.reduceMotion)).toEqual(draw(act.until - 1, 1, FLAG.reduceMotion));
    expect(draw(act.until)).toEqual([]);
    bed.step(act.until - bed.state.clock.tick);
    if (toad) {
      const release = e.act!;
      expect(release.state).toBe('strike');
      expect(draw(release.since, 1, 0, release)[0]!.sx).toBeGreaterThan(draw(release.until - 1, 1, 0, release)[0]!.sx);
    } else {
      expect(e.gone).toBe(true);
      expect(draw(act.since, 1, 0, { ...act, card: 'Dead Fuse, Sapper killed by the player or by another Sapper before a live blast' })).toEqual([]);
    }
  }
});
