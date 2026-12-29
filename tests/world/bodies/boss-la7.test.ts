import { readFileSync } from 'node:fs';
import { expect, it, onTestFinished } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildData, buildModules, createSim, firstRideStart, STEER_GRID } from '../../../src/sim/index';
import { fieldPainter } from '../../../src/world/bodies/field-motion';
import { PAINTED, shotPainter, WISPBOLT } from '../../../src/world/effects/shots';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { levels } from '../../../src/data/index';
import { marksmanOwn } from '../../../src/sim/boss/marksman';
import { bossBendLA7 } from '../../../src/world/bodies/boss-la7';
import { FLAG } from '../../../src/world/sheets/words';
import { bossFixture, enter, tick, until } from '../../sim/boss/helpers';
import { item, recorder } from '../marks/raster';

function glade(role: string, strong = false) {
  for (const level of levels.find(l => l.number === 7)!.levels) {
    const index = level.fights.findIndex(v => v.role === role && !!v.strongerForm === strong);
    if (index < 0) continue;
    const f = bossFixture({ level: `LA7.${level.level}` });
    const e = enter(f, index);
    const wait = (card: string, pose: string) => until(f,
      () => e.act?.card === card && f.state.boss!.pose === pose, card + ' ' + pose);
    function draw(flags = 0) {
      const a = e.act!, state = f.state.boss!.pose, now = f.state.clock.tick;
      const body = item('enemy', { form: e.form, card: a.card, state, stateSince: a.since,
        until: a.until, flags, angle: Math.atan2(a.dir.y, a.dir.x) });
      const key = (strong ? 'field-la7-dread/' : 'field-la7/') + e.body +
        (state === 'tell' ? '_tell' : state === 'strike' || now - a.since < 6 ? '_strike' : '');
      return bossBendLA7(body, recorder(0, now).sink, key, 0, 0, 1, 1, 0);
    }
    return { f, e, wait, draw };
  }
  throw new Error(role);
}

it('coils the Boggart over the knuckles, then bounds only during the charge', () => {
  const { f, e, wait, draw } = glade('Breaker');
  wait('B1', 'tell');
  until(f, () => f.state.clock.tick === e.act!.until - 1, 'held coil');
  expect(draw()!.dy).toBeGreaterThan(0);
  expect(draw(FLAG.reduceMotion)).toBeUndefined();
  tick(f);
  const impact = draw()!;
  const run = e.act!;
  until(f, () => f.state.clock.tick >= run.since + (run.until - run.since) / 4, 'bound');
  expect(draw()!.dy).toBeLessThan(impact.dy);
  expect(draw(FLAG.open)).toBeUndefined();
});

it('restarts the Dread Boggart coil on the next Twin Charge lane', () => {
  const { f, e, wait, draw } = glade('Breaker', true);
  wait('B4', 'strike');
  const first = e.act!.since;
  expect(draw()!.dy).toBeGreaterThan(0);
  until(f, () => f.state.boss!.pose !== 'strike', 'lane ends');
  expect(e.act!.card).toBe('B4');
  expect(e.act!.since).toBeGreaterThan(first);
  expect(draw()!.dy).toBeCloseTo(0);
  tick(f);
  expect(draw()!.dy).not.toBe(0);
});

