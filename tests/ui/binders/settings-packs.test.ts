// R41 (kit/REQUESTS.md; game-plan/PACKS.md section 7): with `packs` on, Settings' Save group is the file the
// packs' seam gives (`settingsLayout(where, family, textPct)` of src/app/doorways/pack-pages.ts, built by
// src/packs/settings.ts `bindSettings`: one of the composed `packs_` moments with the row RESTORE PURCHASES in
// its state), and the Settings binder binds the rest. This walks every state of the row through the seam, on
// every family and Text size, and hands each file to the Settings binder as the frame would.
import { readdirSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { RESTORE_ROW_TEXT } from '../../../src/packs/pages';
import { bindSettings, SETTINGS_MOMENT, settingsMoment } from '../../../src/packs/settings';
import type { SettingsRowState } from '../../../src/packs/settings';
import { RESTORE_ANSWERS } from '../../../src/packs/view';
import { each } from '../../../src/ui/bind';
import type { BindContext } from '../../../src/ui/bind';
import { bind, NEEDS, press, rowsOn, screens, SHAKE, viewOf } from '../../../src/ui/binders/settings';
import type { SettingsView } from '../../../src/ui/binders/settings';
import { freshRunUi } from '../../../src/ui/flow';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { loadLayout } from '../../../src/ui/layouts';
import { layLinedWells } from '../../../src/ui/lined-well';
import { flagWords } from '../../../src/ui/settings-rows';
import { textScales } from '../../../src/ui/window-rule';
import type { Family } from '../../../src/ui/window-rule';
import { FAMILIES, G2_READS_FILES_MS, ruled } from './g2-kit';

// The time limit of every test of this file, by its name (tests/ui/binders/g2-kit.ts; the lead's rule 1 of Dec 4, 2026, 1:22 AM MT).
vi.setConfig({ testTimeout: G2_READS_FILES_MS });

/**
 * What the Settings binder leaves of a file it lays no row of: the pointed rule laid (`ruled`) and then every lined
 * well by code laid as the kit's row (src/ui/lined-well.ts). The scaffold builder's lines, lent by G2 (Dec 9, 2026, 7:08 PM MT).
 */
const asLaid = (elements: LayoutElement[]): LayoutElement[] => { const copy = ruled(elements); layLinedWells(copy); return copy; };

const PER_CENT = 100; // a unit, not a number of the game
const SIZES = textScales().map((scale) => Math.round(scale * PER_CENT));
const [ON] = flagWords();
/** The states of the row the packs' pages know (src/packs/pages.ts): what each is, and the row it hands the seam. */
const row = (dim: boolean, answer: string | null = null): SettingsRowState['row'] => ({ textKey: RESTORE_ROW_TEXT, dim, answer });
const STATES: readonly { is: string; state: SettingsRowState }[] = [
  { is: 'the row takes a press', state: { where: { secondTab: false, fromPause: false }, row: row(false), restoring: false, reason: false } },
  { is: 'a restore runs', state: { where: { secondTab: false, fromPause: false }, row: row(false), restoring: true, reason: false } },
  ...RESTORE_ANSWERS.map((answer) => ({ is: `the answer ${answer}`, state: { where: { secondTab: false, fromPause: false }, row: row(false, answer), restoring: false, reason: false } })),
  { is: 'opened from Pause', state: { where: { secondTab: false, fromPause: true }, row: row(true), restoring: false, reason: false } },
  { is: 'opened from Pause, at the reason line', state: { where: { secondTab: false, fromPause: true }, row: row(true), restoring: false, reason: true } },
  { is: 'the read-only second tab', state: { where: { secondTab: true, fromPause: false }, row: row(true), restoring: false, reason: false } },
];
/** The views a Settings binder is handed: the data's defaults, Reduce Motion on, the other mouse mode, the device's calm. */
const VIEWS: readonly SettingsView[] = [viewOf({}), viewOf({ [SHAKE.by]: ON }), viewOf({ [NEEDS.by]: NEEDS.choice }), { ...viewOf({}), calm: true }];

/** The seam's file bound by the Settings binder as the frame binds a file: a copy; the seam's file stays. */
async function bound(file: LayoutFile, family: Family, pct: number, view: SettingsView): Promise<LayoutElement[]> {
  const elements = structuredClone(file.elements);
  // The siblings of the screen are Settings' own carried moments, as the frame gives them.
  const held = new Map<string, LayoutFile | null>();
  for (const moment of [SHAKE.plain, SHAKE.forced]) held.set(moment, await loadLayout(screens[0], moment, family, pct).catch(() => null));
  bind(elements, { screen: screens[0], state: null, ui: freshRunUi(), file: { ...file, elements }, sibling: (moment: string) => held.get(moment) ?? null, view } as BindContext);
  return elements;
}

describe('Settings with packs on: the seam\'s file under the Settings binder (R41)', () => {
  it('every state of the row, on every family and Text size: the binder leaves the Save group as the seam laid it, the row with it', async () => {
    const seen = new Set<string>(), moments = new Set<string>();
    for (const family of FAMILIES) for (const pct of SIZES) for (const { is, state } of STATES) {
      const file = await bindSettings(state, family, pct);
      const at = `${is}, ${family}, ${pct}`;
      const moment = settingsMoment(state, family, pct);
      moments.add(moment);
      seen.add([moment, family, pct].join());
      // The Save group holds no row of a setting: nothing of it is the binder's to lay.
      expect(rowsOn(file.elements), at).toEqual([]);
      for (const view of VIEWS) expect(await bound(file, family, pct, view), at).toEqual(asLaid(file.elements));
      // The row is the seam's one control, and no press of the Settings reducer: the frame hands it to `pressRestoreRow`.
      const rows = [...each(file.elements)].filter((el) => el.control === RESTORE_ROW_TEXT);
      expect(rows.map((el) => el.text_key), at).toEqual([RESTORE_ROW_TEXT]);
      for (const view of VIEWS) expect(press(view, RESTORE_ROW_TEXT), at).toBeNull();
    }
    // Every composed moment of Settings with the row was walked: none of the packs' files is left unbound.
    const composed = readdirSync(new URL('../../../src/packs/layouts/settings/', import.meta.url)).filter((name) => name.endsWith('.json'));
    expect(seen.size).toBe(composed.length);
    expect([...moments].sort()).toEqual(Object.values(SETTINGS_MOMENT).sort());
  });
});
