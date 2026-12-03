// The binder of Pause (both tabs) and of its three prompts. See src/ui/bind.ts for a binder's shape.
import { partnerLine } from '../card-lines';
import type { Slot, State } from '../../sim/contract/index';
import { NO_VALUE, bindHud, byKey, clockText, count, kids, named, setPips, setText, setVars } from '../bind';
import type { Binder } from '../bind';
import type { LayoutElement } from '../layouts';
import { nameOf, words } from '../words';

export const screens = ['pause', 'leave_prompt', 'end_run_confirm', 'restart_confirm'] as const;

/** The value beside each label of the run's stats, by the label's text key. */
function statValues(state: State): Record<string, string> {
  const c = state.charges;
  return {
    'run.pause.stat_time': clockText(state.clock.wave),
    'run.pause.stat_gold': count(state.gold.collected),
    'run.pause.stat_hits': count(state.stats.hitsTaken),
    'run.pause.stat_kills': count(state.stats.kills),
    'run.pause.stat_health': words('run.hud.health', { hp: count(Math.ceil(state.rider.hp)), max_hp: count(state.rider.maxHp) }),
    'run.pause.stat_reroll_left': count(c.reroll),
    'run.pause.stat_banish_left': count(c.banish),
    'run.pause.stat_hold_left': count(c.hold),
    'run.pause.stat_redraw_left': count(c.redraw),
    'run.pause.stat_revive_left': count(state.rider.reviveLeft),
  };
}

/** The stats shown with a unit: the number is the run's; the form (its decimals and the unit after it) is the layout's own sample. */
function statNumbers(state: State): Record<string, number> {
  const d = state.build.derived;
  return {
    'run.pause.stat_armour': d.armour,
    'run.pause.stat_speed': d.mountSpeed,
    'run.pause.stat_might': d.damageMult,
    'run.pause.stat_area': d.areaMult,
    'run.pause.stat_attack_rate': d.attackRateMult,
    'run.pause.stat_crit': d.critChancePct,
    'run.pause.stat_pickup': d.pickupRadius,
  };
}

/** A number written as the sample writes its own: as many decimals, the same words after it. Null when the sample is no number. */
export function writtenLike(sample: unknown, value: number): string | null {
  const m = /^(\d[\d,]*)(\.\d+)?(.*)$/.exec(String(sample ?? ''));
  if (m === null) return null;
  const decimals = m[2] === undefined ? 0 : m[2].length - 1;
  return `${value.toFixed(decimals)}${m[3] ?? ''}`;
}

function bindStats(elements: LayoutElement[], state: State): void {
  const values = statValues(state);
  const numbers = statNumbers(state);
  const walk = (list: LayoutElement[]): void => {
    list.forEach((el, i) => {
      if (el.text_key !== undefined && el.text_key.startsWith('run.pause.stat_') && el.text_key !== 'run.pause.stat_value' && / label$/.test(el.name)) {
        const value = list.slice(i + 1).find((n) => / value$/.test(n.name));
        if (value !== undefined && value.name.replace(/ value$/, '') === el.name.replace(/ label$/, '')) {
          const n = numbers[el.text_key];
          const written = n === undefined ? null : writtenLike(value.vars?.['stat_value'] ?? value.text, n);
          // A stat the state does not hold (chest luck) shows the dash.
          setText(value, written ?? values[el.text_key] ?? NO_VALUE);
        }
      }
      if (el.children) walk(el.children);
    });
  };
  walk(elements);
}

/** The rows of the build list: the sample's rows are the pattern, the run's build is the content. */
function bindBuildList(elements: LayoutElement[], state: State): void {
  const list = named(elements, 'build list');
  if (list === null) return;
  const rows = kids(list).filter((r) => r.name.startsWith('row '));
  const weaponRow = rows.find((r) => kids(r).some((k) => / damage dealt$/.test(k.name)));
  const relicRow = rows.find((r) => !kids(r).some((k) => / damage dealt$/.test(k.name))) ?? weaponRow;
  const [first, second] = rows;
  if (weaponRow === undefined || relicRow === undefined || first?.box === undefined) return;
  const pitch = second?.box !== undefined ? second.box[1]! - first.box[1]! : first.box[3]!;
  const slots: [Slot, boolean][] = [...state.build.weapons.map((s): [Slot, boolean] => [s, true]), ...state.build.relics.map((s): [Slot, boolean] => [s, false])];
  const made = slots.map(([slot, isWeapon], i) => {
    const row = structuredClone(isWeapon ? weaponRow : relicRow);
    row.box = [first.box![0]!, first.box![1]! + pitch * i, first.box![2]!, first.box![3]!];
    row.name = `row ${slot.item}`;
    for (const k of kids(row)) {
      if (/ name$/.test(k.name)) setText(k, nameOf(slot.item));
      else if (k.text_key === 'run.pause.item_rank') {
        if (slot.form === 'evolved') { k.text_key = 'run.pause.item_evolved'; delete k.vars; }
        else if (slot.form === 'fusion') { k.text_key = 'run.pause.item_fused'; delete k.vars; }
        else k.vars = { rank: slot.rank };
      } else if (/ damage dealt$/.test(k.name)) setText(k, count(state.stats.damageByWeapon[slot.item] ?? 0));
      else if (/ rank marks$/.test(k.name)) setPips(kids(k), slot.rank);
      else if (/ partner$/.test(k.name)) {
        // The partner line of the build (SCREENS-run.md l.764): the same words as a card's. An evolved or fused
        // weapon has taken its partner: the line is not shown again.
        const partner = slot.form === undefined || slot.form === 'base' ? partnerLine(isWeapon ? 'weapon' : 'relic', slot.item) : null;
        if (partner === null) k.hidden = true; else { k.text_key = partner.key; k.vars = partner.vars; }
      }
    }
    return row;
  });
  list.children = [...kids(list).filter((r) => !r.name.startsWith('row ')), ...made];
}

function bindPause(elements: LayoutElement[], state: State): void {
  bindStats(elements, state);
  bindBuildList(elements, state);
  // The settings of Phase 1 are not a screen of the map's 6.1: the button shows, dim.
  for (const el of byKey(elements, 'run.pause.settings')) if (el.role !== undefined) el.off = true;
}

function bindPrompt(elements: LayoutElement[], state: State): void {
  const amount = count(state.gold.collected);
  for (const key of ['run.pause.leave_end_desc', 'run.pause.restart_desc', 'run.pause.restart_kept']) setVars(elements, key, { amount });
  // The manager's ruling O10: Save and leave shows, dim, and leads nowhere in Phase 1.
  for (const el of byKey(elements, 'run.pause.leave_save_btn')) el.off = true;
}
export const bind: Binder = (elements, { state, screen }) => {
  if (state === null) return;
  bindHud(elements, state);
  // Under a prompt the Pause it was opened from still shows, dimmed: it holds the run's content too.
  bindPause(elements, state);
  if (screen !== 'pause') bindPrompt(elements, state);
};
