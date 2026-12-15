// O83 (the third screens agent's finding): "A keyboard on an iPad or a touch on the computer has no composed
// plate". The ride's lesson shows the icon of the device last used (SCREENS-run.md, Screen 15: R8), and the
// planning composed each icon on the families it is most used with: the keys' caps on the computer alone, the
// controller's stick on two families. The build lays the pairs left out (pipeline/compose/moments/
// teach_captions.py, not approved). These tests read the files where they are laid; the binder's road to them
// (src/ui/binders/teach_captions.ts) and the carry are their owners'.
// Not here: the touch's ring on the computer. The planning's library refuses it ("the computer has no touch",
// LR-K4 (1)), so no file of it is laid: a question for the lead, in the report.
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it, vi } from 'vitest';
import { each } from '../../../src/ui/bind';
import { RIDE, RIDE_MOMENTS } from '../../../src/ui/binders/teach_captions';
import type { RideDevice } from '../../../src/ui/binders/teach_captions';
import type { LayoutElement } from '../../../src/ui/layouts';
import { FAMILIES, G2_READS_FILES_MS, TEXT_SIZES, carried, laid } from './g2-kit';
import type { Carried } from './g2-kit';

// The time limit of every test of this file, by its name (tests/ui/binders/g2-kit.ts; the lead's rule 1 of Dec 4, 2026, 1:22 AM MT).
vi.setConfig({ testTimeout: G2_READS_FILES_MS });

const SCREEN = 'teach_captions';
/** The kit's rows of the two painted icons: a key's cap, the controller's stick. */
const KEY = 'key.square';
const STICK = 'cap.stick';
/** What the name of a build's moment ends with (pipeline/compose/lay.py: MARK). */
const END = '_not_approved';
/** The build's moment of the ride's lesson with a device's icon: the lesson's own moment, the device, the end. */
const built = (device: RideDevice): string => `${RIDE_MOMENTS.touch}_${device}${END}`;

const OWN = carried(SCREEN);
const BUILT = existsSync(new URL(`../../../pipeline/compose/layouts/${SCREEN}/`, import.meta.url)) ? laid(SCREEN) : [];
const at = (files: Carried[], moment: string, family: string, size: string): Carried | null => files.find((f) => f.moment === moment && f.family === family && f.size === size) ?? null;

/** The lesson's plate: the thing that holds the lesson's words. */
const lessonOf = (elements: LayoutElement[]): LayoutElement | null => [...each(elements)].find((el) => (el.children ?? []).some((c) => c.text_key === RIDE)) ?? null;
/** The device a lesson's icon is of: the caps of the keys, the controller's stick, or the ring and knob drawn by code. */
function deviceOf(lesson: LayoutElement | null): RideDevice | null {
  const kids = lesson?.children ?? [];
  if (kids.some((c) => c.part === KEY)) return 'keys';
  if (kids.some((c) => c.part === STICK)) return 'controller';
  return kids.some((c) => c.shape !== undefined) ? 'touch' : null;
}
const caps = (lesson: LayoutElement | null): string[] => (lesson?.children ?? []).filter((c) => c.part === KEY).map((c) => c.text ?? '');
const every = FAMILIES.flatMap((family) => TEXT_SIZES.map((size) => ({ family, size })));

/** The names of the planning's composed files of this screen, from the commit on hand; null where there is none. */
function planned(): string[] | null {
  try {
    const root = fileURLToPath(new URL('../../../', import.meta.url));
    const folder = `research/round7/compose/layouts/${SCREEN}/`;
    const out = execFileSync('git', ['ls-tree', '--name-only', 'HEAD', folder], { cwd: root, stdio: ['ignore', 'pipe', 'ignore'] }).toString();
    const names = out.split('\n').filter((l) => l !== '').map((l) => l.slice(folder.length));
    return names.length > [].length ? names : null;
  } catch { return null; }
}

describe('the ride\'s lesson on a family whose own file shows another device\'s icon (O83)', () => {
  it('the keys\' caps: where a family\'s own Hold to ride does not show them, the build\'s file does, with the computer\'s own caps and the lesson\'s own words, at every Text size', () => {
    const faults: string[] = [];
    let asked = [].length;
    for (const { family, size } of every) {
      const own = at(OWN, RIDE_MOMENTS.keys, family, size);
      expect(own, `${RIDE_MOMENTS.keys} ${family}${size}`).not.toBeNull();
      if (deviceOf(lessonOf(own!.file.elements)) === 'keys') continue;
      asked += [family].length;
      const file = at(BUILT, built('keys'), family, size);
      if (file === null) { faults.push(`${built('keys')}_${family}${size}: no file`); continue; }
      const lesson = lessonOf(file.file.elements);
      const model = lessonOf(at(OWN, RIDE_MOMENTS.keys, FAMILIES.find((f) => deviceOf(lessonOf(at(OWN, RIDE_MOMENTS.keys, f, size)!.file.elements)) === 'keys')!, size)!.file.elements);
      if (deviceOf(lesson) !== 'keys') faults.push(`${file.name}: the lesson's icon is of ${deviceOf(lesson)}`);
      if (caps(lesson).join() !== caps(model).join() || caps(model).length === [].length) faults.push(`${file.name}: the caps ${caps(lesson).join()} are not ${caps(model).join()}`);
      if ((lesson?.children ?? []).some((c) => c.shape !== undefined)) faults.push(`${file.name}: the touch's ring stands beside the caps`);
    }
    expect(asked).toBeGreaterThan([].length);
    expect(faults).toEqual([]);
  }, G2_READS_FILES_MS);

  it('the controller\'s stick: every family at every Text size has one file of it, the planning\'s or the build\'s and never both, and the build\'s shows the stick', () => {
    const plan = planned();
    const faults: string[] = [];
    for (const file of BUILT.filter((f) => f.moment === built('controller'))) {
      if (deviceOf(lessonOf(file.file.elements)) !== 'controller') faults.push(`${file.name}: the lesson's icon is of ${deviceOf(lessonOf(file.file.elements))}`);
    }
    for (const { family, size } of plan === null ? [] : every) {
      const theirs = plan!.includes(`${RIDE_MOMENTS.controller}_${family}${size}.json`);
      const ours = at(BUILT, built('controller'), family, size) !== null;
      if (theirs === ours) faults.push(`${RIDE_MOMENTS.controller} ${family}${size}: ${theirs ? 'laid by both' : 'no file'}`);
    }
    expect(plan, 'the names of the planning\'s files of the lesson, read from the commit on hand (none: no family was walked)').not.toBeNull();
    expect(BUILT.filter((f) => f.moment === built('controller')).length).toBeGreaterThan([].length);
    expect(faults).toEqual([]);
  }, G2_READS_FILES_MS);

  it('a build\'s file of the lesson is the family\'s own Hold to ride but for the lesson\'s plate: the same things around it, by name and in order', () => {
    const faults: string[] = [];
    const files = BUILT.filter((f) => f.moment === built('keys') || f.moment === built('controller'));
    for (const file of files) {
      const own = at(OWN, RIDE_MOMENTS.touch, file.family, file.size)!;
      const around = (elements: LayoutElement[]): string => elements.filter((el) => el !== lessonOf(elements)).map((el) => el.name).join('\n');
      if (around(file.file.elements) !== around(own.file.elements)) faults.push(file.name);
      if (lessonOf(file.file.elements)?.name !== lessonOf(own.file.elements)?.name) faults.push(`${file.name}: the lesson's name`);
    }
    expect(files.length).toBeGreaterThan([].length);
    expect(faults).toEqual([]);
  }, G2_READS_FILES_MS);
});