it('turns the Courtier with each lock and its own release as the rider crosses right', () => {
  const common = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')) as PackJson;
  const paint = shotPainter(key => common.frames[key]);
  const pack = JSON.parse(readFileSync('public/assets/la7/pack.json', 'utf8')) as PackJson;
  hold(pack);
  onTestFinished(() => drop(pack));
  const data = buildData(), scene = new SceneModel();
  const sim = createSim({ ...firstRideStart(data), level: 'LA7.3', firstRun: false }, 1, 'computer', buildModules());
  const s = sim.state;
  s.fightsDone = [0, 1];
  s.clock.wave = sim.ctx.ticks(data.level('LA7.3').fights[2]!.atS) - 1;
  const locks: number[] = [], fired: number[] = [];
  let readySide = 0;
  const rearmed = new Set<number>();
  const drawn = new Set<number>();
  for (let k = 0; k < 540 && fired.length < 3; k++) {
    s.rider.hp = s.rider.maxHp;
    const step = sim.step(k >= 356 ? [{ type: 'steer', x: STEER_GRID, y: 0 }] : []);
    scene.tick(s, step.events);
    const e = s.enemies.find(v => v.id === s.boss?.enemyId);
    if (!e || e.act?.card !== 'M2') continue;
    const { shots, burst } = marksmanOwn(s.boss!);
    const next = shots.find(v => v.attack === 'burst');
    if (next && s.clock.tick + 1 === (next.bent?.from ?? next.liveAt)) {
      const body = scene.list(s, 1).find(v => v.kind === 'enemy' && v.id === e.id)!;
      const { sink, parts } = recorder(0, s.clock.tick);
      sink.picture = () => {};
      fieldPainter(body.look)!(body, sink);
      const flame = parts.find(p => p.colour === 0xffb339)!;
      expect(flame.x).toBeCloseTo(next.x0);
      expect(flame.y).toBeCloseTo(next.y0);
      drawn.add(next.nth);
    }
    if (e.act.state === 'tell' && next && s.clock.tick + 1 === next.liveAt) {
      const body = scene.list(s, 1).find(v => v.kind === 'enemy' && v.id === e.id)!;
      readySide = body.facing;
      expect(body.angle).toBeCloseTo(Math.atan2(next.y1 - next.y0, next.x1 - next.x0));
    }
    if (e.act.state === 'strike' && next && s.clock.tick < (next.bent?.from ?? next.liveAt)) {
      const body = scene.list(s, 1).find(v => v.kind === 'enemy' && v.id === e.id)!;
      const { sink, parts } = recorder(0, s.clock.tick);
      sink.picture = frame => {
        if (frame === 'field-la7/' + e.body + '_strike') rearmed.add(next.nth);
      };
      fieldPainter(body.look)!(body, sink);
      const shafts = parts.filter(p => p.shape === 'box' && p.colour === 0xffe3ab);
      expect(shafts).toHaveLength(1);
      expect(shafts[0]!.rot).toBeCloseTo(Math.atan2(next.y1 - next.y0, next.x1 - next.x0));
    }
    const lock = burst.shown > locks.length;
    const shot = shots.find(v => v.attack === 'burst' && (lock ? v.nth === locks.length :
      (v.bent?.from ?? v.liveAt) === s.clock.tick));
    if (!shot) continue;
    const side = Math.sign((shot.bent?.mx ?? shot.x0) - e.pos.x);
    const body = scene.list(s, 1).find(v => v.kind === 'enemy' && v.id === e.id)!;
    const { sink, parts } = recorder(0, s.clock.tick);
    sink.picture = (frame, _x, _y, width, _h, rot, _tint, _a, _ax, _ay, _add, _cut, bend) => {
      if (frame !== 'field-la7/' + e.body + (lock ? '_tell' : '_strike')) return;
      expect(Math.sign(width)).toBe(side);
      (lock ? locks : fired).push(side);
      if (shot.bent) {
        const tip = bend!.pins!.points.find(p => p.u === (lock ? 184 : 180) / 193 &&
          p.v === (lock ? 70 : 58) / 320)!;
        expect(Math.sign(tip.du * width)).toBe(shot.nth === 1 ? 1 : -1);
      }
      if (!lock && !shot.bent) {
        expect(bend!.dy * Math.cos(rot) - bend!.dx * Math.sin(rot)).toBeCloseTo(0);
        expect(bend!.dx).toBeGreaterThan(0);
      }
    };
    fieldPainter(body.look)!(body, sink);
    const nocked = parts.filter(p => p.shape === 'box' && p.colour === 0xffe3ab);
    expect(nocked).toHaveLength(lock ? 1 : 0);
    if (lock) {
      const shaft = nocked[0]!;
      expect(shaft.rot).toBeCloseTo(Math.atan2(shot.y1 - shot.y0, shot.x1 - shot.x0));
      expect(parts.filter(p => p.shape === 'diamond' && p.colour === 0xffb339)).toHaveLength(1);
    } else {
      const arrow = scene.list(s, 1).find(v => v.kind === 'shot' && v.id === shot.id)!;
      const flight = recorder(0, s.clock.tick);
      shotPainter()(arrow, flight.sink);
      const tip = flight.parts.find(p => p.shape === 'diamond' && p.colour === 0xffb339)!;
      expect(tip.rot).toBeCloseTo(body.angle);
      const pictures: string[] = [];
      flight.sink.picture = (key, x, y, width, _height, angle) => {
        pictures.push(key);
        if (key !== WISPBOLT) return;
        expect(angle).toBeCloseTo(tip.rot);
        // The flame points down this chord and stops at the existing tip.
        expect(x + width / 2 * Math.cos(angle)).toBeCloseTo(tip.x + tip.sx / 2 * Math.cos(angle));
        expect(y + width / 2 * Math.sin(angle)).toBeCloseTo(tip.y + tip.sx / 2 * Math.sin(angle));
      };
      paint(arrow, flight.sink);
      expect(pictures).toEqual([PAINTED, WISPBOLT]);
    }
  }
  expect(locks).toEqual([-1, -1, 1]);
  expect(readySide).toBe(fired[0]);
  expect(fired).toEqual(locks);
  expect([...drawn]).toEqual([0, 1, 2]);
  expect([...rearmed]).toEqual([1, 2]);
});

it('flicks the Courtier bow on each actual Lure release, reversing the middle tilt', () => {
  const { f, wait, draw } = glade('Marksman');
  wait('M2', 'strike');
  const tilts = new Map<number, number>();
  until(f, () => {
    if (f.state.boss!.pose !== 'strike') return true;
    for (const shot of marksmanOwn(f.state.boss!).shots) {
      if (shot.attack !== 'burst' || shot.bent?.from !== f.state.clock.tick || tilts.has(shot.nth)) continue;
      const bend = draw()!;
      expect(bend.dx).toBeGreaterThan(0);
      // Moving the entire shoulder row alone doesn't turn the birch bow.
      const tip = bend.pins!.points.find(p => p.u === 180 / 193 && p.v === 58 / 320)!;
      const hand = bend.pins!.points.find(p => p.u === 141 / 193 && p.v === 171 / 320)!;
      expect(Math.hypot(hand.du, hand.dv)).toBe(0);
      expect(Math.abs(tip.du)).toBeGreaterThan(.07);
      expect(Math.sign(bend.dy)).toBe(-Math.sign(tip.du));
      tilts.set(shot.nth, -Math.sign(tip.du));
    }
    return false;
  }, 'Lure Bolts end');
  expect([...tilts.values()]).toEqual([1, -1, 1]);
  expect(draw()).toBeUndefined();
});

it('holds the stilt rows fixed through the Herald call and releases directly into recovery', () => {
  const { f, e, wait, draw } = glade('Warlord');
  wait('W1', 'tell');
  const end = e.act!.until;
  until(f, () => f.state.clock.tick === end - 1, 'raised horn');
  const raised = draw()!;
  tick(f);
  expect(f.state.boss!.pose).toBe('recovery');
  expect(draw()!.dx).toBeGreaterThan(raised.dx);
  expect(draw()!.from).toBeLessThan(-.35);
});
