import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { fieldPainter } from '../../../src/world/bodies/field-motion';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { made, put, standOutStart, step } from '../../sim/weapons/made_loop';
import { boltBendLA4 } from '../../../src/world/bodies/bolt-la4';
import { cardTicks } from '../../../src/world/bodies/plan';
import { FLAG } from '../../../src/world/sheets/words';
import { item, recorder } from '../marks/raster';

it('hands the painted standing bow to one live Single Bolt before the strike sheet arrives', () => {
  const look = 'enemy_la4_sun_cult_archer', key = 'field-la4/' + look;
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la4/pack.json', 'utf8'));
  const run = made('LA4.3', null), scene = new SceneModel();
  standOutStart(run);
  const s = run.sim.state, { x, y } = s.rider.pos;
  const archer = put(run, look, { x: x + 3.6, y: y + .35 });
  const advance = () => scene.tick(s, step(run));
  hold({ ...pack, frames: { [key]: pack.frames[key]! } });
  try {
    const paint = fieldPainter(look)!;
    function draw() {
      const list = scene.list(s, 1);
      const body = list.find(o => o.kind === 'enemy' && o.id === archer.id)!;
      const { sink, parts } = recorder(0, s.clock.tick);
      let frame = '', dx: number | undefined;
      sink.picture = (name, ...args) => {
        if (name.startsWith(key)) { frame = name; dx = args[11]?.dx; }
      };
      paint(body, sink);
      return { frame, dx, point: parts.find(p => p.colour === 0xcd2449),
        shots: list.filter(o => o.kind === 'shot' && o.by === look) };
    }
    for (let i = 0; i < 180 && !archer.act; i++) advance();
    const act = archer.act!;
    expect(act.state).toBe('tell');
    const first = draw(), angle = Math.atan2(act.dir.y, act.dir.x);
    const end = act.until;
    while (s.clock.tick < end - 1) advance();
    const ready = draw();
    expect(ready.frame).toBe(key);
    expect(ready.point!.rot).toBeCloseTo(angle);
    expect(ready.point!.x).toBeGreaterThan(first.point!.x);
    expect(ready.shots).toHaveLength(0);
    advance();
    const fired = draw();
    expect(fired.shots).toHaveLength(1);
    expect(fired.point).toBeUndefined();
    expect(fired.frame).toBe(key);
    expect(fired.dx).toBeDefined();
    hold(pack);
    expect(draw().frame).toBe(key + '_strike');
  } finally { drop(pack); }
});

it('snaps the Sun-Cult bow once, then lowers it even on the retained strike cut', () => {
  const look = 'enemy_la4_sun_cult_archer', bolt = cardTicks('Single Bolt, Skirmisher');
  function pose(state: 'strike' | 'recover', t: number, w = 1, form = 'regular', flags = 0, held = 0) {
    const span = state === 'strike' ? bolt.strike : bolt.recovery;
    const row = item('enemy', { look, form, flags, card: bolt.card, state, stateSince: 20, until: 20 + span + held });
    const { sink } = recorder(0, 20 + span * t + held);
    const key = (w < 0 ? 'field-la4-tough/' : 'field-la4/') + look;
    return boltBendLA4(row, sink, state === 'strike' || t * span < 6 ? key + '_strike' : key, 0, 0, w, 1, 0);
  }
  const snap = pose('strike', 1/3)!;
  expect(snap.dx).toBeGreaterThan(0);
  expect(pose('strike', 2/3)!.dx).toBeLessThan(0);
  expect(pose('strike', 1/3, -1, 'event')!.dx).toBeCloseTo(-snap.dx);
  expect(pose('strike', 1/3, 1, 'helper', 0, 5)!.dx).toBeCloseTo(snap.dx);
  expect(pose('recover', .1)!.dy).toBeGreaterThan(0);
  expect(pose('recover', .1)!.dx).toBeLessThan(0);
  expect(pose('recover', .34)!.dy).toBeGreaterThan(pose('recover', .95)!.dy);
  expect(pose('recover', 1)).toBeUndefined();
  expect(pose('strike', 0, 1, 'elite')).toBeUndefined();
  for (const flag of [FLAG.reduceMotion, FLAG.stunned]) expect(pose('strike', .5, 1, 'regular', flag)).toBeUndefined();
});
