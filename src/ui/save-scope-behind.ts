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
// UNDER A TROUBLE OF THE SAVE (the keeper's row O4007; game-plan/GAME-PLAN-exact-rules.md l.131, H7: "avoid a
// saved check mark"; the Settings' own row then says the trouble and not where the save is kept): the view is told
// the trouble as the Settings' view is (`save`), and the row behind the prompt is laid as the Settings' own row
// is (src/ui/save-status-row.ts `laySaveStatus`, the keeper's row O2771): its value says the trouble in the
// banner's words, and where the prompt's file carries the plain group, part for part, its rows stand where the
// moment composed for that trouble has them (the longer words take a taller row at the larger Text sizes). The
// Settings' row reads those moments from its own screen's files, which a prompt's binder cannot reach: here they
// are read from a table made from them, src/ui/save-rows-told.json, which
// tests/ui/binders/save-trouble-behind-prompts.test.ts holds to the Settings' files row for row.
// PICK J117 (H7 names the check mark to avoid; no line of the plan says what stands behind a prompt): what the
// Settings' own row lays, and nothing else. To undo: the branch of `save` in `laySaveScopeBehind`.
// Not a binder: the two prompts' binders call it. It stands here because every file of src/ui/binders/ is read
// as a binder (src/ui/bound.ts).
import { find } from './bind';
import type { BindContext } from './bind';
import type { LayoutElement, LayoutFile } from './layouts';
import type { Banner } from './binders/g2/trouble';
import { viewIn } from './binders/g2/view';
import told from './save-rows-told.json';
import { SCOPE_KEYS, SCOPE_SAYS, laySaveStatus } from './save-status-row';
import type { SaveScopeView } from './save-status-row';

/** What a prompt over the Save group is told of the save, as the Settings' view is: where it is kept, and the trouble that stands. */
export interface SaveBehindView extends SaveScopeView { save?: Banner | undefined }

/** A list of the Settings' Save rows as the table tells it: the height of all its rows, each part's box and each part's lines. */
interface ToldRows { rows_h: number; boxes: number[][]; lines: (number | null)[] }
/** The table's rows of one family at one Text size: the parts' names in the file's order, the list first, and the list of each moment. */
interface ToldOf { parts: string[]; told: Record<string, ToldRows> }
const TOLD = told.rows as unknown as Record<string, ToldOf>;

/**
 * The Settings' moments in a file's family at its Text size, as far as the Settings' row reads them
 * (`laySaveStatus`: the list by its name, with the height of its rows, and its parts in order, each with its box
 * and lines): null where the table tells no such moment.
 */
function settingsRows(file: LayoutFile): (moment: string) => LayoutFile | null {
  const of = TOLD[`${file.shape}|${file.text_scale}`];
  return (moment) => {
    const rows = of?.told[moment];
    if (of === undefined || rows === undefined) return null;
    const [list, ...held] = of.parts.map((name, i) => ({ name, box: rows.boxes[i], ...(rows.lines[i] === null ? {} : { lines: rows.lines[i] }) }));
    return { ...file, elements: [{ ...list, content_h: rows.rows_h, children: held }] } as unknown as LayoutFile;
  };
}

/**
 * The status value behind the prompt says the word of the scope the view is told; under a trouble of the save the
 * row is laid as the Settings' own row is. Nothing where it is told neither, or where the tree holds no such value.
 */
export function laySaveScopeBehind(elements: LayoutElement[], ctx: BindContext): void {
  const view = viewIn<SaveBehindView>(ctx);
  if (view?.save !== undefined) { laySaveStatus(elements, view.save, { ...ctx, sibling: settingsRows(ctx.file) }); return; }
  const scope = view?.scope;
  if (scope === undefined) return;
  const value = find(elements, (el) => el.text_key !== undefined && SCOPE_KEYS.includes(el.text_key));
  if (value !== null) value.text_key = SCOPE_SAYS[scope];
}
