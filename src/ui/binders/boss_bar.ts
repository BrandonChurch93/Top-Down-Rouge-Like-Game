// The binder of the boss bar: the boss's name over the bar and its health in the bar's fill, over the HUD;
// a lord's phase tag and the hatch on his held fill, a Runner's gate clock; at the level's clear the empty
// bar with the name of the level's last fight. See src/ui/bind.ts for a binder's shape; what the two boss
// screens share is in ./boss_warning. Which moment stands is the flow's (src/ui/flow.ts, standingBar).
import { enemyById, ticksOf } from '../../sim/contract/index';
import { settingNumber } from '../../data/index';
import { bindHud, bossStands, byKey, each, named, setVars, share } from '../bind';
import type { Binder } from '../bind';
import type { LayoutElement } from '../layouts';
import { bossName, fightOf, hudKeys } from './boss_warning';

export const screens = ['boss_bar'] as const;

/**
 * How many phases a fight has (contract 3, B1, src/sim/contract/types.ts: "the phase the fight is in, from 1,
 * and how many it has (the setting lord_phases for a lord). Absent = 1 and 1, a boss or a giant. The bar's
 * notches read `phases`"): the record's own; where it names none or no record stands (the level cleared),
 * the setting for a lord's fight of the level's row, and one for the rest.
 */
export function phasesOf(boss: { phases?: number } | null, fight: { row: { lord?: boolean } } | null): number {
  return boss?.phases ?? (fight?.row.lord === true ? settingNumber('lord_phases') : 1);
}

/**
 * A mark that lies on a fill and ends where the fill ends (the hatch on a lord's held fill, on a Runner's
 * paused gate clock): the layout draws it for its sample's amount, so its length is that length by the
 * amount now over the sample's. A sample of nothing gives no length to go by: the mark is hidden.
 */
function followFill(mark: LayoutElement | null, sample: number | undefined, now: number): void {
  if (mark === null || mark.box === undefined) return;
  if (sample === undefined || sample <= 0 || now <= 0) { mark.hidden = true; return; }
  const [x, y, width, height] = mark.box as [number, number, number, number];
  mark.box = [x, y, (width * now) / sample, height];
}
const startsWith = (elements: LayoutElement[], name: string): LayoutElement | null => [...each(elements)].find((el) => el.name.startsWith(name)) ?? null;

export const bind: Binder = (elements, { state }) => {
  // The name stands in the middle of its box, which is the middle of its plate: where the composed box holds
  // two lines (the iPad, the upright phone) and begins above the plate, a name of one line set at the box's
  // top would sit on the plate's top edge. A screen opened from outside at a fixed moment is its file as
  // it stands (src/ui/bound.ts), so the sample's name there stays where the composed layout sets it.
  for (const el of byKey(elements, 'run.boss.bar_name')) el.valign = 'middle';
  if (state === null) return;
  hudKeys(elements);
  bindHud(elements, state);
  const fight = fightOf(state);
  // The name: whole where the layout takes it whole; the card's own where the layout sets `Dread` before it
  // itself (boss_bar/bar_dread, `run.boss.dread_name`).
  if (fight !== null) {
    setVars(elements, 'run.boss.bar_name', { boss: bossName(state, fight) });
    setVars(elements, 'run.boss.dread_name', { base_boss: fight.card });
  }
  // The fill is the boss's body's health of its maximum; with no body standing (it fell, or the level is
  // cleared) the bar is empty, as the layout of bar_level_clear holds it.
  const body = state.boss !== null && bossStands(state) ? enemyById(state, state.boss.enemyId) : undefined;
  const fill = named(elements, 'boss health bar fill');
  const sample = fill?.amount;
  const health = body === undefined || body.gone ? 0 : share(body.hp, body.maxHp);
  if (fill !== null) fill.amount = health;
  // A lord's: the phase he is in of his phases (game-plan/SCREENS-run.md l.974, `run.boss.phase`), and in his
  // break the hatch over the fill he holds (l.989: "a steady hatch over the held health fill").
  setVars(elements, 'run.boss.phase', { phase: state.boss?.phase ?? 1, phases: phasesOf(state.boss, fight) });
  followFill(startsWith(elements, 'Guarded hatch'), sample, health);
  // A Runner's: what is left of its escape clock (l.975; BossFight.escapeLeft, the ticks left of
  // runner.escape_s), running or paused, and on the paused clock the hatch to the fill's end.
  const whole = ticksOf(settingNumber('runner.escape_s'));
  const left = share(state.boss?.escapeLeft ?? 0, whole);
  for (const name of ['gate clock fill', 'gate clock (paused) fill']) {
    const clock = named(elements, name);
    if (clock === null) continue;
    followFill(startsWith(elements, 'gate clock hatch'), clock.amount, left);
    clock.amount = left;
  }
  // The phase notches are of a fight of more than one phase (a lord's): the composed clear's bar carries
  // them (bar_level_clear), and a boss or a giant that had no phases shows none, at its clear too.
  if (phasesOf(state.boss, fight) <= 1) {
    for (const el of each(elements)) if (el.name.startsWith('phase notch')) el.hidden = true;
  }
  // The sample's hit number on the field is the painting's, not the run's.
  for (const top of elements) {
    for (const el of top.children ?? []) if (el.name.startsWith('damage number')) el.hidden = true;
  }
};
