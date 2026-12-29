// IMPORT SAVE, THE PAGE'S HALF (OWED O355; game-plan/GAME-PLAN-exact-rules.md l.133, H8; game-plan/
// SCREENS-menus.md l.547). The screen's binder (src/ui/binders/import_save.ts) asks two deeds: the code of
// the box read, and the profile replaced by it. The save answers both (src/app/save/saves.ts, `previewCode`,
// `confirmImport`); what is here turns the save's answer into the view the binder lays.
import * as bring from '../ui/binders/import_save';
import type { CodeFacts } from '../ui/binders/fixtures/account';
import { firstRide } from '../ui/binders/g2/ride';
import { LANDS, clearedIn, isOpen } from '../ui/binders/world_map';
import type { MapView } from '../ui/binders/world_map';
import type { CodeFault, ImportPreview, Preview } from './save/index';

/** The screen whose box takes a code. */
export const CODE_SCREEN: string = bring.screens[0];
/** The two deeds of Import Save, as its binder names them (tests/app/import-through-save.test.ts holds them to it). */
export const CODE_DEED = { preview: 'preview_code', confirm: 'confirm_import' } as const;

/**
 * The line of a refused code (game-plan/GAME-PLAN-text.md l.379 to l.381, the three lines of LR406):
 * `import_invalid` is the "Code that fails the base64url or check step", `import_newer` the "Version above
 * `account_schema_version`", `import_unknown` the "Unknown key or id".
 * PICK (the three lines name no fourth fault): a payload that is no JSON is told as a code that could not be
 * read; a known key with a value its rule refuses is told with the unknown keys and ids, as the save tells it
 * (src/app/save/export-code.ts, `CodeFault`: one word for "a key, value or id that is not known").
 */
const LINE_OF: Readonly<Record<CodeFault, bring.Refusal>> = {
  format: 'invalid', notCanonical: 'invalid', check: 'invalid', json: 'invalid', newer: 'newer', invalid: 'unknown',
};

/**
 * What the preview tells of a code the save has read whole. The furthest open land is the last land of the
 * plan's order that the code's clears open, by the World Map's own rule (src/ui/binders/world_map.ts,
 * `isOpen`), with the levels the code has cleared in it.
 */
export function factsOf(preview: Preview): CodeFacts {
  const cleared: Record<number, number> = {};
  for (const land of LANDS) { const n = preview.cleared[land.code]; if (n !== undefined) cleared[land.number] = n; }
  const first = LANDS[0]!;
  const map: MapView = { gold: null, cleared, knight: first.number, picked: first.number, lifting: null };
  const furthest = LANDS.filter((land) => isOpen(map, land.number)).at(-1) ?? first;
  // The preview shows permanent ownership, not just the unlocks recorded
  // after the first ride. Some saves already list the free equipment.
  const { mount, starter } = firstRide();
  return {
    version: preview.version,
    furthest: { land: furthest.code, cleared: clearedIn(map, furthest.number) },
    gold: preview.gold,
    mounts: [...new Set([mount, ...preview.mounts])],
    weapons: [...new Set([starter, ...preview.weapons])],
  };
}

/** The view after CONTINUE: the preview of a good code, or the entry view with the line of a refused one. The box keeps its words. */
export function codeRead(view: bring.ImportView, answer: ImportPreview): bring.ImportView {
  return answer.ok ? { ...view, refusal: null, facts: factsOf(answer.preview) } : { ...view, refusal: LINE_OF[answer.reason], facts: null };
}

/**
 * The view after a code is laid in the box, or null where the box takes none: the preview stands (what IMPORT
 * brings is what was shown; CANCEL is the way to another code).
 */
export function laidIn(view: bring.ImportView, text: string): bring.ImportView | null {
  // Notes and messages can indent wrapped lines or insert nonbreaking spaces.
  // Whitespace is never part of a code. Leave every other character to the strict reader.
  return view.facts !== null ? null : bring.typed(view, text.replace(/\s+/g, ''));
}
