import { readFileSync } from 'node:fs';
import { describe, expect, it, onTestFinished } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { monarchAttack } from '../../../src/world/bodies/monarch-attack';
import type { PictureSink } from '../../../src/scenes/level/table';
import { cutSink, keepOf } from '../../../src/world/marks/hole';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { enter, lordFixture, ticks, toPhase, untilStep } from '../../sim/boss/lords/helpers';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { notchMarks } from '../../../src/world/marks/notch';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { hazard, widths } from '../../../src/world/marks/paint';
import type { Card, Lay } from '../../../src/world/marks/shapes';
import { chainTell } from '../../../src/world/marks/tell-a6';
import { item, recorder } from './raster';

const n = paintNumbers(true);
const w = widths(n, .025, true, .0125);
const fan = { kind: 'wedge', x: 1, y: -3, r: 3.1, hole: 0, half: 50 * Math.PI / 180, dir: 3.7 } as const;
const disk = { kind: 'round', x: 4, y: 2, r: 1.4, hole: 0 } as const;

function draw(t: number, age: number, flags = 0, card: Card = fan, form = 'tell') {
  const { parts, sink } = recorder(0, 100 + age);
  const strikeBeat = card.kind === 'round' ? 1 : 2;
  const row = item('hazard', { card: 'A6', form, liveAt: 100, t, flags, strikeBeat,
    mark: strikeBeat === 2 ? 'sweep.head' : undefined });
  const painted = chainTell(row, card, sink, n, w);
  const front = parts.splice(0);
  const layer = (colour: number): Lay => (s, x, y, sx, sy, rot, p0, p1) =>
    sink.add(s, x, y, sx, sy, rot, colour, 1, p0, p1);
  if (form === 'tell') notchMarks(card, strikeBeat, layer(n.edge), layer(n.palette.bright), n.outsetL, w);
  return { painted, front, notches: parts.filter(p => p.shape === 'sector') };
}

describe('Hung Chain', () => {
  it('drops the packed cage to its live seat without taking over the landing front or rear crescent', () => {
    const f = lordFixture({ land: 6, rider: false }), scene = new SceneModel();
    enter(f);
    toPhase(f, 2);
    untilStep(f, 'tell', 'A6');
    scene.tick(f.state, []);
    const rows = scene.list(f.state, 0).filter(i => i.kind === 'hazard' && i.card === 'A6' && !i.edges && !i.line);
    const first = rows.find(i => i.strikeBeat === 1)!;
    const second = rows.find(i => i.strikeBeat === 2)!;
    const paint = (row: typeof first, mode = '') => {
      const { sink, parts } = recorder(.02, f.state.clock.tick);
      const cages: number[][] = [];
      const into: PictureSink = { ...sink,
        riderBox: () => mode === 'rider' ? { x0: row.x-.1, x1: row.x+.1, y0: row.y-.1, y1: row.y+.1 } : null,
        part(key, x, y, sx, sy, rot, _tint, _alpha, ax, ay, _add, x0, y0, x1, y1) {
          if (key === 'field-la6/enemy_la6_the_ashen_monarch_phase3_open')
            cages.push([x,y,sx,sy,rot,ax!,ay!,x0,y0,x1,y1]);
        },
      };
      hazard(row, mode === 'wall' ? cutSink(into, keepOf([[1,0,row.x]]), .001) : into);
      return { cages, parts };
    };
    const plain = paint(first), rear = paint(second);
    const pack = JSON.parse(readFileSync('public/assets/la6/pack.json', 'utf8')) as PackJson;
    hold(pack);
    onTestFinished(() => drop(pack));
    const start = paint(first);
    expect(start.parts).toEqual(plain.parts);
    expect(start.cages).toHaveLength(1);
    expect(start.cages[0]![1]).toBeLessThan(first.y);
    expect(paint(second)).toEqual(rear);
    expect(paint(first, 'rider').cages).toHaveLength(0);
    expect(paint(first, 'wall').cages).toHaveLength(0);
    const dropAt = first.liveAt!;
    const landed = paint({ ...first, t: 1 }).cages;
    expect(paint({ ...first, flags: first.flags | REDUCE_MOTION_BIT }).cages).toEqual(landed);
    // On the last wind-up frame the chain must still reach the packed eye,
    // not terminate above the cage at its earlier hanging height.
    ticks(f, dropAt - f.state.clock.tick - 1);
    scene.tick(f.state, []);
    const late = scene.list(f.state, 0);
    const actor = late.find(i => i.kind === 'enemy' && i.card === 'A6')!;
    const target = late.find(i => i.kind === 'hazard' && i.card === 'A6' && i.strikeBeat === 1 && !i.line && !i.edges)!;
    const cage = paint(target).cages[0]!;
    const chain = recorder(.02, f.state.clock.tick);
    monarchAttack(actor, chain.sink, 'field-la6/' + actor.look + '_phase2_tell', actor.x, actor.y, 3.2, 1.66, 0);
    const link = chain.parts.filter(p => p.colour === 0x140f10).at(-1)!;
    expect(Math.hypot(link.x - cage[0]!, link.y - cage[8]!)).toBeLessThan(link.sx + .05);
    ticks(f, dropAt - f.state.clock.tick);
    scene.tick(f.state, []);
    const disk = scene.list(f.state, 0).find(i => i.kind === 'hazard' && i.card === 'A6' &&
      i.form === 'live' && i.strikeBeat === 1 && !i.edges && !i.line)!;
    expect(paint(disk).cages).toEqual(landed);
  });

  it('leaves the landing ring to the disk painter and the live head to sweepStrike', () => {
    const first = draw(.5, -45, 0, disk);
    expect(first.painted).toBe(false);
    expect(first.front).toEqual([]);
    expect(first.notches.filter(p => p.colour === n.palette.bright)).toHaveLength(1);
    expect(draw(1, ticksOf(.85), 0, fan, 'live')).toEqual({ painted: false, front: [], notches: [] });
  });

  it('keeps a separate crescent increasing past disk drop and rebound, clear of both order notches', () => {
    const lock = draw(0, -ticksOf(1.5));
    expect(lock.notches.filter(p => p.colour === n.palette.bright)).toHaveLength(2);
    let previous = 0;
    for (const frame of [lock, draw(1, 0), draw(1, ticksOf(.4)), draw(1, ticksOf(.85) - 1)]) {
      expect(frame.painted).toBe(true);
      expect(frame.notches).toEqual(lock.notches);
      expect(frame.front.map(p => p.colour)).toEqual([n.edge, n.palette.bright]);
      const [dark, pale] = frame.front;
      expect(pale!.sx).toBeGreaterThan(previous);
      previous = pale!.sx;
      expect(dark!.rot).toBe(fan.dir);
      expect(dark!.p0).toBeLessThan(fan.half);
      expect(dark!.sx).toBeLessThan(Math.min(...frame.notches.map(p => p.sx * p.p1)));
    }
  });

  it('holds reduced-motion steps while waiting for the sweep and declines impossible fits', () => {
    expect(draw(1, 0, REDUCE_MOTION_BIT)).toEqual(draw(1, ticksOf(.4), REDUCE_MOTION_BIT));
    expect(draw(1, ticksOf(.85) - 1, REDUCE_MOTION_BIT).front[0]!.sx)
      .toBeGreaterThan(draw(1, 0, REDUCE_MOTION_BIT).front[0]!.sx);
    expect(draw(.5, 0, 0, { ...fan, half: .001 }).front).toEqual([]);
  });
});
