// The recipes (GAME-PLAN-exact-rules.md D3, D4; GAME-PLAN-systems.md l.142 to l.214): the ten evolved forms
// of the pool, the fusions whose parents are carried, and the mount's mutation stage by element
// (BALANCE-build.md l.138). The stage is kept and announced here; the stage EFFECTS are in mutation.ts.
import { catalogue, firstRun, fusions, proseNumber, settings, weapons as weaponRows } from '../../data/index';
import type { Ctx, DataId, Recipe, Slot, State } from '../contract/index';
import { num } from './frame';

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

const carried = (state: State, item: DataId): Slot | undefined => state.build.weapons.find((s) => s.item === item);

/** For the chests: the recipes ready now. Evolutions in the catalogue's weapon order, then fusions in its fusion order (D3). */
export function readyRecipes(state: State, _ctx: Ctx): Recipe[] {
  const cap = num('rank_cap');
  const out: Recipe[] = [];
  for (const id of catalogue['Armoury and build IDs']!.order) {
    const slot = carried(state, id);
    const f = factsOf(id);
    if (!slot || !f || slot.form !== 'base' || slot.rank < cap) continue;
    if (!state.build.relics.some((r) => r.item === f.relic && r.rank >= 1)) continue;
    out.push({ into: f.evolvedId, kind: 'evolve', from: [id, f.relic] });
  }
  for (const id of catalogue['Armoury and build IDs (Fusion ID)']!.order) {
    const parents = fusions[id]?.parents ?? [];
    // Both parents carried at the cap; an evolved parent counts (D3).
    if (parents.length > 0 && parents.every((p) => { const s = carried(state, p); return s !== undefined && s.form !== 'fusion' && s.rank >= cap; })) {
      out.push({ into: id, kind: 'fuse', from: [...parents] });
    }
  }
  return out;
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

/** The mutation stage each element has reached (BLD l.138): 1 carried, 2 at rank 3, 3 evolved or fused. Never falls. */
export function updateMutation(state: State, ctx: Ctx): void {
  const reach = (element: string, stage: number) => {
    if ((state.build.mutation[element] ?? 0) >= stage) return;
    state.build.mutation[element] = stage;
    ctx.emit({ type: 'mutationStage', element, stage });
  };
  for (const slot of state.build.weapons) {
    const parents = slot.form === 'fusion' ? fusions[slot.item]?.parents ?? [] : [slot.item];
    for (const p of parents) {
      const f = factsOf(p);
      if (!f) continue;
      reach(f.element, slot.form !== 'base' ? stageFinal() : slot.rank >= stageTwoRank() ? stageRanked() : stageCarried());
    }
  }
}

/** For the chests: make a ready recipe. The caller (index.ts) rebuilds after it. */
export function applyRecipe(state: State, ctx: Ctx, recipe: Recipe): void {
  const ready = readyRecipes(state, ctx).find((r) => r.into === recipe.into && r.kind === recipe.kind);
  if (!ready) throw new Error(`The recipe ${recipe.into} is not ready`);
  if (ready.kind === 'evolve') {
    // The weapon is replaced in its own slot; the relic stays in its slot at its rank (D4). The slot keeps
    // the base weapon's id (exact-rules A1: its identity stays attached) with form 'evolved'.
    carried(state, ready.from[0]!)!.form = 'evolved';
    ctx.emit({ type: 'evolved', item: ready.from[0]!, into: ready.into });
  } else {
    // The fused item takes the earlier parent slot; the other slot is emptied (D4).
    const at = ready.from.map((p) => state.build.weapons.findIndex((s) => s.item === p)).sort((a, b) => a - b);
    const keep = state.build.weapons[at[0]!]!;
    state.build.weapons[at[0]!] = { item: ready.into, rank: keep.rank, form: 'fusion', since: state.clock.tick, own: {} };
    state.build.weapons.splice(at[1]!, 1);
    // Both identities close for this run (D4). build.closed is the cards' list; a fusion is made only here,
    // so the two ids are added here.
    for (const p of ready.from) if (!state.build.closed.includes(p)) state.build.closed.push(p);
    ctx.emit({ type: 'fused', parents: [...ready.from], into: ready.into });
  }
  if (state.stats.firstEvolutionTick < 0) state.stats.firstEvolutionTick = state.clock.tick;
}
