// IMPORT SAVE, THE PAGE'S HALF (OWED O355; game-plan/GAME-PLAN-exact-rules.md l.133, H8; game-plan/
// SCREENS-menus.md l.547). The screen's binder (src/ui/binders/import_save.ts) asks two deeds: the code of
// the box read, and the profile replaced by it. The save answers both (src/app/save/saves.ts, `previewCode`,
// `confirmImport`); what is here turns the save's answer into the view the binder lays.
import * as bring from '../ui/binders/import_save';

/** The screen whose box takes a code. */
export const CODE_SCREEN: string = bring.screens[0];
/** The two deeds of Import Save, as its binder names them (tests/app/import-through-save.test.ts holds them to it). */
export const CODE_DEED = { preview: 'preview_code', confirm: 'confirm_import' } as const;
