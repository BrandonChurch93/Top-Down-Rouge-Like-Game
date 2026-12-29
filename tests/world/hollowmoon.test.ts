import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { layItem } from '../../src/scenes/level/table';
import { skylordOwn } from '../../src/sim/boss/skylord';
import { BARE_WING_VOLLEY, volleyOwn } from '../../src/sim/boss/skylord-la2';
import { vulnerableLA2 } from '../../src/world/bodies/vulnerable-la2';
import { bareWing } from '../../src/world/bare-wing';
import { hold, drop, type PackJson } from '../../src/world/sheets/pack';
import { recorder } from '../scenes/level/run';
import { made, step } from '../sim/weapons/made_loop';

it('hands the last stripped-wing counter to a grounded stagger on the hit tick', () => {
  const run = made('LA2.4', null);
  const { state, ctx } = run.sim;
  const model = new SceneModel();
  state.due.bossWarning = ctx.data.level('LA2.4').fights.findIndex(f => f.card.includes('Hollowmoon Owl'));
  run.modules.boss.warning(state, ctx);
  for (let i = 0; i < ctx.ticks(60); i++) {
    const events = step(run);
    model.tick(state, events);
    const fight = state.boss;
    if (fight?.stage !== 'fight') continue;
    const own = skylordOwn(fight);
    if (own.inter?.name !== BARE_WING_VOLLEY || own.inter.part !== 'recovery') continue;
    const tick = state.clock.tick;
    if (tick !== own.until - 1) continue;
    const current = () => model.list(state, .5).find(r => r.kind === 'enemy' && r.id === fight.enemyId)!;
    const body = current();
    const owl = volleyOwn(fight);
    const marker = () => {
      const rec = recorder();
      bareWing(current(), fight, { ...rec.sink, now: tick });
      return rec.parts.find(p => p.shape === 'sector')?.rot;
    };
    const wing = marker()!;
    expect(wing).toBeCloseTo(owl.face + body.arc);
    expect(Math.abs(body.arc)).toBeCloseTo(Math.PI / 2);
    const hit = (side: number) => run.modules.enemies.damage(state, ctx, {
      enemyId: body.id, amount: 1, weapon: state.meta.start.loadout.starter, crit: false, kind: 'direct',
      from: { x: body.x + side * Math.cos(wing), y: body.y + side * Math.sin(wing) },
    });
    hit(-1);
    expect(fight.open).toBe(false);
    expect(marker()).toBe(wing);
    hit(1);
    expect(marker()).toBeUndefined();
    const end = tick + ctx.ticks(ctx.data.number('owl.feather.open_s'));
    expect(fight.openUntil).toBe(end);
    expect(current()).toMatchObject({ state: 'wingStagger', stateSince: tick, until: end, arc: 0, angle: owl.face });
    while (state.clock.tick < end) {
      expect(fight.open).toBe(true);
      if (state.clock.tick === tick + 20) {
        hit(1);
        expect(fight.openUntil).toBe(end);
        const pose = vulnerableLA2(current(), { ...recorder().sink, now: state.clock.tick },
          'field-la2/enemy_la2_hollowmoon_owl_open', 0, 0, 320, 223, 0);
        expect(pose?.dy).toBeGreaterThan(0);
      }
      model.tick(state, step(run));
    }
    expect(current().state).not.toBe('wingStagger');
    return;
  }
  throw new Error('No volley recovery');
});

