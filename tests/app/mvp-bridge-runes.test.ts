import { expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { MAIN_MENU } from '../../src/ui/binders/title';
import { SceneModel } from '../../src/scenes/level/model';
import { ticksOf, STEER_GRID } from '../../src/sim/contract/index';
import { windowOf } from './helpers';
import { EveryTickRider } from '../sim/integration/bed';
import { settingNumber } from '../../src/data/index';

const weapon = 'rune_stones';
const sweepAt = settingNumber('ev_stampede_first_s');

it('paints the LA1.8 rail contact on release and again during the Crow Sweep', async () => {
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  await saves.changeAccount(a => {
    a.rides = 7;
    a.clears = { LA1: [1, 2, 3, 4, 5, 6, 7] };
    a.last_land = 'LA1';
  });
  const core = createCore({ window: windowOf('wide'), seed: 3, saves });
  core.seedNextRun(3);
  for (const id of [MAIN_MENU, 'level_select', 'menu.map.enter', 'menu.land.start', 'menu.loadout.ride_out']) {
    expect(core.act(id), id).not.toBe('none');
    await saves.retry();
  }
  const s = core.state()!, model = new SceneModel();
  expect(s.meta.start.level).toBe('LA1.8');
  expect(s.meta.start.loan).toBe(weapon);
  const wall = s.field.bounds!.y0!;
  let picked = false, launched = false, swept = false;
  core.onStep = (state, events) => {
    model.tick(state, events);
    const band = state.hazards.some(h => h.own['hand'] === 'crow.band');
    if (launched && !band) return;
    for (const e of events) {
      if (e.type !== 'weaponFired' || e.weapon !== weapon || e.beat !== 'bounce' || e.way === undefined) continue;
      const sh = state.shapes.find(h => h.weapon === weapon && h.shape.kind === 'circle' &&
        h.shape.x === e.pos.x && h.shape.y === e.pos.y);
      if (!sh || sh.shape.kind !== 'circle' || !sh.sinceTurn) continue;
      const edge = wall + sh.shape.r;
      if (Math.abs(e.pos.y - Math.sin(e.way) * sh.sinceTurn - edge) > 1e-6) continue;
      const stoneY = (alpha: number) => model.list(state, alpha).find(it => it.kind === 'shape' && it.id === sh.id)!.y;
      const start = stoneY(0), end = stoneY(1);
      if (!launched) {
        expect(sh.from).toBe(e.tick);
        expect(start).toBeCloseTo(state.rider.pos.y, 8);
      }
      expect(start).toBeGreaterThan(edge);
      expect(end).toBeCloseTo(e.pos.y, 8);
      expect(end).toBeGreaterThan(edge);
      const contact = (start - edge) / (start - edge + end - edge);
      expect(stoneY(contact)).toBeCloseTo(edge, 8);
      const ring = model.list(state, contact).find(it => it.look === 'stoneBounce' && it.stateSince === e.tick);
      expect(ring!.y).toBeCloseTo(edge, 8);
      launched = true;
      swept = band;
      break;
    }
  };

  // Fight at the rail for the loan, kite between casts, then return for the first scheduled sweep.
  const kite = new EveryTickRider(1, true);
  for (let i = 0; i < ticksOf(sweepAt + 35) && !s.run.end && !swept; i++) {
    const h = s.run.overlay, tick = s.run.gateTick;
    if (h?.kind === 'hand' && tick >= h.inputFrom) {
      if (!picked) {
        expect(h.cards[0]).toMatchObject({ item: weapon, isNew: true });
        expect(saves.account().revealed).toContain(weapon);
        picked = true;
      }
      core.queueInputs([{ type: 'pick', position: 0, tick }]);
    } else if (h?.kind === 'chest' && tick >= h.inputFrom) {
      core.queueInputs([h.stage === 'choice' ? { type: 'prompt', prompt: 'chestChoice', choice: null, tick }
        : { type: 'prompt', prompt: 'chestCollect', tick }]);
    } else if (!h) {
      const p = s.rider.pos;
      const near = p.y - wall < settingNumber('rider_body_radius_L') + 0.03;
      const dist = (e: typeof s.enemies[number]) => Math.hypot(e.pos.x - p.x, e.pos.y - p.y);
      const target = s.enemies.filter(e => e.targetable).sort((a, b) => dist(a) - dist(b))[0];
      const aim = target ? Math.atan2(target.pos.y - p.y, target.pos.x - p.x) : 0;
      const face = picked && (!launched || s.clock.tick > ticksOf(sweepAt - 3)) ? -Math.PI / 2 : aim;
      if (launched && s.clock.tick < ticksOf(sweepAt - 6)) {
        for (const input of kite.inputs(s)) if (input.type === 'steer') core.steer(input.x, input.y);
      } else core.steer(picked && near ? STEER_GRID : 0, near ? 0 : -STEER_GRID);
      core.queueInputs([{ type: 'face', side: Math.cos(face) < 0 ? -1 : 1,
        x: Math.round(STEER_GRID * Math.cos(face)), y: Math.round(STEER_GRID * Math.sin(face)), tick }]);
    }
    core.step();
  }
  expect(launched).toBe(true);
  expect(swept).toBe(true);
}, 60_000);
