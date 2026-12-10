// THE KEYS THE PLAYER SET ARE THE ACCOUNT'S (OWED O355: "the keys remapped are not saved"; game-plan/
// GAME-PLAN-settings.md l.55: `key_bindings`, default `defaults`, unit `map`, "Account save"). The save holds
// the setting as its rule allows it (src/app/save/setting-rules.ts: "the word of the default, or a map from
// an action to its keys"); what is here turns the bindings the app holds (src/ui/binders/remap_keys.ts,
// `Bindings`) into that map and back.
import type { Bindings } from '../ui/binders/remap_keys';
import { keyMapRules } from './save/index';
import type { SettingRule, SettingValue } from './save/index';

/** The one setting of the plan's table whose unit is the map. */
export function keysRule(): SettingRule {
  const rules = keyMapRules();
  if (rules.length !== 1) throw new Error(`The plan's settings hold ${rules.length} settings that are a map of keys; one is read here.`);
  return rules[0]!;
}

/** The bindings as the save holds them. NOT BUILT YET: the word of the default. */
export function keysOut(_bindings: Bindings): SettingValue {
  return keysRule().initial;
}

/** The bindings the save's value names. NOT BUILT YET: none. */
export function keysIn(_kept: SettingValue): Bindings {
  return {};
}
