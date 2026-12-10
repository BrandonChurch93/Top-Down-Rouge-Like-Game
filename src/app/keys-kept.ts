// THE KEYS THE PLAYER SET ARE THE ACCOUNT'S (OWED O355: "the keys remapped are not saved"; game-plan/
// GAME-PLAN-settings.md l.55: `key_bindings`, default `defaults`, unit `map`, "Account save"). The save holds
// the setting as its rule allows it (src/app/save/setting-rules.ts: "the word of the default, or a map from
// an action to its keys"); what is here turns the bindings the app holds (src/ui/binders/remap_keys.ts,
// `Bindings`) into that map and back.
import { DEVICES } from '../ui/binders/remap_keys';
import type { Bindings, Device, Keys } from '../ui/binders/remap_keys';
import { ownButtons, padPlace } from './inputs/gamepad';
import { capCode, ownKeys } from './inputs/keyboard';
import { keyMapRules } from './save/index';
import type { Json, Saves, SettingRule, SettingValue } from './save/index';

/** The one setting of the plan's table whose unit is the map. */
export function keysRule(): SettingRule {
  const rules = keyMapRules();
  if (rules.length !== 1) throw new Error(`The plan's settings hold ${rules.length} settings that are a map of keys; one is read here.`);
  return rules[0]!;
}

/** The name a row is kept under: a row of the keyboard under its action's, a row of the controller led by the device's word. */
const nameOf = (device: Device, action: string): string => (device === DEVICES[0] ? action : `${device}${OF}${action}`);
const OF = '.';
/** A slot that holds no key, as the save holds it: the save's rule takes words alone. */
const EMPTY = '';
/** The rows of a device with their own keys (the controller's by the labels the app keeps its buttons by). */
const ownOf = (device: Device): Keys => (device === DEVICES[0] ? ownKeys() : ownButtons());
/** True for a word that is a key of the device in this build. */
const isKey = (device: Device, word: Json | undefined): word is string => typeof word === 'string' && (device === DEVICES[0] ? capCode(word) : padPlace(word)) !== null;

/**
 * The bindings as the save holds them: every row of each list the player set, its slots in their order; the
 * word of the default where no list is set. The family of the controller's caps is a setting of its own.
 */
export function keysOut(bindings: Bindings): SettingValue {
  const out: Record<string, string[]> = {};
  for (const device of DEVICES) {
    for (const [action, caps] of Object.entries(bindings[device] ?? {})) out[nameOf(device, action)] = caps.map((cap) => cap ?? EMPTY);
  }
  return Object.keys(out).length === 0 ? keysRule().initial : out;
}

/**
 * The bindings the save's value names. A list is set where the map names a row of it; a row the map does not
 * name keeps its own keys. PICK (the map may be a code's of another build; the save checks its form alone):
 * a row this build does not know is not read; a word that is no key of this build is an empty slot, as a slot
 * the map does not reach; a lone word is its row's first slot.
 */
export function keysIn(kept: SettingValue): Bindings {
  if (typeof kept !== 'object') return {};
  const bindings: Bindings = {};
  for (const device of DEVICES) {
    const rows: Record<string, readonly (string | null)[]> = {};
    let named = false;
    for (const [action, own] of Object.entries(ownOf(device))) {
      const held = kept[nameOf(device, action)];
      const words = typeof held === 'string' ? [held] : Array.isArray(held) ? held : null;
      if (words !== null) named = true;
      rows[action] = words === null ? own : own.map((_, slot) => { const word = words[slot]; return isKey(device, word) ? word : null; });
    }
    if (named) bindings[device] = rows;
  }
  return bindings;
}

/** The bindings a save holds. */
export const keptKeys = (saves: Pick<Saves, 'setting'>): Bindings => keysIn(saves.setting(keysRule().name));
/** The bindings written to a save: the account's, as every setting of the account (src/app/save/saves.ts, `setSetting`). */
export function keepKeys(saves: Pick<Saves, 'setSetting'>, bindings: Bindings): void {
  void saves.setSetting(keysRule().name, keysOut(bindings));
}
