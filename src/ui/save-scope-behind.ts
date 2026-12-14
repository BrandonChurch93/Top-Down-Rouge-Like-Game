// The Settings' Save status BEHIND A PROMPT that opens over the Save group (the keeper's row O3951): Delete Save
// and Import Save carry that group under their dim, with the store build's word (`menu.settings.save_ok`). On a
// page that saves in a browser the Settings said the browser's word (src/ui/save-status-row.ts, the keeper's row
// O2811; game-plan/STORES.md l.932: "`Saved in this browser` (`menu.settings.save_browser`) where it applies";
// game-plan/GAME-PLAN-settings.md l.67), so the word behind the dim changed at the press (src/ui/own-rules.ts
// l.9: "nothing behind a prompt changes its look the moment the prompt opens").
// Where the view given to the prompt's binder says the scope of the page (`scope`, as the Settings' view says
// it), the value behind the prompt says that scope's word. Told none (a page with no save; a still of the file),
// the file stands as carried. The app tells it at the door by which the page takes the view (src/app/core.ts,
// `view`; the apps builder's place of Dec 14, 2026, 12:36:52 PM MT): the view a prompt keeps and its reducer
// hands on does not carry it.
// PICK J116 (STORES.md l.932 and settings l.67 name the row's word; no line of the plan says what stands behind
// a prompt): the key alone is laid. The look is a composed one: tests/ui/binders/save-scope-behind-prompts.test.ts
// holds that every file of a moment the road shows carries the value as the Settings' file composed with that
// word carries it, in every field but its key; the Settings' own row asks that of the file at run time, which a
// prompt's binder cannot (`sibling` reaches its own screen's files alone). To undo: the call in the two binders.
// UNDER A TROUBLE OF THE SAVE the scope's word is not laid (game-plan/GAME-PLAN-exact-rules.md l.131, H7: "avoid a
// saved check mark"; the Settings' own row then says the trouble and not where the save is kept): the view is told
// the trouble as the Settings' view is (`save`). NOT LAID: the trouble's own word behind the prompt (the Settings
// say it on a taller row; the prompts' files carry the plain group).
// Not a binder: the two prompts' binders call it. It stands here because every file of src/ui/binders/ is read
// as a binder (src/ui/bound.ts).
import { find } from './bind';
import type { BindContext } from './bind';
import type { LayoutElement } from './layouts';
import type { Banner } from './binders/g2/trouble';
import { viewIn } from './binders/g2/view';
import { SCOPE_KEYS, SCOPE_SAYS } from './save-status-row';
import type { SaveScopeView } from './save-status-row';

/** What a prompt over the Save group is told of the save, as the Settings' view is: where it is kept, and the trouble that stands. */
export interface SaveBehindView extends SaveScopeView { save?: Banner | undefined }

/** The status value behind the prompt says the word of the scope the view is told; nothing where it is told none, under a trouble of the save, or where the tree holds no such value. */
export function laySaveScopeBehind(elements: LayoutElement[], ctx: BindContext): void {
  const view = viewIn<SaveBehindView>(ctx);
  const scope = view?.scope;
  if (scope === undefined || view?.save !== undefined) return;
  const value = find(elements, (el) => el.text_key !== undefined && SCOPE_KEYS.includes(el.text_key));
  if (value !== null) value.text_key = SCOPE_SAYS[scope];
}
