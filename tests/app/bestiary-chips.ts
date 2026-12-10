// The Bestiary's land row as the files of tests/app reach it (chip-pressed-place.test.ts, row O2663;
// bestiary-chips-sideways.test.ts, row O2645; row-fade-follows-owed.test.ts, row O2662): the account that opens it, the road to it and its chips.
// No test of its own; no number of the game.
import type { Core } from '../../src/app/core';
import type { Control } from '../../src/ui/compose';
import { emptyKept } from '../../src/ui/binders/g2/account';
import type { Kept } from '../../src/ui/binders/g2/account';
import { EARNED } from '../../src/ui/binders/main_menu';
import { LANDS } from '../../src/ui/binders/world_map';
import showcase from '../../config/showcase.json';
import { WINDOW_NAMES, composed, makeCore } from './helpers';

export const BESTIARY = 'codex_bestiary';
/** The row of the land chips, as the Bestiary's files name it (src/ui/binders/codex_bestiary.ts, `CHIPS`). */
export const CHIPS = 'land chips';
/** The windows of the config: every key of its table that is a window (one is a note). */
export const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** A player who has cleared every land and earned Main's doors: the Codex is open and every land has its chip. */
export const ALL: Kept = { ...emptyKept(), doors: [...EARNED], clears: Object.fromEntries(LANDS.map((land) => [land.code, land.levels.map((l) => l.level)])) };

export type Picked = Control & { picked?: true };
/** True of a control that stands whole in its window: in sight, cut at no side (tests/app/map-opens.test.ts). */
export const whole = (c: Control): boolean => c.enabled && !c.unseen && c.stop === undefined;
/** A core at a Text size after the presses of a path from the Title. */
export function walked(window: string, pct: number, path: readonly string[]): Core {
  const core = makeCore(window, undefined, undefined, ALL);
  core.setTextSize(pct);
  core.openScreen('title', 'returning_main');
  for (const id of path) core.act(id);
  return core;
}
/** The presses that lead from the Title to a screen (the Bestiary where none is named): found, not named. */
export function roadTo(window: string, pct: number, screen: string = BESTIARY): string[] {
  const queue: string[][] = [[]];
  const seen = new Set<string>();
  while (queue.length > 0) {
    const path = queue.shift()!;
    const from = walked(window, pct, path);
    if (from.screen().id === screen) return path;
    if (seen.has(from.screen().id)) continue;
    seen.add(from.screen().id);
    for (const id of new Set(composed(from).controls.filter((c) => c.enabled && c.id !== 'pause').map((c) => c.id))) queue.push([...path, id]);
  }
  throw new Error(`no press leads from the Title to ${screen}`);
}
/** The chips of the row, in the composing's order. */
export const chipsOf = (controls: readonly Control[]): Picked[] => controls.filter((c) => c.list === CHIPS);