it('banks out of the first Cross Dive and drops facing the second locked lane before impact', () => {
  const run = made('LA2.7', null);
  const { state, ctx } = run.sim;
  const model = new SceneModel();
  const packs = ['common', 'la2'].map(p => JSON.parse(readFileSync('public/assets/' + p + '/pack.json', 'utf8')) as PackJson);
  state.due.bossWarning = ctx.data.level('LA2.7').fights.findIndex(f => f.card.includes('Hollowmoon Owl'));
  run.modules.boss.warning(state, ctx);
  const descents: number[] = [];
  try {
    for (const pack of packs) hold(pack);
    for (let i = 0; i < ctx.ticks(60); i++) {
      // Approach off centre so the two legs require opposite sprite facings.
      const beat = state.boss?.stage === 'fight' ? skylordOwn(state.boss).inter : null;
      const move = beat?.name === BARE_WING_VOLLEY && beat.part === 'recovery';
      model.tick(state, step(run, [{ type: 'steer', x: 0, y: move ? -1000 : 0 }]));
      const fight = state.boss;
      if (fight?.stage !== 'fight') continue;
      const own = skylordOwn(fight);
      if (own.attack !== 'cross' || own.phase !== 'tell') continue;
      const now = state.clock.tick;
      if (now !== own.from && now !== own.until - 1) continue;
      const body = model.list(state, 0).find(r => r.kind === 'enemy' && r.id === fight.enemyId)!;
      const rec = recorder();
      layItem(body, { ...rec.sink, now }, undefined, false, state);
      const [shadow, cut] = rec.pictures;
      expect(shadow).toMatchObject({ frame: 'body-common/shadow', x: body.x, y: body.y });
      const prefix = 'field-la2-dread/enemy_la2_hollowmoon_owl_';
      if (now === own.from) {
        expect(cut?.frame).toBe(prefix + 'tell');
        if (own.dive === 2) expect(Math.sign(cut!.sx)).toBe(descents[0]);
        continue;
      }
      expect(cut?.frame).toBe(prefix + 'strike');
      expect(cut!.y).toBeLessThan(body.y);
      expect(Math.sign(cut!.sx)).toBe(Math.sign(own.lane.x1 - own.lane.x0));
      descents.push(Math.sign(cut!.sx));
      if (own.dive === 2) {
        expect(descents).toHaveLength(2);
        expect(descents[1]).toBe(-descents[0]!);
        return;
      }
    }
    expect.fail('no second Cross Dive descent');
  } finally { for (const pack of packs) drop(pack); }
});

