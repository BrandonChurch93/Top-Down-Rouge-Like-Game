import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { layItem } from '../../../src/scenes/level/table';
import { hold, drop, type PackJson } from '../../../src/world/sheets/pack';
import pack from '../../../public/assets/la2/pack.json';
import { recorder } from '../../world/marks/raster';
import { levels } from '../../../src/data';
import { marksmanOwn } from '../../../src/sim/boss/marksman';
import { thornOwn } from '../../../src/sim/boss/marksman-la2';
import { bossBody, bossFixture, enter, rideTo, tick } from '../../sim/boss/helpers';
import { at } from '../../sim/boss/role-helpers';

it.for([1, 6] as const)('yanks every upper limb on the cut without canceling the remaining shots in LA2.%i', (level, { onTestFinished }) => {
  const land = pack as unknown as PackJson;
  hold(land);
  onTestFinished(() => drop(land));
  const f = bossFixture({ level: `LA2.${level}` });
  const { state } = f;
  enter(f, levels[1]!.levels[level-1]!.fights.findIndex(row => row.cardName === 'Briar Huntmistress'));
  const fight = state.boss!, ring = fight.ring!, model = new SceneModel();
  const body = bossBody(f);
  body.pos = at(ring, 2/3, ring.r/2);
  body.prev = { ...body.pos };
  rideTo(f, at(ring, 5/2, ring.r/3));
  let cut = false;
  for (let step = 0; step < f.ctx.ticks(30); step++) {
    tick(f);
    const role = marksmanOwn(fight), vine = thornOwn(fight);
    if (vine.tether && role.attack !== 'burst') {
      const [a, b] = vine.stakes;
      const mid = { x: (a!.x + b!.x)/2, y: (a!.y + b!.y)/2 };
      rideTo(f, at(mid, Math.atan2(mid.y - body.pos.y, mid.x - body.pos.x), 1));
    }
    if (cut && fight.open) {
      expect(role.burst.shown).toBe(3);
      return;
    }
    if (role.attack !== 'burst' || role.phase !== 'strike') continue;
    model.tick(state, []);
    const bow = model.list(state, 0).find(o => o.kind === 'enemy' && o.id === fight.enemyId)!;
    const { sink } = recorder(0, state.clock.tick);
    let dropAtTip = 0, innerDrop = 0;
    sink.picture = (key, _x, _y, _w, _h, _rot, _tint, _alpha, _ax, _ay, _add, _cut, bend) => {
      if (key.endsWith('briar_huntmistress_strike')) {
        dropAtTip = bend?.pins?.points.find(p => p.u === 119/199 && p.v === 0)?.dv ?? 0;
        innerDrop = bend?.pins?.points.find(p => p.u === 89/199 && p.v === 0)?.dv ?? 0;
      }
    };
    layItem(bow, sink);
    if (vine.earned) {
      expect(fight.open).toBe(false);
      expect(dropAtTip).toBeGreaterThan(0);
      if (level === 6) expect(innerDrop).toBe(dropAtTip);
      cut = true;
    } else expect(dropAtTip).toBe(0);
  }
  throw new Error('No opening after the tether cut');
});

it('sights down each locked Drawn Thorn Burst line on release', ({ onTestFinished }) => {
  const land = pack as unknown as PackJson;
  hold(land);
  onTestFinished(() => drop(land));
  const f = bossFixture({ level: 'LA2.1' });
  const { state } = f;
  const fights = levels[1]!.levels[0]!.fights;
  enter(f, fights.findIndex(row => row.cardName === 'Briar Huntmistress'));
  const ring = state.boss!.ring!;
  const model = new SceneModel();
  const cap = f.ctx.ticks(30);
  const warnings = new Map<number, number>();
  const released: number[] = [];
  for (let step = 0; step < cap && !state.run.end; step++) {
    // Circle the ring so the last lock differs from both earlier lines.
    rideTo(f, { x: ring.x + 3 * Math.cos(step * .025), y: ring.y + 3 * Math.sin(step * .025) });
    tick(f);
    const fight = state.boss;
    if (!fight?.own.marksman) continue;
    model.tick(state, []);
    const role = marksmanOwn(fight);
    if (role.attack !== 'burst') continue;
    const now = state.clock.tick;
    for (const shot of role.shots) {
      if (warnings.has(shot.id)) continue;
      const line = state.hazards.find(h => h.id === shot.id)?.mark?.shape;
      if (line?.kind !== 'capsule') throw new Error('missing Drawn Thorn warning');
      warnings.set(shot.id, Math.atan2(line.y1 - line.y0, line.x1 - line.x0));
    }
    const draw = role.phase === 'tell' && role.shots.length === 1;
    const shot = draw ? role.shots[0] : role.shots.find(s => s.liveAt === now);
    if (!shot) continue;
    expect(state.hazards.find(h => h.id === shot.id)?.phase).toBe(draw ? 'tell' : 'live');
    const bow = model.list(state, 0).find(o => o.kind === 'enemy' && o.id === fight.enemyId)!;
    const angle = warnings.get(shot.id)!;
    expect(bow.angle).toBeCloseTo(angle);
    expect(bow.facing).toBe(Math.sign(Math.cos(angle)));
    const { sink } = recorder(0, now);
    let sight: number | undefined;
    sink.picture = (key, _x, _y, w, h, rot, _tint, _alpha, _ax, _ay, _add, _cut, bend) => {
      if (!key.endsWith(draw ? 'briar_huntmistress_tell' : 'briar_huntmistress_strike')) return;
      const [x0, y0, x1, y1] = draw ? [61, 96, 179, 108] as const : [40, 102, 170, 133] as const;
      const pins = bend?.pins?.points;
      const wrist = pins?.find(p => p.u === x0/199 && p.v === y0/320);
      const grip = pins?.find(p => p.u === x1/199 && p.v === y1/320);
      const dx = w*(x1-x0)/199;
      const dy = h*((y1-y0)/320 + (grip?.dv ?? 0) - (wrist?.dv ?? 0));
      sight = rot + Math.atan2(dy, dx);
    };
    layItem(bow, sink);
    expect(sight).toBeDefined();
    expect(Math.sin(sight!)).toBeCloseTo(.35*Math.sin(angle), 1);
    if (!draw) released.push(shot.nth);
    if (released.length === 3) break;
  }
  expect(released).toEqual([0, 1, 2]);
}, 10_000);
