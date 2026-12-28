import { readFileSync } from 'node:fs';
import { expect, it, onTestFinished } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { fieldPainter } from '../../../src/world/bodies/field-motion';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { stepHz, ticksOf } from '../../../src/sim/contract/ticks';
import { eliteCards } from '../../../src/sim/enemies/elites/cards';
import { bodyId, enemies } from '../../../src/sim/enemies/index';
import { callBend } from '../../../src/world/bodies/call-field';
import { FLAG } from '../../../src/world/sheets/words';
import { makeBed, VIEW_OF_ONE } from '../../sim/enemies/driver';
import { item, recorder } from '../marks/raster';

it('lowers the Gloom Piper’s pipes across the release cut without renewing the Knight’s Rally', () => {
  const pack = JSON.parse(readFileSync('public/assets/la7/pack.json', 'utf8')) as PackJson;
  hold(pack);
  onTestFinished(() => drop(pack));
  const bed = makeBed(0, VIEW_OF_ONE, 'LA7.4'), scene = new SceneModel();
  const { x, y } = bed.state.rider.pos;
  const piper = bed.put(bodyId(bed.data, 'LA7', 'Gloom Piper'), 'regular', { x: x + 3, y });
  const knight = bed.put(bodyId(bed.data, 'LA7', 'Blackthorn Knight'), 'regular', { x: x + 3, y: y + 1 });
  const lower = new Map<string, number>();
  let expiry: number | undefined;
  for (let i = 0; i < bed.ctx.ticks(4); i++) {
    bed.step();
    scene.tick(bed.state, []);
    const rows = scene.list(bed.state, 1);
    const q = rows.find(v => v.kind === 'enemy' && v.id === piper.id)!;
    if (q.state === 'tell') expect(knight.rallyUntil).toBeUndefined();
    if (q.state === 'strike') expiry ??= knight.rallyUntil;
    if (q.state !== 'recover') continue;
    expect(expiry).toBeGreaterThan(bed.state.clock.tick);
    expect(knight.rallyUntil).toBe(expiry);
    const { sink } = recorder(0, bed.state.clock.tick);
    sink.picture = (key, _x, _y, _w, _h, rot, _tint, _a, _ax, _ay, _add, _cut, bend) => {
      if (!key.includes(piper.body) || !bend) return;
      lower.set(key, bend.dy * Math.cos(rot) - bend.dx * Math.sin(rot));
    };
    fieldPainter(q.look)!(q, sink);
    if (lower.size === 2) break;
  }
  const base = 'field-la7/' + piper.body;
  expect(lower.get(base + '_strike')).toBeGreaterThan(0);
  expect(lower.get(base)).toBeGreaterThan(0);
  enemies.kill(bed.state, bed.ctx, piper.id, null);
  expect(knight.rallyUntil).toBeUndefined();
});

it.each([
  ['LA3', 'Swamp Hag'], ['LA5', 'Runecarver'], ['LA6', 'Banner of Ruin'],
  ['LA7', 'Gloom Piper'], ['LA8', 'Standard of Dawn'],
])('%s %s moves on the real Rally and Marching Rally beats only', (land, name) => {
  for (const form of ['regular', 'elite'] as const) {
    const bed = makeBed();
    const { x, y } = bed.state.rider.pos;
    const e = bed.put(bodyId(bed.data, land, name), form, { x: x + 3, y });
    bed.put(bodyId(bed.data, 'LA8', 'Marble Acolyte'), 'regular', { x: x + 3, y: y + 1 });
    for (let i = 0; !e.act && i < bed.ctx.ticks(4); i++) bed.step();
    for (const state of ['tell', 'strike', 'recover'] as const) {
      const a = e.act!;
      expect(a.state).toBe(state);
      const key = 'field-' + land.toLowerCase() + (form === 'elite' ? '-tough/' : '/') + e.body + '_' + state;
      function draw(now: number, w = 1, flags = 0, rot = 0) {
        const picture = item('enemy', { form, flags, look: e.body, state, card: a.card, stateSince: a.since, until: a.until });
        return callBend(picture, recorder(0, now).sink, key, 0, 0, w, 1, rot);
      }
      if (state === 'recover') {
        expect(draw(a.since)).toBeUndefined();
        break;
      }
      const now = state === 'tell' ? a.until - 1 : a.since;
      const bend = draw(now)!;
      expect(bend.from).toBeLessThan(0);
      expect(bend.to).toBeLessThan(bend.from);
      expect(draw(a.since)).not.toEqual(draw(a.until - 1));
      expect(draw(now, -1)!.dx).toBeCloseTo(-bend.dx);
      expect(draw(now, 1, 0, Math.PI/2)!.dx).toBeCloseTo(-bend.dy);
      expect(draw(now, 1, FLAG.reduceMotion)).toBeUndefined();
      expect(draw(now, 1, FLAG.stunned)).toBeUndefined();
      expect(draw(a.until)).toBeUndefined();
      bed.step(a.until - bed.state.clock.tick);
    }
  }
});

it.each([
  ['enemy_la2_alpha_dire_wolf', 'Pack Snarl, Alpha Dire Wolf'],
  ['enemy_la4_sun_priestess', 'Solar Standard, Sun-Priestess'],
  ['enemy_la8_chime_caller', 'Harmonic Cadence, Chime Caller'],
])('%s reserves the veteran call for its rally card', (look, card) => {
  const act = eliteCards(ticksOf, stepHz(), true).find(c => c.heading === card)!.acts[0]!;
  for (const state of ['tell', 'strike'] as const) {
    const key = 'field-' + look.slice(6, 9) + '-veteran/' + look + '_' + state;
    const picture = item('enemy', { look, state, card, stateSince: 0, until: act[state] });
    const { sink } = recorder(0, 1);
    expect(callBend(picture, sink, key, 0, 0, 1, 1, 0)).toBeDefined();
    expect(callBend({ ...picture, card: 'Rally, War Banner' }, sink, key, 0, 0, 1, 1, 0)).toBeUndefined();
  }
});