it.each(['approach', 'intercept', 'kill'])('draws the dive and sweeps the six perch quills: %s', route => {
  const run = made('LA2.4', null);
  const { state, ctx } = run.sim;
  const model = new SceneModel();
  const packs = ['common', 'la2'].map(p => JSON.parse(readFileSync('public/assets/' + p + '/pack.json', 'utf8')) as PackJson);
  state.due.bossWarning = ctx.data.level('LA2.4').fights.findIndex(f => f.card.includes('Hollowmoon Owl'));
  run.modules.boss.warning(state, ctx);
  const widths: number[] = [];
  let dive = 0, perch = 0, flight = 0;
  try {
    for (const pack of packs) hold(pack);
    for (let i = 0; i < ctx.ticks(60); i++) {
      const events = step(run);
      model.tick(state, events);
      const fight = state.boss;
      if (fight?.stage !== 'fight') continue;
      const own = skylordOwn(fight);
      const volley = own.inter?.name === BARE_WING_VOLLEY;
      const rows = model.list(state, .5);
      const body = rows.find(r => r.kind === 'enemy' && r.id === fight.enemyId);
      if (!body || (!volley && body.card !== 'S1' && own.phase !== 'perch')) continue;
      const rec = recorder();
      layItem(body, {...rec.sink, now: state.clock.tick}, undefined, false, state);
      const [shadow, cut] = rec.pictures;
      expect(shadow).toMatchObject({ frame: 'body-common/shadow', x: body.x, y: body.y });
      if (!volley) {
        if (own.phase === 'tell') {
          const t = (state.clock.tick - own.from) / (own.until - own.from);
          if (t < .5) expect(cut?.frame).toContain('hollowmoon_owl_tell');
          else if (t <= .75) expect(cut).toBeUndefined();
          else expect(cut?.frame).toContain('hollowmoon_owl_strike');
          widths.push(shadow!.sx);
        } else if (own.phase === 'strike') {
          expect(cut?.frame).toContain('hollowmoon_owl_strike');
          expect(rows.find(h => h.kind === 'hazard' && h.card === 'S1')?.liveBox?.w).toBeCloseTo(.9);
          dive++;
        } else if (own.phase === 'perch') {
          expect(cut?.frame).toContain('hollowmoon_owl_open');
          expect(fight.open).toBe(true);
          perch++;
        }
        continue;
      }
      const hit = events.some(e => e.type === 'riderHit' && e.attack === BARE_WING_VOLLEY);
      if (route === 'intercept' && hit) {
        expect(flight).toBeGreaterThan(ctx.ticks(.15));
        expect(flight).toBeLessThan(ctx.ticks(.3));
        return;
      }
      expect(hit).toBe(false);
      const live = state.hazards.filter(h => h.attack === BARE_WING_VOLLEY && h.phase === 'live');
      const shots = rows.filter(r => r.kind === 'shot' && r.by === body.look);
      // Leave the helper's Dive at centre before the quills fly.
      if (own.inter?.part === 'tell' && own.until - state.clock.tick === 6) {
        state.rider.pos.x = (body.x + fight.ring!.x) / 2;
        state.rider.pos.y = (body.y + fight.ring!.y) / 2;
      }
      if (own.inter?.part !== 'strike') {
        expect(live).toHaveLength(0);
        expect(shots).toHaveLength(0);
        if (own.inter?.part === 'recovery' && !fight.open) {
          expect(route).toBe('approach');
          expect(flight).toBe(ctx.ticks(.3));
          return;
        }
        continue;
      }
      expect(widths[0]).toBeGreaterThan(Math.min(...widths));
      expect(dive).toBeGreaterThan(0);
      expect(perch).toBe(ctx.ticks(1.5));
      expect(live).toHaveLength(6);
      expect(state.rider.safetyUntil).toBeLessThanOrEqual(state.clock.tick);
      expect(shots).toHaveLength(6);
      for (const h of live) {
        const s = h.shape;
        if (s.kind !== 'capsule') throw new Error('missing quill');
        const shot = shots.find(r => r.id === h.id)!;
        expect(shot.x).toBeCloseTo((s.x0 + s.x1) / 2);
        expect(shot.y).toBeCloseTo((s.y0 + s.y1) / 2);
        expect(s.r).toBe(.125);
      }
      if (++flight === 1 && route === 'intercept') {
        const lines = live.flatMap(h => h.mark?.kind === 'boltLine' && h.mark.shape.kind === 'capsule' ? [h.mark.shape] : []);
        const [line] = lines.sort((a, b) => Math.hypot(b.x1 - b.x0, b.y1 - b.y0) - Math.hypot(a.x1 - a.x0, a.y1 - a.y0));
        state.rider.pos.x = line!.x0 + .8 * (line!.x1 - line!.x0);
        state.rider.pos.y = line!.y0 + .8 * (line!.y1 - line!.y0);
      }
      if (flight !== 5 || route !== 'kill') continue;
      const boss = state.enemies.find(e => e.id === fight.enemyId)!;
      run.modules.enemies.damage(state, ctx, { enemyId: boss.id, amount: boss.maxHp * 2,
        weapon: state.meta.start.loadout.starter, crit: false });
      let fell = false;
      for (let j = 0; j < ctx.ticks(.6); j++) {
        const after = step(run);
        model.tick(state, after);
        expect(after.some(e => e.type === 'riderHit' && e.attack === BARE_WING_VOLLEY)).toBe(false);
        expect(state.hazards.some(h => h.attack === BARE_WING_VOLLEY && h.phase !== 'spent')).toBe(false);
        const remaining = model.list(state, .5);
        expect(remaining.some(r => r.kind === 'shot' && r.by === 'enemy_la2_hollowmoon_owl')).toBe(false);
        const dead = remaining.find(r => r.kind === 'enemy' && r.id === boss.id);
        if (dead) {
          const fall = recorder();
          layItem(dead, {...fall.sink, now: state.clock.tick}, undefined, false, state);
          fell ||= fall.pictures.some(p => p.frame.includes('hollowmoon_owl_fall'));
        }
      }
      expect(fell).toBe(true);
      return;
    }
    expect.fail('no second perch volley');
  } finally { for (const pack of packs) drop(pack); }
});
