// MADE BY src/ui/layout-names.mjs, never by hand: the table of the carried files of the screen teach_captions, asked for
// when a file of it is first asked for (src/ui/layouts.ts `loadLayoutPath`).
export default import.meta.glob('../layouts/teach_captions/*.json', { import: 'default' });

export const teaching = {
  '../layouts/teach_captions/teach_first_hand_ipad_t150.json': () => import('../laid/teach_captions/teach_first_hand_touch_ipad_t150.json').then(m => m.default),
  '../layouts/teach_captions/teach_first_hand_sideways_phone.json': () => import('../laid/teach_captions/teach_first_hand_touch_sideways_phone.json').then(m => m.default),
  '../layouts/teach_captions/teach_first_hand_sideways_phone_t125.json': () => import('../laid/teach_captions/teach_first_hand_touch_sideways_phone_t125.json').then(m => m.default),
  '../layouts/teach_captions/teach_first_hand_sideways_phone_t150.json': () => import('../laid/teach_captions/teach_first_hand_touch_sideways_phone_t150.json').then(m => m.default),
  '../layouts/teach_captions/teach_second_hand_sideways_phone.json': () => import('../laid/teach_captions/teach_second_hand_touch_sideways_phone.json').then(m => m.default),
  '../layouts/teach_captions/teach_second_hand_sideways_phone_t125.json': () => import('../laid/teach_captions/teach_second_hand_touch_sideways_phone_t125.json').then(m => m.default),
  '../layouts/teach_captions/teach_second_hand_sideways_phone_t150.json': () => import('../laid/teach_captions/teach_second_hand_touch_sideways_phone_t150.json').then(m => m.default),
};
