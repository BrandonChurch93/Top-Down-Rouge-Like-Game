/// <reference types="vite/client" />
// One lazy table, reached only on a request for a generated hand. No wildcard
// can bring a future prompt or a different family into this selection.
import type { LayoutFile } from './layouts';

export default import.meta.glob<LayoutFile>([
  './laid/level_up/hand_fallback_only_sideways_phone.json',
  './laid/level_up/hand_fallback_only_sideways_phone_t125.json',
  './laid/level_up/hand_fallback_only_sideways_phone_t150.json',
  './laid/level_up/hand_held_card_sideways_phone.json',
  './laid/level_up/hand_held_card_sideways_phone_t125.json',
  './laid/level_up/hand_held_card_sideways_phone_t150.json',
  './laid/level_up/hand_pick_banish_sideways_phone.json',
  './laid/level_up/hand_pick_banish_sideways_phone_t125.json',
  './laid/level_up/hand_pick_banish_sideways_phone_t150.json',
  './laid/level_up/hand_pick_hold_sideways_phone.json',
  './laid/level_up/hand_pick_hold_sideways_phone_t125.json',
  './laid/level_up/hand_pick_hold_sideways_phone_t150.json',
  './laid/level_up/hand_short_one_item_heal_gold_sideways_phone.json',
  './laid/level_up/hand_short_one_item_heal_gold_sideways_phone_t125.json',
  './laid/level_up/hand_short_one_item_heal_gold_sideways_phone_t150.json',
  './laid/level_up/hand_short_two_items_heal_sideways_phone.json',
  './laid/level_up/hand_short_two_items_heal_sideways_phone_t125.json',
  './laid/level_up/hand_short_two_items_heal_sideways_phone_t150.json',
  './laid/level_up/hand_standard_sideways_phone.json',
  './laid/level_up/hand_standard_sideways_phone_t125.json',
  './laid/level_up/hand_standard_sideways_phone_t150.json',
  './laid/level_up/hand_tools_used_up_sideways_phone.json',
  './laid/level_up/hand_tools_used_up_sideways_phone_t125.json',
  './laid/level_up/hand_tools_used_up_sideways_phone_t150.json',
], { import: 'default' });
