import { expect, it } from 'vitest';
import { levels } from '../../../src/data/index';
import { SceneModel } from '../../../src/scenes/level/model';
import { skylordOwn } from '../../../src/sim/boss/skylord';
import { bombardierOwn } from '../../../src/sim/boss/bombardier';
import { runnerOwn } from '../../../src/sim/boss/runner';
import { releaseBendLA7 } from '../../../src/world/bodies/release-la7';
import { FLAG } from '../../../src/world/sheets/words';
import { bossFixture, enter, rideTo, tick, until } from '../../sim/boss/helpers';
import { item, recorder } from '../marks/raster';

it('banks the Dread Moth and its wing sweep with the second Cross Swoop until the open perch', () => {
  const f = bossFixture({ level: 'LA7.9' });
  const e = enter(f, 1), boss = f.state.boss!, scene = new SceneModel();
  const role = skylordOwn(boss);
  until(f, () => boss.pose === 'strike' && e.act?.card === 'S3', 'rookery call');
  until(f, () => boss.pose === 'strike' && e.act?.card === 'S1', 'return swoop');
  rideTo(f, { x: boss.ring!.x, y: boss.ring!.y - 2 });
  const draw = () => {
    scene.tick(f.state, []);
    return scene.list(f.state, 0).find(i => i.kind === 'enemy' && i.id === e.id)!;
  };
  until(f, () => role.dive === 1 && boss.pose === 'strike', 'first pass');
  const first = draw().facing;
  until(f, () => role.dive === 2 && boss.pose === 'strike', 'second pass');
  const { x0, y0, x1, y1 } = role.lane;
  expect(Math.sign(x1 - x0)).toBe(-first);
  expect(draw().facing).toBe(-first);
  tick(f);
  const body = draw();
  const bend = releaseBendLA7(body, recorder(0, f.state.clock.tick).sink,
    'field-la7-dread/' + e.body + '_strike', 0, 0, body.facing, 1, 0)!;
  expect(Math.sign(bend.dx)).toBe(Math.sign(x1 - x0));
  expect(body.angle).toBeCloseTo(Math.atan2(y1 - y0, x1 - x0));
  until(f, () => boss.pose === 'perch', 'landing');
  expect(draw().flags & FLAG.open).toBeTruthy();
  expect(e.targetable).toBe(true);
});

function fight(role: string) {
  for (const level of levels.find(l => l.number === 7)!.levels) {
    const index = level.fights.findIndex(v => v.role === role && !v.strongerForm);
    if (index < 0) continue;
    const f = bossFixture({ level: `LA7.${level.level}` });
    const e = enter(f, index);
    const wait = (card: string, pose: string) => until(f, () => {
      if (e.act?.card === card && f.state.boss!.pose === pose) return true;
      if (role === 'Runner') {
        const head = runnerOwn(f.state.boss!).head, d = e.radius + f.data.number('rider_body_radius_L');
        rideTo(f, { x: e.pos.x - d * Math.cos(head), y: e.pos.y - d * Math.sin(head) });
      }
      return false;
    }, card + ' ' + pose);
    function draw(flags = 0) {
      const a = e.act!, state = f.state.boss!.pose;
      const body = item('enemy', { form: e.form, card: a.card, pose: e.pose, state, stateSince: a.since,
        until: a.until, flags, angle: Math.atan2(a.dir.y, a.dir.x) });
      const key = 'field-la7/' + e.body + (state === 'tell' ? '_tell' : state === 'strike' ? '_strike' : '');
      return releaseBendLA7(body, recorder(0, f.state.clock.tick).sink, key, 0, e.pose === 'air' ? -.42 : 0, 1, 1, 0);
    }
    return { f, e, wait, draw };
  }
  throw new Error(role);
}

it('throws each cap on its own ring lock, before the first blast', () => {
  const { f, wait, draw } = fight('Bombardier');
  wait('Bo1', 'tell');
  let thrown = 0, back = 0;
  until(f, () => {
    if (f.state.boss!.pose !== 'tell') return true;
    if (bombardierOwn(f.state.boss!).blasts.some(b => b.from === f.state.clock.tick)) {
      expect(draw()!.dx).toBeGreaterThan(0);
      if (thrown > 0) expect(back).toBeLessThan(0);
      thrown++;
    }
    back = draw()!.dx;
    return false;
  }, 'first blast');
  expect(thrown).toBe(3);
});

it('keeps the Skylord out during climb and brings its hooks down before the open perch', () => {
  const { f, e, wait, draw } = fight('Skylord');
  wait('S1', 'tell');
  expect(e.pose).toBe('out');
  expect(draw()).toBeUndefined();
  wait('S1', 'strike');
  expect(draw()!.dy).toBeLessThan(0);
  expect(draw(FLAG.reduceMotion)).toBeUndefined();
  const end = e.act!.until;
  until(f, () => f.state.clock.tick === end - 1, 'last live edge');
  expect(draw()!.dy).toBeGreaterThan(.35);
  tick(f);
  expect(e.pose).toBeUndefined();
  expect(draw()).toBeUndefined();
});

it('snaps the Hob along the pin lock, then turns into the live gore lane', () => {
  const { f, e, wait, draw } = fight('Runner');
  wait('R2', 'strike');
  const pin = draw()!, dir = e.act!.dir;
  expect(pin.dx * dir.x + pin.dy * dir.y).toBeGreaterThan(0);
  wait('R3', 'tell');
  const lane = f.state.hazards.find(h => h.id === runnerOwn(f.state.boss!).hazards[0])!;
  until(f, () => f.state.clock.tick === lane.liveAt - 1, 'wheel');
  const braced = draw()!, lock = e.act!.dir;
  tick(f);
  expect(e.act!.state).toBe('strike');
  const drive = draw()!;
  expect((drive.dx - braced.dx) * lock.x + (drive.dy - braced.dy) * lock.y).toBeGreaterThan(0);
  until(f, () => f.state.clock.tick === lane.endAt, 'dash ends');
  expect(draw()).toBeUndefined();
});
