// The level's mutation layers, from a legal build to the actual packed frame. This is a
// controlled first-level fixture, not a claim that a random hand offered these cards or
// that a live browser showed the pixels. No mutation, look or rig pose is assigned here.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { decodeWebp } from '../../../pipeline/art/lib/webp.mjs';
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

/** Legal grants between moving world ticks; no look, mutation or pose writes. */
function ridingLine(item: string, check: (stage: number, layers: ReturnType<typeof levelLayers>) => void) {
  withCommon(() => {
    const sim = createSim({ ...firstRideStart(), view }, 16897, 'computer', buildModules());
    const { modules, state, ctx } = sim;
    const model = new SceneModel();
    const grant = (id: string) => modules.cards.grant(state, ctx, id);
    const { element, relic, evolvedId } = factsOf(item)!;
    const draw = (stage: number) => {
      const before = state.rider.pos.x;
      const report = sim.step([{ type: 'steer', x: STEER_GRID, y: 0 }]);
      expect(state.rider.pos.x).toBeGreaterThan(before);
      expect(state.build.mutation[element]).toBe(stage);
      model.tick(state, report.events);
      check(stage, levelLayers(model, state));
    };
    if (!state.build.weapons.some(s => s.item === item)) grant(item);
    draw(stage1);
    const slot = state.build.weapons.find(s => s.item === item)!;
    for (let rank = slot.rank; rank < proseNumber('mutation_ranked_stage_rank'); rank++) grant(item);
    draw(stage2);
    for (let rank = slot.rank; rank < settingNumber('rank_cap'); rank++) grant(item);
    grant(relic);
    modules.weapons.applyRecipe(state, ctx, modules.weapons.readyRecipes(state, ctx).find(r => r.into === evolvedId)!);
    draw(stage3);
  });
}

it('Thunder Bell equips the moving Destrier with one painted mane and tail of its exact Storm stage', () => {
  ridingLine('thunder_bell', (stage, layers) => {
    const hair = layers.filter(([key]) => /\/(?:storm-\d+-)?(?:tail|mane)-\d+$/.test(key));
    expect(hair).toHaveLength(2);
    expect(hair[0]![0]).toContain(MOUNT + '/storm-' + stage + '-tail-');
    expect(hair[1]![0]).toContain(MOUNT + '/storm-' + stage + '-mane-');
    for (const [name] of hair) expect(pack.frames[name]!.from).toEqual(['assets-src/mount-destrier/original/mu7-' + (stage + 3) + '.png']);
  });
}, FILE_MS);

it('Fire, Steel and Blight dress the moving horse key with their own painted stages', () => {
  for (const [item, line, sheet, offset] of [
    ['fireball', 'fire', 5, 3], ['greatsword', 'steel', 5, 0], ['blight_curse', 'blight', 7, 0],
  ] as const) {
    ridingLine(item, (stage, layers) => {
      const horse = layers.find(([name]) => name.startsWith(MOUNT + '/horse-'))!;
      const worn = layers.filter(([name]) => name.startsWith(MOUNT + '/' + line + '-'));
      expect(worn.map(([name]) => name)).toEqual([horse[0].replace('/horse-', '/' + line + '-' + stage + '-horse-')]);
      const [name, x, y, , , turn] = worn[0]!;
      expect([x, y, turn]).toEqual([horse[1], horse[2], horse[5]]);
      expect(pack.frames[name]!.from).toEqual([`assets-src/mount-destrier/original/mu${sheet}-${stage+offset}.png`]);
    });
  }
}, FILE_MS);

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

function levelLayers(model: SceneModel, state: State) {
  const knight = asWorldItem(model.list(state, 0).find(isKnight)!);
  const paint = lookFor(knight.kind, knight.look, knight.form);
  expect(paint).not.toBeNull();
  const laid: Parameters<WorldSink['picture']>[] = [];
  paint!(knight, {
    now: state.clock.tick,
    picture: (...args) => { laid.push(args); },
    add: () => { throw new Error('The rider drew a stand-in'); },
  });
  return laid;
}

