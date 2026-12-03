// The binder of the boss warning: the name of the fight that is coming, in capitals, and its kind word, over
// the HUD. It also holds what the two boss screens share (the boss bar's binder reads it from here): which
// fight of the level the state is at, its shown name and its kind. See src/ui/bind.ts for a binder's shape.
import { buildData } from '../../sim/contract/index';
import type { LevelFight, State } from '../../sim/contract/index';
import { levels } from '../../data/index';
import { bindHud, byKey, named, setVars } from '../bind';
import type { Binder } from '../bind';
import type { LayoutElement } from '../layouts';
import { words } from '../words';

export const screens = ['boss_warning'] as const;

/** The text keys of the HUD's four readings, by the name of the element that shows each. */
const HUD_KEY: Record<string, string> = {
  health: 'run.hud.health',
  level: 'run.hud.level',
  gold: 'run.hud.gold',
  kills: 'run.hud.kills',
};

/**
 * The layouts of the boss screens were composed on a fixture with no values: their health, level, gold and
 * kills hold the dash of "no value" and no text key (the file's own note: "Layout fixture: values not
 * modelled"). Each is given the key the HUD's own layout has for it, so that bindHud fills it from the run.
 */
export function hudKeys(elements: LayoutElement[]): void {
  for (const [name, key] of Object.entries(HUD_KEY)) {
    const el = named(elements, name);
    if (el === null || el.text_key !== undefined) continue;
    delete el.text;
    el.text_key = key;
    el.vars = {};
  }
}

let data: ReturnType<typeof buildData> | null = null;

/** The fights of the level the run is on, as the level's row of the plan gives them. */
export function fightsOf(state: State): LevelFight[] {
  data ??= buildData();
  return data.level(state.meta.start.level).fights;
}

/**
 * The fight a boss screen is about: the one the state holds; with none on hand (the level is cleared and the
 * boss's record is gone), the level's last.
 */
export function fightOf(state: State): LevelFight | null {
  const fights = fightsOf(state);
  if (state.boss !== null) return fights[state.boss.fight] ?? null;
  return fights[fights.length - 1] ?? null;
}

/** The shown name of a fight of a land: the name of its card; the land's lord; a stronger form by run.boss.dread_name. */
export function fightName(fight: LevelFight, landNumber: number): string {
  const row = fight.row;
  if (row.lord === true) return levels.find((l) => l.number === landNumber)?.lord?.name ?? fight.card;
  return row.strongerForm ? words('run.boss.dread_name', { base_boss: fight.card }) : fight.card;
}

/** The shown name of a fight of the run's level. */
export function bossName(state: State, fight: LevelFight): string {
  data ??= buildData();
  return fightName(fight, data.level(state.meta.start.level).land);
}

/**
 * The text key of a fight's kind word (GAME-PLAN-text.md l.186 to l.190).
 * PICK (the text table gives each word its use, not an order where two hold at once): a lord first, then a
 * stronger form (DREAD BOSS), a Runner, a giant, and BOSS for the rest.
 */
export function kindKey(fight: LevelFight): string {
  const row = fight.row;
  if (row.lord === true) return 'run.boss.kind_lord';
  if (row.strongerForm) return 'run.boss.kind_dread';
  if (row.role === 'Runner') return 'run.boss.kind_runner';
  if (row.giantOf !== undefined) return 'run.boss.kind_giant';
  return 'run.boss.kind_boss';
}

/** How the composed warning names its sample of the arena ring (and the shade under it). */
const ARENA_RING = 'faint arena ring';

export const bind: Binder = (elements, { state }) => {
  if (state === null) return;
  hudKeys(elements);
  bindHud(elements, state);
  const fight = fightOf(state);
  if (fight === null) return;
  setVars(elements, 'run.boss.name_banner', { boss: bossName(state, fight).toUpperCase() });
  const kind = named(elements, 'boss kind') ?? byKey(elements, 'run.boss.kind_giant')[0] ?? byKey(elements, 'run.boss.kind_boss')[0] ?? null;
  if (kind !== null) kind.text_key = kindKey(fight);
  // The edge marker points to the side the boss comes from. PICK (src/sim/contract/types.ts, BossFight:
  // during the warning enemyId is -1 and no side is told): the sample's marker would name a side the rules
  // did not choose, so it is left out until the contract tells the side.
  for (const el of elements) if (el.name.startsWith('boss edge marker')) el.hidden = true;
  // The sample's faint arena ring (the preview of where the ring will stand, round the knight, LR29) is the
  // field's to draw, on the ground in L: laid here it would be an oval at the window's middle in window units.
  for (const el of elements) if (el.name.startsWith(ARENA_RING)) el.hidden = true;
};
