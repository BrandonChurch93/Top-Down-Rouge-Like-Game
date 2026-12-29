import '../ui/fit/limit-loop';
import { expect, it } from 'vitest';
import { buildModules, hudOverGround, ticksOf, type GroundChest } from '../../src/sim';
import { CHEST_MARKER, CHEST_PIECE, CHEST_SOURCE, chestMarkerForm, guideMarkers } from '../../src/ui/edge-marker';
import { hudRowShare } from '../../src/ui/hud-top';
import { layoutFile, makeCore } from './helpers';

it('guides to a chest hidden by the relic row, not one beside the tray or already paid', () => {
  let chest!: GroundChest;
  const core = makeCore('wide', undefined, () => {
    const modules = buildModules(), boss = modules.boss;
    return { ...modules, boss: { ...boss, move(state, ctx) {
      boss.move(state, ctx);
      if (!chest) {
        const tray = hudOverGround(state).find(p => p.part === 'relics')!;
        chest = ctx.modules.chests.drop(state, ctx, { x: tray.x + tray.w / 2, y: tray.y + tray.h / 2 }, 'elite');
      }
      const fight = state.boss;
      if (fight?.stage !== 'fight') return;
      const body = state.enemies.find(e => e.id === fight.enemyId && e.targetable && !e.gone);
      if (body) boss.damage(state, ctx, body, { enemyId: body.id, amount: body.maxHp, weapon: state.meta.start.loadout.starter, crit: false });
    } } };
  });
  core.rideAt('LA1.5', true);
  core.step();
  const state = core.state()!, lay = core.layout();
  const tray = hudOverGround(state).find(p => p.part === 'relics')!;
  const form = chestMarkerForm(layoutFile(CHEST_SOURCE.id, CHEST_SOURCE.moment, lay.family));
  const guides = () => guideMarkers({ chest: form, elite: null }, state, lay, hudRowShare(lay, 100), [], () => true);
  const markers = guides();
  expect(markers).toHaveLength(1);
  expect(markers[0]!.name).toBe(CHEST_MARKER + ', top');
  expect(markers[0]!.children?.some(child => child.part === CHEST_PIECE)).toBe(true);
  chest.pos.x += tray.w;
  expect(guides()).toHaveLength(0);
  chest.pos.x -= tray.w;
  const fights = core.data.level('LA1.5').fights;
  state.fightsDone = fights.slice(0, -1).map((_, i) => i);
  state.clock.wave = ticksOf(fights[fights.length - 1]!.atS) - 1;
  for (let i = 0; !state.run.end && i < ticksOf(30); i++) core.step();
  expect(state.run.end?.route).toBe('clear');
  expect(chest.opened).toBe(true);
  expect(state.gold.chestGoldAtEnd).toBe(chest.baseGold);
  expect(guides()).toHaveLength(0);
});
