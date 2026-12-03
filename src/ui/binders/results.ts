// The binder of Victory and Defeat: every line of the results (work/PHASE-1-MAP.md 1.9). See src/ui/bind.ts for a binder's shape.
import type { State } from '../../sim/contract/index';
import { stepHz } from '../../sim/contract/ticks';
import { NO_VALUE, byKey, clockText, count, each, kids, named, setText, setVars, share } from '../bind';
import type { Binder } from '../bind';
import type { LayoutElement } from '../layouts';
import { nameOf } from '../words';

export const screens = ['victory', 'defeat'] as const;

/** The names of the gold lines of a results screen in State.gold.lines, by the line's text key. PICK (work/PHASE-1-MAP.md 1.9; src/sim/contract/types.ts l.512 names the first of them): the names the settlement is expected to write; a line the state does not hold shows NO_VALUE. */
export const GOLD_LINE: Record<string, string> = {
  'run.result.survival_bonus': 'quarter_bonus',
  'run.result.clear_bonus': 'clear_bonus',
  'run.result.first_clear_bonus': 'first_clear_bonus',
  'run.result.gold_kept': 'gold_kept',
  'run.result.gold_lost': 'gold_lost',
  'run.result.base_pay': 'base_pay',
};

/** The amount of each gold line of the results, by its text key; null where the state holds none. */
export function goldLines(state: State): Record<string, number | null> {
  const out: Record<string, number | null> = {
    'run.result.collected': state.gold.collected,
    'run.result.ground_chests': state.gold.chestGoldAtEnd,
  };
  for (const [key, line] of Object.entries(GOLD_LINE)) out[key] = state.gold.lines[line] ?? null;
  return out;
}

function bindResults(elements: LayoutElement[], state: State): void {
  const end = state.run.end;
  if (end === null) return;
  setText(named(elements, 'stat TIME value'), clockText(state.clock.wave));
  setText(named(elements, 'stat KILLS value'), count(end.kills));
  setText(named(elements, 'stat LEVEL value'), count(end.runLevel));
  const lines = goldLines(state);
  for (const strip of each(elements)) {
    const list = kids(strip);
    list.forEach((el, i) => {
      if (el.text_key === undefined || !(el.text_key in lines) || !el.name.startsWith('line ')) return;
      if (el.text_key === 'run.result.survival_bonus') el.vars = { n: state.gold.quarters };
      const amount = lines[el.text_key];
      const value = list[i + 1];
      if (value !== undefined && / amount$/.test(value.name)) setText(value, amount === null || amount === undefined ? NO_VALUE : count(amount));
    });
  }
  const total = named(elements, 'total gold amount');
  if (total) { delete total.text; total.text_key = 'run.chest.gold'; total.vars = { amount: count(end.bankedGold) }; }
  // Damage by weapon: the sample's rows are the places, the run's weapons fill them, the most damage first.
  const rows = [...each(elements)].filter((el) => /^damage row [^,]*$/.test(el.name));
  const dealt = Object.entries(state.stats.damageByWeapon).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
  rows.forEach((row, i) => {
    const got = dealt[i];
    if (got === undefined) { row.hidden = true; return; }
    const [item, damage] = got;
    const slot = state.build.weapons.find((s) => s.item === item);
    const heldS = slot === undefined ? 0 : (end.tick - slot.since) / stepHz();
    for (const k of kids(row)) {
      if (/^damage name /.test(k.name)) setText(k, nameOf(item));
      else if (k.text_key === 'run.result.damage_dps') { if (heldS > 0) k.vars = { dps: count(damage / heldS) }; else k.hidden = true; }
      else if (/^damage (?!art |row )/.test(k.name) && k.text !== undefined) setText(k, count(damage));
    }
  });
  // The ring heading of a defeat inside a boss's ring: the boss's shown name and what was left of its health.
  const boss = state.boss;
  const foe = boss === null ? undefined : state.enemies.find((e) => e.id === boss.enemyId);
  if (boss !== null) setVars(elements, 'run.defeat.ring_heading', { boss: nameOf(boss.card) });
  const bar = named(elements, 'boss health bar fill');
  if (bar && foe !== undefined) bar.amount = share(foe.hp, foe.maxHp);
  // Phase 1 holds one level and no Upgrades screen (work/PHASE-1-MAP.md 6.1): the two buttons show, dim.
  for (const key of ['run.victory.next', 'run.result.upgrades']) for (const el of byKey(elements, key)) el.off = true;
}
export const bind: Binder = (elements, { state }) => {
  if (state !== null) bindResults(elements, state);
};
