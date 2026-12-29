// The recipes (GAME-PLAN-exact-rules.md D3, D4; GAME-PLAN-systems.md l.142 to l.214): the ten evolved forms
// of the pool, the fusions whose parents are carried, and the mount's mutation stage by element
// (BALANCE-build.md l.138). The stage is kept and announced here; the stage EFFECTS are in mutation.ts.
import { catalogue, firstRun, fusions, proseNumber, settings, weapons as weaponRows } from '../../data/index';
import type { Build, Ctx, DataId, JsonObject, Recipe, SimEventBody, Slot, State, Tick } from '../contract/index';
import { ticksOf } from '../contract/ticks';
import { num } from './frame';
import { retimeCooldown } from './cooldown';
import { relicHeld } from './stats';
import { carryCurses } from './blight_curse';

interface WeaponFacts { relic: DataId; element: string; evolvedId: DataId }

const plain = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, '');

let facts: Record<DataId, WeaponFacts> | undefined;

/** Each weapon's relic, element and evolved id, read once from the weapon table of the systems file. */
function weaponFacts(): Record<DataId, WeaponFacts> {
  if (facts) return facts;
  const table = firstRun['weapons']?.tables.find((t) => t.header.includes('Relic') && t.header.includes('Element') && t.header.includes('Weapon'));
  if (!table) throw new Error('The data holds no weapon table with its Relic and Element columns (GAME-PLAN-systems.md, 4. Weapons)');
  const relicIds = Object.keys(settings).filter((name) => name.startsWith('relic_'));
  const armoury = catalogue['Armoury and build IDs']!;
  const out: Record<DataId, WeaponFacts> = {};
  for (const r of table.rows) {
    const name = plain(r['Weapon']!.raw);
    const id = armoury.order.find((i) => plain(armoury.items[i]!['Shown name']!.raw) === name);
    const relic = relicIds.find((i) => plain(i.slice('relic_'.length)) === plain(r['Relic']!.raw));
    if (!id || !relic) throw new Error(`The weapon table's row "${r['Weapon']!.raw}" names no weapon or relic of the data`);
    out[id] = { relic, element: r['Element']!.raw, evolvedId: weaponRows[id]!.armoury['Evolved ID']! };
  }
  facts = out;
  return out;
}

export function factsOf(weapon: DataId): WeaponFacts | undefined {
  return weaponFacts()[weapon];
}

const carried = (build: Build, item: DataId): Slot | undefined => build.weapons.find((s) => s.item === item);

/**
 * THE PURE FORMS (the lead's ask of Dec 5, 2026, 9:46 AM MT, for the cards' read-only door): `readyIn`,
 * `mutationAfter` and `recipeAfter` take a build (and the tick, where a fusion's slot is stamped with it) and
 * give the build after and the events in their order; they write nothing they were given and emit nothing.
 * The emitting forms below (`readyRecipes`, `updateMutation`, `applyRecipe`) are made of the same cores
 * (`reachStages`, `makeRecipe`), which write the build they are handed in place and return the events: the
 * emitting form hands them the state's own build, so no slot of a ride is a new object, and emits what they
 * return in the same order; a pure form hands them its own copy. What is not the build's stays with the
 * emitting form: an event's tick (ctx.emit stamps it) and stats.firstEvolutionTick.
 */
export interface BuildAfter { build: Build; events: SimEventBody[] }

/** The recipes ready in a build. Evolutions in the catalogue's weapon order, then fusions in its fusion order (D3). */
export function readyIn(build: Build): Recipe[] {
  const cap = num('rank_cap');
  const out: Recipe[] = [];
  for (const id of catalogue['Armoury and build IDs']!.order) {
    const slot = carried(build, id);
    const f = factsOf(id);
    if (!slot || !f || slot.form !== 'base' || slot.rank < cap) continue;
    // "its relic owned" (GAME-PLAN-systems.md l.138): the one word of stats.ts.
    if (!build.relics.some((r) => r.item === f.relic && relicHeld(r))) continue;
    out.push({ into: f.evolvedId, kind: 'evolve', from: [id, f.relic] });
  }
  for (const id of catalogue['Armoury and build IDs (Fusion ID)']!.order) {
    const parents = fusions[id]?.parents ?? [];
    // Both parents carried at the cap; an evolved parent counts (D3).
    if (parents.length > 0 && parents.every((p) => { const s = carried(build, p); return s !== undefined && s.form !== 'fusion' && s.rank >= cap; })) {
      out.push({ into: id, kind: 'fuse', from: [...parents] });
    }
  }
  return out;
}

/** For the chests: the recipes ready now (readyIn of the state's build). */
export function readyRecipes(state: State, _ctx: Ctx): Recipe[] {
  return readyIn(state.build);
}

/**
 * The three stages and the rank of the second (BALANCE-build.md l.140: "Carry one matching weapon to show
 * stage 1, take a matching weapon to rank 3 for stage 2, and evolve it or fuse ... for stage 3"), read
 * through the data's views.
 */
