import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { queenAttack } from '../../../src/world/bodies/queen-attack';
import { lordHitLA7 } from '../../../src/world/bodies/lord-hit-la7';
import { FLAG } from '../../../src/world/sheets/words';
import { enter, hazards, lordBody, lordFixture, own, tick, toPhase, untilStep } from '../../sim/boss/lords/helpers';
import { inRange, toTell } from '../../sim/boss/lords/lord-suite';
import { item, recorder } from '../marks/raster';

it('swings the packed Last Court pleats only on the real Queen at each launch', ({ onTestFinished }) => {
  const pack = JSON.parse(readFileSync('public/assets/la7/pack.json', 'utf8')) as PackJson;
  hold(pack);
  onTestFinished(() => drop(pack));
  const f = lordFixture({ land: 7 });
  const boss = enter(f);
  toPhase(f, 3);
  toTell(f, 'G8', () => inRange(f));
  const cut = 'field-la7/enemy_la7_the_gloaming_queen_phase3_';
  const draw = (face: number, pale?: number) => {
    const act = boss.act!;
    const { sink, parts } = recorder(0, f.state.clock.tick);
    const tips: number[] = [];
    const out: typeof sink & Pick<PictureSink, 'part'> = { ...sink,
      part(key, x, y, sx, sy, turn, _tint, _alpha, ax, ay, _add, x0, y0, x1, y1) {
        expect(key).toBe(cut + 'tell');
        expect([x0,x1].map(u => Math.round(206 * (ax! + (u-x)/sx))).sort((a,b) => a-b)).toEqual([6,66]);
        expect([y0,y1].map(v => Math.round(320 * (ay! + (v-y)/sy)))).toEqual([114,151]);
        tips.push(Math.round(-56 * sx / 206 * Math.cos(turn)));
      },
    };
    queenAttack(item('enemy', { picture: 3, state: act.state, card: act.card, pale,
      stateSince: act.since, until: act.until }), out, cut + act.state, 0, 0, face*206, 320, 0);
    expect(parts.some(p => p.colour === 0x22505a)).toBe(false);
    return tips;
  };
  expect(draw(1)).toHaveLength(2);
  const seen = new Set();
  untilStep(f, 'strike', 'G8');
  while (own(f).step === 'strike') {
    const beat = hazards(f).find(h => h.phase === 'live' && h.card === 'G8')?.own['part'] ?? 'gap';
    if (!seen.has(beat)) {
      seen.add(beat);
      const tips = [beat === 'first' ? -52 : -16, beat === 'second' ? 52 : 16];
      expect(draw(1)).toEqual(tips);
      expect(draw(-1)).toEqual(tips.map(x => -x));
      expect(draw(1, .5)).toEqual([]);
    }
    tick(f);
  }
  expect([...seen]).toEqual(['first', 'gap', 'second']);
});

it('pins the Queen’s wand, wrists and mirror to their own hit rows after mirror and lean', () => {
  const look = 'enemy_la7_the_gloaming_queen';
  const w = -206, h = 320, rot = 0.21;
  function draw(picture: number) {
    const key = 'field-la7/' + look + (picture === 1 ? '' : '_phase' + picture) + '_tell';
    const body = item('enemy', { look, form: 'boss', picture, state: 'tell',
      card: picture === 3 ? 'G8' : 'G1', stateSince: 0, until: 100 });
    const bend = lordHitLA7(body, key, w, h, rot, 1 / 3)!;
    const { sink, parts } = recorder(0, 95);
    queenAttack(body, sink, key, 0, 0, w, h, rot, bend);
    function check(p: typeof parts[number], u: number, v: number, share: number, inset = 0) {
      const x = 103 - u, y = v - 320;
      expect(p.x - inset * Math.cos(p.rot)).toBeCloseTo(x * Math.cos(rot) - y * Math.sin(rot) + bend.dx * share, 8);
      expect(p.y - inset * Math.sin(p.rot)).toBeCloseTo(x * Math.sin(rot) + y * Math.cos(rot) + bend.dy * share, 8);
    }
    return { parts, check, bud: parts.find(p => p.colour === 0xffdda1)! };
  }
  const low = draw(1), high = draw(2), court = draw(3);
  low.check(low.bud, 8, 253, 0);
  high.check(high.bud, 61, 49, 1);
  court.check(court.parts.find(p => p.shape === 'diamond' && p.colour === 0xe6d9c1 && p.sx === 39)!, 194, 57, 1);
  const threads = court.parts.filter(p => p.shape === 'box' && p.colour === 0xe6d9c1);
  // Each silver thread extends half a pixel past its wrist at either end.
  court.check(threads[0]!, 80, 99, 40 / 79, (threads[0]!.sx - 1) / 2);
  court.check(threads[1]!, 186, 90, 49 / 79, (threads[1]!.sx - 1) / 2);
});

it('keeps Thorn Courtesy separate from the two true Last Court gestures and closes both in the gap', () => {
  const f = lordFixture({ land: 7 });
  enter(f);
  const draw = (flags = 0, pale?: number, face = 1) => {
    const act = lordBody(f).act!;
    const phase = own(f).phase;
    const cut = 'field-la7/enemy_la7_the_gloaming_queen' + (phase > 1 ? '_phase' + phase : '');
    const { sink, parts } = recorder(0, f.state.clock.tick);
    queenAttack(item('enemy', { form: 'boss', picture: phase, state: act.state, card: act.card,
      stateSince: act.since, until: act.until, flags, pale }), sink, cut + '_' + act.state, 0, 0, face * 2.06, 3.2, 0);
    return parts;
  };
  untilStep(f, 'tell', 'G1');
  expect(draw().some(p => p.colour === 0xffdda1)).toBe(true);
  expect(draw().some(p => p.colour === 0x22505a)).toBe(false);
  toPhase(f, 3);
  toTell(f, 'G8', () => inRange(f));
  const poses = new Set<string>();
  const quiet = draw(FLAG.reduceMotion);
  while (own(f).step === 'tell') {
    poses.add(JSON.stringify(draw()));
    expect(draw(FLAG.reduceMotion)).toEqual(quiet);
    expect(draw(0, 0.5)).toHaveLength(0);
    tick(f);
  }
  expect(poses.size).toBe(6);
  const order = new Set<string>();
  while (own(f).step === 'strike') {
    const live = hazards(f).find(h => h.phase === 'live' && h.attack === 'Last Court');
    const beat = String(live?.own['part'] ?? 'gap');
    order.add(beat);
    for (const flags of [0, FLAG.reduceMotion]) {
      const marks = draw(flags);
      expect(marks.some(p => p.colour === 0x22505a)).toBe(true);
      expect(marks.some(p => p.colour === 0xffdda1)).toBe(beat === 'first');
      // Glass is on the opposite wrist, outside both folded sleeves.
      expect(marks.some(p => p.shape === 'diamond' && p.x > 0.89 && p.y < -2)).toBe(beat === 'second');
      expect(draw(flags, 0.5)).toHaveLength(0);
    }
    const left = draw(0, undefined, -1);
    expect(left.map(p => p.x)).toEqual(draw().map(p => -p.x));
    tick(f);
  }
  expect([...order]).toEqual(['first', 'gap', 'second']);
  expect(draw()).toHaveLength(0);
}, 30000);
