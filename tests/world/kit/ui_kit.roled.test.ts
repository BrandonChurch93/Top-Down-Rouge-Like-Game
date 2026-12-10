// A PART DRAWN FOR AN ELEMENT'S ROLE (the lead's question of Dec 4, 2026, 11:03 PM MT, (B): the probe of T44 found
// that Settings, Sound draws a name and a value and no slider, track or switch in any window). The carried layouts
// ask a slider and a toggle by `role` alone, with no `part`; the record's composer draws each from parts by its own
// rule (research/round7/compose/compose.py l.1307 to l.1319; research/round7/compose/look/settings/RULES.md l.193
// to l.194: "The on switch and its knob | `toggle.track.on`, `knob.round`", "The slider's track | `slider.track`").
// So the kit holds those parts for every screen whose layouts hold such an element: the track of the slider, and
// the track of the toggle in BOTH its states, whichever a carried moment shows, because a press turns it.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import * as kitScript from '../../../pipeline/art/ui_kit.mjs';

const { HOLDS, LAYOUTS, ROOT, SRC, asksOf, build } = kitScript;
/** Read as it stands, so that the file fails in its tests and not at its head while the name is not there. */
const ROLED = (kitScript as unknown as { ROLED?: Record<string, { part: string; field?: string; states?: Record<string, string>; by: string }> }).ROLED;

/** Every test of this file reads the built kit or the carried layouts: a named limit of its own in ms, not the runner's
 * (the lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 60,000 for one that reads a pack, a carried file or decodes
 * pictures; none stands on vitest's own 5,000"). */
const READS_MS = 60_000;

type Part = { file?: string; kind?: string; states?: Record<string, string>; default_state?: string; hold?: string; asked_by?: string[] };
type Ask = { name: string; what: string; states: string[]; screens: string[] };
type El = { part?: string; role?: string; children?: El[] } & Record<string, unknown>;
const made = build(ROOT) as { register: { parts: Record<string, Part> }; files: Map<string, Uint8Array>; faults: string[] };
const parts = made.register.parts;
const record = JSON.parse(readFileSync(join(ROOT, SRC, 'kit.json'), 'utf8')).rows as Record<string, { states?: Record<string, string>; kind?: string; original?: string }>;

/** The screens whose carried layouts hold an element of a role with no part of its own, and what its field says there. */
function roled(role: string, field?: string): { screens: string[]; said: Set<string>; count: number } {
  const screens: string[] = [];
  const said = new Set<string>();
  let count = 0;
  for (const d of readdirSync(join(ROOT, LAYOUTS), { withFileTypes: true }).filter((x) => x.isDirectory())) {
    const walk = (e: El) => {
      if (e.role === role && e.part === undefined) {
        count++;
        if (!screens.includes(d.name)) screens.push(d.name);
        if (field !== undefined) said.add(String(e[field]));
      }
      for (const c of e.children ?? []) walk(c);
    };
    for (const f of readdirSync(join(ROOT, LAYOUTS, d.name)).filter((x) => x.endsWith('.json') && x !== 'MANIFEST.json')) {
      for (const e of (JSON.parse(readFileSync(join(ROOT, LAYOUTS, d.name, f), 'utf8')).elements ?? []) as El[]) walk(e);
    }
  }
  return { screens: screens.sort(), said, count };
}

