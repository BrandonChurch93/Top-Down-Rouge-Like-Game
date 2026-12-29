import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { asWorldItem } from '../../src/scenes/level/kinds';
import { asWorldSink, layItem } from '../../src/scenes/level/table';
import { marksmanOwn } from '../../src/sim/boss/marksman';
import { slagGrooveOwn } from '../../src/sim/boss/marksman-la6';
import { STEER_GRID, type InputBody } from '../../src/sim/contract/inputs';
import { fusedBand } from '../../src/world/fused-groove';
import { hold, drop, frameInfo, type PackJson } from '../../src/world/sheets/pack';
import { recorder } from '../scenes/level/run';
import { made, step } from '../sim/weapons/made_loop';
import { shotPainter } from '../../src/world/effects/shots';

it('shows a spent Cinder Bead at contact while the two later lines still warn', () => {
  const run = made('LA6.5', null);
  const { state, ctx } = run.sim;
  const model = new SceneModel();
  state.due.bossWarning = ctx.data.level('LA6.5').fights.findIndex(f => f.card.includes('Ruin Arbalester'));
  run.modules.boss.warning(state, ctx);
  for (let i = 0; i < ctx.ticks(25); i++) {
    const events = step(run);
    model.tick(state, events);
    const fight = state.boss;
    if (fight?.stage !== 'fight' || !slagGrooveOwn(fight).wedge) continue;
    const hit = events.find(e => e.type === 'riderHit');
    if (!hit?.pos) continue;
    const shots = marksmanOwn(fight).shots;
    const first = shots.find(s => s.nth === 0)!;
    expect(state.hazards.some(h => h.id === first.id)).toBe(false);
    const rows = model.list(state, 1);
    const bead = rows.find(r => r.kind === 'shot' && r.id === first.id)!;
    expect(bead).toMatchObject({ ...hit.pos, by: 'enemy_la6_ruin_arbalester', size: first.wideL / 2 });
    expect(bead.angle).toBeCloseTo(Math.atan2(first.y1 - first.y0, first.x1 - first.x0));
    const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
    const rec = recorder();
    shotPainter(key => frames[key])(asWorldItem(bead), asWorldSink(rec.sink));
    expect(rec.pictures.some(p => p.frame === 'fx-cinder/cinder')).toBe(true);
    expect(shots.filter(s => rows.some(r => r.kind === 'hazard' && r.id === s.id && r.form === 'tell'))).toHaveLength(2);
    model.tick(state, step(run));
    expect(model.list(state, 1).some(r => r.kind === 'shot' && r.id === first.id)).toBe(false);
    return;
  }
  expect.fail('no Cinder Bead contact');
});

it('sidesteps three Cinder Beads along one bearing and earns the full fused opening', () => {
  const run = made('LA6.5', null);
  const { state, ctx } = run.sim;
  const model = new SceneModel();
  const packs = ['common', 'la6'].map(p => JSON.parse(readFileSync('public/assets/' + p + '/pack.json', 'utf8')) as PackJson);
  state.due.bossWarning = ctx.data.level('LA6.5').fights.findIndex(f => f.card.includes('Ruin Arbalester'));
  run.modules.boss.warning(state, ctx);
  let inputs: InputBody[] = [];
  let start = -1, dir = 0, open = 0, last = 0;
  const flights = [0, 0, 0];
  try {
    for (const pack of packs) hold(pack);
    for (let i = 0; i < ctx.ticks(25); i++) {
      const events = step(run, inputs);
      inputs = [];
      model.tick(state, events);
      const fight = state.boss;
      if (fight?.stage !== 'fight') continue;
      const own = marksmanOwn(fight), slag = slagGrooveOwn(fight);
      const now = state.clock.tick;
      if (start < 0) {
        if (!slag.wedge) continue;
        start = now;
        dir = slag.wedge.dir;
      }
      const rows = model.list(state, own.shots.some(s => s.liveAt === now) ? 0 : .5);
      const body = rows.find(r => r.kind === 'enemy' && r.id === fight.enemyId)!;
      const rec = recorder(), band = recorder();
      layItem(body, {...rec.sink, now}, undefined, false, state);
      fusedBand(state, band.sink);
      const cut = rec.pictures.find(p => p.frame.includes('ruin_arbalester'))!;
      expect(events.filter(e => e.type === 'riderHit')).toHaveLength(0);
      if (fight.open) {
        if (!open) inputs.push({ type: 'steer', x: 0, y: 0 });
        expect(now).toBe(last + open++);
        expect(body.groove).toBe('fused');
        expect(cut.frame).toContain('arbalester_open');
        expect(rec.parts.some(p => p.colour === 0xfff5cf)).toBe(true);
        expect(band.parts).toHaveLength(0);
        continue;
      }
      if (open) {
        expect(open).toBe(ctx.ticks(1.8));
        expect(flights).toEqual([15, 15, 15]);
        expect(body.groove).toBeUndefined();
        return;
      }
      expect(slag.wedge!.dir).toBe(dir);
      expect(band.parts.length).toBeGreaterThan(0);
      expect(slag.inside).toBe(own.burst.shown);
      const firingLast = own.shots.some(s => s.nth === 2 && s.liveAt <= now);
      expect(body.groove).toBe(firingLast ? 'fused' : slag.inside === 1 ? 'glow' : 'flare');
      expect(rec.parts.some(p => p.colour === 0xfff5cf)).toBe(firingLast);
      for (const s of own.shots) {
        if (s.attack !== 'burst') continue;
        const age = now - s.liveAt;
        if (s.nth === 2) last = s.endAt;
        // Break sideways just before release, snap back after it passes.
        if (age === -7 || age === 8) {
          const steer = age === -7 ? STEER_GRID : -STEER_GRID;
          inputs.push({ type: 'steer', x: Math.round(-Math.sin(dir) * steer), y: Math.round(Math.cos(dir) * steer) });
        }
        if (age < 0) continue;
        const bolt = rows.find(r => r.kind === 'shot' && r.id === s.id)!;
        if (age === 0) {
          // Sample the instant of release, before the fast bolt has settled.
          const release = recorder();
          shotPainter(frameInfo)(asWorldItem(bolt), asWorldSink(release.sink));
          const coal = release.pictures.find(p => p.frame === 'fx-cinder/cinder')!;
          const rail = rec.parts.find(p => p.shape === 'box' && (p.colour === 0xffb353 || p.colour === 0xd37737))!;
          const tipX = rail.x + Math.cos(rail.rot)*rail.sx/2;
          const tipY = rail.y + Math.sin(rail.rot)*rail.sx/2;
          expect(Math.hypot(coal.x - tipX, coal.y - tipY)).toBeLessThan(coal.sx/2);
          const sweep = state.hazards.find(h => h.id === s.id)!.shape;
          if (sweep.kind !== 'capsule') throw Error('missing Cinder Bead sweep');
          expect(release.parts[0]).toMatchObject({ x: sweep.x0, y: sweep.y0 });
        }
        expect(bolt.angle).toBeCloseTo(Math.atan2(s.y1 - s.y0, s.x1 - s.x0));
        expect(cut.frame).toContain('arbalester_strike');
        expect(state.rider.safetyUntil).toBeLessThanOrEqual(now);
        flights[s.nth]!++;
      }
    }
    expect.fail('no jam');
  } finally { for (const pack of packs) drop(pack); }
});
