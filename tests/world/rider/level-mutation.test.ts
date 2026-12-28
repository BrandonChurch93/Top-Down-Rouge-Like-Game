// The level's mutation layers, from a legal build to the actual packed frame. This is a
// controlled first-level fixture, not a claim that a random hand offered these cards or
// that a live browser showed the pixels. No mutation, look or rig pose is assigned here.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { proseNumber, settingNumber } from '../../../src/data/index';
import { asWorldItem, isKnight } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { STEER_GRID, buildModules, createSim, firstRideStart, makeFixture, ticksOf, viewOf } from '../../../src/sim/index';
import type { State } from '../../../src/sim/index';
import { factsOf } from '../../../src/sim/weapons/recipes';
import { ANY, lookFor, register, unregister } from '../../../src/world/index';
import { FROST, MOUNT, PACK, installRider } from '../../../src/world/rider/index';
import { drop, frameInfo, hold } from '../../../src/world/sheets/pack';
import type { PackJson } from '../../../src/world/sheets/pack';
import config from 'virtual:showcase-config';

const FILE_MS = 60_000;
const common = join(__dirname, '../../../public/assets/common');
const pack: PackJson = JSON.parse(readFileSync(join(common, 'pack.json'), 'utf8'));
const wide = config.windows['wide']!;
const view = viewOf(wide.width / wide.height);
const stage1 = proseNumber('mutation_carried_stage');
const stage2 = proseNumber('mutation_ranked_stage');
const stage3 = proseNumber('mutation_final_stage');

function withCommon(check: () => void) {
  hold(pack, []);
  try {
    expect(installRider({ frameInfo, ANY, paint: (id, kind, look, form, painter) => {
      expect(id).toBe(pack.pack);
      expect(id).toBe(PACK);
      register(kind, look, form, painter);
    } })).toBe(1);
    check();
  } finally {
    unregister('rider', ANY, ANY);
    drop(pack);
  }
}

function frostReader(model: SceneModel, state: State) {
  const checked = new Set<string>();
  return (stage: number) => {
    const knight = asWorldItem(model.list(state, 0).find(isKnight)!);
    const paint = lookFor(knight.kind, knight.look, knight.form);
    expect(paint).not.toBeNull();
    const laid: Parameters<WorldSink['picture']>[] = [];
    paint!(knight, {
      now: state.clock.tick,
      picture: (...args) => { laid.push(args); },
      add: () => { throw new Error('The rider drew a stand-in'); },
    });
    const horse = laid.find(([name]) => name.startsWith(MOUNT + '/horse-'))!;
    const frost = laid.filter(([name]) => name.startsWith(MOUNT + '/' + FROST + '-'));
    expect(horse).toBeDefined();
    if (!stage) {
      expect(frost).toEqual([]);
      return;
    }
    const key = horse[0].slice(MOUNT.length + 1);
    const expected = [MOUNT, [FROST, stage, key].join('-')].join('/');
    expect(frost.map(([name]) => name)).toEqual([expected]);
    const [name, x, y, w, h, rot, , alpha, ax, ay] = frost[0]!;
    const frame = pack.frames[name]!;
    expect([x, y, rot]).toEqual([horse[1], horse[2], horse[5]]);
    expect([Math.abs(w), h, ax, ay]).toEqual([frame.wL, frame.hL, frame.ax, frame.ay]);
    expect(alpha).toBeGreaterThan(0);
    expect(laid.indexOf(frost[0]!)).toBeGreaterThan(laid.indexOf(horse));
    const sheet = pack.sheets[frame.sheet]!;
    expect(frame.x + frame.w).toBeLessThanOrEqual(sheet.width);
    expect(frame.y + frame.h).toBeLessThanOrEqual(sheet.height);
    if (!checked.has(sheet.file)) {
      const bytes = readFileSync(join(common, sheet.file));
      expect(createHash('sha256').update(bytes).digest('hex')).toBe(sheet.sha256);
      checked.add(sheet.file);
    }
    return name;
  };
}

it('Frost Horn on a Destrier: the level paints Frost Breath, Rime Horns and Winter Crown, never the preceding cut', () => {
  withCommon(() => {
    const { state, ctx, modules } = makeFixture({ modules: buildModules(), start: { view } });
    const model = new SceneModel();
    const horn = 'frost_horn';
    const { element, relic, evolvedId } = factsOf(horn)!;
    const check = frostReader(model, state);
    const draw = (stage: number) => {
      const events = ctx.takeEvents();
      if (stage) expect(events).toContainEqual(expect.objectContaining({ type: 'mutationStage', stage, element }));
      model.tick(state, events);
      check(stage);
    };
    draw(0);
    const grant = (item: string) => modules.cards.grant(state, ctx, item);
    grant(horn);
    draw(stage1);
    const slot = state.build.weapons.find(s => s.item === horn)!;
    for (let rank = slot.rank; rank < proseNumber('mutation_ranked_stage_rank'); rank++) grant(horn);
    draw(stage2);
    for (let rank = slot.rank; rank < settingNumber('rank_cap'); rank++) grant(horn);
    grant(relic);
    const recipe = modules.weapons.readyRecipes(state, ctx).find(r => r.into === evolvedId)!;
    expect(recipe.kind).toBe('evolve');
    modules.weapons.applyRecipe(state, ctx, recipe);
    draw(stage3);
  });
}, FILE_MS);

// Longbow is a bought starter (GAME-PLAN-systems.md §4). An ordinary input for one
// second of a later ride. No harness grants, changes to state or scripted offers.
it('a wide Longbow ride keeps the frosted muzzle on the moving horse as its painted key changes', () => {
  withCommon(() => {
    const start = firstRideStart();
    const seed = 16897;
    const sim = createSim({
      ...start, firstRun: false, view, loadout: { ...start.loadout, starter: 'longbow' },
    }, seed, 'computer', buildModules());
    const model = new SceneModel();
    const draw = frostReader(model, sim.state);
    const keys = new Set<string>();
    const x = sim.state.rider.pos.x;
    for (let step = 0; step < ticksOf(1); step++) {
      const report = sim.step(step ? [] : [{ type: 'steer', x: STEER_GRID, y: 0 }]);
      model.tick(sim.state, report.events);
      keys.add(draw(stage1)!);
    }
    expect(sim.state.rider.pos.x).toBeGreaterThan(x);
    expect(keys.size).toBeGreaterThan(1);
  });
}, FILE_MS);
