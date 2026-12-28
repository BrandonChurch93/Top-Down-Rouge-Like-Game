import { expect, it } from 'vitest';
import { levels } from '../../src/data/index';
import { SceneModel } from '../../src/scenes/level/model';
import { chainOwn } from '../../src/sim/boss/bombardier-la4';
import { sprayOwn } from '../../src/sim/boss/breaker-la4';
import { mirrorOwn } from '../../src/sim/boss/marksman-la4';
import { plungeOwn } from '../../src/sim/boss/runner-la4';
import { forkOwn } from '../../src/sim/boss/warlord-la4';
import { vulnerableLA4 } from '../../src/world/bodies/vulnerable-la4';
import { FLAG } from '../../src/world/sheets/words';
import { bossFixture, enter, own, rideRound, rideTo, tick, until } from '../sim/boss/helpers';
import { recorder } from './marks/raster';

const land = levels.find(l => l.number === 4)!;
const earned = {
  Breaker: 'scorpion.spray_open_s', Marksman: 'sunarcher.mirror_open_s',
  Bombardier: 'dungroller.overturn_open_s', Warlord: 'sandkhan.fork_open_s', Runner: 'goldthief.collapse_open_s',
} as const;
it.each(['Breaker', 'Marksman', 'Bombardier', 'Warlord', 'Runner'] as const)(
  'picks up the %s open cut only at the end of the earned window', role => {
    const lv = land.levels.find(l => l.fights.some(x => x.role === role && !x.strongerForm))!;
    const f = bossFixture({ level: `LA4.${lv.level}` });
    const e = enter(f, lv.fights.findIndex(x => x.role === role && !x.strongerForm));
    const { state, ctx } = f;
    const fight = state.boss!;
    const ring = fight.ring!;
    const limit = state.clock.tick + ctx.ticks(35);
    const wait = (ready: () => boolean) => {
      until(f, () => ready() || state.clock.tick >= limit, role);
      expect(state.clock.tick, fight.pose).toBeLessThan(limit);
    };
    if (role === 'Breaker') {
      wait(() => own(f).phase === 'rest' && own(f).attack === 'charge' && own(f).until === state.clock.tick + 1);
      e.pos = { x: ring.x, y: ring.y };
      rideRound(f, 2.6, 0);
      wait(() => own(f).phase === 'strike' && own(f).attack === 'smash');
      rideTo(f, { x: ring.x + 2.6, y: ring.y - 3.2 });
      wait(() => sprayOwn(fight).lines.length > 0);
      rideRound(f, 1.7, Math.PI);
      wait(() => sprayOwn(fight).wrench);
    } else if (role === 'Marksman') {
      wait(() => !!mirrorOwn(fight).sight);
      const s = mirrorOwn(fight).sight!;
      rideRound(f, 1.5, Math.atan2(e.pos.y - s.fy, e.pos.x - s.fx));
      wait(() => mirrorOwn(fight).broken > 0);
    } else if (role === 'Bombardier') {
      const lob = () => state.hazards.find(h => h.ownerId === e.id && h.phase === 'tell' && h.shape.kind === 'circle');
      wait(() => !!lob() && state.enemies.some(x => x.form === 'helper'));
      const spot = lob()!.shape;
      if (spot.kind !== 'circle') throw Error('missing lob');
      state.enemies.find(x => x.form === 'helper')!.pos = { x: spot.x, y: spot.y };
      wait(() => chainOwn(fight).husks.some(h => h.state === 'told'));
      const husk = chainOwn(fight).husks.find(h => h.state === 'told')!;
      until(f, () => state.clock.tick >= husk.liveAt - 1, 'husk about to burst');
      e.pos = { x: husk.x, y: husk.y };
      tick(f);
    } else if (role === 'Warlord') {
      wait(() => forkOwn(fight).riders.length > 0);
      state.enemies.find(x => x.id === forkOwn(fight).riders[0])!.gone = true;
    } else {
      wait(() => {
        rideRound(f, 2, Math.atan2(-e.vel.y, -e.vel.x));
        return plungeOwn(fight).loop >= 0;
      });
      rideTo(f, e.pos);
      wait(() => plungeOwn(fight).collapsed);
    }
    wait(() => fight.open);
    const scene = new SceneModel();
    const read = () => {
      state.run.gateTick = state.clock.tick;
      scene.tick(state, ctx.takeEvents());
      return scene.list(state, 0).find(x => x.kind === 'enemy' && x.id === e.id)!;
    };
    const row = read();
    expect(row.until).toBe(fight.openUntil);
    expect(row.until! - row.stateSince!).toBe(ctx.ticks(f.data.number(earned[role])));
    if (role === 'Breaker') expect(row.card).toBe('B2');
    const key = 'field-la4/' + row.look + '_open';
    const draw = (now: number, flags = row.flags, cut = key, w = 1) =>
      vulnerableLA4({ ...row, flags }, recorder(0, now).sink, cut, 0, 0, w, 1, 0);
    const now = state.clock.tick, end = fight.openUntil;
    const first = draw(now)!;
    expect(first, row.state).toBeDefined();
    expect(first.from).toBeLessThan(0);
    expect(first.to).toBeLessThan(first.from);
    expect(draw(now, row.flags, key.replace('la4/', 'la4-dread/'), -1)).toEqual({ ...first, dx: -first.dx });
    expect(draw(now, row.flags, key.slice(0, -5))).toBeUndefined();
    for (const flag of [FLAG.reduceMotion, FLAG.stunned, FLAG.untargetable, FLAG.leaving])
      expect(draw(now, row.flags | flag)).toBeUndefined();
    expect(vulnerableLA4({ ...row, deadAt: now }, recorder(0, now).sink, key, 0, 0, 1, 1, 0)).toBeUndefined();
    expect(draw(now + ctx.ticks(.4))).not.toEqual(draw(now + ctx.ticks(.6)));
    expect(draw(end - 1)!.dy).toBeLessThan(draw(end - ctx.ticks(.32))!.dy);
    expect(draw(end)).toBeUndefined();
    until(f, () => state.clock.tick === end, 'counter ends');
    expect(read().flags & FLAG.open).toBe(0);
  });
