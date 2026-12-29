import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { layItem } from '../../src/scenes/level/table';
import { skylordOwn } from '../../src/sim/boss/skylord';
import { BARE_WING_VOLLEY } from '../../src/sim/boss/skylord-la2';
import { hold, drop, type PackJson } from '../../src/world/sheets/pack';
import { recorder } from '../scenes/level/run';
import { made, step } from '../sim/weapons/made_loop';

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
          expect(cut).toBeUndefined();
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
