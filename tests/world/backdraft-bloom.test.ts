import { expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { boss } from '../../src/sim/boss/index';
import { bossBodyCues } from '../../src/scenes/level/boss-cues';
import { blankItem, FLAG } from '../../src/scenes/level/kinds';
import { fieldPainter } from '../../src/world/bodies/field-motion';
import { hold, drop, type PackJson } from '../../src/world/sheets/pack';
import type { Hazard } from '../../src/sim/contract/index';
import { bombardier, bombardierOwn } from '../../src/sim/boss/bombardier';
import { BACKDRAFT_BLOOM, backdraftBloom, bloomOwn } from '../../src/sim/boss/bombardier-la2';
import { bloomCue, paintBackdraftBloom } from '../../src/world/backdraft-bloom';
import { blackwoodBomb } from '../../src/world/blackwood-bomb';
import { rollOf } from '../../src/scenes/level/kegs';
import { item, recorder } from './marks/raster';
import { REDUCE_MOTION_BIT } from '../../src/world/marks/numbers';
import { cutSink, lessOf } from '../../src/world/marks/hole';
import { at, hazardById, rideTo, roleFixture, until } from '../sim/boss/role-helpers';

it('carries the last cloud to the end blast, popping the sack only for the earned opening', () => {
  const sign = backdraftBloom();
  const f = roleFixture(frame => bombardier(frame, [sign]), 'Bombardier', false, sign.land);
  Object.assign(f.kit, { keepFromL: null, keepToL: null, fleeL: null, stunS: null });
  const own = () => bombardierOwn(f.fight);
  const mid = f.fight.ring!, pos = f.body.pos;
  const aim = Math.atan2(mid.y - pos.y, mid.x - pos.x);
  const { lob, roll } = f.kit;
  function draw(h: Hazard, now = f.state.clock.tick, flags = 0) {
    if (h.shape.kind !== 'circle') throw Error('Expected round lob or cloud');
    const { x, y, r } = h.shape;
    const marks: [string, number, number][] = [];
    paintBackdraftBloom({ x, y, size: r, form: h.phase, flags, liveAt: h.liveAt, endAt: h.endAt,
      backdraftBloom: bloomCue(f.fight, h) }, {
      now, picture() {}, add(shape, px, py) { marks.push([shape, px, py]); },
    });
    return marks;
  }
  rideTo(f, mid);
  until(f, () => own().attack === 'lob' && own().lob.thrown === lob.count - 1, 'ordinary throw');
  expect(draw(hazardById(f, own().blasts.find(b => b.attack === 'lob')!.id))).toEqual([]);
  const target = at(pos, aim, f.body.hurtRadius + lob.radiusL + roll.wideL / 2);
  rideTo(f, target);
  until(f, () => own().lob.thrown === lob.count, 'last lock');
  const last = hazardById(f, own().blasts.find(b => b.attack === 'lob' && b.nth === lob.count - 1)!.id);
  expect(last.phase).toBe('tell');
  const stripes = draw(last);
  expect(stripes.length).toBeGreaterThan(0);
  expect(stripes.every(([shape]) => shape === 'box')).toBe(true);
  until(f, () => {
    if (own().attack === 'roll' && own().phase === 'tell') return true;
    rideTo(f, at(target, aim, lob.radiusL + roll.radiusL));
    return false;
  }, 'roll lock');
  const cloud = f.state.hazards.find(h => h.attack === BACKDRAFT_BLOOM)!;
  expect(draw(cloud).slice(0, stripes.length)).toEqual(stripes);
  expect(draw(cloud).some(([shape]) => shape === 'disc')).toBe(true);
  expect(draw(cloud)).not.toEqual(draw(cloud, f.state.clock.tick + 1));
  expect(draw(cloud, cloud.liveAt, REDUCE_MOTION_BIT)).toEqual(draw(cloud, cloud.liveAt + 1, REDUCE_MOTION_BIT));
  if (cloud.shape.kind !== 'circle') throw Error('Expected round Backdraft Bloom');
  const { x, y, r } = cloud.shape;
  const common = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')) as PackJson;
  const curls = { ...common, frames: Object.fromEntries(Object.entries(common.frames).filter(([key]) => key.startsWith('fx-steel/puff-'))) };
  function painted(now: number, flags = 0, wall = false) {
    const { sink, parts } = recorder(.01, now);
    const motes: number[][] = [];
    sink.picture = (key, px, py, w, h, rot) => {
      expect(curls.frames[key]).toBeDefined();
      expect(Math.hypot(px-x, py-y) + Math.hypot(w, h)/2).toBeLessThan(.65*r);
      if (wall) expect(px - Math.hypot(w, h)/2).toBeGreaterThanOrEqual(x);
      motes.push([px, py, rot]);
    };
    paintBackdraftBloom({ x, y, size: r, flags, form: cloud.phase, liveAt: cloud.liveAt, endAt: cloud.endAt,
      backdraftBloom: bloomCue(f.fight, cloud) }, wall ? cutSink(sink, lessOf([[1, 0, x]]), .001) : sink);
    if (!wall) expect(parts.map(p => [p.shape, p.x, p.y])).toEqual(stripes);
    return motes;
  }
  hold(curls);
  try {
    const first = painted(cloud.liveAt);
    expect(first).toHaveLength(12);
    expect(painted(cloud.liveAt + 1)).not.toEqual(first);
    expect(painted(cloud.liveAt + 1, REDUCE_MOTION_BIT)).toEqual(first);
    const clear = painted(cloud.liveAt, 0, true);
    expect(clear.length).toBeGreaterThan(0);
    expect(clear.length).toBeLessThan(first.length);
  } finally { drop(curls); }
  const aside = () => rideTo(f, at(target, aim + Math.PI / 2, lob.radiusL + roll.radiusL + roll.wideL));
  until(f, () => { aside(); return cloud.phase === 'spent'; }, 'pickup');
  expect(f.state.clock.tick).toBeLessThan(cloud.endAt);
  expect(bloomOwn(f.fight).earned).toBe(true);
  expect(draw(cloud)).toEqual([]);
  const lane = hazardById(f, own().roll.id);
  const ball = rollOf(lane)!;
  const { sink, parts } = recorder();
  blackwoodBomb(f.state, item('burst', { look: 'keg_roll', id: lane.id,
    x: own().roll.fx, y: own().roll.fy, angle: ball.heading, size: ball.half, flown: ball.flown }), sink);
  // The grey spores move with the bulb now, not on the cleared ground.
  const skin = parts.find(p => p.colour === 0xcf5417)!;
  const spores = parts.filter(p => p.colour === 0xbcbcc4);
  expect(spores.length).toBeGreaterThan(0);
  for (const p of spores) expect(Math.hypot(p.x - skin.x, p.y - skin.y) + p.sx).toBeLessThan(ball.half);
  until(f, () => { aside(); return f.fight.open; }, 'opening after the regular blast');
  expect(rollOf(lane)).toBeNull();
  f.fight.own.kind = 'role';
  const hit = () => boss.damage(f.state, f.ctx, f.body,
    { enemyId: f.body.id, amount: 10, weapon: 'test-weapon', crit: false }).dealt;
  const pack = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8')) as PackJson;
  function sack() {
    const row = Object.assign(blankItem(), { kind: 'enemy' as const, look: 'enemy_la2_rotcap_sporemother',
      form: 'boss', size: f.body.radius, state: own().phase, stateSince: own().from, until: own().until,
      flags: f.fight.open ? FLAG.open : 0 });
    bossBodyCues(row, f.state, f.fight, f.body, 0);
    const view = recorder(0, f.state.clock.tick);
    fieldPainter(row.look)!(row, { ...view.sink, picture() {} });
    return view.parts.filter(p => p.colour === spores[0]!.colour);
  }
  hold(pack);
  try {
    const end = f.state.clock.tick + f.ctx.ticks(1.8);
    expect(hit()).toBeCloseTo(10 * (1 + f.ctx.data.number('open_bonus_boss')));
    const burst = sack();
    expect(burst.length).toBeGreaterThan(0);
    until(f, () => f.state.clock.tick === end - 1, 'last vulnerable tick');
    expect(sack().length).toBeLessThan(burst.length);
    expect(hit()).toBeCloseTo(10 * (1 + f.ctx.data.number('open_bonus_boss')));
    until(f, () => f.state.clock.tick === end, 'closed sack');
    expect(hit()).toBe(10);
    expect(sack()).toEqual([]);
    until(f, () => own().phase === 'opening', 'regular loop opening');
    expect(f.fight.open).toBe(true);
    expect(sack()).toEqual([]);
  } finally { drop(pack); }
}, 60_000);
