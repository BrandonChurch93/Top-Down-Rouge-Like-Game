// The app's store of settings (./store) with the save behind it: each setting is read from the save when
// the store is made and written to it when it is set (game-plan/GAME-PLAN-exact-rules.md l.121, H2:
// "settings changes ... each commit immediately"; l.141, I1: "load settings before the first visible
// frame"). The save says which settings travel with the account and which stay on the device, and in what
// form it holds each (./save/setting-rules); this file only turns a switch's word into the save's flag and
// back. The save must be open.
import { flagWords, settingRows } from '../ui/settings-rows';
import type { Saves } from './save/index';
import { keyMapRules, settingRules } from './save/index';
import type { SettingValue } from './save/index';
import { createStore } from './store';
import type { Store } from './store';

/** The save's value of a setting as the store holds it: a switch by its word; null for a form the store has no row of (a map). */
function held(value: SettingValue): string | number | null {
  if (typeof value === 'boolean') return flagWords()[value ? 0 : 1];
  return typeof value === 'number' || typeof value === 'string' ? value : null;
}

/** The store with the save behind it. `reread` lays the save's settings over the store again (after Delete Save: the account's settings are a new account's). */
export interface SavedStore extends Store { reread(): void }

export function savedStore(saves: Saves): SavedStore {
  const store = createStore();
  const rules = new Map(settingRules().map((rule) => [rule.name, rule]));
  const keyMaps = new Set(keyMapRules().map((rule) => rule.name));
  /** The store's value as the save holds it: a switch as a flag. */
  const kept = (name: string, value: string | number): SettingValue => (typeof rules.get(name)?.initial === 'boolean' ? value === flagWords()[0] : value);
  // What the save holds, laid over the plan's defaults. A value the store refuses (a row of the Settings changed since it was saved) is left at the default.
  function reread(): void {
    for (const row of settingRows()) {
      if (!rules.has(row.setting)) continue;
      const value = held(saves.setting(row.setting));
      if (value === null || value === store.setting(row.setting)) continue;
      try { store.setSetting(row.setting, value); } catch { /* the default stands */ }
    }
  }
  reread();
  /** After a change of the store: every setting whose value is not the save's is written (a setter may move more than one). */
  function write(): void {
    for (const [name, value] of Object.entries(store.settings())) {
      const rule = rules.get(name);
      // The keys the player set are no value of the store: the app writes them itself (src/app/keys-kept.ts).
      if (rule === undefined || keyMaps.has(name)) continue;
      const next = kept(name, value);
      if (next === saves.setting(name) || !rule.allows(next)) continue;
      void saves.setSetting(name, next);
    }
  }
  const after = <A extends unknown[]>(set: (...args: A) => void) => (...args: A): void => { set(...args); write(); };
  return {
    ...store,
    reread,
    setTextSizePct: after((pct: number) => store.setTextSizePct(pct)),
    setReduceMotionWord: after((word) => store.setReduceMotionWord(word)),
    setQuickChests: after((on: boolean) => store.setQuickChests(on)),
    setGuideArrows: after((on: boolean) => store.setGuideArrows(on)),
    setGraphicsQuality: after((word: string) => store.setGraphicsQuality(word)),
    setSetting: after((name: string, to: string | number) => store.setSetting(name, to)),
  };
}