const stageCarried = () => proseNumber('mutation_carried_stage');
const stageRanked = () => proseNumber('mutation_ranked_stage');
const stageFinal = () => proseNumber('mutation_final_stage');
const stageTwoRank = () => proseNumber('mutation_ranked_stage_rank');

/** The core of the stages: raises them in the build handed to it, in place, and returns what is to be told, in order. */
function reachStages(build: Build): SimEventBody[] {
  const events: SimEventBody[] = [];
  const reach = (element: string, stage: number) => {
    if ((build.mutation[element] ?? 0) >= stage) return;
    build.mutation[element] = stage;
    events.push({ type: 'mutationStage', element, stage });
  };
  for (const slot of build.weapons) {
    const parents = slot.form === 'fusion' ? fusions[slot.item]?.parents ?? [] : [slot.item];
    for (const p of parents) {
      const f = factsOf(p);
      if (!f) continue;
      reach(f.element, slot.form !== 'base' ? stageFinal() : slot.rank >= stageTwoRank() ? stageRanked() : stageCarried());
    }
  }
  return events;
}

/** The pure form of updateMutation: the build with the stages its weapons have reached, and the stages to tell. The build given is not written. */
export function mutationAfter(build: Build): BuildAfter {
  const after = structuredClone(build);
  return { build: after, events: reachStages(after) };
}

/** The mutation stage each element has reached (BLD l.138): 1 carried, 2 at rank 3, 3 evolved or fused. Never falls. */
export function updateMutation(state: State, ctx: Ctx): void {
  for (const event of reachStages(state.build)) {
    if (event.type === 'mutationStage' && event.element.toLowerCase() === 'steel' && event.stage === stageFinal()) {
      // A chest can open between rider damage and the next weapon step.
      const steel = (state.build.own['mutation_steel'] ??= {}) as JsonObject;
      steel['hitsAtUnlock'] = state.stats.hitsTaken;
    }
    ctx.emit(event);
  }
}