describe('a part drawn for an element\'s role', { timeout: READS_MS }, () => {
  it('is named by its role, with the record\'s place that says so, and is a row of the record', () => {
    expect(ROLED, 'ROLED of pipeline/art/ui_kit.mjs').toBeDefined();
    expect(Object.keys(ROLED!).sort()).toEqual(['slider', 'toggle']);
    for (const [role, r] of Object.entries(ROLED!)) {
      expect(record[r.part], `${r.part}, drawn for the role ${role}, is a row of the record`).toBeDefined();
      expect(typeof r.by === 'string' && r.by.length > 0).toBe(true);
      // A row of states is named with the field that picks the state, and with every state of the record's row.
      if (record[r.part]!.states) {
        expect(typeof r.field).toBe('string');
        expect(Object.values(r.states!).sort()).toEqual(Object.keys(record[r.part]!.states!).sort());
      } else expect(r.states).toBeUndefined();
    }
    // KIT 30, A MARKED DEPARTURE FROM THE RECORD (the lead's ruling of Dec 4, 2026, 11:48 PM MT, on the second
    // screens helper's sheet of both tracks: "RULED: B, bar.groove.track, with the fill laid in the groove's well as
    // the bars' fills are"): the record's `slider.track` is a bright gold plate on which the gold fill does not
    // read; the slider's track is the dark groove. The role's `by` names the ruling, and the record's own track is
    // asked by nothing, so it is no row of the register and no file of the pack.
    expect(ROLED!.slider!.part).toBe('bar.groove.track');
    expect(ROLED!.slider!.by).toContain('11:48 PM MT');
    expect(ROLED!.slider!.by).toContain('departure');
    expect(ROLED!.toggle!.part).toBe('toggle.track');
    expect(parts['slider.track'], 'the record\'s slider.track, asked by nothing').toBeUndefined();
    expect([...made.files.keys()].filter((f) => f.includes('slider.track'))).toEqual([]);
  });

  it('is asked by every screen whose layouts hold such an element, in every state of its row', () => {
    const asks = asksOf(ROOT) as Map<string, Ask>;
    for (const [role, r] of Object.entries(ROLED ?? { none: { part: 'none', by: '' } })) {
      const there = roled(role, r.field);
      expect(there.count, `elements of the role ${role} with no part`).toBeGreaterThan(0);
      const a = asks.get(r.part);
      expect(a, `${r.part} is asked`).toBeDefined();
      // A part asked by its own name elsewhere too (the groove: a bar's track) is asked by those screens as well.
      for (const screen of there.screens) expect(a!.screens, `${r.part} is asked by ${screen}`).toContain(screen);
      expect([...a!.states].sort()).toEqual(Object.values(r.states ?? {}).sort());
      // What a carried element's field says is one of the words the kit reads a state from.
      for (const word of there.said) expect(Object.keys(r.states ?? {}), `${role}: the field says ${word}`).toContain(word);
    }
    expect(ROLED).toBeDefined();
  });

  it('is laid in the register with its picture, held as the screens that draw it are held', () => {
    expect(made.faults).toEqual([]);
    expect(ROLED).toBeDefined();
    for (const [role, r] of Object.entries(ROLED!)) {
      const row = parts[r.part];
      expect(row, `${r.part} is a row of the register`).toBeDefined();
      const rows = row!.states ? Object.values(row!.states).map((name) => parts[name]!) : [row!];
      if (row!.states) expect(Object.keys(row!.states).sort()).toEqual(Object.values(r.states!).sort());
      for (const one of rows) {
        expect(typeof one.file, `${r.part}: a picture`).toBe('string');
        expect(made.files.has(one.file!), `${one.file} is written`).toBe(true);
        expect(HOLDS).toContain(one.hold);
        // Settings opens from Pause (OVER_A_RUN), so what it draws stays while a land is loaded.
        if (roled(role).screens.includes('settings')) expect(one.hold).toBe(HOLDS[0]);
      }
      for (const screen of roled(role).screens) expect(row!.asked_by ?? [], `${r.part} is asked by ${screen}`).toContain(screen);
      // The well's picture of a track is held with its track: the fill is laid in it in a ride too.
      // (Since the painter's swap a track with a rim is drawn by its grown shape and its rim, and its shape of today
      // ships no more: ui_kit.mjs, `picturesOf`, MASK_BESIDE_RIM.)
      const wells = (kitScript.picturesOf(row) as (string | undefined)[]).slice(1).filter((f): f is string => typeof f === 'string');
      if (role === 'slider') { expect(wells.length, `${r.part}: the well the slider's fill is laid in`).toBeGreaterThan(0); for (const well of wells) expect(made.files.has(well), `${well} is written`).toBe(true); }
    }
  });

  it('leaves alone an element of the role that names a part of its own', () => {
    expect(ROLED).toBeDefined();
    const asks = asksOf(ROOT) as Map<string, Ask>;
    // The stepper is a role too, drawn from parts by the record's rule, and named in BUILT, not here.
    expect(Object.keys(ROLED!)).not.toContain('stepper');
    for (const r of Object.values(ROLED!)) expect(asks.get(r.part)!.what).toBe('part');
  });
});
