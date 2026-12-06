// THE SOFT END OF A LIST THAT IS CUT: THE LENGTH THE KIT NAMES (KIT 63).
//
// The first reader's rows P24 and P25 (Dec 6, 2026, 4:22 AM MT: on the phone held sideways the Remap list is "cut
// through its binding buttons by the well's foot, no fade", the Store's stock "cut by the window's foot through the
// picture, no fade"), the mapper's O1752, and the lead's ruling of 4:27 AM MT: "a rule of the painter, drawn by code
// as the dim layers are (the third helper's), the kit gives the 24 by name in kit.json with the red row".
//
// The kit paints nothing of a soft end and ships no picture for it. It NAMES the length, once
// (pipeline/art/ui_kit.mjs, LIST_FADE), and carries it to the two places a reader finds it: assets-src/ui-kit/
// kit.json (`rules.list_fade`, written by --take) and the register the game reads (`list_fade`, beside
// `over_screens`). This file holds that the three are one. THE RED ROW of what the eye sees is row (l) of
// tests/world/kit/ui_kit.lay.test.ts, measured on the painted still, an expected failure until the painter's rule
// stands. No length is typed here.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import * as kitScript from '../../../pipeline/art/ui_kit.mjs';

/** Every test of this file reads the built kit or a carried file: a named limit of its own in ms, not the runner's
 * (the lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 60,000 for one that reads a pack, a carried file or
 * decodes pictures; none stands on vitest's own 5,000"). */
const READS_MS = 60_000;
const { ROOT, SRC, build } = kitScript;
type Fade = { pt: number; says: string };
const named = (kitScript as { LIST_FADE?: Fade }).LIST_FADE;
const made = build(ROOT) as { register: { list_fade?: Fade }; files: Map<string, Uint8Array>; faults: string[] };
const json = <T>(path: string): T => JSON.parse(readFileSync(join(ROOT, path), 'utf8')) as T;

describe('the soft end of a list that is cut', { timeout: READS_MS }, () => {
  it('the kit names its length once, a whole number of the layout\'s unit over 0, and says whose rule it is', () => {
    expect(named, 'pipeline/art/ui_kit.mjs exports LIST_FADE').toBeDefined();
    expect(Number.isInteger(named!.pt) && named!.pt > 0, `a length of ${named!.pt}`).toBe(true);
    expect(named!.says).toContain('the painter');
    expect(named!.says).toContain('no picture');
  });

  it('kit.json holds it by name (`rules.list_fade`), as the take writes it', () => {
    expect(named, 'pipeline/art/ui_kit.mjs exports LIST_FADE').toBeDefined();
    expect(json<{ rules?: { list_fade?: Fade } }>(`${SRC}/kit.json`).rules?.list_fade, `${SRC}/kit.json (run pipeline/art/ui_kit.mjs --take)`).toEqual(named);
  });

  it('the register carries the same for the game, which cannot read the script: built, and as it ships under public/', () => {
    expect(named, 'pipeline/art/ui_kit.mjs exports LIST_FADE').toBeDefined();
    expect(made.faults).toEqual([]);
    expect(made.register.list_fade).toEqual(named);
    expect(json<{ list_fade?: Fade }>('public/assets/ui/kit/register.json').list_fade, 'public/assets/ui/kit/register.json (run pipeline/art/ui_kit.mjs)').toEqual(named);
    expect(JSON.parse(Buffer.from(made.files.get('kit/register.json')!).toString('utf8')).list_fade).toEqual(named);
  });

  it('a build whose kit.json holds another length, or none, is a fault by name', () => {
    expect((kitScript as { listFadeFault?: (rules: unknown) => string | null }).listFadeFault?.({})).toMatch(/list_fade/);
    expect((kitScript as { listFadeFault?: (rules: unknown) => string | null }).listFadeFault?.({ list_fade: { ...named!, pt: named!.pt + 1 } })).toMatch(/--take/);
    expect((kitScript as { listFadeFault?: (rules: unknown) => string | null }).listFadeFault?.({ list_fade: named })).toBeNull();
  });
});