/** The core of a recipe: makes a ready recipe in the build handed to it, in place, and returns what is to be told. `now` is the tick a fusion's slot joins on. */
function makeRecipe(build: Build, now: Tick, recipe: Recipe, shapes?: State['shapes']): SimEventBody[] {
  const ready = readyIn(build).find((r) => r.into === recipe.into && r.kind === recipe.kind);
  if (!ready) throw new Error(`The recipe ${recipe.into} is not ready`);
  if (ready.kind === 'evolve') {
    // The weapon is replaced in its own slot; the relic stays in its slot at its rank (D4). The slot keeps
    // the base weapon's id (exact-rules A1: its identity stays attached) with form 'evolved'.
    const slot = carried(build, ready.from[0]!)!;
    const before = { ...slot };
    // Collect upgrades the next Lance cast, not a thrust already winding up or hitting.
    if (slot.item === 'knight_lance' && typeof slot.own['startAt'] === 'number') slot.own['baseThrust'] = true;
    slot.form = 'evolved';
    retimeCooldown(now, before, build.derived, slot, build.derived);
    return [{ type: 'evolved', item: ready.from[0]!, into: ready.into }];
  }
  // The fused item takes the earlier parent slot; the other slot is emptied (D4).
  const at = ready.from.map((p) => build.weapons.findIndex((s) => s.item === p)).sort((a, b) => a - b);
  const keep = build.weapons[at[0]!]!;
  const own: Slot['own'] = {};
  const fused: Slot = { item: ready.into, rank: keep.rank, form: 'fusion', since: now, own };
  if (ready.into === 'unbroken_charge') {
    const lance = carried(build, 'knight_lance')!;
    const shield = carried(build, 'iron_bulwark')!;
    const { startAt, nextAt, couched, hitIds, burst } = lance.own;
    retimeCooldown(now, lance, build.derived, fused, build.derived);
    // Collect doesn't interrupt a straight ride. The next step still checks
    // speed and heading before the Charge can use the Lance's progress.
    const { couchFrom, couchHeading } = lance.own;
    if (typeof couchFrom === 'number' && couchFrom >= 0 && typeof couchHeading === 'number') {
      own['couchFrom'] = couchFrom;
      own['couchHeading'] = couchHeading;
      own['rideFrom'] = couchFrom;
    }
    if (typeof startAt === 'number' && startAt <= now && typeof nextAt === 'number' && nextAt > now) {
      own['pendingThrust'] = { form: lance.own['baseThrust'] ? 'base' : lance.form, startAt, nextAt, couched: couched === true,
        hitIds: hitIds ?? [], burst: burst === true };
    }
    const waves = shield.own['waves'];
    if (Array.isArray(waves) && waves.length) own['pendingShield'] = { form: shield.form, waves };
    // Bulwark stores the last block; Charge stores the next permitted one.
    // Count time already ridden, using the fusion's interval, not the old recharge.
    const last = shield.own['blockAt'];
    if (typeof last === 'number' && shield.own['charges'] === 0) {
      const next = last + ticksOf(num('f_unbroken_block_every_s'));
      if (next > now) own['blockAt'] = next;
    }
  } else if (ready.into === 'cathedral_of_dawn') {
    // The smoke continues its interval (BALANCE-build.md l.30); only the new star starts ready.
    retimeCooldown(now, carried(build, 'censer')!, build.derived, fused, build.derived);
    const ray = carried(build, 'saints_ray')!;
    const sweeps = ray.own['sweeps'];
    if (Array.isArray(sweeps) && sweeps.length) own['pendingRay'] = { form: ray.form, rank: ray.rank, sweeps };
  } else if (ready.into === 'comet_flail') {
    // Move only launched blasts, not the old cooldown or permission to cast again.
    const parent = carried(build, 'fireball')!;
    const blasts = parent.own['blasts'];
    if (Array.isArray(blasts) && blasts.length) own['pendingFireball'] = { form: parent.form, blasts };
    // Continue the first ball's pass, not an evolved second ball or progress
    // toward Comet's first full-circle cast.
    const orbit = carried(build, 'spiked_flail')!.own;
    if (typeof orbit['angle'] === 'number') {
      own['angle'] = orbit['angle'];
      if (orbit['gate']) own['gate'] = structuredClone(orbit['gate']);
    }
  } else if (ready.into === 'the_wild_hunt') {
    const bow = carried(build, 'longbow')!;
    retimeCooldown(now, bow, build.derived, fused, build.derived);
    const { arrows, quiver } = bow.own;
    if (Array.isArray(arrows) && arrows.length) own['pendingLongbow'] = { arrows, quiver: quiver ?? [] };
    const birds = carried(build, 'storm_falcons')!;
    // Continue the spent part of this round. Parent dives still resolve
    // separately with their original damage, lightning and attribution.
    const flock: Slot['own'] = {};
    for (const key of ['birds', 'roundAt', 'roundPeriod', 'round', 'next', 'aimed', 'quiver']) {
      const value = birds.own[key];
      if (value !== undefined) flock[key] = value;
    }
    own['flock'] = flock;
    const dives = birds.own['dives'];
    if (Array.isArray(dives) && dives.length) {
      own['pendingFalcons'] = { form: birds.form, dives, quiver: birds.own['quiver'] ?? [] };
    }
  } else if (ready.into === 'frostfire_maelstrom') {
    const pyre = carried(build, 'pyre_nova')!;
    const rings = pyre.own['rings'];
    if (Array.isArray(rings) && rings.length) own['pendingPyre'] = { form: pyre.form, rings };
    const horn = carried(build, 'frost_horn')!;
    const { startAt, gust, gustCast } = horn.own;
    if (typeof startAt === 'number' && Array.isArray(gust)) {
      own['pendingHorn'] = { form: horn.form, startAt, gust, ...(gustCast ? { gustCast } : {}) };
    }
  } else if (ready.into === 'stormward_snares') {
    const iron = carried(build, 'iron_snares')!;
    const snares = iron.own['snares'];
    if (Array.isArray(snares) && snares.length) own['pendingIron'] = { form: iron.form, snares };
    const bell = carried(build, 'thunder_bell')!;
    const { bolts, quiver, attackNo } = bell.own;
    if (Array.isArray(bolts) && bolts.length) {
      own['pendingBell'] = { form: bell.form, bolts, quiver: quiver ?? [], attackNo: attackNo ?? 0 };
    }
  }
  build.weapons[at[0]!] = fused;
  build.weapons.splice(at[1]!, 1);
  // A queued hand can freeze the Collect checkpoint before weapons tick again.
  // Resume restarts cooldowns by slot, so move both parents' casts to the fusion
  // and shift later owners with the splice. Keep each cast's weapon and ID.
  if (shapes) for (const shape of shapes) {
    if (shape.slot === at[1]) shape.slot = at[0]!;
    else if (shape.slot > at[1]!) shape.slot--;
  }
  // Both identities close for this run (D4). build.closed is the cards' list; a fusion is made only here,
  // so the two ids are added here.
  for (const p of ready.from) if (!build.closed.includes(p)) build.closed.push(p);
  return [{ type: 'fused', parents: [...ready.from], into: ready.into }];
}

/**
 * The pure form of applyRecipe: the build with a ready recipe made on the tick `now`, and what is to be told.
 * The build given is not written; a recipe that is not ready is refused in applyRecipe's words. As with
 * applyRecipe, the stats and the stages are the caller's: `mutationAfter` of the build it gives is the stages.
 */
export function recipeAfter(build: Build, now: Tick, recipe: Recipe): BuildAfter {
  const after = structuredClone(build);
  return { build: after, events: makeRecipe(after, now, recipe) };
}

/** For the chests: make a ready recipe. The caller (index.ts) rebuilds after it. */
export function applyRecipe(state: State, ctx: Ctx, recipe: Recipe): void {
  for (const event of makeRecipe(state.build, state.clock.tick, recipe, state.shapes)) ctx.emit(event);
  if (recipe.into === 'evolved_pestilence') carryCurses(state, carried(state.build, 'blight_curse')!);
  if (state.stats.firstEvolutionTick < 0) state.stats.firstEvolutionTick = state.clock.tick;
}