function frostReader(model: SceneModel, state: State) {
  const checked = new Set<string>();
  return (stage: number) => {
    const laid = levelLayers(model, state);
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

it('Holy over the Destrier: Halo, brighter Halo with Wings of Light, then only the rayed ring and raised pair', () => {
  withCommon(() => {
    const { state, ctx, modules } = makeFixture({ modules: buildModules(), start: { view } });
    const model = new SceneModel();
    const lance = 'knight_lance';
    const { element, relic, evolvedId } = factsOf(lance)!;
    const grant = (item: string) => modules.cards.grant(state, ctx, item);
    const rings = ['thin-halo', 'bright-halo', 'rayed-ring'].map(name => MOUNT + '/' + name);
    const draw = (stage: number, names: string[]) => {
      const events = ctx.takeEvents();
      if (stage) expect(events).toContainEqual(expect.objectContaining({ type: 'mutationStage', stage, element }));
      model.tick(state, events);
      const laid = levelLayers(model, state);
      const horse = laid.find(([name]) => name.startsWith(MOUNT + '/horse-'))!;
      const key = horse[0].slice(MOUNT.length + 1);
      const layers = laid.filter(([name]) => rings.includes(name) || name.includes('wing'));
      expect(layers.map(([name]) => name)).toEqual(names.map(n => n.replace('{key}', key)));
      if (!stage) return;
      const ring = layers.at(-1)!;
      expect(laid.indexOf(ring)).toBeLessThan(laid.findIndex(([name]) => name.startsWith('rider/')));
      expect(ring[7]).toBeGreaterThan(0);
      const frame = pack.frames[ring[0]]!;
      expect([Math.abs(ring[3]), ring[4], ring[8], ring[9]]).toEqual([frame.wL, frame.hL, frame.ax, frame.ay]);
      if (stage < stage3) expect(frame.from).toEqual(['assets-src/mount-destrier/original/t2_wing.png']);
      return ring.slice(1, 3);
    };
    draw(0, []);
    grant(lance);
    const at = draw(stage1, [rings[0]!]);
    const slot = state.build.weapons.find(s => s.item === lance)!;
    for (let rank = slot.rank; rank < proseNumber('mutation_ranked_stage_rank'); rank++) grant(lance);
    expect(draw(stage2, [MOUNT + '/wing-folded-{key}', rings[1]!])).toEqual(at);
    for (let rank = slot.rank; rank < settingNumber('rank_cap'); rank++) grant(lance);
    grant(relic);
    const ready = modules.weapons.readyRecipes(state, ctx).find(r => r.into === evolvedId)!;
    modules.weapons.applyRecipe(state, ctx, ready);
    expect(draw(stage3, [MOUNT + '/far-wing', MOUNT + '/raised-wing', rings[2]!])).toEqual(at);
    // Measure the shipped paint, not just the names: clear hole, larger second
    // ring with a brighter core. Ignore transparent padding around each cut.
    const first = pack.frames[rings[0]!]!, next = pack.frames[rings[1]!]!;
    const brightness = (frame: typeof first) => {
      const sheet = pack.sheets[frame.sheet]!;
      const bytes = readFileSync(join(common, sheet.file));
      expect(createHash('sha256').update(bytes).digest('hex')).toBe(sheet.sha256);
      const image = decodeWebp(bytes);
      const offset = (x: number, y: number) => ((frame.y + y) * image.width + frame.x + x) * 4;
      const centre = offset(Math.floor(frame.ax * frame.w), Math.floor(frame.ay * frame.h));
      // Lanczos leaves a trace at the centre of the brighter ring (6/255).
      // Require over 90% transparency there and solid paint on either side.
      expect(image.data[centre + 3]! / 255).toBeLessThan(.1);
      const column = Array.from({ length: frame.h }, (_, y) => image.data[offset(Math.floor(frame.ax * frame.w), y) + 3]!);
      const middle = Math.floor(frame.ay * frame.h);
      expect(Math.max(...column.slice(0, middle))).toBeGreaterThan(127);
      expect(Math.max(...column.slice(middle + 1))).toBeGreaterThan(127);
      let peak = 0;
      for (let y = 0; y < frame.h; y++) for (let x = 0; x < frame.w; x++) {
        const i = offset(x, y);
        if (image.data[i + 3]! > 127) peak = Math.max(peak, image.data[i]! + image.data[i + 1]! + image.data[i + 2]!);
      }
      return peak;
    };
    expect(next.wL).toBeGreaterThan(first.wL);
    expect(brightness(next)).toBeGreaterThan(brightness(first));
  });
}, FILE_MS);

it('the first second of a wide Knight’s Lance ride carries only the plain gold halo with the moving horse', () => {
  withCommon(() => {
    const start = firstRideStart();
    const sim = createSim({
      ...start, firstRun: false, view, loadout: { ...start.loadout, starter: 'knight_lance' },
    }, 16897, 'computer', buildModules());
    const model = new SceneModel();
    const positions: number[] = [];
    for (let step = 0; step < ticksOf(1); step++) {
      const report = sim.step(step ? [] : [{ type: 'steer', x: STEER_GRID, y: 0 }]);
      model.tick(sim.state, report.events);
      const layers = levelLayers(model, sim.state).filter(([name]) => /halo|wing|rayed-ring/.test(name));
      expect(layers.map(([name]) => name)).toEqual([MOUNT + '/thin-halo']);
      positions.push(layers[0]![1]);
    }
    expect(positions.at(-1)!).toBeGreaterThan(positions[0]!);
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
